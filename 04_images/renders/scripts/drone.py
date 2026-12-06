"""Die eigene Drohne „Ringrahmen“ als 3D Modell (art-direction.md Abschnitt 2).

Maße in Metern. Ringdurchmesser D = 0,5 m. Vorn ist +Y (Richtungsmarke, Kameragondel).
Eigenständige Form: geschlossener Ring durch vier Motorträger, runde Scheibe in der Mitte,
vier gerade Speichen, kugelige Kameragondel unten mit drei Linsen im Dreieck, kurze gerade Beine.
Keine Logos, keine Schrift, keine Leuchten.
"""
import bpy, bmesh, math
from mathutils import Vector, Matrix
import tflib as T

D = 0.5
R = D / 2
ANG = [45, 135, 225, 315]


def materials():
    M = {}
    M['frame'] = T.mat_principled('Rahmen Nachtviolett', T.NACHT, rough=0.42, spec=0.5, coat=0.12, coat_rough=0.35)
    M['body'] = T.mat_principled('Körper Grafit', '#3C3C46', rough=0.36, spec=0.5, coat=0.08, coat_rough=0.3)
    M['lid'] = T.mat_principled('Deckel', '#383842', rough=0.62, spec=0.45)
    M['body_low'] = T.mat_principled('Körper unten', '#1C1A2A', rough=0.45, spec=0.5)
    M['motor'] = T.mat_principled('Motor Grafit', '#2C2C33', rough=0.32, metal=0.55)
    M['blade'] = T.mat_principled('Rotorblatt', '#1E1D25', rough=0.5, spec=0.45)
    M['accent'] = T.mat_principled('Akzent Ultraviolett', '#6A45D6', rough=0.38, spec=0.5)
    M['rubber'] = T.mat_principled('Fuß', '#121116', rough=0.85, spec=0.3)
    M['gondel'] = T.mat_principled('Gondel', '#2F2F38', rough=0.3, spec=0.5, coat=0.15, coat_rough=0.2)
    M['plate'] = T.mat_principled('Frontplatte', '#0B0A12', rough=0.12, spec=0.6, coat=1.0, coat_rough=0.03)
    M['glass'] = T.mat_principled('Linse Glas', '#FFFFFF', rough=0.0, transmission=1.0, ior=1.52, thin_film=420)
    M['lens_in'] = T.mat_principled('Linse innen', '#07060E', rough=0.5, metal=0.0, spec=0.2)
    M['barrel'] = T.mat_principled('Linsenfassung', '#1A1A20', rough=0.28, metal=0.7)
    return M


def ellipse_torus(name, R0, a, b, segs=256, k=24, mat=None, coll=None, a0=0.0, a1=2 * math.pi, caps=False):
    """Torus mit elliptischem Querschnitt (a radial, b vertikal), optional als Bogenstück."""
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6
    n = segs if full else segs + 1
    verts, faces = [], []
    for j in range(n):
        phi = a0 + (a1 - a0) * j / segs
        c, s = math.cos(phi), math.sin(phi)
        for i in range(k):
            t = 2 * math.pi * i / k
            rr = R0 + a * math.cos(t)
            verts.append((rr * c, rr * s, b * math.sin(t)))
    for j in range(segs if full else segs):
        j2 = (j + 1) % n
        for i in range(k):
            i2 = (i + 1) % k
            faces.append((j * k + i, j2 * k + i, j2 * k + i2, j * k + i2))
    if caps and not full:
        # Enden mit Fächer schließen
        for j, flip in ((0, True), (n - 1, False)):
            phi = a0 + (a1 - a0) * j / segs
            ci = len(verts)
            verts.append((R0 * math.cos(phi), R0 * math.sin(phi), 0))
            for i in range(k):
                i2 = (i + 1) % k
                f = (ci, j * k + i, j * k + i2)
                faces.append(f[::-1] if flip else f)
    return T.mesh_object(name, verts, faces, mat, True, coll)


