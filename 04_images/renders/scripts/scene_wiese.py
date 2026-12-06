"""Szene 5: Hohe Wiese mit Waldrand im Morgendunst, Hochsitz, Maisfeld, Traktor am Feldrand.
Kameras: schraeg (Waldrand), hoch (weite Landschaft), aufsicht (senkrecht über Wiese und Waldrand), mais (Maisfeld mit Wildschaden)
"""
import sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
import tflib as T
import world as Wd
from world import node, inp, out

cam_name = sys.argv[1] if len(sys.argv) > 1 else 'schraeg'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 64
W, H = (2400, 1600) if cam_name in ('schraeg', 'hoch') else (1800, 1200)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = (13, 96) if cam_name != 'aufsicht' else (16, 100)
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.11, aerosol=3.0, air=1.1, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.2, color=(1.0, 0.85, 0.68, 1))
T.set_haze(color=T.srgb('#C8C9D3'), dist=1800 if cam_name != 'hoch' else 3600, mx=0.82,
           ground_color=T.srgb('#E6E2E2'), ground_h=0, falloff=3.5 if cam_name != 'hoch' else 14,
           ground_amount=0.28 if cam_name != 'hoch' else 0.22, gdist=420 if cam_name != 'hoch' else 1200, strength=0.44)


def edge_y(x):
    return 45 + 18 * Wd.fbm(x, 0, 120, 3, 4.0)


def hfn(x, y):
    r = math.hypot(x, y)
    f = Wd.smoothstep(150, 900, r)
    h = 0.04 * y + 6 * Wd.fbm(x, y, 260, 3, 2.0)
    h += f * (90 * Wd.fbm(x, y, 1100, 5, 6.5) + 20 * Wd.fbm(x, y, 300, 3, 1.5))
    return h


def wald(x, y, z):
    near = Wd.smoothstep(-6, 6, y - edge_y(x))  # Wald nördlich der Kante
    far = (Wd.fbm(x, y, 600, 4, 3.0) * 0.7 + 0.3 + 0.2 * Wd.smoothstep(40, 110, hfn(x, y)))
    r = math.hypot(x, y)
    w = near if r < 260 else max(near * (1 - Wd.smoothstep(260, 420, r)), far * Wd.smoothstep(260, 420, r))
    # Wiese und Mais frei halten
    if r < 260 and y < edge_y(x) - 4:
        w = 0.0
    return w


def frei(x, y, z):
    return Wd.smoothstep(240, 300, math.hypot(x, y))


land = Wd.mat_land('Flur', field_scale=0.0075, seed=4.1, lawn_mask=False)
ter = Wd.terrain('Gelände', 5000, 320, hfn, land, attrs={'wald': wald, 'frei': frei})
trees = Wd.make_trees(seed=11)
Wd.scatter(ter, trees, density_attr='wald', density=0.028, seed=3, scale=(0.9, 1.5), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=8, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.0075, 'width': 5.0, 'density': 0.08, 'keep': 0.42, 'seed': 4.1, 'mask': 'frei'})


