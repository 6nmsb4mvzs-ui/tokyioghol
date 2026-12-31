# The goods of the shops that are photographed for the adverts (photo.py)
from kit import *
PLA = lambda c, r=0.3, **o: mat(c, r, coat=0.3, **o)
GOLD, SILV = lambda r=0.12: mat('#f2c46a', r, metal=1), lambda r=0.1: mat('#e6e6ea', r, metal=1)
# a flat thing with round corners, lying: w x h, t thick; img on top
def slab(w, h, t, r, m, top=None, bev=0.02, k=10):
    P = [(cx + r * cos(a), cy + r * sin(a)) for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, pi / 2), (-w / 2 + r, -h / 2 + r, pi), (w / 2 - r, -h / 2 + r, 1.5 * pi)) for a in [a0 + i / k * pi / 2 for i in range(k + 1)]]; n = len(P)
    G = [mesh([(x, y, 0) for x, y in P] + [(x, y, t) for x, y in P], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, bev=bev)]
    if top: s = 1 - 0.05 / min(w, h) * 1.2; Q = [(x * (1 - 0.07 / w), y * (1 - 0.07 / h)) for x, y in P]; G.append(mesh([(x, y, t + 0.002) for x, y in Q], [tuple(range(n))], top, smooth=False, uv=[(0.5 + x / w * 1.05, 0.5 + y / h * 1.05) for x, y in Q]))
    return join(G)
def picture(w, h, fn):
    def d(im):
        from PIL import ImageDraw; fn(im, ImageDraw.Draw(im), *im.size)
    return text_img(d, w, h)
def grad(im, a, b, c=None):
    A = np.linspace(0, 1, im.size[1])[:, None, None]; f = lambda q: np.array([int(q.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)], float)
    from PIL import Image; X = f(a) * (1 - A) + f(b) * A if not c else np.where(A < 0.5, f(a) * (1 - 2 * A) + f(c) * 2 * A, f(c) * (2 - 2 * A) + f(b) * (2 * A - 1)); im.paste(Image.fromarray(np.broadcast_to(X, (im.size[1], im.size[0], 3)).astype(np.uint8)))

# ---------------------------------------------------------------- drugstore, soap
@prop
def cosmetics(o):
    seed(2); w = lambda im, g, W, H: (grad(im, '#fff6f4', '#fbdfe0'), g.rectangle((0, H * 0.4, W, H * 0.44), fill=(226, 110, 130)), g.rectangle((W * 0.1, H * 0.52, W * 0.4, H * 0.55), fill=(150, 90, 100)), g.rectangle((W * 0.1, H * 0.6, W * 0.34, H * 0.62), fill=(190, 140, 150)))
    lathe([(0.001, 0), (0.36, 0), (0.4, 0.04), (0.4, 1.35), (0.36, 1.46), (0.16, 1.52), (0.16, 1.6)], mat(img=picture(512, 512, w), rough=0.18, coat=0.5), k=3, pos=(-0.9, 0.35, 0)); lathe([(0.2, 1.6), (0.2, 1.95), (0.001, 1.96)], PLA('#f6f2ee'), pos=(-0.9, 0.35, 0)); tube([(0, 0, 1.95), (0, 0, 2.1), (-0.22, 0, 2.12), (-0.36, 0, 2.06)], 0.05, PLA('#f6f2ee'), k=8, seg=16).location = (-0.9, 0.35, 0)
    lathe([(0.001, 0), (0.3, 0), (0.34, 0.03), (0.34, 0.95), (0.3, 1.02), (0.13, 1.06), (0.13, 1.12)], mat('#f0a83c', 0.04, trans=0.85, ior=1.4), k=3, pos=(-0.1, 0.5, 0)); lathe([(0.15, 1.1), (0.15, 1.3), (0.07, 1.36), (0.07, 1.5), (0.1, 1.66), (0.001, 1.74)], PLA('#1c1a1a'), k=3, pos=(-0.1, 0.5, 0)); lathe([(0.001, 0.05), (0.28, 0.05), (0.28, 0.75), (0.001, 0.75)], mat('#e8921c', 0.05, trans=0.6, ior=1.33), pos=(-0.1, 0.5, 0))
    def tub_(u, v): a = u * 2 * pi; k = ss(0, 1, v); return (0.3 * cos(a) * (1 - 0.0 * k) * (1 + 0.25 * k), 0.3 * sin(a) * (1 - 0.94 * k), 0.3 + 1.15 * v)
    surf(tub_, 90, 30, mat(img=picture(512, 512, lambda im, g, W, H: (grad(im, '#8fd6c4', '#d8f2ea'), g.rectangle((W * 0.12, H * 0.5, W * 0.36, H * 0.54), fill=(255, 255, 255)), g.rectangle((W * 0.12, H * 0.6, W * 0.3, H * 0.62), fill=(60, 130, 120)))), rough=0.3, coat=0.3), cu=True).location = (0.62, 0.42, 0); lathe([(0.001, 0), (0.29, 0), (0.31, 0.03), (0.31, 0.3), (0.001, 0.31)], PLA('#fbfaf6'), pos=(0.62, 0.42, 0))
    lathe([(0.001, 0), (0.4, 0), (0.44, 0.04), (0.44, 0.3), (0.001, 0.3)], mat('#f8d0d6', 0.06, trans=0.35, ior=1.4, coat=0.5), pos=(0.36, -0.42, 0)); lathe([(0.46, 0.3), (0.46, 0.5), (0.42, 0.54), (0.001, 0.54)], GOLD(0.2), pos=(0.36, -0.42, 0))
    lathe([(0.001, 0), (0.12, 0), (0.125, 0.4), (0.001, 0.4)], PLA('#16141a', 0.15), pos=(-0.42, -0.5, 0)); lathe([(0.105, 0.4), (0.105, 0.56), (0.001, 0.56)], GOLD(), pos=(-0.42, -0.5, 0)); blob((-0.42, -0.5, 0.6), (0.088, 0.088, 0.24), mat('#c4122e', 0.2, coat=0.5), 0, div=5, fn=lambda p: (p.x, p.y, min(p.z, 0.12 + p.x * 0.9))); q = join([lathe([(0.001, 0), (0.13, 0), (0.135, 0.45), (0.001, 0.46)], PLA('#16141a', 0.15))]); place(q, (-0.72, -0.72, 0.135), (90, 0, 66))
    c = join([lathe([(0.001, 0), (0.33, 0), (0.35, 0.03), (0.35, 0.09), (0.001, 0.09)], PLA('#f4e4e0')), lathe([(0.001, 0.092), (0.27, 0.092)], mat('#f0a48c', 0.7, bump=(30, 0.3)))]); place(c, (0.98, -0.5, 0.0)); place(lathe([(0.001, 0), (0.33, 0), (0.35, 0.03), (0.35, 0.07), (0.001, 0.07)], SILV(0.05)), (0.98, -0.16, 0.36), (78, 0, 0)); shoot(o, yaw=4, pitch=14, at=(0, 0, 0.8), dist=8, lens=82, f=9)
def bubbles(L, n, R=(0.03, 0.14)):
    m = mat('#ffffff', 0.02, thin=True); k = blob((0, 0, -9), (1, 1, 1), m, 0, div=4); [inst(k, L(), s=RND.uniform(*R)) for _ in range(n)]
@prop
def soap(o):
    seed(3)
    def bath(p, r, a, b, c, sd): return blob(p, (r, r, r * 0.98), vmat(rough=0.75, bump=(30, 0.9), bump2=(9, 0.4)), 0.03, 3, sd, div=6, col=lambda q, n: mix(mix(a, b, ss(-0.1, 0.1, q.z / r + 0.5 * nz(q, 2.2, sd))), c, ss(0.2, 0.32, nz(q, 3.6, sd + 3))))
    bath((-0.75, 0.2, 0.55), 0.55, '#ef4f8e', '#ffd84a', '#ffffff', 1); bath((0.42, 0.45, 0.6), 0.6, '#2a8ad0', '#54d0c0', '#f8f08a', 5); bath((0.05, -0.5, 0.42), 0.42, '#8a4fc8', '#e88ad8', '#fff0a0', 9); m = lambda c, d: mat(c, 0.35, sss=0.04, coat=0.3, var=(d, 3, 0.2), bump=(4, 0.4)); box((0.86, 0.6, 0.36), m('#6aa83c', '#c8dc8a'), (1.25, -0.35, 0.18), (0, 0, -22), bev=0.05); box((0.84, 0.58, 0.32), m('#e8a048', '#f8d8a0'), (1.18, -0.28, 0.53), (0, 0, 12), bev=0.05)
    f = mat('#ffffff', 0.4, sss=0.02); [blob((-1.4 + RND.uniform(-.3, .5), -0.55 + RND.uniform(-.25, .3), RND.uniform(0.02, 0.2)), (RND.uniform(0.05, 0.16),) * 3, f, 0.03, div=3) for _ in range(60)]; bubbles(lambda: (RND.uniform(-1.6, 1.4), RND.uniform(-0.6, 0.6), RND.uniform(0.9, 2.0)), 20); shoot(o, yaw=0, pitch=18, at=(0, 0, 0.6), dist=8, lens=80, f=8)

