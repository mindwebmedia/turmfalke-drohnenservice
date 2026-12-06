"""Szene 1: Gewerbehalle mit PV Dach in einer Hügellandschaft, Morgenlicht.
Aufruf: python3 scene_halle.py <kamera> [prozent] [samples]
Kameras: schraeg (Startseite), aufsicht (PV Dach), nah (Drohne klein vor der Halle), abend (Firmengelände im Abendlicht)
"""
import sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector, Matrix
import tflib as T
import world as Wd
import drone

cam_name = sys.argv[1] if len(sys.argv) > 1 else 'schraeg'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 64

s = T.reset()
abend = cam_name == 'abend'
W, H = (2400, 1600) if cam_name in ('schraeg', 'solar') else (1800, 1200)
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', exposure=0.0, threshold=0.03)

# ---------------------------------------------------------------- Licht und Dunst
if abend:
    # Abend: tiefe Sonne aus Westsüdwest, Wärme zurückgenommen (art-direction 1.3)
    sun_e, sun_r = 11, 250
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.1, aerosol=2.4, air=1.1, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=6.0, angle=1.2, color=(1.0, 0.8, 0.6, 1))
    T.set_haze(color=T.srgb('#CDBFB2'), dist=2400, mx=0.8, ground_amount=0.0, strength=0.42)
elif cam_name in ('aufsicht', 'solar'):
    # PV: klare Sonne am Vormittag, kurze Schatten
    sun_e, sun_r = 42, 150
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.07, aerosol=1.8, air=1.0, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=6.2, angle=0.9, color=(1.0, 0.95, 0.88, 1))
    T.set_haze(color=T.srgb('#B9C4D6'), dist=3000, mx=0.8, ground_amount=0.0, strength=0.42)
else:
    sun_e, sun_r = 19, 112
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.075, aerosol=2.0, air=1.0, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.9, 0.78, 1))
    T.set_haze(color=T.srgb('#B9C4D6'), dist=2600, mx=0.8, ground_color=T.srgb('#D2D8E2'), ground_h=0,
               falloff=30, ground_amount=0.12, gdist=1200, strength=0.42)

# ---------------------------------------------------------------- Gelände
ROT = math.radians(12)


def site_d(x, y):
    # elliptischer Abstand zum Gelände (Werksgelände ist länglich)
    p = Matrix.Rotation(-ROT, 3, 'Z') @ Vector((x, y, 0))
    return math.sqrt((p.x / 1.35) ** 2 + p.y ** 2)


def hfn(x, y):
    d = site_d(x, y)
    f = Wd.smoothstep(110, 420, d)
    h = 110 * Wd.fbm(x, y, 1000, 5, 1.3) + 28 * Wd.fbm(x, y, 300, 4, 7.1)
    # Hügel im Norden und Westen ansteigend
    h += 0.06 * max(0, y - 150) + 0.03 * max(0, -x - 300)
    return h * f


def wald(x, y, z):
    d = site_d(x, y)
    v = Wd.fbm(x, y, 520, 4, 11.0) * 0.6 + 0.45
    v += 0.25 * Wd.smoothstep(25, 80, hfn(x, y))
    return v * Wd.smoothstep(170, 300, d)


def wiese(x, y, z):
    return 1.0 - Wd.smoothstep(80, 105, site_d(x, y))


def frei(x, y, z):
    return Wd.smoothstep(105, 140, site_d(x, y))


land = Wd.mat_land('Flur', field_scale=0.0085, seed=0.3)
ter = Wd.terrain('Gelände', 5200, 300, hfn, land, attrs={'wald': wald, 'wiese': wiese, 'frei': frei})
# feineres Gelände nahe am Werk
trees = Wd.make_trees(seed=2)
Wd.scatter(ter, trees, density_attr='wald', density=0.02, seed=4, scale=(0.85, 1.4), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, density=0.0, seed=8, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.0085, 'width': 5.0, 'density': 0.085, 'keep': 0.38, 'seed': 0.3, 'mask': 'frei'})

