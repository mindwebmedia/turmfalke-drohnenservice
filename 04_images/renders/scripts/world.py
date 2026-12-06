"""Landschaft, Vegetation, Gebäude und Materialien für die Szenen aus Drohnenperspektive."""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
import tflib as T
from tflib import node, inp, out

# ====================================================================== Mesh Baukasten


class MB:
    """Sammelt Flächen mit Material und UV (Meter) und baut daraus ein Objekt."""

    def __init__(self):
        self.verts, self.faces, self.uvs, self.mats = [], [], [], []
        self.matlist = []

    def mi(self, mat):
        if mat not in self.matlist:
            self.matlist.append(mat)
        return self.matlist.index(mat)

    def face(self, pts, mat, uv=None, uv_off=(0, 0)):
        pts = [Vector(p) for p in pts]
        base = len(self.verts)
        self.verts.extend(pts)
        self.faces.append(tuple(range(base, base + len(pts))))
        if uv is None:
            n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
            if n.length < 1e-12 and len(pts) > 3:
                n = (pts[2] - pts[0]).cross(pts[3] - pts[0])
            n.normalize()
            if abs(n.z) > 0.95:
                ua = Vector((1, 0, 0))
            else:
                ua = Vector((0, 0, 1)).cross(n).normalized()
            va = n.cross(ua).normalized()
            uv = [(p.dot(ua) + uv_off[0], p.dot(va) + uv_off[1]) for p in pts]
        self.uvs.append(uv)
        self.mats.append(self.mi(mat))

    def box(self, c, size, mat, R=None, top=None, bottom=False, sides=None):
        c = Vector(c)
        sx, sy, sz = size[0] / 2, size[1] / 2, size[2] / 2
        R = R or Matrix.Identity(3)
        P = lambda x, y, z: c + R @ Vector((x, y, z))
        v = [P(-sx, -sy, -sz), P(sx, -sy, -sz), P(sx, sy, -sz), P(-sx, sy, -sz),
             P(-sx, -sy, sz), P(sx, -sy, sz), P(sx, sy, sz), P(-sx, sy, sz)]
        sm = sides or mat
        self.face([v[4], v[5], v[6], v[7]], top or mat)
        if bottom:
            self.face([v[3], v[2], v[1], v[0]], mat)
        self.face([v[0], v[1], v[5], v[4]], sm)
        self.face([v[1], v[2], v[6], v[5]], sm)
        self.face([v[2], v[3], v[7], v[6]], sm)
        self.face([v[3], v[0], v[4], v[7]], sm)

    def cyl(self, c, r, h, mat, segs=16, top=None, r2=None, cap=True):
        c = Vector(c)
        r2 = r if r2 is None else r2
        for i in range(segs):
            a0, a1 = 2 * math.pi * i / segs, 2 * math.pi * (i + 1) / segs
            p0 = c + Vector((r * math.cos(a0), r * math.sin(a0), 0))
            p1 = c + Vector((r * math.cos(a1), r * math.sin(a1), 0))
            q0 = c + Vector((r2 * math.cos(a0), r2 * math.sin(a0), h))
            q1 = c + Vector((r2 * math.cos(a1), r2 * math.sin(a1), h))
            self.face([p0, p1, q1, q0], mat, uv=[(r * a0, 0), (r * a1, 0), (r * a1, h), (r * a0, h)])
        if cap:
            self.face([c + Vector((r2 * math.cos(2 * math.pi * i / segs), r2 * math.sin(2 * math.pi * i / segs), h)) for i in range(segs)], top or mat)

    def build(self, name, coll=None, smooth=False):
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(v) for v in self.verts], [], self.faces)
        uvl = me.uv_layers.new(name='UVMap')
        li = 0
        for fi, poly in enumerate(me.polygons):
            uv = self.uvs[fi]
            for k, l in enumerate(poly.loop_indices):
                uvl.data[l].uv = uv[k]
            poly.material_index = self.mats[fi]
            poly.use_smooth = smooth
        for m in self.matlist:
            me.materials.append(m)
        me.update()
        ob = bpy.data.objects.new(name, me)
        (coll or bpy.context.scene.collection).objects.link(ob)
        return ob


# ====================================================================== Materialien

_MATS = {}


def _new(name):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    o = node(nt, 'ShaderNodeOutputMaterial', (900, 0))
    p = node(nt, 'ShaderNodeBsdfPrincipled', (500, 0))
    nt.links.new(p.outputs[0], o.inputs['Surface'])
    return m, nt, p


def _uv(nt, scale=(1, 1, 1), loc=(-900, 0)):
    tc = node(nt, 'ShaderNodeTexCoord', loc)
    mp = node(nt, 'ShaderNodeMapping', (loc[0] + 200, loc[1]))
    mp.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['UV'], mp.inputs[0])
    return mp.outputs[0]


def _objco(nt, loc=(-900, -300)):
    tc = node(nt, 'ShaderNodeTexCoord', loc)
    return tc.outputs['Object']


def _noise(nt, vec, scale, detail=4, rough=0.5, loc=(-500, 0)):
    n = node(nt, 'ShaderNodeTexNoise', loc)
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = detail
    n.inputs['Roughness'].default_value = rough
    nt.links.new(vec, n.inputs['Vector'])
    return n


def _ramp(nt, fac, stops, loc=(-200, 0), interp='LINEAR'):
    r = node(nt, 'ShaderNodeValToRGB', loc)
    r.color_ramp.interpolation = interp
    el = r.color_ramp.elements
    while len(el) < len(stops):
        el.new(0.5)
    for e, (pos, col) in zip(el, stops):
        e.position = pos
        e.color = T.srgb(col) if isinstance(col, str) else col
    nt.links.new(fac, r.inputs[0])
    return r


def _bump(nt, h, strength, dist=0.1, loc=(200, -400), normal=None):
    b = node(nt, 'ShaderNodeBump', loc)
    b.inputs['Strength'].default_value = strength
    b.inputs['Distance'].default_value = dist
    nt.links.new(h, b.inputs['Height'])
    if normal is not None:
        nt.links.new(normal, b.inputs['Normal'])
    return b.outputs[0]


def _mixc(nt, fac, a, b, loc=(0, 0), blend='MIX'):
    m = node(nt, 'ShaderNodeMix', loc, data_type='RGBA', blend_type=blend)
    if isinstance(fac, (int, float)):
        inp(m, 'Factor', 'VALUE').default_value = fac
    else:
        nt.links.new(fac, inp(m, 'Factor', 'VALUE'))
    for sock, v in ((inp(m, 'A', 'RGBA'), a), (inp(m, 'B', 'RGBA'), b)):
        if isinstance(v, str):
            sock.default_value = T.srgb(v)
        elif isinstance(v, tuple):
            sock.default_value = v
        else:
            nt.links.new(v, sock)
    return out(m, 'Result', 'RGBA')


