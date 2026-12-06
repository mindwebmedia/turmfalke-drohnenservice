"""Pfade verkürzen: relative Befehle, wenige Nachkommastellen. Der laufende Punkt wird mit den
gerundeten Werten mitgeführt, damit sich keine Rundungsfehler aufsummieren."""
from pfad import parse


def num(v, nd):
    s = f"{v:.{nd}f}".rstrip("0").rstrip(".")
    if s in ("-0", ""):
        s = "0"
    if s.startswith("0."):
        s = s[1:]
    elif s.startswith("-0."):
        s = "-" + s[2:]
    return s


def join(nums):
    out = ""
    prev = ""
    for s in nums:
        if prev:
            # Trennzeichen nur, wenn nötig: vor Zahl ohne Minus und ohne führenden Punkt, oder Punkt nach Zahl mit Punkt
            if s.startswith("-"):
                pass
            elif s.startswith(".") and "." in prev:
                pass
            else:
                out += " "
        out += s
        prev = s
    return out


def minify(d, nd=2):
    q = 10 ** nd
    r = lambda v: round(v * q) / q  # noqa: E731
    res = []
    cx = cy = 0.0     # laufender Punkt, wie ihn der Renderer sieht (gerundet)
    sx = sy = 0.0
    for cmd, a in parse(d):
        if cmd == "Z":
            res.append("z")
            cx, cy = sx, sy
            continue
        if cmd == "M":
            dx, dy = r(a[0] - cx), r(a[1] - cy)
            res.append("m" + join([num(dx, nd), num(dy, nd)]))
            cx, cy = r(cx + dx), r(cy + dy)
            sx, sy = cx, cy
        elif cmd == "L":
            dx, dy = r(a[0] - cx), r(a[1] - cy)
            if dx == 0 and dy == 0:
                continue
            if dy == 0:
                res.append("h" + num(dx, nd))
            elif dx == 0:
                res.append("v" + num(dy, nd))
            else:
                res.append("l" + join([num(dx, nd), num(dy, nd)]))
            cx, cy = r(cx + dx), r(cy + dy)
        elif cmd == "H":
            dx = r(a[0] - cx)
            if dx == 0:
                continue
            res.append("h" + num(dx, nd))
            cx = r(cx + dx)
        elif cmd == "V":
            dy = r(a[0] - cy)
            if dy == 0:
                continue
            res.append("v" + num(dy, nd))
            cy = r(cy + dy)
        elif cmd == "A":
            rx, ry, rot, la, sw, x, y = a
            dx, dy = r(x - cx), r(y - cy)
            res.append("a" + join([num(rx, nd), num(ry, nd), num(rot, 0), str(int(la)), str(int(sw)), num(dx, nd), num(dy, nd)]))
            cx, cy = r(cx + dx), r(cy + dy)
        elif cmd == "Q":
            x1, y1, x, y = a
            p = [r(x1 - cx), r(y1 - cy), r(x - cx), r(y - cy)]
            res.append("q" + join([num(v, nd) for v in p]))
            cx, cy = r(cx + p[2]), r(cy + p[3])
        elif cmd == "C":
            x1, y1, x2, y2, x, y = a
            p = [r(x1 - cx), r(y1 - cy), r(x2 - cx), r(y2 - cy), r(x - cx), r(y - cy)]
            res.append("c" + join([num(v, nd) for v in p]))
            cx, cy = r(cx + p[4]), r(cy + p[5])
    return "".join(res)