# ---------------------------------------------------------------- Werk
mats = {
    'wall': Wd.mat_cladding('Halle Wand', '#C7CACF', rib=0.28),
    'roof': Wd.mat_membrane('Halle Dach', '#A9ABAE'),
    'trim': Wd.mat_simple('Attika', '#9EA2A8', rough=0.4, metal=0.7),
    'glass': Wd.mat_glass_window(),
    'door': Wd.mat_cladding('Tor', '#7D8289', rib=0.6, rough=0.5),
    'pv': Wd.mat_pv(),
    'pvframe': Wd.mat_simple('PV Rahmen', '#A5A9AF', rough=0.35, metal=0.9),
    'skylight': Wd.mat_simple('Lichtkuppel', '#DCE3EA', rough=0.25, spec=0.6),
    'unit': Wd.mat_simple('Lüftung', '#BFC2C6', rough=0.4, metal=0.5),
}
mats2 = dict(mats)
mats2['wall'] = Wd.mat_cladding('Halle 2 Wand', '#5B6068', rib=0.28)
mats2['roof'] = Wd.mat_membrane('Halle 2 Dach', '#8F9296')
office = dict(mats)
office['wall'] = Wd.mat_plaster('Büro Putz', '#E9E6DF')
office['roof'] = Wd.mat_ground('Kiesdach', '#9C978E', var=0.1, scale=0.5, fine=30)

mb = Wd.MB()
R = Matrix.Rotation(ROT, 3, 'Z')
P = lambda x, y, z=0: Vector((x, y, z)) if True else None
def L(x, y, z=0):
    return R @ Vector((x, y, z))

Wd.flat_hall(mb, L(0, 0), 78, 40, 10.5, mats, rot=ROT, pv={'nx': 66, 'ny': 13, 'tilt': 12, 'row_gap': 1.05, 'blocks': 2,
             'block_gap': 3.0, 'oy': 0.4}, skylights=0, seed=1)
Wd.flat_hall(mb, L(-12, 52), 52, 26, 8.5, mats2, rot=ROT, units=3, skylights=4, seed=3)
Wd.flat_hall(mb, L(55, -6), 22, 15, 7.2, office, rot=ROT, units=1, seed=5)
# Fensterbänder Büro
for fl in (1.0, 4.4):
    a = L(44.2, -13.55, fl); b = L(65.8, -13.55, fl); c = L(65.8, -13.55, fl + 1.6); d = L(44.2, -13.55, fl + 1.6)
    mb.face([a, b, c, d], mats['glass'])
# Dachdetails der PV Halle: Kabeltrasse in der Gasse, Wechselrichter an der Attika, Fangleitungen
trayM = Wd.mat_simple('Kabeltrasse', '#8C9096', rough=0.4, metal=0.8)
invM = Wd.mat_simple('Wechselrichter', '#C9CCD0', rough=0.4, metal=0.3)
for yy in range(-18, 19, 3):
    mb.box(L(0, yy, 10.5 + 0.12), (0.2, 0.5, 0.24), Wd.mat_concrete('Klotz', '#9E9C97'), R=R)
mb.box(L(0, 0, 10.5 + 0.27), (0.42, 37.0, 0.06), trayM, R=R)
for k in range(5):
    mb.box(L(-5.0 + k * 2.5, 18.9, 10.5 + 0.45), (0.7, 0.32, 0.9), invM, R=R)
blitz = Wd.mat_simple('Blitzschutz', '#B5B8BC', rough=0.35, metal=0.9)
for yy in (-19.4, 19.4):
    Wd.strut(mb, L(-38.6, yy, 10.5 + 0.15), L(38.6, yy, 10.5 + 0.15), 0.02, blitz)
for xx in (-38.6, 38.6):
    Wd.strut(mb, L(xx, -19.4, 10.5 + 0.15), L(xx, 19.4, 10.5 + 0.15), 0.02, blitz)
