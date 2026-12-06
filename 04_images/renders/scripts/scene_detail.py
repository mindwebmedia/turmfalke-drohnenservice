"""Detailbilder am Boden.
Kameras: marke (Messmarke auf Schotter, dahinter unscharf Baufeld), pflock (Holzpflock mit rot weißer Markierung, dahinter
unscharf ein Bagger), vorbereitung (Startplatz am Feldweg von oben: Startmatte mit Drohne, offener Koffer, Akkus, Fernsteuerung)
"""
import sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix, noise
import tflib as T
import world as Wd
from world import node, inp, out
import drone

cam_name = sys.argv[1] if len(sys.argv) > 1 else 'marke'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 64
W, H = 1800, 1200

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = (18, 120) if cam_name != 'vorbereitung' else (34, 140)
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.09, aerosol=2.2, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=6.5, angle=1.5, color=(1.0, 0.9, 0.78, 1))
T.set_haze(color=T.srgb('#B9C4D6'), dist=3000, mx=0.6, ground_amount=0.0, strength=0.42)


def pebbles(name, n_var=6, seed=0):
    coll = bpy.data.collections.new(name)
    mats = [Wd.mat_simple(f'Stein {i}', c, rough=0.75, noise_scale=40, noise_amt=0.12, bump=0.3) for i, c in
            enumerate(['#A9A398', '#8F8A80', '#B9B3A8', '#7E786F', '#9C9284', '#C4BEB2'])]
    for i in range(n_var):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        rnd = random.Random(seed * 10 + i)
        sx, sy, sz = rnd.uniform(0.7, 1.2), rnd.uniform(0.6, 1.0), rnd.uniform(0.35, 0.6)
        for v in bm.verts:
            d = noise.noise(v.co * 1.6 + Vector((i, seed, 0)))
            v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz)) * (1 + 0.22 * d) * 0.012
        me = bpy.data.meshes.new(f'{name} {i}')
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(mats[i % len(mats)])
        ob = bpy.data.objects.new(f'{name} {i}', me)
        coll.objects.link(ob)
    return coll


def ground_plane(name, size, mat, res=200, amp=0.01):
    def h(x, y):
        return amp * Wd.fbm(x, y, 0.6, 3, 1.0)
    return Wd.terrain(name, size, res, h, mat)


