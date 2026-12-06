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
if cam_name == 'hoch':
    sun_e, sun_r = 16, 100
elif cam_name in ('aufsicht', 'mais'):
    sun_e, sun_r = 17, 104
elif cam_name == 'kitz':
    sun_e, sun_r = 11, 92
elif cam_name == 'strasse':
    sun_e, sun_r = 15, 100
else:
    sun_e, sun_r = 13, 96
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.11, aerosol=3.0, air=1.1, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.2, color=(1.0, 0.86, 0.7, 1))
if cam_name in ('hoch', 'strasse'):
    T.set_haze(color=T.srgb('#C3C7D3'), dist=3200, mx=0.8, ground_color=T.srgb('#E3E1E3'), ground_h=0,
               falloff=16, ground_amount=0.2, gdist=1400, strength=0.44)
else:
    T.set_haze(color=T.srgb('#C8C9D3'), dist=1800, mx=0.82, ground_color=T.srgb('#E6E2E2'), ground_h=0,
               falloff=3.0, ground_amount=0.3, gdist=380, strength=0.44)


def edge_y(x):
    return 45 + 18 * Wd.fbm(x, 0, 120, 3, 4.0)


def hfn(x, y):
    r = math.hypot(x, y)
    f = Wd.smoothstep(150, 900, r)
    h = 0.04 * y + 6 * Wd.fbm(x, y, 260, 3, 2.0)
    h += f * (90 * Wd.fbm(x, y, 1100, 5, 6.5) + 20 * Wd.fbm(x, y, 300, 3, 1.5))
    return h


VILLAGE_N = [(-470, 400), (-360, 440), (-250, 470), (-140, 500), (-40, 540)]
VILLAGE_N2 = [(-250, 470), (-230, 580), (-200, 680)]
VERB = [(-40, 540), (90, 470), (210, 330), (290, 160), (320, 0), (300, -260)]