# ---------------------------------------------------------------- jewellery, glasses, watches, bags
def diamond(pos, r, m=None):
    V = []; F = []; n = 8; m = m or mat('#ffffff', 0.0, trans=1, ior=2.4); R = lambda k, z, rr, off=0: [V.append((rr * r * cos((i + off) / k * 2 * pi), rr * r * sin((i + off) / k * 2 * pi), z * r)) or len(V) - 1 for i in range(k)]
    t = R(8, 0.34, 0.56, 0.5); s = R(8, 0.2, 0.82); g = R(16, 0.03, 1.0); g2 = R(16, -0.03, 1.0); p = R(8, -0.42, 0.52, 0.0); V.append((0, 0, -0.86 * r)); c = len(V) - 1; F.append(tuple(t))
    for i in range(8): j = (i + 1) % 8; F += [(t[i], s[i], t[i - 1]), (t[i], s[j], s[i]), (s[i], g[2 * i], g[2 * i - 1]), (s[i], g[2 * i + 1], g[2 * i]), (s[i], s[j], g[2 * i + 1]), (g2[2 * i], g2[2 * i + 1], p[i]), (g2[2 * i - 1], g2[2 * i], p[i]), (p[i], g2[2 * i + 1], p[j]), (p[i], p[j], c)]
    F += [(g[i], g[(i + 1) % 16], g2[(i + 1) % 16], g2[i]) for i in range(16)]; return place(mesh(V, F, m, smooth=False), pos)
def ring_(R, d, m, side=True):
    G = [ring(R, 0.05, m, rot=(90, 0, 0), n=160, m=24, fn=lambda p, a, b: (p[0], p[1], p[2] * 1.25)), diamond((0, 0, R + 0.24 * d / 0.26), d)]
    for a in (45, 135, 225, 315): x, y = cos(math.radians(a)), sin(math.radians(a)); G.append(tube([(x * 0.05, y * 0.05, R - 0.01), (x * d * 0.7, y * d * 0.7, R + 0.09), (x * d * 0.86, y * d * 0.86, R + 0.24 * d / 0.26 + 0.03), (x * d * 0.76, y * d * 0.76, R + 0.24 * d / 0.26 + 0.07)], 0.02, m, k=6))
    if side: G += [diamond(((R + 0.045) * sin(t), 0, (R + 0.045) * cos(t)), 0.05) for t in [s * (0.42 + i * 0.16) for s in (-1, 1) for i in range(5)]]
    return join(G)
@prop
def rings(o):
    seed(2); place(ring_(0.62, 0.26, mat('#f0f0f4', 0.06, metal=1)), (-0.42, 0, 0.66), (0, -14, 24)); place(ring_(0.56, 0.17, mat('#f2b69a', 0.08, metal=1)), (0.62, 0.32, 0.6), (0, 12, -30)); g = GOLD(0.08)
    P = [(1.5 * cos(t), -0.75 + 0.42 * sin(t) - 0.12 * t, 0.022) for t in np.linspace(-0.2, 3.1, 90)]; k = ring(0.03, 0.009, g, (0, 0, -9), n=20, m=8, fn=lambda p, a, b: (p[0] * 1.35, p[1], p[2])); Q = [Vector(p) for p in P]; d = 0
    for a, b in zip(spline(P, 4), spline(P, 4)[1:]): d += 1; q = inst(k, a); v = Vector(b) - Vector(a); q.rotation_euler = (0.9 * (d % 2) * 1.6, 0, atan2(v.y, v.x))
    diamond((0.1, -0.9, 0.17), 0.14); ring(0.15, 0.018, g, (0.1, -0.9, 0.16), n=60, m=12); shoot(o, yaw=-8, pitch=18, at=(0, 0, 0.55), dist=6, lens=90, f=5, world=0.6, rime=40, rim=160, n=110)
def specs(pos, rot, col, col2=None, shape=0, metal=False, r=0.055, lens='#ffffff'):
    m = mat(col, 0.1 if metal else 0.12, metal=1 if metal else 0, coat=0 if metal else 0.7, var=(col2, 5, 0.12) if col2 else None); w, h, e = [(0.46, 0.36, 2.6), (0.42, 0.42, 2.0), (0.5, 0.33, 3.4)][shape]; G = []
    for s in (-1, 1):
        def P(a, k=1): c, d = cos(a), sin(a); return (s * 0.56 + k * w * math.copysign(abs(c) ** (2 / e), c) * (1 + 0.06 * d), 0.03 * (c * s) ** 2, k * h * math.copysign(abs(d) ** (2 / e), d) * (1.0 if d > 0 else 1.04))
        n = 90; T = [P(i / n * 2 * pi) for i in range(n)]
        def f(u, v): a, b = u * 2 * pi, v * 2 * pi; c = P(a); t = (Vector(P(a + 0.01)) - Vector(c)).normalized(); q = Vector((0, 1, 0)); nn = t.cross(q); p = Vector(c) + nn * r * cos(b) * (0.7 if metal else 1.0 + 0.25 * max(0, sin(a))) + q * r * sin(b) * 0.9; return tuple(p)
        G.append(surf(f, n * 2, 20, m, cu=True, cv=True, uvs=False)); G.append(mesh([(p[0], p[1] + 0.0, p[2]) for p in [P(i / 60 * 2 * pi, 0.98) for i in range(60)]], [tuple(range(60))], mat(lens, 0.0, thin=True), smooth=False))
        G.append(tube([(s * (0.56 + w + 0.02), 0.03, 0.16), (s * (0.62 + w), 0.12, 0.17), (s * (0.62 + w), 0.6, 0.17), (s * (0.6 + w), 1.3, 0.14), (s * (0.57 + w), 1.62, -0.06), (s * (0.55 + w), 1.78, -0.3)], [r * 1.1, r * 1.0, r * 0.8, r * 0.7, r * 0.9, r * 0.7], m, k=10, seg=16, flat=0.62)); G.append(blob((s * 0.17, 0.06, -0.06), (0.03, 0.05, 0.08), mat('#f4ece0', 0.2, thin=True), 0, div=3))
    G.append(tube([(-0.13, 0, 0.12), (0, -0.02, 0.17), (0.13, 0, 0.12)], r * 0.95, m, k=8, seg=16)); return place(join(G), pos, rot)
@prop
def glasses(o):
    seed(3); specs((-0.15, -0.3, 0.42), (0, 0, 16), '#5a2a10', '#c8803a', 0); shoot(o, yaw=0, pitch=16, at=(0, 0.3, 0.4), dist=7, lens=84, f=9)
@prop
def glasses2(o):
    seed(3); specs((0, 0, 0.42), (0, 0, -20), '#e8c070', None, 1, True, 0.032); specs((0.5, 1.5, 0.42), (0, 0, -8), '#17171b', None, 2); shoot(o, yaw=0, pitch=20, at=(0.2, 0.6, 0.4), dist=8, lens=84, f=9)
def leather(c, r=0.42, b=26): return mat(c, r, bump=(b, 0.5, 'v'), coat=0.15, coatr=0.3, spec=0.5)
@prop
def handbag(o):
    seed(2); c, d = leather('#9a4a22'), leather('#7e3a1a'); g = GOLD()
    def f(u, v): a = u * 2 * pi; e = 0.32; X = math.copysign(abs(cos(a)) ** e, cos(a)); Y = math.copysign(abs(sin(a)) ** e, sin(a)); k = 1 - 0.13 * v; b = 1 + 0.05 * sin(v * pi); return (0.98 * k * X * b, 0.36 * (1 - 0.42 * v) * Y * b, 0.06 + 1.18 * v)
    surf(f, 200, 40, c, cu=True, uvs=False, solid=0.02); box((1.85, 0.62, 0.05), d, (0, 0, 0.06), bev=0.02)
    def fl(u, v): x = (u - 0.5) * 2; s = 0.6 * v ** 1.0; w = 0.86 + 0.02 * v; y0 = -0.235; t = v * 1.35; y = 0.2 - 0.42 * min(1, t / 0.45) if t < 0.45 else -0.235 - 0.09 * ss(0.45, 1.1, t); z = 1.25 + 0.05 * sin(min(1, t / 0.45) * pi) if t < 0.45 else 1.25 - (t - 0.45) * (0.62 + 0.18 * (1 - x * x)); return (x * w, y - 0.02, z)
    surf(fl, 60, 60, c, uvs=False, solid=0.035); box((0.26, 0.05, 0.2), g, (0, -0.36, 0.66), bev=0.02); box((0.14, 0.06, 0.09), mat('#c89a44', 0.3, metal=1), (0, -0.375, 0.655), bev=0.012); [box((0.12, 0.035, 0.5), d, (x, -0.275, 1.1), (6, 0, 0), bev=0.012) for x in (-0.46, 0.46)]
    for x in (-0.46, 0.46): ring(0.085, 0.02, g, (x, -0.2, 1.42), (90, 0, 0), n=50, m=12)
    tube([(-0.46, -0.2, 1.48), (-0.42, -0.2, 1.85), (-0.2, -0.2, 2.12), (0.2, -0.2, 2.12), (0.42, -0.2, 1.85), (0.46, -0.2, 1.48)], 0.055, d, k=10, seg=18); tube([(0.95, 0.05, 1.12), (1.2, 0.1, 0.6), (1.35, -0.1, 0.1), (1.0, -0.6, 0.03), (0.4, -0.86, 0.03), (0.0, -0.7, 0.03)], 0.05, d, k=12, seg=12, flat=0.3); shoot(o, yaw=-16, pitch=12, at=(0, 0, 0.9), dist=8, lens=82, f=9)
