# The food and the drinks that are photographed for the adverts (photo.py)
from kit import *

# ---------------------------------------------------------------- burgers and fries
def bun_top(z, R=1.0, H=0.62, n=170, sd=1):
    c = lambda p, m: mix(mix('#eec07a', '#b9641c', ss(0.02, 0.2, p.z / H * 0.62)), '#863a0e', ss(0.12, 0.5, p.z / H * 0.62) * (0.8 + 0.6 * nz(p, 2.2, sd)))
    prof = [(0.001, 0), (0.7 * R, 0), (0.95 * R, 0.015), (1.02 * R, 0.09), (1.035 * R, 0.2), (0.99 * R, 0.36), (0.86 * R, 0.5), (0.62 * R, 0.595), (0.32 * R, 0.63), (0.001, 0.64)]; prof = [(r, q * H / 0.64) for r, q in prof]
    o = lathe(prof, vmat(rough=0.38, sss=0.05, coat=0.35, coatr=0.25, bump=(26, 0.12), bump2=(5, 0.25)), k=6, nf=lambda p: 0.018 * fbm(p, 1.6, sd), col=c, pos=(0, 0, z))
    sm = mat('#f6e6be', 0.42, sss=0.004, bump=(30, 0.1)); s0 = blob((0, 0, -9), (0.05, 0.031, 0.018), sm, 0.05, div=3, fn=lambda p: (p.x, p.y * (1 - 0.45 * ss(-0.02, 0.05, p.x)), p.z)); Q = []; top = top_of(o)
    for i in range(n * 9):
        if len(Q) >= n: break
        a, t = RND.random() * 2 * pi, sqrt(RND.random()) * 0.97; x, y = cos(a) * t * R, sin(a) * t * R
        if RND.random() < t * 0.5 or any((x - b) ** 2 + (y - c) ** 2 < 0.0085 for b, c in Q): continue
        loc, nr = top(x, y); Q.append((x, y)); q = inst(s0, loc + Vector((0, 0, z)) + nr * 0.006); q.rotation_euler = orient(nr, RND.random() * 6)
def patty(z, R=1.0, H=0.2, sd=3):
    m = mat('#4a2413', 0.42, bump=(13, 0.9), bump2=(42, 0.6), var=('#2a130b', 7, 0.16), coat=0.35, coatr=0.2, spec=0.6)
    return lathe([(0.001, 0), (0.8 * R, 0.0), (0.97 * R, 0.02), (1.02 * R, H * 0.5), (0.97 * R, H - 0.02), (0.8 * R, H), (0.001, H)], m, seg=260, k=9, nf=lambda p: 0.05 * fbm(p, 5, sd, 4) + 0.02 * nz(p, 1.4, sd), pos=(0, 0, z))
def cheese(z, R=1.0, a=20, S=1.0, drop=0.42):
    def f(u, v):
        x, y = (u * 2 - 1) * S, (v * 2 - 1) * S; r = sqrt(x * x + y * y); d = max(0, r - R * 0.97); k = max(abs(x), abs(y)) / S; q = (d * 1.0) if d < 0.05 else 0.05 + (d - 0.05) * (0.45); s = (R * 0.97 + min(d, q)) / r if d else 1; w = 0.02 * nz((x, y, 0), 2.4, a)
        return (x * s, y * s, -drop * 1.7 * d ** 1.25 + w * (1 if d else 0.3))
    return place(surf(f, 60, 60, mat('#ff9c08', 0.24, sss=0.05, sssr=(1, 0.55, 0.12), coat=0.3, coatr=0.12), solid=0.045, sub=1), (0, 0, z), (0, 0, a))
def lettuce(z, R=1.0, sd=2, col=('#5fa51c', '#d5e88a'), amp=0.13):
    def f(u, v): a = u * 2 * pi; r = R * (0.5 + 0.62 * v + 0.07 * nz((cos(a), sin(a), 0), 2.2, sd)); k = v ** 2.2; h = amp * k * (sin(a * 17 + 3 * nz((cos(a), sin(a), 0), 3, sd)) + 0.8 * sin(a * 31 + v * 4 + sd)) * (0.75 + 0.5 * nz((cos(a), sin(a), 2), 3, sd)) - 0.1 * k; r += 0.05 * k * sin(a * 23 + sd); return (r * cos(a), r * sin(a), h)
    c = lambda p, m: mix(col[1], col[0], ss(0.72, 1.1, sqrt(p.x ** 2 + p.y ** 2) / R) * (0.8 + 0.5 * nz(p, 5, sd)))
    return place(surf(f, 420, 22, vmat(rough=0.32, sss=0.05, sssr=(0.5, 1, 0.2), bump=(9, 0.4), coat=0.25), cu=True, col=c, solid=0.014, sub=1, uvs=False), (0, 0, z))
def slice_(z, R, H, col, pos=(0, 0), tilt=(0, 0, 0), edge=None):
    m = mat(col, 0.16, sss=0.1, sssr=(1, 0.2, 0.1), coat=0.5, bump=(6, 0.1)); return lathe([(0.001, 0), (R * 0.94, 0), (R, H * 0.25), (R, H * 0.75), (R * 0.94, H), (0.001, H)], m, k=4, nf=lambda p: 0.012 * nz(p, 3, z), pos=(pos[0], pos[1], z), rot=tilt)
def onion(z, R=0.75, n=5):
    for i in range(n): a = i * 1.3; ring(0.36 + 0.09 * i, 0.035, mat('#f4ecf2', 0.2, sss=0.08, coat=0.4), (0.1 * cos(a), 0.1 * sin(a), z), n=70, m=14, fn=lambda p, u, v: (p[0], p[1], p[2] * 1.5 + 0.02 * sin(u * 3 + i)))
def fries(pos=(1.75, 0.35, 0), box_=True, n=46, yaw=0, col='#c8191e'):
    m = mat('#f2bd4c', 0.42, sss=0.02, sssr=(1, 0.8, 0.5), var=('#dc9130', 3.2, 0.22), bump=(22, 0.35)); L = []
    for i in range(n):
        u, v = RND.uniform(-1, 1), RND.uniform(-1, 1); l = RND.uniform(1.0, 1.5); b = box((0.085, 0.085, l), m, bev=0.012); b.data = b.data.copy(); L.append(place(b, (u * 0.42, 0.02 + v * 0.09, 0.62 + l / 2 - 0.3 + 0.16 * (1 - u * u) + RND.uniform(-0.1, 0.16)), (v * -5 + RND.uniform(-3, 3), u * 13 + RND.uniform(-6, 6), RND.uniform(0, 90))))
    if box_:
        c = mat(col, 0.45, coat=0.15)
        def f(u, v):
            a = u * 2 * pi; k = 0.62 + 0.38 * v; sx = abs(cos(a)) ** 0.7 * (1 if cos(a) > 0 else -1); sy = abs(sin(a)) ** 0.7 * (1 if sin(a) > 0 else -1); top = 0.82 + (0.3 if sin(a) > 0 else -0.16) * (1 - abs(sx) ** 2.4) * (1 if sin(a) > 0 else 1); return (0.52 * k * sx, (0.22 * (1.15 - 0.2 * v)) * sy, v * top)
        L.append(surf(f, 96, 24, c, cu=True, solid=0.012))
    g = join(L); g.location = pos; g.rotation_euler = (0, 0, math.radians(yaw)); return g
@prop
def burger(o):
    seed(4); c = mat('#e8b264', 0.6, sss=0.06, bump=(16, 0.3), var=('#c9843a', 2.4, 0.2)); lathe([(0.001, 0), (0.9, 0), (1.02, 0.06), (1.03, 0.16), (0.97, 0.24), (0.001, 0.25)], c, k=6, nf=lambda p: 0.015 * fbm(p, 2, 4))
    patty(0.25); cheese(0.47, a=12); patty(0.5, sd=8); cheese(0.72, a=52); lettuce(0.8); slice_(0.8, 0.62, 0.1, '#d5281a', (-0.36, -0.3)); slice_(0.81, 0.62, 0.1, '#d5281a', (0.42, -0.22)); slice_(0.8, 0.6, 0.1, '#d5281a', (0.05, 0.42)); onion(0.93); lettuce(0.99, 0.96, sd=9, amp=0.09); bun_top(1.05)
    fries(yaw=-14); shoot(o, yaw=6, pitch=9, at=(0.62, 0, 0.82), dist=9.2, lens=88, f=5.6, focus=8.3)

# ---------------------------------------------------------------- bowls, rice, noodles
def bowl_(R=1.0, H=0.72, out='#1b1614', inn='#b5241a', foot=0.42, rough=0.16, img=None):
    p = [(0.001, 0.05), (foot, 0.05), (foot + 0.02, 0), (foot + 0.07, 0), (foot + 0.08, 0.08), (0.78 * R, H * 0.36), (0.95 * R, H * 0.72), (R, H), (0.975 * R, H + 0.004)]; q = [(0.975 * R, H + 0.004), (0.94 * R, H * 0.94), (0.9 * R, H * 0.72), (0.72 * R, H * 0.4), (0.4 * R, 0.14), (0.001, 0.1)]
    lathe(p, mat(out, rough, coat=0.6, img=img), seg=128, k=8); lathe(q, mat(inn, rough, coat=0.6), seg=128, k=8)
def soup(z, R, col, col2=None, oil=60, oilc='#f0a030', sss=0.05, rough=0.08):
    m = mat(col, rough, sss=sss, sssr=(1, 0.85, 0.7), var=(col2 or col, 2.2, 0.3), coat=0.6, coatr=0.02); lathe([(0.001, 0), (R * 0.95, 0), (R, 0.012)], m, seg=128, k=8, pos=(0, 0, z)); g = mat(oilc, 0.03, sss=0.03, coat=1, alpha=0.75)
    for i in range(oil): a, r = RND.random() * 6.3, sqrt(RND.random()) * R * 0.94; s = RND.uniform(0.012, 0.045); lathe([(0.001, 0.006), (s * 0.8, 0.004), (s, 0)], g, seg=20, pos=(r * cos(a), r * sin(a), z + 0.002))
# a nest of noodles: strands that wind about under and over the surface
def noodles(z, R, col, r=0.028, n=60, h=0.16, flat=1, amp=0.5, c=(0, 0), sss=0.0, wav=0.0):
    m = mat(col, 0.22, sss=sss, sssr=(1, 0.8, 0.5), coat=0.4, coatr=0.1)
    for i in range(n):
        a, x, y = RND.random() * 6.3, 0, 0; q = RND.uniform(0.15, 1) * R; b = RND.random() * 6.3; x, y = cos(b) * q * 0.7, sin(b) * q * 0.7; P = []; w = RND.uniform(-1, 1) * 1.6; sd = RND.random() * 50; lay = RND.random()
        for k in range(12):
            P.append((c[0] + x, c[1] + y, z + (h * lay * (1.15 - (x * x + y * y) / R / R) - 0.02) + 0.035 * nz((x * 2, y * 2, 0), 1.4, sd) + wav * sin(k * 2.2 + sd))); a += w * 0.22 + amp * nz((k * 0.35, 0, 0), 1, sd); st = 0.16 * R; nx, ny = x + cos(a) * st, y + sin(a) * st
            if nx * nx + ny * ny > R * R * 0.9: a += 1.5 * (1 if w > 0 else -1); nx, ny = x + cos(a) * st * 0.8, y + sin(a) * st * 0.8
            l = sqrt(nx * nx + ny * ny); l = max(1, l / (R * 0.97)); x, y = nx / l, ny / l
        tube(P, r, m, k=5, seg=8, flat=flat)