def puck(name, r, z0, z1, rb, rt, bulge=0.0, segs=128, rings=10, mat=None, coll=None):
    """Scheibe von z0 bis z1 mit Radius r, Kantenrundung unten rb und oben rt, Wölbung oben."""
    prof = [(0.0, z0)]
    if rb > 0:
        for i in range(rings + 1):
            a = -math.pi / 2 + (math.pi / 2) * i / rings
            prof.append((r - rb + rb * math.cos(a), z0 + rb + rb * math.sin(a)))
    else:
        prof.append((r, z0))
    if rt > 0:
        for i in range(rings + 1):
            a = (math.pi / 2) * i / rings
            prof.append((r - rt + rt * math.cos(a), z1 - rt + rt * math.sin(a)))
    else:
        prof.append((r, z1))
    inner = r - rt
    for i in range(1, 9):
        t = i / 8
        rr = inner * (1 - t)
        prof.append((rr, z1 + bulge * (1 - (rr / max(inner, 1e-6)) ** 2)))
    # doppelte Polpunkte vermeiden
    prof[-1] = (0.0, prof[-1][1])
    return T.lathe(name, prof, segs, mat, coll)


def tube(name, p0, p1, a, b, k=24, mat=None, coll=None, taper=1.0, up=Vector((0, 0, 1)), cap=True):
    """Gerader Steg mit elliptischem Querschnitt (a seitlich, b vertikal) von p0 nach p1."""
    p0, p1 = Vector(p0), Vector(p1)
    d = (p1 - p0).normalized()
    side = d.cross(up).normalized()
    upv = side.cross(d).normalized()
    verts, faces = [], []
    n = 6
    for j in range(n + 1):
        t = j / n
        c = p0.lerp(p1, t)
        sc = 1 + (taper - 1) * t
        for i in range(k):
            u = 2 * math.pi * i / k
            verts.append(tuple(c + side * (a * sc * math.cos(u)) + upv * (b * sc * math.sin(u))))
    for j in range(n):
        for i in range(k):
            i2 = (i + 1) % k
            faces.append((j * k + i, j * k + i2, (j + 1) * k + i2, (j + 1) * k + i))
    if cap:
        c0 = len(verts); verts.append(tuple(p0))
        c1 = len(verts); verts.append(tuple(p1))
        for i in range(k):
            i2 = (i + 1) % k
            faces.append((c0, i2, i))
            faces.append((c1, n * k + i, n * k + i2))
    return T.mesh_object(name, verts, faces, mat, True, coll)


def blade_mesh(name, length=0.09, r0=0.009, mirror=False, mat=None, coll=None):
    """Rotorblatt entlang +X: Sehne, Verwindung und Dicke ändern sich über die Spannweite."""
    N, K = 30, 20
    verts, faces = [], []
    for j in range(N + 1):
        t = j / N
        r = r0 + (length - r0) * t
        chord = 0.011 + 0.012 * math.sin(min(t / 0.35, 1) * math.pi / 2) - 0.010 * max(0, t - 0.35) / 0.65
        if t > 0.86:
            chord *= math.sqrt(max(0.0, 1 - ((t - 0.86) / 0.14) ** 2)) * 0.9 + 0.1 * (1 - (t - 0.86) / 0.14)
        chord = max(chord, 0.0008)
        thick = 0.0022 * (1 - 0.55 * t)
        pitch = math.radians(20 - 13 * t)
        sweep = 0.006 * t * t
        for i in range(K):
            u = 2 * math.pi * i / K
            x = 0.5 * chord * math.cos(u) - sweep
            sn = math.sin(u)
            z = thick * (sn if sn > 0 else 0.25 * sn)
            # Profil um die Längsachse drehen (Anstellwinkel)
            y2 = x * math.cos(pitch) - z * math.sin(pitch)
            z2 = x * math.sin(pitch) + z * math.cos(pitch)
            if mirror:
                y2 = -y2
            verts.append((r, y2, z2))
    for j in range(N):
        for i in range(K):
            i2 = (i + 1) % K
            f = (j * K + i, j * K + i2, (j + 1) * K + i2, (j + 1) * K + i)
            faces.append(f[::-1] if mirror else f)
    c0 = len(verts); verts.append((r0, 0, 0))
    c1 = len(verts); verts.append((length + 0.0004, 0, 0))
    for i in range(K):
        i2 = (i + 1) % K
        f0 = (c0, i2, i)
        f1 = (c1, N * K + i, N * K + i2)
        faces.append(f0[::-1] if mirror else f0)
        faces.append(f1[::-1] if mirror else f1)
    return T.mesh_object(name, verts, faces, mat, True, coll)


def parent(child, par):
    child.parent = par
    return child


