#!/usr/bin/env python3
"""Turns the MakeHuman base mesh and its morph targets into src/wear/headdata.js.

The MakeHuman base mesh and targets are CC0 (public domain). This reads them from a folder with
3dobjs/base.obj, targets/, rigs/ and mesh_metadata/ (the "mpfb2" data as shipped by the PyPI
package "anny"):   python3 -I tools/head/make.py <folder> src/wear/headdata.js

Only the half at +X is stored, the other one is its mirror image. Units in the file: 1/200 mm.
"""
import sys, os, gzip, json, base64, heapq
import numpy as np
from collections import defaultdict, Counter

SRC, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
V, F, g = [], [], ''
for l in open(SRC + '3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': V.append([float(x) for x in p[1:4]])
    elif p[0] == 'g': g = p[1]
    elif p[0] == 'f': F.append((g, [int(q.split('/')[0]) - 1 for q in p[1:]]))
V = np.array(V); NB = 13380


def tgt(name):
    D = np.zeros_like(V)
    with gzip.open(SRC + 'targets/' + name + '.target.gz', 'rt') as fh:
        for l in fh:
            if l[0] == '#' or not l.strip(): continue
            p = l.split(); D[int(p[0])] = [float(p[1]), float(p[2]), float(p[3])]
    return D


mir = np.zeros(len(V), int)
for l in open(SRC + 'mesh_metadata/hm08.mirror'):
    p = l.split(); mir[int(p[0])] = int(p[1])
group = defaultdict(set)
for g, f in F: group[g].update(f)
EYE = np.array(sorted(group['helper-l-eye']))

# ---------------------------------------------------------------- the grown heads
RACE, HEADS = ['asian', 'caucasian', 'african'], {}


def macro(race, sex, age):
    s = 'female' if sex else 'male'
    return V + tgt(f'macrodetails/{race}-{s}-{age}') + tgt(f'macrodetails/universal-{s}-{age}-averagemuscle-averageweight')


ear = np.zeros(len(V), bool)
for f in os.listdir(SRC + 'targets/ears'):
    if f.startswith('l-ear-scale-'): ear |= np.abs(tgt('ears/' + f[:-10])).max(1) > 1e-3
EARC = np.where(ear & (np.arange(len(V)) < NB))[0]
print('ear', len(EARC))
RIG_EYE, RIG_EAR = 1.62, -0.012


def menton(P): q = P[:NB]; c = np.where((np.abs(q[:, 0]) < 0.02) & (q[:, 1] > P[EYE, 1].mean() - 1.4) & (q[:, 1] < P[EYE, 1].mean() - .5))[0]; return c[np.argmax(q[c, 2] - q[c, 1])]


def size(P): return P[:NB, 1].max() - P[menton(P), 1]


K = []
for sex in (0, 1): K.append((0.2185, 0.2105)[sex] / np.mean([size(macro(r, sex, 'young')) for r in RACE[:2]]))
print('scale', K)


def seat(P, sex, k=1):   # into the skeleton's metres: eyes and ears at their height
    c = np.array([0, P[EYE, 1].mean(), P[EARC, 2].mean()])
    return (P - c) * K[sex] * k + [0, RIG_EYE, RIG_EAR]


for sex in (0, 1):
    for r in RACE:
        for age in ('young', 'old', 'child'):
            if age == 'child' and r != 'asian': continue
            P = macro(r, sex, age); k = 1
            if age == 'child': k = K[sex] and (0.2185, 0.2105)[sex] / (size(P) * K[sex])
            HEADS[(sex, r, age)] = seat(P, sex, k)
REF = np.mean([HEADS[(s, r, 'young')] for s in (0, 1) for r in RACE[:2]], 0)
print('ref crown', REF[:NB, 1].max(), 'chin', REF[menton(REF)])

# ---------------------------------------------------------------- which points
bodyF = [f for g, f in F if g == 'body']
keepF = [f for f in bodyF if REF[f, 1].min() > 1.452 and np.abs(REF[f, 0]).max() < 0.13]
# the largest connected piece
adj = defaultdict(set)
for f in keepF:
    for a in f: adj[a].update(f)
seen, st = set(), [int(np.argmax(REF[:NB, 1]))]
while st:
    a = st.pop()
    if a in seen: continue
    seen.add(a); st.extend(adj[a] - seen)
keepF = [f for f in keepF if f[0] in seen]
half = [f for f in keepF if REF[f, 0].mean() > 0]
C = REF[EYE].mean(0); RAD = np.linalg.norm(REF[EYE] - C, axis=1).max()
print('faces', len(keepF), 'half', len(half), 'eye', C, RAD)
ids = sorted({a for f in half for a in f})
lash = [f for g, f in F if g.startswith('helper-l-eyelashes')]
teeth = [(g, f) for g, f in F if g in ('helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue') and REF[f, 0].mean() > 0]
extra = sorted({a for f in lash for a in f} | {a for _, f in teeth for a in f})
allv = ids + extra; at = {a: i for i, a in enumerate(allv)}; nb = len(ids); nv = len(allv)
P0 = REF[allv]; mid = np.abs(P0[:, 0]) < 1.2e-4
print('half vertices', nb, 'extra', len(extra), 'middle', mid.sum())
tri = np.array([[at[f[0]], at[f[i]], at[f[i + 1]]] for f in half for i in range(1, len(f) - 1)])


def normals(P, T):
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); l = np.linalg.norm(n, axis=1, keepdims=True); return n / np.maximum(l, 1e-12)