@prop
def watch(o):
    seed(2); s, g = SILV(0.16), GOLD(0.12); G = [lathe([(0.001, 0), (0.6, 0), (0.7, 0.06), (0.72, 0.16), (0.66, 0.22), (0.62, 0.24), (0.6, 0.2)], s, k=5, seg=160), lathe([(0.001, 0.18), (0.6, 0.18)], mat('#12284a', 0.25, coat=0.5, metal=0.4)), lathe([(0.001, 0.26), (0.55, 0.255), (0.61, 0.24)], mat('#ffffff', 0, thin=True), k=2)]
    for i in range(12): a = i * pi / 6; G.append(box((0.028 if i % 3 else 0.045, 0.1 if i % 3 else 0.14, 0.02), s, (0.48 * sin(a), 0.48 * cos(a), 0.192), (0, 0, -30 * i), bev=0.004))
    for a, l, w in ((-55, 0.32, 0.035), (62, 0.45, 0.026)): r = math.radians(a); G.append(box((w, l, 0.012), s, (sin(r) * l * 0.42, cos(r) * l * 0.42, 0.21), (0, 0, -a), bev=0.004))
    G.append(box((0.01, 0.6, 0.008), mat('#e02c20', 0.3), (0.05, -0.12, 0.222), (0, 0, 160), bev=0)); G.append(lathe([(0.001, 0), (0.035, 0), (0.035, 0.03), (0.001, 0.03)], s, pos=(0, 0, 0.2))); G.append(place(lathe([(0.001, 0), (0.07, 0), (0.07, 0.12), (0.001, 0.12)], g, seg=24), (0.7, 0, 0.11), (0, 90, 0)))
    for e in (-1, 1):
        for i in range(9):
            t = 0.75 + i * 0.17; b = 0.13 * max(0, i - 1.5); z = 0.1 - 0.022 * max(0, i - 0.5) ** 2; tl = math.degrees(math.atan(0.26 * max(0, i - 0.5))) * -e
            for x, w, m in ((0, 0.26, g if i % 1 == 0 else s), (-0.24, 0.2, s), (0.24, 0.2, s)): G.append(box((w, 0.155, 0.085), m if x else SILV(0.3), (x, e * (t - 0.016 * i * i * 0.6), z), (tl, 0, 0), bev=0.02))
    place(join(G), (0, 0, 1.25), (58, 0, 14)); shoot(o, yaw=0, pitch=8, at=(0, 0, 1.2), dist=8, lens=84, shadow=False, rime=40)

# ---------------------------------------------------------------- shoes
# x: heel (-1.3) to toe (1.3); one half of the outline at a time, the upper pulled over from the
# edge of the sole to the collar, the edge of the lacing and the toe
def shoe(pos, rot, C, sole=(0.3, 0.2), gum=None, high=0, laces='#ffffff', flat=False, mir=1):
    K = [(-1.3, 0.0), (-1.27, 0.15), (-1.1, 0.29), (-0.75, 0.33), (-0.3, 0.3), (0.1, 0.32), (0.5, 0.41), (0.85, 0.42), (1.12, 0.31), (1.27, 0.15), (1.31, 0.0)]; I = [(-1.3, 0.0), (-1.27, 0.17), (-1.1, 0.32), (-0.75, 0.33), (-0.3, 0.24), (0.1, 0.25), (0.5, 0.4), (0.85, 0.44), (1.12, 0.33), (1.27, 0.16), (1.31, 0.0)]
    A = spline(K, 14); B = spline(I, 14); N = len(A) - 1; Q = A[::-1] + [(x, -y) for x, y in B[1:]]; n = len(Q)   # from the toe along the outside to the heel, back inside
    def at(u): t = min(max(u, 0), 1) * (n - 1); i = min(n - 2, int(t)); f = t - i; return (Q[i][0] * (1 - f) + Q[i + 1][0] * f, Q[i][1] * (1 - f) + Q[i + 1][1] * f)
    lift = lambda x: 0.16 * max(0, (x - 0.55) / 0.76) ** 2.0 + 0.03 * max(0, (-x - 0.95) / 0.35) ** 2; top = lambda x: (sole[0] + (sole[1] - sole[0]) * ss(-0.7, 0.7, x)) + lift(x)
    G = []; m0 = vmat(rough=0.55, bump=(40, 0.15))
    def so(u, v):
        x, y = at(u); k = 1.0 + (0.045 if flat else 0.085) * (1 - abs(2 * v - 1) ** 3) * (0.6 + 0.4 * (x < 0)) - 0.035 * (v < 0.06); g = -0.012 if abs(v - 0.62) < 0.03 and not flat else 0; b, t = lift(x), top(x); return (x * (1 + (k - 1) * 0.6 + g), y * k + (g * (1 if y > 0 else -1)), b + (t - b) * v)
    G.append(surf(so, 260, 34, m0, uvs=False, col=lambda p, nn: (gum or C['out']) if p.z < lift(p.x) + 0.055 else (C.get('mid2', C['mid']) if (p.x < -0.35 and p.z < lift(p.x) + 0.17 and not flat) else C['mid']))); k = [so(i / 150, 0) for i in range(150)]; G.append(mesh(k, [tuple(range(150))], mat(gum or C['out'], 0.6), smooth=False)); k = [so(i / 150, 1) for i in range(150)]; G.append(mesh(k, [tuple(range(150))], mat(C['mid'], 0.6), smooth=False))
    hc = 0.98 + high; thr = 0.62
    def edge(x, y):  # where the upper ends above this place of the outline
        s = 1 if y >= 0 else -1; X = x + 0.02
        if x > thr: return (thr - 0.02, 0.0, 0.6)
        if x > -0.32: t = (x + 0.32) / (thr + 0.32); return (X - 0.04 * (1 - t), s * (0.045 + 0.13 * (1 - t) ** 0.8 * (t < 0.999)) * (1 - ss(0.93, 1, t) * 0.6), 0.6 + (0.86 + high * 0.9 - 0.6) * (1 - t) ** (1.15 if not high else 1.5))
        a = (x + 0.32) / -0.98; return (-0.3 - 0.9 * a ** 0.9, s * (0.165 + 0.075 * sin(min(1, a * 1.05) * pi)) * sqrt(max(0, 1 - a ** 5)), 0.86 + high * 0.9 - 0.1 * (0 if high else 1) * sin(min(1, a * 1.5) * pi) + (hc - 0.86 - high * 0.9) * ss(0.5, 1, a))
    def zone(x, v, s):
        if x > 0.8 + 0.1 * sin(v * 3) and v < 0.62: return 'toe'
        if x < -0.72 - 0.34 * v and v < 0.9: return 'heel'
        if v > 0.7 - 0.1 * ss(0.0, 0.6, x) and -0.42 < x < thr + 0.12: return 'eye'
        if v < 0.24 and x > -0.7: return 'mud'
        if -0.55 < x + 0.75 * (v - 0.45) < 0.12 and s > -2: return 'side'
        return 'base'
    UP = {'toe': 0.016, 'heel': 0.018, 'eye': 0.018, 'mud': 0.014, 'side': 0.009, 'base': 0}
    def up(u, v):
        x, y = at(u); e = edge(x, y); t = top(x) - 0.03; a = v * pi / 2; h = (1 - cos(a)) ** 1.12; w = sin(a) ** 0.92; b = 0.05 * sin(v * pi) * (1 - ss(0.6, 1.2, x) * 0.3); sg = 1 if y >= 0 else -1; q = zq(u, v); p = (x * 0.985 + (e[0] - x * 0.985) * h, (y * 0.97 + sg * b) + (e[1] - y * 0.97) * h, t + (e[2] - t) * w); d = Vector((0.4 * (x > 0.9) - 0.4 * (x < -1.0), sg * cos(a), sin(a))).normalized(); return tuple(Vector(p) + d * q)
    N1, N2 = 420, 110; ZN = list(UP); zf = np.zeros((N1, N2, len(ZN)), np.float32)   # (how much of every piece is at each point: soft edges)
    for i in range(N1):
        for p in (-0.8, -0.4, 0, 0.4, 0.8):
            x = at((i + p) / (N1 - 1))[0]
            for j in range(N2):
                for q in (-0.7, 0, 0.7): zf[i, j, ZN.index(zone(x, min(1, max(0, (j + q) / (N2 - 1))), 1))] += 1 / 15
    H_ = zf @ np.array([UP[k] for k in ZN]); zq = lambda u, v: H_[round(u * (N1 - 1)), round(v * (N2 - 1))]; o = surf(up, N1, N2, None, uvs=False)
    a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); Z = np.ones((N1 * N2, 4), np.float32); CC = np.array([lin(C.get(k, C['base'])) for k in ZN]); e_ = 1 - 0.3 * np.clip((1 - zf.max(2)) * 2.2, 0, 1); Z[:, :3] = ((zf @ CC) * e_[:, :, None]).reshape(-1, 3)
    a.data.foreach_set('color', Z.ravel()); o.data.materials.append(vmat(rough=0.6, bump=(60, 0.3), bump2=(130, 0.25, 'v') if C.get('mesh') else None, sheen=0.15)); mods(o, solid=0.03); G.append(o)
    L = mat(C.get('lin', '#e8e4dc'), 0.9, bump=(50, 0.4))
    def inn(u, v): x, y = at(0.18 + u * 0.64); e = Vector(edge(x, y)); p = Vector((x * 0.9, y * 0.8, top(x) + 0.02)); q = e.lerp(p, v); return tuple(q + Vector((0, -0.02 * (1 if y > 0 else -1) * (1 - v), 0)))
    G.append(surf(inn, 120, 12, L, uvs=False)); r = [edge(*at(0.2 + i / 60 * 0.6)) for i in range(61)]; G.append(tube([(p[0], p[1] * 1.02, p[2] + 0.004) for p in r if p[0] < -0.28], 0.034, mat(C.get('lin', '#e8e4dc'), 0.8, bump=(50, 0.4)), k=3, seg=14))
    def tg(u, v): x = thr - 0.02 - 1.0 * v - 0.02; e = edge(max(-0.34, x), 1); w = (0.09 + 0.13 * v) * (1 - 0.35 * max(0, v - 0.85) / 0.15); y = (u - 0.5) * 2; z = (e[2] if x > -0.34 else 0.86 + high * 0.9 + 0.12 * (-0.34 - x) / 0.1 * 0.8); return (x + (0.03 if x < -0.3 else 0), y * w, z + 0.0 + 0.03 * (1 - y * y))
    G.append(surf(tg, 24, 50, mat(C.get('tongue', C['base']), 0.75, bump=(60, 0.3)), uvs=False, solid=0.045)); lm = mat(laces, 0.8, bump=(60, 0.5)); S = 7 + int(high * 5); E = [edge(thr - 0.1 - i * (thr + 0.26) / (S - 1), 1) for i in range(S)]
    for i, e in enumerate(E):
        for s in (-1, 1):
            if i < S - 1: f = E[i + 1]; G.append(tube([(e[0], s * (e[1] + 0.055), e[2] - 0.012), (e[0] - 0.02, s * e[1] * 0.5, e[2] + 0.055), ((e[0] + f[0]) / 2, 0, (e[2] + f[2]) / 2 + 0.065 + 0.012 * s), (f[0] + 0.02, -s * f[1] * 0.5, f[2] + 0.055), (f[0], -s * (f[1] + 0.055), f[2] - 0.012)], 0.027, lm, k=6, seg=10, flat=0.55))
        G += [ring(0.022, 0.009, mat('#c8c8c8', 0.3, metal=1), (e[0], s * (e[1] + 0.06), e[2] - 0.0), (s * -40, 20, 0), n=20, m=8) for s in (-1, 1)]
    e = E[-1]; G += [tube([(e[0], 0, e[2] + 0.07), (e[0] + 0.04, s * 0.16, e[2] + 0.15), (e[0] + 0.12, s * 0.36, e[2] + 0.05), (e[0] + 0.16, s * 0.3, e[2] - 0.03), (e[0] + 0.02, s * 0.06, e[2] + 0.07)], 0.025, lm, k=8, seg=10, flat=0.55) for s in (-1, 1)] + [tube([(e[0], 0, e[2] + 0.07), (e[0] + 0.2, s * 0.14, e[2] + 0.05), (e[0] + 0.34, s * 0.32, e[2] - 0.12), (e[0] + 0.4, s * 0.4, e[2] - 0.26)], 0.024, lm, k=8, seg=10, flat=0.55) for s in (-1, 1)] + [blob((e[0], 0, e[2] + 0.075), (0.05, 0.04, 0.035), lm, 0.1, div=3)]
    g = join(G); g.scale = (1, mir, 1); g.location = pos; g.rotation_euler = [math.radians(v) for v in rot]; return g
