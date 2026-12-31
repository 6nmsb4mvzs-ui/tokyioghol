# A photo studio for the adverts: soft light on a table that only takes shadows, and the shapes
# that food and goods are put together from. Needs Blender as a module (pip install bpy); see
# photo.py. Nothing of this is part of the game, only the finished pictures are.
import bpy, bmesh, math, random, time
import numpy as np
from mathutils import Vector, Matrix, noise
from math import sin, cos, pi, sqrt, exp, atan2

RND = random.Random(1); PROPS = {}; N0, S0 = 0, 1
def prop(f): PROPS[f.__name__] = f; return f
def seed(k): RND.seed(k)
def lin(c):
    if isinstance(c, str):
        c = c.lstrip('#'); c = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
        return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)
    return tuple(c)
def mix(a, b, t): a, b = lin(a), lin(b); t = min(1, max(0, t)); return tuple(p + (q - p) * t for p, q in zip(a, b))
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def nz(p, f=1, s=0): return noise.noise(Vector((p[0] * f + s, p[1] * f - s * 1.7, p[2] * f + s * 0.3)))
def fbm(p, f=1, s=0, o=3): return sum(nz(p, f * 2 ** i, s + i * 7) / 2 ** i for i in range(o))

T0 = 0
def clear():
    global T0; T0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
MATS = {}
# rough, metal, sss: how far light goes into it, bump: (size, strength), var: (second colour, size, contrast), coat, trans, film
def mat(col='#cccccc', rough=0.5, metal=0, sss=0, sssr=(1, 0.93, 0.87), bump=None, bump2=None, var=None, coat=0, trans=0, ior=1.45, emit=0, spec=0.5, sheen=0, vc=False, img=None, alpha=1, aniso=0, coatr=0.05, wave=None, thin=False):
    key = repr((col, rough, metal, sss, sssr, bump, bump2, var, coat, trans, ior, emit, spec, sheen, vc, img, alpha, aniso, coatr, wave, thin))
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*lin(col), 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['IOR'].default_value = ior; I['Specular IOR Level'].default_value = spec
    if sss: I['Subsurface Weight'].default_value = 1; I['Subsurface Radius'].default_value = sssr; I['Subsurface Scale'].default_value = sss
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = coatr
    if trans: I['Transmission Weight'].default_value = trans
    if sheen: I['Sheen Weight'].default_value = sheen; I['Sheen Roughness'].default_value = 0.4
    if aniso: I['Anisotropic'].default_value = aniso
    if emit: I['Emission Color'].default_value = (*lin(col), 1); I['Emission Strength'].default_value = emit
    if alpha < 1: I['Alpha'].default_value = alpha
    tc = N.new('ShaderNodeTexCoord'); out = None
    if img:
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img) if isinstance(img, str) else img; K.new(tc.outputs['UV'], t.inputs['Vector']); out = t.outputs['Color']
        if emit: K.new(out, I['Emission Color'])
    if vc: a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; out = a.outputs['Color']
    if var:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = var[1]; t.inputs['Detail'].default_value = 5; K.new(tc.outputs['Object'], t.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); c = var[2] if len(var) > 2 else 0.2
        r.color_ramp.elements[0].position = 0.5 - c; r.color_ramp.elements[1].position = 0.5 + c; x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; K.new(t.outputs['Fac'], r.inputs['Fac']); K.new(r.outputs['Color'], x.inputs['Factor']); x.inputs[7].default_value = (*lin(var[0]), 1)
        if out: K.new(out, x.inputs[6])
        else: x.inputs[6].default_value = (*lin(col), 1)
        out = x.outputs[2]
    if out: K.new(out, I['Base Color'])
    pv = None
    for q in (bump, bump2):
        if not q: continue
        t = N.new('ShaderNodeTexVoronoi' if len(q) > 2 and q[2] == 'v' else 'ShaderNodeTexNoise'); t.inputs['Scale'].default_value = q[0]
        if 'Detail' in t.inputs: t.inputs['Detail'].default_value = 4
        K.new(tc.outputs['Object'], t.inputs['Vector']); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = min(1, q[1]); u.inputs['Distance'].default_value = 0.02 * max(1, q[1]) if len(q) < 4 else q[3]; K.new(t.outputs[0], u.inputs['Height'])
        if pv: K.new(pv, u.inputs['Normal'])
        pv = u.outputs['Normal']
    if wave:
        t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = wave[0]; t.inputs['Distortion'].default_value = wave[2] if len(wave) > 2 else 0; t.bands_direction = wave[3] if len(wave) > 3 else 'X'; K.new(tc.outputs['UV' if len(wave) > 4 else 'Object'], t.inputs['Vector']); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = wave[1]; u.inputs['Distance'].default_value = 0.01; K.new(t.outputs['Color'], u.inputs['Height'])
        if pv: K.new(pv, u.inputs['Normal'])
        pv = u.outputs['Normal']
    if pv: K.new(pv, I['Normal'])
    if trans or thin:
        o = N['Material Output']; x = N.new('ShaderNodeMixShader'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*lin(mix(col, '#ffffff', 0.25 if trans else 0.6)), 1); l = N.new('ShaderNodeLightPath')
        if thin: # (a skin of plastic or glass: seen through, with what it mirrors on it)
            fr = N.new('ShaderNodeLayerWeight'); fr.inputs[0].default_value = 0.5; pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3.2; ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = 0.6; ma.inputs[2].default_value = 0.045; K.new(fr.outputs['Facing'], pw.inputs[0]); K.new(pw.outputs[0], ma.inputs[0]); g = N.new('ShaderNodeBsdfGlossy'); g.inputs[0].default_value = (1, 1, 1, 1); g.inputs[1].default_value = rough; y = N.new('ShaderNodeMixShader'); K.new(ma.outputs[0], y.inputs[0]); K.new(t.outputs[0], y.inputs[1]); K.new(g.outputs[0], y.inputs[2]); src = y.outputs[0]
        else: src = b.outputs[0]
        K.new(l.outputs['Is Shadow Ray'], x.inputs[0]); K.new(src, x.inputs[1]); K.new(t.outputs[0], x.inputs[2]); K.new(x.outputs[0], o.inputs[0])
    MATS[key] = m; return m