# ---------------------------------------------------------------- how much sky every point sees
def ao_of(P, T, dirs, eye=True):
    full = np.concatenate([P, P * [-1, 1, 1]]); TT = np.concatenate([T, T[:, ::-1] + len(P)])
    b = [(i / 7, j / 7) for i in range(8) for j in range(8 - i)]; S = np.concatenate([full[TT[:, 0]] * (1 - u - v) + full[TT[:, 1]] * u + full[TT[:, 2]] * v for u, v in b])
    if eye:
        t = np.random.default_rng(1).normal(size=(6000, 3)); t /= np.linalg.norm(t, axis=1, keepdims=True)
        for s in (1, -1): S = np.concatenate([S, t * RAD * 0.99 + C * [s, 1, 1]])
    fn = normals(P, T); N = np.zeros_like(P)
    for q in range(3): np.add.at(N, T[:, q], fn)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    Q = P + N * 0.0012; see = np.zeros(len(P)); tot = np.zeros(len(P)); vis = np.zeros((len(dirs), len(P)), bool)
    for k, d in enumerate(dirs):
        u = np.cross(d, [0, 1, 0.01]); u /= np.linalg.norm(u); w = np.cross(d, u); px = 0.0011
        gx = np.floor((S @ u) / px).astype(int) + 200; gy = np.floor(((S - [0, 1.6, 0]) @ w) / px).astype(int) + 200
        B = np.full((400, 400), -9.0); np.maximum.at(B, (np.clip(gx, 0, 399), np.clip(gy, 0, 399)), S @ d)
        hx = np.clip(np.floor((Q @ u) / px).astype(int) + 200, 0, 399); hy = np.clip(np.floor(((Q - [0, 1.6, 0]) @ w) / px).astype(int) + 200, 0, 399)
        ok = Q @ d > B[hx, hy] - 0.0012; c = np.maximum(0, N @ d) * (0.75 + 0.25 * d[1]); see += ok * c; tot += c; vis[k] = ok
    return see / np.maximum(tot, 1e-6), vis


rng = np.random.default_rng(5); i = np.arange(220) + .5; ph = np.arccos(1 - 2 * i / 220); th = np.pi * (1 + 5 ** .5) * i
DIR = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1)
AO, VIS = ao_of(P0[:nb], tri, DIR); print('ao', AO.min(), AO.mean(), AO.max())