def pair(o, C, **k): shoe((0.15, 0.62, 0), (0, 0, 14), C, mir=-1, **k); shoe((-0.1, -0.42, 0), (0, 0, -16), C, **k); shoot(o, yaw=0, pitch=16, at=(0, 0, 0.45), dist=9, lens=82, f=11, key=(-45, 46, 150, 2.4, '#fff8f0'))
@prop
def runner(o): seed(2); pair(o, dict(base='#dfe3e8', toe='#c4cad2', heel='#1f3f8a', eye='#1f3f8a', mud='#aeb6c0', side='#f4f5f7', mid='#f7f7f5', mid2='#ff6a2a', out='#2a2c30', tongue='#cfd5dc', lin='#1f3f8a', mesh=1), sole=(0.4, 0.27))
@prop
def runner2(o): seed(3); pair(o, dict(base='#1d1f24', toe='#2b2e35', heel='#e0322a', eye='#0f1012', mud='#2b2e35', side='#34383f', mid='#f4f4f2', mid2='#e0322a', out='#17181a', tongue='#26282e', lin='#e0322a', mesh=1), sole=(0.42, 0.28), laces='#f2f2f0')
@prop
def court(o): seed(4); pair(o, dict(base='#faf9f5', toe='#f4f2ec', heel='#1f7a4c', eye='#faf9f5', mud='#f4f2ec', side='#f0eee6', mid='#f2ead8', out='#e6dcc4', tongue='#faf9f5', lin='#f2ead8'), sole=(0.27, 0.22), flat=True)
@prop
def suede(o): seed(5); pair(o, dict(base='#8c2f2c', toe='#a03a34', heel='#6f2220', eye='#a03a34', mud='#a03a34', side='#f1e8d6', mid='#f1e8d6', out='#b97a3c', tongue='#8c2f2c', lin='#f1e8d6'), sole=(0.25, 0.2), flat=True, gum='#b57636', laces='#f1e8d6')
@prop
def boots(o): seed(6); pair(o, dict(base='#1a1614', toe='#211b18', heel='#14110f', eye='#1a1614', mud='#14110f', side='#1a1614', mid='#241d18', out='#0f0d0c', tongue='#14110f', lin='#3a2a20'), sole=(0.42, 0.3), high=0.72, laces='#1a1614')

# ---------------------------------------------------------------- phones, electronics, music
def wall(k=0):
    S = [('#1a1040', '#ff5a7a', '#6a2ac8'), ('#04243a', '#3ad0c8', '#0a6a9a'), ('#ffb03a', '#e0305a', '#ff7a3a')][k]
    def f(im, g, W, H):
        from PIL import ImageFilter; grad(im, S[0], S[1], S[2]); r = random.Random(k + 3)
        for i in range(7): x, y, q = r.uniform(0, W), r.uniform(0.2 * H, H), r.uniform(0.2, 0.5) * W; g.ellipse((x - q, y - q, x + q, y + q), fill=tuple(int(int(S[i % 3].lstrip('#')[j:j + 2], 16) * r.uniform(0.7, 1.2)) if int(S[i % 3].lstrip('#')[j:j + 2], 16) * 1.2 < 255 else 255 for j in (0, 2, 4)))
        im.paste(im.filter(ImageFilter.GaussianBlur(W * 0.09)))
    return f
def handset(pos, rot, col, k, back=False):
    m = mat(col, 0.22, metal=0.6, coat=0.5); G = [slab(1.0, 2.1, 0.12, 0.17, m, mat('#050505', 0.05, coat=1), bev=0.035)]
    if not back: q = slab(0.93, 2.02, 0.004, 0.14, mat(img=picture(464, 1010, wall(k)), rough=0.05, coat=1, emit=0.8), mat(img=picture(464, 1010, wall(k)), rough=0.05, coat=1, emit=0.8), bev=0); q.location = (0, 0, 0.121); G.append(q); G.append(place(slab(0.24, 0.06, 0.003, 0.03, mat('#020202', 0.05), bev=0), (0, 0.92, 0.1285)))
    else:
        q = slab(0.95, 2.05, 0.012, 0.15, mat(col, 0.35, coat=0.4), bev=0.004); q.location = (0, 0, 0.116); G.append(q); q = slab(0.46, 0.46, 0.035, 0.13, mat(col, 0.12, coat=1), bev=0.012); q.location = (-0.2, 0.74, 0.125); G.append(q)
        for x, y in ((-0.31, 0.85), (-0.31, 0.63), (-0.09, 0.74)): G += [lathe([(0.001, 0), (0.09, 0), (0.095, 0.035), (0.085, 0.045), (0.08, 0.036)], SILV(0.2), pos=(x, y, 0.155), seg=60), lathe([(0.001, 0.02), (0.08, 0.02)], mat('#06080f', 0.02, coat=1), pos=(x, y, 0.172)), lathe([(0.001, 0.0), (0.03, 0.0)], mat('#1a2a5a', 0.02, coat=1), pos=(x, y, 0.194))]
    return place(join(G), pos, rot)
@prop
def phones(o): seed(2); handset((-0.45, 0.35, 1.12), (76, 0, 16), '#c8b8e0', 0, True); handset((0.52, 0.0, 1.1), (80, 0, -14), '#c8b8e0', 0); shoot(o, yaw=0, pitch=8, at=(0, 0, 1.1), dist=9, lens=84, rime=40, shadow=False)
@prop
def phones2(o): seed(2); handset((-0.62, 0.3, 1.1), (80, 0, 18), '#1c2a3a', 1); handset((0.52, 0.0, 1.12), (78, 0, -16), '#f4d8cc', 2); shoot(o, yaw=0, pitch=8, at=(0, 0, 1.1), dist=9, lens=84, rime=40, shadow=False)
def phones_(pos, rot, col='#1b1b1e', acc=None):
    m, p, s = PLA(col, 0.4), mat('#1a1a1c' if col != '#f2ece2' else '#cdbfae', 0.7, bump=(40, 0.4), sheen=0.2), SILV(0.2); G = [tube([(1.02 * cos(t), 0, 1.02 * sin(t) * 1.08) for t in np.linspace(-0.12, pi + 0.12, 26)], 0.075, m, k=4, seg=20, flat=1.7), tube([(0.95 * cos(t), 0, 0.95 * sin(t) * 1.08) for t in np.linspace(0.5, pi - 0.5, 18)], 0.075, p, k=4, seg=20, flat=1.8)]
    for x in (-1, 1): G += [tube([(x * 1.02, 0, -0.1), (x * 1.04, 0, -0.4)], 0.05, s, k=2, seg=14, flat=1.6), place(lathe([(0.001, 0.2), (0.38, 0.19), (0.46, 0.12), (0.48, 0.0), (0.44, -0.08)], m, k=5), (x * 0.98, 0, -0.42), (0, x * 90, 0)), place(ring(0.32, 0.14, p, n=80, m=24), (x * 0.84, 0, -0.42), (0, 90, 0)), place(lathe([(0.001, 0.0), (0.22, 0.0), (0.24, -0.012)], s if not acc else mat(acc, 0.3, coat=0.4)), (x * 1.19, 0, -0.42), (0, x * 90, 0))]
    return place(join(G), pos, rot)
