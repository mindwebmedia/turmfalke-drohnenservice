"""Gemeinsame Bausteine für die 3D Renderings von Turmfalke Drohnenservice (Blender 5.3 als Python Modul).

Inhalt: Szene zurücksetzen, Render Einstellungen, Materialien, Dunst als Node Gruppe,
Himmel, Studio, Hilfen für Meshes. Die Drohne steht in drone.py, Landschaft und Gebäude in world.py.
"""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix, Euler

RAW = os.environ.get('TF_RAW', '/home/claude/company/04_images/renders/raw')
BLEND = '/home/claude/company/04_images/renders/blend'


# ---------------------------------------------------------------- Farben

def srgb(h):
    """Hex in lineare RGBA Werte."""
    h = h.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1.0)


NACHT = '#171234'
ULTRA = '#502FB0'
ULTRA_HELL = '#7552DB'
PAPIER = '#F4F3FB'
GRAFIT = '#34343C'


# ---------------------------------------------------------------- Szene

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    return s


def render_settings(s, w, h, samples=64, threshold=0.02, bounces=6, look='AgX - Medium High Contrast', exposure=0.0):
    c = s.cycles
    c.device = 'CPU'
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = threshold
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    try:
        c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        c.denoising_prefilter = 'ACCURATE'
        c.denoising_quality = 'HIGH'
    except Exception:
        pass
    c.max_bounces = bounces
    c.diffuse_bounces = 3
    c.glossy_bounces = 3
    c.transmission_bounces = 6
    c.transparent_max_bounces = 8
    c.volume_bounces = 0
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.blur_glossy = 1.0
    c.sample_clamp_indirect = 8.0
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.render.resolution_percentage = 100
    s.render.threads_mode = 'AUTO'
    s.render.film_transparent = False
    s.view_settings.view_transform = 'AgX'
    try:
        s.view_settings.look = look
    except Exception:
        s.view_settings.look = 'None'
    s.view_settings.exposure = exposure
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_depth = '16'
    s.render.image_settings.color_mode = 'RGB'


def render(s, path):
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def save_blend(path):
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)


def camera(s, loc, target, lens=50, sensor=36, dof=None, fstop=2.8, name='Kamera', shift=(0, 0)):
    cam = bpy.data.cameras.new(name)
    cam.lens = lens
    cam.sensor_width = sensor
    cam.clip_start = 0.01
    cam.clip_end = 20000
    cam.shift_x, cam.shift_y = shift
    ob = bpy.data.objects.new(name, cam)
    s.collection.objects.link(ob)
    ob.location = Vector(loc)
    d = Vector(target) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if dof is not None:
        cam.dof.use_dof = True
        cam.dof.focus_distance = dof if dof > 0 else d.length
        cam.dof.aperture_fstop = fstop
    s.camera = ob
    return ob


def aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- Meshes

def link(ob, coll=None):
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