# ---------------------------------------------------------------- the kinds of skin
# 0 outside, 1 the inner edge of the lids and behind it, 2 the inside of the mouth
fn = normals(P0, tri); ce = P0[tri].mean(1); r = ce - C; rl = np.linalg.norm(r, axis=1); kind = np.zeros(len(tri), int)
inner = (rl < RAD * 1.22) & ((fn * r).sum(1) / rl < 0.12)
kind[inner] = 1
ty = P0[[at[a] for g, f in teeth if 'teeth' in g for a in f]]; my = ty[:, 1].mean(); lipz = P0[(np.abs(P0[:, 0]) < 0.004) & (np.abs(P0[:, 1] - my) < 0.012), 2].max()
seenf = VIS[:, tri].all(2).any(0); front = DIR[:, 2] > 0.1; seenfront = VIS[front][:, tri].any(2).sum(0)
mou = (ce[:, 0] < 0.04) & (np.abs(ce[:, 1] - my) < 0.045) & (ce[:, 2] < lipz - 0.0045 - ce[:, 0] * 0.35) & (seenfront < 6) & (ce[:, 2] > -0.03)
# everything that hangs together with the deepest point of the mouth
nbf = defaultdict(set)
for k, t in enumerate(tri):
    for a in t: nbf[a].add(k)
cand = set(np.where(mou)[0]); deep = min(cand, key=lambda k: ce[k][2]) if cand else None; got, st = set(), [deep]
while st:
    k = st.pop()
    if k in got or k not in cand: continue
    got.add(k)
    for a in tri[k]: st.extend(nbf[a] - got)
kind[list(got)] = 2
print('mouth y', my, 'lip z', lipz, 'kinds', Counter(kind.tolist()))

# ---------------------------------------------------------------- fewer triangles
NOSE = (P0[:, 0] < 0.02) & (np.abs(P0[:, 1] - 1.588) < 0.02) & (P0[:, 2] > 0.07)
wgt = np.full(nv, 0.6); d = np.linalg.norm(P0 - C, axis=1); wgt += 7 * np.exp(-(d / 0.02) ** 2); wgt += 5 * np.exp(-(((P0[:, 0]) / 0.03) ** 2 + ((P0[:, 1] - my) / 0.013) ** 2)) * (P0[:, 2] > 0.06); wgt += 4 * NOSE
isear = np.isin(np.array(allv), EARC)
wgt[isear] = 0.35


def fill(T):    # closes holes (eyes, mouth) with triangles between the points on their edge
    E = Counter()
    for t in T:
        for q in range(3): E[(t[q], t[(q + 1) % 3])] += 1
    nxt = {b: a for (a, b) in E if (b, a) not in E and not (mid[a] and mid[b])}; add = []; used = set()
    for s0 in list(nxt):
        if s0 in used: continue
        starts = [a for a in nxt if a not in set(nxt.values())]
        chain = [s0]; used.add(s0); a = s0
        # walk back to an open start on the middle line first
        prev = {v: k for k, v in nxt.items()}
        while a in prev and prev[a] != s0: a = prev[a]; chain = [a]
        chain = [a]; used.add(a)
        while a in nxt and nxt[a] not in chain: a = nxt[a]; chain.append(a); used.add(a)
        if len(chain) < 3 or P0[chain, 1].max() < 1.49: continue
        add += clip(chain)
    return np.array(list(map(list, T)) + add)


def clip(L):
    L = list(L); X = P0[L][:, :2]; ar = sum(X[i][0] * X[(i + 1) % len(L)][1] - X[(i + 1) % len(L)][0] * X[i][1] for i in range(len(L)))
    if ar < 0: L.reverse()
    o = []
    while len(L) > 3:
        best = None
        for i in range(len(L)):
            a, b, c = L[i - 1], L[i], L[(i + 1) % len(L)]; A, B, D = P0[a][:2], P0[b][:2], P0[c][:2]
            cr = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])
            if cr <= 1e-12: continue
            bad = False
            for q in L:
                if q in (a, b, c): continue
                p = P0[q][:2]; s = [(B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]), (D[0] - B[0]) * (p[1] - B[1]) - (D[1] - B[1]) * (p[0] - B[0]), (A[0] - D[0]) * (p[1] - D[1]) - (A[1] - D[1]) * (p[0] - D[0])]
                if min(s) > 0: bad = True; break
            if bad: continue
            l = np.linalg.norm(D - A)
            if best is None or l < best[0]: best = (l, i)
        if best is None: break
        i = best[1]; o.append([L[i - 1], L[i], L[(i + 1) % len(L)]]); L.pop(i)
    if len(L) == 3: o.append(L)
    return o