def camera(pos, rot):
    b = mat('#1a1a1c', 0.6, bump=(60, 0.6)); p = mat('#232326', 0.35, coat=0.2); G = [box((1.5, 0.5, 0.92), b, (0, 0, 0.46), bev=0.09), box((1.46, 0.44, 0.16), p, (0, 0, 0.94), bev=0.06), box((0.62, 0.5, 0.34), p, (0.02, 0, 1.06), bev=0.12), box((0.36, 0.62, 0.86), b, (-0.62, -0.1, 0.46), bev=0.12)]
    L = [(0.46, 0), (0.46, 0.2), (0.44, 0.22), (0.44, 0.52), (0.46, 0.54), (0.46, 0.72), (0.43, 0.76), (0.38, 0.76), (0.34, 0.6)]; G.append(place(lathe(L, mat('#17171a', 0.4, coat=0.2, wave=(30, 0.5)), k=3), (0.12, -0.24, 0.46), (90, 0, 0))); G.append(place(ring(0.455, 0.012, mat('#c8242a', 0.3)), (0.12, -0.84, 0.46), (90, 0, 0))); G.append(place(blob((0, 0, 0), (0.36, 0.36, 0.1), mat('#0a0a1a', 0.0, coat=1, var=('#3a1a5a', 1.5, 0.3)), 0, div=5), (0.12, -0.86, 0.46), (90, 0, 0)))
    G += [place(lathe([(0.001, 0), (0.13, 0), (0.13, 0.12), (0.001, 0.12)], SILV(0.3), seg=40), (x, 0, 1.0)) for x in (0.52, -0.4)] + [place(lathe([(0.001, 0), (0.07, 0), (0.07, 0.07), (0.001, 0.08)], mat('#c8242a', 0.3) if x < -0.6 else SILV(0.2), seg=30), (x, -0.2, 0.94)) for x in (-0.64,)]; return place(join(G), pos, rot)
@prop
def headphones(o): seed(2); phones_((0, 0, 1.0), (-14, 0, 24), '#f2ece2'); shoot(o, yaw=0, pitch=10, at=(0, 0, 0.9), dist=8, lens=82, shadow=False)
@prop
def electronics(o):
    seed(2); s = picture(1024, 576, wall(1)); box((3.3, 0.1, 1.9), PLA('#0c0c0e'), (0.2, 0.9, 1.25), bev=0.02); q = mesh([(-1.41, 0.845, 0.34), (1.81, 0.845, 0.34), (1.81, 0.845, 2.16), (-1.41, 0.845, 2.16)], [(0, 1, 2, 3)], mat(img=s, rough=0.1, emit=0.7, coat=1), smooth=False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); [box((0.5, 0.36, 0.05), PLA('#0c0c0e'), (x, 0.9, 0.03)) for x in (-0.8, 1.2)]; [box((0.08, 0.08, 0.3), PLA('#0c0c0e'), (x, 0.92, 0.18)) for x in (-0.8, 1.2)]
    w = PLA('#f4f5f6', 0.25); box((1.15, 1.0, 1.6), w, (-2.1, 0.55, 0.8), bev=0.06); place(ring(0.42, 0.06, SILV(0.15)), (-2.1, 0.03, 0.72), (90, 0, 0)); place(lathe([(0.001, 0.1), (0.3, 0.07), (0.4, 0)], mat('#1a2a3a', 0.03, coat=1)), (-2.1, 0.03, 0.72), (90, 0, 0)); box((1.05, 0.02, 0.2), PLA('#dfe3e8'), (-2.1, 0.045, 1.42), bev=0.01); place(lathe([(0.001, 0), (0.08, 0), (0.08, 0.05), (0.001, 0.05)], SILV()), (-1.76, 0.04, 1.42), (90, 0, 0)); box((0.3, 0.02, 0.1), mat('#0a1a2a', 0.1, emit=0.0, coat=1), (-2.32, 0.035, 1.42), bev=0.005)
    camera((-0.75, -0.55, 0), (0, 0, 14)); phones_((0.75, -0.6, 0.52), (-68, 0, -20), '#1b1b1e', '#e8442c'); G = [blob((0, 0, 0.42), (0.56, 0.62, 0.42), PLA('#c42a2a', 0.2), 0, sq=0.72, div=5), box((0.42, 0.02, 0.24), mat('#101418', 0.1, coat=1), (0, -0.61, 0.4), bev=0.02), box((0.3, 0.12, 0.05), PLA('#f0f0f0'), (0, 0, 0.84), bev=0.02)]; place(join(G), (1.95, -0.35, 0), (0, 0, -18)); shoot(o, yaw=0, pitch=12, at=(0, 0, 0.9), dist=10, lens=80, f=11)
def rec(pos, rot, col='#101012', lab='#e8a02a'):
    m = mat(col, 0.22, coat=0.5, coatr=0.1); G = [lathe([(0.001, 0)] + [(r, 0.02 + 0.0035 * (i % 2) * (0.40 < r < 1.45)) for i, r in enumerate(np.linspace(0.36, 1.5, 150))] + [(1.5, 0), (0.001, 0)], m, seg=200), lathe([(0.03, 0.026), (0.48, 0.026)], mat(lab, 0.5))]; G.append(ring(0.4, 0.008, mat('#ffffff', 0.5), (0, 0, 0.026), n=80, m=6)); G.append(ring(0.07, 0.01, mat('#ffffff', 0.5), (0, 0, 0.026), n=40, m=6)); return place(join(G), pos, rot)
def sleeve(pos, rot, k, s=3.1):
    def f(im, g, W, H):
        r = random.Random(k)
        if k == 1: grad(im, '#f2542d', '#f5a13c', '#f27a30'); [g.ellipse((W / 2 - q, H * 0.56 - q, W / 2 + q, H * 0.56 + q), fill=c) for q, c in ((190, (250, 226, 170)), (150, (242, 100, 60)), (110, (250, 226, 170)), (70, (120, 30, 60)))]; g.rectangle((0, H * 0.62, W, H), fill=(46, 20, 60)); [g.rectangle((0, H * 0.62 + i * 26, W, H * 0.62 + i * 26 + 9 - i), fill=(242, 110, 60)) for i in range(7)]
        elif k == 2: grad(im, '#0e1a3a', '#24406a'); [g.line([(x, H * 0.5 + 90 * exp(-((x - W / 2) / 120) ** 2) * sin(x * 0.07 + i) * -1 + i * 15 - 110) for x in range(40, W - 40, 6)], fill=(230, 236, 246), width=3) for i in range(15)]
        else: im.paste((240, 232, 216), (0, 0, W, H)); [g.polygon([(r.uniform(0, W), r.uniform(0, H)) for _ in range(3)], fill=r.choice([(20, 90, 110), (230, 80, 60), (240, 180, 60), (30, 30, 36)])) for _ in range(9)]
    q = box((s, s, 0.05), mat('#e8e2d4', 0.5), bev=0.006); t = mesh([(-s / 2, -s / 2, 0.0262), (s / 2, -s / 2, 0.0262), (s / 2, s / 2, 0.0262), (-s / 2, s / 2, 0.0262)], [(0, 1, 2, 3)], mat(img=picture(512, 512, f), rough=0.35, coat=0.3), smooth=False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); return place(join([q, t]), pos, rot)
@prop
def vinyl(o): seed(2); sleeve((-1.2, 0.9, 1.66), (76, 0, 10), 2); rec((0.9, 0.95, 1.56), (76, 0, -8), '#c4202c', '#f4ead2'); sleeve((0.9, 0.35, 1.6), (74, 0, -8), 1); rec((-0.9, -0.5, 0.04), (0, 0, 0)); shoot(o, yaw=0, pitch=20, at=(0, 0, 1.2), dist=11, lens=84, f=11)
@prop
def books(o):
    seed(7); pg = mat('#f2e8d2', 0.8, wave=(24, 0.8, 0.4, 'Z')); C = ['#c8402c', '#1f5a7a', '#e8b03a', '#3a6a4a', '#f0e6d6', '#6a3a6a', '#e87a5a', '#2a2a34']; z = 0
    def book(w, d, t, c, k=0):
        m = mat(c, 0.45, coat=0.3); G = [box((w - 0.06, d - 0.05, t - 0.04), pg, (0.0, 0, 0), bev=0.004), box((w, d, 0.022), m, (0, 0, t / 2 - 0.011), bev=0.004), box((w, d, 0.022), m, (0, 0, -t / 2 + 0.011), bev=0.004), box((0.022, d, t), m, (-w / 2, 0, 0), bev=0.008)]; h = mat('#fbf6ea' if c not in ('#f0e6d6', '#e8b03a') else '#2a2a30', 0.5); G += [box((0.004, d * 0.44, t * 0.34), h, (-w / 2 - 0.0125, -d * 0.08, 0), bev=0), box((0.004, d * 0.1, t * 0.3), h, (-w / 2 - 0.0125, d * 0.34, 0), bev=0)]
        G += [box((w * 0.56, d * 0.09, 0.003), h, (0, d * 0.28, t / 2 + 0.001), bev=0), box((w * 0.4, d * 0.03, 0.003), h, (0, d * 0.17, t / 2 + 0.001), bev=0), place(lathe([(0.001, 0), (w * 0.24, 0)], mat(C[(k + 3) % 8], 0.5)), (0, -d * 0.14, t / 2 + 0.002))]; return join(G)
    for i in range(6): t = RND.uniform(0.2, 0.34); w, d = RND.uniform(1.15, 1.4), RND.uniform(1.65, 1.95); place(book(w, d, t, C[i], i), (RND.uniform(-.06, .06), RND.uniform(-.06, .06), z + t / 2), (0, 0, 90 + RND.uniform(-9, 9))); z += t
    place(book(1.2, 1.7, 0.24, C[6], 6), (1.5, 0.1, 0.98), (90, 0, -20 + 90 - 90)); 
    for q in bpy.context.scene.objects: pass
    def pgs(s): return lambda u, v: (s * u * 1.05, (v - 0.5) * 1.55, 0.05 + 0.2 * sin(min(1, u * 1.5) * pi) ** 0.8 * (1 - u * 0.5) + 0.02 * u)
    [place(surf(pgs(s), 40, 6, mat('#f8f1e0', 0.7), solid=0.05), (0.1, 0, z + 0.02), (0, 0, 12)) for s in (-1, 1)]; [place(join([box((0.72, 0.02, 0.004), mat('#8a8478', 0.8), (s * 0.55, 0.62 - i * 0.075, 0.21 - 0.0 * i), (0, s * 7, 0), bev=0) for i in range(17)]), (0.1, 0, z + 0.035), (0, 0, 12)) for s in (-1, 1)]; shoot(o, yaw=6, pitch=20, at=(0, 0, 0.9), dist=8, lens=80, f=9)
