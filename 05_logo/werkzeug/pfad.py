"""Absolute SVG Pfade (M L H V A C Z) drehen und spiegeln, exakt für Vielfache von 90 Grad."""
import re
from geo import f

TOK = re.compile(r"[MLHVACQZmlhvacqz]|-?\d*\.?\d+(?:e-?\d+)?")


def parse(d):
    """Absolute Pfadbefehle. Weitere Zahlenpaare nach M gelten als L (SVG Regel)."""
    toks = TOK.findall(d)
    out, i, cmd = [], 0, None
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t
            i += 1
            if cmd in "Zz":
                out.append(("Z", []))
            continue
        n = {"M": 2, "L": 2, "H": 1, "V": 1, "A": 7, "C": 6, "Q": 4}[cmd]
        out.append((cmd, [float(x) for x in toks[i:i + n]]))
        i += n
        if cmd == "M":
            cmd = "L"
    return out


def transform(d, fn, mirror=False):
    """fn(x, y) -> (x, y). mirror=True, wenn fn die Orientierung umkehrt (Bögen: sweep flag tauschen)."""
    out = []
    cur = (0.0, 0.0)
    for cmd, a in parse(d):
        if cmd == "Z":
            out.append("Z")
        elif cmd in "ML":
            x, y = fn(a[0], a[1])
            cur = (a[0], a[1])
            out.append(f"{cmd}{f(x)} {f(y)}")
        elif cmd == "H":
            cur = (a[0], cur[1])
            x, y = fn(*cur)
            out.append(f"L{f(x)} {f(y)}")
        elif cmd == "V":
            cur = (cur[0], a[0])
            x, y = fn(*cur)
            out.append(f"L{f(x)} {f(y)}")
        elif cmd == "A":
            rx, ry, rot, la, sw, x, y = a
            nx, ny = fn(x, y)
            # gleichmäßige Skalierung der Radien aus der Abbildung bestimmen
            p0, p1 = fn(x, y), fn(x + 1.0, y)
            k = ((p1[0] - p0[0]) ** 2 + (p1[1] - p0[1]) ** 2) ** 0.5
            rx, ry = rx * k, ry * k
            cur = (x, y)
            if mirror:
                sw = 1 - sw
            out.append(f"A{f(rx)} {f(ry)} {f(rot)} {int(la)} {int(sw)} {f(nx)} {f(ny)}")
        elif cmd == "C":
            p = [fn(a[0], a[1]), fn(a[2], a[3]), fn(a[4], a[5])]
            cur = (a[4], a[5])
            out.append("C" + " ".join(f"{f(px)} {f(py)}" for px, py in p))
        elif cmd == "Q":
            p = [fn(a[0], a[1]), fn(a[2], a[3])]
            cur = (a[2], a[3])
            out.append("Q" + " ".join(f"{f(px)} {f(py)}" for px, py in p))
    return "".join(out)


def rot90(d, k, cx=24.0, cy=24.0):
    """Um (cx, cy) um k * 90 Grad im Uhrzeigersinn (Bildschirm) drehen."""
    def fn(x, y):
        dx, dy = x - cx, y - cy
        for _ in range(k % 4):
            dx, dy = -dy, dx
        return cx + dx, cy + dy
    return transform(d, fn)


def mirror_x(d, cx=24.0):
    return transform(d, lambda x, y: (2 * cx - x, y), mirror=True)


def scale_translate(d, s, tx, ty):
    return transform(d, lambda x, y: (x * s + tx, y * s + ty)) if s > 0 else d