def simplify(T, kd, goal):
    T = [list(t) for t in T]; kd = list(kd); alive = [True] * len(T); vf = defaultdict(set)
    for k, t in enumerate(T):
        for a in t: vf[a].add(k)
    Q = np.zeros((nv, 4, 4)); P = P0
    N = normals(P, np.array(T)); A = np.linalg.norm(np.cross(P[[t[1] for t in T]] - P[[t[0] for t in T]], P[[t[2] for t in T]] - P[[t[0] for t in T]]), axis=1)
    for k, t in enumerate(T):
        q = np.append(N[k], -N[k] @ P[t[0]]); M = np.outer(q, q) * A[k]
        for a in t: Q[a] += M
    def edges():
        E = defaultdict(list)
        for k, t in enumerate(T):
            if alive[k]:
                for q in range(3): E[tuple(sorted((t[q], t[(q + 1) % 3])))].append(k)
        return E
    E = edges(); border = set(); lock = defaultdict(set)   # edges between two kinds, open edges
    for (a, b), ks in E.items():
        if len(ks) == 1 or kd[ks[0]] != kd[ks[1]]: lock[a].add(b); lock[b].add(a)
    ver = Counter(); n = len({a for t in T for a in t}); H = []
    def push(a, b):          # a goes to b
        if mid[a] and not mid[b]: return
        if lock[a] and b not in lock[a]: return
        if len(lock[a]) > 2: return
        v = np.append(P[b], 1); l = np.linalg.norm(P[a] - P[b])
        c = max(0, v @ (Q[a] + Q[b]) @ v) * wgt[a] + 1e-9 * l * l * wgt[a] * (1 + l / 0.01)
        heapq.heappush(H, (c, a, b, ver[a], ver[b]))
    for a, b in E: push(a, b); push(b, a)
    while n > goal and H:
        c, a, b, va, vb = heapq.heappop(H)
        if ver[a] != va or ver[b] != vb or not vf[a]: continue
        ta = [k for k in vf[a] if alive[k]]; na = {x for k in ta for x in T[k]} - {a}; nbb = {x for k in vf[b] if alive[k] for x in T[k]} - {b}
        if b not in na: continue
        sh = [k for k in ta if b in T[k]]
        if len(na & nbb) != len(sh): continue
        bad = False
        for k in ta:
            if b in T[k]: continue
            q = [P[x] for x in T[k]]; q2 = [P[b] if x == a else P[x] for x in T[k]]; m1 = np.cross(q[1] - q[0], q[2] - q[0]); m2 = np.cross(q2[1] - q2[0], q2[2] - q2[0])
            if m1 @ m2 < 0.25 * np.linalg.norm(m1) * np.linalg.norm(m2) or np.linalg.norm(m2) < 1e-10: bad = True; break
        if bad: continue
        for k in ta:
            if b in T[k]: alive[k] = False
            else: T[k] = [b if x == a else x for x in T[k]]; vf[b].add(k)
        vf[a] = set(); Q[b] += Q[a]; n -= 1
        for x in lock[a]:
            lock[x].discard(a)
            if x != b: lock[x].add(b); lock[b].add(x)
        lock[a] = set(); ver[b] += 1
        for x in {y for k in vf[b] if alive[k] for y in T[k]} - {b}: ver[x] += 0; push(b, x); push(x, b)
    k = [i for i in range(len(T)) if alive[i]]
    return np.array([T[i] for i in k]), np.array([kd[i] for i in k])


