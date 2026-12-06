"""Szene 8: Arbeitsplatz für die Auswertung, ruhig und ohne Bildschirminhalt.
Kameras: auswertung (von hinten auf den aufgeklappten Laptop, der Bildschirm ist abgewandt), oben (Tisch senkrecht von oben)
Auf dem Tisch: Laptop ohne Logo, eigene Drohne (drone.py), aufgeschlagenes Notizbuch mit leeren Linien, Stift,
Kaffeetasse, Akku. Keine Schrift, keine Oberfläche, keine Marken.
"""
import sys, os, math, time, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Matrix
import tflib as T
import world as Wd
from world import node, inp, out
import drone

cam_name = sys.argv[1] if len(sys.argv) > 1 else 'auswertung'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 96
W, H = 1800, 1200

s = T.reset()
T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Base Contrast', threshold=0.02, bounces=8,
                  exposure=-0.35)
T.flat_world(s, '#C9CEDA', strength=0.32)
# Fensterlicht von links, weich
T.area_light('Fenster', (-2.0, 0.9, 1.25), (0.0, 0.0, 0.0), 1.6, 620, color=(1.0, 0.97, 0.93), size_y=1.2)
T.area_light('Aufhellung', (1.6, -1.2, 2.0), (0.0, 0.0, 0.0), 2.5, 90, color=(0.9, 0.93, 1.0))


def rounded_box(name, size, loc, mat, bevel=0.004, rot=(0, 0, 0), segs=4):
    ob = T.box(name, size, loc=loc, mat=mat, rot=rot)
    T.bevel(ob, bevel, segments=segs, angle=60)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