def _math(nt, op, a, b=None, loc=(0, 0), clamp=False):
    m = node(nt, 'ShaderNodeMath', loc, operation=op, use_clamp=clamp)
    for i, v in enumerate((a, b)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            m.inputs[i].default_value = v
        else:
            nt.links.new(v, m.inputs[i])
    return m.outputs[0]


def _sep(nt, vec, loc=(0, 0)):
    s = node(nt, 'ShaderNodeSeparateXYZ', loc)
    nt.links.new(vec, s.inputs[0])
    return s.outputs


def finish(m):
    T.add_haze(m)
    return m


def mat_plaster(name='Putz', color='#E8E3D8', var=0.06):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    co = _objco(nt)
    n = _noise(nt, co, 0.8, 6, 0.6)
    col = _ramp(nt, n.outputs['Fac'], [(0.3, _shade(color, -var)), (0.7, _shade(color, var * 0.5))])
    # Schmutzfahnen unten an der Wand
    sz = _sep(nt, co, (-500, -300))
    nt.links.new(col.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.92
    fine = _noise(nt, co, 40, 4, 0.6, (-500, -500))
    nt.links.new(_bump(nt, fine.outputs['Fac'], 0.15, 0.02), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def _shade(hexcol, f):
    h = hexcol.lstrip('#')
    rgb = [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    if f >= 0:
        rgb = [int(c + (255 - c) * f) for c in rgb]
    else:
        rgb = [int(c * (1 + f)) for c in rgb]
    return '#%02X%02X%02X' % tuple(max(0, min(255, c)) for c in rgb)


def mat_tiles(name='Ziegel', base='#8E4A35', var=0.12, row=0.33, width=0.24, slate=False, moss=0.0, frost=0.0):
    """Dachziegel in Reihen (UV: u entlang Traufe, v hangaufwärts, in Metern)."""
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    uv = _uv(nt)
    br = node(nt, 'ShaderNodeTexBrick', (-600, 200))
    br.offset = 0.5
    br.squash = 1.0
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Mortar Size'].default_value = 0.012 if not slate else 0.008
    br.inputs['Mortar Smooth'].default_value = 0.3
    br.inputs['Bias'].default_value = 0.0
    br.inputs['Brick Width'].default_value = width
    br.inputs['Row Height'].default_value = row
    br.inputs['Color1'].default_value = T.srgb(_shade(base, -var))
    br.inputs['Color2'].default_value = T.srgb(_shade(base, var * 0.6))
    br.inputs['Mortar'].default_value = T.srgb(_shade(base, -0.55))
    nt.links.new(uv, br.inputs['Vector'])
    # Schatten der Überlappung: unterer Rand jeder Reihe dunkler
    s = _sep(nt, uv, (-600, -200))
    v = _math(nt, 'DIVIDE', s[1], row, (-450, -200))
    fr = _math(nt, 'FRACT', v, None, (-300, -200))
    sh = _ramp(nt, fr, [(0.0, (0.45, 0.45, 0.45, 1)), (0.22, (1, 1, 1, 1)), (1.0, (0.93, 0.93, 0.93, 1))], (-150, -200))
    col = _mixc(nt, 1.0, br.outputs['Color'], sh.outputs[0], (100, 100), 'MULTIPLY')
    big = _noise(nt, uv, 0.25, 3, 0.5, (-600, 500))
    col = _mixc(nt, big.outputs['Fac'], _shade(base, -0.15), _shade(base, 0.1), (0, 400)) if False else col
    vary = _ramp(nt, big.outputs['Fac'], [(0.35, (0.82, 0.82, 0.82, 1)), (0.65, (1.08, 1.08, 1.08, 1))], (-150, 450))
    col = _mixc(nt, 1.0, col, vary.outputs[0], (250, 250), 'MULTIPLY')
    if moss > 0:
        mn = _noise(nt, uv, 1.5, 6, 0.65, (-600, 800))
        mm = _ramp(nt, mn.outputs['Fac'], [(1 - moss - 0.05, (0, 0, 0, 1)), (1 - moss + 0.08, (1, 1, 1, 1))], (-300, 800))
        col = _mixc(nt, mm.outputs[0], col, '#5D6338', (350, 500))
    if frost > 0:
        # Raureif: fast gleichmäßig, leicht fleckig, Fugen bleiben etwas dunkler
        fn = _noise(nt, uv, 0.35, 3, 0.5, (-600, 1000))
        fm = _ramp(nt, fn.outputs['Fac'], [(0.3, (0.82, 0.82, 0.82, 1)), (0.7, (1.0, 1.0, 1.0, 1))], (-300, 1000))
        fm2 = _math(nt, 'MULTIPLY', fm.outputs[0], min(0.95, frost), (-100, 1000), clamp=True)
        col = _mixc(nt, fm2, col, '#D9DEE6', (450, 600))
    nt.links.new(col, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.55 if not slate else 0.42
    p.inputs['Specular IOR Level'].default_value = 0.45
    hb = _math(nt, 'MULTIPLY', br.outputs['Fac'], 1.0, (0, -400))
    hrow = _math(nt, 'ADD', hb, fr, (100, -450))
    nt.links.new(_bump(nt, hrow, 0.35, 0.03), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_simple(name, color, rough=0.8, metal=0.0, spec=0.5, noise_scale=0.0, noise_amt=0.0, bump=0.0, coat=0.0):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    if noise_scale > 0:
        co = _objco(nt)
        n = _noise(nt, co, noise_scale, 5, 0.55)
        col = _ramp(nt, n.outputs['Fac'], [(0.25, _shade(color, -noise_amt)), (0.75, _shade(color, noise_amt))])
        nt.links.new(col.outputs[0], p.inputs['Base Color'])
        if bump:
            n2 = _noise(nt, co, noise_scale * 20, 4, 0.6, (-500, -500))
            nt.links.new(_bump(nt, n2.outputs['Fac'], bump, 0.05), p.inputs['Normal'])
    else:
        p.inputs['Base Color'].default_value = T.srgb(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec
    p.inputs['Coat Weight'].default_value = coat
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_cladding(name='Trapezblech', color='#B9BCC2', rib=0.25, rough=0.45, metal=0.6):
    """Trapezblech: Rippen entlang v (senkrecht an Wänden), Abstand rib in Metern."""
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    uv = _uv(nt)
    s = _sep(nt, uv, (-650, 0))
    w = _math(nt, 'DIVIDE', s[0], rib, (-500, 0))
    fr = _math(nt, 'FRACT', w, None, (-350, 0))
    prof = _ramp(nt, fr, [(0.0, (0, 0, 0, 1)), (0.15, (1, 1, 1, 1)), (0.5, (1, 1, 1, 1)), (0.65, (0, 0, 0, 1))], (-200, 0))
    co = _objco(nt)
    n = _noise(nt, co, 0.3, 4, 0.5, (-500, 300))
    col = _ramp(nt, n.outputs['Fac'], [(0.3, _shade(color, -0.07)), (0.7, _shade(color, 0.04))], (-200, 300))
    shade = _ramp(nt, fr, [(0.0, (0.86, 0.86, 0.86, 1)), (0.2, (1, 1, 1, 1))], (-200, -250))
    c2 = _mixc(nt, 1.0, col.outputs[0], shade.outputs[0], (100, 200), 'MULTIPLY')
    nt.links.new(c2, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    nt.links.new(_bump(nt, prof.outputs[0], 0.6, 0.02), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_membrane(name='Dachbahn', color='#A7A9AC', seam=2.0):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    uv = _uv(nt)
    s = _sep(nt, uv, (-650, 0))
    w = _math(nt, 'DIVIDE', s[0], seam, (-500, 0))
    fr = _math(nt, 'FRACT', w, None, (-350, 0))
    seamr = _ramp(nt, fr, [(0.0, (0.8, 0.8, 0.8, 1)), (0.025, (1, 1, 1, 1))], (-200, 0))
    co = _objco(nt)
    n = _noise(nt, co, 0.15, 5, 0.6, (-500, 300))
    col = _ramp(nt, n.outputs['Fac'], [(0.3, _shade(color, -0.12)), (0.7, _shade(color, 0.05))], (-200, 300))
    dirt = _noise(nt, co, 0.04, 3, 0.5, (-500, 600))
    dcol = _ramp(nt, dirt.outputs['Fac'], [(0.45, (1, 1, 1, 1)), (0.7, (0.8, 0.8, 0.8, 1))], (-200, 600))
    c2 = _mixc(nt, 1.0, col.outputs[0], seamr.outputs[0], (100, 200), 'MULTIPLY')
    c3 = _mixc(nt, 1.0, c2, dcol.outputs[0], (250, 300), 'MULTIPLY')
    nt.links.new(c3, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.75
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_pv(name='PV Modul', cells=(6, 10)):
    """Solarmodul: UV 0..1 je Modul. Zellen, Zellzwischenräume, Rahmen."""
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    tc = node(nt, 'ShaderNodeTexCoord', (-1000, 0))
    s = _sep(nt, tc.outputs['UV'], (-850, 0))
    # Zellraster
    def grid(axis, n, loc):
        a = _math(nt, 'MULTIPLY', s[axis], n, (loc[0], loc[1]))
        f = _math(nt, 'FRACT', a, None, (loc[0] + 120, loc[1]))
        d = _math(nt, 'SUBTRACT', f, 0.5, (loc[0] + 240, loc[1]))
        ab = _math(nt, 'ABSOLUTE', d, None, (loc[0] + 360, loc[1]))
        return _math(nt, 'GREATER_THAN', ab, 0.47, (loc[0] + 480, loc[1]))
    gu = grid(0, cells[0], (-700, 200))
    gv = grid(1, cells[1], (-700, 0))
    g = _math(nt, 'MAXIMUM', gu, gv, (-100, 100))
    # Rahmen
    def edge(axis, w, loc):
        d = _math(nt, 'SUBTRACT', s[axis], 0.5, loc)
        ab = _math(nt, 'ABSOLUTE', d, None, (loc[0] + 120, loc[1]))
        return _math(nt, 'GREATER_THAN', ab, 0.5 - w, (loc[0] + 240, loc[1]))
    fu = edge(0, 0.025, (-700, -300))
    fv = edge(1, 0.015, (-700, -450))
    fr = _math(nt, 'MAXIMUM', fu, fv, (-300, -350))
    # Grundfarbe mit leichter Streuung je Modul (Objekt Info Zufall reicht nicht, also Rauschen)
    co = _objco(nt, (-1000, 500))
    n = _noise(nt, co, 0.08, 2, 0.5, (-700, 500))
    base = _ramp(nt, n.outputs['Fac'], [(0.35, '#0D1424'), (0.65, '#16213A')], (-400, 500))
    c1 = _mixc(nt, g, base.outputs[0], '#5D6370', (0, 300))
    c2 = _mixc(nt, fr, c1, '#AEB2B8', (150, 200))
    nt.links.new(c2, p.inputs['Base Color'])
    r = _mixc(nt, fr, (0.06, 0.06, 0.06, 1), (0.35, 0.35, 0.35, 1), (150, -100))
    nt.links.new(r, p.inputs['Roughness'])
    met = _math(nt, 'MULTIPLY', fr, 0.9, (150, -250))
    nt.links.new(met, p.inputs['Metallic'])
    p.inputs['Specular IOR Level'].default_value = 0.6
    nt.links.new(_bump(nt, _math(nt, 'MAXIMUM', g, fr, (150, -400)), 0.2, 0.005), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_glass_window(name='Fensterglas'):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    p.inputs['Base Color'].default_value = T.srgb('#1B2129')
    p.inputs['Roughness'].default_value = 0.05
    p.inputs['Specular IOR Level'].default_value = 0.7
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_concrete(name='Beton', color='#B4B2AC', board=0.0):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    co = _objco(nt)
    n = _noise(nt, co, 0.6, 6, 0.6)
    col = _ramp(nt, n.outputs['Fac'], [(0.3, _shade(color, -0.12)), (0.7, _shade(color, 0.06))])
    nt.links.new(col.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.88
    n2 = _noise(nt, co, 25, 4, 0.6, (-500, -500))
    nt.links.new(_bump(nt, n2.outputs['Fac'], 0.2, 0.02), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_ground(name, color, var=0.12, scale=0.3, rough=0.95, bump=0.3, fine=8.0):
    """Boden (Erde, Schotter, Asphalt, Rasen) mit zwei Rauschebenen."""
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    co = _objco(nt)
    n = _noise(nt, co, scale, 6, 0.6)
    n2 = _noise(nt, co, fine, 4, 0.7, (-500, -300))
    col = _ramp(nt, n.outputs['Fac'], [(0.3, _shade(color, -var)), (0.7, _shade(color, var * 0.6))])
    fv = _ramp(nt, n2.outputs['Fac'], [(0.3, (0.88, 0.88, 0.88, 1)), (0.7, (1.06, 1.06, 1.06, 1))], (-200, -300))
    c = _mixc(nt, 1.0, col.outputs[0], fv.outputs[0], (100, 0), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    if bump:
        nt.links.new(_bump(nt, n2.outputs['Fac'], bump, 0.05), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_pavers(name='Pflaster', color='#8E8A84', w=0.2, h=0.1):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    uv = _uv(nt)
    br = node(nt, 'ShaderNodeTexBrick', (-600, 200))
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Brick Width'].default_value = w
    br.inputs['Row Height'].default_value = h
    br.inputs['Mortar Size'].default_value = 0.006
    br.inputs['Color1'].default_value = T.srgb(_shade(color, -0.08))
    br.inputs['Color2'].default_value = T.srgb(_shade(color, 0.06))
    br.inputs['Mortar'].default_value = T.srgb(_shade(color, -0.4))
    nt.links.new(uv, br.inputs['Vector'])
    nt.links.new(br.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.85
    nt.links.new(_bump(nt, br.outputs['Fac'], 0.3, 0.01), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_brick(name='Backstein', color='#8C4B36'):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    uv = _uv(nt)
    br = node(nt, 'ShaderNodeTexBrick', (-600, 200))
    br.inputs['Scale'].default_value = 1.0
    br.inputs['Brick Width'].default_value = 0.25
    br.inputs['Row Height'].default_value = 0.075
    br.inputs['Mortar Size'].default_value = 0.008
    br.inputs['Color1'].default_value = T.srgb(_shade(color, -0.12))
    br.inputs['Color2'].default_value = T.srgb(_shade(color, 0.08))
    br.inputs['Mortar'].default_value = T.srgb('#A89F92')
    nt.links.new(uv, br.inputs['Vector'])
    co = _objco(nt)
    n = _noise(nt, co, 0.3, 4, 0.5)
    v = _ramp(nt, n.outputs['Fac'], [(0.3, (0.8, 0.8, 0.8, 1)), (0.7, (1.05, 1.05, 1.05, 1))])
    c = _mixc(nt, 1.0, br.outputs['Color'], v.outputs[0], (100, 100), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.9
    nt.links.new(_bump(nt, br.outputs['Fac'], 0.25, 0.01), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def mat_water(name='Wasser', color='#3C4A4E'):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    p.inputs['Base Color'].default_value = T.srgb(color)
    p.inputs['Roughness'].default_value = 0.08
    p.inputs['Specular IOR Level'].default_value = 0.6
    co = _objco(nt)
    n = _noise(nt, co, 0.5, 4, 0.5)
    nt.links.new(_bump(nt, n.outputs['Fac'], 0.06, 0.2), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


# ====================================================================== Gelände


def fbm(x, y, scale, octaves=5, seed=0.0):
    return noise.fractal(Vector((x / scale, y / scale, seed)), 1.0, 2.0, octaves, noise_basis='PERLIN_NEW')


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def terrain(name, size, res, hfn, mat, attrs=None, coll=None, center=(0, 0)):
    """Rastergelände. hfn(x, y) -> z. attrs: {name: fn(x, y, z) -> float} als Punktattribute."""
    sx = size if isinstance(size, (int, float)) else size[0]
    sy = size if isinstance(size, (int, float)) else size[1]
    rx = res if isinstance(res, int) else res[0]
    ry = res if isinstance(res, int) else res[1]
    verts = []
    for j in range(ry + 1):
        y = center[1] - sy / 2 + sy * j / ry
        for i in range(rx + 1):
            x = center[0] - sx / 2 + sx * i / rx
            verts.append((x, y, hfn(x, y)))
    faces = []
    for j in range(ry):
        for i in range(rx):
            a = j * (rx + 1) + i
            faces.append((a, a + 1, a + rx + 2, a + rx + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for p in me.polygons:
        p.use_smooth = True
    if attrs:
        for an, fn in attrs.items():
            at = me.attributes.new(an, 'FLOAT', 'POINT')
            at.data.foreach_set('value', [fn(v[0], v[1], v[2]) for v in verts])
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


def mat_land(name='Flur', field_scale=0.0055, palette=None, lawn_mask=True, hedge=True, frost=0.0, seed=0.0,
             forest_floor='#2E3A24', stripes=True, dry=0.0, stripe_amp=(0.93, 1.04), tram=0.0, stretch=1.0):
    """Felder als Voronoi Zellen mit Bearbeitungsstreifen, Hecken an den Rändern, Waldboden über Attribut 'wald',
    Wiese über Attribut 'wiese' (1 = gemähte Wiese)."""
    if name in _MATS:
        return _MATS[name]
    palette = palette or ['#6E8247', '#7D8F52', '#617544', '#A09A64', '#B4AA7A', '#8C7B5A', '#72854C', '#BEB287',
                          '#687E48', '#93805E']
    m, nt, p = _new(name)
    co = _objco(nt, (-1600, 0))
    mp = node(nt, 'ShaderNodeMapping', (-1450, 0))
    mp.inputs['Location'].default_value = (seed * 137.0, seed * 71.0, 0)
    mp.inputs['Scale'].default_value = (1.0, stretch, 1.0)
    nt.links.new(co, mp.inputs[0])
    co2 = mp.outputs[0]
    vor = node(nt, 'ShaderNodeTexVoronoi', (-1200, 300), voronoi_dimensions='2D', feature='F1')
    vor.inputs['Scale'].default_value = field_scale
    vor.inputs['Randomness'].default_value = 0.85
    nt.links.new(co2, vor.inputs['Vector'])
    vore = node(nt, 'ShaderNodeTexVoronoi', (-1200, 0), voronoi_dimensions='2D', feature='DISTANCE_TO_EDGE')
    vore.inputs['Scale'].default_value = field_scale
    vore.inputs['Randomness'].default_value = 0.85
    nt.links.new(co2, vore.inputs['Vector'])
    cs = node(nt, 'ShaderNodeSeparateColor', (-1000, 300))
    nt.links.new(vor.outputs['Color'], cs.inputs[0])
    stops = [(i / len(palette), c) for i, c in enumerate(palette)]
    fieldcol = _ramp(nt, cs.outputs[0], stops, (-800, 400), interp='CONSTANT')
    cellv = _ramp(nt, cs.outputs[2], [(0.0, (0.88, 0.88, 0.88, 1)), (1.0, (1.1, 1.1, 1.1, 1))], (-800, 600))
    fc = _mixc(nt, 1.0, fieldcol.outputs[0], cellv.outputs[0], (-600, 500), 'MULTIPLY')
    # Streifen je Feld in eigener Richtung
    col = fc
    if stripes:
        ang = _math(nt, 'MULTIPLY', cs.outputs[1], 3.1416, (-1000, -300))
        rot = node(nt, 'ShaderNodeVectorRotate', (-800, -300), rotation_type='Z_AXIS')
        nt.links.new(co2, rot.inputs['Vector'])
        nt.links.new(ang, rot.inputs['Angle'])
        wv = node(nt, 'ShaderNodeTexWave', (-600, -300), wave_type='BANDS', bands_direction='X')
        wv.inputs['Scale'].default_value = 0.15
        wv.inputs['Distortion'].default_value = 0.4
        wv.inputs['Detail'].default_value = 2
        nt.links.new(rot.outputs[0], wv.inputs['Vector'])
        lo, hi = stripe_amp
        sr = _ramp(nt, wv.outputs['Fac'], [(0.2, (lo, lo, lo, 1)), (0.8, (hi, hi, hi, 1))], (-400, -300))
        if tram > 0:
            # Fahrgassen: schmale dunkle Linien alle 20 m in Bearbeitungsrichtung
            sx_ = _sep(nt, rot.outputs[0], (-800, -700))
            tw = _math(nt, 'DIVIDE', sx_[0], 20.0, (-650, -700))
            tf = _math(nt, 'FRACT', tw, None, (-500, -700))
            tr = _ramp(nt, tf, [(0.0, (1 - tram, 1 - tram, 1 - tram, 1)), (0.012, (1, 1, 1, 1)), (0.988, (1, 1, 1, 1)),
                                (1.0, (1 - tram, 1 - tram, 1 - tram, 1))], (-350, -700))
            sr_out = _mixc(nt, 1.0, sr.outputs[0], tr.outputs[0], (-250, -600), 'MULTIPLY')
        else:
            sr_out = sr.outputs[0]
        # Stärke der Streifen je Feld
        amt = _ramp(nt, cs.outputs[1], [(0.25, (0, 0, 0, 1)), (0.4, (1, 1, 1, 1))], (-400, -550))
        sm = _mixc(nt, amt.outputs[0], (1, 1, 1, 1), sr_out, (-200, -400))
        col = _mixc(nt, 1.0, col, sm, (-200, 300), 'MULTIPLY')
    # großflächige und feine Variation
    n1 = _noise(nt, co2, 0.012, 5, 0.55, (-800, 700))
    v1 = _ramp(nt, n1.outputs['Fac'], [(0.3, (0.84, 0.84, 0.84, 1)), (0.7, (1.1, 1.1, 1.1, 1))], (-600, 700))
    col = _mixc(nt, 1.0, col, v1.outputs[0], (-50, 400), 'MULTIPLY')
    n2 = _noise(nt, co2, 0.6, 4, 0.6, (-800, 950))
    v2 = _ramp(nt, n2.outputs['Fac'], [(0.3, (0.92, 0.92, 0.92, 1)), (0.7, (1.05, 1.05, 1.05, 1))], (-600, 950))
    col = _mixc(nt, 1.0, col, v2.outputs[0], (50, 450), 'MULTIPLY')
    # Wiese (gemähter Bereich ums Objekt)
    if lawn_mask:
        at = node(nt, 'ShaderNodeAttribute', (-800, 1200), attribute_name='wiese')
        lawn = _ramp(nt, n2.outputs['Fac'], [(0.3, '#5E7540'), (0.7, '#73864A')], (-600, 1200))
        n3 = _noise(nt, co2, 0.07, 4, 0.6, (-800, 1350))
        lv = _ramp(nt, n3.outputs['Fac'], [(0.3, '#8D8C57'), (0.45, (1, 1, 1, 1)), (0.62, (1, 1, 1, 1)), (0.75, '#4E6A38')],
                   (-600, 1350))
        lawn2 = _mixc(nt, 0.35, lawn.outputs[0], lv.outputs[0], (-400, 1300), 'MULTIPLY')
        n4 = _noise(nt, co2, 3.0, 3, 0.7, (-800, 1550))
        lv2 = _ramp(nt, n4.outputs['Fac'], [(0.3, (0.9, 0.9, 0.9, 1)), (0.7, (1.06, 1.06, 1.06, 1))], (-600, 1550))
        lawn3 = _mixc(nt, 1.0, lawn2, lv2.outputs[0], (-250, 1300), 'MULTIPLY')
        col = _mixc(nt, out(at, 'Factor'), col, lawn3, (150, 500))
    # Hecken
    if hedge:
        hm = _ramp(nt, vore.outputs['Distance'], [(0.0, (0.55, 0.55, 0.55, 1)), (0.006, (0, 0, 0, 1))], (-800, 100))
        col = _mixc(nt, hm.outputs[0], col, '#56683A', (250, 400))
    # Waldboden
    atw = node(nt, 'ShaderNodeAttribute', (-800, 1500), attribute_name='wald')
    wm = _ramp(nt, out(atw, 'Factor'), [(0.25, (0, 0, 0, 1)), (0.5, (1, 1, 1, 1))], (-600, 1500))
    col = _mixc(nt, wm.outputs[0], col, forest_floor, (350, 450))
    if frost > 0:
        col = _mixc(nt, frost, col, '#D8DEE6', (420, 450))
    if dry > 0:
        col = _mixc(nt, dry, col, '#B09A66', (440, 450))
    nt.links.new(col, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.95
    p.inputs['Specular IOR Level'].default_value = 0.3 if frost == 0 else 0.5
    nt.links.new(_bump(nt, n2.outputs['Fac'], 0.25, 0.3), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


# ====================================================================== Bäume


def _crown_bm(bm, center, radius, height, lumps=7, seed=0, detail=2, squash=1.0):
    rnd = random.Random(seed)
    for k in range(lumps):
        a = rnd.uniform(0, 2 * math.pi)
        rr = math.sqrt(rnd.uniform(0.0, 1.0)) * 0.68 * radius
        z = rnd.uniform(-0.3, 0.38) * height * (1 - 0.5 * rr / radius)
        r = radius * rnd.uniform(0.26, 0.44)
        geom = bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=r)
        vs = geom['verts']
        off = Vector((center[0] + rr * math.cos(a), center[1] + rr * math.sin(a), center[2] + z))
        for v in vs:
            v.co.z *= squash
            d = noise.noise(v.co * (2.2 / r) + Vector((seed, k, 0)))
            v.co = v.co * (1 + 0.28 * d) + off


def make_trees(coll_name='Bäume', seed=1):
    """Vier Laubbäume, zwei Nadelbäume, zwei Büsche. Gibt die Sammlung zurück (nicht in der Szene verlinkt)."""
    coll = bpy.data.collections.new(coll_name)
    leaf = mat_leaf()
    bark = mat_simple('Rinde', '#4A4036', rough=0.9)
    conif = mat_leaf('Nadeln', '#2C3E2A', '#3B4F33')
    specs = [
        ('Laub A', 'L', 4.2, 9.0, 4.5), ('Laub B', 'L', 3.4, 7.5, 3.6), ('Laub C', 'L', 5.0, 11.0, 5.2),
        ('Laub D', 'L', 2.8, 6.0, 3.0), ('Busch A', 'B', 1.6, 2.2, 1.4), ('Busch B', 'B', 1.2, 1.6, 1.0),
        ('Nadel A', 'N', 3.6, 15.0, 0), ('Nadel B', 'N', 3.0, 12.0, 0),
    ]
    for i, (nm, kind, r, h, ch) in enumerate(specs):
        bm = bmesh.new()
        if kind == 'L':
            _crown_bm(bm, (0, 0, h - ch * 0.6), r * 1.15, ch, lumps=42, seed=seed * 31 + i, detail=2, squash=0.9)
        elif kind == 'B':
            _crown_bm(bm, (0, 0, h * 0.45), r, ch, lumps=9, seed=seed * 31 + i, detail=2, squash=0.75)
        else:
            rnd = random.Random(seed * 17 + i)
            tiers = 6
            for t in range(tiers):
                z0 = h * 0.15 + (h * 0.8) * t / tiers
                rr = r * (1 - t / tiers) ** 0.9 + 0.3
                geom = bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=rr, radius2=0.05, depth=h * 0.3)
                for v in geom['verts']:
                    d = noise.noise(v.co * 0.9 + Vector((i, t, 3)))
                    v.co.x *= 1 + 0.2 * d
                    v.co.y *= 1 + 0.2 * d
                    v.co.z += z0 + h * 0.15
        me = bpy.data.meshes.new(nm)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(conif if kind == 'N' else leaf)
        ob = bpy.data.objects.new(nm, me)
        coll.objects.link(ob)
        if kind != 'B':
            mb = MB()
            mb.cyl((0, 0, 0), 0.22 if kind == 'L' else 0.2, h * (0.55 if kind == 'L' else 0.3), bark, segs=8, r2=0.12)
            tr = mb.build(nm + ' Stamm', coll)
            tr.parent = ob
    return coll


def mat_leaf(name='Laub', c1='#3E5A2C', c2='#6B7F3A'):
    if name in _MATS:
        return _MATS[name]
    m, nt, p = _new(name)
    oi = node(nt, 'ShaderNodeObjectInfo', (-900, 300))
    co = node(nt, 'ShaderNodeTexCoord', (-900, 0)).outputs['Object']
    n = _noise(nt, co, 0.9, 5, 0.65, (-700, 0))
    mixf = _math(nt, 'ADD', out(oi, 'Random'), n.outputs['Fac'], (-500, 200))
    mixf = _math(nt, 'MULTIPLY', mixf, 0.6, (-350, 200))
    col = _ramp(nt, mixf, [(0.2, c1), (0.5, _shade(c1, 0.12)), (0.8, c2)], (-200, 200))
    # Selbstverschattung: nach unten dunkler
    geo = node(nt, 'ShaderNodeNewGeometry', (-900, -300))
    sz = _sep(nt, geo.outputs['Normal'], (-700, -300))
    ao = _ramp(nt, sz[2], [(0.0, (0.45, 0.45, 0.45, 1)), (1.0, (1.0, 1.0, 1.0, 1))], (-500, -300))
    c = _mixc(nt, 1.0, col.outputs[0], ao.outputs[0], (50, 100), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.8
    p.inputs['Specular IOR Level'].default_value = 0.35
    p.inputs['Sheen Weight'].default_value = 0.3
    fine = _noise(nt, co, 1.6, 5, 0.7, (-700, -600))
    cl = _ramp(nt, fine.outputs['Fac'], [(0.35, (0.62, 0.62, 0.62, 1)), (0.6, (1.0, 1.0, 1.0, 1)), (0.8, (1.12, 1.12, 1.12, 1))], (-450, -700))
    c = _mixc(nt, 1.0, c, cl.outputs[0], (150, 0), 'MULTIPLY')
    nt.links.new(c, p.inputs['Base Color'])
    b1 = _bump(nt, fine.outputs['Fac'], 0.9, 0.4, (200, -500))
    fine2 = _noise(nt, co, 6.0, 3, 0.7, (-700, -900))
    nt.links.new(_bump(nt, fine2.outputs['Fac'], 0.4, 0.1, (350, -600), normal=b1), p.inputs['Normal'])
    _MATS[name] = finish(m)
    return _MATS[name]


def scatter(target, coll, density_attr=None, density=0.001, seed=0, scale=(0.75, 1.3), edge=None, name='Streuung',
            pick=None):
    """Geometry Nodes: verteilt Instanzen der Sammlung auf target. Dichte = density * Attribut (optional)
    plus Hecken entlang Voronoi Kanten (edge = dict(scale, width, density)). pick: Liste erlaubter Indizes."""
    ng = bpy.data.node_groups.new(name, 'GeometryNodeTree')
    ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
    gi = node(ng, 'NodeGroupInput', (-1200, 0))
    go = node(ng, 'NodeGroupOutput', (1000, 0))
    dist = node(ng, 'GeometryNodeDistributePointsOnFaces', (-200, 0))
    dist.distribute_method = 'RANDOM'
    ng.links.new(gi.outputs[0], dist.inputs['Mesh'])
    inp(dist, 'Seed').default_value = seed
    dens = None
    if density_attr:
        na = node(ng, 'GeometryNodeInputNamedAttribute', (-900, 0), data_type='FLOAT')
        na.inputs['Name'].default_value = density_attr
        mr = node(ng, 'ShaderNodeMapRange', (-700, 0))
        mr.inputs['From Min'].default_value = 0.42
        mr.inputs['From Max'].default_value = 0.55
        mr.inputs['To Min'].default_value = 0.0
        mr.inputs['To Max'].default_value = density
        ng.links.new(out(na, 'Attribute'), mr.inputs['Value'])
        dens = mr.outputs['Result']
    if edge:
        pos = node(ng, 'GeometryNodeInputPosition', (-1100, -300))
        st = node(ng, 'ShaderNodeVectorMath', (-1030, -300), operation='MULTIPLY')
        st.inputs[1].default_value = (1.0, edge.get('stretch', 1.0), 1.0)
        ng.links.new(pos.outputs[0], st.inputs[0])
        mp = node(ng, 'ShaderNodeVectorMath', (-950, -300), operation='ADD')
        mp.inputs[1].default_value = (edge.get('seed', 0) * 137.0, edge.get('seed', 0) * 71.0, 0)
        ng.links.new(st.outputs[0], mp.inputs[0])
        vo = node(ng, 'ShaderNodeTexVoronoi', (-800, -300), voronoi_dimensions='2D', feature='DISTANCE_TO_EDGE')
        vo.inputs['Scale'].default_value = edge['scale']
        vo.inputs['Randomness'].default_value = 0.85
        ng.links.new(mp.outputs[0], vo.inputs['Vector'])
        mr2 = node(ng, 'ShaderNodeMapRange', (-600, -300))
        mr2.inputs['From Min'].default_value = edge['width'] * edge['scale']
        mr2.inputs['From Max'].default_value = 0.0
        mr2.inputs['To Min'].default_value = 0.0
        mr2.inputs['To Max'].default_value = edge['density']
        ng.links.new(vo.outputs['Distance'], mr2.inputs['Value'])
        # nur manche Kanten bepflanzen
        vc = node(ng, 'ShaderNodeTexNoise', (-800, -600))
        vc.inputs['Scale'].default_value = edge['scale'] * 3
        ng.links.new(mp.outputs[0], vc.inputs['Vector'])
        gt = node(ng, 'ShaderNodeMath', (-600, -600), operation='GREATER_THAN')
        ng.links.new(vc.outputs['Fac'], gt.inputs[0]); gt.inputs[1].default_value = edge.get('keep', 0.45)
        mul = node(ng, 'ShaderNodeMath', (-450, -400), operation='MULTIPLY')
        ng.links.new(mr2.outputs['Result'], mul.inputs[0]); ng.links.new(gt.outputs[0], mul.inputs[1])
        # Hecken nicht im freien Bereich
        if edge.get('mask'):
            na2 = node(ng, 'GeometryNodeInputNamedAttribute', (-600, -800), data_type='FLOAT')
            na2.inputs['Name'].default_value = edge['mask']
            mul2 = node(ng, 'ShaderNodeMath', (-350, -500), operation='MULTIPLY')
            ng.links.new(mul.outputs[0], mul2.inputs[0]); ng.links.new(out(na2, 'Attribute'), mul2.inputs[1])
            mul = mul2
        if dens is not None:
            add = node(ng, 'ShaderNodeMath', (-300, -200), operation='ADD')
            ng.links.new(dens, add.inputs[0]); ng.links.new(mul.outputs[0], add.inputs[1])
            dens = add.outputs[0]
        else:
            dens = mul.outputs[0]
    if dens is None:
        inp(dist, 'Density').default_value = density
    else:
        ng.links.new(dens, inp(dist, 'Density'))
    ci = node(ng, 'GeometryNodeCollectionInfo', (-200, -400))
    ci.inputs['Collection'].default_value = coll
    ci.inputs['Separate Children'].default_value = True
    ci.inputs['Reset Children'].default_value = True
    iop = node(ng, 'GeometryNodeInstanceOnPoints', (300, 0))
    ng.links.new(dist.outputs['Points'], iop.inputs['Points'])
    ng.links.new(ci.outputs[0], iop.inputs['Instance'])
    iop.inputs['Pick Instance'].default_value = True
    rv = node(ng, 'FunctionNodeRandomValue', (0, -300), data_type='FLOAT_VECTOR')
    inp(rv, 'Min', 'VECTOR').default_value = (0, 0, 0)
    inp(rv, 'Max', 'VECTOR').default_value = (0, 0, 6.283)
    inp(rv, 'Seed').default_value = seed + 3
    ng.links.new(out(rv, 'Value', 'VECTOR'), iop.inputs['Rotation'])
    rs = node(ng, 'FunctionNodeRandomValue', (0, -500), data_type='FLOAT')
    inp(rs, 'Min', 'VALUE').default_value = scale[0]
    inp(rs, 'Max', 'VALUE').default_value = scale[1]
    inp(rs, 'Seed').default_value = seed + 7
    ng.links.new(out(rs, 'Value', 'VALUE'), iop.inputs['Scale'])
    ri = node(ng, 'FunctionNodeRandomValue', (0, -700), data_type='INT')
    if pick:
        inp(ri, 'Min', 'INT').default_value = min(pick)
        inp(ri, 'Max', 'INT').default_value = max(pick)
    else:
        inp(ri, 'Min', 'INT').default_value = 0
        inp(ri, 'Max', 'INT').default_value = len(coll.objects) - 1
    inp(ri, 'Seed').default_value = seed + 11
    ng.links.new(out(ri, 'Value', 'INT'), iop.inputs['Instance Index'])
    join = node(ng, 'GeometryNodeJoinGeometry', (700, 0))
    ng.links.new(gi.outputs[0], join.inputs[0])
    ng.links.new(iop.outputs[0], join.inputs[0])
    ng.links.new(join.outputs[0], go.inputs[0])
    mod = target.modifiers.new(name, 'NODES')
    mod.node_group = ng
    return mod


def place_instances(coll, points, parent_coll=None, name='Einzelbaum'):
    """Einzelne Instanzen der Sammlung an festen Punkten: points = [(x, y, z, index, scale, rot)]."""
    objs = list(coll.objects)
    objs = [o for o in objs if o.parent is None]
    pc = parent_coll or bpy.context.scene.collection
    out_ = []
    for (x, y, z, idx, sc, rot) in points:
        src = objs[idx % len(objs)]
        e = bpy.data.objects.new(name, None)
        e.instance_type = 'COLLECTION'
        sub = _single_coll(src)
        e.instance_collection = sub
        e.location = (x, y, z)
        e.scale = (sc, sc, sc)
        e.rotation_euler = (0, 0, rot)
        pc.objects.link(e)
        out_.append(e)
    return out_


_SINGLE = {}


def _single_coll(src):
    if src.name in _SINGLE:
        return _SINGLE[src.name]
    c = bpy.data.collections.new('Einzeln ' + src.name)
    c.objects.link(src)
    for ch in src.children:
        c.objects.link(ch)
    _SINGLE[src.name] = c
    return c


# ====================================================================== Gebäude


def house(mb, c, w, d, eave, pitch, mats, rot=0.0, overhang=0.5, gable_over=0.35, chimney=True, pv=None,
          windows=True, roof_thick=0.22, dormer=False, seed=0):
    """Wohnhaus mit Satteldach. First entlang lokal X. c = Mitte am Boden. mats: wall, roof, trim, glass, frame, chim.
    pv: None oder dict(rows, cols, side=+1|-1, offset) Module auf der Dachseite +Y (side=1) oder -Y."""
    R = Matrix.Rotation(rot, 3, 'Z')
    C = Vector(c)
    P = lambda x, y, z: C + R @ Vector((x, y, z))
    t = math.tan(math.radians(pitch))
    ridge = eave + (d / 2) * t
    # Wände
    hw, hd = w / 2, d / 2
    pts = [P(-hw, -hd, 0), P(hw, -hd, 0), P(hw, hd, 0), P(-hw, hd, 0)]
    top = [P(-hw, -hd, eave), P(hw, -hd, eave), P(hw, hd, eave), P(-hw, hd, eave)]
    for i in range(4):
        mb.face([pts[i], pts[(i + 1) % 4], top[(i + 1) % 4], top[i]], mats['wall'])
    # Sockel
    sock = mats.get('sockel') or mat_simple('Sockel', '#8E8B86', rough=0.9, noise_scale=1.5, noise_amt=0.08)
    mb.box(P(0, 0, 0.25), (w + 0.06, d + 0.06, 0.5), sock, R=R)
    # Giebel
    for sx in (-1, 1):
        x = sx * hw
        tri = [P(x, -hd, eave), P(x, hd, eave), P(x, 0, ridge)]
        mb.face(tri if sx > 0 else tri[::-1], mats['wall'])
    # Dachflächen mit Überstand und Dicke
    ow = hw + gable_over
    yd = hd + overhang
    ze = eave - overhang * t
    cosp = math.cos(math.radians(pitch))
    slope = yd / cosp
    nrm = lambda s: R @ Vector((0, s * math.sin(math.radians(pitch)), math.cos(math.radians(pitch))))
    for s in (-1, 1):
        a = P(-ow, s * yd, ze)
        b = P(ow, s * yd, ze)
        cc = P(ow, 0, ridge + 0.02)
        dd = P(-ow, 0, ridge + 0.02)
        n = nrm(s) * roof_thick
        quad = [a + n, b + n, cc + n, dd + n] if s < 0 else [b + n, a + n, dd + n, cc + n]
        u0 = 0
        if s < 0:
            uv = [(0, 0), (2 * ow, 0), (2 * ow, slope), (0, slope)]
        else:
            uv = [(0, 0), (2 * ow, 0), (2 * ow, slope), (0, slope)]
        mb.face(quad, mats['roof'], uv=uv)
        # Unterseite und Stirnseiten
        mb.face([a, dd, cc, b] if s < 0 else [b, cc, dd, a], mats['trim'])
        mb.face([a, b, b + n, a + n] if s < 0 else [b, a, a + n, b + n], mats['trim'])
        mb.face([a, a + n, dd + n, dd] if s < 0 else [a + n, a, dd, dd + n], mats['trim'])
        mb.face([b + n, b, cc, cc + n] if s < 0 else [b, b + n, cc + n, cc], mats['trim'])
    # Dachrinnen an beiden Traufen
    gut = mats.get('gutter') or mat_simple('Dachrinne', '#8F9399', rough=0.35, metal=0.8)
    for s_ in (-1, 1):
        mb.box(P(0, s_ * (yd + 0.08), ze - 0.05), (2 * ow, 0.16, 0.14), gut, R=R)
    # Firstkappe
    nr = R @ Vector((1, 0, 0))
    fz = ridge + 0.02 + roof_thick / cosp
    mb.box(P(0, 0, fz + 0.02), (2 * ow, 0.28, 0.12), mats['ridge'] if 'ridge' in mats else mats['roof'], R=R)
    # Kamin
    if chimney:
        rnd = random.Random(seed)
        cx = rnd.uniform(-0.25, 0.25) * w
        # Kamin auf der Dachseite ohne Module
        cy = (hd * 0.35) if (pv and pv.get('side', -1) < 0) else (-hd * 0.35)
        zc = eave + (hd - abs(cy)) * t
        mb.box(P(cx, cy, (zc + ridge + 1.0) / 2), (0.6, 0.6, ridge + 1.0 - zc + 0.6), mats['chim'], R=R)
        mb.box(P(cx, cy, ridge + 1.05), (0.75, 0.75, 0.1), mats['trim'], R=R)
    # Fenster
    if windows:
        for side in (-1, 1):
            n_w = max(2, int(w / 2.6))
            for k in range(n_w):
                x = -hw + w * (k + 0.5) / n_w
                for fl in range(int(eave // 2.8) or 1):
                    z0 = 0.9 + fl * 2.8
                    if z0 + 1.3 > eave:
                        continue
                    y = side * (hd + 0.03)
                    _window(mb, P, x, y, z0, 1.1, 1.3, side, mats, axis='y')
        for side in (-1, 1):
            x = side * (hw + 0.03)
            for fl in range(int(eave // 2.8) or 1):
                z0 = 0.9 + fl * 2.8
                if z0 + 1.3 > eave:
                    continue
                _window(mb, P, x, -hd * 0.4, z0, 1.0, 1.3, side, mats, axis='x')
            _window(mb, P, x, 0, eave + 0.6, 0.9, 1.0, side, mats, axis='x')
    # PV
    if pv:
        s = pv.get('side', -1)
        rows, cols = pv['rows'], pv['cols']
        mw, mh, gap = 1.04, 1.72, 0.02
        tot_w = cols * (mw + gap)
        u_axis = R @ Vector((1, 0, 0))
        up = R @ Vector((0, -s * cosp, math.sin(math.radians(pitch))))
        n = nrm(s)
        base = P(pv.get('x', 0) - tot_w / 2, s * (hd - 0.6), eave + 0.6 * t) + n * (roof_thick + 0.12)
        for r_ in range(rows):
            for c_ in range(cols):
                o = base + u_axis * (c_ * (mw + gap)) + up * (r_ * (mh + gap))
                _module(mb, o, u_axis, up, n, mw, mh, mats['pv'], mats['trim'])
    return ridge


def _window(mb, P, x, y, z0, ww, wh, side, mats, axis='y'):
    """Fenster mit Rahmen und Fensterbank. Glas liegt vor dem Rahmen, der Rahmen ist 7 cm breiter."""
    fr = mats.get('frame') or mat_simple('Fensterrahmen', '#EDEDEA', rough=0.5)
    sill = mats.get('sill') or mat_simple('Fensterbank', '#9A9894', rough=0.5, metal=0.4)
    def quad(xa, xb, za, zb, off):
        if axis == 'y':
            yy = y + side * off
            a = P(xa, yy, za); b = P(xb, yy, za); c = P(xb, yy, zb); d = P(xa, yy, zb)
            return [a, b, c, d] if side < 0 else [b, a, d, c]
        xx = x + side * off
        a = P(xx, xa, za); b = P(xx, xb, za); c = P(xx, xb, zb); d = P(xx, xa, zb)
        return [a, b, c, d] if side > 0 else [b, a, d, c]
    c0 = x if axis == 'y' else y
    mb.face(quad(c0 - ww / 2 - 0.07, c0 + ww / 2 + 0.07, z0 - 0.07, z0 + wh + 0.07, 0.0), fr)
    mb.face(quad(c0 - ww / 2, c0 + ww / 2, z0, z0 + wh, 0.01), mats['glass'])
    # Kämpfer: senkrechter Steg in der Mitte
    mb.face(quad(c0 - 0.035, c0 + 0.035, z0, z0 + wh, 0.015), fr)
    # Fensterbank
    if axis == 'y':
        mb.box(P(x, y + side * 0.06, z0 - 0.1), (ww + 0.2, 0.16, 0.05), sill)
    else:
        mb.box(P(x + side * 0.06, y, z0 - 0.1), (0.16, ww + 0.2, 0.05), sill)


def _module(mb, o, u, v, n, w, h, mat, frame_mat, thick=0.04):
    a = o; b = o + u * w; c = o + u * w + v * h; d = o + v * h
    mb.face([a + n * thick, b + n * thick, c + n * thick, d + n * thick], mat, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    for p0, p1 in ((a, b), (b, c), (c, d), (d, a)):
        mb.face([p0, p1, p1 + n * thick, p0 + n * thick], frame_mat)


def pv_field(mb, origin, nx, ny, mat, frame_mat, tilt=12, row_gap=1.2, mw=1.04, mh=1.72, gap=0.02, rot=0.0,
             east_west=False, z_off=0.35):
    """Aufgeständerte Module auf Flachdach: ny Reihen (südwärts geneigt) mit je nx Modulen quer."""
    R = Matrix.Rotation(rot, 3, 'Z')
    O = Vector(origin)
    t = math.radians(tilt)
    u = R @ Vector((1, 0, 0))
    v = R @ Vector((0, math.cos(t), math.sin(t)))
    n = u.cross(v).normalized()
    depth = mh * math.cos(t)
    for j in range(ny):
        for i in range(nx):
            o = O + R @ Vector((i * (mw + gap), j * (depth + row_gap), z_off))
            _module(mb, o, u, v, n, mw, mh, mat, frame_mat)


def flat_hall(mb, c, L, W, H, mats, rot=0.0, parapet=0.8, pv=None, skylights=0, seed=0, units=0):
    """Halle mit Flachdach, Attika, Fensterband, Toren. pv=dict(nx, ny, tilt, margin)."""
    R = Matrix.Rotation(rot, 3, 'Z')
    C = Vector(c)
    P = lambda x, y, z: C + R @ Vector((x, y, z))
    hl, hw = L / 2, W / 2
    mb.box(P(0, 0, H / 2), (L, W, H), mats['wall'], R=R, top=mats['roof'])
    # Attika
    t = 0.3
    for (x, y, sx, sy) in ((0, hw - t / 2, L, t), (0, -hw + t / 2, L, t), (hl - t / 2, 0, t, W), (-hl + t / 2, 0, t, W)):
        mb.box(P(x, y, H + parapet / 2), (sx, sy, parapet), mats['trim'], R=R)
    # Fensterband an den Längsseiten
    for s in (-1, 1):
        y = s * (hw + 0.02)
        a = P(-hl + 2, y, H - 2.2); b = P(hl - 2, y, H - 2.2); cc = P(hl - 2, y, H - 1.2); d = P(-hl + 2, y, H - 1.2)
        mb.face([a, b, cc, d] if s < 0 else [b, a, d, cc], mats['glass'])
    # Tore an der Stirnseite -Y
    n_t = max(1, int(L / 14))
    for k in range(n_t):
        x = -hl + L * (k + 0.5) / n_t
        y = -hw - 0.03
        a = P(x - 2.2, y, 0.02); b = P(x + 2.2, y, 0.02); cc = P(x + 2.2, y, 4.6); d = P(x - 2.2, y, 4.6)
        mb.face([a, b, cc, d], mats['door'])
    rnd = random.Random(seed)
    if pv:
        margin = pv.get('margin', 2.0)
        nx, ny = pv['nx'], pv['ny']
        tilt = pv.get('tilt', 12)
        mw, mh = 1.04, 1.72
        depth = mh * math.cos(math.radians(tilt))
        rg = pv.get('row_gap', 1.1)
        tot_x = nx * (mw + 0.02)
        tot_y = ny * (depth + rg)
        ox = -tot_x / 2
        oy = -tot_y / 2 + pv.get('oy', 0)
        # Aussparungen für Lichtkuppeln über Lücken in x
        blocks = pv.get('blocks', 1)
        bw = nx // blocks
        for bk in range(blocks):
            o = P(ox + bk * (bw * (mw + 0.02) + pv.get('block_gap', 0)) - (blocks - 1) * pv.get('block_gap', 0) / 2, oy, H)
            pv_field(mb, o, bw, ny, mats['pv'], mats['pvframe'], tilt=tilt, row_gap=rg, rot=rot, z_off=0.3)
    for k in range(skylights):
        x = rnd.uniform(-hl + 4, hl - 4)
        y = rnd.uniform(-hw + 4, hw - 4) if not pv else (hw - 2.5) * (1 if k % 2 else -1)
        mb.box(P(x, y, H + 0.25), (2.0, 1.4, 0.5), mats['trim'], R=R, top=mats['skylight'])
    for k in range(units):
        x = rnd.uniform(-hl + 5, hl - 5)
        y = rnd.uniform(-hw + 3, hw - 3)
        mb.box(P(x, y, H + 0.7), (3.2, 1.8, 1.4), mats['unit'], R=R)
        mb.cyl(P(x - 0.7, y, H + 1.4), 0.55, 0.06, mats['trim'], segs=16)
        mb.cyl(P(x + 0.7, y, H + 1.4), 0.55, 0.06, mats['trim'], segs=16)
    return H


def car(mb, c, rot, color_mat, glass, tire):
    R = Matrix.Rotation(rot, 3, 'Z')
    C = Vector(c)
    mb.box(C + R @ Vector((0, 0, 0.55)), (4.4, 1.8, 0.7), color_mat, R=R)
    mb.box(C + R @ Vector((-0.2, 0, 1.15)), (2.3, 1.6, 0.55), glass, R=R, top=color_mat)


def truck_trailer(mb, c, rot, mats):
    R = Matrix.Rotation(rot, 3, 'Z')
    C = Vector(c)
    mb.box(C + R @ Vector((0, 0, 2.55)), (13.6, 2.5, 2.9), mats['trailer'], R=R)
    mb.box(C + R @ Vector((0, 0, 0.75)), (12.6, 2.2, 0.9), mats.get('chassis') or mat_simple('Fahrwerk', '#2A2B2E', rough=0.7), R=R)
    mb.box(C + R @ Vector((8.0, 0, 1.7)), (2.3, 2.45, 2.6), mats['cab'], R=R)


def road(name, pts, width, hfn, mat, coll=None, step=4.0, z_off=0.08):
    """Band entlang einer Polylinie, auf das Gelände gelegt."""
    # gleichmäßig abtasten
    sam = []
    for i in range(len(pts) - 1):
        a, b = Vector((*pts[i], 0)), Vector((*pts[i + 1], 0))
        n = max(1, int((b - a).length / step))
        for k in range(n):
            sam.append(a.lerp(b, k / n))
    sam.append(Vector((*pts[-1], 0)))
    verts, faces, uvs = [], [], []
    acc = 0.0
    for i, p in enumerate(sam):
        if i == 0:
            d = (sam[1] - sam[0])
        elif i == len(sam) - 1:
            d = (sam[-1] - sam[-2])
        else:
            d = (sam[i + 1] - sam[i - 1])
        d.z = 0
        d.normalize()
        nrm = Vector((-d.y, d.x, 0))
        for s in (-1, 1):
            q = p + nrm * (s * width / 2)
            verts.append((q.x, q.y, hfn(q.x, q.y) + z_off))
    mb = MB()
    for i in range(len(sam) - 1):
        a = Vector(verts[2 * i]); b = Vector(verts[2 * i + 1]); c = Vector(verts[2 * i + 3]); d = Vector(verts[2 * i + 2])
        L = (sam[i + 1] - sam[i]).length
        mb.face([a, b, c, d], mat, uv=[(0, acc), (width, acc), (width, acc + L), (0, acc + L)])
        acc += L
    return mb.build(name, coll, smooth=True)


# ====================================================================== Dorf


def house_mats(seed=0, frost=0.0, moss=0.05):
    """Satz von Materialien für Wohnhäuser: Liste von dicts (Wand, Dach ...)."""
    walls = [mat_plaster('Putz weiß', '#ECE9E2'), mat_plaster('Putz creme', '#E6DCC6'),
             mat_plaster('Putz grau', '#D6D4CF'), mat_plaster('Putz sand', '#DCCDB0'),
             mat_plaster('Putz hell', '#F0EEE9')]
    sfx = f' Reif {frost:.2f}' if frost else ''
    roofs = [mat_tiles('Ziegel rot' + sfx, '#8A4532', moss=moss, frost=frost),
             mat_tiles('Ziegel braun' + sfx, '#6E4334', moss=moss, frost=frost),
             mat_tiles('Ziegel anthrazit' + sfx, '#45464B', var=0.08, moss=moss * 0.5, frost=frost),
             mat_tiles('Ziegel altrot' + sfx, '#9A5A43', moss=moss, frost=frost)]
    trim = mat_simple('Ortgang', '#5B5650', rough=0.7)
    glass = mat_glass_window()
    chim = mat_simple('Kamin', '#6E6A66', rough=0.85, noise_scale=2, noise_amt=0.1)
    pv = mat_pv()
    out_ = []
    for i in range(8):
        out_.append({'wall': walls[i % len(walls)], 'roof': roofs[(i * 3 + seed) % len(roofs)], 'trim': trim,
                     'glass': glass, 'chim': chim, 'pv': pv, 'ridge': roofs[(i * 3 + seed) % len(roofs)]})
    return out_


def village(street, hfn, seed=0, spacing=(17, 26), setback=(7, 11), mats=None, trees=None, coll=None, pv_share=0.25,
            road_mat=None, name='Dorf', both_sides=True, size=(9, 13), extra=None, avoid=(), road_width=6.0,
            garage=0.5, garden_trees=(1, 4)):
    """Häuser entlang einer Straße (Polylinie in xy). Gibt (Objekt, Baumpunkte) zurück."""
    rnd = random.Random(seed)
    mats = mats or house_mats(seed)
    mb = MB()
    pts_tree = []
    # Straße abtasten
    pts = [Vector((p[0], p[1], 0)) for p in street]
    segs = []
    total = 0
    for i in range(len(pts) - 1):
        L = (pts[i + 1] - pts[i]).length
        segs.append((pts[i], pts[i + 1], total, L))
        total += L

    def at(t):
        for a, b, t0, L in segs:
            if t <= t0 + L:
                f = (t - t0) / L
                return a.lerp(b, f), (b - a).normalized()
        a, b, t0, L = segs[-1]
        return b, (b - a).normalized()

    for side in ((-1, 1) if both_sides else (1,)):
        t = rnd.uniform(0, 10)
        while t < total - 5:
            p, d = at(t)
            nrm = Vector((-d.y, d.x, 0)) * side
            w = rnd.uniform(*size)
            dd = rnd.uniform(8, 11)
            sb = rnd.uniform(*setback)
            c = p + nrm * (sb + dd / 2)
            rot = math.atan2(d.y, d.x) + (math.pi / 2 if rnd.random() < 0.3 else 0)
            if any((c - Vector((ax, ay, 0))).length < ar for ax, ay, ar in avoid):
                t += w + rnd.uniform(*spacing) - 10
                continue
            # Höhe: tiefster Punkt der Grundfläche
            zs = [hfn(c.x + ox, c.y + oy) for ox in (-w / 2, w / 2) for oy in (-dd / 2, dd / 2)]
            z = min(zs)
            zmax = max(zs)
            m = mats[rnd.randrange(len(mats))]
            if zmax - z > 0.2:
                mb.box((c.x, c.y, z - 1.0 + (zmax - z + 1.0) / 2), (w + 0.2, dd + 0.2, zmax - z + 1.0), m['chim'],
                       R=Matrix.Rotation(rot, 3, 'Z'))
            eave = rnd.choice([3.0, 5.6, 5.8, 6.0])
            pitch = rnd.uniform(36, 46)
            pv = None
            if rnd.random() < pv_share:
                pv = {'rows': 2 + rnd.randrange(2), 'cols': max(3, int(w / 1.2) - 2), 'side': rnd.choice((-1, 1))}
            house(mb, (c.x, c.y, zmax), w, dd, eave, pitch, m, rot=rot, pv=pv, seed=rnd.randrange(1000),
                  windows=True, chimney=rnd.random() < 0.6)
            # Garage oder Schuppen
            if rnd.random() < garage:
                gc = c + d * (w / 2 + 3.5) + nrm * rnd.uniform(-1, 2)
                gz = hfn(gc.x, gc.y)
                mb.box((gc.x, gc.y, gz + 1.4), (6.0, 3.6, 2.8), m['wall'], R=Matrix.Rotation(rot, 3, 'Z'),
                       top=mat_simple('Garagendach', '#6C6C6A', rough=0.8))
            # Gartenbäume hinter dem Haus
            if trees is not None:
                for k in range(rnd.randrange(*garden_trees)):
                    tp = c + nrm * rnd.uniform(dd / 2 + 5, dd / 2 + 22) + d * rnd.uniform(-8, 8)
                    pts_tree.append((tp.x, tp.y, hfn(tp.x, tp.y), rnd.choice([0, 1, 3, 4, 5]),
                                     rnd.uniform(0.55, 0.95), rnd.uniform(0, 6.28)))
            t += w + rnd.uniform(*spacing) - 10
    ob = mb.build(name, coll)
    if road_mat is not None:
        road(name + ' Straße', [(p.x, p.y) for p in pts], road_width, hfn, road_mat, coll)
    if trees is not None and pts_tree:
        place_instances(trees, pts_tree, coll)
    return ob


# ====================================================================== Baustelle


def strut(mb, p0, p1, t, mat):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = d.length
    if L < 1e-6:
        return
    q = d.normalized().to_track_quat('Z', 'Y')
    mb.box((p0 + p1) / 2, (t, t, L), mat, R=q.to_matrix())


def crane(mb, base, height, jib, rot, mat, weight_mat, cab_mat):
    B = Vector(base)
    R = Matrix.Rotation(rot, 3, 'Z')
    w = 1.6
    sec = 1.6
    corners = [Vector((-w / 2, -w / 2, 0)), Vector((w / 2, -w / 2, 0)), Vector((w / 2, w / 2, 0)), Vector((-w / 2, w / 2, 0))]
    for c in corners:
        strut(mb, B + c, B + c + Vector((0, 0, height)), 0.14, mat)
    n = int(height / sec)
    for k in range(n):
        z0, z1 = k * sec, (k + 1) * sec
        for i in range(4):
            a, b = corners[i], corners[(i + 1) % 4]
            pa = B + a + Vector((0, 0, z0)); pb = B + b + Vector((0, 0, z1))
            strut(mb, pa, pb, 0.07, mat)
            strut(mb, B + a + Vector((0, 0, z1)), B + b + Vector((0, 0, z1)), 0.07, mat)
    top = B + Vector((0, 0, height))
    # Drehkranz, Kabine, Turmspitze
    mb.box(top + Vector((0, 0, 0.6)), (2.4, 2.4, 1.2), mat)
    mb.box(top + R @ Vector((1.6, 1.4, 0.9)), (1.6, 1.4, 1.8), cab_mat, R=R)
    tip = top + Vector((0, 0, 6.0))
    for c in corners:
        strut(mb, top + c * 0.6 + Vector((0, 0, 1.2)), tip, 0.1, mat)
    # Ausleger (Dreiecksgitter) und Gegenausleger
    jw = 1.0
    def J(x, y, z):
        return top + R @ Vector((x, y, z))
    for y in (-jw / 2, jw / 2):
        strut(mb, J(-jw, y, 1.2), J(jib, y, 1.2), 0.1, mat)
    strut(mb, J(-jw, 0, 2.4), J(jib, 0, 2.0), 0.1, mat)
    k = 0
    x = 0.0
    while x < jib - 1:
        for y in (-jw / 2, jw / 2):
            strut(mb, J(x, y, 1.2), J(x + 1.0, 0, 2.4 - 0.4 * (x / jib)), 0.05, mat)
        x += 2.0
    for y in (-0.6, 0.6):
        strut(mb, J(-1, y, 1.2), J(-12, y, 1.2), 0.18, mat)
    mb.box(J(-10.5, 0, 0.6), (2.6, 2.2, 2.4), weight_mat, R=R)
    strut(mb, tip, J(jib * 0.55, 0, 2.2), 0.05, mat)
    strut(mb, tip, J(-11, 0, 1.4), 0.05, mat)
    # Laufkatze und Seil
    kx = jib * 0.6
    mb.box(J(kx, 0, 1.0), (1.2, 1.3, 0.4), mat, R=R)
    strut(mb, J(kx, 0, 0.8), J(kx, 0, -height + 6), 0.03, cab_mat)
    mb.box(J(kx, 0, -height + 5.5), (0.6, 0.4, 0.8), weight_mat, R=R)
    # Fundament
    mb.box(B + Vector((0, 0, 0.4)), (5.0, 5.0, 0.8), weight_mat)


def earth_pile(name, c, rx, ry, h, mat, seed=0, coll=None):
    rnd = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1.0)
    rm = [v for v in bm.verts if v.co.z < -0.05]
    bmesh.ops.delete(bm, geom=rm, context='VERTS')
    for v in bm.verts:
        r = math.hypot(v.co.x, v.co.y)
        z = max(0.0, v.co.z)
        prof = min(1.0, (1 - r) * 1.6) ** 1.1 if r < 1 else 0
        d = noise.noise(Vector((v.co.x * 2.5 + seed, v.co.y * 2.5, 0))) * 0.12
        d2 = noise.noise(Vector((v.co.x * 9 + seed, v.co.y * 9, 1))) * 0.05
        v.co = Vector((v.co.x * rx * (1 + d), v.co.y * ry * (1 + d), h * prof * (1 + d + d2)))
    ob = Tlib_from_bmesh(name, bm, mat, coll)
    ob.location = c
    return ob


def Tlib_from_bmesh(name, bm, mat, coll):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


def excavator(mb, c, rot, body_mat, dark_mat, glass, arm=0.4):
    R = Matrix.Rotation(rot, 3, 'Z')
    C = Vector(c)
    P = lambda x, y, z: C + R @ Vector((x, y, z))
    for s in (-1, 1):
        mb.box(P(0, s * 1.15, 0.45), (4.4, 0.6, 0.9), dark_mat, R=R)
    mb.box(P(-0.3, 0, 1.35), (3.4, 2.5, 1.0), body_mat, R=R)
    mb.box(P(0.6, 0.65, 2.3), (1.4, 1.0, 1.4), glass, R=R, top=body_mat)
    a0 = P(1.3, -0.3, 1.6)
    a1 = P(4.0, -0.3, 3.8)
    a2 = P(5.6, -0.3, 0.9)
    strut(mb, a0, a1, 0.45, body_mat)
    strut(mb, a1, a2, 0.35, body_mat)
    mb.box(a2 + Vector((0, 0, -0.3)), (1.0, 1.1, 0.7), dark_mat)


def container(mb, c, rot, mat, door_mat, L=6.0):
    R = Matrix.Rotation(rot, 3, 'Z')
    mb.box(Vector(c) + Vector((0, 0, 1.3)), (L, 2.44, 2.6), mat, R=R)
    mb.face([Vector(c) + R @ Vector((-L / 4, -1.23, 0.4)), Vector(c) + R @ Vector((L / 4 - 1, -1.23, 0.4)),
             Vector(c) + R @ Vector((L / 4 - 1, -1.23, 2.0)), Vector(c) + R @ Vector((-L / 4, -1.23, 2.0))], door_mat)
