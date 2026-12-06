"""Produktbilder der eigenen Drohne. Aufruf: python3 shot_drone.py <variante> [prozent] [samples]
Varianten: hell, dunkel, gondel, draufsicht
"""
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import tflib as T
import drone

var = sys.argv[1] if len(sys.argv) > 1 else 'hell'
pct = int(sys.argv[2]) if len(sys.argv) > 2 else 100
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 96

s = T.reset()


def floor_mat(color, rough=0.85, spec=0.3, coat=0.0):
    return T.mat_principled('Hintergrund', color, rough=rough, spec=spec, coat=coat, coat_rough=0.25)


def cam_orbit(az, el, dist, target, lens, **kw):
    a, e = math.radians(az), math.radians(el)
    t = Vector(target)
    loc = t + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    return T.camera(s, loc, t, lens=lens, **kw)


BG = bpy.data.collections.new('Hintergrund')
s.collection.children.link(BG)


def backdrop(color, rough=0.85, spec=0.3, coat=0.0, glossy=False, plane=False):
    """Hohlkehle in eigener Sammlung. Ohne Spiegelung in glänzenden Flächen (Studio Trick)."""
    m = floor_mat(color, rough, spec, coat)
    if plane:
        ob = T.box('Boden', (30, 30, 0.1), (0, 0, -0.05), m, coll=BG)
    else:
        ob = T.cyclorama('Hohlkehle', m, width=16, depth=7, height=7, radius=2.6)
        s.collection.objects.unlink(ob)
        BG.objects.link(ob)
    ob.visible_glossy = glossy
    ob.visible_transmission = False
    return ob


def bg_light(*a, **kw):
    """Licht nur für den Hintergrund (Light Linking)."""
    ob = T.area_light(*a, **kw)
    ob.light_linking.receiver_collection = BG
    return ob


def fg_light(*a, **kw):
    """Licht nur für die Drohne: wirft keinen Schein auf den Hintergrund."""
    ob = T.area_light(*a, **kw)
    ob.light_linking.receiver_collection = FG
    return ob


FG = bpy.data.collections.new('Drohne')
s.collection.children.link(FG)


if var == 'hell':
    W, H = 1800, 1200
    T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Medium High Contrast', exposure=0.0)
    T.flat_world(s, '#8E8CA0', 0.10)
    bd = backdrop('#F2F1FA')
    bd.location.z = -1.2
    root = drone.build(coll=FG, rotor_phase=10)
    root.location = (0, 0, 0.62)
    root.rotation_euler = (math.radians(-11), math.radians(2), math.radians(180 - 26))
    cam = cam_orbit(0, -3.0, 2.05, (0.0, 0.0, 0.60), 85)
    T.area_light('Haupt', (-2.2, -2.0, 2.6), (0, 0, 0.6), 2.6, 200, color=(1.0, 0.985, 0.97))
    T.area_light('Streifen oben', (0.0, -0.9, 2.4), (0, 0, 0.6), 0.35, 110, size_y=3.2)
    T.area_light('Aufheller', (2.6, -1.4, 0.9), (0, 0, 0.6), 2.0, 40, color=(0.97, 0.97, 1.0))
    T.area_light('Unten', (0.0, -1.6, -0.2), (0, 0, 0.55), 1.6, 18)
    fg_light('Kante links', (-1.6, 1.8, 1.3), (0, 0, 0.6), 0.6, 90, size_y=2.0)
    fg_light('Kante rechts', (1.7, 1.6, 1.1), (0, 0, 0.6), 0.6, 80, size_y=2.0)
    bg_light('Wand', (0, 0.6, -0.9), (0, 4.0, 1.2), 5.0, 1150)
    bg_light('Boden', (0, -1.0, 3.0), (0, 2.5, -0.6), 5.0, 160)