# a lock of noodles, lying in folds as they are laid into a bowl
def skein(z, c, L, W, col, r=0.05, n=14, turns=3, yaw=0, h=0.2, sss=0.012, flat=1):
    m = mat(col, 0.2, sss=sss, sssr=(1, 0.85, 0.6), coat=0.4, coatr=0.1); G = []
    for i in range(n):
        u = (i + 0.5) / n * 2 - 1; P = []; j = RND.uniform(-0.04, 0.04)
        for k in range(turns * 2 + 1):
            s = 1 if k % 2 else -1; x = s * L * (0.5 + j) * (1 - 0.12 * abs(u)); y = u * W * 0.5 + (k / turns / 2 - 0.5) * 0.12; zz = h * (1 - u * u) * (0.35 + 0.65 * k / turns / 2) + RND.uniform(-0.015, 0.02); P += [(x * 0.62, y, zz + 0.03), (x, y + 0.03, zz - 0.02)] if k == 0 else [(x * 0.94, y - 0.03, zz), (x * 0.94, y + 0.03, zz + 0.03)] if k < turns * 2 else [(x * 0.9, y, zz - 0.03)]
        G.append(tube(P, r, m, k=6, seg=9, flat=flat))
    g = join(G); g.location = (c[0], c[1], z); g.rotation_euler = (0, 0, math.radians(yaw)); return g
GRAIN = {}
def grain(col='#fffdf6'):
    m = mat(col, 0.3, coat=0.25); return blob((0, 0, -9), (0.052, 0.024, 0.021), m, 0.06, div=2)
def rice_on(o, n, box_, z0=-9, s=1.0, g=None, lift=0.006):
    g = g or grain(); top = top_of(o); x0, y0, x1, y1 = box_; k = 0
    for i in range(n * 3):
        x, y = RND.uniform(x0, x1), RND.uniform(y0, y1); loc, nr = top(x, y)
        if loc is None or loc.z < z0 or nr.z < 0.12: continue
        q = inst(g, Vector(o.location) + loc + nr * lift * s, s=s * RND.uniform(0.85, 1.12)); e = Vector((RND.uniform(-1, 1), RND.uniform(-1, 1), RND.uniform(-0.5, 0.5))); q.rotation_euler = (orient(nr * 0.0 + Vector((RND.uniform(-.4, .4), RND.uniform(-.4, .4), 1)), RND.random() * 6)); k += 1
        if k >= n: break
def negi(L, z, n, col=('#4f9a1e', '#cfe6a0', '#f2f6e2'), s=0.05):
    for i in range(n):
        x, y = L(); R = s * RND.uniform(0.7, 1.2); c = RND.choice(col); ring(R, R * 0.24, mat(c, 0.28, coat=0.3), (x, y, z + RND.uniform(0, 0.05)), (RND.uniform(-35, 35), RND.uniform(-35, 35), 0), n=22, m=8, fn=lambda p, a, b: (p[0], p[1], p[2] * 2.4))
def egg_half(pos, rot, s=0.3, yolk='#ffa018', skin='#e2b98c'):
    G = [blob((0, 0, 0), (s, s * 0.78, s * 0.74), mat(skin, 0.25, sss=0.08, coat=0.4), 0, div=5, fn=lambda p: (p.x, p.y, min(p.z, 0.0)))]; G.append(lathe([(0.001, 0.004), (s * 0.97, 0.004), (s * 0.995, -0.006)], mat('#fffaf0', 0.16, sss=0.02, coat=0.5), squash=(1, 0.78), k=3)); G.append(blob((-s * 0.06, 0, -s * 0.1), (s * 0.56, s * 0.5, s * 0.2), mat(yolk, 0.1, sss=0.03, sssr=(1, 0.6, 0.3), coat=1, var=('#e07010', 3, 0.3)), 0.03, div=5))
    g = join(G); return place(g, pos, rot)
def chashu(pos, rot, R=0.42, H=0.07, sd=1):
    def c(p, n):
        r, a = sqrt(p.x ** 2 + p.y ** 2) / R, atan2(p.y, p.x); s = (r * 2.3 - a / 2 / pi + 0.12 * nz(p, 4, sd)) % 1; f = ss(0.38, 0.46, s) * (1 - ss(0.6, 0.68, s)) * ss(0.12, 0.3, r); k = mix(mix('#b98d74', '#946448', 0.5 + nz(p, 9, sd)), '#7a4c34', ss(0.1, 0.4, nz((p.x * 2, p.y * 6, 0), 4, sd))); return mix(mix(k, '#efdfca', f), '#6d3417', ss(0.9, 1.0, r))
    P = [(0.001, 0)] + [(R * t, 0) for t in np.linspace(0.06, 0.97, 26)] + [(R, H * 0.3), (R, H * 0.7)] + [(R * t, H) for t in np.linspace(0.97, 0.06, 26)] + [(0.001, H)]
    return lathe(P, vmat(rough=0.24, sss=0.015, coat=0.35, coatr=0.2, bump=(18, 0.5), bump2=(50, 0.3)), seg=160, nf=lambda p: 0.035 * nz(p, 2.4, sd), col=c, pos=pos, rot=rot)
def nori(pos, rot, w=0.6, h=0.75):
    return place(surf(lambda u, v: ((u - 0.5) * w, 0.03 * sin(u * 4) + 0.02 * nz((u * 3, v * 3, 0)), v * h), 30, 30, mat('#10180f', 0.42, bump=(30, 0.9), bump2=(8, 0.4), spec=0.7), solid=0.012), pos, rot)
def naruto(pos, rot, R=0.2):
    def d(im):
        from PIL import ImageDraw; g = ImageDraw.Draw(im); im.paste((252, 248, 242), (0, 0, 256, 256)); L = [(128 + (12 + i * 0.62) * cos(i * 0.115), 128 + (12 + i * 0.62) * sin(i * 0.115)) for i in range(118)]; g.line(L, fill=(236, 96, 128), width=17, joint='curve')
    i = text_img(d, 256, 256); f = lambda u, v: ((R * v * (1 + 0.07 * sin(u * 2 * pi * 12) * v ** 6)) * cos(u * 2 * pi), (R * v * (1 + 0.07 * sin(u * 2 * pi * 12) * v ** 6)) * sin(u * 2 * pi), 0); n, m = 120, 14; V = [f(a / n, b / (m - 1)) for a in range(n) for b in range(m)]; F = [(a * m + b, ((a + 1) % n) * m + b, ((a + 1) % n) * m + b + 1, a * m + b + 1) for a in range(n) for b in range(m - 1)]
    o = mesh(V, F, mat(img=i, rough=0.25, sss=0.012, coat=0.4), uv=[(0.5 + v[0] / R * 0.46, 0.5 + v[1] / R * 0.46) for v in V], solid=0.05); return place(o, pos, rot)
def sticks(pos, yaw, col='#5a2a18', L=2.6, gap=0.09, tilt=0, z2=None):
    for k in (-1, 1): o = tube([(-L / 2, 0, 0), (0, 0, 0), (L / 2, 0, 0)], [0.036, 0.03, 0.02], mat(col, 0.35, coat=0.4), k=4, seg=12); place(o, (pos[0], pos[1] + k * gap / 2, pos[2]), (0, tilt, yaw + k * 1.2))
def disc_pts(R, c=(0, 0)):
    def f(): a, r = RND.random() * 6.3, sqrt(RND.random()) * R; return c[0] + r * cos(a), c[1] + r * sin(a)
    return f
SHOT = dict(rime=64, pitch=36, at=(0, 0, 0.42), dist=5.6, lens=74, f=8)

@prop
def ramen(o):
    seed(3); bowl_(1.25, 0.86, '#16120f', '#a81c12'); soup(0.7, 1.14, '#f0dcb8', '#e2c08c', 70, '#d8801c'); noodles(0.68, 0.86, '#f4d98e', 0.022, 110, 0.13)
    chashu((-0.42, -0.42, 0.79), (12, -14, 10), 0.43); chashu((0.02, -0.62, 0.84), (20, -4, 70), 0.42, sd=5); egg_half((0.62, -0.28, 0.86), (22, 14, 40), 0.29); nori((0.34, 0.86, 0.66), (-14, 6, -14), 0.62, 0.8); nori((0.6, 0.74, 0.62), (-16, 8, -34), 0.62, 0.78)
    m = mat('#b07a38', 0.3, sss=0.05, coat=0.4, bump=(7, 0.4)); [box((0.5, 0.11, 0.05), m, (-0.62 + i * 0.05, 0.3 + i * 0.11, 0.8 + 0.03 * (i % 2)), (RND.uniform(-12, 12), RND.uniform(-6, 6), 24 + RND.uniform(-9, 9)), 0.012) for i in range(5)]
    negi(disc_pts(0.24, (0.02, 0.2)), 0.83, 60); negi(disc_pts(0.8), 0.76, 16); naruto((-0.02, 0.52, 0.86), (14, 10, 0)); shoot(o, yaw=4, **SHOT)
@prop
def tonkotsu(o):
    seed(8); bowl_(1.25, 0.86, '#f2efe8', '#f6f2ea'); soup(0.7, 1.14, '#efd9b0', '#d8a868', 90, '#c2260c'); noodles(0.68, 0.8, '#f3e2b4', 0.017, 150, 0.12); [chashu((-0.5 + i * 0.3, -0.36 - 0.13 * i, 0.8 + i * 0.035), (14, -10, i * 50), 0.38, 0.045, sd=i) for i in range(3)]
    negi(disc_pts(0.3, (0.34, 0.3)), 0.83, 95); k = mat('#2a1c14', 0.3, sss=0.02, coat=0.3); [tube([(x, y, 0.8), (x + RND.uniform(-.1, .1), y + 0.12, 0.86), (x + RND.uniform(-.1, .1), y + 0.24, 0.81)], 0.017, k, flat=0.4) for x, y in [disc_pts(0.26, (-0.44, 0.34))() for _ in range(26)]]
    blob((0.0, 0.0, 0.86), (0.16, 0.14, 0.07), mat('#a81a08', 0.2, sss=0.03, coat=0.7, bump=(18, 0.8)), 0.25); shoot(o, yaw=-6, **SHOT)
def beef(z, R, n=34, c=(0, 0), h=0.2, col=('#96664c', '#5e3a28'), fat='#dcc09c', raw=False):
    for i in range(n):
        a, r = RND.random() * 6.3, sqrt(RND.random()) * R; sd = RND.random() * 90; w, l = RND.uniform(0.2, 0.32), RND.uniform(0.34, 0.6)
        def f(u, v): x, y = (u - 0.5) * l, (v - 0.5) * w; q = 0.09 * sin(x * 9 + sd) + 0.05 * sin(y * 14 + sd * 2) + 0.05 * nz((x * 3, y * 3, 0), 2, sd); e = 1 + 0.25 * nz((x * 4, y * 4, 5), 1, sd); return (x * e, y * e, q)
        k = lambda p, m: mix(mix(col[0], col[1], 0.5 + 0.9 * nz(p, 7, sd)), fat, ss(0.12, 0.3, nz((p.x * 0.6, p.y * 3.4, 0), 3.4, sd + 3)) * 0.85)
        o = surf(f, 26, 18, vmat(rough=0.34, sss=0.008, coat=0.3, coatr=0.2, bump=(26, 0.6)), col=k, solid=0.018, sub=1, uvs=False); place(o, (c[0] + r * cos(a), c[1] + r * sin(a), z + h * (1 - (r / R) ** 2) + RND.uniform(-0.02, 0.07)), (RND.uniform(-25, 25), RND.uniform(-25, 25), RND.random() * 360))