hall = mb.build('Werk')

# Hof, Parkplatz, Zufahrt
asphalt = Wd.mat_ground('Asphalt', '#5F6064', var=0.08, scale=0.08, rough=0.85, bump=0.1, fine=3)
pflaster = Wd.mat_pavers('Pflaster', '#9B958C')
mb2 = Wd.MB()
yard = [L(-50, -42, 0.05), L(80, -42, 0.05), L(80, 30, 0.05), L(28, 30, 0.05), L(28, 70, 0.05), L(-50, 70, 0.05)]
mb2.face(yard, asphalt)
gruen = Wd.mat_ground('Rasen', '#6A7F45', var=0.1, scale=0.3, fine=6)
kante = Wd.mat_simple('Bordstein', '#B8B5AE', rough=0.8)
for (cx, cy, sx, sy) in ((60, 16, 34, 6), (-30, -38, 30, 4)):
    mb2.box(L(cx, cy, 0.12), (sx, sy, 0.14), gruen, R=R, sides=kante)
pk = [L(42, -48, 0.07), L(78, -48, 0.07), L(78, -22, 0.07), L(42, -22, 0.07)]
mb2.face(pk, pflaster)
line = Wd.mat_simple('Markierung', '#E6E6E0', rough=0.7)
for i in range(13):
    x = 43 + i * 2.7
    mb2.box(L(x, -41.5, 0.08), (0.12, 5.0, 0.02), line, R=R)
    mb2.box(L(x, -28.5, 0.08), (0.12, 5.0, 0.02), line, R=R)
yardob = mb2.build('Hof')

# Autos und Auflieger
cars = Wd.MB()
carmats = [Wd.mat_simple(f'Lack {i}', c, rough=0.25, spec=0.6, coat=0.6) for i, c in
           enumerate(['#E8E8E6', '#2B2E33', '#8A8F96', '#C9CBCE', '#33415A', '#EDEDED', '#6E2B2B'])]
cglass = Wd.mat_simple('Autoglas', '#15191F', rough=0.08, spec=0.7)
rnd = random.Random(5)
for i in range(13):
    if rnd.random() < 0.3:
        continue
    for row, yy in ((0, -41.5), (1, -28.5)):
        if rnd.random() < 0.45:
            continue
        Wd.car(cars, L(43 + i * 2.7 + 1.35, yy, 0.05), ROT + math.pi / 2, carmats[rnd.randrange(len(carmats))], cglass, None)
tm = {'trailer': Wd.mat_simple('Auflieger', '#BFC2C6', rough=0.55, noise_scale=0.5, noise_amt=0.06), 'cab': Wd.mat_simple('Zugmaschine', '#3A4B63', rough=0.3, coat=0.5)}
for k, x in enumerate((-22, -8, 6)):
    Wd.truck_trailer(cars, L(x, -31 - (k % 2) * 1.5, 0.05), ROT + math.pi / 2, tm)
cars.build('Fahrzeuge')

# Zufahrt und Landstraße
def road_h(x, y):
    return hfn(x, y)
Wd.road('Zufahrt', [tuple(L(80, 20)[:2]), tuple(L(130, 30)[:2]), (230, 130), (330, 240)], 7.0, road_h, asphalt)
Wd.road('Landstraße', [(-900, -300), (-400, -180), (0, -150), (330, 240) if False else (200, -120), (600, 40), (1100, 260), (1800, 420)],
        7.5, road_h, asphalt)
Wd.road('Feldweg', [(-160, 120), (-400, 420), (-520, 900)], 3.2, road_h, Wd.mat_ground('Schotterweg', '#A59B88', var=0.1, scale=0.2))

# Dorf im Hintergrund am Hang und ein Weiler im Osten
Wd.village([(-620, 520), (-480, 610), (-330, 660), (-180, 720), (-40, 830)], hfn, seed=3, trees=trees,
           road_mat=asphalt, name='Dorf')
