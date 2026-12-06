"""Szene 4: Altes Fabrikgebäude aus Backstein mit Sheddach und Schornstein, daneben eine moderne Halle mit
Dachaufbauten (Lüftungsgeräte, Rohrleitungen, Kabeltrassen, Lichtkuppeln, Wartungssteg). Gewerbegebiet am Waldrand.
Kameras: schraeg (Überblick), dach (Hallendach nah), hoch (Gewerbegebiet weit)
"""
import sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
import tflib as T
import world as Wd

cam_name = sys.argv[1] if len(sys.argv) > 1 else 'schraeg'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 64
W, H = (2400, 1600) if cam_name not in ('dach', 'dachnah') else (1800, 1200)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = 26, 135
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.075, aerosol=2.2, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.92, 0.82, 1))
T.set_haze(color=T.srgb('#B9C4D6'), dist=2000, mx=0.8, ground_amount=0.0, strength=0.42)


def hfn(x, y):
    r = math.hypot(x * 0.8, y)
    f = Wd.smoothstep(220, 700, r)
    return 0.02 * y + f * (70 * Wd.fbm(x, y, 900, 5, 2.7) + 15 * Wd.fbm(x, y, 260, 3, 6.6))


def wald(x, y, z):
    v = Wd.fbm(x, y, 450, 4, 4.4) * 0.6 + 0.45 + 0.3 * Wd.smoothstep(150, 400, y)
    return v * Wd.smoothstep(240, 330, math.hypot(x * 0.8, y))


def wiese(x, y, z):
    return 1.0 - Wd.smoothstep(230, 270, math.hypot(x * 0.8, y))


def frei(x, y, z):
    return Wd.smoothstep(230, 280, math.hypot(x * 0.8, y))


land = Wd.mat_land('Flur', field_scale=0.008, seed=6.2)
ter = Wd.terrain('Gelände', 4400, 300, hfn, land, attrs={'wald': wald, 'wiese': wiese, 'frei': frei})
trees = Wd.make_trees(seed=17)
Wd.scatter(ter, trees, density_attr='wald', density=0.022, seed=3, scale=(0.85, 1.4), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=8, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.008, 'width': 5.0, 'density': 0.08, 'keep': 0.42, 'seed': 6.2, 'mask': 'frei'})

brick = Wd.mat_brick('Backstein', '#8A4A36')
brick2 = Wd.mat_brick('Backstein dunkel', '#6E3C2E')
shed_roof = Wd.mat_simple('Sheddach', '#5D5F63', rough=0.7, noise_scale=0.5, noise_amt=0.1)
shed_glass = Wd.mat_simple('Shedglas', '#7C8A96', rough=0.2, spec=0.6, noise_scale=0.3, noise_amt=0.15)
glass = Wd.mat_glass_window()
asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
conc = Wd.mat_concrete('Hofbeton', '#A9A7A1')
mats = {
    'wall': Wd.mat_cladding('Halle Wand', '#BFC3C8', rib=0.28),
    'roof': Wd.mat_membrane('Halle Dach', '#A7AAAD'),
    'trim': Wd.mat_simple('Attika', '#9EA2A8', rough=0.4, metal=0.7),
    'glass': glass,
    'door': Wd.mat_cladding('Tor', '#7D8289', rib=0.6, rough=0.5),
    'pv': Wd.mat_pv(),
    'pvframe': Wd.mat_simple('PV Rahmen', '#A5A9AF', rough=0.35, metal=0.9),
    'skylight': Wd.mat_simple('Lichtkuppel', '#DCE3EA', rough=0.25, spec=0.6),
    'unit': Wd.mat_simple('Lüftung', '#C5C8CC', rough=0.35, metal=0.5),
}
pipe = Wd.mat_simple('Rohr', '#B4B7BB', rough=0.3, metal=0.9)
pipe2 = Wd.mat_simple('Rohr grau', '#7D8894', rough=0.35, metal=0.6)
tray = Wd.mat_simple('Kabeltrasse', '#8C9096', rough=0.4, metal=0.8)
grate = Wd.mat_simple('Steg', '#9A9EA3', rough=0.5, metal=0.7)

mb = Wd.MB()
ROT = math.radians(-10)
R = Matrix.Rotation(ROT, 3, 'Z')


def L(x, y, z=0.0):
    return R @ Vector((x, y, z))