def mound(z, R, H, mt, p=2.2, sd=1): return lathe([(0.001, H)] + [(R * t, H * (1 - t ** p)) for t in np.linspace(0.05, 1, 24)], mt, seg=120, nf=lambda q: 0.03 * nz(q, 3, sd), pos=(0, 0, z))
@prop
def gyudon(o):
    seed(5)
    def d(im):
        from PIL import ImageDraw; g = ImageDraw.Draw(im); im.paste((246, 243, 236), (0, 0, 1024, 256)); [[g.ellipse((x * 64 - 40 + (y % 2) * 32 + q, y * 15 + q * 0.4, x * 64 + 40 + (y % 2) * 32 - q, y * 15 + 62 - q * 0.4), fill=c) for q, c in ((0, (246, 243, 236)), (4, (28, 52, 118)), (11, (246, 243, 236)), (17, (28, 52, 118)), (24, (246, 243, 236)))] for y in range(9, -2, -1) for x in range(-1, 18)]; g.rectangle((0, 0, 1024, 12), fill=(28, 52, 118))
    bowl_(1.2, 0.9, inn='#f4f1ea', img=text_img(d, 1024, 256))
    r = mound(0.6, 1.08, 0.36, mat('#f6f0e2', 0.4)); rice_on(r, 1500, (-1.1, -1.1, 1.1, 1.1)); beef(0.9, 0.8, 58, h=0.24)
    m = mat('#efdcb4', 0.16, sss=0.1, coat=0.5); [tube([(x + 0.18 * cos(a + t), y + 0.18 * sin(a + t), 1.06 + 0.06 * sin(t * 2 + a) + 0.12 * (1 - (x * x + y * y))) for t in np.linspace(0, 2.2, 5)], 0.03, m, flat=0.35) for x, y, a in [(*disc_pts(0.7)(), RND.random() * 6) for _ in range(16)]]
    b = mat('#d81a30', 0.2, sss=0.05, coat=0.4); [tube([(x, y, 1.2 + RND.uniform(0, .1)), (x + RND.uniform(-.09, .09), y + RND.uniform(-.09, .09), 1.27 + RND.uniform(0, .1)), (x + RND.uniform(-.16, .16), y + RND.uniform(-.16, .16), 1.22)], 0.017, b) for x, y in [disc_pts(0.13, (0.36, -0.3))() for _ in range(46)]]
    negi(disc_pts(0.5, (-0.2, 0.1)), 1.2, 14); shoot(o, yaw=3, pitch=32, at=(0, 0, 0.6), dist=5.7, lens=74, f=8, rime=64)

# ---------------------------------------------------------------- sushi, curry
def nigiri(pos, yaw, top, g):
    b = blob((0, 0, 0.17), (0.46, 0.2, 0.16), mat('#f4eee0', 0.4), 0.03, sq=0.72, div=5); rice_on(b, 330, (-0.5, -0.24, 0.5, 0.24), g=g, s=0.92); L = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.parent and not o.get('done')]
    m = top(); L += m if isinstance(m, list) else [m]; q = join([o for o in dict.fromkeys(L)]); [o.__setitem__('done', 1) for o in q.children]; q['done'] = 1; g['done'] = 1; return place(q, pos, (0, 0, yaw))
def neta(img, w=1.16, d=0.5, t=0.085, z=0.36, wav=0.02, col='#ffffff', rough=0.16):
    def f(u, v): x, y = (u - 0.5) * 2, (v - 0.5) * 2; sx = x * (1 - 0.1 * abs(y) ** 4); sy = y * (1 - 0.16 * abs(x) ** 4); return (sx * w / 2, sy * d / 2, z - 0.15 * abs(x) ** 3.2 - 0.1 * abs(y) ** 3 + wav * nz((x * 2, y, 0), 1.6, w * 9))
    return [surf(f, 60, 34, mat(img=img, rough=rough, sss=0.02, coat=0.55, coatr=0.08, bump=(16, 0.15)), solid=t, sub=1)]
def stripes(base, line, n, wid, bend=30, sd=1, soft=1, dark=None):
    def d(im):
        from PIL import ImageDraw, ImageFilter; g = ImageDraw.Draw(im); w, h = im.size; im.paste(tuple(int(c * 255) for c in rgb(base)), (0, 0, w, h)); r = random.Random(sd)
        for i in range(n * 5): x = r.uniform(-60, w); g.line([(x + r.uniform(-8, 8), y) for y in range(0, h + 20, 30)], fill=tuple(int(c * 255 * r.uniform(0.9, 1.05)) if c * r.uniform(0.9, 1.05) < 1 else 255 for c in rgb(dark or base)), width=r.randint(2, 12))
        for i in range(-2, n + 2): x = (i + 0.5) * w / n + r.uniform(-6, 6); g.line([(x + bend * sin(y / h * 3) + r.uniform(-2, 2) + y * 0.16, y) for y in range(-10, h + 20, 14)], fill=tuple(int(c * 255) for c in rgb(line)), width=max(1, int(wid * r.uniform(0.6, 1.3))), joint='curve')
        im.paste(im.filter(ImageFilter.GaussianBlur(soft)))
    return text_img(d, 512, 256)