Wd.village([(-560, 380), (-700, 300), (-860, 260)], hfn, seed=11, trees=trees, road_mat=asphalt, name='Dorf West')
Wd.village([(620, 420), (720, 520), (790, 640)], hfn, seed=5, trees=trees, road_mat=asphalt, name='Weiler')

# Bäume am Werk: Reihen entlang der Grenze
pts = []
rnd = random.Random(9)
for i in range(16):
    p = L(-66 + i * 9.5, 80)
    pts.append((p.x, p.y, 0, rnd.randrange(4), rnd.uniform(0.75, 1.05), rnd.uniform(0, 6.28)))
for i in range(10):
    p = L(-70, -40 + i * 12)
    pts.append((p.x, p.y, 0, rnd.randrange(4), rnd.uniform(0.75, 1.05), rnd.uniform(0, 6.28)))
for i in range(6):
    p = L(88 + rnd.uniform(-2, 2), -50 + i * 11)
    pts.append((p.x, p.y, 0, rnd.randrange(4), rnd.uniform(0.6, 0.9), rnd.uniform(0, 6.28)))

# Baumreihe an der Süd und Ostgrenze des Geländes, Hecke am Parkplatz
for i in range(14):
    p = L(-60 + i * 10.5 + rnd.uniform(-1.5, 1.5), -62 + rnd.uniform(-1.5, 1.5))
    pts.append((p.x, p.y, 0, rnd.randrange(4), rnd.uniform(0.7, 1.0), rnd.uniform(0, 6.28)))
for i in range(9):
    p = L(100 + rnd.uniform(-1.5, 1.5), -50 + i * 11 + rnd.uniform(-1.5, 1.5))
    pts.append((p.x, p.y, 0, rnd.randrange(4), rnd.uniform(0.7, 1.0), rnd.uniform(0, 6.28)))
for i in range(30):
    p = L(41 + i * 1.25, -50.5)
    pts.append((p.x, p.y, 0, 4 + (i % 2), rnd.uniform(0.8, 1.1), rnd.uniform(0, 6.28)))

Wd.place_instances(trees, pts)

# ---------------------------------------------------------------- Kamera
if cam_name == 'schraeg':
    tgt = L(6, 8, 4)
    cam = T.camera(s, tgt + Vector((150, -185, 112)), tgt, lens=38)
    cam.data.shift_y = 0.1
elif cam_name == 'aufsicht':
    # fast senkrecht, Hallenkanten parallel zum Bildrand
    tgt = L(-1, -2, 10)
    tilt = math.radians(5)
    hgt = 108
    cam = T.camera(s, tgt + R @ Vector((0, -math.sin(tilt) * hgt, math.cos(tilt) * hgt)), tgt, lens=35)
    cam.rotation_euler = (tilt, 0, ROT)
elif cam_name == 'nah':
    # Steiler Blick auf Tore und Dach, kein Himmel. Drohne klein rechts, vor Hof und Fassade
    tgt = L(-4, -14, 3)
    cam = T.camera(s, L(26, -112, 46), tgt, lens=42)
    fwd = (tgt - cam.location).normalized()
    right = fwd.cross(Vector((0, 0, 1))).normalized()
    up = right.cross(fwd).normalized()
    d = drone.build(rotor='disc')
    d.location = cam.location + fwd * 15.5 + right * 3.6 - up * 0.2
    d.rotation_euler = (math.radians(-8), math.radians(4), ROT + math.radians(205))
elif cam_name == 'solar':
    # Steilblick über die Modulreihen, Dachkante und Hof im Bild
    tgt = L(6, 2, 10.5)
    cam = T.camera(s, tgt + R @ Vector((34, -46, 62)), tgt, lens=40)
elif cam_name == 'abend':
    tgt = L(12, -6, 3)
    cam = T.camera(s, tgt + Vector((-112, -150, 128)), tgt, lens=44)

t = time.time()
T.render(s, f'{T.RAW}/halle-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/halle-{cam_name}.blend')