@prop
def mic(o):
    seed(2); g = mat('#d8d8dc', 0.2, metal=1); G = [blob((0, 0, 1.2), (0.4, 0.4, 0.42), mat('#26262a', 0.6), 0, div=5)] + [ring(0.42 * cos(e), 0.0085, g, (0, 0, 1.2 + 0.44 * sin(e)), n=90, m=6) for e in np.linspace(-1.2, 1.5, 34)] + [tube([(0.42 * cos(e) * cos(a), 0.42 * cos(e) * sin(a), 1.2 + 0.44 * sin(e)) for e in np.linspace(-1.2, 1.52, 14)], 0.0085, g, k=3, seg=6) for a in np.linspace(0, 2 * pi, 57)[:-1]] + [ring(0.425, 0.05, GOLD(), (0, 0, 1.16)), lathe([(0.26, 0.84), (0.31, 0.8), (0.28, 0.6), (0.2, -0.6), (0.19, -1.2), (0.17, -1.26), (0.001, -1.27)], PLA('#17171a', 0.25), k=6), ring(0.305, 0.02, GOLD(), (0, 0, 0.8)), ring(0.205, 0.015, GOLD(), (0, 0, -0.5)), box((0.06, 0.05, 0.2), GOLD(), (0, -0.265, 0.36), bev=0.01)]; place(join(G), (0, 0, 0), (28, 24, 0)); shoot(o, yaw=0, pitch=5, at=(0, 0, 0.3), dist=8, lens=84, shadow=False, rime=30, rim=170)
@prop
def weights(o):
    seed(2); c = mat('#d8dade', 0.22, metal=1, wave=(60, 0.5, 1)); r = mat('#1c1c1f', 0.6, bump=(50, 0.4))
    def bell(pos, rot, R=0.5, col='#e8b21c'):
        G = [tube([(-0.36, 0, 0), (0, 0, 0), (0.36, 0, 0)], [0.09, 0.1, 0.09], c, k=6, seg=24)]
        for s in (-1, 1): G += [place(lathe([(0.001, 0), (R * 0.9, 0), (R, 0.06), (R, 0.38), (R * 0.9, 0.46), (R * 0.5, 0.47), (R * 0.46, 0.44), (0.001, 0.44)], r, seg=6, k=1, smooth=False), (s * 0.34, 0, 0), (0, s * 90, 0)), place(ring(R * 0.52, 0.03, mat(col, 0.35)), (s * 0.81, 0, 0), (0, 90, 0))]
        return place(join(G), pos, rot)
    bell((-0.55, -0.4, 0.44), (0, 0, 16)); bell((-0.4, 0.75, 0.44), (0, 0, -8)); k = mat('#e8b21c', 0.4, coat=0.3); G = [blob((0, 0, 0.52), (0.55, 0.55, 0.52), k, 0, div=5, fn=lambda p: (p.x, p.y, max(p.z, -0.46))), tube([(-0.32, 0, 0.9), (-0.4, 0, 1.25), (-0.26, 0, 1.52), (0.26, 0, 1.52), (0.4, 0, 1.25), (0.32, 0, 0.9)], 0.085, mat('#1c1c1f', 0.4, coat=0.2), k=10, seg=20), place(lathe([(0.001, 0), (0.3, 0)], mat('#1c1c1f', 0.5)), (0, -0.545, 0.52), (90, 0, 0))]; place(join(G), (1.35, 0.1, -0.05), (0, 0, -14)); shoot(o, yaw=0, pitch=16, at=(0, 0, 0.5), dist=9, lens=82, f=11)

# ---------------------------------------------------------------- toys
def fur(o, n, col, L=0.09, col2=None, w=0.007):
    bpy.context.view_layer.update(); me = o.data; A = np.array([p.area for p in me.polygons]); A = np.cumsum(A / A.sum()); T = []; k = 7
    for c in (col, mix(col, col2 or '#ffffff', 0.35), mix(col, '#000000', 0.12)):
        V, F = [], []
        for i in range(k): a = i * 2.4; r = 0.022 * sqrt(i); b = Vector((r * cos(a), r * sin(a), -0.01)); d = Vector((cos(a) * 0.35 + 0.35, sin(a) * 0.35, 1)).normalized() * L * RND.uniform(0.7, 1.1); s = Vector((-sin(a), cos(a), 0)) * w; j = len(V); V += [b - s, b + s, b + d * 0.6 + s * 0.6 + Vector((0.01, 0, 0)), b + d * 0.6 - s * 0.6 + Vector((0.01, 0, 0)), b + d + Vector((0.03, 0, -0.01))]; F += [(j, j + 1, j + 2, j + 3), (j + 3, j + 2, j + 4)]
        q = mesh(V, F, mat(c, 0.7, sheen=0.3)); q.location = (0, 0, -9); T.append(q)
    M = o.matrix_world; R = M.to_3x3().normalized()
    for x in range(n): p = me.polygons[int(np.searchsorted(A, RND.random()))]; v = [me.vertices[i].co for i in p.vertices]; a, b = RND.random(), RND.random(); a, b = (a, b) if a + b < 1 else (1 - a, 1 - b); c = v[0] + (v[1] - v[0]) * a + (v[2] - v[0]) * b; nn = R @ p.normal; q = inst(T[x % 3], M @ c, s=RND.uniform(0.8, 1.2)); q.rotation_euler = orient(nn + Vector((0, 0, -0.35)), RND.random() * 6)
def plush(pos, yaw, col, belly, ear='bear', s=1.0, scarf=None, n=9000):
    m = mat(col, 0.8); W = Matrix.Translation(pos) @ Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Scale(s, 4); P = lambda p: W @ Vector(p); G = []
    def part(p, r, c=None, k=0.2): o = blob(P(p), tuple(v * s for v in r), mat(c or col, 0.8), 0.02, div=5, rot=(0, 0, yaw)); G.append((o, c or col, k)); return o
    part((0, 0, 0.5), (0.52, 0.44, 0.52), k=.22); part((0, -0.03, 1.3), (0.56, 0.5, 0.5), k=.24); part((0, -0.36, 0.5), (0.34, 0.14, 0.36), belly, 0.07); part((0, -0.44, 1.18), (0.2, 0.15, 0.15), belly, .05)
    for x in (-1, 1):
        part((x * 0.5, -0.2, 0.68), (0.17, 0.32, 0.17), k=.07); part((x * 0.3, -0.52, 0.16), (0.2, 0.32, 0.19), k=.07)
        if ear == 'bear': part((x * 0.4, 0, 1.68), (0.18, 0.1, 0.18), k=.05)
        elif ear == 'bunny': part((x * 0.22, 0.02, 2.06), (0.13, 0.09, 0.46), k=.07)
        else: o = blob(P((x * 0.34, 0, 1.74)), (0.17 * s, 0.1 * s, 0.24 * s), m, 0, div=4, fn=lambda p: (p.x * (1 - 0.8 * ss(-0.05, 0.24 * s, p.z)), p.y, p.z), rot=(0, x * 14, yaw)); G.append((o, col, 0.05))
        e = blob(P((x * 0.2, -0.5, 1.36)), (0.055 * s, 0.035 * s, 0.065 * s), mat('#0c0a0a', 0.05, coat=1), 0, div=4, rot=(0, 0, yaw)); blob(P((x * 0.2 - 0.015, -0.545, 1.385)), (0.014 * s,) * 3, mat('#ffffff', 0.3, emit=1), 0, div=2); c = blob(P((x * 0.33, -0.45, 1.18)), (0.07 * s, 0.03 * s, 0.045 * s), mat('#f0a0a0', 0.8), 0, div=3, rot=(0, 0, yaw))
    blob(P((0, -0.585, 1.23)), (0.055 * s, 0.03 * s, 0.038 * s), mat('#3a1e18', 0.2, coat=0.6), 0, div=4, rot=(0, 0, yaw)); T = [P(p) for p in ((-0.07, -0.585, 1.12), (0, -0.6, 1.15), (0.07, -0.585, 1.12))]; tube(T, 0.009 * s, mat('#3a1e18', 0.5), k=6, seg=6)
    if scarf: q = ring(0.36 * s, 0.1 * s, mat(scarf, 0.85, wave=(16, 0.6, 1), sheen=0.3), P((0, -0.02, 0.9)), n=80, m=20, fn=lambda p, a, b: (p[0] * 1.08, p[1], p[2] * 0.9)); place(box((0.17 * s, 0.05 * s, 0.4 * s), mat(scarf, 0.85, sheen=0.3), bev=0.02), P((0.2, -0.5, 0.72)), (-14, -6, yaw))
    for o, c, k in G: fur(o, int(n * k), c, 0.085 * s, None, 0.0065 * s)