if cam_name in ('marke', 'pflock'):
    gravel_m = Wd.mat_ground('Schotter fein', '#9B958A', var=0.12, scale=3.0, fine=60, bump=0.8)
    g = ground_plane('Boden', 60, gravel_m, res=300, amp=0.03)
    peb = pebbles('Kiesel', seed=1)
    near = Wd.terrain('Nahbereich', (8, 16), (80, 160), lambda x, y: 0.0, gravel_m, center=(0, 6))
    Wd.scatter(near, peb, density=650, seed=4, scale=(0.5, 1.6), name='Kies')
    # Messmarke: Platte 60 cm mit Schachbrett 2 x 2
    mm = bpy.data.materials.new('Messmarke')
    nt = mm.node_tree
    p = nt.nodes.get('Principled BSDF')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    ck = nt.nodes.new('ShaderNodeTexChecker')
    ck.inputs['Scale'].default_value = 2.0
    ck.inputs['Color1'].default_value = T.srgb('#E9E8E4')
    ck.inputs['Color2'].default_value = T.srgb('#151517')
    nt.links.new(tc.outputs['UV'], ck.inputs['Vector'])
    dn = nt.nodes.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 6
    nt.links.new(tc.outputs['UV'], dn.inputs['Vector'])
    dr = nt.nodes.new('ShaderNodeValToRGB')
    dr.color_ramp.elements[0].position = 0.55; dr.color_ramp.elements[0].color = (0, 0, 0, 1)
    dr.color_ramp.elements[1].position = 0.8; dr.color_ramp.elements[1].color = (1, 1, 1, 1)
    nt.links.new(dn.outputs['Fac'], dr.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    nt.links.new(dr.outputs[0], inp(mx, 'Factor', 'VALUE'))
    nt.links.new(ck.outputs['Color'], inp(mx, 'A', 'RGBA'))
    inp(mx, 'B', 'RGBA').default_value = T.srgb('#8C8579')
    f2 = nt.nodes.new('ShaderNodeMath'); f2.operation = 'MULTIPLY'
    nt.links.new(dr.outputs[0], f2.inputs[0]); f2.inputs[1].default_value = 0.15
    nt.links.new(f2.outputs[0], inp(mx, 'Factor', 'VALUE'))
    nt.links.new(out(mx, 'Result', 'RGBA'), p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.6
    mb = Wd.MB()
    s0 = 0.3
    mb.face([(-s0, -s0, 0.022), (s0, -s0, 0.022), (s0, s0, 0.022), (-s0, s0, 0.022)], mm, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    edge = Wd.mat_simple('Plattenrand', '#2A2A2C', rough=0.6)
    for (a, b) in (((-s0, -s0), (s0, -s0)), ((s0, -s0), (s0, s0)), ((s0, s0), (-s0, s0)), ((-s0, s0), (-s0, -s0))):
        mb.face([(a[0], a[1], 0.0), (b[0], b[1], 0.0), (b[0], b[1], 0.022), (a[0], a[1], 0.022)], edge)
    target = mb.build('Messmarke')
    target.rotation_euler = (0, 0, math.radians(18))
    # Holzpflock mit Markierung
    wood = Wd.mat_simple('Pflock', '#B08A5E', rough=0.8, noise_scale=8, noise_amt=0.12, bump=0.4)
    red = Wd.mat_simple('Rot', '#B3302A', rough=0.55)
    white = Wd.mat_simple('Weiß', '#ECEAE4', rough=0.55)
    stakes = Wd.MB()
    def stake(x, y, h=0.55, rot=0.0):
        R = Matrix.Rotation(rot, 3, 'Z')
        stakes.box(Vector((x, y, h / 2 - 0.1)), (0.05, 0.05, h - 0.2), wood, R=R)
        for k, m in enumerate((red, white, red)):
            stakes.box(Vector((x, y, h - 0.2 + k * 0.05 + 0.025)), (0.052, 0.052, 0.05), m, R=R)
        stakes.box(Vector((x, y, h + 0.005)), (0.05, 0.05, 0.01), wood, R=R)
    if cam_name == 'pflock':
        stake(0.0, 0.0, 0.62, 0.3)
    stake(2.4, 6.0, 0.6, 0.6)
    stake(-3.5, 9.0, 0.6, 0.2)
    stake(4.0, 14.0, 0.6, 0.9)
    stakes.build('Pflöcke')
    # Hintergrund: Bagger, Erdhaufen, Bauzaun
    bg = Wd.MB()
    dark = Wd.mat_simple('Dunkel', '#2E2F33', rough=0.6)
    Wd.excavator(bg, (6, 24, 0), math.radians(200), Wd.mat_simple('Bagger', '#C9A03A', rough=0.45), dark,
                 Wd.mat_glass_window())
    fence = Wd.mat_simple('Bauzaun', '#B9BCBF', rough=0.4, metal=0.7)
    for k in range(14):
        bg.box((-20 + k * 3.5, 34, 1.0), (0.06, 0.06, 2.0), fence)
    Wd.strut(bg, (-20, 34, 1.9), (26, 34, 1.9), 0.04, fence)
    Wd.strut(bg, (-20, 34, 0.2), (26, 34, 0.2), 0.04, fence)
    bg.build('Hintergrund')
    soil = Wd.mat_ground('Erde', '#8A7559', var=0.15, scale=0.5, fine=6, bump=0.5)
    Wd.earth_pile('Erdhaufen', (-9, 22, 0), 5, 4, 2.4, soil, seed=3)
    trees = Wd.make_trees(seed=3)
    pts = [(-30 + k * 7 + random.Random(k).uniform(-2, 2), 48 + random.Random(k + 9).uniform(-3, 3), 0, k % 4, 0.9, k)
           for k in range(10)]
    Wd.place_instances(trees, pts)
    if cam_name == 'marke':
        tgt = Vector((0, 0.05, 0.02))
        cam = T.camera(s, Vector((0.3, -1.7, 0.62)), tgt, lens=50, dof=0, fstop=2.8)
        cam.data.shift_y = 0.09
    else:
        tgt = Vector((0, 0, 0.42))
        cam = T.camera(s, Vector((0.55, -1.25, 0.55)), tgt, lens=85, dof=0, fstop=2.2)
        cam.data.shift_x = -0.1

elif cam_name == 'vorbereitung':
    land = Wd.mat_ground('Rasen kurz', '#6B8044', var=0.16, scale=1.5, fine=45, bump=1.0, rough=0.9)
    g = Wd.terrain('Wiese', 40, 200, lambda x, y: 0.01 * Wd.fbm(x, y, 0.5, 3, 1.0), land)
    peb = pebbles('Kiesel', seed=2)
    path_m = Wd.mat_ground('Feldweg', '#A49B88', var=0.12, scale=2.0, fine=40, bump=0.7)
    pw = Wd.terrain('Weg', (3.0, 14), (60, 280), lambda x, y: 0.01, path_m, center=(1.4, 0))
    Wd.scatter(pw, peb, density=500, seed=5, scale=(0.5, 1.4), name='Kies')
    # Startmatte (rund, grau mit hellem Ring), Drohne darauf
    matm = Wd.mat_simple('Startmatte', '#4A4B50', rough=0.85)
    ringm = Wd.mat_simple('Mattenring', '#D9D7D0', rough=0.7)
    pad = drone.puck('Startmatte', 0.55, 0.0, 0.012, 0.0, 0.004, segs=96, mat=matm)
    pad.location = (-0.55, 0.25, 0.012)
    pr = drone.ellipse_torus('Mattenring', 0.42, 0.018, 0.002, segs=96, k=8, mat=ringm)
    pr.location = (-0.55, 0.25, 0.026)
    d = drone.build(rotor_phase=20)
    d.location = (-0.55, 0.25, 0.026 + 0.1015)
    d.rotation_euler = (0, 0, math.radians(35))
    # Koffer: Unterschale mit Schaum, Deckel aufgeklappt
    shell = Wd.mat_simple('Koffer', '#2B2C30', rough=0.55, noise_scale=10, noise_amt=0.05)
    foam = Wd.mat_ground('Schaum', '#1F1F22', var=0.06, scale=20, fine=80, bump=0.3)
    bat = Wd.mat_simple('Akku', '#3A3B40', rough=0.45)
    batc = Wd.mat_simple('Akku Kappe', '#7552DB', rough=0.5)
    mb = Wd.MB()
    cx, cy = 0.62, -0.42
    R = Matrix.Rotation(math.radians(-8), 3, 'Z')
    P = lambda x, y, z: Vector((cx, cy, 0)) + R @ Vector((x, y, z))
    L_, B_, Hh = 0.95, 0.62, 0.16
    mb.box(P(0, 0, Hh / 2), (L_, B_, Hh), shell, R=R, top=foam)
    # Deckel nach hinten aufgeklappt und flach abgelegt
    mb.box(P(0, B_ + 0.02, 0.035), (L_, B_, 0.07), shell, R=R, top=foam)
    for k in range(4):
        mb.box(P(-0.33 + k * 0.11, -0.12, Hh + 0.02), (0.085, 0.16, 0.04), bat, R=R, top=bat)
        mb.box(P(-0.33 + k * 0.11, -0.04, Hh + 0.025), (0.085, 0.02, 0.05), batc, R=R)
    # Fernsteuerung
    mb.box(P(0.22, -0.05, Hh + 0.025), (0.28, 0.16, 0.05), bat, R=R)
    mb.box(P(0.22, 0.02, Hh + 0.07), (0.2, 0.012, 0.1), Wd.mat_glass_window(), R=R)
    for sx in (-1, 1):
        mb.cyl(P(0.22 + sx * 0.09, -0.09, Hh + 0.05), 0.012, 0.03, shell, segs=12)
    # Ersatzrotoren und Messmarke klein
    mb.box(P(0.0, 0.17, Hh + 0.012), (0.5, 0.06, 0.02), bat, R=R)
    mb.build('Koffer')
    tgt = Vector((0.02, -0.08, 0))
    cam = T.camera(s, (0.02, -0.08 - 0.001, 2.3), tgt, lens=30)
    cam.rotation_euler = (0, 0, math.radians(0))

if cam_name == 'pv':
    # Solarmodule in Nahaufnahme: Staub, Vogelkot, ein Sprung im Glas über einer Zelle
    memb = Wd.mat_membrane('Dachbahn', '#A7A9AC')
    g = Wd.terrain('Dach', 40, 40, lambda x, y: 0.0, memb)
    pvm = Wd.mat_pv('PV Staub')
    nt = pvm.node_tree
    pr = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    base_link = pr.inputs['Base Color'].links[0].from_socket
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; nz.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position = 0.35; rp.color_ramp.elements[0].color = (0, 0, 0, 1)
    rp.color_ramp.elements[1].position = 0.75; rp.color_ramp.elements[1].color = (0.45, 0.45, 0.45, 1)
    nt.links.new(nz.outputs['Fac'], rp.inputs[0])
    mxd = nt.nodes.new('ShaderNodeMix'); mxd.data_type = 'RGBA'
    nt.links.new(rp.outputs[0], inp(mxd, 'Factor', 'VALUE'))
    nt.links.new(base_link, inp(mxd, 'A', 'RGBA'))
    inp(mxd, 'B', 'RGBA').default_value = T.srgb('#9C9280')
    nt.links.new(out(mxd, 'Result', 'RGBA'), pr.inputs['Base Color'])
    rr = nt.nodes.new('ShaderNodeMath'); rr.operation = 'ADD'
    nt.links.new(rp.outputs[0], rr.inputs[0]); rr.inputs[1].default_value = 0.05
    nt.links.new(rr.outputs[0], pr.inputs['Roughness'])
    mb = Wd.MB()
    Wd.pv_field(mb, (-3.2, -1.0, 0.0), 6, 3, pvm, Wd.mat_simple('PV Rahmen', '#A5A9AF', rough=0.35, metal=0.9),
                tilt=12, row_gap=0.9, z_off=0.35)
    # Gestell
    alu = Wd.mat_simple('Gestell', '#9EA2A8', rough=0.4, metal=0.8)
    for j in range(3):
        y0 = -1.0 + j * (1.72 * math.cos(math.radians(12)) + 0.9)
        for k in range(7):
            x = -3.2 + k * 1.06
            Wd.strut(mb, (x, y0 + 0.1, 0.0), (x, y0 + 0.1, 0.38), 0.04, alu)
            Wd.strut(mb, (x, y0 + 1.55, 0.0), (x, y0 + 1.55, 0.72), 0.04, alu)
    # Vogelkot: kleine helle Flecken auf einem Modul
    kot = Wd.mat_simple('Kot', '#E8E4DA', rough=0.8)
    rnd = random.Random(4)
    t12 = math.radians(12)
    def onmod(u, v, dz=0.043):
        return Vector((u, -1.0 + v * math.cos(t12), 0.35 + v * math.sin(t12) + dz))
    for k in range(5):
        c = onmod(-0.6 + rnd.uniform(-0.15, 0.15), 0.9 + rnd.uniform(-0.2, 0.2))
        mb.cyl(c, rnd.uniform(0.008, 0.025), 0.002, kot, segs=10)
    # Sprung im Glas: feine Linien über einer Zelle
    crack = Wd.mat_simple('Sprung', '#DCE2E8', rough=0.2, spec=0.7)
    p0 = onmod(0.75, 0.7)
    pts = [p0]
    for k in range(6):
        p0 = p0 + Vector((rnd.uniform(0.03, 0.08), rnd.uniform(-0.05, 0.06), 0.0))
        pts.append(p0)
    for a_, b_ in zip(pts, pts[1:]):
        Wd.strut(mb, a_, b_, 0.004, crack)
    p0 = pts[2]
    for k in range(3):
        q = p0 + Vector((rnd.uniform(-0.05, 0.0), rnd.uniform(0.02, 0.06), 0))
        Wd.strut(mb, p0, q, 0.003, crack)
        p0 = q
    mb.build('Module')
    tgt = onmod(0.2, 0.85, 0)
    cam = T.camera(s, tgt + Vector((1.1, -2.3, 1.45)), tgt, lens=50, dof=0, fstop=4.0)

t = time.time()
T.render(s, f'{T.RAW}/detail-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/detail-{cam_name}.blend')