# ---------------------------------------------------------------- Tischplatte (helle Eiche, matt)
def mat_desk():
    m, nt, p = Wd._new('Tischplatte')
    co = Wd._objco(nt)
    mp = node(nt, 'ShaderNodeMapping', (-900, 0))
    mp.inputs['Scale'].default_value = (1.0, 9.0, 1.0)
    nt.links.new(co, mp.inputs[0])
    wv = node(nt, 'ShaderNodeTexWave', (-700, 0), wave_type='BANDS', bands_direction='Y')
    wv.inputs['Scale'].default_value = 2.2
    wv.inputs['Distortion'].default_value = 7.0
    wv.inputs['Detail'].default_value = 4
    wv.inputs['Detail Scale'].default_value = 1.5
    nt.links.new(mp.outputs[0], wv.inputs['Vector'])
    n = Wd._noise(nt, co, 3.0, 5, 0.6, (-700, 300))
    c1 = Wd._ramp(nt, wv.outputs['Fac'], [(0.2, '#B9AA91'), (0.6, '#C7B9A1'), (1.0, '#BBAD95')], (-400, 0))
    v = Wd._ramp(nt, n.outputs['Fac'], [(0.3, (0.94, 0.94, 0.94, 1)), (0.7, (1.04, 1.04, 1.04, 1))], (-400, 300))
    c = Wd._mixc(nt, 1.0, c1.outputs[0], v.outputs[0], (-100, 100), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.42
    p.inputs['Specular IOR Level'].default_value = 0.45
    nt.links.new(Wd._bump(nt, wv.outputs['Fac'], 0.05, 0.002), p.inputs['Normal'])
    return m


desk = Wd.terrain('Tisch', (8.0, 8.0), (2, 2), lambda x, y: 0.0, mat_desk())

# ---------------------------------------------------------------- Laptop (ohne Logo)
alu = T.mat_principled('Laptop Alu', '#70737B', rough=0.34, metal=0.75, spec=0.5)
alu_dark = T.mat_principled('Laptop Kante', '#5A5D64', rough=0.4, metal=0.7)
keys_m = bpy.data.materials.new('Tastatur')
nt = keys_m.node_tree
p = nt.nodes.get('Principled BSDF')
tc = nt.nodes.new('ShaderNodeTexCoord')
br = nt.nodes.new('ShaderNodeTexBrick')
br.offset = 0.25
br.inputs['Scale'].default_value = 1.0
br.inputs['Brick Width'].default_value = 0.0185
br.inputs['Row Height'].default_value = 0.0185
br.inputs['Mortar Size'].default_value = 0.0022
br.inputs['Mortar Smooth'].default_value = 0.2
br.inputs['Color1'].default_value = T.srgb('#24252A')
br.inputs['Color2'].default_value = T.srgb('#26272C')
br.inputs['Mortar'].default_value = T.srgb('#0F1013')
nt.links.new(tc.outputs['Object'], br.inputs['Vector'])
nt.links.new(br.outputs['Color'], p.inputs['Base Color'])
p.inputs['Roughness'].default_value = 0.55
bmp = nt.nodes.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = 0.5; bmp.inputs['Distance'].default_value = 0.002
nt.links.new(br.outputs['Fac'], bmp.inputs['Height'])
nt.links.new(bmp.outputs['Normal'], p.inputs['Normal'])
screen_m = T.mat_principled('Bildschirm aus', '#101115', rough=0.45, spec=0.4)
pad_m = T.mat_principled('Trackpad', '#62656C', rough=0.3, metal=0.6)

LW, LD = 0.312, 0.221
lap = bpy.data.objects.new('Laptop', None)
s.collection.objects.link(lap)
base = rounded_box('Laptop Unterteil', (LW, LD, 0.014), (0, 0, 0.007), alu, bevel=0.005)
base.parent = lap
kb = T.box('Tastatur', (0.272, 0.108, 0.0012), loc=(0, 0.036, 0.0142), mat=keys_m)
kb.parent = lap
tp = T.box('Trackpad', (0.118, 0.074, 0.0008), loc=(0, -0.06, 0.0141), mat=pad_m)
tp.parent = lap
# Deckel um das Scharnier aufgeklappt (Außenseite zeigt nach hinten)
hinge = bpy.data.objects.new('Scharnier', None)
s.collection.objects.link(hinge)
hinge.location = (0, LD / 2 - 0.004, 0.015)
hinge.parent = lap
lid = rounded_box('Deckel', (LW, LD, 0.006), (0, -LD / 2, 0.003), alu, bevel=0.0035)
lid.parent = hinge
scr = T.box('Bildschirm', (LW - 0.012, LD - 0.014, 0.0008), loc=(0, -LD / 2 + 0.002, -0.0003), mat=screen_m)
scr.parent = hinge
hinge.rotation_euler = (math.radians(-108), 0, 0)

# ---------------------------------------------------------------- Notizbuch, aufgeschlagen, leere Linien
page = bpy.data.materials.new('Seite')
nt = page.node_tree
p = nt.nodes.get('Principled BSDF')
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
nt.links.new(tc.outputs['Object'], sep.inputs[0])
mth = nt.nodes.new('ShaderNodeMath'); mth.operation = 'DIVIDE'; mth.inputs[1].default_value = 0.0075
nt.links.new(sep.outputs[1], mth.inputs[0])
fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
nt.links.new(mth.outputs[0], fr.inputs[0])
rp = nt.nodes.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].position = 0.0; rp.color_ramp.elements[0].color = T.srgb('#B8BFCB')
rp.color_ramp.elements[1].position = 0.07; rp.color_ramp.elements[1].color = T.srgb('#EEECE6')
nt.links.new(fr.outputs[0], rp.inputs[0])
nt.links.new(rp.outputs[0], p.inputs['Base Color'])
p.inputs['Roughness'].default_value = 0.8
p.inputs['Sheen Weight'].default_value = 0.2
cover = T.mat_principled('Einband', '#2E3038', rough=0.7)
nb = bpy.data.objects.new('Notizbuch', None)
s.collection.objects.link(nb)
nb.location = (0.39, -0.06, 0)
nb.rotation_euler = (0, 0, math.radians(-7))
c1 = rounded_box('Einband', (0.31, 0.218, 0.004), (0, 0, 0.002), cover, bevel=0.0015)
c1.parent = nb
for sx in (-1, 1):
    # Seiten mit leichter Wölbung zur Mitte hin
    bm = bmesh.new()
    nx_, ny_ = 24, 2
    vs = []
    for j in range(ny_ + 1):
        row = []
        for i in range(nx_ + 1):
            u = i / nx_
            x = sx * (0.004 + u * 0.143)
            z = 0.0105 - 0.006 * (1 - u) ** 3 - 0.0015 * u ** 2
            y = -0.102 + 0.204 * j / ny_
            row.append(bm.verts.new((x, y, z)))
        vs.append(row)
    for j in range(ny_):
        for i in range(nx_):
            f = [vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]]
            bm.faces.new(f if sx > 0 else f[::-1])
    pg = T.from_bmesh(f'Seiten {sx}', bm, page, smooth=True)
    pg.parent = nb
    edge = T.box(f'Seitenschnitt {sx}', (0.143, 0.204, 0.006), loc=(sx * 0.0755, 0, 0.0065), mat=T.mat_principled('Schnitt', '#E2DFD6', rough=0.9))
    edge.parent = nb