def vmat(**o): return mat(vc=True, **o)
def glass(col='#ffffff', rough=0.0, ior=1.45): return mat(col, rough, trans=1, ior=ior)

def add(me, m=None, name='o'):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def mesh(V, F, m=None, col=None, smooth=True, sub=0, solid=0, bev=0, uv=None):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V], [], F); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = add(me, m)
    if col:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); A = np.ones((len(V), 4), np.float32)
        for i, v in enumerate(me.vertices): A[i, :3] = lin(col(v.co, v.normal))
        a.data.foreach_set('color', A.ravel())
    if uv:
        l = me.uv_layers.new(name='UVMap'); 
        for p in me.polygons:
            for k in p.loop_indices: l.data[k].uv = uv[me.loops[k].vertex_index]
    mods(o, sub, solid, bev); return o
def mods(o, sub=0, solid=0, bev=0):
    if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 4; q.limit_method = 'ANGLE'; q.angle_limit = 0.6
    if solid: q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = solid; q.offset = 0
    if sub: q = o.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = sub
    return o
# a surface over a grid of n x m: f(u, v) with u, v in 0..1; cu, cv: closed that way
def surf(f, n, m, mt=None, cu=False, cv=False, uvs=True, **k):
    V = [f(i / (n if cu else n - 1), j / (m if cv else m - 1)) for i in range(n) for j in range(m)]; F = []
    for i in range(n if cu else n - 1):
        for j in range(m if cv else m - 1): a, b = i * m + j, i * m + (j + 1) % m; c, d = ((i + 1) % n) * m + (j + 1) % m, ((i + 1) % n) * m + j; F.append((a, d, c, b))
    return mesh(V, F, mt, uv=[(i / max(1, n - 1), j / max(1, m - 1)) for i in range(n) for j in range(m)] if uvs else None, **k)
# round things: profile [(radius, height), ..], smoothed between if k > 1; nf(p) moves a point outwards
def spline(P, k):
    if k <= 1: return P
    R = []; n = len(P)
    for i in range(n - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(n - 1, i + 2)]
        for q in range(k): t = q / k; R.append(tuple(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3) for j in range(len(b))))
    return R + [tuple(P[-1])]
def lathe(P, mt=None, seg=96, k=1, nf=None, pos=(0, 0, 0), rot=None, squash=(1, 1), **kw):
    P = spline(P, k)
    def f(u, v):
        r, z = P[round(v * (len(P) - 1))]; a = -u * 2 * pi; x, y = max(1e-5, r) * cos(a) * squash[0], max(1e-5, r) * sin(a) * squash[1]
        if nf: q = nf((x, y, z)); x *= 1 + q; y *= 1 + q; z += q * 0.3 * r
        return (x, y, z)
    o = surf(f, seg, len(P), mt, cu=True, **kw); return place(o, pos, rot)
def place(o, pos=(0, 0, 0), rot=None, s=1):
    o.location = pos
    if rot: o.rotation_euler = [math.radians(v) for v in rot]
    if s != 1: o.scale = (s, s, s) if not hasattr(s, '__len__') else s
    return o