def rgb(c): c = c.lstrip('#'); return [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def ikura(z, R, n=40, sy=0.5):
    m = mat('#ff7326', 0.04, trans=0.45, ior=1.36, coat=1); k = blob((0, 0, -9), (0.088,) * 3, m, 0, div=3); y = blob((0, 0, -9), (0.024,) * 3, mat('#e8380a', 0.3), 0, div=2); L = [k, y]
    for i in range(n): a, r = RND.random() * 6.3, sqrt(RND.random()); p = Vector((r * R * cos(a), r * R * sy * sin(a), z + 0.1 * (1 - r * r) + RND.uniform(-0.02, 0.05))); L += [inst(k, p, s=RND.uniform(0.9, 1.06)), inst(y, p + Vector((RND.uniform(-.03, .03), RND.uniform(-.03, .03), -0.02)))]
    return L
def board(w, d, col='#141010', legs=True): box((w, d, 0.09), mat(col, 0.12, coat=0.8, var=('#2a1c18', 1.5, 0.3)), (0, 0, 0.3), bev=0.02); [box((0.12, d * 0.86, 0.26), mat(col, 0.2, coat=0.5), (x, 0, 0.13)) for x in (-w * 0.34, w * 0.34)] if legs else 0
@prop
def sushi(o):
    seed(2); g = grain(); g['done'] = 1; sal = stripes('#f98a4e', '#ffdcc0', 7, 9, sd=2, soft=2.4); tun = stripes('#b8142a', '#d0485a', 9, 2, sd=3, soft=2.5, dark='#a00c22'); toro = stripes('#ee8a8a', '#fbdcd8', 9, 9, sd=4, soft=2.6); ebi = stripes('#fff0e4', '#f2703c', 9, 15, bend=16, sd=5, soft=5)
    def tamago(): return [box((1.02, 0.46, 0.2), mat('#ffd34a', 0.4, sss=0.02, var=('#f0b42c', 5, 0.3), bump=(16, 0.3)), (0, 0, 0.42), bev=0.04), box((0.15, 0.475, 0.0), mat('#10180f', 0.4), (0, 0, 0.3), bev=0), nori_band()]
    def nori_band(): return surf(lambda u, v: ((v - 0.5) * 0.16, 0.25 * cos(u * 2 * pi) * abs(cos(u * 2 * pi)) ** -0.55 if abs(cos(u * 2 * pi)) > 1e-3 else 0, 0.29 + 0.25 * sin(u * 2 * pi) * (abs(sin(u * 2 * pi)) ** -0.55 if abs(sin(u * 2 * pi)) > 1e-3 else 0)), 80, 6, mat('#10180f', 0.42, bump=(30, 0.8)), cu=True, solid=0.012, uvs=False)
    def gunkan(): return [surf(lambda u, v: (0.46 * cos(u * 2 * pi) * abs(cos(u * 2 * pi)) ** 0.0, 0.24 * sin(u * 2 * pi), 0.02 + v * 0.44), 90, 8, mat('#0e160e', 0.42, bump=(30, 0.9)), cu=True, solid=0.014, uvs=False)] + ikura(0.38, 0.4)
    T = [lambda: neta(tun), lambda: neta(sal), lambda: neta(toro), lambda: neta(ebi, w=1.24, wav=0.03), tamago, gunkan]
    for i, t in enumerate(T): nigiri(((i % 3 - 1) * 1.02 + (0.12 if i < 3 else -0.1), 0.42 if i > 2 else -0.44, 0.345), 62, t, g)
    board(3.6, 2.2); w = blob((1.55, -0.72, 0.42), (0.13, 0.11, 0.1), mat('#9cc256', 0.6, bump=(12, 0.9)), 0.3)
    for i in range(9): a = i * 0.7; place(surf(lambda u, v: ((u - 0.5) * 0.34, (v - 0.5) * 0.24, 0.05 * sin(u * 7 + i) + 0.03 * sin(v * 6)), 16, 12, mat('#f6b8a8', 0.2, sss=0.01, coat=0.5), solid=0.012), (1.5 + 0.1 * cos(a), 0.75 + 0.12 * sin(a), 0.4 + i * 0.025), (RND.uniform(-24, 24), RND.uniform(-24, 24), a * 60))
    shoot(o, yaw=-14, pitch=30, at=(0, 0, 0.4), dist=8.0, lens=78, f=8, rime=62)
def crumb(s, col=('#d89038', '#a85a18'), amp=0.13, f=2.6, div=6, sq=0.55, sd=None): return blob((0, 0, 0), s, vmat(rough=0.55, sss=0.01, bump=(30, 1.0), bump2=(70, 0.8)), amp, f, sd, div=div, sq=sq, o=4, iso=True, col=lambda p, n: mix(mix(col[0], col[1], 0.5 + 1.2 * nz(p, 6, 3)), '#f2c468', ss(0.25, 0.6, nz(p, 14, 8))))
@prop
def curry(o):
    seed(6); lathe([(0.001, 0.05), (1.2, 0.05), (1.45, 0.12), (1.62, 0.25), (1.66, 0.28), (1.6, 0.27), (1.4, 0.16), (1.1, 0.1), (0.001, 0.1)], mat('#f7f5f0', 0.12, coat=0.6), k=6, squash=(1.15, 0.86))
    r = lathe([(0.001, 0.62)] + [(0.9 * t, 0.62 * (1 - t ** 2.6)) for t in np.linspace(0.05, 1, 24)], mat('#f6f0e2', 0.4), nf=lambda q: 0.05 * nz(q, 2, 3), pos=(0.62, 0.16, 0.1), squash=(1.0, 0.98)); rice_on(r, 1500, (-0.95, -0.95, 0.95, 0.95), s=0.95)
    def f(u, v): a = u * 2 * pi; e = 1 + 0.1 * nz((cos(a), sin(a), 0), 1.6, 4); R = v * e; return (-0.42 + 1.12 * R * cos(a), -0.12 + 1.0 * R * sin(a), 0.1 + 0.16 * (1 - v ** 5) + 0.016 * nz((R * cos(a) * 3, R * sin(a) * 3, 0), 2, 1))
    surf(f, 140, 34, mat('#6b3208', 0.1, sss=0.02, coat=0.8, coatr=0.05, var=('#4a1e06', 3, 0.3), bump=(6, 0.35)), cu=True, uvs=False); m = lambda c: mat(c, 0.15, sss=0.02, coat=0.7)
    for c, s, x, y in [('#e8791c', 0.13, -1.1, 0.24), ('#e8791c', 0.12, -0.72, 0.5), ('#dcb860', 0.16, -1.0, -0.42), ('#dcb860', 0.15, -0.5, -0.72), ('#74401c', 0.14, -1.3, -0.08)]: blob((x, y, 0.27), (s, s * 0.9, s * 0.8), m(c), 0.12, sq=0.7)
    for i in range(6):
        x, y = -0.5 + i * 0.26, -0.22 + i * 0.05; q = [crumb((0.13, 0.5 - 0.02 * abs(i - 2.5) ** 2, 0.13), sd=i * 3.0)]; c = box((0.012, 0.8 - 0.05 * abs(i - 2.5) ** 2, 0.17), mat('#f2dcc6', 0.4, sss=0.02, var=('#dcb49a', 6, 0.25), bump=(20, 0.6)), (0.128, 0, 0), bev=0.004); g = join(q + [c]); place(g, (x, y, 0.52 + 0.02 * i), (8, 28, -14))
    b = mat('#c0140e', 0.2, sss=0.01, coat=0.5); [blob((1.2 + RND.uniform(-.16, .16), -0.62 + RND.uniform(-.1, .1), 0.3 + RND.uniform(0, .12)), (0.055, 0.04, 0.035), b, 0.2, div=2, rot=(RND.random() * 90, 0, RND.random() * 360)) for _ in range(34)]
    shoot(o, yaw=-6, pitch=36, at=(0, 0, 0.28), dist=7.0, lens=78, f=8, rime=64)

# ---------------------------------------------------------------- sweets
def donut(pos, rot, glaze, sprink=None, dough='#d79a4e', drip=True, sd=1, stripe=None, rough=0.12, plain=False):
    R, r = 0.62, 0.32; w = lambda a: 0.1 * sin(a * 5 + sd) + 0.07 * sin(a * 9 + sd * 2) + 0.05 * sin(a * 14 + sd * 5)
    def body(p, a, b): k = 1 + 0.02 * nz(p, 3, sd); return (p[0] * k, p[1] * k, p[2] * 0.92)
    G = [ring(R, r, vmat(rough=0.5, sss=0.02, bump=(24, 0.35), bump2=(6, 0.3)), n=110, m=44, fn=body, col=lambda p, n: mix(mix(dough, '#b06a24', 0.5 + nz(p, 3, sd)), '#f2d49a', (1 - ss(0.02, 0.1, abs(p.z - 0.01))) * 0.85))]
    if glaze:
        def g(u, v): a = u * 2 * pi; b = pi * 0.5 + (v - 0.5) * 2 * (1.42 + w(a) * (1 if v < 0.5 else 0.5)); q = r * 1.0 + 0.045 * (1 - abs(v - 0.5) * 2) ** 0.35; return ((R + q * cos(b)) * cos(a), (R + q * cos(b)) * sin(a), q * sin(b) * 0.92)
        s = surf(g, 200, 40, mat(glaze, rough, sss=0.015, coat=0.7, coatr=0.05, bump=(5, 0.12)), cu=True, uvs=False, solid=0.02); G.append(s)
        if stripe: m = mat(stripe, 0.25, sss=0.01, coat=0.4); G += [tube([((R + 0.35 * cos(b)) * cos(a + k * 0.0) , (R + 0.35 * cos(b)) * sin(a) , 0.345 * sin(b) * 0.92 + 0.012) for a, b in [(j * 0.42 + i * pi * 2 / 1, 0.5 * pi + 0.95 * (-1) ** j) for j in range(16)]], 0.02, m, k=8, seg=8) for i, k in [(0, 0)]]
        if sprink:
            top = top_of(s); m = [mat(c, 0.3, coat=0.3) for c in sprink[0]]; k = [tube([(-0.045, 0, -9), (0, 0, -9), (0.045, 0, -9)], 0.0145, q, k=3, seg=8) if sprink[2] == 'rod' else blob((0, 0, -9), (0.028, 0.026, 0.02), q, 0.2, div=2) for q in m]
            for q in k: 
                for v in q.data.vertices: v.co.z += 9 if sprink[2] == 'rod' else 0
                q.location = (0, 0, -9)
            for i in range(sprink[1]):
                a, t = RND.random() * 6.3, R + RND.uniform(-0.24, 0.26); loc, nr = top(t * cos(a), t * sin(a))
                if loc is None: continue
                q = inst(RND.choice(k), loc + nr * 0.012); q.rotation_euler = orient(nr, RND.random() * 6); G.append(q)
    return place(join(G), pos, rot)
@prop
def donuts(o):
    seed(3); donut((-0.78, -0.35, 0.31), (0, 0, 20), '#f58aa8', (('#ffffff', '#ffe04a', '#6ad0f0', '#ff4a6a', '#8ae06a'), 150, 'rod'), sd=1); donut((0.82, -0.3, 0.31), (0, 0, 0), '#3a1a0c', None, sd=4, stripe='#fff4e2'); donut((0.05, 0.62, 0.31), (0, 0, 0), '#f6e2b4', (('#8a5220', '#b87432', '#d89a50'), 170, 'nut'), sd=7)
    donut((0.0, 0.02, 0.9), (4, -5, 40), '#4e2410', (('#f2dcb4', '#c89050', '#fff0d0'), 130, 'nut'), sd=9)
    m = mat('#d8944a', 0.24, coat=0.6, sss=0.01, bump=(9, 0.3), var=('#bf7630', 3, 0.3)); G = [blob((0.56 * cos(i * pi / 4), 0.56 * sin(i * pi / 4), 0), (0.255, 0.255, 0.25), m, 0.03) for i in range(8)]; place(join(G), (1.72, 0.55, 0.62), (58, 0, 24)); shoot(o, yaw=-4, pitch=30, at=(0.25, 0.1, 0.55), dist=8, lens=80, f=8, rime=60)
def scoop(pos, r, col, var, bits=None, sd=1):
    m = vmat(rough=0.5, sss=0.02, bump=(11, 1.0), bump2=(34, 0.7), coat=0.12, coatr=0.3); G = []
    def fn(p):
        a = atan2(p.y, p.x); z = p.z / r
        if z < -0.35: k = 1 + 0.2 * ss(-0.35, -0.62, z) * (1 + 0.5 * nz((cos(a) * 2, sin(a) * 2, 0), 2, sd)); return (p.x * k, p.y * k, max(p.z, -r * (0.72 + 0.1 * nz((cos(a) * 3, sin(a) * 3, 3), 2, sd))))
        return p
    G.append(blob((0, 0, 0), (r, r, r), m, 0.07, 3.4, sd, div=6, fn=fn, col=lambda p, n: mix(col, var, 0.45 + 1.1 * nz((p.x, p.y, p.z * 2.6), 3.2, sd))))
    if bits:
        for i in range(bits[1]): a, e = RND.random() * 6.3, RND.uniform(-0.3, 1.4); d = Vector((cos(a) * cos(e), sin(a) * cos(e), sin(e))); s = RND.uniform(0.04, 0.085); q = blob(d * r * 1.0, (s, s * 0.7, s * 0.45), mat(RND.choice(bits[0]), 0.3, coat=0.3), 0.25, div=2, sq=0.7); q.rotation_euler = orient(d + Vector((RND.uniform(-.5, .5),) * 3), a); G.append(q)
    return place(join(G), pos)
def cone(pos, rot, H=1.9, R=0.56):
    def f(u, v): a = u * 2 * pi; r = 0.05 + (R - 0.05) * v; k = 9; e = max(abs(sin(a * k * 0.5 + v * 11)), abs(sin(a * k * 0.5 - v * 11))) ** 10; return ((r + 0.022 * e) * cos(a), (r + 0.022 * e) * sin(a), v * H)
    s = surf(f, 420, 180, vmat(rough=0.55, bump=(28, 0.4)), cu=True, uvs=False, col=lambda p, n: mix('#d99a4e', '#b06c2a', 0.5 + nz(p, 3, 1))); return place(join([s, ring(R + 0.01, 0.045, mat('#cf8c40', 0.5), (0, 0, H))]), pos, rot)
@prop
def icecream(o):
    seed(4); G = [cone((0, 0, 0), None), scoop((0, 0, 2.18), 0.62, '#f7a8bc', '#ef7f9c', (('#d02a44', '#b81a34'), 16), sd=2), scoop((0.02, 0, 3.06), 0.6, '#bfe8d2', '#a2dcc0', (('#3a1c10', '#2a140c'), 42), sd=5), scoop((-0.01, 0, 3.9), 0.56, '#fff2cc', '#f8e2a6', None, sd=8)]
    m = mat('#4a2210', 0.12, coat=0.8); place(join(G), (0, 0, 0), (0, 7, 0)); shoot(o, yaw=0, pitch=5, at=(0.28, 0, 2.25), dist=12.5, lens=84, shadow=False, key=(-48, 42, 150, 2.4, '#fff4e4'))

# ---------------------------------------------------------------- drinks
def cup(R0, R1, H, m, t=0.02, k=1, lip=0.03): return lathe([(0.001, 0), (R0 * 0.9, 0), (R0, 0.03), (R0 + (R1 - R0) * 0.5, H * 0.5), (R1, H - lip), (R1 + lip * 0.7, H - lip * 0.5), (R1, H), (R1 - t, H - lip * 0.4), (R0 + (R1 - R0) * 0.5 - t, H * 0.5), (R0 - t, 0.06), (0.001, 0.05)], m, seg=128, k=k)
def clearcup(R0, R1, H): lathe([(0.001, 0.05), (R0 * 0.86, 0.05), (R0 * 0.9, 0), (R0, 0.02)] + [(R0 + (R1 - R0) * t, 0.02 + (H - 0.05) * t) for t in np.linspace(0.05, 1, 12)], CLEAR(), seg=128); ring(R1, 0.028, CLEAR(), (0, 0, H - 0.02))
def fluid(R0, R1, H, z, col, **o): return lathe([(0.001, 0)] + [(R0 + (R1 - R0) * t, H * t) for t in np.linspace(0, 1, 40)] + [(0.001, H)], vmat(**o), seg=96, col=col, pos=(0, 0, z), nf=None)
def cream(z, R, H, col='#fffaf0', turns=3.2, arms=1):
    m = mat(col, 0.42, sss=0.03, coat=0.15, coatr=0.3); G = []; n = 260
    def f(u, v):
        t = u * turns * 2 * pi; k = u; r = R * (1 - k) ** 0.8; q = 0.24 * R * (1.25 - k * 0.7) * (1 if u < 0.96 else (1 - u) / 0.04 + 0.02); b = v * 2 * pi; e = 1 + 0.16 * cos(b * 5 + t * 1.4); return ((r + q * e * cos(b)) * cos(t), (r + q * e * cos(b)) * sin(t), z + H * k ** 0.9 + q * e * sin(b))
    G.append(surf(f, n, 40, m, cv=True, uvs=False)); G.append(lathe([(0.001, 0), (R * 0.95, 0), (R * 0.75, H * 0.35), (0.001, H * 0.8)], m, pos=(0, 0, z), k=3)); return G
def straw(p, q, r, col, stripe=None):
    o = tube([p, tuple((a + b) / 2 for a, b in zip(p, q)), q], r, mat(col, 0.25, coat=0.3), k=6, seg=24, cap=False); mods(o, solid=0.012); return o
def ice(L, s=0.26):
    for x, y, z in L: box((s, s, s), mat('#ffffff', 0.04, trans=1, ior=1.25, bump=(3, 0.3)), (x, y, z), (RND.random() * 90, RND.random() * 90, RND.random() * 90), bev=0.05)
def drops(R0, R1, H, n, s=0.018):
    m = mat('#ffffff', 0.0, trans=1, ior=1.33); k = blob((0, 0, -9), (1, 1, 0.5), m, 0, div=2)
    for i in range(n): a, v = RND.random() * 6.3, RND.uniform(0.05, 0.9); R = R0 + (R1 - R0) * v; d = Vector((cos(a), sin(a), 0)); q = inst(k, d * (R + 0.002) + Vector((0, 0, v * H)), s=s * RND.choice([0.5, 0.7, 0.8, 1, 1.4])); q.rotation_euler = orient(d)
CLEAR = lambda: mat('#ffffff', 0.03, thin=True)
@prop
def frappe(o):
    seed(2); clearcup(0.5, 0.74, 1.75); c = lambda p, n: mix(mix('#c08c5c', '#f2dfc2', ss(0.3, 1.0, nz((p.x * 2, p.y * 2, p.z * 1.2), 1.4, 3) + 0.42)), '#6a3a1a', ss(0.25, 0.42, nz((atan2(p.y, p.x) * 1.3, p.z * 0.8, 1), 2.2, 5))); fluid(0.47, 0.69, 1.52, 0.07, c, rough=0.35, sss=0.02, bump=(24, 0.5))
    cream(1.62, 0.56, 0.66); w = mat('#6d3208', 0.08, coat=0.9, sss=0.01)
    for k in range(5): a = k * 1.26 + 0.4; tube([((0.02 + 0.6 * t) * cos(a + 0.9 * t), (0.02 + 0.6 * t) * sin(a + 0.9 * t), 2.42 - 0.6 * t ** 1.4 + 0.04 * sin(t * 14)) for t in np.linspace(0, 1, 9)], [0.03 + 0.012 * sin(j * 2) for j in range(8)] + [0.045], w, k=6)
    m = CLEAR(); lathe([(0.76, 1.72), (0.78, 1.76), (0.75, 1.84), (0.72, 2.2), (0.5, 2.56), (0.2, 2.68)], m, k=6); straw((0.1, 0.06, 0.5), (0.34, 0.12, 3.35), 0.062, '#1f6b46'); drops(0.5, 0.74, 1.75, 150); shoot(o, yaw=0, pitch=8, at=(0, 0, 1.5), dist=9, lens=80, rime=50)
@prop
def coffee(o):
    seed(2); m = mat('#f7f4ee', 0.1, coat=0.6); lathe([(0.001, 0.02), (0.6, 0.02), (0.72, 0.05), (1.16, 0.17), (1.2, 0.2), (1.15, 0.2), (0.74, 0.1), (0.5, 0.08), (0.001, 0.08)], m, k=6)
    lathe([(0.001, 0.08), (0.36, 0.08), (0.4, 0.11), (0.44, 0.16), (0.68, 0.44), (0.78, 0.78), (0.8, 0.86), (0.775, 0.865), (0.74, 0.76), (0.62, 0.44), (0.36, 0.2), (0.001, 0.18)], m, k=8, seg=128); tube([(0.74, 0, 0.72), (1.0, 0, 0.76), (1.12, 0, 0.6), (1.0, 0, 0.42), (0.68, 0, 0.36)], [0.055, 0.05, 0.05, 0.05, 0.06], m, k=10, seg=20, flat=1.5)
    def d(im):
        from PIL import ImageDraw, ImageFilter; g = ImageDraw.Draw(im); im.paste((150, 88, 42), (0, 0, 512, 512)); g.ellipse((40, 40, 472, 472), fill=(172, 106, 56)); W = (250, 238, 214)
        for i, (r, y) in enumerate([(186, 268), (150, 246), (112, 226), (74, 206)]): g.pieslice((256 - r, y - r, 256 + r, y + r), 0, 180, fill=W); g.pieslice((256 - r, y - r, 256 - 0, y + 0 * r), 180, 360, fill=W); g.pieslice((256, y - r, 256 + r, y), 180, 360, fill=W); q = r - 17; g.pieslice((256 - q, y - q, 256 + q, y + q), 0, 180, fill=(164, 98, 50)); g.pieslice((256 - q, y - q, 256 - 4, y - 0), 180, 360, fill=(164, 98, 50)); g.pieslice((260, y - q, 256 + q, y), 180, 360, fill=(164, 98, 50))
        g.polygon([(256, 474), (222, 190), (256, 150), (290, 190)], fill=W); g.ellipse((200, 120, 262, 192), fill=W); g.ellipse((250, 120, 312, 192), fill=W); im.paste(im.filter(ImageFilter.GaussianBlur(4)))
    R = 0.755; i = text_img(d, 512, 512); n, k = 96, 12; V = [(R * b / (k - 1) * cos(a / n * 2 * pi), R * b / (k - 1) * sin(a / n * 2 * pi), 0.77 + 0.012 * (b / (k - 1)) ** 8) for a in range(n) for b in range(k)]; mesh(V, [(a * k + b, ((a + 1) % n) * k + b, ((a + 1) % n) * k + b + 1, a * k + b + 1) for a in range(n) for b in range(k - 1)], mat(img=i, rough=0.18, coat=0.4, sss=0.01), uv=[(0.5 + v[0] / R / 2, 0.5 + v[1] / R / 2) for v in V])
    b = mat('#3a1c0e', 0.3, coat=0.4, var=('#241008', 3, 0.3))
    for _ in range(16): x, y = RND.uniform(-1.9, -1.25), RND.uniform(-0.75, 0.3); q = blob((x, y, 0.06), (0.105, 0.075, 0.055), b, 0.02, div=4, fn=lambda p: (p.x, p.y, p.z - 0.028 * exp(-(p.y / 0.012) ** 2) * (p.z > 0))); q.rotation_euler = (RND.uniform(-.5, .5), RND.uniform(-.4, .4), RND.random() * 6)
    s = mat('#d8d4cc', 0.14, metal=1); tube([(-0.9, -0.62, 0.22), (-0.2, -0.98, 0.22), (0.55, -1.0, 0.2)], [0.04, 0.03, 0.035], s, flat=0.5); blob((0.78, -0.97, 0.21), (0.22, 0.14, 0.035), s, 0); shoot(o, yaw=-10, pitch=34, at=(0, 0, 0.4), dist=6.4, lens=78, f=6, rime=60)
@prop
def boba(o):
    seed(3); clearcup(0.5, 0.66, 2.0); fluid(0.475, 0.63, 1.76, 0.07, lambda p, n: mix(mix('#b9793e', '#e8c59a', ss(0.3, 1.5, p.z + 0.5 * nz(p, 1.6, 2))), '#6a3614', 0.7 * ss(0.1, 0.4, nz((atan2(p.y, p.x) * 1.2, p.z * 0.7, 2), 2, 4)) * (1 - ss(0.9, 1.7, p.z))), rough=0.2, sss=0.03, coat=0.3)
    m = mat('#160a06', 0.06, coat=1, sss=0.004); k = blob((0, 0, -9), (0.095,) * 3, m, 0.02, div=3)
    for i in range(150): a = RND.random() * 6.3; z = 0.13 + 0.62 * RND.random() ** 1.7; r = (0.475 + 0.16 * z / 1.76) * RND.uniform(0.9, 1.0) - 0.05; inst(k, (r * cos(a), r * sin(a), z), s=RND.uniform(0.9, 1.05))
    lathe([(0.001, 2.0), (0.66, 2.0), (0.7, 1.985)], mat('#f6f0e2', 0.2, coat=0.5), k=3); straw((0.05, 0, 0.3), (0.24, 0.06, 3.0), 0.095, '#c8202c'); drops(0.5, 0.66, 2.0, 170); shoot(o, yaw=4, pitch=8, at=(0, 0, 1.4), dist=9, lens=80, rime=50)
def mug(pos, yaw=0, R=0.52, H=1.4):
    g = mat('#ffffff', 0.01, trans=1, ior=1.4); n = 10
    def f(u, v): a = u * 2 * pi; e = 1 - 0.035 * abs(sin(a * n / 2)) ** 6 * ss(0.05, 0.16, v) * (1 - ss(0.78, 0.86, v)); return (R * e * cos(a), R * e * sin(a), v * H)
    G = [surf(f, 360, 40, g, cu=True, uvs=False), lathe([(0.001, 0.0), (R, 0.0)], g), lathe([(R, H), (R - 0.03, H + 0.02), (R - 0.07, H), (R - 0.075, 0.16), (0.001, 0.14)], g, k=4)]; G.append(tube([(R - 0.02, 0, H * 0.82), (R + 0.28, 0, H * 0.84), (R + 0.36, 0, H * 0.5), (R + 0.28, 0, H * 0.2), (R - 0.02, 0, H * 0.22)], 0.075, g, k=12, seg=20))
    G.append(lathe([(0.001, 0.15), (R - 0.08, 0.15), (R - 0.078, H - 0.27), (0.001, H - 0.27)], mat('#f0920e', 0.0, trans=0.9, ior=1.33, coat=0.3)));  fo = mat('#fff8ea', 0.5, sss=0.03, bump=(40, 0.5), bump2=(16, 0.3, 'v')); G.append(lathe([(0.001, H - 0.272), (R - 0.077, H - 0.272), (R - 0.072, H - 0.05), (R - 0.02, H + 0.06), (R - 0.08, H + 0.17), (R * 0.5, H + 0.24), (0.001, H + 0.25)], fo, k=6, nf=lambda p: 0.03 * nz(p, 3, 1) * (p[2] > H - 0.1)))
    b = blob((0, 0, -9), (0.011,) * 3, mat('#fff2c8', 0.1, emit=0.3), 0, div=1); G += [inst(b, (r * cos(a), r * sin(a), z), s=RND.uniform(0.5, 1.2)) for r, a, z in [(RND.uniform(0.3, 0.43), RND.random() * 6.3, RND.uniform(0.2, H - 0.3)) for _ in range(170)]]; return place(join(G), pos, (0, 0, yaw))
def skewer(pos, rot, kind=0):
    c = lambda p, n: mix(mix('#b4692c', '#7a3a12', 0.5 + 1.2 * nz(p, 6, kind)), '#2c140a', ss(0.18, 0.45, nz(p, 4, kind + 9))); G = [tube([(-1.15, 0, 0), (0, 0, 0), (0.95, 0, 0)], 0.022, mat('#d8b478', 0.5), k=3)]
    for i in range(5):
        x = -0.5 + i * 0.29
        if kind == 0 and i % 2: G.append(tube([(x, -0.17, 0), (x, 0, 0.0), (x, 0.17, 0)], 0.085, mat('#dfe8c0', 0.22, coat=0.5, var=('#7aa040', 4, 0.2)), k=5, seg=20))
        else: G.append(blob((x, 0, 0), (0.17, 0.185, 0.125), vmat(rough=0.16, sss=0.01, coat=0.9, coatr=0.06, bump=(10, 0.8)), 0.14, 2.0, sq=0.8 if kind < 2 else 1, col=c, div=5))
    return place(join(G), pos, rot)
@prop
def beer(o):
    seed(4); mug((-0.45, 0.35, 0), 18); mug((0.75, 0.75, 0), -10); lathe([(0.001, 0.03), (0.9, 0.03), (1.2, 0.09), (1.24, 0.12), (1.18, 0.12), (0.85, 0.07), (0.001, 0.07)], mat('#2a2624', 0.3, coat=0.4, bump=(8, 0.3)), k=5, squash=(1.25, 0.62), pos=(0.3, -0.95, 0)); [skewer((0.32, -1.28 + i * 0.26, 0.24 + 0.02 * i), (0, 0, 4 - i * 2), i % 3) for i in range(4)]; shoot(o, yaw=-4, pitch=14, at=(0, 0, 0.8), dist=8, lens=80, rime=30, rim=150)

# ---------------------------------------------------------------- udon, soba, grill, oven
def ebiten(pos, rot, L=1.5, sd=1):
    c = lambda p, n: mix(mix('#f2cf86', '#d99a44', 0.5 + 1.3 * nz(p, 4, sd)), '#fff0c4', ss(0.2, 0.5, nz(p, 9, sd + 4))); G = [blob((0, 0, 0), (L * 0.46, 0.155, 0.14), vmat(rough=0.5, sss=0.015, bump=(16, 1.0), bump2=(44, 0.7)), 0.34, 1.25, sd, div=6, o=5, iso=True, col=c)]
    for i in range(34): x = RND.uniform(-0.44, 0.42) * L; a = RND.random() * 6.3; s = RND.uniform(0.02, 0.055); G.append(blob((x, 0.17 * cos(a), 0.155 * sin(a)), (s * 1.3, s, s), vmat(rough=0.5, sss=0.015, bump=(16, 1.0), bump2=(44, 0.7)), 0.3, div=3, col=c))
    m = mat('#e8481c', 0.2, coat=0.6, sss=0.01, bump=(12, 0.4))
    for k in (-1, 0, 1): G.append(blob((L * 0.56, 0.1 * k, 0.03), (0.17, 0.055, 0.022), m, 0.08, div=3, rot=(0, -8, k * 28)))
    return place(join(G), pos, rot)
@prop
def udon(o):
    seed(3); bowl_(1.22, 0.86, '#23303e', '#f1ede2'); soup(0.68, 1.1, '#c98f4a', '#b87a34', 60, '#e8b45c'); skein(0.64, (-0.02, -0.12), 0.8, 1.5, '#fff3dc', 0.055, 17, 2, 16, 0.2, sss=0)
    ebiten((-0.1, 0.12, 1.02), (10, -12, 14), 1.6, 3); ebiten((-0.2, 0.42, 1.1), (4, -14, 22), 1.6, 7); negi(disc_pts(0.22, (0.66, -0.42)), 0.84, 60)
    [blob((*disc_pts(0.8)(), 0.8), (0.05, 0.045, 0.035), mat('#f0c878', 0.5, bump=(20, 0.8)), 0.3, div=2) for _ in range(22)]; m = mat('#fbe8ea', 0.25, sss=0.01, coat=0.3); place(lathe([(0.001, 0), (0.24, 0), (0.25, 0.02), (0.25, 0.05), (0.001, 0.055)], mat('#f6709a', 0.3, coat=0.3)), (-0.66, -0.36, 0.84), (16, -10, 0)); place(lathe([(0.001, 0.056), (0.215, 0.056)], m), (-0.66, -0.36, 0.84), (16, -10, 0)); shoot(o, yaw=4, **SHOT)
@prop
def soba(o):
    seed(3); bowl_(1.22, 0.86, '#1a1412', '#2a1a16'); soup(0.68, 1.1, '#3a1a0a', '#2a1006', 60, '#a86a20'); skein(0.63, (0, 0.06), 0.78, 1.5, '#a89078', 0.024, 34, 3, 14, 0.2); skein(0.63, (0, 0.06), 0.7, 1.3, '#b09a80', 0.024, 26, 3, 100, 0.14)
    c = lambda p, n: mix(mix('#f0c870', '#d08c34', 0.5 + 1.3 * nz(p, 4, 2)), '#fff0c4', ss(0.2, 0.5, nz(p, 9, 4))); G = [blob((0, 0, 0), (0.62, 0.55, 0.15), vmat(rough=0.5, sss=0.01, bump=(14, 1.0), bump2=(44, 0.8)), 0.42, 2.6, 5, div=6, o=5, col=c)]
    for q, n in (('#e8781c', 16), ('#7aa83a', 14), ('#f4e2c0', 18)): G += [tube([(x, y, 0.1), (x + 0.12 * cos(a), y + 0.12 * sin(a), 0.17), (x + 0.24 * cos(a), y + 0.24 * sin(a), 0.1)], 0.022, mat(q, 0.35, coat=0.2), k=4, seg=8, flat=0.6) for x, y, a in [(*disc_pts(0.42)(), RND.random() * 6.3) for _ in range(n)]]
    place(join(G), (-0.26, -0.22, 0.96), (8, -6, 0)); negi(disc_pts(0.22, (0.52, 0.42)), 0.9, 54); m = mat('#3e6a28', 0.4, bump=(20, 0.8)); [tube([(0.5 + 0.1 * i, -0.34 + 0.05 * i, 0.8), (0.6 + 0.08 * i, -0.2, 0.9), (0.72 + 0.04 * i, -0.02, 0.82)], 0.035, m, flat=0.3) for i in range(6)]; shoot(o, yaw=-4, **SHOT)
def marble(sd=1, base='#b82a30', fat='#f6d8d0', n=150):
    def d(im):
        from PIL import ImageDraw, ImageFilter; w, h = im.size; g = ImageDraw.Draw(im); im.paste(tuple(int(c * 255) for c in rgb(base)), (0, 0, w, h)); r = random.Random(sd); F = tuple(int(c * 255) for c in rgb(fat))
        for _ in range(n):
            x, y, a = r.uniform(0, w), r.uniform(0, h), r.uniform(-0.6, 0.6) + (0 if r.random() < 0.7 else 1.4); L = [(x, y)]
            for _ in range(r.randint(3, 12)): a += r.uniform(-0.6, 0.6); x += 13 * cos(a); y += 13 * sin(a); L.append((x, y))
            g.line(L, fill=F, width=r.choice([1, 2, 2, 3, 4, 6]), joint='curve')
        g.rectangle((0, 0, w, 20 + r.randint(0, 16)), fill=F); im.paste(im.filter(ImageFilter.GaussianBlur(1.6)))
    return text_img(d, 512, 320)
def embers(z, R, n=90):
    e = bpy.data.materials.new('ember'); e.use_nodes = True; N, K = e.node_tree.nodes, e.node_tree.links; b = N['Principled BSDF']; t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 5; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.42; r.color_ramp.elements[0].color = (0.01, 0.006, 0.004, 1); r.color_ramp.elements[1].position = 0.7; r.color_ramp.elements[1].color = (1, 0.42, 0.06, 1); q = r.color_ramp.elements.new(0.54); q.color = (0.9, 0.06, 0.004, 1); tc = N.new('ShaderNodeTexCoord'); K.new(tc.outputs['Object'], t.inputs[0]); K.new(t.outputs[0], r.inputs[0]); K.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 5; b.inputs['Base Color'].default_value = (0.02, 0.018, 0.016, 1); b.inputs['Roughness'].default_value = 0.9
    [blob((*disc_pts(R)(), z + RND.uniform(-0.05, 0.12)), (RND.uniform(0.12, 0.2), RND.uniform(0.1, 0.16), 0.12), e, 0.2, div=3, sq=0.7, rot=[RND.random() * 90] * 3) for _ in range(n)]
def grill(R=1.5):
    lathe([(R * 0.7, 0), (R * 1.02, 0.3), (R * 1.08, 0.52), (R * 1.12, 0.55), (R * 1.12, 0.6), (R * 1.0, 0.6), (R * 0.96, 0.3), (0.001, 0.12)], mat('#1c1a19', 0.45, metal=0.7, bump=(20, 0.4)), k=5); embers(0.32, R * 0.86); m = mat('#5a5652', 0.3, metal=1, bump=(16, 0.3))
    for i in range(-10, 11): y = i * R * 0.094; x = sqrt(max(0, R * R - y * y)); tube([(-x, y, 0.62), (0, y, 0.62), (x, y, 0.62)], 0.022, m, k=2, seg=10)
    [tube([(x, -sqrt(R * R - x * x), 0.595), (x, 0, 0.595), (x, sqrt(R * R - x * x), 0.595)], 0.024, m, k=2) for x in (-R * 0.5, 0, R * 0.5)]
@prop
def yakiniku(o):
    seed(6); grill()
    for i, (x, y, a, w, d) in enumerate([(-0.75, -0.42, 12, 0.92, 0.6), (0.18, -0.78, -8, 0.95, 0.58), (-0.05, 0.02, 20, 0.95, 0.6), (0.92, -0.2, 66, 0.9, 0.56), (-0.82, 0.42, -20, 0.9, 0.56), (0.5, 0.66, 8, 0.95, 0.6)]):
        q = i * 7.7; f = lambda u, v: ((u - 0.5) * w * (1 + 0.1 * nz((0, v * 3, q), 1.4)), (v - 0.5) * d * (1 + 0.14 * nz((u * 3, 0, q), 1.6)), 0.02 + 0.07 * max(0, nz((u * 2.4, v * 2.4, q), 1.5)) + 0.12 * abs(2 * u - 1) ** 6 * (i % 2)); im = marble(i + 1, '#a8242c' if i % 3 else '#8a3a2c', '#f6dcd2'); place(surf(f, 60, 40, mat(img=im, rough=0.2, sss=0.012, coat=0.7, coatr=0.1, bump=(18, 0.4), var=('#5a2414', 3.2, 0.12) if i % 3 == 0 else None), solid=0.07, sub=1), (x, y, 0.69), (0, 0, a))
    for x, y in ((0.95, 0.3), (-0.1, 0.95)): G = [ring(0.09 + 0.05 * k, 0.03, mat('#f4e6c8', 0.25, coat=0.4), (0, 0, 0.04), n=60, m=12) for k in range(4)]; place(join(G), (x, y, 0.66))
    [place(join([blob((0, 0, 0), (0.2, 0.09, 0.05), mat('#3f7a26', 0.25, coat=0.5, var=('#1c2a10', 5, 0.15)), 0.1), tube([(0.18, 0, 0), (0.26, 0.02, 0), (0.32, 0.05, 0.02)], 0.02, mat('#4a7a2a', 0.4))]), (x, y, 0.72), (0, 0, a)) for x, y, a in ((-0.35, 0.86, 30), (-0.2, 0.7, 20))]
    shoot(o, yaw=-6, pitch=38, at=(0, 0, 0.5), dist=7.4, lens=78, f=8, rime=62, key=(-45, 52, 120, 2, '#fff0dc'))
@prop
def doria(o):
    seed(4); m = mat('#f4f1ea', 0.12, coat=0.6); lathe([(0.001, 0.02), (1.1, 0.02), (1.25, 0.12), (1.32, 0.4), (1.36, 0.44), (1.3, 0.44), (1.2, 0.2), (0.001, 0.14)], m, k=6, squash=(1.2, 0.8)); [tube([(s * 1.5, -0.24, 0.4), (s * 1.8, -0.2, 0.42), (s * 1.84, 0, 0.42), (s * 1.8, 0.2, 0.42), (s * 1.5, 0.24, 0.4)], 0.06, m, k=8, seg=16) for s in (-1, 1)]
    def c(p, n): k = nz((p.x, p.y, 0), 2.6, 3); e = sqrt((p.x / 1.5) ** 2 + (p.y / 1.0) ** 2); return mix(mix('#ffeec2', '#f4c464', ss(-0.1, 0.4, k)), '#9a4e16', ss(0.22, 0.5, nz((p.x, p.y, 1), 4.2, 7) + 0.25 * ss(0.8, 1.0, e)))
    def f(u, v): a = u * 2 * pi; x, y = v * 1.5 * cos(a), v * 1.0 * sin(a); return (x, y, 0.4 + 0.12 * (1 - v ** 3) + 0.05 * fbm((x, y, 0), 2.2, 4))
    surf(f, 220, 80, vmat(rough=0.25, sss=0.02, coat=0.4, coatr=0.15, bump=(9, 0.6), bump2=(26, 0.4)), cu=True, uvs=False, col=c)
    r = lambda p, n: mix('#a8300e', '#5e1a08', 0.5 + 1.2 * nz(p, 7, 2)); q = blob((0.05, 0, 0.5), (0.72, 0.42, 0.13), vmat(rough=0.2, sss=0.01, coat=0.7, coatr=0.1, bump=(9, 1.0)), 0.3, 1.8, 3, div=6, o=4, col=r); [blob((0.05 + RND.gauss(0, 0.3), RND.gauss(0, 0.17), 0.6 + RND.uniform(-.02, .04)), (RND.uniform(0.03, 0.07),) * 3, vmat(rough=0.3, coat=0.4, bump=(14, 1.0)), 0.3, div=3, col=lambda p, n: mix('#7a3416', '#4a1a0a', 0.5 + nz(p, 9, 1))) for _ in range(54)]
    g = mat('#3f8a26', 0.4); [box((0.05, 0.03, 0.008), g, (*[a * b for a, b in zip(disc_pts(1)(), (1.1, 0.66))], 0.66), [RND.uniform(0, 60) for _ in range(3)], 0.003) for _ in range(46)]; shoot(o, yaw=5, pitch=38, at=(0, 0, 0.3), dist=6.6, lens=78, f=8, rime=62)
@prop
def pizza(o):
    seed(4); lathe([(0.001, 0), (1.95, 0), (2.0, 0.03), (1.95, 0.06), (0.001, 0.06)], mat('#b07c48', 0.5, wave=(1.6, 0.5, 3), var=('#8a5a2e', 2, 0.3)), seg=128)
    def c(p, n): r = sqrt(p.x ** 2 + p.y ** 2); a = nz((p.x, p.y, 0), 3, 2); ch = mix(mix('#ffe49a', '#f7b84a', 0.5 + 1.2 * a), '#c85a1a', ss(0.22, 0.42, nz((p.x, p.y, 4), 3.4, 5))); return mix(ch, mix(mix('#e2a654', '#c07a2c', 0.5 + nz(p, 3, 1)), '#4a240e', ss(0.24, 0.42, nz(p, 4, 9))), ss(1.42, 1.5, r + 0.04 * a))
    def f(u, v): a = u * 2 * pi; w = 1 + 0.03 * nz((cos(a), sin(a), 0), 2.4, 1); r = 1.72 * w * v; e = r / 1.72 / w; z = 0.07 + 0.09 + 0.16 * exp(-((e - 0.925) / 0.06) ** 2) * (1 + 0.5 * nz((cos(a) * 2, sin(a) * 2, 0), 2, 3)) - 0.15 * ss(0.97, 1, e) + 0.02 * nz((r * cos(a) * 2, r * sin(a) * 2, 0), 2, 2); return (r * cos(a), r * sin(a), z)
    surf(f, 300, 90, vmat(rough=0.3, sss=0.015, coat=0.35, coatr=0.15, bump=(12, 0.6), bump2=(40, 0.4)), cu=True, uvs=False, col=c)
    for x, y in [(0.62, 0.3), (-0.4, 0.75), (-0.85, -0.05), (-0.2, -0.7), (0.72, -0.62), (0.05, 0.08), (0.3, 1.1), (-0.95, 0.75), (1.15, -0.1), (-0.8, -0.85)]: s = RND.uniform(0.2, 0.27); blob((x, y, 0.2), (s, s * 0.9, 0.055), mat('#fffaec', 0.22, sss=0.03, coat=0.4, var=('#f6dca0', 3, 0.2)), 0.16)
    for x, y in [(0.2, 0.62), (-0.55, 0.3), (0.4, -0.22), (-0.42, -0.34), (0.95, 0.52), (0.3, -0.98), (-1.12, 0.32)]: s = 0.17; blob((x, y, 0.21), (s, s * 0.92, 0.08), mat('#d82a12', 0.14, sss=0.02, coat=0.7, var=('#f0582a', 4, 0.2)), 0.1)
    for x, y, a in [(0.02, 0.32, 20), (0.6, -0.02, 130), (-0.62, -0.42, 250), (-0.1, -0.2, 80), (0.62, 0.86, 300), (-0.1, 1.1, 190)]:
        f = lambda u, v: ((u - 0.5) * 0.52, (v - 0.5) * 0.3 * max(0.02, sin(u * pi)) ** 0.75, 0.05 * cos((v - 0.5) * 4) + 0.03 * sin(u * 5)); place(surf(f, 40, 22, mat('#2f8420', 0.25, coat=0.5, var=('#1c5a14', 4, 0.3), wave=(9, 0.4, 2)), solid=0.01), (x, y, 0.25), (RND.uniform(-14, 14), RND.uniform(-14, 14), a))
    shoot(o, yaw=0, pitch=42, at=(0, 0, 0.2), dist=8, lens=78, f=9, rime=64)

# ---------------------------------------------------------------- fried, sweet, flowers
def drum(pos, rot, s=1, sd=1, leg=True):
    c = lambda p, n: mix(mix('#c87a2c', '#8a4414', 0.5 + 1.1 * nz(p, 3.4, sd)), '#e8b060', ss(0.2, 0.5, nz(p, 8, sd + 4))); m = vmat(rough=0.42, sss=0.008, coat=0.3, coatr=0.2, bump=(13, 1.0), bump2=(38, 1.0))
    if leg: fn = lambda p: (p.x, p.y * (0.42 + 0.72 * ss(-0.75, 0.3, p.x)), p.z * (0.42 + 0.72 * ss(-0.75, 0.3, p.x))); G = [blob((0, 0, 0), (0.78 * s, 0.42 * s, 0.38 * s), m, 0.17, 1.5, sd, div=6, o=5, iso=True, col=c, fn=fn)]
    else: G = [blob((0, 0, 0), (0.62 * s, 0.46 * s, 0.34 * s), m, 0.2, 1.5, sd, div=6, o=5, iso=True, col=c)]
    for i in range(70): a, e = RND.random() * 6.3, RND.uniform(-1.2, 1.2); x = RND.uniform(-0.6, 0.75) if leg else RND.uniform(-0.5, 0.5); k = (0.42 + 0.72 * ss(-0.75, 0.3, x)) if leg else 1; r = sqrt(max(0.02, 1 - (x / 0.8) ** 2)) * 0.4 * k; q = RND.uniform(0.02, 0.05); G.append(blob((x * s, r * cos(a) * s, r * sin(a) * s), (q * 1.5, q, q), m, 0.4, div=3, col=c))
    if leg: G += [tube([(-0.66 * s, 0, 0), (-0.98 * s, 0, 0.0)], 0.075 * s, mat('#f0dcc0', 0.4, sss=0.01), k=4, seg=16), blob((-1.0 * s, 0.035, 0), (0.08 * s, 0.07 * s, 0.08 * s), mat('#f0dcc0', 0.4, sss=0.01), 0.1, div=3), blob((-1.0 * s, -0.045, 0), (0.08 * s, 0.07 * s, 0.08 * s), mat('#f0dcc0', 0.4, sss=0.01), 0.1, div=3)]
    return place(join(G), pos, rot)
@prop
def chicken(o):
    seed(5); box((3.5, 2.1, 0.03), mat('#efe6d6', 0.7, bump=(6, 0.4)), (0, 0, 0.02), (0, 0, 4)); drum((-0.95, -0.3, 0.4), (0, 0, 24), sd=1); drum((0.1, -0.52, 0.38), (0, 0, 200), sd=2, leg=False); drum((0.95, -0.25, 0.4), (0, 0, 164), sd=3); drum((-0.35, 0.45, 0.4), (0, 0, 70), sd=4, leg=False); drum((0.6, 0.5, 0.4), (0, 0, 100), sd=5, leg=False); drum((-0.25, 0.02, 0.95), (8, -12, 38), sd=6); drum((0.62, 0.05, 0.92), (0, 8, 190), 0.95, sd=8, leg=False)
    g = mat('#3f8a26', 0.45, coat=0.2); [tube([(-1.5 + i * 0.05, -0.75, 0.05), (-1.52 + i * 0.06, -0.72 + 0.04 * i, 0.3), (-1.55 + i * 0.1, -0.7 + 0.05 * i, 0.4)], 0.02, g) for i in range(5)]; [blob((-1.55 + RND.uniform(-.2, .25), -0.68 + RND.uniform(-.1, .2), 0.42 + RND.uniform(-.1, .1)), (0.08, 0.07, 0.06), g, 0.5, 3, div=4) for _ in range(12)]; shoot(o, yaw=-4, pitch=20, at=(0, 0, 0.5), dist=8, lens=80, f=9)
@prop
def crepe(o):
    seed(3)
    def f(u, v): a = (u - 0.5) * 2 * pi * 1.22; r = 0.12 + 0.72 * v ** 0.92 + 0.05 * u; w = 0.05 * sin(a * 4) * v ** 3; top = 1 + 0.3 * cos(a) * v ** 6; return ((r + w) * sin(a), (-(r + w) * cos(a)) * 0.8, 2.25 * v * (1 - 0.12 * (1 - cos(a)) * v ** 4) - 0.0 * top)
    surf(f, 160, 60, vmat(rough=0.5, sss=0.02, bump=(9, 0.3)), solid=0.022, sub=1, uvs=False, col=lambda p, n: mix(mix('#f8d494', '#e8a854', 0.5 + nz(p, 2, 3)), '#a8601e', ss(0.12, 0.4, nz(p, 4.4, 8))))
    def d(im):
        from PIL import ImageDraw; g = ImageDraw.Draw(im); im.paste((252, 236, 240), (0, 0, 1024, 512)); [g.line((x, 0, x, 512), fill=(240, 120, 150), width=10) for x in range(0, 1024, 64)]
    def h(u, v): a = u * 2 * pi; r = 0.13 + 0.74 * (v * 0.66) ** 0.92 + 0.04; return (r * sin(a), -r * cos(a) * 0.82, -0.06 + v * 1.48 - 0.16 * v * cos(a * 1))
    surf(h, 128, 20, mat(img=text_img(d, 1024, 512), rough=0.5), cu=True, solid=0.012); G = cream(1.86, 0.56, 0.95, turns=2.6); [q.location.__setitem__(0, 0.06) for q in G]
    def berry(p, rot, cut=False):
        c = lambda q, n: mix('#d81424', '#f04a3c', 0.4 + nz(q, 3, 1)) if not cut or q.y > 0.012 else mix('#fbd8c8', '#e02a34', ss(0.05, 0.17, sqrt(q.x ** 2 + (q.z + 0.02) ** 2)))
        fn = lambda q: (q.x * (1.12 - 0.42 * ss(-0.1, 0.32, -q.z)), max(q.y * (1.12 - 0.42 * ss(-0.1, 0.32, -q.z)), -0.0 if cut else -9), q.z); b = blob((0, 0, 0), (0.24, 0.24, 0.3), vmat(rough=0.12, sss=0.02, coat=0.8), 0.02, div=5, fn=fn, col=c); L = [b]; s = mat('#f6d070', 0.4)
        for i in range(60): z = 1 - 2 * (i + 0.5) / 60; a = i * 2.4; q = Vector((sqrt(1 - z * z) * cos(a) * 0.24, sqrt(1 - z * z) * sin(a) * 0.24, z * 0.3)); L += [] if cut and q.y < 0.02 else [blob(Vector(fn(q)) * 1.0, (0.012, 0.012, 0.02), s, 0, div=1)]
        return place(join(L), p, rot)
    berry((-0.42, -0.42, 2.2), (150, 20, 20)); berry((0.02, -0.56, 2.12), (14, 6, 8), True); berry((0.46, -0.34, 2.24), (200, -14, 0)); berry((-0.16, -0.5, 2.44), (20, -16, -10), True); berry((0.34, -0.2, 2.56), (160, 24, 60))
    m = mat('#3a1608', 0.08, coat=0.9); tube([(0.34 * sin(t * 2.6) - 0.02, -0.46 + 0.22 * t, 2.24 + 0.52 * t - 0.03 * cos(t * 9)) for t in np.linspace(0, 1.2, 18)], 0.03, m, k=6); [tube([(-0.1 + 0.03 * k, 0.1, 2.2), (-0.36 + 0.04 * k, 0.12 + 0.1 * k, 3.05)], 0.05, mat('#c8823c', 0.5, wave=(8, 0.6, 1, 'Z')), k=2, seg=16) for k in range(2)]
    shoot(o, yaw=0, pitch=16, at=(0, 0, 1.5), dist=10, lens=84, shadow=False, rime=50)
@prop
def cake(o):
    seed(4); lathe([(0.001, 0.03), (1.0, 0.03), (1.3, 0.1), (1.34, 0.13), (1.28, 0.13), (0.95, 0.07), (0.001, 0.07)], mat('#f7f4ee', 0.1, coat=0.6), k=5); A = 0.36
    def wedge(z0, z1, m, r=1.7, ins=0.0): P = [(0, 0)] + [(r * cos(t), r * sin(t)) for t in np.linspace(-A, A, 24)]; n = len(P); P = [(0.02 + x * (1 - ins), y * (1 - ins)) for x, y in P]; V = [(x, y, z0) for x, y in P] + [(x, y, z1) for x, y in P]; o = mesh(V, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, smooth=False, bev=0.012); G.append(o)
    G = []; sp = mat('#f4cf80', 0.7, sss=0.02, bump=(26, 1.0), bump2=(9, 0.6, 'v'), var=('#e6b45e', 6, 0.25)); cr = mat('#fffaf0', 0.4, sss=0.03, bump=(5, 0.2)); wedge(0, 0.28, sp); wedge(0.28, 0.5, cr, ins=-0.004); wedge(0.5, 0.78, sp); wedge(0.78, 0.92, cr, ins=-0.012)
    for t in np.linspace(-A, A, 24): G.append(box((0.06, 0.06, 0.92), cr, (0.02 + 1.72 * cos(t), 1.72 * sin(t), 0.46), (0, 0, math.degrees(t)), 0.015))
    for z in (0.39,): 
        for s, a in ((1, A), (-1, -A)): G += [blob((r * cos(a), r * sin(a) + s * -0.004, z), (0.11, 0.02, 0.085), mat('#e02434', 0.2, coat=0.5, var=('#fbd0c0', 6, 0.12)), 0.1, div=3, rot=(0, 0, math.degrees(a))) for r in (0.5, 0.85, 1.2, 1.5)]
    def ber(q): return (q.x * (1.1 - 0.5 * ss(-0.05, 0.3, q.z)), q.y * (1.1 - 0.5 * ss(-0.05, 0.3, q.z)), q.z)
    G.append(blob((1.25, 0, 1.14), (0.23, 0.23, 0.28), mat('#d81426', 0.1, sss=0.02, coat=0.9, var=('#f2503c', 2, 0.3)), 0.02, div=5, fn=ber)); s = mat('#f8d880', 0.4); G += [blob(Vector((1.25, 0, 1.14)) + Vector(ber(Vector((sqrt(1 - z * z) * cos(a) * 0.232, sqrt(1 - z * z) * sin(a) * 0.232, z * 0.282)))), (0.011, 0.011, 0.018), s, 0, div=1) for z, a in [(1 - 2 * (i + 0.5) / 66, i * 2.4) for i in range(66)]]
    c = cream(0.92, 0.2, 0.2, turns=2); [setattr(q, 'location', (0.75 if i == 0 else 0.75, 0, q.location.z)) for i, q in enumerate(c)]; G += c; place(join(G), (0.75, -0.55, 0.08), (0, 0, 148)); s = mat('#d8d4cc', 0.14, metal=1); tube([(-1.5, -1.0, 0.05), (-0.6, -1.32, 0.06), (0.35, -1.42, 0.09)], [0.035, 0.026, 0.05], s, flat=0.4); shoot(o, yaw=12, pitch=24, at=(0, 0, 0.5), dist=7, lens=80, f=7)
def rose(pos, d, col, r=0.34, sd=1):
    G = []; m = vmat(rough=0.55); n = 17
    for i in range(n):
        k = i / (n - 1); R = r * (0.1 + 0.9 * k ** 0.85); w = 1.5 + 0.5 * (1 - k); a0 = i * 2.4 + sd; op = 0.1 + 0.95 * k ** 1.3; H = r * (1.2 - 0.25 * k)
        def f(u, v): a = a0 + (u - 0.5) * w; e = 1 - (2 * u - 1) ** 4 * 0.35; h = v * H * e; q = R * (0.35 + 0.65 * ss(0, 0.55, v)) + op * r * 0.62 * max(0, v - 0.45) ** 1.6 * 2.1; h -= op * 0.34 * r * max(0, v - 0.62) * 3 * k; q += 0.02 * nz((u * 4, v * 3, i), 1.6, sd); return (q * cos(a), q * sin(a), h - 0.35 * r * k)
        G.append(surf(f, 26, 18, m, solid=0.006, uvs=False, col=lambda p, nn, k=k: mix(mix(col[0], col[1], k * 0.8 + 0.25 * nz(p, 4, sd)), '#ffffff', 0.08 * ss(0.2, 0.4, p.z))))
    q = join(G); q.location = pos; q.rotation_euler = orient(d, sd); return q
@prop
def bouquet(o):
    seed(5); C = [('#e0506c', '#f590a4'), ('#f0c890', '#fff0d6'), ('#d8402c', '#f27a56'), ('#a81840', '#d84468'), ('#f2a0ac', '#fcd4d4')]; org = Vector((0, 0, -0.6)); D = []
    for i in range(400):
        a, e = RND.random() * 6.3, RND.uniform(0.32, 1.57); d = Vector((cos(a) * cos(e), sin(a) * cos(e), sin(e)))
        if all((d - q).length > 0.4 for q in D): D.append(d)
    for i, d in enumerate(D): rose(org + Vector((d.x * 1.12, d.y * 1.12, d.z * 1.75)) * RND.uniform(0.94, 1.04) + Vector((0, 0, 0.3)), d + Vector((0, 0, 0.15)), C[i % 5], RND.uniform(0.34, 0.44), i)
    g = mat('#3f6a34', 0.45, coat=0.15, var=('#6a9450', 3, 0.3), wave=(5, 0.3, 1)); w = mat('#fffdf6', 0.6)
    for i in range(110):
        a, e = RND.random() * 6.3, RND.uniform(0.1, 1.5); d = Vector((cos(a) * cos(e), sin(a) * cos(e), sin(e))); p = org + Vector((d.x * 1.15, d.y * 1.15, d.z * 1.8 + 0.25)) * RND.uniform(1.0, 1.1); L = RND.uniform(0.34, 0.56); q = surf(lambda u, v: ((v - 0.5) * L * 0.42 * sin(u * pi) ** 0.7, 0.05 * abs(v - 0.5) * 4 * 0.6, u * L - 0.12 * u * u), 16, 8, g, solid=0.004); q.location = p; q.rotation_euler = orient(d + Vector((RND.uniform(-.5, .5), RND.uniform(-.5, .5), 0)), a)
        if i % 2: [blob(p + d * RND.uniform(0.18, 0.34) + Vector([RND.uniform(-.1, .1) for _ in range(3)]), (0.034,) * 3, w, 0.3, div=2) for _ in range(5)]
    def f(u, v): a = (u - 0.5) * 2 * pi * 1.12; r = 0.16 + 1.12 * v ** 1.5 + 0.02 * u; return ((r + 0.05 * sin(a * 9 + 1) * v ** 2) * sin(a), -(r + 0.05 * sin(a * 9 + 1) * v ** 2) * cos(a), -2.4 + 2.35 * v + 0.12 * sin(a * 3 + 2) * v ** 6)
    surf(f, 260, 40, mat('#c8a070', 0.75, bump=(18, 0.4), var=('#b88e5e', 3, 0.3)), solid=0.01, uvs=False); ring(0.23, 0.05, mat('#f0a0ac', 0.25, sheen=0.5, coat=0.3), (0, 0, -2.18), n=60, m=16, fn=lambda p, a, b: (p[0], p[1], p[2] * 1.6)); r = mat('#f0a0ac', 0.25, sheen=0.5, coat=0.3); [tube([(0, -0.26, -2.18), (s * 0.3, -0.34, -2.0), (s * 0.5, -0.34, -2.16), (s * 0.28, -0.32, -2.26), (0, -0.28, -2.18)], [0.02, 0.05, 0.06, 0.05, 0.02], r, k=8, seg=12, flat=0.25) for s in (-1, 1)]; [tube([(0, -0.28, -2.2), (s * 0.16, -0.36, -2.5), (s * 0.26, -0.34, -2.9)], 0.05, r, k=8, seg=10, flat=0.2) for s in (-1, 1)]
    s = mat('#4a7a34', 0.4); [tube([(0.1 * cos(i), 0.1 * sin(i), -2.2), (0.16 * cos(i * 1.7), 0.16 * sin(i * 1.7), -2.95)], 0.03, s, k=2) for i in range(12)]; shoot(o, yaw=0, pitch=14, at=(0, 0, -0.5), dist=11, lens=84, shadow=False, rime=50, light_at=(0, 0, 0.3), key=(-42, 34, 170, 2.4, '#fff4e4'))
