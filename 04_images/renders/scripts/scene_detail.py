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
W, H = (2400, 1600) if cam_name == 'vorbereitung' else (1800, 1200)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = (18, 120) if cam_name != 'vorbereitung' else (34, 140)
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.09, aerosol=2.2, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=6.5, angle=1.5, color=(1.0, 0.9, 0.78, 1))
T.set_haze(color=T.srgb('#B9C4D6'), dist=3000, mx=0.6, ground_amount=0.0, strength=0.42)


def pebbles(name, n_var=6, seed=0):
    coll = bpy.data.collections.new(name)
    mats = [Wd.mat_simple(f'Stein {i}', c, rough=0.75, noise_scale=40, noise_amt=0.12, bump=0.3) for i, c in
            enumerate(['#958F84', '#7E7970', '#A39D92', '#6F6A62', '#8A8174', '#ACA69B'])]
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


def grass_blades(name, x0, x1, y0, y1, density, mat, seed=0, hmin=0.035, hmax=0.085, keep=None, z0=0.0):
    """Kurze Grashalme als schmale, gebogene Streifen (je 4 Dreiecke). keep(x, y) -> bool filtert Flächen."""
    rnd = random.Random(seed)
    n = int((x1 - x0) * (y1 - y0) * density)
    verts, faces = [], []
    for _ in range(n):
        x = rnd.uniform(x0, x1); y = rnd.uniform(y0, y1)
        if keep and not keep(x, y):
            continue
        h = rnd.uniform(hmin, hmax)
        w = rnd.uniform(0.0018, 0.0035)
        a = rnd.uniform(0, 2 * math.pi)
        lean = rnd.uniform(0.15, 0.9)
        dx, dy = math.cos(a), math.sin(a)
        px, py = -dy, dx
        base = len(verts)
        for k in range(4):
            t = k / 3
            ww = w * (1 - t * 0.85)
            off = lean * h * t * t
            cx, cy, cz = x + dx * off, y + dy * off, z0 + h * t * (1 - 0.35 * lean * t)
            verts.append((cx - px * ww, cy - py * ww, cz))
            verts.append((cx + px * ww, cy + py * ww, cz))
        for k in range(3):
            i = base + 2 * k
            faces.append((i, i + 1, i + 3, i + 2))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for pl in me.polygons:
        pl.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mat_blade(name='Halm'):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    p = nt.nodes.get('Principled BSDF')
    oi = nt.nodes.new('ShaderNodeObjectInfo')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position = 0.3; rp.color_ramp.elements[0].color = T.srgb('#4F6A2C')
    rp.color_ramp.elements[1].position = 0.75; rp.color_ramp.elements[1].color = T.srgb('#8A9550')
    nt.links.new(nz.outputs['Fac'], rp.inputs[0])
    nt.links.new(rp.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.55
    p.inputs['Specular IOR Level'].default_value = 0.4
    p.inputs['Transmission Weight'].default_value = 0.0
    p.inputs['Sheen Weight'].default_value = 0.3
    return m


if cam_name in ('marke', 'pflock'):
    gravel_m = Wd.mat_ground('Schotter fein', '#9B958A', var=0.12, scale=3.0, fine=60, bump=0.8)
    g = ground_plane('Boden', 60, gravel_m, res=300, amp=0.03)
    peb = pebbles('Kiesel', seed=1)
    def kies(x, y, z):
        # unter und direkt an der Messmarke keine Steine (Marke um 18 Grad gedreht)
        a = math.radians(-18)
        u = x * math.cos(a) - y * math.sin(a); v = x * math.sin(a) + y * math.cos(a)
        return 0.0 if (abs(u) < 0.34 and abs(v) < 0.34) else 1.0
    near = Wd.terrain('Nahbereich', (8, 16), (320, 640), lambda x, y: 0.0, gravel_m, center=(0, 6), attrs={'kies': kies})
    Wd.scatter(near, peb, density_attr='kies', density=650, seed=4, scale=(0.5, 1.6), name='Kies')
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
    wood, wnt, wp = Wd._new('Pflock')
    wco = Wd._objco(wnt)
    wmp = node(wnt, 'ShaderNodeMapping', (-900, 0))
    wmp.inputs['Scale'].default_value = (60.0, 60.0, 2.5)
    wnt.links.new(wco, wmp.inputs[0])
    wn = Wd._noise(wnt, wmp.outputs[0], 1.0, 8, 0.7, (-700, 0))
    wcol = Wd._ramp(wnt, wn.outputs['Fac'], [(0.3, '#9C7A52'), (0.5, '#B8956A'), (0.7, '#A9875E')], (-400, 0))
    wnt.links.new(wcol.outputs[0], wp.inputs['Base Color'])
    wp.inputs['Roughness'].default_value = 0.85
    wnt.links.new(Wd._bump(wnt, wn.outputs['Fac'], 0.6, 0.003), wp.inputs['Normal'])
    Wd.finish(wood)
    red = Wd.mat_simple('Rot', '#B3302A', rough=0.55)
    white = Wd.mat_simple('Weiß', '#ECEAE4', rough=0.55)
    stakes = Wd.MB()
    def stake(x, y, h=0.55, rot=0.0):
        R = Matrix.Rotation(rot, 3, 'Z')
        stakes.box(Vector((x, y, h / 2 - 0.1)), (0.05, 0.05, h - 0.2), wood, R=R)
        for k, m in enumerate((red, white, red)):
            stakes.box(Vector((x, y, h - 0.2 + k * 0.05 + 0.025)), (0.052, 0.052, 0.05), m, R=R)
        top = h - 0.2 + 0.15
        stakes.box(Vector((x, y, top + 0.006)), (0.05, 0.05, 0.012), wood, R=R)
        stakes.cyl((x, y, top + 0.012), 0.0035, 0.014, Wd.mat_simple('Nagel', '#8D9096', rough=0.3, metal=1.0), segs=10)
    if cam_name == 'pflock':
        stake(0.0, 0.0, 0.62, 0.3)
    stake(2.4, 6.0, 0.6, 0.6)
    stake(-3.5, 9.0, 0.6, 0.2)
    stake(4.0, 14.0, 0.6, 0.9)
    stakes.build('Pflöcke')
    # Hintergrund: Bagger, Erdhaufen, Bauzaun
    bg = Wd.MB()
    dark = Wd.mat_simple('Dunkel', '#2E2F33', rough=0.6)
    ex_pos = (3.5, 22, 0) if cam_name == 'marke' else (-8.5, 19, 0)
    Wd.excavator(bg, ex_pos, math.radians(200), Wd.mat_simple('Bagger', '#D9DAD7', rough=0.45), dark,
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
    pts = [(-40 + k * 5 + random.Random(k).uniform(-1.5, 1.5), 46 + random.Random(k + 9).uniform(-3, 3), 0, k % 4,
            random.Random(k + 3).uniform(0.9, 1.3), k) for k in range(18)]
    pts += [(-42 + k * 6 + random.Random(k + 50).uniform(-2, 2), 58 + random.Random(k + 70).uniform(-3, 3), 0, (k + 2) % 4,
             1.3, k) for k in range(16)]
    Wd.place_instances(trees, pts)
    if cam_name == 'marke':
        tgt = Vector((0.0, 0.6, 0.12))
        cam = T.camera(s, Vector((0.25, -1.6, 0.40)), tgt, lens=50, dof=0, fstop=1.6)
        cam.data.dof.focus_distance = (Vector((0, 0, 0.02)) - Vector((0.25, -1.6, 0.40))).length
        cam.data.shift_x = 0.06
    else:
        tgt = Vector((0, 0, 0.40))
        cam = T.camera(s, Vector((0.55, -1.25, 0.56)), tgt, lens=85, dof=0, fstop=2.0)
        cam.data.shift_x = 0.12
        cam.data.shift_y = 0.12

elif cam_name in ('vorbereitung', 'ueberuns'):
    # Startplatz am Feldweg: kurze Wiese links, Schotterweg mit Grasnarbe rechts
    soil = Wd.mat_ground('Erde unter Gras', '#6A684C', var=0.16, scale=1.2, fine=30, bump=0.6, rough=0.95)
    g = Wd.terrain('Wiese', 60, 240, lambda x, y: 0.012 * Wd.fbm(x, y, 0.5, 3, 1.0), soil)
    peb = pebbles('Kiesel', seed=2)
    path_m = Wd.mat_ground('Feldweg', '#968D7B', var=0.14, scale=1.6, fine=40, bump=0.8)
    PX0, PX1 = 0.15, 3.4
    MX0 = PX0 - 0.45  # Schotter läuft unter dem Grasrand weiter, kein harter Rand
    pw = Wd.terrain('Weg', (PX1 - MX0, 60), (110, 1400), lambda x, y: 0.012 + 0.006 * Wd.fbm(x, y, 0.4, 2, 3.0), path_m,
                    center=((MX0 + PX1) / 2, 0))
    Wd.scatter(pw, peb, density=420, seed=5, scale=(0.5, 1.4), name='Kies')
    blade = mat_blade()
    # Gras: Wiesenfläche und Grasnarbe in der Wegmitte, Rand unregelmäßig
    def keep_grass(x, y):
        edge = PX0 + 0.12 * Wd.fbm(x, y, 0.35, 2, 7.0)
        if x < edge:
            return True
        mid = (PX0 + PX1) / 2
        return abs(x - mid) < 0.28 + 0.1 * Wd.fbm(x, y, 0.5, 2, 9.0)
    if cam_name == 'vorbereitung':
        grass_blades('Gras', -1.9, 2.2, -1.5, 1.4, 5200, blade, seed=3, keep=keep_grass)
    else:
        def keep_near(x, y):
            return keep_grass(x, y) and not (1.3 < x < 3.4 and 0.1 < y < 5.2)
        grass_blades('Gras', -5.5, 6.0, -4.0, 3.5, 2400, blade, seed=3, keep=keep_near, hmin=0.04, hmax=0.1)
        grass_blades('Gras fern', -5.5, 9.0, 3.5, 11.0, 1300, blade, seed=4, keep=keep_near, hmin=0.05, hmax=0.12)
    # Startmatte (rund, grau mit hellem Ring), Drohne darauf
    matm = Wd.mat_simple('Startmatte', '#4A4B50', rough=0.85, noise_scale=6, noise_amt=0.05)
    ringm = Wd.mat_simple('Mattenring', '#D9D7D0', rough=0.7)
    pad = drone.puck('Startmatte', 0.55, 0.0, 0.012, 0.0, 0.004, segs=96, mat=matm)
    pad.location = (-0.62, 0.22, 0.05)
    pr = drone.ellipse_torus('Mattenring', 0.42, 0.018, 0.002, segs=96, k=8, mat=ringm)
    pr.location = (-0.62, 0.22, 0.064)
    d = drone.build(rotor_phase=20)
    d.location = (-0.62, 0.22, 0.064 + 0.1015)
    d.rotation_euler = (0, 0, math.radians(35))
    # Koffer: Unterschale mit Schaum und Aussparungen, Deckel nach hinten aufgeklappt
    shell = Wd.mat_simple('Koffer', '#2D2E33', rough=0.5, noise_scale=10, noise_amt=0.05)
    foam = Wd.mat_ground('Schaum', '#1E1F22', var=0.05, scale=25, fine=90, bump=0.35)
    cut = Wd.mat_simple('Aussparung', '#0F1012', rough=0.95)
    bat = Wd.mat_simple('Akku', '#3A3B41', rough=0.42)
    batc = Wd.mat_simple('Akku Kappe', '#6A45D6', rough=0.5)
    ctrl = Wd.mat_simple('Fernsteuerung', '#34353B', rough=0.45)
    scr = Wd.mat_simple('Display aus', '#0B0C10', rough=0.1, spec=0.7)
    cx, cy = 0.78, -0.40
    rotk = math.radians(-6)
    R = Matrix.Rotation(rotk, 3, 'Z')
    P = lambda x, y, z: Vector((cx, cy, 0.02)) + R @ Vector((x, y, z))
    L_, B_, Hh = 0.92, 0.6, 0.17
    case = T.box('Koffer Schale', (L_, B_, Hh), loc=P(0, 0, Hh / 2), mat=shell, rot=(0, 0, rotk))
    T.bevel(case, 0.03, segments=4, angle=60)
    lid = T.box('Koffer Deckel', (L_, B_, 0.07), loc=P(0, B_ + 0.03, 0.035), mat=shell, rot=(0, 0, rotk))
    T.bevel(lid, 0.025, segments=4, angle=60)
    mb = Wd.MB()
    mb.box(P(0, 0, Hh + 0.002), (L_ - 0.05, B_ - 0.05, 0.004), foam, R=R)
    mb.box(P(0, B_ + 0.03, 0.072), (L_ - 0.05, B_ - 0.05, 0.004), Wd.mat_ground('Noppenschaum', '#202125', var=0.12, scale=60, fine=140, bump=1.0), R=R)
    # Griffe und Verschlüsse
    for sx in (-0.25, 0.25):
        mb.box(P(sx, -B_ / 2 - 0.012, Hh * 0.6), (0.06, 0.02, 0.04), Wd.mat_simple('Verschluss', '#55575D', rough=0.4, metal=0.5), R=R)
    # vier Akkus in Aussparungen
    for k in range(4):
        x = -0.34 + k * 0.105
        mb.box(P(x, -0.08, Hh + 0.004), (0.09, 0.2, 0.004), cut, R=R)
        mb.box(P(x, -0.08, Hh - 0.006), (0.082, 0.19, 0.03), bat, R=R)
        mb.box(P(x, 0.0, Hh + 0.012), (0.06, 0.022, 0.012), batc, R=R)
    # Fernsteuerung mit zwei Griffen, zwei Knüppeln und dunklem Display (aus)
    mb.box(P(0.2, -0.06, Hh + 0.004), (0.32, 0.2, 0.004), cut, R=R)
    mb.box(P(0.2, -0.06, Hh + 0.018), (0.22, 0.13, 0.03), ctrl, R=R)
    for sx in (-1, 1):
        mb.box(P(0.2 + sx * 0.115, -0.085, Hh + 0.016), (0.07, 0.11, 0.032), ctrl, R=R)
        mb.cyl(P(0.2 + sx * 0.07, -0.09, Hh + 0.033), 0.013, 0.012, Wd.mat_simple('Knüppel', '#1A1B1F', rough=0.6), segs=16)
    mb.box(P(0.2, -0.025, Hh + 0.034), (0.12, 0.05, 0.003), scr, R=R)
    # Ersatzpropeller und Messmarke gefaltet
    mb.box(P(0.0, 0.17, Hh + 0.004), (0.56, 0.08, 0.004), cut, R=R)
    for k in range(4):
        mb.box(P(-0.2 + k * 0.13, 0.17, Hh + 0.006), (0.11, 0.022, 0.008), Wd.mat_simple('Propeller', '#1F1E26', rough=0.5), R=R)
    mb.build('Koffer Inhalt')
    if cam_name == 'ueberuns':
        # Transporter auf dem Weg, Hecktüren offen, kein Kennzeichen, keine Schrift
        van_m = Wd.mat_simple('Transporter Lack', '#E3E4E2', rough=0.3, coat=0.5)
        dark_m = Wd.mat_simple('Innenraum', '#26272B', rough=0.8)
        vglass = Wd.mat_simple('Scheibe', '#1A1D22', rough=0.06, spec=0.7)
        tire = Wd.mat_simple('Reifen', '#1C1C1E', rough=0.85)
        vx, vy = 2.35, 2.6
        RV = Matrix.Rotation(math.radians(90), 3, 'Z')
        VP = lambda x, y, z: Vector((vx, vy, 0)) + RV @ Vector((x, y, z))
        body = T.box('Transporter', (4.3, 1.95, 1.95), loc=VP(-0.25, 0, 1.4), mat=van_m, rot=(0, 0, math.radians(90)))
        T.bevel(body, 0.12, segments=5, angle=50)
        nose = T.box('Motorraum', (0.9, 1.95, 1.0), loc=VP(2.3, 0, 0.95), mat=van_m, rot=(0, 0, math.radians(90)))
        T.bevel(nose, 0.14, segments=5, angle=50)
        ws = T.box('Frontscheibe', (0.05, 1.7, 0.75), loc=VP(1.93, 0, 1.85), mat=vglass, rot=(0, math.radians(-28), math.radians(90)))
        mbv = Wd.MB()
        for sy in (-1, 1):
            mbv.box(VP(1.45, sy * 0.985, 1.75), (0.85, 0.02, 0.55), vglass, R=RV)
            for xw in (-1.6, 1.75):
                c = VP(xw, sy * 0.82, 0.36)
                Wd.strut(mbv, c - RV @ Vector((0, 0.13, 0)), c + RV @ Vector((0, 0.13, 0)), 0.68, tire)
        # Laderaum hinten offen: dunkle Rückwand, Regal, zwei Türen nach außen geschwenkt
        mbv.box(VP(-2.41, 0, 1.35), (0.02, 1.75, 1.6), dark_m, R=RV)
        mbv.box(VP(-2.0, 0, 0.62), (0.8, 1.7, 0.04), Wd.mat_simple('Ladeboden', '#3A3B40', rough=0.7), R=RV)
        for sy, ang in ((1, -100), (-1, 100)):
            hinge = VP(-2.4, sy * 0.97, 0)
            closed = (VP(-2.4, -sy * 0.97, 0) - hinge).normalized()
            dvec = Matrix.Rotation(math.radians(ang), 3, 'Z') @ closed
            c = hinge + dvec * 0.47 + Vector((0, 0, 1.38))
            door = T.box(f'Hecktür {sy}', (0.94, 0.045, 1.6), loc=c, mat=van_m, rot=(0, 0, math.atan2(dvec.y, dvec.x)))
            T.bevel(door, 0.02, segments=3, angle=50)
        mbv.box(VP(-2.5, 0, 0.42), (0.18, 1.9, 0.2), Wd.mat_simple('Stoßfänger', '#3B3D42', rough=0.6), R=RV)
        mbv.build('Transporter Teile')
        # zweiter Koffer geschlossen und Stativ am Fahrzeug
        c2 = T.box('Koffer 2', (0.62, 0.42, 0.24), loc=(0.75, 1.05, 0.14), mat=shell, rot=(0, 0, math.radians(12)))
        T.bevel(c2, 0.03, segments=4, angle=60)

if cam_name == 'vorbereitung':
    tgt = Vector((0.08, -0.08, 0))
    cam = T.camera(s, (0.08, -0.081, 2.35), tgt, lens=30)
    cam.rotation_euler = (0, 0, 0)
elif cam_name == 'ueberuns':
    tgt = Vector((0.55, 0.15, 0.3))
    cam = T.camera(s, tgt + Vector((-2.2, -3.6, 4.6)), tgt, lens=30)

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
    # Staub sammelt sich am unteren Rahmen (UV v klein)
    sepuv = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['UV'], sepuv.inputs[0])
    edge_r = nt.nodes.new('ShaderNodeValToRGB')
    edge_r.color_ramp.elements[0].position = 0.0; edge_r.color_ramp.elements[0].color = (0.7, 0.7, 0.7, 1)
    edge_r.color_ramp.elements[1].position = 0.1; edge_r.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(sepuv.outputs[1], edge_r.inputs[0])
    mx2 = nt.nodes.new('ShaderNodeMix'); mx2.data_type = 'RGBA'
    nt.links.new(edge_r.outputs[0], inp(mx2, 'Factor', 'VALUE'))
    nt.links.new(out(mxd, 'Result', 'RGBA'), inp(mx2, 'A', 'RGBA'))
    inp(mx2, 'B', 'RGBA').default_value = T.srgb('#A39883')
    nt.links.new(out(mx2, 'Result', 'RGBA'), pr.inputs['Base Color'])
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
    kot2 = Wd.mat_simple('Kot grau', '#A7A59E', rough=0.8)
    for k in range(4):
        c0 = onmod(-0.6 + rnd.uniform(-0.2, 0.2), 0.9 + rnd.uniform(-0.25, 0.25))
        for j in range(rnd.randint(3, 6)):
            c = c0 + Vector((rnd.uniform(-0.02, 0.02), rnd.uniform(-0.02, 0.02), 0.0005 * j))
            mb.cyl(c, rnd.uniform(0.004, 0.016), 0.0015, kot if rnd.random() < 0.7 else kot2, segs=9)
    # Sprung im Glas: feine Linien über einer Zelle
    crack = Wd.mat_simple('Sprung', '#E9EEF2', rough=0.15, spec=0.8)
    p0 = onmod(0.75, 0.7, 0.0443)
    pts = [p0]
    for k in range(6):
        p0 = p0 + Vector((rnd.uniform(0.03, 0.08), rnd.uniform(-0.05, 0.06) * math.cos(t12), 0.0))
        p0.z = onmod(0, (p0.y + 1.0) / math.cos(t12), 0.0443).z
        pts.append(p0)
    for a_, b_ in zip(pts, pts[1:]):
        Wd.strut(mb, a_, b_, 0.0028, crack)
    p0 = pts[2]
    for k in range(3):
        q = p0 + Vector((rnd.uniform(-0.05, 0.0), rnd.uniform(0.02, 0.06) * math.cos(t12), 0))
        q.z = onmod(0, (q.y + 1.0) / math.cos(t12), 0.0443).z
        Wd.strut(mb, p0, q, 0.0022, crack)
        p0 = q
    mb.build('Module')
    tgt = onmod(0.2, 0.85, 0)
    cam = T.camera(s, tgt + Vector((1.1, -2.3, 1.45)), tgt, lens=50, dof=0, fstop=4.0)

t = time.time()
T.render(s, f'{T.RAW}/detail-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/detail-{cam_name}.blend')