# ---------------------------------------------------------------- Altbau mit Sheddach
AX, AY, AL, AW, AH = -40, 10, 64, 40, 7.0
mb.box(L(AX, AY, AH / 2), (AL, AW, AH), brick, R=R, top=shed_roof)
n_t = 8
tw = AW / n_t
for k in range(n_t):
    # Glasflächen nach Süden (-Y), schräge Dachflächen nach Norden
    y1 = AY - AW / 2 + k * tw
    y0 = y1 + tw
    hz = AH + 3.2
    a = L(AX - AL / 2, y0, AH); b = L(AX + AL / 2, y0, AH)
    c = L(AX + AL / 2, y1, hz); d = L(AX - AL / 2, y1, hz)
    mb.face([b, a, d, c], shed_roof, uv=[(0, 0), (AL, 0), (AL, tw), (0, tw)])
    e = L(AX + AL / 2, y1, AH); f = L(AX - AL / 2, y1, AH)
    mb.face([c, d, f, e], shed_glass)
    mb.face([L(AX - AL / 2, y0, AH), d, f][::-1], brick)
    mb.face([L(AX + AL / 2, y0, AH), e, c], brick)
# Fenster in der Backsteinfassade (Rundbogen angedeutet als hohe Rechtecke)
for side in (-1, 1):
    for k in range(12):
        x = AX - AL / 2 + 3 + k * (AL - 6) / 11
        y = AY + side * (AW / 2 + 0.03)
        a = L(x - 0.9, y, 1.2); b = L(x + 0.9, y, 1.2); c = L(x + 0.9, y, 5.0); d = L(x - 0.9, y, 5.0)
        mb.face([a, b, c, d] if side < 0 else [b, a, d, c], glass)
# Kopfbau (zweigeschossig) mit Satteldach
hm = {'wall': brick2, 'roof': Wd.mat_tiles('Ziegel Kopfbau', '#7E4433'), 'trim': Wd.mat_simple('Ortgang', '#5B5650', rough=0.7),
      'glass': glass, 'chim': brick2, 'pv': mats['pv'], 'ridge': Wd.mat_tiles('Ziegel Kopfbau', '#7E4433'),
      'frame': Wd.mat_simple('Rahmen weiß', '#E8E6E1', rough=0.5)}
Wd.house(mb, L(AX - AL / 2 - 8, AY), 16, 14, 8.5, 38, hm, rot=ROT + math.pi / 2, chimney=False, seed=2)
# Schornstein
cx, cy = tuple(L(AX + AL / 2 + 8, AY + 14)[:2])
mb.cyl((cx, cy, 0), 2.6, 3.0, brick2, segs=24)
mb.cyl((cx, cy, 3.0), 2.3, 40.0, brick, segs=28, r2=1.35)
for zz in (34.0, 39.0):
    mb.cyl((cx, cy, zz), 1.45 + (43 - zz) * 0.024 + 0.12, 0.6, brick2, segs=28)
mb.cyl((cx, cy, 43.0), 1.5, 0.5, Wd.mat_simple('Kopf', '#3E3B39', rough=0.8), segs=28)

# ---------------------------------------------------------------- Neue Halle mit Dachaufbauten
NX, NY, NL, NW, NH = 46, -8, 70, 44, 11.5
Wd.flat_hall(mb, L(NX, NY), NL, NW, NH, mats, rot=ROT, skylights=0, seed=7)
rnd = random.Random(3)
# feine Körnung und Verschmutzung der Dachbahn (für die Nahsicht)
_rm = bpy.data.materials['Halle Dach']
_nt = _rm.node_tree
_p = [n for n in _nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
_co = Wd._objco(_nt, (-900, -900))
_fn = Wd._noise(_nt, _co, 22.0, 5, 0.7, (-700, -900))
_nt.links.new(Wd._bump(_nt, _fn.outputs['Fac'], 0.18, 0.01, (-300, -900)), _p.inputs['Normal'])
_src = _p.inputs['Base Color'].links[0].from_socket
_dn = Wd._noise(_nt, _co, 0.35, 6, 0.7, (-700, -1200))
_dr = Wd._ramp(_nt, _dn.outputs['Fac'], [(0.5, (1, 1, 1, 1)), (0.72, (0.8, 0.8, 0.79, 1))], (-450, -1200))
_nt.links.new(Wd._mixc(_nt, 1.0, _src, _dr.outputs[0], (-150, -1100), 'MULTIPLY'), _p.inputs['Base Color'])

skyl = Wd.mat_simple('Kuppel', '#AAB4BE', rough=0.45, spec=0.35)
upst = Wd.mat_simple('Aufsatzkranz', '#B9BCC0', rough=0.5)


def dome(name, c, lx, ly, h):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1.0)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
    for v in bm.verts:
        v.co = Vector((v.co.x * lx / 2, v.co.y * ly / 2, v.co.z * h))
    ob = T.from_bmesh(name, bm, skyl, smooth=True)
    ob.location = c
    ob.rotation_euler = (0, 0, ROT)
    return ob


