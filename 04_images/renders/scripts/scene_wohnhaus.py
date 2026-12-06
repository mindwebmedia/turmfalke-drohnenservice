"""Szene 2: Wohnhaus mit Ziegeldach und Solarmodulen in einer Wohnstraße am Ortsrand.
Kameras: schraeg (Morgenlicht), aufsicht (Dach von oben), frost (Raureif, kalte Dämmerung), nah (Dachdetail Kamin)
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
frost = cam_name == 'frost'
W, H = (2400, 1600) if cam_name in ('schraeg', 'frost') else (1800, 1200)

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.03)

if frost:
    sun_e, sun_r = 5, 128
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.16, aerosol=3.0, air=1.3, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=2.6, angle=1.5, color=(1.0, 0.72, 0.55, 1))
    T.set_haze(color=T.srgb('#B7C0D2'), dist=1400, mx=0.85, ground_color=T.srgb('#C9D0DC'), ground_h=0,
               falloff=12, ground_amount=0.3, gdist=500, strength=0.42)
else:
    sun_e, sun_r = 24, 118
    T.sky_world(s, sun_elev=sun_e, sun_rot=sun_r, strength=0.075, aerosol=2.0, sun_disc=False)
    T.sun_light(s, sun_e, sun_r, strength=7.0, angle=1.0, color=(1.0, 0.91, 0.8, 1))
    T.set_haze(color=T.srgb('#B9C4D6'), dist=2200, mx=0.8, ground_amount=0.0, strength=0.42)


def hfn(x, y):
    f = Wd.smoothstep(60, 400, math.hypot(x, y))
    return 0.025 * y + f * (40 * Wd.fbm(x, y, 700, 4, 2.2) + 10 * Wd.fbm(x, y, 200, 3, 4.4))


def wald(x, y, z):
    v = Wd.fbm(x, y, 400, 4, 5.0) * 0.6 + 0.45 + 0.3 * Wd.smoothstep(250, 600, y)
    return v * Wd.smoothstep(160, 260, math.hypot(x, y))


def wiese(x, y, z):
    return 1.0 - Wd.smoothstep(110, 150, math.hypot(x * 0.8, y))


def frei(x, y, z):
    return Wd.smoothstep(130, 170, math.hypot(x * 0.8, y))


land = Wd.mat_land('Flur', field_scale=0.009, seed=1.7, frost=0.42 if frost else 0.0)
if frost:
    # kahle Bäume: Krone mit vielen Lücken (Transparenz über Rauschen)
    lm = Wd.mat_leaf('Laub', '#4E4640', '#6E655C')
    nt = lm.node_tree
    o = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    src = o.inputs['Surface'].links[0].from_socket
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector'])
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].position = 0.47; rp.color_ramp.elements[0].color = (1, 1, 1, 1)
    rp.color_ramp.elements[1].position = 0.53; rp.color_ramp.elements[1].color = (0, 0, 0, 1)
    nt.links.new(nz.outputs['Fac'], rp.inputs[0])
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(rp.outputs[0], mx.inputs[0])
    nt.links.new(src, mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs['Surface'])
ter = Wd.terrain('Gelände', 2600, 260, hfn, land, attrs={'wald': wald, 'wiese': wiese, 'frei': frei})
trees = Wd.make_trees(seed=5)
Wd.scatter(ter, trees, density_attr='wald', density=0.02, seed=2, scale=(0.85, 1.4), name='Wald', pick=[0, 7])
Wd.scatter(ter, trees, seed=9, scale=(0.7, 1.2), name='Hecken', pick=[0, 5],
           edge={'scale': 0.009, 'width': 5.0, 'density': 0.085, 'keep': 0.4, 'seed': 1.7, 'mask': 'frei'})

asphalt = Wd.mat_ground('Asphalt', '#5E5F63', var=0.08, scale=0.1, rough=0.85, bump=0.1, fine=3)
if frost:
    hm_warm = Wd.house_mats(seed=1, frost=0.12)
    hm_cold = Wd.house_mats(seed=2, frost=0.92)
else:
    hm_warm = hm_cold = Wd.house_mats(seed=1)

# Nachbarschaft: zwei Straßen
avoid = [(0, 0, 17)]
Wd.village([(-190, -14), (-60, -14), (60, -14), (200, -10)], hfn, seed=4, mats=hm_cold, trees=trees, road_mat=asphalt,
           name='Straße A', avoid=avoid, setback=(7, 10), spacing=(26, 36), garden_trees=(3, 7))
Wd.village([(-160, 66), (0, 72), (170, 78)], hfn, seed=8, mats=hm_warm if frost else hm_cold, trees=trees,
           road_mat=asphalt, name='Straße B', setback=(7, 10), spacing=(24, 34), garden_trees=(3, 7))
Wd.village([(-170, -90), (-20, -96), (150, -100)], hfn, seed=12, mats=hm_cold, trees=trees, road_mat=asphalt,
           name='Straße C', setback=(7, 10), both_sides=False, spacing=(24, 34), garden_trees=(3, 7))

# Das Haus
hm = Wd.house_mats(seed=0, frost=0.1 if frost else 0.0)[0]
hm = dict(hm)
hm['roof'] = Wd.mat_tiles('Ziegel Haus' + (' Reif' if frost else ''), '#8F4A36', moss=0.04, frost=0.1 if frost else 0.0)
hm['ridge'] = hm['roof']
hm['wall'] = Wd.mat_plaster('Putz Haus', '#EEEAE1')
modell = cam_name == 'modell'
if modell:
    # geplantes Haus als weißes Massenmodell
    clay = Wd.mat_simple('Massenmodell', '#F2F1EE', rough=0.75)
    hm = {k: clay for k in ('wall', 'roof', 'trim', 'glass', 'chim', 'pv', 'ridge', 'frame', 'sill', 'sockel', 'gutter')}
mb = Wd.MB()
z0 = hfn(0, 8)
if cam_name != 'luecke':
    Wd.house(mb, (0, 8, z0), 12.5, 10.0, 5.8, 40, hm, rot=0.0,
             pv=None if modell else {'rows': 3, 'cols': 9, 'side': -1, 'x': -0.6}, seed=3, chimney=not modell,
             windows=not modell)
    # Anbau mit Flachdach (Wintergarten) und Garage
    mb.box((8.6, 6.0, z0 + 1.5), (4.2, 6.0, 3.0), hm['wall'], top=Wd.mat_ground('Kiesdach H', '#9A958C', var=0.1, scale=0.5, fine=30))
    mb.box((-9.6, -0.5, z0 + 1.45), (6.2, 7.0, 2.9), hm['wall'], top=Wd.mat_simple('Garagendach H', '#6C6C6A', rough=0.8))
    paver = Wd.mat_pavers('Pflaster H', '#A39C90')
    mb.face([(-12.7, -14, z0 + 0.03), (-6.5, -14, z0 + 0.03), (-6.5, -4, z0 + 0.03), (-12.7, -4, z0 + 0.03)], paver)
    mb.face([(-2, -4, z0 + 0.03), (2, -4, z0 + 0.03), (2, 3, z0 + 0.03), (-2, 3, z0 + 0.03)], paver)
    mb.face([(1, 13.2, z0 + 0.04), (7, 13.2, z0 + 0.04), (7, 17.5, z0 + 0.04), (1, 17.5, z0 + 0.04)],
            Wd.mat_pavers('Terrasse', '#C3B9A8', w=0.6, h=0.4))
mb.build('Haus')
# Garten: Hecke ringsum, zwei Bäume
rnd = random.Random(3)
pts = []
for i in range(40):
    x = -14 + i * 0.7
    pts.append((x, 30, hfn(x, 30), 4 + (i % 2), rnd.uniform(0.9, 1.2), rnd.uniform(0, 6.3)))
for i in range(36):
    y = -2 + i * 0.85
    pts.append((14.5, y, hfn(14.5, y), 4 + (i % 2), rnd.uniform(0.9, 1.2), rnd.uniform(0, 6.3)))
for i in range(6):
    pts.append((rnd.uniform(-12, 12), rnd.uniform(18, 28), 0, 4, rnd.uniform(0.6, 1.0), rnd.uniform(0, 6.3)))
pts = [(x, y, hfn(x, y), a, b, c) for (x, y, z, a, b, c) in pts]
pts.append((9, 24, hfn(9, 24), 3, 0.8, 1.0))
pts.append((-8, 22, hfn(-8, 22), 1, 0.75, 2.0))
if cam_name == 'luecke':
    pts = [(x, y, z, a, b, c) for (x, y, z, a, b, c) in pts if y > 25]
    for (x, y) in ((-6, 4), (4, 14), (-2, 20), (7, 0)):
        pts.append((x, y, hfn(x, y), 3, 0.55, x * 0.3))
if not modell:
    Wd.place_instances(trees, pts)

if cam_name == 'schraeg':
    tgt = Vector((0.5, 7.0, z0 + 4.2))
    cam = T.camera(s, tgt + Vector((52, -86, 62)), tgt, lens=56)
    cam.data.shift_y = 0.04
elif cam_name == 'frost':
    tgt = Vector((-4, 12, z0 + 3))
    cam = T.camera(s, tgt + Vector((52, -88, 62)), tgt, lens=35)
elif cam_name == 'aufsicht':
    tgt = Vector((0.0, 8.0, z0 + 7))
    cam = T.camera(s, tgt + Vector((0.01, -6, 34)), tgt, lens=35)
elif cam_name in ('modell', 'luecke'):
    tgt = Vector((0.5, 7.0, z0 + 3.0))
    cam = T.camera(s, tgt + Vector((-46, -78, 52)), tgt, lens=50)
elif cam_name == 'nah':
    tgt = Vector((3.2, 3.2, z0 + 6.3))
    cam = T.camera(s, tgt + Vector((7.5, -9.5, 6.5)), tgt, lens=45, dof=0, fstop=5.6)

t = time.time()
T.render(s, f'{T.RAW}/wohnhaus-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/wohnhaus-{cam_name}.blend')