@prop
def plushes(o): seed(3); plush((0, 0, 0), 4, '#c98a4c', '#f4dfc0', 'bear', 1.0, '#c4282e'); plush((-1.25, 0.2, 0), 14, '#f4b8c8', '#fff4f2', 'bunny', 0.86); plush((1.22, 0.2, 0), -14, '#8fb8d8', '#f4f8fb', 'cat', 0.88, '#f0c23a'); shoot(o, yaw=0, pitch=8, at=(0, 0, 0.9), dist=9, lens=84, f=11)
def figure_(pos, yaw, body, hood, face='#ffe6d4', ears=0, s=1.0, eye='#1a1a22'):
    m, h = mat(body, 0.18, coat=0.8), mat(hood, 0.18, coat=0.8); f = mat(face, 0.22, coat=0.7); G = [blob((0, 0, 1.25), (0.62, 0.56, 0.56), h, 0, div=5), blob((0, -0.12, 1.2), (0.5, 0.47, 0.43), f, 0, div=5), lathe([(0.001, 0.24), (0.32, 0.24), (0.4, 0.3), (0.37, 0.55), (0.24, 0.8), (0.16, 0.86), (0.001, 0.86)], m, k=6)]
    for x in (-1, 1):
        G += [blob((x * 0.17, -0.06, 0.13), (0.15, 0.2, 0.14), h, 0, sq=0.8, div=4), tube([(x * 0.22, 0, 0.74), (x * 0.4, -0.06, 0.58), (x * 0.44, -0.16, 0.42)], [0.085, 0.085, 0.09], m, k=8, seg=18), blob((x * 0.45, -0.18, 0.36), (0.09, 0.09, 0.09), f, 0, div=4), blob((x * 0.2, -0.555, 1.2), (0.075, 0.03, 0.1), mat(eye, 0.05, coat=1), 0, div=4), blob((x * 0.2 - 0.02, -0.582, 1.245), (0.022, 0.01, 0.026), mat('#ffffff', 0.2, emit=1), 0, div=3), blob((x * 0.33, -0.475, 1.08), (0.075, 0.03, 0.04), mat('#f58a8a', 0.5), 0, div=3)]
        if ears == 1: G.append(blob((x * 0.36, 0, 1.76), (0.17, 0.12, 0.24), h, 0, div=4, fn=lambda p: (p.x * (1 - 0.7 * ss(0, 0.24, p.z)), p.y, p.z), rot=(0, x * 12, 0)))
        if ears == 2: G.append(blob((x * 0.2, 0.05, 2.05), (0.12, 0.09, 0.42), h, 0, div=4, rot=(0, x * 9, 0)))
        if ears == 3: G.append(tube([(x * 0.3, 0, 1.7), (x * 0.42, 0, 1.92), (x * 0.36, 0, 2.08)], [0.1, 0.07, 0.015], mat('#f4e8c8', 0.2, coat=0.8), k=8, seg=18))
    G += [tube([(-0.05, -0.585, 1.07), (0, -0.59, 1.05), (0.05, -0.585, 1.07)], 0.011, mat(eye, 0.4), k=6, seg=8), blob((0, -0.36, 0.55), (0.08, 0.03, 0.08), mat('#f8d850', 0.15, coat=0.8), 0, div=3)]; return place(join(G), pos, (0, 0, yaw), s)
@prop
def figures(o): seed(3); figure_((0, 0, 0), 0, '#f4c62c', '#f4c62c', ears=1); figure_((-1.15, 0.3, 0), 12, '#8a6ad8', '#b49af0', ears=2, s=0.92); figure_((1.15, 0.3, 0), -12, '#d8342c', '#e8503c', ears=3, s=0.95); shoot(o, yaw=0, pitch=8, at=(0, 0, 0.9), dist=9, lens=84, f=11, rime=50)
@prop
def piggy(o):
    seed(3); m = mat('#f28ca4', 0.14, coat=0.9, sss=0.03); G = [blob((0, 0, 0.8), (0.85, 0.62, 0.6), m, 0, div=6), place(lathe([(0.001, 0.1), (0.19, 0.1), (0.24, 0.04), (0.26, -0.2)], m, k=6), (-0.86, 0, 0.78), (0, -90, 0)), box((0.36, 0.05, 0.02), mat('#5a1a2a', 0.8), (0.05, 0, 1.4), bev=0.004)]
    for y in (-1, 1): G += [blob((-0.955, y * 0.08, 0.79), (0.02, 0.032, 0.05), mat('#a83a58', 0.5), 0, div=3), blob((-0.72, y * 0.32, 0.98), (0.045, 0.045, 0.06), mat('#141014', 0.05, coat=1), 0, div=4), blob((-0.46, y * 0.36, 1.34), (0.14, 0.06, 0.2), m, 0, div=4, fn=lambda p: (p.x * (1 - 0.7 * ss(0, 0.2, p.z)), p.y, p.z), rot=(y * -24, -16, 0))]
    G += [tube([(x, y, 0.4), (x, y, 0.1), (x, y, 0.0)], [0.16, 0.14, 0.15], m, k=4, seg=24) for x in (-0.42, 0.42) for y in (-0.28, 0.28)] + [tube([(0.83, 0, 0.86), (0.98, 0.06, 0.96), (0.96, 0, 1.08), (0.9, -0.05, 0.98), (1.02, 0, 0.9)], 0.028, m, k=8, seg=10)]; place(join(G), (0, 0, 0), (0, 0, 26)); g, c = GOLD(0.18), None
    def coin(p, r): place(join([lathe([(0.001, 0.02), (0.2, 0.02), (0.205, 0.035), (0.23, 0.035), (0.235, 0.02), (0.235, -0.02), (0.23, -0.035), (0.205, -0.035), (0.2, -0.02), (0.001, -0.02)], g, seg=70)]), p, r)
    [coin((-1.25, -0.5, 0.036 + i * 0.072), (0, 0, 0)) for i in range(5)]; [coin((-0.75, -0.95, 0.036 + i * 0.072), (0, 0, 0)) for i in range(3)]; coin((0.95, -0.75, 0.036), (0, 0, 0)); coin((1.2, -0.45, 0.06), (8, 5, 0)); coin((0.05, 0.02, 1.62), (90, 0, 30)); shoot(o, yaw=0, pitch=12, at=(0, 0, 0.8), dist=8, lens=82, f=11)

# ---------------------------------------------------------------- rooms: the whole picture, walls and floor
def room(wall_, floor, skirting='#f4f0e8', rug=None):
    a = box((40, 0.1, 20), mat(wall_, 0.9, bump=(40, 0.1)), (0, 2.2, 9.9), bev=0); b = box((40, 24, 0.1), mat(floor[0], 0.45, coat=0.15, var=(floor[1], 0.8, 0.3), wave=(1.1, 0.4, 6)), (0, -8, -0.05), bev=0); c = box((40, 0.04, 0.18), mat(skirting, 0.5), (0, 2.13, 0.09), bev=0.01); [q.__setitem__('far', 1) for q in (a, b, c)]
    if rug: q = lathe([(0.001, 0.03), (2.1, 0.03), (2.2, 0.015), (2.2, 0)], mat(rug, 1.0, bump=(26, 0.8), sheen=0.4), squash=(1.25, 0.75), pos=(0.1, -0.7, 0)); q['far'] = 1
def pillow(p, s, c, rot, o=0): return blob(p, (s, s * 0.34, s), mat(c, 0.9, bump=(70, 0.4), sheen=0.3), 0.03, 1.6, div=5, sq=0.62, rot=rot, fn=lambda q: (q.x, q.y * (1.1 - 0.9 * max(abs(q.x), abs(q.z)) ** 3 / s ** 3 * 0.8), q.z))
def couch(c, w=3.2, x=0, y=1.1, leg='#b07a48'):
    m = mat(c, 0.95, bump=(80, 0.5), bump2=(4, 0.15), sheen=0.35); d = lambda s, p, r=None, b=0.09: place(box(s, m, bev=b), p, r); d((w, 1.15, 0.3), (x, y, 0.42)); d((w, 0.36, 0.95), (x, y + 0.48, 0.78), (-6, 0, 0)); [d((0.32, 1.15, 0.62), (x + s * (w / 2 + 0.06), y, 0.56)) for s in (-1, 1)]; n = 2 if w < 3.6 else 3
    for i in range(n): u = (w - 0.1) / n; blob((x - w / 2 + 0.05 + u * (i + 0.5), y - 0.08, 0.68), (u * 0.505, 0.55, 0.16), m, 0.015, div=5, sq=0.42); q = blob((x - w / 2 + 0.05 + u * (i + 0.5), y + 0.3, 1.05), (u * 0.5, 0.2, 0.36), m, 0.02, div=5, sq=0.45); q.rotation_euler = (-0.16, 0, 0)
    [tube([(x + sx * (w / 2 - 0.1), y + sy * 0.4, 0.3), (x + sx * (w / 2 - 0.04), y + sy * 0.44, 0.0)], [0.045, 0.03], mat(leg, 0.4, coat=0.3), k=2) for sx in (-1, 1) for sy in (-1, 1)]