LOD = {}
LOD[2] = (tri, kind)
LOD[1] = simplify(tri, kind, 760)
t0 = fill(tri[kind == 0]); LOD[0] = simplify(t0, np.zeros(len(t0), int), 215)
for k in LOD: print('lod', k, 'half vertices', len(set(LOD[k][0].ravel())), 'triangles', len(LOD[k][0]) * 2)

# ---------------------------------------------------------------- what can be changed
S2 = lambda a, b=None: ('S', a, b)
SL = {
    'cheekBone': 'cheek/l-cheek-bones', 'cheekVol': 'cheek/l-cheek-volume', 'cheekIn': 'cheek/l-cheek-inner', 'cheekY': ('cheek/l-cheek-trans-up', 'cheek/l-cheek-trans-down'),
    'chinBone': 'chin/chin-bones', 'chinH': 'chin/chin-height', 'chinW': 'chin/chin-width', 'chinZ': 'chin/chin-prominent', 'chinTri': ('chin/chin-triangle', None), 'jawDrop': 'chin/chin-jaw-drop', 'progn': 'chin/chin-prognathism', 'cleft': 'chin/chin-cleft',
    'browZ': ('eyebrows/eyebrows-trans-forward', 'eyebrows/eyebrows-trans-backward'), 'browY': ('eyebrows/eyebrows-trans-up', 'eyebrows/eyebrows-trans-down'), 'browA': ('eyebrows/eyebrows-angle-up', 'eyebrows/eyebrows-angle-down'),
    'eyeBag': 'eyes/l-eye-bag', 'eyeIn': ('eyes/l-eye-corner1-up', 'eyes/l-eye-corner1-down'), 'eyeOut': ('eyes/l-eye-corner2-up', 'eyes/l-eye-corner2-down'), 'epi': ('eyes/l-eye-epicanthus-in', 'eyes/l-eye-epicanthus-out'),
    'foldA': ('eyes/l-eye-eyefold-angle-up', 'eyes/l-eye-eyefold-angle-down'), 'foldB': ('eyes/l-eye-eyefold-convex', 'eyes/l-eye-eyefold-concave'), 'foldY': ('eyes/l-eye-eyefold-up', 'eyes/l-eye-eyefold-down'),
    'eyeH1': 'eyes/l-eye-height1', 'eyeH2': 'eyes/l-eye-height2', 'eyeH3': 'eyes/l-eye-height3', 'eyeZ1': ('eyes/l-eye-push1-out', 'eyes/l-eye-push1-in'), 'eyeZ2': ('eyes/l-eye-push2-out', 'eyes/l-eye-push2-in'), 'eyeS': 'eyes/l-eye-scale', 'eyeX': ('eyes/l-eye-trans-out', 'eyes/l-eye-trans-in'), 'eyeY': ('eyes/l-eye-trans-up', 'eyes/l-eye-trans-down'),
    'foreN': 'forehead/forehead-nubian', 'foreH': 'forehead/forehead-scale-vert', 'temple': 'forehead/forehead-temple', 'foreZ': ('forehead/forehead-trans-forward', 'forehead/forehead-trans-backward'),
    'fat': 'head/head-fat', 'headAge': 'head/head-age', 'backZ': 'head/head-back-scale-depth', 'headX': 'head/head-scale-horiz', 'headY': 'head/head-scale-vert', 'headZ': 'head/head-scale-depth', 'round': ('head/head-round', None), 'square': ('head/head-square', None), 'oval': ('head/head-oval', None), 'tri': ('head/head-triangular', None), 'invtri': ('head/head-invertedtriangular', None), 'diamond': ('head/head-diamond', None), 'rect': ('head/head-rectangular', None),
    'mouthA': ('mouth/mouth-angles-up', 'mouth/mouth-angles-down'), 'bow': 'mouth/mouth-cupidsbow', 'dimple': ('mouth/mouth-dimples-in', 'mouth/mouth-dimples-out'), 'laugh': ('mouth/mouth-laugh-lines-in', 'mouth/mouth-laugh-lines-out'),
    'lowH': 'mouth/mouth-lowerlip-height', 'lowV': 'mouth/mouth-lowerlip-volume', 'upH': 'mouth/mouth-upperlip-height', 'upV': 'mouth/mouth-upperlip-volume', 'philtrum': 'mouth/mouth-philtrum-volume', 'mouthX': 'mouth/mouth-scale-horiz', 'mouthS': 'mouth/mouth-scale-vert', 'mouthY': ('mouth/mouth-trans-up', 'mouth/mouth-trans-down'), 'mouthZ': ('mouth/mouth-trans-forward', 'mouth/mouth-trans-backward'),
    'noseBase': ('nose/nose-base-up', 'nose/nose-base-down'), 'noseCurve': ('nose/nose-curve-convex', 'nose/nose-curve-concave'), 'flare': 'nose/nose-flaring', 'greek': 'nose/nose-greek', 'hump': 'nose/nose-hump', 'nostril': 'nose/nose-nostrils-width', 'tip': ('nose/nose-point-up', 'nose/nose-point-down'), 'tipW': 'nose/nose-point-width', 'noseZ': 'nose/nose-scale-depth', 'noseX': 'nose/nose-scale-horiz', 'noseL': 'nose/nose-scale-vert', 'noseY': ('nose/nose-trans-up', 'nose/nose-trans-down'), 'noseV': 'nose/nose-volume', 'nose1': 'nose/nose-width1', 'nose2': 'nose/nose-width2', 'nose3': 'nose/nose-width3',
    'earS': 'ears/l-ear-scale', 'earWing': 'ears/l-ear-wing', 'lobe': 'ears/l-ear-lobe',
}
U = 'expression/units/'
EX = {'closure': 'eye-left-closure', 'open': 'eye-left-opened-up', 'slit': 'eye-left-slit', 'browDn': 'eyebrows-left-down', 'browOut': 'eyebrows-left-extern-up', 'browInUp': 'eyebrows-left-inner-up', 'browUp': 'eyebrows-left-up', 'jaw': 'mouth-open', 'puller': 'mouth-corner-puller', 'depress': 'mouth-depression', 'depress2': 'mouth-depression-retraction', 'elev': 'mouth-elevation', 'evert': 'mouth-eversion', 'parling': 'mouth-parling', 'part': 'mouth-part-later', 'protrude': 'mouth-protusion', 'purse': 'mouth-pursing', 'press': 'mouth-compression', 'retract': 'mouth-retraction', 'retractUp': 'mouth-upward-retraction', 'noseUp': 'nose-left-elevation', 'noseWide': 'nose-left-dilatation', 'platysma': 'neck-platysma'}
eyeW = np.zeros((2, len(V))); eyeW[0, EYE] = 1 / len(EYE); pole = EYE[np.argsort(-REF[EYE, 2])[:4]]; eyeW[1, pole] = 1 / 4