def mesh_object(name, verts, faces, mat=None, smooth=True, coll=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    if mat:
        me.materials.append(mat)
    link(ob, coll)
    return ob


def from_bmesh(name, bm, mat=None, smooth=True, coll=None, sharp_angle=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
        if sharp_angle:
            me.set_sharp_from_angle(angle=math.radians(sharp_angle))
    ob = bpy.data.objects.new(name, me)
    if mat:
        me.materials.append(mat)
    link(ob, coll)
    return ob


def bevel(ob, width, segments=4, angle=40, harden=True):
    m = ob.modifiers.new('Fase', 'BEVEL')
    m.width = width
    m.segments = segments
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angle)
    m.harden_normals = harden
    m.miter_outer = 'MITER_ARC'
    return m


def subsurf(ob, levels=2):
    m = ob.modifiers.new('Glatt', 'SUBSURF')
    m.levels = levels
    m.render_levels = levels
    return m


def cylinder_bm(r, depth, segs=48, cap=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=segs, radius1=r, radius2=r, depth=depth)
    return bm


def rounded_puck(name, r, h, round_r, segs=96, rings=8, mat=None, coll=None, top_bulge=0.0):
    """Rotationskörper: Scheibe mit gerundeter Kante (Profil aus Viertelkreisen)."""
    prof = []  # (radius, z) von unten Mitte nach oben Mitte
    prof.append((0.0, -h / 2))
    for i in range(rings + 1):
        a = -math.pi / 2 + (math.pi / 2) * i / rings
        prof.append((r - round_r + round_r * math.cos(a), -h / 2 + round_r + round_r * math.sin(a)))
    for i in range(rings + 1):
        a = (math.pi / 2) * i / rings
        prof.append((r - round_r + round_r * math.cos(a), h / 2 - round_r + round_r * math.sin(a)))
    # leichte Wölbung oben
    n_top = 6
    for i in range(1, n_top + 1):
        t = i / n_top
        rr = (r - round_r) * (1 - t)
        prof.append((rr, h / 2 + top_bulge * (1 - (rr / max(r - round_r, 1e-6)) ** 2)))
    return lathe(name, prof, segs, mat, coll)


def lathe(name, prof, segs=96, mat=None, coll=None, smooth=True):
    """Rotationskörper um Z aus Profil [(radius, z)], Pole bei radius 0."""
    verts, faces = [], []
    idx = []
    for (rr, z) in prof:
        if rr < 1e-7:
            idx.append([len(verts)])
            verts.append((0, 0, z))
        else:
            row = []
            for j in range(segs):
                a = 2 * math.pi * j / segs
                row.append(len(verts))
                verts.append((rr * math.cos(a), rr * math.sin(a), z))
            idx.append(row)
    for k in range(len(idx) - 1):
        A, B = idx[k], idx[k + 1]
        if len(A) == 1 and len(B) > 1:
            for j in range(segs):
                faces.append((A[0], B[(j + 1) % segs], B[j]))
        elif len(B) == 1 and len(A) > 1:
            for j in range(segs):
                faces.append((A[j], A[(j + 1) % segs], B[0]))
        elif len(A) > 1 and len(B) > 1:
            for j in range(segs):
                faces.append((A[j], A[(j + 1) % segs], B[(j + 1) % segs], B[j]))
    return mesh_object(name, verts, faces, mat, smooth, coll)


def box(name, size, loc=(0, 0, 0), mat=None, coll=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    ob = from_bmesh(name, bm, mat, smooth=False, coll=coll)
    ob.location = loc
    ob.rotation_euler = rot
    return ob


# ---------------------------------------------------------------- Materialien

def _bsdf(m):
    return m.node_tree.nodes.get('Principled BSDF')


def mat_principled(name, color, rough=0.5, metal=0.0, spec=0.5, coat=0.0, coat_rough=0.1, sheen=0.0,
                   transmission=0.0, ior=1.45, thin_film=0.0, emission=None, emission_strength=0.0):
    m = bpy.data.materials.new(name)
    p = _bsdf(m)
    p.inputs['Base Color'].default_value = srgb(color) if isinstance(color, str) else color
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = coat_rough
    p.inputs['Sheen Weight'].default_value = sheen
    p.inputs['Transmission Weight'].default_value = transmission
    p.inputs['IOR'].default_value = ior
    if thin_film:
        p.inputs['Thin Film Thickness'].default_value = thin_film
        p.inputs['Thin Film IOR'].default_value = 1.38
    if emission:
        p.inputs['Emission Color'].default_value = srgb(emission)
        p.inputs['Emission Strength'].default_value = emission_strength
    return m


def node(nt, typ, loc=(0, 0), **props):
    n = nt.nodes.new(typ)
    n.location = loc
    for k, v in props.items():
        setattr(n, k, v)
    return n


def inp(n, name, typ=None):
    """Eingang nach Name, bei Dubletten der erste aktive."""
    for s in n.inputs:
        if s.name == name and s.enabled and (typ is None or s.type == typ):
            return s
    for s in n.inputs:
        if s.name == name:
            return s
    raise KeyError(name)


def out(n, name, typ=None):
    for s in n.outputs:
        if s.name == name and s.enabled and (typ is None or s.type == typ):
            return s
    for s in n.outputs:
        if s.name == name:
            return s
    raise KeyError(name)


# ---------------------------------------------------------------- Dunst (Luftperspektive)

HAZE = {'color': (0.75, 0.80, 0.90, 1), 'dist': 1500.0, 'ground_color': (0.85, 0.87, 0.92, 1), 'ground_h': 0.0,
        'ground_falloff': 12.0, 'ground_amount': 0.0, 'max': 0.85}


def haze_group():
    """Node Gruppe: Shader rein, Shader mit Dunst raus. Faktor aus Abstand zur Kamera und Höhe über Grund."""
    if 'Dunst' in bpy.data.node_groups:
        return bpy.data.node_groups['Dunst']
    g = bpy.data.node_groups.new('Dunst', 'ShaderNodeTree')
    g.interface.new_socket('Shader', in_out='INPUT', socket_type='NodeSocketShader')
    g.interface.new_socket('Shader', in_out='OUTPUT', socket_type='NodeSocketShader')
    nt = g
    gi = node(nt, 'NodeGroupInput', (-900, 0))
    go = node(nt, 'NodeGroupOutput', (600, 0))
    cam = node(nt, 'ShaderNodeCameraData', (-900, -200))
    # Abstandsdunst: 1 - exp(-d / dist)
    div = node(nt, 'ShaderNodeMath', (-700, -200), operation='DIVIDE')
    nt.links.new(out(cam, 'View Distance'), div.inputs[0])
    div.inputs[1].default_value = HAZE['dist']
    div.label = 'dist'
    neg = node(nt, 'ShaderNodeMath', (-550, -200), operation='MULTIPLY')
    nt.links.new(div.outputs[0], neg.inputs[0]); neg.inputs[1].default_value = -1.0
    ex = node(nt, 'ShaderNodeMath', (-400, -200), operation='EXPONENT')
    nt.links.new(neg.outputs[0], ex.inputs[0])
    one = node(nt, 'ShaderNodeMath', (-250, -200), operation='SUBTRACT')
    one.inputs[0].default_value = 1.0
    nt.links.new(ex.outputs[0], one.inputs[1])
    # Bodennebel: Höhe über ground_h
    geo = node(nt, 'ShaderNodeNewGeometry', (-900, -500))
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-700, -500))
    nt.links.new(out(geo, 'Position'), sep.inputs[0])
    sub = node(nt, 'ShaderNodeMath', (-550, -500), operation='SUBTRACT')
    nt.links.new(sep.outputs[2], sub.inputs[0]); sub.inputs[1].default_value = HAZE['ground_h']; sub.label = 'ground_h'
    d2 = node(nt, 'ShaderNodeMath', (-400, -500), operation='DIVIDE')
    nt.links.new(sub.outputs[0], d2.inputs[0]); d2.inputs[1].default_value = HAZE['ground_falloff']; d2.label = 'falloff'
    n2 = node(nt, 'ShaderNodeMath', (-250, -500), operation='MULTIPLY')
    nt.links.new(d2.outputs[0], n2.inputs[0]); n2.inputs[1].default_value = -1.0
    e2 = node(nt, 'ShaderNodeMath', (-100, -500), operation='EXPONENT', use_clamp=True)
    nt.links.new(n2.outputs[0], e2.inputs[0])
    # Bodennebel wächst mit Abstand (Sichtstrecke durch die Nebelschicht)
    d3 = node(nt, 'ShaderNodeMath', (-100, -700), operation='DIVIDE')
    nt.links.new(out(cam, 'View Distance'), d3.inputs[0]); d3.inputs[1].default_value = 400.0; d3.label = 'gdist'
    c3 = node(nt, 'ShaderNodeMath', (50, -700), operation='MINIMUM')
    nt.links.new(d3.outputs[0], c3.inputs[0]); c3.inputs[1].default_value = 1.0
    m2 = node(nt, 'ShaderNodeMath', (50, -500), operation='MULTIPLY')
    nt.links.new(e2.outputs[0], m2.inputs[0]); nt.links.new(c3.outputs[0], m2.inputs[1])
    m3 = node(nt, 'ShaderNodeMath', (200, -500), operation='MULTIPLY')
    nt.links.new(m2.outputs[0], m3.inputs[0]); m3.inputs[1].default_value = HAZE['ground_amount']; m3.label = 'ground_amount'
    # Summe begrenzen
    add = node(nt, 'ShaderNodeMath', (300, -300), operation='ADD')
    nt.links.new(one.outputs[0], add.inputs[0]); nt.links.new(m3.outputs[0], add.inputs[1])
    mx = node(nt, 'ShaderNodeMath', (420, -300), operation='MINIMUM')
    nt.links.new(add.outputs[0], mx.inputs[0]); mx.inputs[1].default_value = HAZE['max']; mx.label = 'max'
    # Farbe: Mischung aus Fernfarbe und Bodenfarbe
    mixc = node(nt, 'ShaderNodeMix', (300, -100), data_type='RGBA')
    mixc.label = 'farbe'
    nt.links.new(m2.outputs[0], inp(mixc, 'Factor', 'VALUE'))
    inp(mixc, 'A', 'RGBA').default_value = HAZE['color']
    inp(mixc, 'B', 'RGBA').default_value = HAZE['ground_color']
    em = node(nt, 'ShaderNodeEmission', (420, -100))
    nt.links.new(out(mixc, 'Result', 'RGBA'), em.inputs[0])
    em.inputs[1].default_value = 1.0
    em.label = 'emission'
    ms = node(nt, 'ShaderNodeMixShader', (600, 100))
    nt.links.new(mx.outputs[0], ms.inputs[0])
    nt.links.new(gi.outputs[0], ms.inputs[1])
    nt.links.new(em.outputs[0], ms.inputs[2])
    nt.links.new(ms.outputs[0], go.inputs[0])
    go.location = (800, 0)
    return g