def build(coll=None, rotor='static', rotor_phase=0.0, M=None, lens_detail=False):
    """Baut die Drohne, gibt das Wurzel Empty zurück. rotor: 'static' (Blätter) oder 'disc' (Flug, Scheibe)."""
    M = M or materials()
    coll = coll or bpy.context.scene.collection
    root = bpy.data.objects.new('Drohne', None)
    coll.objects.link(root)
    parts = []

    # Ring mit ovalem Querschnitt
    parts.append(ellipse_torus('Ring', R, 0.0085, 0.0115, segs=288, k=28, mat=M['frame'], coll=coll))
    # Richtungsmarke vorn: Manschette in Ultraviolett, 0,13 D lang
    span = 0.13 * D / R
    parts.append(ellipse_torus('Richtungsmarke', R, 0.0097, 0.0127, segs=40, k=28, mat=M['accent'], coll=coll,
                               a0=math.pi / 2 - span / 2, a1=math.pi / 2 + span / 2, caps=True))

    # Körper: oben Grafit, unten Nachtviolett, dazwischen eine Fuge
    parts.append(puck('Körper oben', 0.065, -0.001, 0.024, 0.0025, 0.016, bulge=0.005, mat=M['body'], coll=coll))
    parts.append(puck('Körper unten', 0.0635, -0.026, -0.004, 0.013, 0.002, bulge=0.0, mat=M['body_low'], coll=coll))
    parts.append(puck('Fuge', 0.0615, -0.0045, -0.0005, 0.0, 0.0, mat=M['rubber'], coll=coll))
    # Deckel: leicht erhabene, mattere Fläche oben mit feiner Fuge
    parts.append(puck('Deckel', 0.0455, 0.0236, 0.0258, 0.0, 0.0011, bulge=0.0036, mat=M['lid'], coll=coll))
    fz = ellipse_torus('Deckelfuge', 0.0462, 0.0007, 0.0007, segs=128, k=8, mat=M['rubber'], coll=coll)
    fz.location = (0, 0, 0.0246)
    parts.append(fz)

    for k, a in enumerate(ANG):
        ar = math.radians(a)
        dvec = Vector((math.cos(ar), math.sin(ar), 0))
        pos = dvec * R
        # Speiche
        parts.append(tube(f'Speiche {k}', dvec * 0.05, dvec * (R - 0.012), 0.0078, 0.0098, mat=M['frame'], coll=coll))
        # Motorträger
        pod = puck(f'Motorträger {k}', 0.0225, -0.018, 0.017, 0.007, 0.004, mat=M['frame'], coll=coll)
        pod.location = pos
        parts.append(pod)
        # Motorglocke
        bell = puck(f'Motor {k}', 0.0185, 0.017, 0.031, 0.0, 0.004, bulge=0.0015, segs=96, mat=M['motor'], coll=coll)
        bell.location = pos
        parts.append(bell)
        # Nabe
        hub = puck(f'Nabe {k}', 0.0085, 0.031, 0.037, 0.0, 0.004, bulge=0.002, segs=64, mat=M['frame'], coll=coll)
        hub.location = pos
        parts.append(hub)
        # Bein
        foot_dir = dvec * 0.008
        top = pos + Vector((0, 0, -0.016))
        bot = pos + foot_dir + Vector((0, 0, -0.016 - 0.072))
        parts.append(tube(f'Bein {k}', top, bot, 0.0064, 0.0064, k=20, mat=M['frame'], coll=coll, taper=0.78,
                          up=Vector((1, 0, 0)) if abs(dvec.x) < 0.5 else Vector((0, 1, 0))))
        foot = puck(f'Fuß {k}', 0.0062, -0.0055, 0.0025, 0.004, 0.0015, segs=40, rings=6, mat=M['rubber'], coll=coll)
        foot.location = bot
        parts.append(foot)
        # Rotor
        cw = (k % 2 == 0)
        if rotor == 'static':
            for b in range(3):
                bl = blade_mesh(f'Blatt {k}.{b}', mirror=not cw, mat=M['blade'], coll=coll)
                bl.location = pos + Vector((0, 0, 0.034))
                bl.rotation_euler = (0, 0, math.radians(rotor_phase + 37 * k + 120 * b))
                parts.append(bl)
        else:
            disc = disc_rotor(f'Rotorscheibe {k}', coll)
            disc.location = pos + Vector((0, 0, 0.034))
            parts.append(disc)

    # Kameragondel: Hals, Ring in Ultraviolett, Kugel mit Frontplatte und drei Linsen im Dreieck
    parts.append(puck('Gondelhals', 0.021, -0.034, -0.025, 0.0, 0.0, segs=96, mat=M['body_low'], coll=coll))
    ring = ellipse_torus('Gondelring', 0.0212, 0.0023, 0.0023, segs=96, k=16, mat=M['accent'], coll=coll)
    ring.location = (0, 0, -0.0315)
    parts.append(ring)
    gz = -0.060
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=48, radius=0.031)
    ball = T.from_bmesh('Gondel', bm, M['gondel'])
    ball.location = (0, 0, gz)
    parts.append(ball)
    # Frontplatte: flache Scheibe, die aus der Kugel nach vorn schaut
    plate = puck('Frontplatte', 0.0215, -0.0080, 0.0030, 0.0, 0.0018, segs=96, rings=6, mat=M['plate'], coll=coll)
    plate.rotation_euler = (-math.pi / 2, 0, 0)
    plate.location = (0, 0.0300, gz)
    parts.append(plate)
    lenses = [((0.0, 0.0072), 0.0082), ((-0.0098, -0.0062), 0.0052), ((0.0098, -0.0062), 0.0052)]
    for i, ((lx, lz), lr) in enumerate(lenses):
        yb = 0.0330
        fass = puck(f'Fassung {i}', lr + 0.0016, -0.0012, 0.0012, 0.0005, 0.0006, segs=72, rings=4, mat=M['barrel'], coll=coll)
        fass.rotation_euler = (-math.pi / 2, 0, 0)
        fass.location = (lx, yb, gz + lz)
        parts.append(fass)
        inner = puck(f'Linse innen {i}', lr * 0.92, -0.0008, 0.0, 0.0, 0.0, segs=64, mat=M['lens_in'], coll=coll)
        inner.rotation_euler = (-math.pi / 2, 0, 0)
        inner.location = (lx, yb + 0.0010, gz + lz)
        parts.append(inner)
        if lens_detail:
            # kleiner innerer Ring, der durch das Glas sichtbar ist
            ir = ellipse_torus(f'Linse Ring {i}', lr * 0.55, lr * 0.08, lr * 0.05, segs=64, k=10, mat=M['barrel'], coll=coll)
            ir.rotation_euler = (-math.pi / 2, 0, 0)
            ir.location = (lx, yb + 0.0012, gz + lz)
            parts.append(ir)
        bmg = bmesh.new()
        bmesh.ops.create_uvsphere(bmg, u_segments=64, v_segments=32, radius=lr * 1.6)
        # nur die vordere Kappe behalten
        cut = [v for v in bmg.verts if v.co.z < lr * 1.6 * math.cos(math.asin(min(1, 0.95 / 1.6)))]
        bmesh.ops.delete(bmg, geom=cut, context='VERTS')
        bmesh.ops.holes_fill(bmg, edges=bmg.edges[:], sides=0)
        glass = T.from_bmesh(f'Linse Glas {i}', bmg, M['glass'])
        glass.rotation_euler = (-math.pi / 2, 0, 0)
        cap_h = lr * 1.6 * (1 - math.cos(math.asin(min(1, 0.95 / 1.6))))
        glass.location = (lx, yb + 0.0018 - lr * 1.6 + cap_h, gz + lz)
        parts.append(glass)

    for p in parts:
        p.parent = root
    return root


def disc_rotor(name, coll):
    """Rotor im Flug: kaum sichtbare Scheibe mit radialem Verlauf."""
    m = bpy.data.materials.get('Rotorscheibe')
    if m is None:
        m = bpy.data.materials.new('Rotorscheibe')
        nt = m.node_tree
        p = nt.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value = T.srgb('#1E1D25')
        p.inputs['Roughness'].default_value = 0.5
        tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        mix = nt.nodes.new('ShaderNodeMixShader')
        tc = nt.nodes.new('ShaderNodeTexCoord')
        grad = nt.nodes.new('ShaderNodeTexGradient'); grad.gradient_type = 'SPHERICAL'
        mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (11, 11, 11)
        nt.links.new(tc.outputs['Object'], mp.inputs[0])
        nt.links.new(mp.outputs[0], grad.inputs[0])
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
        ramp.color_ramp.elements[1].position = 0.6
        ramp.color_ramp.elements[1].color = (0.22, 0.22, 0.22, 1)
        nt.links.new(grad.outputs['Fac'], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], mix.inputs[0])
        o = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(p.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], o.inputs['Surface'])
    ob = puck(name, 0.09, -0.0005, 0.0005, 0, 0, segs=64, mat=m, coll=coll)
    return ob
