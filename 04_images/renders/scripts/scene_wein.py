"""Szene 7: Weinberge an einem steilen Südhang über einem Fluss, Winzerdorf mit Schieferdächern (kein bestimmter Ort).
Kameras: schraeg (über den Fluss auf den Hang), dorf (Weingut und Dorf näher), hoch (Hochfläche mit Dorf und Windrädern)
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
W, H = (2400, 1600)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)
abend = cam_name == 'dorf'
if abend:
    sun_e, sun_r = 17, 252
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.09, aerosol=2.6, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=5.5, angle=1.2, color=(1.0, 0.8, 0.6, 1))
    T.set_haze(color=T.srgb('#CDBFAF'), dist=2200, mx=0.8, ground_amount=0.0, strength=0.42)
else:
    sun_e, sun_r = 22, 118
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.08, aerosol=2.2, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.91, 0.8, 1))
    T.set_haze(color=T.srgb('#B9C4D6'), dist=2600, mx=0.8, ground_color=T.srgb('#D3D8E1'), falloff=15,
               ground_amount=0.15, gdist=900, strength=0.42)

RIVER_Y = -170


WGX = 240.0
WGY = RIVER_Y + 70 + 25 * math.sin(240 / 260.0)


def hfn(x, y):
    # Hofstelle des Weinguts eben, sonst Hang
    d = math.hypot((x - WGX) / 1.15, y - (WGY + 9))
    f = Wd.smoothstep(30, 62, d)
    if f >= 1.0:
        return hfn0(x, y)
    return hfn0(x, y) * f + hfn0(WGX, WGY + 4) * (1 - f)


def hfn0(x, y):
    bend = 25 * math.sin(x / 260.0)
    yy = y - bend
    n = 10 * Wd.fbm(x, y, 260, 3, 1.1)
    if yy > RIVER_Y + 40:
        t = Wd.smoothstep(RIVER_Y + 40, 210, yy)
        side = 1 + 0.25 * Wd.fbm(x, 0, 500, 2, 2.0)
        h = 230 * t ** 0.85 * side + n * t
        h += 40 * Wd.smoothstep(210, 700, yy) * (Wd.fbm(x, y, 700, 3, 3.3) + 0.5)
        return h + 2
    if yy > RIVER_Y - 40:
        d = abs(yy - RIVER_Y)
        return -4 + 6 * Wd.smoothstep(25, 40, d)
    t = Wd.smoothstep(RIVER_Y - 40, RIVER_Y - 500, yy)
    return 2 + 60 * t + n * t + 30 * Wd.fbm(x, y, 900, 4, 8.0) * t


def slope_y(x, y):
    return (hfn(x, y + 2) - hfn(x, y - 2)) / 4


def wald(x, y, z):
    # Wald auf der Hochfläche und an den Rändern des Rebhangs, dazu Streifen im Hang
    top = Wd.smoothstep(195, 220, z)
    edge = Wd.smoothstep(420, 520, abs(x))
    strip = 1.0 if (Wd.fbm(x, y, 90, 2, 5.0) > 0.32 and 40 < z < 190) else 0.0
    south = Wd.smoothstep(RIVER_Y - 120, RIVER_Y - 260, y - 25 * math.sin(x / 260.0)) * (Wd.fbm(x, y, 400, 3, 7.7) * 0.6 + 0.5)
    return max(top, edge * Wd.smoothstep(20, 40, z), strip, south)


def vine_ok(x, y):
    if math.hypot((x - WGX) / 1.15, y - (WGY + 9)) < 44:
        return False
    z = hfn(x, y)
    return 14 < z < 195 and abs(x) < 430 and wald(x, y, z) < 0.3 and slope_y(x, y) > 0.25


def frei(x, y, z):
    return 1.0 - (1.0 if vine_ok(x, y) else 0.0)


land = Wd.mat_land('Flur', field_scale=0.008, seed=8.8, lawn_mask=False,
                   palette=['#76874C', '#8A9556', '#6C7C46', '#A39A66', '#B3A97B', '#8E7D5C', '#7A8B50'])
ter = Wd.terrain('Gelände', 4800, (320, 360), hfn, land, attrs={'wald': wald, 'frei': frei})
trees = Wd.make_trees(seed=19)
PATCH = (WGX - 190, WGY - 70, WGX + 190, WGY + 230)  # feines Gelände um das Weingut (Nahsicht)
if cam_name == 'dorf':
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ter.data)
    rm = [f for f in bm.faces if all(PATCH[0] + 16 < v.co.x < PATCH[2] - 16 and PATCH[1] + 16 < v.co.y < PATCH[3] - 16
                                     for v in f.verts)]
    bmesh.ops.delete(bm, geom=rm, context='FACES')
    bm.to_mesh(ter.data)
    bm.free()
    fine = Wd.terrain('Gelände fein', (PATCH[2] - PATCH[0], PATCH[3] - PATCH[1]), (190, 150), lambda x, y: hfn(x, y) + 0.03,
                      land, attrs={'wald': wald, 'frei': frei},
                      center=((PATCH[0] + PATCH[2]) / 2, (PATCH[1] + PATCH[3]) / 2))
    Wd.scatter(fine, trees, density_attr='wald', density=0.024, seed=5, scale=(0.85, 1.4), name='Wald fein', pick=[0, 7])
Wd.scatter(ter, trees, density_attr='wald', density=0.024, seed=3, scale=(0.85, 1.4), name='Wald', pick=[0, 7])

# ---------------------------------------------------------------- Wasser
water = Wd.mat_water('Fluss', '#47585C')
mbw = Wd.MB()
xs = [-2400 + k * 40 for k in range(121)]
for i in range(len(xs) - 1):
    x0, x1 = xs[i], xs[i + 1]
    b0 = RIVER_Y + 25 * math.sin(x0 / 260.0)
    b1 = RIVER_Y + 25 * math.sin(x1 / 260.0)
    mbw.face([(x0, b0 - 34, -0.8), (x1, b1 - 34, -0.8), (x1, b1 + 34, -0.8), (x0, b0 + 34, -0.8)], water)
mbw.build('Fluss')


# ---------------------------------------------------------------- Rebzeilen
def mat_vine():
    m, nt, p = Wd._new('Reben')
    co = Wd._objco(nt)
    n1 = Wd._noise(nt, co, 1.2, 5, 0.65, (-700, 0))
    n2 = Wd._noise(nt, co, 0.04, 3, 0.5, (-700, 300))
    c = Wd._ramp(nt, n1.outputs['Fac'], [(0.3, '#55702F'), (0.55, '#6C8A3A'), (0.8, '#93A04A')], (-400, 0))
    v = Wd._ramp(nt, n2.outputs['Fac'], [(0.3, (0.85, 0.85, 0.85, 1)), (0.7, (1.1, 1.08, 1.0, 1))], (-400, 300))
    cc = Wd._mixc(nt, 1.0, c.outputs[0], v.outputs[0], (-100, 100), 'MULTIPLY')
    nt.links.new(cc, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.8
    p.inputs['Sheen Weight'].default_value = 0.4
    nt.links.new(Wd._bump(nt, n1.outputs['Fac'], 0.7, 0.2), p.inputs['Normal'])
    return Wd.finish(m)


vine = mat_vine()
soil = Wd.mat_ground('Weinbergsboden', '#94805F', var=0.14, scale=0.2, fine=4)
schiefer = Wd.mat_ground('Schieferboden', '#6B6866', var=0.12, scale=0.2, fine=5)
path = Wd.mat_ground('Wirtschaftsweg', '#A49B88', var=0.08, scale=0.2, fine=5)
wallm = Wd.mat_ground('Trockenmauer', '#8C6656', var=0.15, scale=1.0, fine=8, bump=0.6)
mbv = Wd.MB()
mbg = Wd.MB()
rnd = random.Random(5)
parcels = []
x = -440.0
while x < 440:
    pw = rnd.uniform(12, 34)
    y = RIVER_Y + 44 + rnd.uniform(0, 10)
    while y < RIVER_Y + 420:
        ph = rnd.uniform(35, 90)
        parcels.append((x, y, pw - rnd.uniform(1.5, 3.5), ph - rnd.uniform(2, 4)))
        y += ph
    x += pw
for (x0, y0, PX, PY) in parcels:
        cxp, cyp = x0 + PX / 2, y0 + PY / 2
        if not vine_ok(cxp, cyp):
            continue
        if rnd.random() < 0.06:
            continue
        along_y = rnd.random() < 0.88
        gm = schiefer if rnd.random() < 0.25 else soil
        near_wg = PATCH[0] < cxp < PATCH[2] and PATCH[1] < cyp < PATCH[3]
        nn = 12 if near_wg else 4
        for i in range(nn):
            for j in range(nn):
                ax = x0 + (PX) * i / nn; bx = x0 + (PX) * (i + 1) / nn
                ay = y0 + (PY) * j / nn; by = y0 + (PY) * (j + 1) / nn
                mbg.face([(ax, ay, hfn(ax, ay) + 0.06), (bx, ay, hfn(bx, ay) + 0.06), (bx, by, hfn(bx, by) + 0.06),
                          (ax, by, hfn(ax, by) + 0.06)], gm)
        sp = 1.7 if along_y else 2.0
        if along_y:
            nrows = int((PX - 1.5) / sp)
            for r in range(nrows):
                x = x0 + 1.2 + r * sp
                ys = [y0 + 1.5 + k * 3.5 for k in range(int((PY - 3) / 3.5) + 1)]
                prev = None
                for y in ys:
                    z = hfn(x, y)
                    cur = (Vector((x - 0.3, y, z + 0.15)), Vector((x, y, z + 1.5)), Vector((x + 0.3, y, z + 0.15)))
                    if prev:
                        mbv.face([prev[0], cur[0], cur[1], prev[1]], vine)
                        mbv.face([prev[1], cur[1], cur[2], prev[2]], vine)
                    prev = cur
        else:
            nrows = int((PY - 1.5) / sp)
            for r in range(nrows):
                y = y0 + 1.2 + r * sp
                xs_ = [x0 + 1.5 + k * 3.5 for k in range(int((PX - 3) / 3.5) + 1)]
                prev = None
                for x in xs_:
                    z = hfn(x, y)
                    cur = (Vector((x, y - 0.3, z + 0.15)), Vector((x, y, z + 1.5)), Vector((x, y + 0.3, z + 0.15)))
                    if prev:
                        mbv.face([prev[0], prev[1], cur[1], cur[0]], vine)
                        mbv.face([prev[1], prev[2], cur[2], cur[1]], vine)
                    prev = cur
        if rnd.random() < 0.3:
            n = 6
            for k in range(n):
                ax = x0 + PX * k / n; bx = x0 + PX * (k + 1) / n
                za = hfn(ax, y0); zb = hfn(bx, y0)
                mbg.face([(ax, y0, za - 0.5), (bx, y0, zb - 0.5), (bx, y0, zb + 1.2), (ax, y0, za + 1.2)], wallm)
mbv.build('Reben', smooth=False)
mbg.build('Parzellen')
# Wirtschaftswege quer im Hang
for k, yb in enumerate((RIVER_Y + 95, RIVER_Y + 175, RIVER_Y + 270)):
    pts = [(x, yb + 25 * math.sin(x / 260.0) + 6 * math.sin(x / 70.0)) for x in range(-460, 470, 20)]
    Wd.road(f'Weg {k}', pts, 3.0, hfn, path, step=5.0, z_off=0.12)

# ---------------------------------------------------------------- Dorf am Ufer und Weingut
asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
slate = Wd.mat_tiles('Schiefer', '#4A4D55', var=0.07, row=0.22, width=0.3, slate=True)
hm = Wd.house_mats(seed=6, moss=0.03)
for i, m in enumerate(hm):
    if i % 4 != 3:
        m['roof'] = slate
        m['ridge'] = slate
    if i % 3 == 0:
        m['wall'] = Wd.mat_plaster('Sandstein', '#C9A589')
street = [(x, RIVER_Y + 52 + 25 * math.sin(x / 260.0)) for x in range(-520, 160, 30)]
Wd.village(street, hfn, seed=61, mats=hm, trees=trees, road_mat=asphalt, name='Winzerdorf', spacing=(10.5, 13),
           setback=(1, 3), pv_share=0.1, garage=0.15, garden_trees=(0, 2), size=(9, 14))
street2 = [(x, RIVER_Y + 82 + 25 * math.sin(x / 260.0)) for x in range(-440, 60, 30)]
Wd.village(street2, hfn, seed=62, mats=hm, trees=trees, road_mat=asphalt, name='Oberdorf', spacing=(12, 18),
           setback=(2, 5), pv_share=0.15, garage=0.2, garden_trees=(1, 2), both_sides=False)
road_pts = [(x, RIVER_Y + 40 + 25 * math.sin(x / 260.0)) for x in range(-2000, 2001, 40)]
Wd.road('Uferstraße', road_pts, 7.0, hfn, asphalt, step=8.0)
# Weingut: Hof mit Wohnhaus aus Sandstein und Kelterhalle um einen Innenhof
gx, gy = 240, RIVER_Y + 70 + 25 * math.sin(240 / 260.0)
gz = hfn(gx, gy)
mbh = Wd.MB()
wm = dict(hm[0]); wm['wall'] = Wd.mat_plaster('Sandstein Weingut', '#C8A184'); wm['roof'] = slate; wm['ridge'] = slate
Wd.house(mbh, (gx, gy, gz), 18, 11, 6.5, 45, wm, rot=0.1, chimney=True, seed=4)
Wd.house(mbh, (gx + 15.5, gy + 15, gz), 22, 10, 4.5, 42, wm, rot=0.1 + math.pi / 2, chimney=False, seed=5)
Wd.house(mbh, (gx - 14.5, gy + 14, gz), 19, 9, 3.8, 42, wm, rot=0.1 + math.pi / 2, chimney=False, seed=6)
mbh.face([(gx - 10, gy + 5, gz + 0.06), (gx + 10, gy + 5, gz + 0.06), (gx + 10, gy + 24, gz + 0.06), (gx - 10, gy + 24, gz + 0.06)],
         Wd.mat_pavers('Hofpflaster', '#A69B8C', w=0.25, h=0.12))
mbh.build('Weingut')
# Hofbaum und Bäume an der Zufahrt
Wd.place_instances(trees, [(gx - 2, gy + 16, gz, 1, 0.75, 0.4), (gx + 24, gy - 8, hfn(gx + 24, gy - 8), 3, 0.7, 1.3),
                           (gx - 26, gy - 6, hfn(gx - 26, gy - 6), 0, 0.8, 2.1), (gx - 30, gy + 30, hfn(gx - 30, gy + 30), 3, 0.75, 0.2)],
                   name='Hofbäume')

if cam_name == 'schraeg':
    tgt = Vector((-40, RIVER_Y + 170, 90))
    cam = T.camera(s, tgt + Vector((150, -500, 70)), tgt, lens=40)
    cam.data.shift_y = 0.04
elif cam_name == 'dorf':
    tgt = Vector((gx + 6, gy + 22, gz + 6))
    cam = T.camera(s, tgt + Vector((-62, -112, 104)), tgt, lens=40)

t = time.time()
T.render(s, f'{T.RAW}/wein-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/wein-{cam_name}.blend')