def dpoly(x, y, pts):
    best = 1e9
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        dx, dy = bx - ax, by - ay
        t = max(0.0, min(1.0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        best = min(best, math.hypot(x - ax - t * dx, y - ay - t * dy))
    return best


def clearing(x, y):
    if y < 250 and x < 200:
        return 1.0
    d = min(dpoly(x, y, VILLAGE_N), dpoly(x, y, VILLAGE_N2))
    f = Wd.smoothstep(45, 85, d)
    f *= Wd.smoothstep(6, 14, dpoly(x, y, VERB))
    return f


def wald(x, y, z):
    near = Wd.smoothstep(-6, 6, y - edge_y(x))  # Wald nördlich der Kante
    far = (Wd.fbm(x, y, 600, 4, 3.0) * 0.7 + 0.3 + 0.2 * Wd.smoothstep(40, 110, hfn(x, y)))
    r = math.hypot(x, y)
    w = near if r < 260 else max(near * (1 - Wd.smoothstep(260, 420, r)), far * Wd.smoothstep(260, 420, r))
    # Wiese und Mais frei halten
    if r < 260 and y < edge_y(x) + 2.5:
        w = 0.0
    return w * clearing(x, y)


def frei(x, y, z):
    return Wd.smoothstep(240, 300, math.hypot(x, y)) * clearing(x, y)


if cam_name in ('hoch', 'strasse'):
    land = Wd.mat_land('Flur', field_scale=0.0085, seed=4.1, lawn_mask=False, stripe_amp=(0.84, 1.08), tram=0.3, stretch=2.4,
                       palette=['#6E8247', '#7D8F52', '#617544', '#A09A64', '#9C9270', '#8C7B5A', '#72854C', '#AFA57E',
                                '#687E48', '#857560', '#5E7240', '#94905E'])
else:
    land = Wd.mat_land('Flur', field_scale=0.0075, seed=4.1, lawn_mask=False)
ter = Wd.terrain('Gelände', 5000, 320, hfn, land, attrs={'wald': wald, 'frei': frei})
trees = Wd.make_trees(seed=11)
Wd.scatter(ter, trees, density_attr='wald', density=0.028, seed=3, scale=(0.9, 1.5), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=8, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.0085 if cam_name in ('hoch', 'strasse') else 0.0075, 'width': 5.0,
                 'stretch': 2.4 if cam_name in ('hoch', 'strasse') else 1.0,
                 'density': 0.1 if cam_name in ('hoch', 'strasse') else 0.08,
                 'keep': 0.6 if cam_name in ('hoch', 'strasse') else 0.42,
                 'seed': 4.1, 'mask': 'frei'})


# ---------------------------------------------------------------- Hohe Wiese als eigenes Netz über dem Gelände
def mat_meadow(name='Hohe Wiese', track=False):
    """Hohe Wiese im Morgentau: Grüntöne in Flecken, Horste mit Relief für das tiefe Licht, Samenstände, Ampfer."""
    m, nt, p = Wd._new(name)
    co = Wd._objco(nt)
    n1 = Wd._noise(nt, co, 0.03, 4, 0.6, (-700, 300))
    n2 = Wd._noise(nt, co, 0.35, 5, 0.65, (-700, 0))
    # Horste: Voronoi mit Rauschen, etwa 0,8 m
    vor = node(nt, 'ShaderNodeTexVoronoi', (-700, -300), feature='F1')
    vor.inputs['Scale'].default_value = 1.6
    vor.inputs['Randomness'].default_value = 1.0
    dist_n = Wd._noise(nt, co, 0.9, 3, 0.6, (-1100, -300))
    dv = node(nt, 'ShaderNodeVectorMath', (-900, -350), operation='MULTIPLY_ADD')
    nt.links.new(dist_n.outputs['Color'], dv.inputs[0])
    dv.inputs[1].default_value = (0.9, 0.9, 0.9)
    nt.links.new(co, dv.inputs[2])
    nt.links.new(dv.outputs[0], vor.inputs['Vector'])
    mp = node(nt, 'ShaderNodeMapping', (-900, -600))
    mp.inputs['Scale'].default_value = (16, 5, 16)
    nt.links.new(co, mp.inputs[0])
    n3 = Wd._noise(nt, mp.outputs[0], 1.0, 6, 0.7, (-500, -600))
    c1 = Wd._ramp(nt, n1.outputs['Fac'], [(0.3, '#566C2E'), (0.5, '#6B823A'), (0.72, '#85914A')], (-400, 300))
    v2 = Wd._ramp(nt, n2.outputs['Fac'], [(0.25, (0.74, 0.76, 0.72, 1)), (0.5, (1.0, 1.0, 1.0, 1)), (0.75, (1.14, 1.12, 1.05, 1))], (-400, 0))
    v3 = Wd._ramp(nt, out(vor, 'Distance'), [(0.0, (1.08, 1.08, 1.06, 1)), (0.55, (0.97, 0.97, 0.97, 1)), (0.85, (0.84, 0.85, 0.82, 1))], (-400, -300))
    c = Wd._mixc(nt, 1.0, c1.outputs[0], v2.outputs[0], (-100, 200), 'MULTIPLY')
    c = Wd._mixc(nt, 1.0, c, v3.outputs[0], (50, 100), 'MULTIPLY')
    # Samenstände: rötlich graue Schleier in Flecken
    n5 = Wd._noise(nt, co, 0.05, 4, 0.55, (-700, -900))
    sd = Wd._ramp(nt, n5.outputs['Fac'], [(0.45, (0, 0, 0, 1)), (0.75, (0.28, 0.28, 0.28, 1))], (-400, -900))
    c = Wd._mixc(nt, sd.outputs[0], c, '#9C8E76', (150, 0))
    # Ampfer: vereinzelte rostrote Tupfen
    n6 = Wd._noise(nt, co, 2.2, 2, 0.5, (-700, -1150))
    am = Wd._ramp(nt, n6.outputs['Fac'], [(0.74, (0, 0, 0, 1)), (0.8, (0.6, 0.6, 0.6, 1))], (-400, -1150))
    c = Wd._mixc(nt, am.outputs[0], c, '#7A4E3C', (250, -100))
    # helle Blüten als feine Punkte
    n4 = Wd._noise(nt, co, 9.0, 2, 0.5, (-700, -1400))
    fl = Wd._ramp(nt, n4.outputs['Fac'], [(0.74, (0, 0, 0, 1)), (0.8, (0.35, 0.35, 0.35, 1))], (-400, -1400))
    c = Wd._mixc(nt, fl.outputs[0], c, '#E3DFC8', (350, -200))
    if track:
        c = Wd._mixc(nt, 1.0, c, (0.62, 0.66, 0.6, 1), (450, -200), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.85
    p.inputs['Sheen Weight'].default_value = 0.0 if track else 0.75
    p.inputs['Sheen Roughness'].default_value = 0.35
    p.inputs['Specular IOR Level'].default_value = 0.3
    h = Wd._math(nt, 'MULTIPLY', out(vor, 'Distance'), -0.3, (-200, -400))
    h = Wd._math(nt, 'ADD', h, n3.outputs['Fac'], (-50, -450))
    n7 = Wd._noise(nt, co, 6.0, 4, 0.7, (-500, -800))
    h = Wd._math(nt, 'ADD', h, n7.outputs['Fac'], (50, -500))
    n8 = Wd._noise(nt, co, 0.7, 3, 0.55, (-500, -1000))
    h8 = Wd._math(nt, 'MULTIPLY', n8.outputs['Fac'], 1.6, (0, -1000))
    h = Wd._math(nt, 'ADD', h, h8, (100, -600))
    nt.links.new(Wd._bump(nt, h, 0.45 if track else 0.65, 0.2), p.inputs['Normal'])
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
        mps = node(nt, 'ShaderNodeMapping', (-700, 1100))
        mps.inputs['Scale'].default_value = (1.2, 9.0, 1.0)
        mps.inputs['Rotation'].default_value = (0, 0, 0.5)
        nt.links.new(co, mps.inputs[0])
        nst = Wd._noise(nt, mps.outputs[0], 1.0, 6, 0.65, (-500, 1100))
        dmf = Wd._math(nt, 'ADD', n1.outputs['Fac'], nst.outputs['Fac'], (-350, 1000))
        dmf = Wd._math(nt, 'MULTIPLY', dmf, 0.5, (-300, 950))
        dm = Wd._ramp(nt, dmf, [(0.3, '#6F6C45'), (0.5, '#958D5C'), (0.7, '#B0A574')], (-250, 900))
        c = Wd._mixc(nt, out(at, 'Factor'), c, dm.outputs[0], (100, 400))
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.85
    p.inputs['Sheen Weight'].default_value = 0.4
    h = Wd._math(nt, 'ADD', rows.outputs[0], n1.outputs['Fac'], (0, -300))
    nt.links.new(Wd._bump(nt, h, 0.9, 0.4), p.inputs['Normal'])
    return Wd.finish(m)


PATH_Y = -70.0       # Feldweg an der Südseite der Wiese
HX = -15.0           # Hochsitz am Waldrand
MZ = (-175, -66, -55, 28)  # Maisfeld x0, y0, x1, y1 (westlich, Schatten fällt aus dem Bild)
DMG = (-112, -14)     # Mitte der Schadfläche


def meadow_h(x, y):
    return hfn(x, y) + 0.4   # über dem groben Gelände, damit es nirgends durchsticht


WIDE = cam_name in ('hoch', 'strasse')
mw = Wd.terrain('Wiese', (410, 200), (410, 200), meadow_h, mat_meadow(), center=(-5, -15))
# Wiese nur zwischen Feldweg und Waldrand
import bmesh
bm = bmesh.new()
bm.from_mesh(mw.data)
rm = [f for f in bm.faces if f.calc_center_median().y > edge_y(f.calc_center_median().x) + 8
      or f.calc_center_median().y < PATH_Y + 1.8]
bmesh.ops.delete(bm, geom=rm, context='FACES')
bm.to_mesh(mw.data)
bm.free()


def schaden(x, y, z):
    if cam_name == 'hoch':
        return 0.0
    d = math.hypot((x - DMG[0]) / 1.4, y - DMG[1])
    n = Wd.fbm(x, y, 12, 3, 2.0) * 6
    return 1.0 - Wd.smoothstep(13, 17, d + n)


mz = Wd.terrain('Mais', (MZ[2] - MZ[0], MZ[3] - MZ[1]), (280, 188),
                lambda x, y: hfn(x, y) + 2.2 * (1 - schaden(x, y, 0) * 0.88) + 0.15 * Wd.fbm(x, y, 3, 2, 5.0),
                mat_maize(damage=True), attrs={'schaden': schaden}, center=((MZ[0] + MZ[2]) / 2, (MZ[1] + MZ[3]) / 2))
# Seitenränder des Maisfelds (Wand)
mb = Wd.MB()
side = Wd.mat_simple('Maisrand', '#43592C', rough=0.85, noise_scale=2, noise_amt=0.15)
for (ax, ay, bx, by) in (() if WIDE else ((MZ[0], MZ[1], MZ[2], MZ[1]), (MZ[0], MZ[1], MZ[0], MZ[3]), (MZ[0], MZ[3], MZ[2], MZ[3]),
                         (MZ[2], MZ[1], MZ[2], MZ[3]))):
    n = 50
    for k in range(n):
        x0 = ax + (bx - ax) * k / n; y0 = ay + (by - ay) * k / n
        x1 = ax + (bx - ax) * (k + 1) / n; y1 = ay + (by - ay) * (k + 1) / n
        mb.face([(x0, y0, hfn(x0, y0)), (x1, y1, hfn(x1, y1)), (x1, y1, hfn(x1, y1) + 2.2), (x0, y0, hfn(x0, y0) + 2.2)], side)

# Feldweg (Schotter mit Grasnarbe in der Mitte)
weg = Wd.mat_ground('Feldweg', '#9E9583', var=0.12, scale=0.25, fine=5, bump=0.4)
Wd.road('Feldweg', [(-420, PATH_Y + 3), (-200, PATH_Y), (0, PATH_Y - 1), (240, PATH_Y + 1), (420, PATH_Y - 4)], 3.4,
        lambda x, y: hfn(x, y) + 0.12, weg, step=2.0, z_off=0.0)
Wd.road('Grasnarbe', [(-420, PATH_Y + 3), (-200, PATH_Y), (0, PATH_Y - 1), (240, PATH_Y + 1), (420, PATH_Y - 4)], 0.7,
        lambda x, y: hfn(x, y) + 0.15, Wd.mat_ground('Grasnarbe', '#6A7744', var=0.15, scale=0.8, fine=6), step=2.0, z_off=0.0)

# Waldsaum: Büsche und junge Bäume vor der Kante, damit keine Stämme frei stehen
rs = random.Random(21)
saum = []
for k in range(400):
    x = -330 + k * 1.45 + rs.uniform(-0.6, 0.6)
    y = edge_y(x) + rs.uniform(-3.5, 2.0)
    if abs(x - HX) < 8.0:
        continue
    saum.append((x, y, hfn(x, y), rs.choice([4, 5, 4]), rs.uniform(1.1, 1.9), rs.uniform(0, 6.3)))
Wd.place_instances(trees, saum)

# Fahrspuren in der Wiese: vom Feldweg in einem Bogen zum Hochsitz am Waldrand
track = mat_meadow('Fahrspur', track=True)
ctrl = [(30, PATH_Y + 1.5), (27, -40), (19, -12), (9, 8)]
xs = 9
while xs > HX + 5:
    xs -= 5
    ctrl.append((xs, edge_y(xs) - 13.0 + 1.2 * math.sin(xs / 9.0)))
# glätten (Catmull Rom)
def cr(pts, n=6):
    out_ = []
    P_ = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = [Vector((*q, 0)) for q in P_[i - 1:i + 3]]
        for k in range(n):
            t = k / n
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            out_.append((q.x, q.y))
    out_.append(pts[-1])
    return out_
cl = cr(ctrl)
for off in (-0.95, 0.95):
    pts = []
    for i, (x, y) in enumerate(cl):
        a = cl[max(i - 1, 0)]; b = cl[min(i + 1, len(cl) - 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], 0)).normalized()
        pts.append((x - d.y * off, y + d.x * off))
    Wd.road('Spur', pts, 0.55, lambda x, y: meadow_h(x, y) + 0.015, track, step=1.5, z_off=0.0)

# Hochsitz am Waldrand (offene Kanzel mit Dach)
wood = Wd.mat_simple('Holz', '#6E5A45', rough=0.85, noise_scale=3, noise_amt=0.12)
wood2 = Wd.mat_simple('Holz hell', '#8B7458', rough=0.85, noise_scale=3, noise_amt=0.12)
roofm = Wd.mat_simple('Hochsitzdach', '#5A5750', rough=0.75)
hx = HX
hy = edge_y(hx) - 10.0
hz = hfn(hx, hy)
for dx in (-1.0, 1.0):
    for dy in (-1.0, 1.0):
        Wd.strut(mb, (hx + dx * 1.5, hy + dy * 1.5, hz), (hx + dx * 0.85, hy + dy * 0.85, hz + 4.2), 0.16, wood)
for zz in (1.4, 2.8):
    f = zz / 4.2
    q = 1.5 - 0.65 * f
    for (ax, ay, bx, by) in ((-q, -q, q, -q), (q, -q, q, q), (q, q, -q, q), (-q, q, -q, -q)):
        Wd.strut(mb, (hx + ax, hy + ay, hz + zz), (hx + bx, hy + by, hz + zz), 0.08, wood2)
mb.box((hx, hy, hz + 4.25), (2.1, 2.1, 0.12), wood2)
mb.box((hx, hy, hz + 4.85), (2.0, 2.0, 1.1), wood)
mb.box((hx, hy - 1.02, hz + 5.15), (1.6, 0.04, 0.5), (Wd.mat_simple('Öffnung', '#1C1A18', rough=0.9)))
mb.box((hx, hy - 0.1, hz + 6.05), (2.5, 2.6, 0.1), roofm, R=Matrix.Rotation(math.radians(14), 3, 'X'))
# Leiter
for sx in (-0.3, 0.3):
    Wd.strut(mb, (hx + sx, hy - 3.6, hz), (hx + sx, hy - 1.1, hz + 4.2), 0.08, wood2)
for k in range(9):
    f = (k + 0.5) / 9
    Wd.strut(mb, (hx - 0.3, hy - 3.6 + 2.5 * f, hz + 4.2 * f), (hx + 0.3, hy - 3.6 + 2.5 * f, hz + 4.2 * f), 0.05, wood2)

# Traktor mit Mähwerk auf dem Feldweg (neutrale Farben, keine Marke, kein Kennzeichen)
tx, ty = -20, PATH_Y + 0.2
tz = hfn(tx, ty) + 0.12
tb = Wd.mat_simple('Traktor', '#56606C', rough=0.35, coat=0.5)
tb2 = Wd.mat_simple('Traktor Rahmen', '#2C2F33', rough=0.6)
tk = Wd.mat_simple('Reifen', '#1E1E20', rough=0.85)
rim = Wd.mat_simple('Felge', '#9A9EA4', rough=0.4, metal=0.6)
tg = Wd.mat_simple('Kabinenglas', '#2A3038', rough=0.05, spec=0.8)
mm = Wd.mat_simple('Mähwerk', '#8C9096', rough=0.5)
ang = math.radians(178)
R = Matrix.Rotation(ang, 3, 'Z')
P = lambda x, y, z: Vector((tx, ty, tz)) + R @ Vector((x, y, z))


def tpart(name, size, loc, mat, bev):
    ob = T.box(name, size, loc=P(*loc), mat=mat, rot=(0, 0, ang))
    T.bevel(ob, bev, segments=3, angle=50)
    return ob


tpart('Haube', (2.2, 0.9, 0.85), (1.05, 0, 1.3), tb, 0.12)
tpart('Rahmen', (3.6, 0.75, 0.45), (-0.1, 0, 0.75), tb2, 0.05)
tpart('Kabine', (1.45, 1.4, 1.5), (-0.95, 0, 2.05), tg, 0.06)
tpart('Kabinendach', (1.7, 1.6, 0.1), (-0.95, 0, 2.85), tb, 0.04)
for sx in (-1, 1):
    for xx in (-1.65, -0.25):
        tpart('Holm', (0.08, 0.08, 1.5), (xx, sx * 0.69, 2.05), tb2, 0.01)
    tpart('Kotflügel', (1.5, 0.6, 0.12), (-1.15, sx * 0.98, 1.72), tb, 0.04)
mbt = Wd.MB()
for (x, y, r, w) in ((-1.15, 0.98, 0.85, 0.58), (-1.15, -0.98, 0.85, 0.58), (1.45, 0.85, 0.56, 0.42), (1.45, -0.85, 0.56, 0.42)):
    c = P(x, y, r)
    Wd.strut(mbt, c - R @ Vector((0, w / 2, 0)), c + R @ Vector((0, w / 2, 0)), r * 2.0, tk)
    Wd.strut(mbt, c + R @ Vector((0, (w / 2 + 0.005) * (1 if y > 0 else -1), 0)) * 0.98,
             c + R @ Vector((0, (w / 2 + 0.02) * (1 if y > 0 else -1), 0)), r * 1.1, rim)
Wd.strut(mbt, P(1.6, 0.3, 1.7), P(1.6, 0.3, 2.9), 0.09, tb2)   # Auspuff
mbt.build('Traktor Räder')
# Heckmähwerk in Transportstellung hochgeklappt, Frontmähwerk flach
tpart('Mähwerk Heck', (0.5, 0.35, 2.6), (-2.25, 0.2, 1.7), mm, 0.06)
tpart('Mähwerk Front', (0.8, 2.9, 0.45), (2.55, 0, 0.45), mm, 0.06)
tpart('Mähwerk Haube', (0.7, 2.8, 0.08), (2.55, 0, 0.72), Wd.mat_simple('Mähwerk Haube', '#6E7378', rough=0.5), 0.03)
mb.build('Objekte')

# Dorf in der Ferne und Landstraße mit Transporter
asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
Wd.village([(420, -420), (560, -360), (700, -330), (840, -350)], hfn, seed=31, trees=trees, road_mat=asphalt,
           name='Dorf', spacing=(20, 28))
Wd.village([(-700, -520), (-560, -600), (-420, -700)], hfn, seed=33, trees=trees, road_mat=asphalt, name='Weiler',
           spacing=(22, 30))
road_pts = [(-1400, -300), (-800, -260), (-420, -220), (-240, -190), (0, -200), (300, -260), (560, -360), (900, -420),
            (1500, -520)]
Wd.road('Landstraße', road_pts, 6.5, hfn, asphalt, z_off=0.45 if cam_name == 'strasse' else 0.08, step=3.0)
if cam_name == 'strasse':
    # Straßenbäume und Büsche in lockerer Reihe
    rsb = random.Random(14)
    alle = []
    for (ax, ay), (bx, by) in zip(road_pts, road_pts[1:]):
        L_ = math.hypot(bx - ax, by - ay)
        n_ = int(L_ / 22)
        for k in range(n_):
            if rsb.random() < 0.45:
                continue
            f = (k + rsb.uniform(0.2, 0.8)) / n_
            x = ax + (bx - ax) * f; y = ay + (by - ay) * f
            nx_, ny_ = -(by - ay) / L_, (bx - ax) / L_
            side = rsb.choice((-1, 1))
            px, py = x + nx_ * side * rsb.uniform(6.5, 8.5), y + ny_ * side * rsb.uniform(6.5, 8.5)
            alle.append((px, py, hfn(px, py), rsb.choice([0, 1, 3, 4]), rsb.uniform(0.7, 1.05), rsb.uniform(0, 6.3)))
    Wd.place_instances(trees, alle, name='Straßenbäume')
# Dorf am Hang im Norden mit Verbindungsstraße (für die weite Ansicht)
Wd.village(VILLAGE_N, hfn, seed=35, trees=trees, road_mat=asphalt,
           name='Dorf Nord', spacing=(16, 24), pv_share=0.2)
Wd.village(VILLAGE_N2, hfn, seed=36, trees=trees, road_mat=asphalt, name='Dorf Nord 2',
           spacing=(18, 26), pv_share=0.15)
Wd.road('Verbindung', VERB, 6.0, hfn, asphalt)
vm = Wd.MB()
vx, vy = -150, -193.6
vz = hfn(vx, vy) + (0.4 if cam_name == 'strasse' else 0.0)
Rv = Matrix.Rotation(math.atan2(-10, 240), 3, 'Z')
vm.box(Vector((vx, vy, vz + 1.25)), (5.4, 2.0, 2.1), Wd.mat_simple('Transporter', '#E9E9E6', rough=0.3, coat=0.5), R=Rv)
vm.box(Vector((vx, vy, vz + 1.0)) + Rv @ Vector((2.85, 0, -0.1)), (0.6, 1.95, 1.0), Wd.mat_simple('Transporter', '#E9E9E6', rough=0.3, coat=0.5), R=Rv)
vm.box(Vector((vx, vy, vz + 1.75)) + Rv @ Vector((2.62, 0, 0)), (0.2, 1.85, 0.75), tg, R=Rv)
vm.build('Transporter')

if WIDE:
    for ob in bpy.data.objects:
        if ob.name.startswith(('Wiese', 'Mais', 'Spur')):
            ob.hide_render = True

if cam_name == 'schraeg':
    # Steilblick auf den Feldrand: Feldweg mit Traktor unten, Wiese, Hochsitz am Waldrand, Mais rechts
    tgt = Vector((-25, 10, hfn(-25, 10) + 2))
    cam = T.camera(s, tgt + Vector((0, -95, 120)), tgt, lens=45)
elif cam_name == 'strasse':
    # Landstraße mit Transporter zwischen Feldern und Hecken, Steilblick
    tgt = Vector((-128, -186, hfn(-128, -186)))
    cam = T.camera(s, tgt + Vector((38, -105, 135)), tgt, lens=40)
elif cam_name == 'kitz':
    # Feldweg mit Traktor und Mähwerk vor der hohen Wiese, Steilblick
    tgt = Vector((-14, -57, hfn(-14, -57)))
    cam = T.camera(s, tgt + Vector((16, -48, 48)), tgt, lens=45)
elif cam_name == 'hoch':
    # weites Hügelland aus großer Höhe, Horizont außerhalb des Bildes
    tgt = Vector((-80, -10, hfn(-80, -10)))
    cam = T.camera(s, tgt + Vector((-110, -380, 300)), tgt, lens=30)
elif cam_name == 'aufsicht':
    tgt = Vector((42, 22, hfn(42, 22)))
    cam = T.camera(s, tgt + Vector((0, -0.01, 96)), tgt, lens=35)
    cam.rotation_euler = (0, 0, 0)
elif cam_name == 'mais':
    tgt = Vector((DMG[0], DMG[1], hfn(DMG[0], DMG[1])))
    cam = T.camera(s, tgt + Vector((0, -0.01, 85)), tgt, lens=35)
    cam.rotation_euler = (0, 0, math.radians(0))

t = time.time()
T.render(s, f'{T.RAW}/wiese-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/wiese-{cam_name}.blend')