# ---------------------------------------------------------------- Hohe Wiese als eigenes Netz über dem Gelände
def mat_meadow():
    m, nt, p = Wd._new('Hohe Wiese')
    co = Wd._objco(nt)
    n1 = Wd._noise(nt, co, 0.03, 4, 0.6, (-700, 300))
    n2 = Wd._noise(nt, co, 0.4, 5, 0.65, (-700, 0))
    # Halme: gestreckte Rauschstruktur
    mp = node(nt, 'ShaderNodeMapping', (-700, -300))
    mp.inputs['Scale'].default_value = (14, 3.5, 14)
    nt.links.new(co, mp.inputs[0])
    n3 = Wd._noise(nt, mp.outputs[0], 1.0, 6, 0.7, (-500, -300))
    c1 = Wd._ramp(nt, n1.outputs['Fac'], [(0.3, '#6A7E37'), (0.5, '#839443'), (0.7, '#A5A252')], (-400, 300))
    v2 = Wd._ramp(nt, n2.outputs['Fac'], [(0.25, (0.72, 0.74, 0.7, 1)), (0.5, (1.0, 1.0, 1.0, 1)), (0.75, (1.15, 1.13, 1.05, 1))], (-400, 0))
    v3 = Wd._ramp(nt, n3.outputs['Fac'], [(0.25, (0.78, 0.78, 0.78, 1)), (0.75, (1.12, 1.12, 1.12, 1))], (-300, -300))
    c = Wd._mixc(nt, 1.0, c1.outputs[0], v2.outputs[0], (-100, 200), 'MULTIPLY')
    c = Wd._mixc(nt, 1.0, c, v3.outputs[0], (50, 100), 'MULTIPLY')
    # helle Blüten als feine Punkte
    n4 = Wd._noise(nt, co, 9.0, 2, 0.5, (-700, -600))
    fl = Wd._ramp(nt, n4.outputs['Fac'], [(0.72, (0, 0, 0, 1)), (0.78, (1, 1, 1, 1))], (-400, -600))
    fl2 = Wd._math(nt, 'MULTIPLY', fl.outputs[0], 0.35, (-200, -600))
    c = Wd._mixc(nt, fl2, c, '#E3DFC8', (200, 0))
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.9
    p.inputs['Sheen Weight'].default_value = 0.6
    p.inputs['Sheen Roughness'].default_value = 0.4
    p.inputs['Specular IOR Level'].default_value = 0.3
    nt.links.new(Wd._bump(nt, n3.outputs['Fac'], 0.8, 0.15), p.inputs['Normal'])
    return Wd.finish(m)


def mat_maize(damage=False):
    m, nt, p = Wd._new('Mais')
    co = Wd._objco(nt)
    wv = node(nt, 'ShaderNodeTexWave', (-700, 0), wave_type='BANDS', bands_direction='Y')
    wv.inputs['Scale'].default_value = 1.0 / 0.75 / 1.0
    wv.inputs['Distortion'].default_value = 0.0
    mp = node(nt, 'ShaderNodeMapping', (-900, 0))
    mp.inputs['Scale'].default_value = (1.0 / 6.283, 1.0 / 6.283, 1)
    nt.links.new(co, mp.inputs[0])
    nt.links.new(mp.outputs[0], wv.inputs['Vector'])
    n1 = Wd._noise(nt, co, 1.8, 6, 0.7, (-700, 300))
    rows = Wd._ramp(nt, wv.outputs['Fac'], [(0.0, (0.35, 0.35, 0.35, 1)), (0.35, (1, 1, 1, 1)), (0.65, (1, 1, 1, 1)), (1.0, (0.35, 0.35, 0.35, 1))], (-450, 0))
    leaves = Wd._ramp(nt, n1.outputs['Fac'], [(0.3, '#4F6E2C'), (0.55, '#678A38'), (0.75, '#8EA24A')], (-450, 300))
    n2 = Wd._noise(nt, co, 0.05, 3, 0.5, (-700, 600))
    big = Wd._ramp(nt, n2.outputs['Fac'], [(0.3, (0.88, 0.88, 0.88, 1)), (0.7, (1.08, 1.08, 1.08, 1))], (-450, 600))
    c = Wd._mixc(nt, 0.4, leaves.outputs[0], rows.outputs[0], (-200, 200), 'MULTIPLY')
    c = Wd._mixc(nt, 1.0, c, big.outputs[0], (-50, 300), 'MULTIPLY')
    if damage:
        # niedergedrückte Fläche: Attribut 'schaden' (1 = flach)
        at = node(nt, 'ShaderNodeAttribute', (-450, 900), attribute_name='schaden')
        dm = Wd._ramp(nt, n1.outputs['Fac'], [(0.3, '#7D7A4E'), (0.7, '#A39A64')], (-250, 900))
        c = Wd._mixc(nt, out(at, 'Factor'), c, dm.outputs[0], (100, 400))
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.85
    p.inputs['Sheen Weight'].default_value = 0.4
    h = Wd._math(nt, 'ADD', rows.outputs[0], n1.outputs['Fac'], (0, -300))
    nt.links.new(Wd._bump(nt, h, 0.9, 0.4), p.inputs['Normal'])
    return Wd.finish(m)