# Lichtkuppeln in zwei Reihen: Aufsatzkranz und gewölbte Kuppel
SKY = []
for row in (-12, 12):
    for k in range(7):
        x = NX - NL / 2 + 8 + k * 9
        SKY.append((x, NY + row))
        mb.box(L(x, NY + row, NH + 0.22), (2.3, 1.7, 0.44), upst, R=R)
        mb.box(L(x, NY + row, NH + 0.46), (2.42, 1.82, 0.05), mats['trim'], R=R)
        dome(f'Kuppel {row} {k}', L(x, NY + row, NH + 0.48), 2.2, 1.6, 0.42)

# Blitzschutz: Fangleitungen auf Betonklötzchen
bl = Wd.mat_simple('Blitzschutz', '#B5B8BC', rough=0.35, metal=0.9)
blk = Wd.mat_concrete('Klotz', '#9E9C97')
for yy in (NY - 20.5, NY - 3.5, NY + 3.0, NY + 20.5):
    Wd.strut(mb, L(NX - NL / 2 + 1.0, yy, NH + 0.16), L(NX + NL / 2 - 1.0, yy, NH + 0.16), 0.016, bl)
    for k in range(24):
        mb.box(L(NX - NL / 2 + 1.5 + k * 2.95, yy, NH + 0.06), (0.22, 0.22, 0.12), blk, R=R)
for xx in range(int(NX - NL / 2 + 1), int(NX + NL / 2), 10):
    Wd.strut(mb, L(xx, NY - 20.5, NH + 0.16), L(xx, NY + 20.5, NH + 0.16), 0.016, bl)

# Pfützen in Senken, Dachabläufe, Blasen und eine offene Naht an einer Lichtkuppel
water = Wd.mat_simple('Pfütze', '#3F4A53', rough=0.02, spec=1.0)
wet = Wd.mat_simple('Nassrand', '#7F8387', rough=0.5)
drain = Wd.mat_simple('Ablauf', '#2B2D31', rough=0.6)


def puddle(cx, cy, rx, ry, seed, z=0.012):
    for (sc, mat, dz) in ((1.12, wet, 0.0), (1.0, water, 0.002)):
        pts = []
        n = 64
        for i in range(n):
            a = 2 * math.pi * i / n
            f = 1 + 0.16 * Wd.fbm(math.cos(a) * 1.2, math.sin(a) * 1.2, 1.0, 2, seed)
            pts.append(L(cx + rx * sc * f * math.cos(a), cy + ry * sc * f * math.sin(a), NH + z + dz))
        mb.face(pts, mat)


for (cx, cy, rx, ry, sd) in ((NX - 22, NY - 7, 2.6, 1.6, 1.1), (NX + 9, NY + 15, 3.4, 2.0, 2.2), (NX + 27, NY - 15, 1.8, 1.2, 3.3),
                             (NX - 8, NY + 1, 1.5, 1.0, 4.4)):
    puddle(cx, cy, rx, ry, sd)
    mb.cyl(L(cx + rx * 0.3, cy, NH + 0.02), 0.16, 0.012, drain, segs=16)
# Detail an der Lichtkuppel k = 3, Reihe +12 (Nahsicht, abseits von Steg und Geländer)
DX, DY = SKY[10]
puddle(DX + 0.3, DY + 2.5, 1.5, 0.8, 7.7, z=0.014)
rs = random.Random(8)
import bmesh
for k in range(7):
    bx = DX + 2.4 + rs.uniform(-0.2, 1.6)
    by = DY - 0.3 + rs.uniform(-1.3, 1.0)
    r = rs.uniform(0.16, 0.34)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.0)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
    for v in bm.verts:
        v.co = Vector((v.co.x * r, v.co.y * r * rs.uniform(0.7, 1.0), v.co.z * r * 0.13))
    ob = T.from_bmesh(f'Blase {k}', bm, mats['roof'], smooth=True)
    ob.location = L(bx, by, NH + 0.004)
