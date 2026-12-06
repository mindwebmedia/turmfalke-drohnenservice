"""Stufenring: glatter Ring, der in einem Abschnitt in Rasterstufen übergeht."""
import math
from geo import f

def stepped_ring(cx, cy, R, t, a_start, a_end, steps, grid=None):
    """Ring um (cx, cy) mit Außenradius R und Stärke t.
    Zwischen a_start und a_end (Grad, im Uhrzeigersinn, a_end > a_start) läuft er als Treppe mit `steps` Stufen.
    Treppe: Ecken liegen auf dem Kreis, abwechselnd waagrecht und senkrecht.
    Rückgabe: geschlossener Pfad (außen) und Loch (innen)."""
    def P(r, a):
        th = math.radians(a)
        return (cx + r * math.cos(th), cy + r * math.sin(th))
    def stairs(r):
        ang = [a_start + (a_end - a_start) * k / steps for k in range(steps + 1)]
        pts = [P(r, ang[0])]
        for k in range(steps):
            p, q = P(r, ang[k]), P(r, ang[k + 1])
            # im Viertel rechts unten: erst senkrecht, dann waagrecht (Ecke außen)
            pts.append((p[0], q[1]))
            pts.append(q)
        return pts
    o_st = stairs(R)
    i_st = stairs(R - t)
    large = 1 if (360 - (a_end - a_start)) > 180 else 0
    # außen: Treppe von a_start bis a_end, dann Bogen zurück zu a_start (im Uhrzeigersinn weiter)
    d = f"M{f(o_st[0][0])} {f(o_st[0][1])}"
    for x, y in o_st[1:]:
        d += f"L{f(x)} {f(y)}"
    s = P(R, a_start)
    d += f"A{f(R)} {f(R)} 0 {large} 1 {f(s[0])} {f(s[1])}Z"
    # innen gegen den Uhrzeigersinn: Bogen von a_start rückwärts bis a_end, dann Treppe zurück
    ri = R - t
    ie = P(ri, a_end)
    d += f"M{f(i_st[0][0])} {f(i_st[0][1])}A{f(ri)} {f(ri)} 0 {large} 0 {f(ie[0])} {f(ie[1])}"
    for x, y in reversed(i_st[:-1]):
        d += f"L{f(x)} {f(y)}"
    return d + "Z"