def lamp(x, y, H=2.7, c='#f8ead0', st='#2a2624'):
    m = mat(st, 0.35, metal=0.4); lathe([(0.001, 0), (0.28, 0), (0.28, 0.03), (0.03, 0.05), (0.02, 0.06), (0.02, H)], m, pos=(x, y, 0)); lathe([(0.3, 0), (0.42, -0.5)], mat(c, 0.8, emit=1.1), k=2, pos=(x, y, H + 0.1), solid=0.01); l = bpy.data.lights.new('b', 'POINT'); l.energy = 34; l.color = (1, 0.72, 0.42); l.shadow_soft_size = 0.12; q = bpy.data.objects.new('b', l); bpy.context.scene.collection.objects.link(q); q.location = (x, y, H - 0.15)
def leafy(x, y, h=1.6, c='#3a6a36', pot='#e8e0d2'):
    lathe([(0.001, 0), (0.24, 0), (0.32, 0.5), (0.29, 0.5), (0.26, 0.42), (0.001, 0.42)], mat(pot, 0.6), k=2, pos=(x, y, 0)); m = mat(c, 0.35, coat=0.3, var=('#5a8a4a', 3, 0.25))
    for i in range(17):
        a, e = i * 2.4, RND.uniform(0.55, 1.35); d = Vector((cos(a) * cos(e), sin(a) * cos(e) * 0.6, sin(e))); b = Vector((x, y, 0.42)); L = h * RND.uniform(0.5, 1.0); t = b + d * L; tube([b, b + d * L * 0.5 + Vector((0, 0, 0.1)), t], 0.014, mat('#4a6a34', 0.5), k=5, seg=8); q = surf(lambda u, v: ((v - 0.5) * 0.36 * sin(max(0.001, u) ** 0.8 * pi) ** 0.8, 0.09 * abs(v - 0.5), u * 0.6 - 0.24 * u * u), 20, 10, m, solid=0.006); q.location = t; q.rotation_euler = orient(d + Vector((0, -0.2, -0.3)), a)
def frame(x, z, w, h, k):
    def f(im, g, W, H):
        im.paste((246, 240, 230), (0, 0, W, H)); r = random.Random(k); C = [(214, 110, 72), (58, 92, 102), (232, 186, 110), (60, 60, 64)]
        if k % 2: g.pieslice((W * .15, H * .3, W * .85, H * .3 + W * .7), 180, 360, fill=C[0]); g.rectangle((W * .15, H * .66, W * .85, H * .72), fill=C[1]); g.ellipse((W * .56, H * .12, W * .76, H * .12 + W * .2), fill=C[2])
        else: [g.ellipse((r.uniform(.05, .5) * W, r.uniform(.1, .5) * H, r.uniform(.5, .95) * W, r.uniform(.5, .9) * H), fill=C[i]) for i in range(3)]
    box((w, 0.05, h), mat('#b88a58', 0.5), (x, 2.12, z), bev=0.008); a, b = w / 2 - 0.05, h / 2 - 0.05; mesh([(x - a, 2.092, z - b), (x + a, 2.092, z - b), (x + a, 2.092, z + b), (x - a, 2.092, z + b)], [(0, 1, 2, 3)], mat(img=picture(300, int(300 * h / w), f), rough=0.6), smooth=False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def table_(x, y, r=0.55, h=0.55, c='#c89a68', legs=3):
    m = mat(c, 0.4, coat=0.3, wave=(1.4, 0.3, 4), var=('#a87846', 2, 0.3)); lathe([(0.001, h - 0.05), (r - 0.02, h - 0.05), (r, h - 0.03), (r, h - 0.01), (r - 0.02, h), (0.001, h)], m, pos=(x, y, 0)); [tube([(x + r * 0.5 * cos(a), y + r * 0.5 * sin(a), h - 0.04), (x + r * 0.85 * cos(a), y + r * 0.85 * sin(a), 0)], [0.035, 0.025], m, k=2) for a in [i * 2 * pi / legs + 0.5 for i in range(legs)]]
ROOM = dict(shadow=False, yaw=0, pitch=7, at=(0, 0, 1.3), lens=60, dist=11, key=(-50, 48, 235, 3.0, '#fff2e2'), fill=44, rim=0, pad=(0, 0, 0, 0))
def living(o, k):
    seed(k + 2); S = [('#e6ddd0', ('#c49a6c', '#a87c50'), '#f0ebe0', '#8a9a7c', '#e8e0d0'), ('#d8a890', ('#d8b88c', '#c09a68'), '#f8f0e4', '#e8e0d2', '#c86a4a'), ('#2e5a6a', ('#b48458', '#946840'), '#f2e8d8', '#e8b03a', '#e0d8c8')][k]; room(S[0], S[1], rug=S[2]); couch(S[3], 3.4 if k != 1 else 2.7, 0.1); pillow((-1.0, 0.95, 1.12), 0.34, S[4], (-14, 8, 8)); pillow((1.25, 0.95, 1.12), 0.34, '#d8a03a' if k == 0 else '#3a5a5a' if k == 1 else '#e06a4a', (-14, -8, -10)); lamp(2.7, 1.3, 2.6); leafy(-2.75, 1.4, 1.6); table_(0.3, -0.7, 0.72, 0.6)
    lathe([(0.001, 0), (0.09, 0), (0.12, 0.16), (0.11, 0.17), (0.08, 0.02), (0.001, 0.02)], mat('#f4f0e8', 0.3, coat=0.4), pos=(0.02, -0.85, 0.6), k=3); box((0.5, 0.36, 0.06), mat('#d8503a', 0.5), (0.55, -0.66, 0.63), (0, 0, 20), bev=0.01); box((0.46, 0.33, 0.05), mat('#f0e8d8', 0.5), (0.54, -0.66, 0.69), (0, 0, 8), bev=0.01); frame(-0.75, 2.75, 0.8, 1.05, 1); frame(0.35, 2.75, 1.0, 1.05, 2)
@prop
def room1(o): living(o, 0); shoot(o, w=1500, h=1000, big=1300, **ROOM)
@prop
def room2(o): living(o, 1); shoot(o, w=1500, h=1000, big=1300, **ROOM)
@prop
def room3(o): living(o, 2); shoot(o, w=1500, h=1000, big=1300, **ROOM)
@prop
def bedroom(o):
    seed(4); room('#4a4038', ('#5a4a40', '#4a3c34'), '#3a302a'); w = mat('#fbf9f4', 0.85, bump=(5, 0.5), sheen=0.2); hb = box((5.4, 0.14, 1.9), mat('#7a5236', 0.4, coat=0.2, wave=(1.2, 0.5, 4), var=('#5e3c26', 1.6, 0.3)), (0, 2.08, 1.0), bev=0.02); hb['far'] = 1
    box((3.0, 3.3, 0.4), mat('#3a302a', 0.6), (0, 0.4, 0.24), bev=0.03); box((2.9, 3.2, 0.42), w, (0, 0.4, 0.62), bev=0.12); surf(lambda u, v: ((u - 0.5) * 3.16, -1.28 + 2.3 * v, 0.9 + 0.05 * nz((u * 4, v * 3, 0), 1.5, 3) - 0.5 * max(0, abs(u - 0.5) * 2 - 0.92) / 0.08 - 0.34 * max(0, 0.06 - v) / 0.06), 90, 70, w, solid=0.05, sub=1, uvs=False); surf(lambda u, v: ((u - 0.5) * 3.22, -1.32 + 0.75 * v, 0.95 + 0.015 * nz((u * 5, v * 3, 0), 1.5, 5) - 0.5 * max(0, abs(u - 0.5) * 2 - 0.92) / 0.08 - 0.36 * max(0, 0.12 - v) / 0.12), 90, 30, mat('#8a3a30', 0.8, bump=(50, 0.4), sheen=0.3), solid=0.04, uvs=False)
    for x in (-0.72, 0.72): pillow((x, 1.55, 1.2), 0.5, '#fbf9f4', (-28, 0, 0)).scale = (1.35, 1, 0.9); pillow((x, 1.25, 1.12), 0.42, '#fbf9f4', (-34, 0, 0)).scale = (1.3, 1, 0.9)
    pillow((0, 1.0, 1.08), 0.3, '#8a3a30', (-34, 0, 0)).scale = (1.5, 1, 0.9)
    for x in (-2.1, 2.1): box((0.8, 0.7, 0.6), mat('#6a4630', 0.45, coat=0.2), (x, 1.6, 0.3), bev=0.02); lathe([(0.001, 0), (0.13, 0), (0.05, 0.08), (0.04, 0.4)], GOLD(0.3), pos=(x, 1.65, 0.6), k=3); lathe([(0.2, 0.75), (0.3, 0.32)], mat('#fbe6c0', 0.8, emit=2.2), pos=(x, 1.65, 0.6), k=2, solid=0.01); l = bpy.data.lights.new('b', 'POINT'); l.energy = 60; l.color = (1, 0.7, 0.4); l.shadow_soft_size = 0.1; q = bpy.data.objects.new('b', l); bpy.context.scene.collection.objects.link(q); q.location = (x, 1.6, 1.15)
    shoot(o, w=1500, h=1000, big=1300, **{**ROOM, 'pitch': 15, 'key': (-55, 50, 170, 3.0, '#ffe8cc'), 'fill': 40, 'world': 0.18})