def set_haze(color=None, dist=None, ground_color=None, ground_h=None, falloff=None, ground_amount=None, mx=None,
             strength=None, gdist=None):
    g = haze_group()
    for n in g.nodes:
        if n.label == 'dist' and dist is not None:
            n.inputs[1].default_value = dist
        if n.label == 'ground_h' and ground_h is not None:
            n.inputs[1].default_value = ground_h
        if n.label == 'falloff' and falloff is not None:
            n.inputs[1].default_value = falloff
        if n.label == 'ground_amount' and ground_amount is not None:
            n.inputs[1].default_value = ground_amount
        if n.label == 'max' and mx is not None:
            n.inputs[1].default_value = mx
        if n.label == 'gdist' and gdist is not None:
            n.inputs[1].default_value = gdist
        if n.label == 'farbe':
            if color is not None:
                inp(n, 'A', 'RGBA').default_value = color
            if ground_color is not None:
                inp(n, 'B', 'RGBA').default_value = ground_color
        if n.label == 'emission' and strength is not None:
            n.inputs[1].default_value = strength


def add_haze(m):
    """Hängt den Dunst an das Material (zwischen Shader und Ausgang)."""
    nt = m.node_tree
    outn = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
    if not outn.inputs['Surface'].links:
        return m
    src = outn.inputs['Surface'].links[0].from_socket
    gn = nt.nodes.new('ShaderNodeGroup')
    gn.node_tree = haze_group()
    gn.location = (outn.location.x - 10, outn.location.y - 200)
    nt.links.new(src, gn.inputs[0])
    nt.links.new(gn.outputs[0], outn.inputs['Surface'])
    return m