MEADOW = (-200, -160, 120, None)  # x0, y0, x1, Nordkante am Waldrand
MAIZE = (120, -160, 260, 30)


def meadow_h(x, y):
    return hfn(x, y) + 0.12


mw = Wd.terrain('Wiese', (320, 260), (320, 260), meadow_h, mat_meadow(), center=(-40, -30))
# Wiese nur bis zum Waldrand: Flächen nördlich der Kante entfernen
import bmesh
bm = bmesh.new()
bm.from_mesh(mw.data)
rm = [f for f in bm.faces if f.calc_center_median().y > edge_y(f.calc_center_median().x) - 2]
bmesh.ops.delete(bm, geom=rm, context='FACES')
bm.to_mesh(mw.data)
bm.free()


def schaden(x, y, z):
    d = math.hypot((x - 190) / 1.4, y + 70)
    n = Wd.fbm(x, y, 12, 3, 2.0) * 6
    return 1.0 - Wd.smoothstep(14, 18, d + n)


mz = Wd.terrain('Mais', (140, 190), (140, 190), lambda x, y: hfn(x, y) + 2.2 * (1 - schaden(x, y, 0) * 0.85),
                mat_maize(damage=True), attrs={'schaden': schaden}, center=(190, -65))
# Seitenränder des Maisfelds (Wand)
mb = Wd.MB()
side = Wd.mat_simple('Maisrand', '#43592C', rough=0.85, noise_scale=2, noise_amt=0.15)
for (ax, ay, bx, by) in ((120, -160, 260, -160), (120, -160, 120, 30), (120, 30, 260, 30)):
    n = 40
    for k in range(n):
        x0 = ax + (bx - ax) * k / n; y0 = ay + (by - ay) * k / n
        x1 = ax + (bx - ax) * (k + 1) / n; y1 = ay + (by - ay) * (k + 1) / n
        mb.face([(x0, y0, hfn(x0, y0)), (x1, y1, hfn(x1, y1)), (x1, y1, hfn(x1, y1) + 2.2), (x0, y0, hfn(x0, y0) + 2.2)], side)

# Waldsaum: Büsche und junge Bäume vor der Kante, damit keine Stämme frei stehen
rs = random.Random(21)
saum = []
for k in range(260):
    x = -330 + k * 2.2 + rs.uniform(-0.8, 0.8)
    y = edge_y(x) - rs.uniform(0.5, 4.5)
    if abs(x - (-70)) < 4:
        continue
    saum.append((x, y, hfn(x, y), rs.choice([4, 5, 4, 3, 1]), rs.uniform(0.9, 1.5), rs.uniform(0, 6.3)))
Wd.place_instances(trees, saum)

# Fahrspuren in der Wiese
track = Wd.mat_ground('Fahrspur', '#6A6E40', var=0.12, scale=0.5, fine=6)
for off in (-1.0, 1.0):
    pts = []
    for k in range(40):
        yy = -150 + k * 4.6
        if yy > edge_y(0) - 8:
            break
        xx = -30 + 14 * math.sin(yy / 55.0) + off
        pts.append((xx, yy))
    Wd.road('Spur', pts, 0.5, lambda x, y: meadow_h(x, y) + 0.02, track, step=2.0, z_off=0.0)

# Hochsitz am Waldrand
wood = Wd.mat_simple('Holz', '#6E5A45', rough=0.85, noise_scale=3, noise_amt=0.12)
roofm = Wd.mat_simple('Hochsitzdach', '#3D3F3A', rough=0.7)
hx = -70
hy = edge_y(hx) - 3.0
hz = hfn(hx, hy)
for dx in (-1.0, 1.0):
    for dy in (-1.0, 1.0):
        Wd.strut(mb, (hx + dx * 1.3, hy + dy * 1.3, hz), (hx + dx * 0.8, hy + dy * 0.8, hz + 4.0), 0.14, wood)