def take(D):   # the stored half, then the middle and the front of the eyeball
    return np.concatenate([D[allv], eyeW @ D])


def left(name):
    D = tgt(name)
    if name.split('/')[-1].startswith('l-') or '-left-' in name or '/eye-left' in name or 'eyebrows-left' in name: return D   # one side only: its effect on +X
    return D


def pair(a, b): return left(a) if b is None else (left(a) - left(b)) / 2


blob, info = bytearray(), {}


def put(D, k, name, wide=False):   # sparse: runs of [skip, count], then the numbers
    D = take(D) * k; m = np.abs(D).max(1); idx = np.where(m > 2e-5)[0]
    if not len(idx): print('nothing', name); return
    q = 200000 if wide else 127 / np.abs(D).max(); runs, last, i = [], 0, 0
    while i < len(idx):
        j = i
        while j + 1 < len(idx) and idx[j + 1] - idx[j] <= 3: j += 1
        a, b = idx[i], idx[j] + 1; runs.append((a, b - a)); i = j + 1
    o = len(blob)
    if wide and o % 2: blob.append(0); o += 1
    rows = np.concatenate([D[a:a + n] for a, n in runs]); arr = np.round(rows * q)
    if wide: assert np.abs(arr).max() < 32767, name
    blob.extend(arr.astype('<i2' if wide else 'i1').tobytes()); info[name] = [o, float(f'{1 / q:.5g}'), [int(x) for r in runs for x in r]]