# offene Naht: dunkle Fuge am Kranz und abstehende Bahnkante
gap = Wd.mat_simple('Fuge offen', '#1E1F22', rough=0.8)
mb.box(L(DX - 0.25, DY + 0.97, NH + 0.006), (1.7, 0.16, 0.012), gap, R=R)
a = L(DX - 1.1, DY + 1.05, NH + 0.012); b = L(DX + 0.6, DY + 1.05, NH + 0.012)
c = L(DX + 0.5, DY + 1.3, NH + 0.12); d = L(DX - 1.0, DY + 1.32, NH + 0.16)
mb.face([a, b, c, d], mats['roof'])
mb.face([d, c, b, a], mats['roof'])
# Dachausstieg mit Geländer
mb.box(L(NX - 30, NY - 14, NH + 0.4), (1.3, 1.3, 0.8), mats['unit'], R=R, top=mats['trim'])
for (ax, ay, bx2, by2) in ((-31, -15.2, -27.5, -15.2), (-31, -12.8, -27.5, -12.8)):
    Wd.strut(mb, L(NX + ax, NY + ay, NH + 1.1), L(NX + bx2, NY + by2, NH + 1.1), 0.05, mats['unit'])
    for xx in (ax, bx2):
        Wd.strut(mb, L(NX + xx, NY + ay, NH), L(NX + xx, NY + ay, NH + 1.1), 0.05, mats['unit'])