# ---------------------------------------------------------------- Welt

def sky_world(s, sun_elev=12, sun_rot=120, strength=0.1, air=1.0, aerosol=1.5, ozone=1.0, altitude=200, sun_disc=True,
              sun_size=1.2, sun_intensity=1.0, tint=None):
    w = bpy.data.worlds.new('Himmel')
    s.world = w
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    sky = node(nt, 'ShaderNodeTexSky', (-400, 0))
    sky.sky_type = 'MULTIPLE_SCATTERING'
    sky.sun_elevation = math.radians(sun_elev)
    sky.sun_rotation = math.radians(sun_rot)
    sky.air_density = air
    sky.aerosol_density = aerosol
    sky.ozone_density = ozone
    sky.altitude = altitude
    sky.sun_disc = sun_disc
    sky.sun_size = math.radians(sun_size)
    sky.sun_intensity = sun_intensity
    bg = node(nt, 'ShaderNodeBackground', (0, 0))
    o = node(nt, 'ShaderNodeOutputWorld', (300, 0))
    last = sky.outputs[0]
    if tint:
        mixn = node(nt, 'ShaderNodeMix', (-150, 0), data_type='RGBA', blend_type='MULTIPLY')
        inp(mixn, 'Factor', 'VALUE').default_value = 1.0
        nt.links.new(last, inp(mixn, 'A', 'RGBA'))
        inp(mixn, 'B', 'RGBA').default_value = tint
        last = out(mixn, 'Result', 'RGBA')
    nt.links.new(last, bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs[0], o.inputs[0])
    return w, sky