# a lump: a ball pressed to (a, b, c), its surface moved by noise
def blob(pos, s, mt, amp=0.1, f=1.6, sd=None, div=4, rot=None, col=None, o=3, sq=1, fn=None, iso=False):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=div, radius=1); sd = RND.random() * 99 if sd is None else sd
    for v in bm.verts:
        p = v.co.copy()
        if sq != 1: p = Vector([math.copysign(abs(c) ** sq, c) for c in p])
        r = 1 + amp * fbm(Vector([a * b / min(s) for a, b in zip(v.co, s)]) if iso else v.co, f, sd, o); p = Vector((p.x * r * s[0], p.y * r * s[1], p.z * r * s[2])); v.co = Vector(fn(p)) if fn else p
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.update(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); ob = add(me, mt)
    if col:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); A = np.ones((len(me.vertices), 4), np.float32)
        for i, v in enumerate(me.vertices): A[i, :3] = lin(col(v.co, v.normal))
        a.data.foreach_set('color', A.ravel())
    return place(ob, pos, rot)
def box(s, mt, pos=(0, 0, 0), rot=None, bev=0.02, sub=0):
    a, b, c = [q / 2 for q in s]; V = [(x, y, z) for x in (-a, a) for y in (-b, b) for z in (-c, c)]
    o = mesh(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mt, smooth=bev > 0, bev=bev, sub=sub); return place(o, pos, rot)
# a rope, noodle, stem: through the points; r a number or one per point
def tube(P, r, mt, k=6, seg=10, flat=1, col=None, cap=True, closed=False):
    P = [Vector(p) for p in P]; R = r if hasattr(r, '__len__') else [r] * len(P); Q = spline([(p.x, p.y, p.z, q) for p, q in zip(P, R)], k); n = len(Q); up = Vector((0, 0, 1)); V = []; F = []; last = None
    for i in range(n):
        a, b = Vector(Q[max(0, i - 1)][:3]), Vector(Q[min(n - 1, i + 1)][:3]); t = (b - a).normalized()
        if last is None: s = t.cross(up); s = s.normalized() if s.length > 1e-3 else Vector((1, 0, 0))
        else: s = (last - t * last.dot(t)).normalized()
        last = s; w = s.cross(t)
        for j in range(seg): g = j / seg * 2 * pi; V.append(Vector(Q[i][:3]) + (s * cos(g) + w * sin(g) * flat) * Q[i][3])
    for i in range(n - 1):
        for j in range(seg): a, b = i * seg + j, i * seg + (j + 1) % seg; F.append((a, b, b + seg, a + seg))
    if cap: F += [tuple(range(seg))[::-1], tuple(range((n - 1) * seg, n * seg))]
    return mesh(V, F, mt, col=col)
def ring(R, r, mt, pos=(0, 0, 0), rot=None, n=96, m=28, fn=None, **k):
    def f(u, v): a, b = u * 2 * pi, v * 2 * pi; p = ((R + r * cos(b)) * cos(a), (R + r * cos(b)) * sin(a), r * sin(b)); return fn(p, a, b) if fn else p
    return place(surf(f, n, m, mt, cu=True, cv=True, uvs=False, **k), pos, rot)
def join(L):
    L = [o for o in L if o]; e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in L: o.parent = e
    return e
def inst(o, pos, rot=(0, 0, 0), s=1):
    q = bpy.data.objects.new('i', o.data); bpy.context.scene.collection.objects.link(q)
    for a in o.modifiers: b = q.modifiers.new(a.name, a.type); [setattr(b, p.identifier, getattr(a, p.identifier)) for p in a.bl_rna.properties if not p.is_readonly and p.identifier not in ('name', 'type')]
    return place(q, pos, rot, s)
# the surface under (x, y), looking down on it: point, normal
def top_of(o):
    from mathutils.bvhtree import BVHTree; t = BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices[:] for p in o.data.polygons])
    return lambda x, y: t.ray_cast(Vector((x, y, 9)), Vector((0, 0, -1)))[:2]
# what grows out of a surface: points on a dome or a ring with the direction they look in
def orient(n, spin=0): n = Vector(n).normalized(); return (n.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(spin, 4, 'Z')).to_euler()

def text_img(draw, w, h):
    from PIL import Image; import tempfile, os
    im = Image.new('RGB', (w, h), (255, 255, 255)); draw(im); p = tempfile.mktemp('.png'); im.save(p); i = bpy.data.images.load(p); i.pack(); os.unlink(p); return i

def light(size, power, pos, target=(0, 0, 0.3), col='#ffffff', sy=None, name='L'):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = lin(col); l.shape = 'RECTANGLE'; l.size = size; l.size_y = sy or size; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(target) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o

