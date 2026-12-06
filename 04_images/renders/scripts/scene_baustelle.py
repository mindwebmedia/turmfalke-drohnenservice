"""Szene 3: Baustelle eines Mehrfamilienhauses im Rohbau mit Kran, Baugrube und Erdhaufen.
Kameras: aufsicht (senkrecht), schraeg (Morgenlicht von Südost)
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
W, H = (2400, 1600) if cam_name != 'decke' else (1800, 1200)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
sun_e, sun_r = 30 if cam_name == 'aufsicht' else 24, 125
T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.075, aerosol=2.0, sun_disc=False)
T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.92, 0.82, 1))
T.set_haze(color=T.srgb('#B9C4D6'), dist=2200, mx=0.8, ground_amount=0.0, strength=0.42)

SITE = (-50, -36, 54, 34)
PIT = (14, -22, 38, 2, 3.4)  # x0, y0, x1, y1, Tiefe


def in_site(x, y, m=0.0):
    return SITE[0] - m < x < SITE[2] + m and SITE[1] - m < y < SITE[3] + m


def hfn(x, y):
    f = Wd.smoothstep(120, 450, math.hypot(x, y))
    h = 0.012 * x + f * (35 * Wd.fbm(x, y, 650, 4, 3.3) + 8 * Wd.fbm(x, y, 180, 3, 8.1))
    if PIT[0] - 5 < x < PIT[2] + 5 and PIT[1] - 5 < y < PIT[3] + 5:
        h -= 6.0
    elif in_site(x, y, 6):
        h -= 0.6
    return h


def wald(x, y, z):
    v = Wd.fbm(x, y, 420, 4, 9.0) * 0.6 + 0.42
    return v * Wd.smoothstep(170, 280, math.hypot(x, y))


def wiese(x, y, z):
    return 1.0 - Wd.smoothstep(80, 110, math.hypot(x, y))


def frei(x, y, z):
    return Wd.smoothstep(120, 160, math.hypot(x, y))


land = Wd.mat_land('Flur', field_scale=0.0095, seed=2.9)
ter = Wd.terrain('Gelände', 2600, 260, hfn, land, attrs={'wald': wald, 'wiese': wiese, 'frei': frei})
trees = Wd.make_trees(seed=7)
Wd.scatter(ter, trees, density_attr='wald', density=0.02, seed=5, scale=(0.85, 1.4), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=6, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.0095, 'width': 5.0, 'density': 0.085, 'keep': 0.4, 'seed': 2.9, 'mask': 'frei'})

# ---------------------------------------------------------------- Baufeld mit Grube


def sbox(x, y, b):
    x0, y0, x1, y1 = b
    dx = max(x0 - x, 0, x - x1)
    dy = max(y0 - y, 0, y - y1)
    return math.hypot(dx, dy)


def site_h(x, y):
    d = sbox(x, y, PIT[:4])
    inside = x > PIT[0] and x < PIT[2] and y > PIT[1] and y < PIT[3]
    depth = PIT[4]
    if inside:
        return -depth
    return -depth * max(0.0, 1 - d / 3.0) + 0.02 * Wd.fbm(x, y, 3, 2, 1.0)


soil = Wd.mat_ground('Baugrund', '#8E7A60', var=0.16, scale=0.12, fine=2.5, bump=0.4)
sm = bpy.data.materials['Baugrund']
site = Wd.terrain('Baufeld', (SITE[2] - SITE[0], SITE[3] - SITE[1]), (248, 164), site_h, soil,
                  center=((SITE[0] + SITE[2]) / 2, (SITE[1] + SITE[3]) / 2))
# Schotterflächen für Wege und Lager
gravel = Wd.mat_ground('Schotter', '#A39D92', var=0.1, scale=0.3, fine=6, bump=0.5)
conc = Wd.mat_concrete('Beton', '#BAB8B2')
ks = Wd.mat_tiles('Kalksandstein', '#D8D5CD', var=0.04, row=0.25, width=0.5)
form = Wd.mat_simple('Schalung', '#C8A447' if cam_name != 'decke' else '#A68E68', rough=0.6, noise_scale=1.0, noise_amt=0.08)
ply = Wd.mat_simple('Schaltafel', '#B88F5C', rough=0.75, noise_scale=2.0, noise_amt=0.1)
rebar = Wd.mat_simple('Bewehrung', '#5B4A3B', rough=0.6, metal=0.5)
steel = Wd.mat_simple('Kran', '#D7B640', rough=0.5, metal=0.3)
dark = Wd.mat_simple('Dunkel', '#2E2F33', rough=0.6)
weight = Wd.mat_concrete('Ballast', '#9C9A94')
cont = Wd.mat_cladding('Container', '#D9DBDD', rib=0.3, rough=0.5, metal=0.3)
glass = Wd.mat_glass_window()
pall = Wd.mat_simple('Paletten', '#A7865F', rough=0.85)
stone = Wd.mat_simple('Steine', '#CFCBC2', rough=0.9, noise_scale=3, noise_amt=0.06)

mb = Wd.MB()
mb.face([(-49, -35, 0.03), (-14, -35, 0.03), (-14, -24, 0.03), (-49, -24, 0.03)], gravel)
mb.face([(-49, -24, 0.03), (-40, -24, 0.03), (-40, 33, 0.03), (-49, 33, 0.03)], gravel)
mb.face([(-14, -35, 0.03), (14, -35, 0.03), (14, -28, 0.03), (-14, -28, 0.03)], gravel)

# Rohbau: Bodenplatte, Erdgeschoss fertig, Decke teilweise geschalt, Obergeschoss begonnen
BX, BY, BL, BW = -14.0, 10.0, 32.0, 14.0
mb.box((BX, BY, 0.18), (BL + 0.6, BW + 0.6, 0.36), conc)
wt = 0.3
hfl = 2.75


def wall_run(x0, y0, x1, y1, z0, h, openings, mat):
    """Wand von (x0,y0) nach (x1,y1) mit Öffnungen [(pos, breite, brüstung, höhe)]."""
    a = Vector((x0, y0, 0)); b = Vector((x1, y1, 0))
    L = (b - a).length
    d = (b - a).normalized()
    rot = math.atan2(d.y, d.x)
    R = Matrix.Rotation(rot, 3, 'Z')
    cuts = sorted(openings)
    pos = 0.0
    segs = []
    for (p, w, sill, oh) in cuts:
        segs.append((pos, p - w / 2, 0, h))
        if sill > 0:
            segs.append((p - w / 2, p + w / 2, 0, sill))
        if sill + oh < h:
            segs.append((p - w / 2, p + w / 2, sill + oh, h))
        pos = p + w / 2
    segs.append((pos, L, 0, h))
    for (u0, u1, z_a, z_b) in segs:
        if u1 - u0 < 0.05 or z_b - z_a < 0.05:
            continue
        c = a + d * ((u0 + u1) / 2)
        mb.box((c.x, c.y, z0 + (z_a + z_b) / 2), (u1 - u0, wt, z_b - z_a), mat, R=R)


x0, x1 = BX - BL / 2, BX + BL / 2
y0, y1 = BY - BW / 2, BY + BW / 2
win = lambda n, L: [((k + 0.5) * L / n, 1.26, 0.9, 1.4) for k in range(n)]
z = 0.36
wall_run(x0, y0, x1, y0, z, hfl, win(9, BL), ks)
wall_run(x0, y1, x1, y1, z, hfl, win(9, BL), ks)
wall_run(x0, y0, x0, y1, z, hfl, [(BW / 2, 1.0, 0.9, 1.4)], ks)
wall_run(x1, y0, x1, y1, z, hfl, [(BW / 2, 1.0, 0.9, 1.4)], ks)
for k in (1, 2, 3):
    xx = x0 + k * BL / 4
    wall_run(xx, y0, xx, y1, z, hfl, [(BW / 2, 1.0, 0, 2.1)], ks)
wall_run(x0, BY, x1, BY, z, hfl, [((k + 0.5) * BL / 4, 1.0, 0, 2.1) for k in range(4)], ks)
# Decke über EG: halb betoniert, halb geschalt mit Bewehrung
zc = z + hfl
mb.box((x0 + BL * 0.3, BY, zc + 0.11), (BL * 0.6, BW + 0.3, 0.22), conc)
mb.box((x0 + BL * 0.8, BY, zc + 0.02), (BL * 0.4, BW + 0.3, 0.04), ply)
for k in range(int(BL * 0.4 / 0.25)):
    xx = x0 + BL * 0.6 + 0.15 + k * 0.25
    Wd.strut(mb, (xx, y0 + 0.2, zc + 0.12), (xx, y1 - 0.2, zc + 0.12), 0.03, rebar)
for k in range(int(BW / 0.25)):
    yy = y0 + 0.2 + k * 0.25
    Wd.strut(mb, (x0 + BL * 0.6 + 0.1, yy, zc + 0.16), (x1 - 0.1, yy, zc + 0.16), 0.03, rebar)
# obere Bewehrungslage etwas versetzt, Abstandhalter
for k in range(int(BL * 0.4 / 0.25)):
    xx = x0 + BL * 0.6 + 0.27 + k * 0.25
    Wd.strut(mb, (xx, y0 + 0.25, zc + 0.19), (xx, y1 - 0.25, zc + 0.19), 0.022, rebar)
spacer = Wd.mat_simple('Abstandhalter', '#8E8C86', rough=0.8)
rs_ = random.Random(2)
for k in range(60):
    mb.box((x0 + BL * 0.6 + 0.4 + rs_.uniform(0, BL * 0.4 - 0.8), y0 + 0.4 + rs_.uniform(0, BW - 0.8), zc + 0.07), (0.05, 0.05, 0.07), spacer)
# Leerrohre (grau, flexibel) und ein Bündel Stabstahl auf der Bewehrung
if cam_name == 'decke':
    tube_m = Wd.mat_simple('Leerrohr', '#8A8E94', rough=0.5)
    for k, (ya, yb, xo) in enumerate(((y0 + 0.6, y0 + 5.2, 1.2), (y0 + 0.3, y0 + 6.0, 2.6), (y0 + 1.5, y0 + 5.5, 4.4))):
        pts_ = []
        for j in range(61):
            f = j / 60
            xx = x0 + BL * 0.6 + xo + 0.6 * math.sin(f * 3.1 + k) + 1.4 * f
            yy = ya + (yb - ya) * f
            pts_.append(Vector((xx, yy, zc + 0.13)))
        cu = bpy.data.curves.new(f'Leerrohr {k}', 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = 0.017
        cu.bevel_resolution = 4
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts_) - 1)
        for i_, p_ in enumerate(pts_):
            sp.points[i_].co = (p_.x, p_.y, p_.z + 0.03, 1.0)
        cu.materials.append(tube_m)
        cob = bpy.data.objects.new(f'Leerrohr {k}', cu)
        bpy.context.scene.collection.objects.link(cob)
    for j in range(7):
        Wd.strut(mb, (x0 + BL * 0.6 + 2.0 + j * 0.03, y0 + 4.0, zc + 0.23 + (j % 2) * 0.02),
                 (x0 + BL * 0.6 + 6.5 + j * 0.03, y0 + 5.6, zc + 0.23 + (j % 2) * 0.02), 0.022, rebar)
# Randschalung
for yy in (y0 - 0.2, y1 + 0.2):
    mb.box((x0 + BL * 0.8, yy, zc + 0.2), (BL * 0.4, 0.06, 0.4), form)
# Obergeschoss begonnen (Wände halbhoch auf dem fertigen Teil)
z2 = zc + 0.22
wall_run(x0, y0, x0 + BL * 0.58, y0, z2, 1.6, win(4, BL * 0.58), ks)
wall_run(x0, y1, x0 + BL * 0.45, y1, z2, 2.75, win(3, BL * 0.45), ks)
wall_run(x0, y0, x0, y1, z2, 2.75, [], ks)
# Steinpaletten und Schaltafeln auf der Decke
for k in range(5):
    mb.box((x0 + 2 + k * 1.4, BY + 2.5, z2 + 0.5), (1.1, 0.9, 1.0), stone)
# Stützen der Schalung unter dem geschalten Teil sind nicht sichtbar, daher weggelassen

# Lager: Steinpaletten, Schaltafeln, Bewehrungsmatten
rnd = random.Random(4)
for i in range(4):
    for j in range(3):
        if rnd.random() < 0.2:
            continue
        cx, cy = -36 + i * 1.6, -14 + j * 1.5
        mb.box((cx, cy, 0.1), (1.2, 1.0, 0.14), pall)
        mb.box((cx, cy, 0.7), (1.1, 0.9, 1.0), stone)
for i in range(3):
    mb.box((-36 + i * 3.0, -4, 0.5), (2.7, 1.25, 1.0), form)
for i in range(6):
    mb.box((-27, -12 + i * 0.02, 0.15 + i * 0.06), (5.0, 2.2, 0.04), rebar)
mb.box((-27, -6, 0.3), (6.0, 1.0, 0.6), ply)

# Container und Toiletten
cdoor = Wd.mat_simple('Containertür', '#8F9399', rough=0.5, metal=0.4)
for k in range(3):
    Wd.container(mb, (-44 + k * 6.4, -31, 0.05), 0.0, cont, cdoor)
Wd.container(mb, (-40.8, -31, 2.7), 0.0, cont, cdoor)
mb.box((-24, -32, 1.2), (1.2, 1.2, 2.4), Wd.mat_simple('Kabine', '#4E6A8C', rough=0.5))

# Kran
Wd.crane(mb, (8.0, 24.0, 0.0), 30.0, 40.0, math.radians(-152), steel, weight, dark)

# Bagger in der Grube
Wd.excavator(mb, (25, -10, -PIT[4] + 0.02), math.radians(30), Wd.mat_simple('Bagger', '#C9A03A', rough=0.45), dark, glass)
# Lkw an der Zufahrt
mb.box((44, -12, 1.6), (2.5, 7.5, 1.8), Wd.mat_simple('Mulde', '#7C6F5E', rough=0.7))
mb.box((44, -16.8, 1.7), (2.45, 2.2, 2.6), Wd.mat_simple('Lkw', '#E6E6E3', rough=0.4))

# Bauzaun: Pfosten und Gitter als zwei Riegel
fence = Wd.mat_simple('Bauzaun', '#B9BCBF', rough=0.4, metal=0.7)
fx = [SITE[0] + 1, SITE[2] - 1]
fy = [SITE[1] + 1, SITE[3] - 1]
for (ax, ay, bx, by) in ((fx[0], fy[0], fx[1], fy[0]), (fx[1], fy[0], fx[1], fy[1]), (fx[1], fy[1], fx[0], fy[1]),
                         (fx[0], fy[1], fx[0], fy[0])):
    L = math.hypot(bx - ax, by - ay)
    n = int(L / 3.5)
    for k in range(n + 1):
        px = ax + (bx - ax) * k / n
        py = ay + (by - ay) * k / n
        mb.box((px, py, 1.0), (0.06, 0.06, 2.0), fence)
    for zz in (0.15, 1.95):
        Wd.strut(mb, (ax, ay, zz), (bx, by, zz), 0.04, fence)
mb.build('Baustelle')

# Erdhaufen
Wd.earth_pile('Erdhaufen 1', (32, 20, 0), 9, 7, 4.2, soil, seed=1)
Wd.earth_pile('Erdhaufen 2', (45, 8, 0), 6, 7, 3.4, soil, seed=2)
Wd.earth_pile('Schotterhaufen', (-30, -24, 0), 4, 3.5, 1.8, gravel, seed=3)
Wd.earth_pile('Mutterboden', (46, 26, 0), 5, 5, 2.4, Wd.mat_ground('Mutterboden', '#5F4E3D', var=0.12, scale=0.2, fine=3), seed=4)
# Fahrspuren
spur = Wd.mat_ground('Spur Baustelle', '#6E5D49', var=0.12, scale=0.3, fine=4)
for k, path in enumerate(([(10, -34), (12, -24), (18, -14), (30, -4), (40, 6)], [(10, -34), (6, -20), (2, -8), (-6, -4)],
                          [(-14, -30), (-20, -18), (-34, -10)])):
    for off in (-1.1, 1.1):
        Wd.road('Spur', [(x + off, y) for x, y in path], 0.55, lambda x, y: site_h(x, y) + 0.02, spur, step=1.5, z_off=0.0)

# Umgebung: Wohngebiet im Westen und Norden, Straße im Süden
asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
Wd.road('Straße Süd', [(-300, -52), (-60, -52), (80, -50), (320, -40)], 7.0, hfn, asphalt)
Wd.road('Zufahrt', [(10, -52), (10, -35)], 6.0, lambda x, y: 0.03, gravel)
Wd.village([(-260, 70), (-140, 72), (-80, 120), (-60, 230)], hfn, seed=21, trees=trees, road_mat=asphalt,
           name='Wohngebiet', spacing=(24, 32), setback=(7, 10), garden_trees=(2, 4))
Wd.village([(-280, -110), (-120, -108), (40, -110), (200, -116)], hfn, seed=23, trees=trees, road_mat=asphalt,
           name='Wohngebiet Süd', spacing=(24, 32), setback=(7, 10), garden_trees=(2, 4))
pts = []
for i in range(9):
    pts.append((SITE[2] + 6, SITE[1] + 4 + i * 9, hfn(SITE[2] + 6, SITE[1] + 4 + i * 9), rnd.randrange(4), rnd.uniform(0.7, 1.0), rnd.uniform(0, 6.3)))
Wd.place_instances(trees, pts)

if cam_name == 'decke':
    # senkrecht von oben auf die Grenze zwischen betoniertem und geschaltem Teil der Decke
    tgt = Vector((x0 + BL * 0.6 + 3.0, y0 + 2.7, zc))
    cam = T.camera(s, tgt + Vector((0, -0.01, 9.2)), tgt, lens=35)
    cam.rotation_euler = (0, 0, 0)
elif cam_name == 'aufsicht':
    tgt = Vector((-2, 0, 0))
    cam = T.camera(s, (2, -0.01, 92), tgt, lens=35)
    cam.rotation_euler = (0, 0, 0)
else:
    tgt = Vector((2, 0, 2))
    cam = T.camera(s, tgt + Vector((44, -64, 56)), tgt, lens=32)
    cam.data.shift_y = 0.05

t = time.time()
T.render(s, f'{T.RAW}/baustelle-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/baustelle-{cam_name}.blend')