mb.box((hx, hy, hz + 4.1), (2.0, 2.0, 0.12), wood)
mb.box((hx, hy, hz + 5.0), (1.8, 1.8, 1.7), wood)
mb.box((hx, hy - 0.1, hz + 6.0), (2.3, 2.4, 0.12), roofm, R=Matrix.Rotation(math.radians(12), 3, 'X'))
Wd.strut(mb, (hx, hy - 2.6, hz), (hx, hy - 1.0, hz + 4.0), 0.4, wood)

# Traktor mit Mähwerk am Feldrand (neutrale Farben)
tx, ty = -150, -140
tz = hfn(tx, ty)
tb = Wd.mat_simple('Traktor', '#5A6470', rough=0.4, coat=0.4)
tk = Wd.mat_simple('Reifen', '#1E1E20', rough=0.8)
tg = Wd.mat_glass_window()
R = Matrix.Rotation(math.radians(65), 3, 'Z')
P = lambda x, y, z: Vector((tx, ty, tz)) + R @ Vector((x, y, z))
mb.box(P(0.6, 0, 1.3), (2.6, 1.1, 1.0), tb, R=R)
mb.box(P(-0.8, 0, 2.0), (1.5, 1.5, 1.6), tg, R=R, top=tb)
for (x, y, r, w) in ((-1.0, 0.95, 0.85, 0.55), (-1.0, -0.95, 0.85, 0.55), (1.4, 0.85, 0.55, 0.4), (1.4, -0.85, 0.55, 0.4)):
    c = P(x, y, r)
    Wd.strut(mb, c - R @ Vector((0, w / 2, 0)), c + R @ Vector((0, w / 2, 0)), r * 1.8, tk)
mb.box(P(-2.6, 3.0, 0.5), (1.2, 3.2, 0.6), Wd.mat_simple('Mähwerk', '#8C9096', rough=0.5), R=R)
mb.build('Objekte')

# Dorf in der Ferne und Landstraße mit Transporter
asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
Wd.village([(420, -420), (560, -360), (700, -330), (840, -350)], hfn, seed=31, trees=trees, road_mat=asphalt,
           name='Dorf', spacing=(20, 28))
Wd.village([(-700, -520), (-560, -600), (-420, -700)], hfn, seed=33, trees=trees, road_mat=asphalt, name='Weiler',
           spacing=(22, 30))
road_pts = [(-1400, -300), (-800, -260), (-420, -220), (-240, -190), (0, -200), (300, -260), (560, -360), (900, -420),
            (1500, -520)]
Wd.road('Landstraße', road_pts, 6.5, hfn, asphalt)
vm = Wd.MB()
vx, vy = -330, -205
vz = hfn(vx, vy)
Rv = Matrix.Rotation(math.atan2(-190 + 220, -240 + 420), 3, 'Z')
vm.box(Vector((vx, vy, vz + 1.2)), (5.4, 2.0, 2.1), Wd.mat_simple('Transporter', '#E9E9E6', rough=0.3, coat=0.5), R=Rv)
vm.box(Vector((vx, vy, vz + 1.2)) + Rv @ Vector((2.5, 0, 0.3)), (0.5, 1.9, 0.9), tg, R=Rv)
vm.build('Transporter')

if cam_name == 'schraeg':
    tgt = Vector((-40, -10, hfn(-40, -10) + 4))
    cam = T.camera(s, tgt + Vector((-70, -200, 120)), tgt, lens=35)
    cam.data.shift_y = 0.08
elif cam_name == 'hoch':
    tgt = Vector((-100, -120, hfn(-100, -120)))
    cam = T.camera(s, tgt + Vector((-140, -560, 300)), tgt, lens=32)
    cam.data.shift_y = 0.1
elif cam_name == 'aufsicht':
    tgt = Vector((-40, 38, hfn(-40, 38)))
    cam = T.camera(s, tgt + Vector((0, -0.01, 85)), tgt, lens=35)
    cam.rotation_euler = (0, 0, 0)
elif cam_name == 'mais':
    tgt = Vector((190, -70, hfn(190, -70)))
    cam = T.camera(s, tgt + Vector((0, -0.01, 85)), tgt, lens=35)
    cam.rotation_euler = (0, 0, math.radians(0))

t = time.time()
T.render(s, f'{T.RAW}/wiese-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/wiese-{cam_name}.blend')