def sun_light(s, elev, rot, strength=3.0, angle=1.0, color=(1, 0.96, 0.9, 1)):
    """Sonne passend zum Himmel: Höhe und Drehung in Grad wie beim Sky Texture Node."""
    l = bpy.data.lights.new('Sonne', 'SUN')
    l.energy = strength
    l.angle = math.radians(angle)
    l.color = color[:3]
    ob = bpy.data.objects.new('Sonne', l)
    link(ob)
    e, r = math.radians(elev), math.radians(rot)
    # gemessen am Panorama: Drehung 0 = Sonne Richtung +Y, 90 Grad = Richtung +X
    d = Vector((math.cos(e) * math.sin(r), math.cos(e) * math.cos(r), math.sin(e)))
    ob.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    return ob


def flat_world(s, color, strength=1.0):
    w = bpy.data.worlds.new('Studio')
    s.world = w
    nt = w.node_tree
    bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Color'].default_value = srgb(color) if isinstance(color, str) else color
    bg.inputs['Strength'].default_value = strength
    o = [n for n in nt.nodes if n.type == 'OUTPUT_WORLD']
    o = o[0] if o else nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(bg.outputs[0], o.inputs[0])
    return w


def area_light(name, loc, target, size, energy, color=(1, 1, 1), shape='RECTANGLE', size_y=None, spread=180):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape = shape
    l.size = size
    if size_y is not None:
        l.size_y = size_y
    l.energy = energy
    l.color = color
    l.spread = math.radians(spread)
    ob = bpy.data.objects.new(name, l)
    link(ob)
    ob.location = Vector(loc)
    aim(ob, target)
    return ob


def cyclorama(name, mat, width=12, depth=8, height=6, radius=2.0, segs=48):
    """Hohlkehle: Boden geht in einem Bogen in die Rückwand über (Rückwand bei +Y)."""
    prof = []
    floor_end = depth - radius
    for i in range(40):
        prof.append((-depth + (floor_end + depth) * i / 39, 0.0))
    for i in range(1, segs + 1):
        a = -math.pi / 2 + (math.pi / 2) * i / segs
        prof.append((floor_end + radius * math.cos(a), radius + radius * math.sin(a)))
    for i in range(1, 16):
        prof.append((depth, radius + (height - radius) * i / 15))
    nx = 80
    verts, faces = [], []
    for ix in range(nx + 1):
        x = -width / 2 + width * ix / nx
        for (y, z) in prof:
            verts.append((x, y, z))
    n = len(prof)
    for ix in range(nx):
        for k in range(n - 1):
            a = ix * n + k
            faces.append((a, a + 1, a + n + 1, a + n))
    ob = mesh_object(name, verts, faces, mat, smooth=True)
    return ob