# Lüftungsgeräte mit Ventilatoren, Kanälen und Sockel
fan = Wd.mat_simple('Ventilator', '#3A3D42', rough=0.5, metal=0.4)
duct = Wd.mat_simple('Kanal', '#C9CCD0', rough=0.35, metal=0.7)
for (x, y, l, w) in ((NX - 18, NY - 2, 7, 3), (NX + 4, NY + 2, 9, 3.4), (NX + 22, NY - 4, 6, 3)):
    mb.box(L(x, y, NH + 0.15), (l + 0.6, w + 0.6, 0.3), blk if False else Wd.mat_concrete('Sockel', '#A3A19C'), R=R)
    mb.box(L(x, y, NH + 1.25), (l, w, 1.9), mats['unit'], R=R)
    mb.box(L(x, y, NH + 2.22), (l + 0.08, w + 0.08, 0.06), mats['trim'], R=R)
    for k in range(int(l // 2.4)):
        cx_ = L(x - l / 2 + 1.3 + k * 2.4, y, NH + 2.24)
        mb.cyl(tuple(cx_), 0.92, 0.06, mats['trim'], segs=28)
        mb.cyl(tuple(cx_ + Vector((0, 0, 0.02))), 0.82, 0.05, fan, segs=28)
    # Kanal vom Gerät in das Dach
    mb.box(L(x + l / 2 + 0.9, y, NH + 0.5), (1.8, 1.0, 0.8), duct, R=R)
# Rohrleitungen auf Stützen über die ganze Länge
for (y, r, m) in ((NY + 6.5, 0.35, pipe), (NY + 7.4, 0.22, pipe2), (NY + 8.1, 0.22, pipe)):
    a = L(NX - NL / 2 + 2, y, NH + 1.1); b = L(NX + NL / 2 - 2, y, NH + 1.1)
    Wd.strut(mb, a, b, r * 2, m)
for k in range(12):
    x = NX - NL / 2 + 3 + k * 6
    mb.box(L(x, NY + 7.3, NH + 0.45), (0.2, 2.6, 0.9), tray, R=R)
# Kabeltrasse mit Kabeln auf Stützen
for k in range(23):
    mb.box(L(NX - NL / 2 + 3 + k * 3, NY - 9, NH + 0.22), (0.25, 0.7, 0.44), blk, R=R)
mb.box(L(NX, NY - 9, NH + 0.48), (NL - 4, 0.6, 0.05), tray, R=R)
for side in (-0.3, 0.3):
    mb.box(L(NX, NY - 9 + side, NH + 0.56), (NL - 4, 0.03, 0.14), tray, R=R)
cab = Wd.mat_simple('Kabel', '#222327', rough=0.5)
for k, off in enumerate((-0.16, -0.05, 0.06, 0.17)):
    Wd.strut(mb, L(NX - NL / 2 + 2, NY - 9 + off, NH + 0.54), L(NX + NL / 2 - 2, NY - 9 + off, NH + 0.54), 0.05, cab)
# Wartungssteg (Gitterrost) mit Geländer
grate = Wd.mat_pavers('Gitterrost', '#A4A8AD', w=0.034, h=0.1)
mb.box(L(NX - 6, NY - 16, NH + 0.35), (40, 1.2, 0.08), grate, R=R)
for k in range(14):
    mb.box(L(NX - 25.5 + k * 3, NY - 16, NH + 0.16), (0.12, 1.1, 0.32), blk, R=R)
for side in (-0.6, 0.6):
    Wd.strut(mb, L(NX - 26, NY - 16 + side, NH + 1.4), L(NX + 14, NY - 16 + side, NH + 1.4), 0.05, mats['unit'])
# Hof, Parkplatz, Lkw
mb.face([L(-110, -48, 0.05), L(90, -48, 0.05), L(90, 40, 0.05), L(-110, 40, 0.05)], asphalt)
tm = {'trailer': Wd.mat_simple('Auflieger', '#BFC2C6', rough=0.55, noise_scale=0.5, noise_amt=0.06),
      'cab': Wd.mat_simple('Zugmaschine', '#3A4B63', rough=0.3, coat=0.5)}
for k, x in enumerate((30, 44, 58)):
    Wd.truck_trailer(mb, L(x, NY - NW / 2 - 9, 0.05), ROT + math.pi / 2, tm)
carmats = [Wd.mat_simple(f'Lack {i}', c, rough=0.25, spec=0.6, coat=0.6) for i, c in
           enumerate(['#E8E8E6', '#2B2E33', '#8A8F96', '#C9CBCE', '#33415A'])]
cglass = Wd.mat_simple('Autoglas', '#15191F', rough=0.08, spec=0.7)
for i in range(16):
    if rnd.random() < 0.35:
        continue
    Wd.car(mb, L(-100 + i * 2.7, -40, 0.05), ROT + math.pi / 2, carmats[rnd.randrange(5)], cglass, None)
mb.build('Werk')

# Gewerbegebiet: weitere Hallen
mb2 = Wd.MB()
mats_b = dict(mats); mats_b['wall'] = Wd.mat_cladding('Halle B', '#6E737B', rib=0.28)
for (x, y, l, w, h, sd) in ((-130, 85, 60, 36, 9, 1), (-30, 95, 80, 40, 12, 2), (125, 30, 50, 30, 8, 3),
                            (-170, -10, 40, 30, 8, 4), (130, -110, 70, 36, 10, 5), (60, 90, 44, 28, 9, 6),
                            (-80, -105, 56, 30, 9, 7), (10, -118, 46, 26, 8, 8)):
    z = hfn(x, y)
    m = mats_b if sd % 2 else mats
    Wd.flat_hall(mb2, Vector((x, y, z)), l, w, h, m, rot=ROT + (sd % 3) * 0.04, units=2, skylights=6, seed=sd,
                 pv={'nx': int(l / 1.1) - 4, 'ny': int(w / 2.9) - 2, 'tilt': 12, 'row_gap': 1.0} if sd in (2, 5) else None)
mb2.build('Gewerbegebiet')
Wd.road('Straße', [(-600, -70), (-200, -60), (0, -66), (260, -80), (700, -110)], 8.0, hfn, asphalt)
Wd.road('Straße Nord', [(-120, -60), (-90, 60), (-60, 200), (-40, 400)], 7.0, hfn, asphalt)

rnd2 = random.Random(12)
pts = []
for (ax, ay, bx, by, n) in ((-200, -52, 200, -60, 30), (-110, -55, -80, 200, 18), (-200, 50, 200, 50, 26)):
    for k in range(n):
        x = ax + (bx - ax) * k / (n - 1) + rnd2.uniform(-1.5, 1.5)
        y = ay + (by - ay) * k / (n - 1) + rnd2.uniform(-1.5, 1.5)
        pts.append((x, y, hfn(x, y), rnd2.randrange(4), rnd2.uniform(0.7, 1.0), rnd2.uniform(0, 6.3)))
Wd.place_instances(trees, pts)

if cam_name == 'schraeg':
    tgt = Vector((-22, 2, 6))
    cam = T.camera(s, tgt + Vector((78, -132, 92)), tgt, lens=36)
    cam.data.shift_y = 0.06
elif cam_name == 'dach':
    # Steilblick auf das Hallendach, etwa 65 Grad
    tgt = L(NX - 4, NY - 3, NH)
    cam = T.camera(s, tgt + R @ Vector((9, -24, 50)), tgt, lens=36)
elif cam_name == 'dachnah':
    # Nahsicht: Lichtkuppel mit offener Naht, Pfütze und Blasen in der Dachbahn
    tgt = L(DX + 0.9, DY + 0.9, NH + 0.1)
    cam = T.camera(s, tgt + R @ Vector((2.4, 5.2, 7.0)), tgt, lens=35, dof=0, fstop=7.1)
elif cam_name == 'hoch':
    tgt = Vector((0, 30, 0))
    cam = T.camera(s, tgt + Vector((-220, -420, 320)), tgt, lens=35)
    cam.data.shift_y = 0.1

t = time.time()
T.render(s, f'{T.RAW}/industrie-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/industrie-{cam_name}.blend')
