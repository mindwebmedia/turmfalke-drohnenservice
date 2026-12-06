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
W, H = (2400, 1600) if cam_name != 'dach' else (1800, 1200)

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
    'roof': Wd.mat_membrane('Halle Dach', '#A3A6A9'),
    'trim': Wd.mat_simple('Attika', '#9EA2A8', rough=0.4, metal=0.7),
    'glass': glass,
    'door': Wd.mat_cladding('Tor', '#7D8289', rib=0.6, rough=0.5),
    'pv': Wd.mat_pv(),
    'pvframe': Wd.mat_simple('PV Rahmen', '#A5A9AF', rough=0.35, metal=0.9),
    'skylight': Wd.mat_simple('Lichtkuppel', '#DCE3EA', rough=0.25, spec=0.6),
    'unit': Wd.mat_simple('Lüftung', '#C5C8CC', rough=0.35, metal=0.5),
}
pipe = Wd.mat_simple('Rohr', '#B4B7BB', rough=0.3, metal=0.9)
pipe2 = Wd.mat_simple('Rohr gelb', '#C2A24A', rough=0.4, metal=0.3)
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
# Lichtkuppeln in zwei Reihen
for row in (-12, 12):
    for k in range(7):
        x = NX - NL / 2 + 8 + k * 9
        mb.box(L(x, NY + row, NH + 0.3), (2.2, 1.6, 0.6), mats['trim'], R=R, top=mats['skylight'])
# Lüftungsgeräte
for (x, y, l, w) in ((NX - 18, NY - 2, 7, 3), (NX + 4, NY + 2, 9, 3.4), (NX + 22, NY - 4, 6, 3)):
    mb.box(L(x, y, NH + 1.1), (l, w, 2.2), mats['unit'], R=R)
    for k in range(int(l // 2.4)):
        mb.cyl(tuple(L(x - l / 2 + 1.3 + k * 2.4, y, NH + 2.2)), 0.85, 0.08, mats['trim'], segs=20)
# Rohrleitungen auf Stützen über die ganze Länge
for (y, r, m) in ((NY + 6.5, 0.35, pipe), (NY + 7.4, 0.22, pipe2), (NY + 8.1, 0.22, pipe)):
    a = L(NX - NL / 2 + 2, y, NH + 1.1); b = L(NX + NL / 2 - 2, y, NH + 1.1)
    Wd.strut(mb, a, b, r * 2, m)
for k in range(12):
    x = NX - NL / 2 + 3 + k * 6
    mb.box(L(x, NY + 7.3, NH + 0.45), (0.2, 2.6, 0.9), tray, R=R)
# Kabeltrasse
Wd.strut(mb, L(NX - NL / 2 + 2, NY - 9, NH + 0.5), L(NX + NL / 2 - 2, NY - 9, NH + 0.5), 0.12, tray)
mb.box(L(NX, NY - 9, NH + 0.55), (NL - 4, 0.6, 0.08), tray, R=R)
# Wartungssteg mit Geländer
mb.box(L(NX - 6, NY - 16, NH + 0.35), (40, 1.2, 0.08), grate, R=R)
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
    tgt = L(NX - 2, NY - 2, NH)
    cam = T.camera(s, tgt + Vector((22, -46, 40)), tgt, lens=40)
elif cam_name == 'hoch':
    tgt = Vector((0, 30, 0))
    cam = T.camera(s, tgt + Vector((-220, -420, 320)), tgt, lens=35)
    cam.data.shift_y = 0.1

t = time.time()
T.render(s, f'{T.RAW}/industrie-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/industrie-{cam_name}.blend')