elif var == 'dunkel':
    W, H = 1800, 1200
    T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Medium High Contrast', exposure=0.0)
    T.flat_world(s, '#0B0918', 0.05)
    backdrop('#18132F', rough=0.28, spec=0.5, coat=0.5, glossy=False)
    root = drone.build(coll=FG, rotor_phase=12)
    root.location = (0, 0, 0.105)
    root.rotation_euler = (0, 0, math.radians(180 + 34))
    cam = cam_orbit(-16, 31, 2.0, (0.03, 0.0, 0.04), 70)
    T.area_light('Oben', (0.0, 0.2, 2.4), (0, 0, 0.1), 1.6, 70, color=(0.92, 0.9, 1.0))
    T.area_light('Streifen', (-0.4, -1.1, 1.9), (0, 0, 0.1), 0.3, 55, size_y=2.6)
    fg_light('Kante links', (-2.0, 1.5, 0.7), (0, 0, 0.1), 0.5, 260, size_y=2.4, color=(0.8, 0.75, 1.0))
    fg_light('Kante rechts', (2.1, 1.3, 0.6), (0, 0, 0.1), 0.5, 220, size_y=2.4, color=(0.88, 0.85, 1.0))
    T.area_light('Haupt', (-1.5, -2.0, 1.6), (0, 0, 0.1), 1.4, 45, color=(1.0, 0.98, 0.96))
    bg_light('Schein', (0, 1.6, 2.6), (0, 2.4, 0.6), 2.2, 70, color=(0.82, 0.78, 1.0))

elif var == 'gondel':
    W, H = 1600, 1200
    T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Medium High Contrast', exposure=0.0)
    T.flat_world(s, '#5E5C70', 0.06)
    backdrop('#E7E5F2')
    root = drone.build(coll=FG, rotor_phase=25)
    root.location = (0, 0, 0.55)
    root.rotation_euler = (0, 0, math.radians(180 - 18))
    gz = 0.55 - 0.060
    tgt = Vector((0.0, 0.0, gz)) + Vector((math.sin(math.radians(-18)) * 0.02, -0.02, 0.004))
    cam = cam_orbit(-30, -7, 0.66, tgt, 105, dof=0, fstop=4.0)
    T.area_light('Haupt', (-1.2, -1.4, 1.6), tgt, 1.4, 80, color=(1.0, 0.985, 0.97))
    for l in (T.area_light('Streifen', (0.5, -1.0, 0.9), tgt, 0.2, 30, size_y=1.6),
              T.area_light('Aufheller', (1.3, -0.9, 0.3), tgt, 1.2, 20),
              T.area_light('Oben', (0.2, 0.3, 2.0), tgt, 1.6, 40),
              fg_light('Kante', (0.9, 1.0, 0.7), tgt, 0.4, 60, size_y=1.5)):
        l.visible_glossy = False
    bg_light('Wand', (0, 1.0, 0.3), (0, 4, 1.6), 3.0, 600)
    bg_light('Boden', (0, -0.5, 2.5), (0, 1.0, 0.0), 3.0, 120)

elif var == 'draufsicht':
    W, H = 1800, 1200
    T.render_settings(s, W * pct // 100, H * pct // 100, samples=spp, look='AgX - Medium High Contrast', exposure=0.0)
    T.flat_world(s, '#9A98AC', 0.08)
    backdrop('#F0EFF8', plane=True)
    root = drone.build(coll=FG, rotor_phase=8)
    root.location = (0, 0, 0.20)
    root.rotation_euler = (0, 0, 0)
    cam = T.camera(s, (0, 0, 6.0), (0, 0, 0), lens=50, name='Kamera')
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 1.22
    cam.rotation_euler = (0, 0, 0)
    T.area_light('Haupt', (-1.3, -1.0, 1.7), (0, 0, 0.2), 0.9, 330, color=(1.0, 0.985, 0.97))
    T.area_light('Aufheller', (2.0, 1.0, 2.4), (0, 0, 0.3), 2.5, 70)
    bg_light('Boden', (0, 0, 3.5), (0, 0, 0), 4.0, 240)

t = time.time()
name = f'drohne-{var}'
T.render(s, f'{T.RAW}/{name}.png')
print('RENDERZEIT', name, round(time.time() - t, 1))
if pct == 100:
    T.save_blend(f'{T.BLEND}/{name}.blend')
