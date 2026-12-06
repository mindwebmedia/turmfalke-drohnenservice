"""Szene 6: Dachlandschaft einer Kleinstadt mit Kirche, Marktplatz, Schule und Sporthalle (kein bestimmter Ort).
Kameras: schraeg (über die Dächer), hoch (Ortskern weiter), aufsicht (Wohnanlage)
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
W, H = (2400, 1600)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = 20, 120
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.08, aerosol=2.2, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.9, 0.78, 1))
T.set_haze(color=T.srgb('#BAC3D3'), dist=1800, mx=0.82, ground_color=T.srgb('#D5D9E1'), falloff=20,
           ground_amount=0.12, gdist=900, strength=0.44)


def hfn(x, y):
    r = math.hypot(x, y)
    f = Wd.smoothstep(250, 900, r)
    h = 0.05 * y + 4 * Wd.fbm(x, y, 220, 3, 3.0)
    h += f * (80 * Wd.fbm(x, y, 1000, 5, 9.5) + 18 * Wd.fbm(x, y, 280, 3, 2.5))
    return h


def wald(x, y, z):
    v = Wd.fbm(x, y, 520, 4, 13.0) * 0.6 + 0.42 + 0.25 * Wd.smoothstep(30, 90, hfn(x, y))
    return v * Wd.smoothstep(420, 560, math.hypot(x, y))


def wiese(x, y, z):
    return 1.0 - Wd.smoothstep(330, 380, math.hypot(x, y))


def frei(x, y, z):
    return Wd.smoothstep(360, 420, math.hypot(x, y))


land = Wd.mat_land('Flur', field_scale=0.008, seed=5.5)
ter = Wd.terrain('Gelände', 5000, 300, hfn, land, attrs={'wald': wald, 'wiese': wiese, 'frei': frei})
trees = Wd.make_trees(seed=13)
Wd.scatter(ter, trees, density_attr='wald', density=0.022, seed=3, scale=(0.85, 1.4), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=8, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.008, 'width': 5.0, 'density': 0.08, 'keep': 0.42, 'seed': 5.5, 'mask': 'frei'})

asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
pflaster = Wd.mat_pavers('Marktpflaster', '#A79F93', w=0.3, h=0.15)
hm = Wd.house_mats(seed=2, moss=0.06)
# Schiefer und dunkle Dächer häufiger im Kern
slate = Wd.mat_tiles('Schiefer', '#4A4D55', var=0.07, row=0.22, width=0.3, slate=True)
for i, m in enumerate(hm):
    if i % 3 == 0:
        m['roof'] = slate
        m['ridge'] = slate

sq = 34  # Marktplatz um (0, 0)
# Straßen: Hauptstraße, Kirchgasse und ein Netz aus Wohnstraßen
main = [(-360, -60), (-200, -40), (-90, -10), (0, 0), (90, 18), (200, 50), (360, 80)]
cross1 = [(-30, -260), (-20, -120), (-8, -40), (0, 0), (12, 90), (30, 200), (60, 330)]
avoid = [(0, 0, 40), (-8, 58, 30), (110, -75, 55), (-2, -38, 18)]
Wd.village(main, hfn, seed=41, mats=hm, trees=trees, road_mat=asphalt, name='Hauptstraße', spacing=(10, 11),
           setback=(0.5, 2), avoid=avoid, pv_share=0.12, garage=0.1, garden_trees=(1, 3), size=(9, 14))
Wd.village(cross1, hfn, seed=42, mats=hm, trees=trees, road_mat=asphalt, name='Kirchgasse', spacing=(10, 12),
           setback=(0.5, 2.5), avoid=avoid, pv_share=0.12, garage=0.1, garden_trees=(1, 3))
rs = random.Random(9)
for k in (-4, -3, -2, -1, 1, 2, 3, 4):
    yb = k * 62 + rs.uniform(-6, 6)
    pts = [(x, yb + 0.12 * x + 10 * math.sin(x / 90.0 + k)) for x in range(-340, 361, 40)]
    Wd.village(pts, hfn, seed=100 + k, mats=hm, trees=trees, road_mat=asphalt, name=f'Straße {k}',
               spacing=(12, 18) if abs(k) <= 2 else (16, 24), setback=(2, 5) if abs(k) <= 2 else (5, 8), avoid=avoid,
               pv_share=0.3, garage=0.3, garden_trees=(2, 5))
for xb in (-250, -130, 140, 260):
    pts = [(xb + 0.1 * y, y) for y in range(-280, 300, 40)]
    Wd.road(f'Querstraße {xb}', pts, 6.0, hfn, asphalt)

mb = Wd.MB()
z0 = hfn(0, 0)
mb.face([(-sq, -sq * 0.7, z0 + 0.1), (sq, -sq * 0.7, z0 + 0.1), (sq, sq * 0.7, z0 + 0.1), (-sq, sq * 0.7, z0 + 0.1)], pflaster)
# Kirche: Schiff und Turm mit Pyramidendach
cm = dict(hm[0])
cm['wall'] = Wd.mat_plaster('Putz Kirche', '#E7E1D3')
cm['roof'] = slate
cm['ridge'] = slate
cx, cy = -6, 58
cz = hfn(cx, cy)
Wd.house(mb, (cx, cy, cz), 30, 14, 9.5, 52, cm, rot=math.radians(8), chimney=False, windows=False)
R = Matrix.Rotation(math.radians(8), 3, 'Z')
tc = Vector((cx, cy, cz)) + R @ Vector((-18.5, 0, 0))
mb.box(tc + Vector((0, 0, 15)), (7.5, 7.5, 30), cm['wall'], R=R)
top = tc + Vector((0, 0, 30))
apex = tc + Vector((0, 0, 44))
corn = [tc + R @ Vector((x, y, 30)) for (x, y) in ((-4.2, -4.2), (4.2, -4.2), (4.2, 4.2), (-4.2, 4.2))]
for i in range(4):
    mb.face([corn[i], corn[(i + 1) % 4], apex], slate)
# Schallöffnungen
for k in range(4):
    a = k * math.pi / 2
    n = R @ Vector((math.cos(a), math.sin(a), 0))
    t = R @ Vector((-math.sin(a), math.cos(a), 0))
    c = tc + n * 3.78 + Vector((0, 0, 25))
    mb.face([c - t * 0.8 - Vector((0, 0, 1.4)), c + t * 0.8 - Vector((0, 0, 1.4)), c + t * 0.8 + Vector((0, 0, 1.4)),
             c - t * 0.8 + Vector((0, 0, 1.4))], Wd.mat_simple('Schall', '#2A2826', rough=0.8))
# Rathaus am Markt (großes Haus mit Walm angedeutet durch steiles Dach)
rm = dict(hm[1])
rm['wall'] = Wd.mat_plaster('Putz Rathaus', '#DCCFB6')
Wd.house(mb, (-2, -38, hfn(-2, -38)), 24, 13, 9.0, 48, rm, rot=math.radians(4), chimney=True, seed=5)
# Schule (lang, drei Geschosse) und Sporthalle
sm = dict(hm[2])
sm['wall'] = Wd.mat_plaster('Putz Schule', '#E4E2DD')
Wd.house(mb, (110, -55, hfn(110, -55)), 46, 13, 10.5, 30, sm, rot=math.radians(14), chimney=False, seed=8,
         pv={'rows': 3, 'cols': 30, 'side': -1})
hallm = {'wall': Wd.mat_cladding('Sporthalle', '#C3C6CB', rib=0.3), 'roof': Wd.mat_membrane('Sporthalle Dach', '#9FA2A6'),
         'trim': Wd.mat_simple('Attika', '#9EA2A8', rough=0.4, metal=0.7), 'glass': Wd.mat_glass_window(),
         'door': Wd.mat_cladding('Tor', '#7D8289', rib=0.6), 'skylight': Wd.mat_simple('Lichtkuppel', '#DCE3EA', rough=0.25),
         'unit': Wd.mat_simple('Lüftung', '#BFC2C6', rough=0.4, metal=0.5), 'pv': Wd.mat_pv(),
         'pvframe': Wd.mat_simple('PV Rahmen', '#A5A9AF', rough=0.35, metal=0.9)}
Wd.flat_hall(mb, Vector((125, -95, hfn(125, -95))), 44, 26, 8.0, hallm, rot=math.radians(14), skylights=6, units=2, seed=4)
mb.build('Ortskern')

pts = []
rnd = random.Random(7)
for k in range(10):
    a = 2 * math.pi * k / 10
    x, y = 26 * math.cos(a), 17 * math.sin(a)
    pts.append((x, y, hfn(x, y), rnd.randrange(4), rnd.uniform(0.6, 0.8), rnd.uniform(0, 6.3)))
Wd.place_instances(trees, pts)

if cam_name == 'schraeg':
    tgt = Vector((0, 30, z0 + 8))
    cam = T.camera(s, tgt + Vector((110, -210, 135)), tgt, lens=40)
    cam.data.shift_y = 0.08
elif cam_name == 'hoch':
    tgt = Vector((0, 40, z0))
    cam = T.camera(s, tgt + Vector((-260, -420, 300)), tgt, lens=35)
    cam.data.shift_y = 0.1
elif cam_name == 'aufsicht':
    tgt = Vector((-40, 0, z0))
    cam = T.camera(s, tgt + Vector((0, -0.01, 160)), tgt, lens=35)
    cam.rotation_euler = (0, 0, math.radians(8))

t = time.time()
T.render(s, f'{T.RAW}/stadt-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/stadt-{cam_name}.blend')