KM = np.mean(K)
base = {}
for s in (0, 1): base[s] = np.mean([HEADS[(s, r, 'young')] for r in RACE[:2]], 0)
put(base[0] - [0, 1.6, 0], 1, 'm0', True); put(base[1] - base[0], 1, 'm1', True)
for s in (0, 1):
    for r in RACE: put(HEADS[(s, r, 'young')] - base[s], 1, f'{r[:2]}{s}', True)
    for r in RACE[:2]: put(HEADS[(s, r, 'old')] - HEADS[(s, r, 'young')], 1, f'old{r[:2]}{s}')
    put(HEADS[(s, 'asian', 'child')] - HEADS[(s, 'asian', 'young')], 1, f'child{s}')
b1 = len(blob)
for n, t in SL.items(): put(pair(*(t if isinstance(t, tuple) else (t + '-incr', t + '-decr'))), KM, n)
b2 = len(blob)
for n, t in EX.items():
    for r in RACE[:2]: put(left(U + r + '/' + t), KM, f'x{r[:2]}:{n}')
print('bytes', b1, b2 - b1, len(blob) - b2)

# ---------------------------------------------------------------- bones
W = json.load(open(SRC + 'rigs/standard/weights.default.json'))['weights']; hw = np.zeros(len(V)); nw = np.zeros(len(V)); tot = np.zeros(len(V))
for b, L in W.items():
    for i, w in L:
        tot[i] += w
        if b.startswith('neck'): nw[i] += w
        elif not any(s in b for s in ('spine', 'clavicle', 'shoulder', 'breast', 'arm')): hw[i] += w
hw /= np.maximum(tot, 1e-6); nw /= np.maximum(tot, 1e-6); hw[NB:] = 1; nw[NB:] = 0
b64 = lambda a: base64.b64encode(a).decode()
R0 = np.concatenate([P0, eyeW @ REF]); part = np.zeros(nv, int)
tl = lambda L: np.array([[at[f[0]], at[f[i]], at[f[i + 1]]] for f in L for i in range(1, len(f) - 1)])
D = {
    'nb': nb, 'nv': nv, 'info': info, 'blob': b64(bytes(blob)), 'ref': b64(np.round((R0 - [0, 1.6, 0]) * 200000).astype('<i2').tobytes()), 'mid': b64(np.packbits(mid).tobytes()), 'ear': b64(np.packbits(isear).tobytes()),
    'ao': b64(np.round(AO * 255).astype('u1').tobytes()), 'hw': b64(np.round(hw[allv[:nb]] * 255).astype('u1').tobytes()), 'nw': b64(np.round(nw[allv[:nb]] * 255).astype('u1').tobytes()),
    'tri': [b64(LOD[k][0].astype('<u2').tobytes()) for k in (0, 1, 2)], 'kind': [b64(LOD[k][1].astype('u1').tobytes()) for k in (0, 1, 2)],
    'lash': b64(tl(lash).astype('<u2').tobytes()), 'teethU': b64(tl([f for g, f in teeth if 'upper' in g]).astype('<u2').tobytes()), 'teethL': b64(tl([f for g, f in teeth if 'lower' in g]).astype('<u2').tobytes()), 'tongue': b64(tl([f for g, f in teeth if 'tongue' in g]).astype('<u2').tobytes()),
}
with open(OUT, 'w') as fh:
    fh.write('// The human head, made by tools/head/make.py from the MakeHuman base mesh and its targets\n// (CC0, public domain, www.makehumancommunity.org). Do not edit.\nexport default ' + json.dumps(D, separators=(',', ':')) + ';\n')
print('file', os.path.getsize(OUT))