# Stift auf dem Notizbuch
pen_m = T.mat_principled('Stift', '#1C1D22', rough=0.35, coat=0.4)
clip_m = T.mat_principled('Clip', '#A9ACB2', rough=0.25, metal=1.0)
pen = drone.tube('Stift', Vector((0, 0, 0)), Vector((0.142, 0, 0)), 0.0048, 0.0048, mat=pen_m)
pen.location = (0.43, -0.12, 0.0165)
pen.rotation_euler = (0, 0, math.radians(68))
tip = drone.tube('Spitze', Vector((0.142, 0, 0)), Vector((0.158, 0, 0)), 0.0046, 0.0046, mat=clip_m, taper=0.15)
tip.parent = pen
clip = T.box('Clip', (0.045, 0.0025, 0.002), loc=(0.02, 0, 0.0052), mat=clip_m)
clip.parent = pen

# ---------------------------------------------------------------- Kaffeetasse
cer = T.mat_principled('Keramik', '#E6E4DF', rough=0.28, spec=0.5, coat=0.3, coat_rough=0.1)
cof = T.mat_principled('Kaffee', '#2B1E17', rough=0.06, spec=0.6)
prof = [(0.0, 0.0), (0.036, 0.0), (0.0405, 0.004), (0.042, 0.02), (0.0425, 0.09), (0.0435, 0.096), (0.0395, 0.097),
        (0.0385, 0.09), (0.038, 0.012), (0.0, 0.010)]
mug = T.lathe('Tasse', prof, segs=96, mat=cer)
mug.location = (0.26, -0.33, 0)
liq = T.lathe('Kaffee', [(0.0, 0.078), (0.0383, 0.078)], segs=96, mat=cof)
liq.parent = mug
hd = drone.ellipse_torus('Henkel', 0.026, 0.0065, 0.0075, segs=64, k=16, mat=cer, a0=-math.pi / 2 - 0.25,
                         a1=math.pi / 2 + 0.25)
hd.rotation_euler = (math.radians(90), 0, 0)
hd.location = (0.0405, 0, 0.052)
hd.parent = mug
mug.rotation_euler = (0, 0, math.radians(200))

# ---------------------------------------------------------------- Akku und Drohne
bat_m = T.mat_principled('Akku', '#3A3B42', rough=0.42, spec=0.5)
cap_m = T.mat_principled('Akku Kappe', '#6A45D6', rough=0.45)
bat = rounded_box('Akku', (0.165, 0.082, 0.044), (-0.30, -0.27, 0.022), bat_m, bevel=0.008, rot=(0, 0, math.radians(14)))
capo = rounded_box('Akku Griff', (0.022, 0.07, 0.012), (0.07, 0, 0.026), cap_m, bevel=0.003)
capo.parent = bat
d = drone.build(rotor='static', rotor_phase=25)
d.location = (-0.58, -0.42, 0.1015)
d.rotation_euler = (0, 0, math.radians(-28))

# ---------------------------------------------------------------- Kamera
if cam_name == 'auswertung':
    tgt = Vector((-0.12, -0.12, 0.07))
    cam = T.camera(s, (0.10, 0.70, 0.62), tgt, lens=36, dof=0, fstop=4.0)
    cam.data.dof.focus_distance = (Vector((0.0, 0.17, 0.12)) - Vector((0.10, 0.70, 0.62))).length
else:
    tgt = Vector((0.08, -0.12, 0.0))
    cam = T.camera(s, (0.08, -0.121, 1.0), tgt, lens=35)
    cam.rotation_euler = (0, 0, math.radians(0))

t = time.time()
T.render(s, f'{T.RAW}/tisch-{cam_name}.png')
print('RENDERZEIT', cam_name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/tisch-{cam_name}.blend')