# yaw, pitch in degrees; at: what it looks at; dist; lens in mm; f: depth of field (f-number) with the distance to the sharp point
def shoot(out, w=None, h=None, big=1100, pad=(0.05, 0.05, 0.05, 0.09), zoom=1, yaw=0, pitch=20, at=(0, 0, 0.5), dist=5, lens=70, n=64, key=(-45, 50, 150, 2.2, '#fff4e4'), fill=34, rim=95, rimc='#ffffff', rime=38, world=0.3, sky='#fbf7f0', f=None, focus=None, shadow=True, ground=None, exp=0, roll=0, light_at=None, look='None'):
    n, s = N0 or n, bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = n; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.transparent_max_bounces = 16; c.transmission_bounces = 8; c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6
    s.render.resolution_percentage = 100; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'AUTO'
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = exp
    wd = bpy.data.worlds.new('w'); s.world = wd; wd.use_nodes = True; N, K = wd.node_tree.nodes, wd.node_tree.links; bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); K.new(tc.outputs['Generated'], sp.inputs[0]); mp = N.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1; K.new(sp.outputs['Z'], mp.inputs[0]); K.new(mp.outputs[0], r.inputs[0]); K.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = world
    e = r.color_ramp.elements; e[0].position = 0.35; e[0].color = (0.32, 0.3, 0.28, 1); e[1].position = 0.75; e[1].color = (*lin(sky), 1)
    A = Vector(at); ya, pi_ = math.radians(yaw), math.radians(pitch); d = Vector((sin(ya) * cos(pi_), -cos(ya) * cos(pi_), sin(pi_))); cd = bpy.data.cameras.new('c'); cd.lens = lens; cd.sensor_width = 36; cd.clip_start = 0.01; co = bpy.data.objects.new('c', cd); s.collection.objects.link(co); co.location = A + d * dist; co.rotation_euler = ((-d).to_track_quat('-Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(math.radians(roll), 4, 'Z')).to_euler(); s.camera = co
    # (seen from there, everything measured; the lens then shifted and the picture cut to it)
    s.view_layers[0].update(); M = co.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); lo, hi = [9e9, 9e9], [-9e9, -9e9]
    for o in s.objects:
        if o.type != 'MESH' or o.get('far') or o.location.z < -5: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); A = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', A); A = A.reshape(-1, 3); T = np.array(M @ o.matrix_world, np.float32); B = A @ T[:3, :3].T + T[:3, 3]; B = B[B[:, 2] < -0.05]; e.to_mesh_clear()
        if not len(B): continue
        x, y = B[:, 0] / -B[:, 2] * lens / 36, B[:, 1] / -B[:, 2] * lens / 36; lo = [min(lo[0], x.min()), min(lo[1], y.min())]; hi = [max(hi[0], x.max()), max(hi[1], y.max())]
    a, b = hi[0] - lo[0], hi[1] - lo[1]; lo = [lo[0] - a * pad[0], lo[1] - max(a, b) * pad[3]]; hi = [hi[0] + a * pad[1], hi[1] + b * pad[2]]; a, b = hi[0] - lo[0], hi[1] - lo[1]
    if w: r = w / h; a, b = max(a, b * r) / zoom, max(b, a / r) / zoom
    k_ = big * S0 / max(a, b); s.render.resolution_x, s.render.resolution_y = int(a * k_), int(b * k_); m_ = max(a, b); cd.lens = lens / m_; cd.shift_x, cd.shift_y = (lo[0] + hi[0]) / 2 / m_, (lo[1] + hi[1]) / 2 / m_
    if f: cd.dof.use_dof = True; cd.dof.aperture_fstop = f; cd.dof.focus_distance = focus or dist
    T = light_at or at; sc = dist / 5
    def P(a, el, r=4): a, el = math.radians(yaw + a), math.radians(el); return Vector(T) + Vector((sin(a) * cos(el), -cos(a) * cos(el), sin(el))) * r * sc
    light(key[3] * sc, key[2] * sc * sc, P(key[0], key[1]), T, key[4], name='key')
    if fill: light(3 * sc, fill * sc * sc, P(key[0] * -1.2, 25), T, '#fff8ee', name='fill')
    if rim: light(2.4 * sc, rim * sc * sc, P(165 if key[0] < 0 else -165, rime), T, rimc, sy=1.2 * sc, name='rim')
    if shadow:
        g = mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)], ground or mat('#77726c', 0.9), smooth=False)
        if not ground: g.is_shadow_catcher = True
    print('   built', round(time.time() - T0, 1), flush=True); s.render.filepath = out; bpy.ops.render.render(write_still=True)
