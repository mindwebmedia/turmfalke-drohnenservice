/**
 * Marken Visuals aus Code: neun Varianten im Blick von oben (02_design/art-direction.md, Abschnitt 4).
 *
 * Übertragung von 02_design/visuals/brand-visuals.js (Design Agent, Version 1.2.0) nach TypeScript.
 * Geometrie, Zufall (seed) und Aufbau sind unverändert. Geändert für die Website:
 *   Farben     nur als Verweis auf Tokens (var(--ds-viz-*) aus tokens.css). Die Wärmebild Skala ist dort in 51 Stufen
 *              hinterlegt, in OKLab gemischt. Keine festen Farben im Code (check:boundaries).
 *   Schrift    über die Klasse tf-viz (components.css), kein font-family im SVG.
 *   Karte      einsatzgebiet() zeigt keine Entfernungsringe mehr: Anfahrt und Rechner rechnen nach Fahrstrecke,
 *              Kreise würden Zonen nach Luftlinie behaupten. Stattdessen Gradnetz, Maßstab und die Lage der Orte.
 *
 * Jede Funktion liefert SVG Text mit viewBox 0 0 600 400 (3:2). Andere Verhältnisse schneiden mittig zu (slice).
 * Gleicher seed, gleiches Bild. Beschriftungen tragen die Klasse tf-l (blendet unter 26rem Bildbreite aus).
 * Signalgelb kommt nie vor. Der Text wird in svg-tree.ts in React Elemente übersetzt.
 */

export type VisualTone = 'hell' | 'nacht';

export interface Befund {
  x: number;
  y: number;
  art: 'zelle' | 'strang' | 'diode' | string;
}

export interface VisualOptions {
  seed?: string | number;
  tone?: VisualTone;
  labels?: boolean;
  marken?: boolean;
  ausschnitt?: readonly number[];
  mode?: string | null;
  rings?: boolean;
  ringLabel?: boolean;
  legende?: boolean;
  befunde?: readonly Befund[] | null;
  ratio?: number;
  hotCol?: number;
  punkt?: boolean;
  feld?: boolean;
  fokus?: readonly string[];
  /** Nur intern (dreiSichten): Module außerhalb dieses Rechtecks [x0, y0, x1, y1] nicht ausgeben. Der Zufall läuft gleich weiter. */
  sichtbar?: readonly [number, number, number, number];
}

const W = 600;
const H = 400;

const v = (name: string) => `var(--ds-viz-${name})`;

const PAL = {
  night: v('night'),
  nightSurface: v('night-surface'),
  nightStrong: v('night-strong'),
  paper: v('paper'),
  paperMuted: v('paper-muted'),
  paperStrong: v('paper-strong'),
  ink: v('ink'),
  inkSubtle: v('ink-subtle'),
  line: v('line'),
  lineStrong: v('line-strong'),
  brand: v('brand'),
  accent: v('accent'),
  lilac: v('lilac'),
  white: v('white'),
  danger: v('danger'),
  warning: v('warning'),
  success: v('success'),
};
type Palette = typeof PAL;

/** Wärmebild Skala: t von 0 (kalt) bis 1 (heiß), gerundet auf die 51 Stufen aus tokens.css. */
function thermal(t: number): string {
  const step = Math.round(Math.max(0, Math.min(1, t)) * 50);
  return v(`t${String(step).padStart(2, '0')}`);
}

/* ---------- Hilfen ---------- */
const f = (n: number) => Math.round(n * 10) / 10;

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const seedOf = (opts: VisualOptions) => (typeof opts.seed === 'string' ? hash(opts.seed) : opts.seed || 7);

interface ToneSet {
  p: Palette;
  night: boolean;
  bg: string;
  face: string;
  main: string;
  fine: string;
  text: string;
  textSoft: string;
  markFill: string;
  markText: string;
}

function tone(opts: VisualOptions): ToneSet {
  const p = PAL;
  const night = opts.tone === 'nacht';
  return {
    p,
    night,
    bg: night ? p.night : p.paperMuted,
    face: night ? p.nightSurface : p.paper,
    main: night ? p.lilac : p.brand,
    fine: night ? p.lilac : p.accent,
    text: night ? p.white : p.ink,
    textSoft: night ? p.lilac : p.inkSubtle,
    markFill: night ? p.white : p.brand,
    markText: night ? p.night : p.white,
  };
}

function wrap(inner: string, t: ToneSet, opts: VisualOptions, label: string): string {
  const vb = opts.ausschnitt && opts.ausschnitt.length === 4 ? opts.ausschnitt.join(' ') : `0 0 ${W} ${H}`;
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" class="tf-viz"><rect width="${W}" height="${H}" fill="${t.bg}"/>${inner}</svg>`;
}

interface TextOptions {
  size?: number;
  weight?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  rotate?: number;
}

function txt(x: number, y: number, s: string, o: TextOptions = {}): string {
  return (
    `<text class="tf-l" x="${f(x)}" y="${f(y)}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 600}" fill="${o.fill ?? PAL.ink}"` +
    (o.anchor ? ` text-anchor="${o.anchor}"` : '') +
    (o.rotate ? ` transform="rotate(${f(o.rotate)} ${f(x)} ${f(y)})"` : '') +
    ` style="font-variant-numeric:tabular-nums;letter-spacing:.01em">${s}</text>`
  );
}

/** Der ruhige Punkt: Punkt mit einem Ring. */
function punkt(x: number, y: number, color: string, o: { r?: number } = {}): string {
  const r = o.r ?? 4.5;
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.3)}" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${color}"/>`;
}

/** Nummerierter Befundpunkt. */
function marke(x: number, y: number, n: number, t: { markFill: string; markText: string }): string {
  return `<circle class="tf-l" cx="${f(x)}" cy="${f(y)}" r="11" fill="${t.markFill}"/>` + txt(x, y + 4.5, String(n), { size: 13, weight: 700, fill: t.markText, anchor: 'middle' });
}

/** Maßlinie mit Schrägstrichen an den Enden und Maßzahl in der Mitte. */
function mass(x1: number, y1: number, x2: number, y2: number, label: string, t: ToneSet): string {
  const horizontal = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const tick = 5;
  let s =
    `<g stroke="${t.textSoft}" stroke-width="1" fill="none"><path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"/>` +
    `<path d="M${f(x1 - tick)} ${f(y1 + tick)}L${f(x1 + tick)} ${f(y1 - tick)}M${f(x2 - tick)} ${f(y2 + tick)}L${f(x2 + tick)} ${f(y2 - tick)}"/></g>`;
  const wLabel = label.length * 6.4 + 12;
  if (horizontal) {
    s += `<rect class="tf-l" x="${f(mx - wLabel / 2)}" y="${f(my - 8)}" width="${f(wLabel)}" height="16" fill="${t.bg}"/>` + txt(mx, my + 4.5, label, { size: 13, fill: t.text, anchor: 'middle' });
  } else {
    s += `<rect class="tf-l" x="${f(mx - 8)}" y="${f(my - wLabel / 2)}" width="16" height="${f(wLabel)}" fill="${t.bg}"/>` + txt(mx + 4.5, my, label, { size: 13, fill: t.text, anchor: 'middle', rotate: -90 });
  }
  return s;
}

/** Legende der Wärmebild Skala mit zwei Beschriftungen. Verlauf in 11 Stufen aus OKLab. */
function skala(x: number, y: number, w: number, t: ToneSet, minLabel: string, maxLabel: string, id: string): string {
  let stops = '';
  for (let i = 0; i <= 10; i++) stops += `<stop offset="${i / 10}" stop-color="${thermal(i / 10)}"/>`;
  return (
    `<defs><linearGradient id="${id}">${stops}</linearGradient></defs>` +
    `<rect x="${x}" y="${y}" width="${w}" height="8" fill="url(#${id})" stroke="${t.p.white}" stroke-opacity=".5" stroke-width=".75"/>` +
    txt(x, y + 23, minLabel, { size: 12, fill: t.p.white }) +
    txt(x + w, y + 23, maxLabel, { size: 12, fill: t.p.white, anchor: 'end' })
  );
}

/* ---------- Höhenlinien: Feld, Marching Squares, Glättung ---------- */
type Pt = [number, number];

function field(nx: number, ny: number, cell: number, fn: (x: number, y: number) => number): Float32Array {
  const a = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) a[j * (nx + 1) + i] = fn(i * cell, j * cell);
  return a;
}

function isolines(a: Float32Array, nx: number, ny: number, cell: number, level: number): Pt[][] {
  const segs: [Pt, Pt][] = [];
  const val = (i: number, j: number) => a[j * (nx + 1) + i] ?? 0;
  const k = (p: number, q: number) => (level - p) / (q - p);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const A = val(i, j);
      const B = val(i + 1, j);
      const C = val(i + 1, j + 1);
      const D = val(i, j + 1);
      const idx = (A > level ? 8 : 0) | (B > level ? 4 : 0) | (C > level ? 2 : 0) | (D > level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const x = i * cell;
      const y = j * cell;
      const top: Pt = [x + cell * k(A, B), y];
      const right: Pt = [x + cell, y + cell * k(B, C)];
      const bottom: Pt = [x + cell * k(D, C), y + cell];
      const left: Pt = [x, y + cell * k(A, D)];
      if (idx === 1 || idx === 14) segs.push([left, bottom]);
      else if (idx === 2 || idx === 13) segs.push([bottom, right]);
      else if (idx === 3 || idx === 12) segs.push([left, right]);
      else if (idx === 4 || idx === 11) segs.push([top, right]);
      else if (idx === 6 || idx === 9) segs.push([top, bottom]);
      else if (idx === 7 || idx === 8) segs.push([top, left]);
      else if (idx === 5) {
        segs.push([top, left]);
        segs.push([bottom, right]);
      } else if (idx === 10) {
        segs.push([top, right]);
        segs.push([left, bottom]);
      }
    }
  return link(segs);
}

function link(segs: [Pt, Pt][]): Pt[][] {
  const key = (p: Pt) => `${Math.round(p[0] * 50)},${Math.round(p[1] * 50)}`;
  const map = new Map<string, number[]>();
  const used = new Uint8Array(segs.length);
  const lines: Pt[][] = [];
  segs.forEach((s, i) =>
    s.forEach((p) => {
      const kk = key(p);
      const list = map.get(kk);
      if (list) list.push(i);
      else map.set(kk, [i]);
    }),
  );
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    const seg = segs[i]!;
    const line: Pt[] = [seg[0], seg[1]];
    for (let dir = 0; dir < 2; dir++) {
      let grow = true;
      while (grow) {
        grow = false;
        const end = dir ? line[0]! : line[line.length - 1]!;
        const cand = map.get(key(end)) ?? [];
        for (const si of cand) {
          if (used[si]) continue;
          const s = segs[si]!;
          const other = key(s[0]) === key(end) ? s[1] : s[0];
          used[si] = 1;
          if (dir) line.unshift(other);
          else line.push(other);
          grow = true;
          break;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}

function smooth(pts: Pt[]): string {
  if (pts.length < 3) return 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L');
  let d = `M${f(pts[0]![0])} ${f(pts[0]![1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]!;
    const n = pts[i + 1]!;
    d += `Q${f(p[0])} ${f(p[1])} ${f((p[0] + n[0]) / 2)} ${f((p[1] + n[1]) / 2)}`;
  }
  const last = pts[pts.length - 1]!;
  return `${d}L${f(last[0])} ${f(last[1])}`;
}

function hills(r: () => number, n: number, box: [number, number, number, number]): (x: number, y: number) => number {
  const hs: { x: number; y: number; sx: number; sy: number; a: number; th: number }[] = [];
  for (let i = 0; i < n; i++) hs.push({ x: box[0] + r() * (box[2] - box[0]), y: box[1] + r() * (box[3] - box[1]), sx: 70 + r() * 90, sy: 50 + r() * 70, a: 0.55 + r() * 0.6, th: r() * Math.PI });
  return (x, y) => {
    let z = 0;
    for (const h of hs) {
      const dx = x - h.x;
      const dy = y - h.y;
      const c = Math.cos(h.th);
      const s = Math.sin(h.th);
      const u = dx * c + dy * s;
      const w = -dx * s + dy * c;
      z += h.a * Math.exp(-(u * u) / (2 * h.sx * h.sx) - (w * w) / (2 * h.sy * h.sy));
    }
    return z;
  };
}

/* ================= 1. Höhenlinien ================= */
export function hoehenlinien(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const r = rng(seedOf(opts));
  const cell = 12.5;
  const nx = 48;
  const ny = 32;
  const hf = hills(r, 4, [80, 60, 520, 340]);
  const main = { x: 330 + r() * 90, y: 150 + r() * 60 };
  const fn = (x: number, y: number) => {
    const dx = x - main.x;
    const dy = y - main.y;
    return hf(x, y) + 1.15 * Math.exp(-(dx * dx) / (2 * 120 * 120) - (dy * dy) / (2 * 85 * 85)) + (x - 300) * 0.0006;
  };
  const a = field(nx, ny, cell, fn);
  let zmax = 0;
  let px = main.x;
  let py = main.y;
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const z = a[j * (nx + 1) + i] ?? 0;
      if (z > zmax) {
        zmax = z;
        px = i * cell;
        py = j * cell;
      }
    }
  const levels = 13;
  let fineD = '';
  let idxD = '';
  let labels = '';
  const base = 280 + Math.floor(r() * 6) * 10;
  for (let l = 1; l <= levels; l++) {
    const level = (zmax * l) / (levels + 0.6);
    const lines = isolines(a, nx, ny, cell, level);
    const isIdx = l % 4 === 0;
    for (const line of lines) {
      const d = smooth(line);
      if (isIdx) idxD += d;
      else fineD += d;
      if (isIdx && opts.labels !== false && line.length > 14) {
        let best = -1;
        let bestScore = 1e9;
        for (let m = 4; m < line.length - 4; m++) {
          const p0 = line[m - 2]!;
          const p1 = line[m + 2]!;
          let ang = Math.abs(Math.atan2(p1[1] - p0[1], p1[0] - p0[0]));
          if (ang > Math.PI / 2) ang = Math.PI - ang;
          const pm = line[m]!;
          const score = ang * 60 + Math.abs(pm[0] - 180) * 0.2;
          if (pm[0] > 70 && pm[0] < 530 && pm[1] > 50 && pm[1] < 350 && score < bestScore) {
            bestScore = score;
            best = m;
          }
        }
        if (best > 0) {
          const b0 = line[best - 2]!;
          const b1 = line[best + 2]!;
          const bp = line[best]!;
          let deg = (Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) * 180) / Math.PI;
          if (deg > 90) deg -= 180;
          if (deg < -90) deg += 180;
          labels +=
            `<g class="tf-l" transform="rotate(${f(deg)} ${f(bp[0])} ${f(bp[1])})"><rect x="${f(bp[0] - 14)}" y="${f(bp[1] - 7)}" width="28" height="14" fill="${t.bg}"/>` +
            txt(bp[0], bp[1] + 4, String(base + l * 5), { size: 12, fill: t.main, anchor: 'middle' }) +
            '</g>';
        }
      }
    }
  }
  let inner =
    `<path d="${fineD}" fill="none" stroke="${t.fine}" stroke-opacity="${t.night ? 0.38 : 0.5}" stroke-width="1"/>` +
    `<path d="${idxD}" fill="none" stroke="${t.main}" stroke-width="1.6"/>` +
    labels;
  if (opts.punkt !== false) inner += punkt(px, py, t.main) + (opts.labels !== false ? txt(px + 16, py - 10, `${base + levels * 5 + 3},4`, { size: 13, fill: t.text }) : '');
  return wrap(inner, t, opts, 'Grafik: Höhenlinien eines Geländes mit Höhenpunkt');
}

/* ================= 2. Modulraster (PV Anlage von oben) ================= */
const MOD = { cols: 18, rows: 3, mw: 24, mh: 40, gap: 3, x0: 58, yA: 62, yB: 212 };

interface Cell {
  r: number;
  f: 'A' | 'B';
  c: number;
}

/** Modul, das einem Punkt des sichtbaren Bildes am nächsten liegt (x, y in Prozent, ratio = Breite durch Höhe des Bildplatzes). */
export function zelleBei(x: number, y: number, ratio = W / H): Cell {
  const visW = ratio >= W / H ? W : H * ratio;
  const visH = ratio >= W / H ? W / ratio : H;
  const vx = (W - visW) / 2 + (x / 100) * visW;
  const vy = (H - visH) / 2 + (y / 100) * visH;
  let best: Cell = { r: 0, f: 'A', c: 0 };
  let bd = 1e9;
  (['A', 'B'] as const).forEach((fld) => {
    for (let j = 0; j < MOD.rows; j++) {
      const d = Math.abs((fld === 'A' ? MOD.yA : MOD.yB) + j * (MOD.mh + MOD.gap) + MOD.mh / 2 - vy);
      if (d < bd) {
        bd = d;
        best = { r: j, f: fld, c: 0 };
      }
    }
  });
  best.c = Math.max(0, Math.min(MOD.cols - 1, Math.round((vx - MOD.x0 - MOD.mw / 2) / (MOD.mw + MOD.gap))));
  return best;
}

function modulInner(t: ToneSet, opts: VisualOptions, mode: string): string {
  const r = rng(seedOf(opts));
  const th = thermal;
  let s = '';
  const { cols, rows, mw, mh, gap, x0, yA, yB } = MOD;
  const isThermal = mode === 'thermal';
  const isPoints = mode === 'points';
  const isPhoto = mode === 'luftbild';
  const roofFill = isThermal ? th(0.07) : isPhoto ? t.p.paperStrong : t.p.paper;
  const roofStroke = isThermal ? t.p.lilac : isPhoto ? t.p.lineStrong : t.p.brand;
  s += `<rect x="40" y="40" width="520" height="320" fill="${roofFill}" stroke="${roofStroke}" stroke-opacity="${isThermal ? 0.35 : 1}" stroke-width="1.5"/>`;
  if (isPhoto) {
    let seams = '';
    for (let sx = 92; sx < 560; sx += 52) seams += `M${sx} 41V359`;
    s += `<path d="${seams}" stroke="${t.p.lineStrong}" stroke-opacity=".28" stroke-width="1"/>`;
  }
  s += `<path d="M40 200H560" stroke="${roofStroke}" stroke-opacity="${isThermal ? 0.3 : 0.55}" stroke-width="1"${isPhoto ? '' : ' stroke-dasharray="10 4 2 4"'}/>`;
  const skip: Record<string, number> = { '5,1,A': 1, '12,1,A': 1, '8,0,B': 1 };
  let hot: Cell | null = { c: opts.hotCol === undefined ? 13 : opts.hotCol, r: 0, f: 'A' };
  let strang: { r: number; f: 'A' | 'B'; c0: number; c1: number } | null = { r: 2, f: 'B', c0: 2, c1: 7 };
  let diode: Cell | null = { c: 4, r: 2, f: 'A' };
  if (opts.befunde) {
    hot = null;
    strang = null;
    diode = null;
    opts.befunde.forEach((b) => {
      const z = zelleBei(b.x, b.y, opts.ratio);
      if (b.art === 'strang') {
        const c0 = Math.max(0, Math.min(cols - 6, z.c - 3));
        strang = { r: z.r, f: z.f, c0, c1: c0 + 5 };
      } else if (b.art === 'diode') diode = z;
      else hot = z;
    });
  }
  const hotCell = hot as Cell | null;
  const diodeCell = diode as Cell | null;
  const strangRow = strang as { r: number; f: 'A' | 'B'; c0: number; c1: number } | null;
  [hotCell, diodeCell].forEach((z) => {
    if (z) delete skip[`${z.c},${z.r},${z.f}`];
  });
  if (strangRow) for (let q = strangRow.c0; q <= strangRow.c1; q++) delete skip[`${q},${strangRow.r},${strangRow.f}`];
  let pts = '';
  const box = opts.sichtbar;
  const outside = (x: number, y: number) => box !== undefined && (x + mw < box[0] || x > box[2] || y + mh < box[1] || y > box[3]);
  (['A', 'B'] as const).forEach((fld) => {
    const y0 = fld === 'A' ? yA : yB;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * (mw + gap);
        const y = y0 + j * (mh + gap);
        const noise = (r() - 0.5) * 0.07;
        if (outside(x, y)) {
          // gleiche Zahl an Zufallswerten wie beim Zeichnen, damit die sichtbaren Module gleich bleiben
          if (isPoints && !skip[`${i},${j},${fld}`]) for (let q = 0; q < 30; q++) r();
          continue;
        }
        if (skip[`${i},${j},${fld}`]) {
          s += `<rect x="${x + 2}" y="${y + 8}" width="${mw - 4}" height="${mh - 16}" fill="${isThermal ? th(0) : isPhoto ? t.p.paper : t.p.paperMuted}" stroke="${roofStroke}" stroke-opacity="${isPhoto ? 0.9 : 0.5}" stroke-width="1"/>`;
          continue;
        }
        if (isPhoto) {
          s +=
            `<rect x="${x}" y="${y}" width="${mw}" height="${mh}" fill="${noise > 0.012 ? t.p.nightStrong : t.p.nightSurface}" stroke="${t.p.lilac}" stroke-opacity=".45" stroke-width=".75"/>` +
            `<path d="M${x + 8} ${y}v${mh}M${x + 16} ${y}v${mh}M${x} ${y + 10}h${mw}M${x} ${y + 20}h${mw}M${x} ${y + 30}h${mw}" stroke="${t.p.lilac}" stroke-opacity=".16" stroke-width=".5"/>`;
          continue;
        }
        if (isPoints) {
          for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) pts += `M${f(x + 4 + a * 8 + (r() - 0.5) * 2)} ${f(y + 4 + b * 8 + (r() - 0.5) * 2)}h0`;
          continue;
        }
        let tt = 0.27 + noise - (i === 0 || i === cols - 1 ? 0.03 : 0);
        if (strangRow && fld === strangRow.f && j === strangRow.r && i >= strangRow.c0 && i <= strangRow.c1) tt = 0.47 + noise;
        const fill = isThermal ? th(tt) : t.p.paperStrong;
        s += `<rect x="${x}" y="${y}" width="${mw}" height="${mh}" fill="${fill}"${isThermal ? '' : ` stroke="${t.p.accent}" stroke-opacity=".55" stroke-width=".75"`}/>`;
        if (!isThermal) s += `<path d="M${x} ${y + mh / 2}h${mw}" stroke="${t.p.accent}" stroke-opacity=".3" stroke-width=".5"/>`;
        if (isThermal && diodeCell && fld === diodeCell.f && i === diodeCell.c && j === diodeCell.r) s += `<rect x="${x}" y="${y}" width="${mw / 3}" height="${mh}" fill="${th(0.7)}"/>`;
      }
  });
  if (isPoints) s += `<path d="${pts}" stroke="${t.p.brand}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
  const hx = hotCell ? x0 + hotCell.c * (mw + gap) + 14 : 0;
  const hy = hotCell ? (hotCell.f === 'A' ? yA : yB) + hotCell.r * (mh + gap) + 24 : 0;
  const id = `tf${seedOf(opts)}${mode}`;
  if (isThermal && hotCell) {
    s += `<defs><radialGradient id="${id}g"><stop offset="0" stop-color="${th(0.9)}" stop-opacity=".95"/><stop offset=".4" stop-color="${th(0.66)}" stop-opacity=".55"/><stop offset="1" stop-color="${th(0.5)}" stop-opacity="0"/></radialGradient></defs>`;
    s += `<circle cx="${hx}" cy="${hy}" r="36" fill="url(#${id}g)"/><rect x="${hx - 6}" y="${hy - 6}" width="12" height="12" fill="${th(1)}"/>`;
    if (opts.rings) {
      s +=
        `<g class="tf-rings" fill="none" stroke="${t.p.white}" stroke-width="1.25">` +
        `<ellipse class="tf-ring" pathLength="1" cx="${hx + 3}" cy="${hy + 4}" rx="40" ry="34" stroke-opacity=".85"/>` +
        `<ellipse class="tf-ring" pathLength="1" cx="${hx + 9}" cy="${hy + 11}" rx="70" ry="58" stroke-opacity=".55"/>` +
        `<ellipse class="tf-ring" pathLength="1" cx="${hx + 18}" cy="${hy + 20}" rx="106" ry="86" stroke-opacity=".3"/></g>`;
      if (opts.labels !== false && opts.ringLabel !== false) {
        const lx = hx + 9 + 70 * Math.cos(-0.5);
        const ly = hy + 11 + 58 * Math.sin(-0.5);
        s += `<rect class="tf-l" x="${f(lx - 19)}" y="${f(ly - 9)}" width="38" height="18" fill="${th(0.3)}"/>` + txt(lx, ly + 4.5, '+18 K', { size: 13, fill: t.p.white, anchor: 'middle' });
      }
    }
  }
  if (opts.marken !== false && !isPoints) {
    const mt = isThermal ? { markFill: t.p.white, markText: t.p.night } : { markFill: t.p.brand, markText: t.p.white };
    let n = 0;
    if (hotCell) s += marke(hx + 27, hy - 27, ++n, mt);
    if (strangRow)
      s += marke(
        strangRow.c0 > 0 ? x0 + strangRow.c0 * (mw + gap) - 16 : x0 + (strangRow.c1 + 1) * (mw + gap) + 13,
        (strangRow.f === 'A' ? yA : yB) + strangRow.r * (mh + gap) + mh / 2,
        ++n,
        mt,
      );
    if (diodeCell) s += marke(x0 + diodeCell.c * (mw + gap) + 4, (diodeCell.f === 'A' ? yA : yB) + (diodeCell.r + 1) * (mh + gap) + 11, ++n, mt);
  }
  if (isThermal && opts.legende) s += skala(420, 372, 130, t, '20 °C', '65 °C', `${id}s`);
  return s;
}

export function modulraster(input: VisualOptions = {}): string {
  let opts = input;
  let t = tone(opts);
  const mode = opts.mode || (t.night ? 'thermal' : 'plan');
  if (mode === 'thermal') {
    opts = { ...opts, tone: 'nacht' };
    t = tone(opts);
  }
  if (mode === 'luftbild') {
    opts = { ...opts, tone: 'hell' };
    t = tone(opts);
  }
  return wrap(
    modulInner(t, opts, mode),
    t,
    opts,
    mode === 'thermal'
      ? 'Beispiel: Wärmebild einer PV Anlage von oben mit auffälligen Modulen'
      : mode === 'luftbild'
        ? 'Beispiel: PV Anlage auf einem Hallendach von oben im sichtbaren Licht'
        : 'Grafik: PV Anlage auf einem Hallendach von oben',
  );
}

/* ================= 3. Punktwolke ================= */
export function punktwolke(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const r = rng(seedOf(opts));
  const yaw = (-38 * Math.PI) / 180;
  const pit = (52 * Math.PI) / 180;
  const sc = 6.9;
  const ox = 312;
  const oy = 236;
  const pr = (x: number, y: number, z: number): Pt => {
    const xr = (x - 29) * Math.cos(yaw) - (y - 12) * Math.sin(yaw);
    const yr = (x - 29) * Math.sin(yaw) + (y - 12) * Math.cos(yaw);
    return [ox + xr * sc, oy + (yr * Math.sin(pit) - z * Math.cos(pit)) * sc];
  };
  const faces = (nx: number, ny: number) => nx * Math.sin(yaw) + ny * Math.cos(yaw) > 0;
  const bins = ['', '', '', '', ''];
  const add = (x: number, y: number, z: number) => {
    const p = pr(x, y, z);
    const b = z < 0.4 ? 0 : z < 4 ? 1 : z < 8.2 ? 2 : z < 10 ? 3 : 4;
    if (p[0] > -5 && p[0] < 605 && p[1] > -5 && p[1] < 405) bins[b] += `M${f(p[0])} ${f(p[1])}h0`;
  };
  const st = 1.15;
  for (let i = 0; i < 900; i++) {
    const gx = -22 + r() * 104;
    const gy = -22 + r() * 70;
    const dd = Math.hypot(gx - 29, gy - 12);
    if (r() < 1.25 - dd / 52 && !(gx > 0 && gx < 44 && gy > 0 && gy < 24) && !(gx > 44 && gx < 58 && gy > 4 && gy < 18)) add(gx, gy, 0);
  }
  for (let i = 0; i <= 44 / st; i++)
    for (let j = 0; j <= 24 / st; j++) {
      const x = i * st + (r() - 0.5) * 0.5;
      const y = j * st + (r() - 0.5) * 0.5;
      add(x, y, 8 + 3 * (1 - Math.abs(y - 12) / 12));
    }
  for (let i = 0; i <= 14 / st; i++) for (let j = 0; j <= 14 / st; j++) add(44 + i * st + (r() - 0.5) * 0.4, 4 + j * st + (r() - 0.5) * 0.4, 5);
  const ws = 1.5;
  const wall = (x1: number, y1: number, x2: number, y2: number, h: number, nx: number, ny: number, gable = false) => {
    if (!faces(nx, ny)) return;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.floor(len / ws);
    for (let a = 0; a <= n; a++) {
      const u = a / n;
      const wx = x1 + (x2 - x1) * u;
      const wy = y1 + (y2 - y1) * u;
      const top = h + (gable ? 3 * (1 - Math.abs(wy - 12) / 12) : 0);
      for (let z = 0.8; z < top; z += ws) add(wx + (r() - 0.5) * 0.3, wy + (r() - 0.5) * 0.3, z);
    }
  };
  wall(0, 0, 44, 0, 8, 0, -1);
  wall(0, 24, 44, 24, 8, 0, 1);
  wall(0, 0, 0, 24, 8, -1, 0, true);
  wall(44, 0, 44, 24, 8, 1, 0, true);
  wall(44, 4, 58, 4, 5, 0, -1);
  wall(44, 18, 58, 18, 5, 0, 1);
  wall(58, 4, 58, 18, 5, 1, 0);
  (
    [
      [-9, 30],
      [8, 34],
      [66, -6],
      [70, 26],
      [-12, 4],
    ] as const
  ).forEach((c) => {
    for (let k = 0; k < 46; k++) {
      const aa = r() * 6.283;
      const rr = Math.sqrt(r()) * 3.1;
      const zz = 2.5 + r() * 5;
      add(c[0] + Math.cos(aa) * rr * (1 - Math.abs(zz - 5) / 6), c[1] + Math.sin(aa) * rr * (1 - Math.abs(zz - 5) / 6), zz);
    }
  });
  const cols = t.night ? [t.p.accent, t.p.accent, t.p.lilac, t.p.lilac, t.p.white] : [t.p.lineStrong, t.p.accent, t.p.accent, t.p.brand, t.p.ink];
  const ops = t.night ? [0.5, 0.8, 0.75, 1, 1] : [0.55, 0.6, 0.9, 1, 1];
  const wd = [1.5, 1.8, 2, 2.2, 2.4];
  let inner = '';
  for (let i = 0; i < 5; i++) inner += `<path d="${bins[i]}" stroke="${cols[i]}" stroke-opacity="${ops[i]}" stroke-width="${wd[i]}" stroke-linecap="round" fill="none"/>`;
  if (opts.punkt !== false) {
    const top = pr(22, 12, 30);
    const foot = pr(22, 12, 11);
    inner += `<path d="M${f(top[0])} ${f(top[1] + 12)}L${f(foot[0])} ${f(foot[1])}" stroke="${t.main}" stroke-width="1" stroke-dasharray="2 4"/>` + punkt(top[0], top[1], t.main);
  }
  if (opts.labels !== false) {
    const a1 = pr(0, 30, 0);
    const a2 = pr(44, 30, 0);
    inner +=
      `<path d="M${f(a1[0])} ${f(a1[1])}L${f(a2[0])} ${f(a2[1])}" stroke="${t.textSoft}" stroke-width="1"/>` +
      txt((a1[0] + a2[0]) / 2 - 6, (a1[1] + a2[1]) / 2 + 20, '44,0 m', { size: 13, fill: t.text, anchor: 'middle', rotate: (Math.atan2(a2[1] - a1[1], a2[0] - a1[0]) * 180) / Math.PI });
  }
  return wrap(inner, t, opts, 'Beispiel: Punktwolke einer Gewerbehalle, schräg von oben');
}

/* ================= 4. Dachaufsicht (Wohnhaus), hell als Plan, nacht als Wärmebild ================= */
function dachInner(t: ToneSet, opts: VisualOptions, isThermal: boolean): string {
  const th = thermal;
  let s = '';
  const id = `td${seedOf(opts)}${isThermal ? 'w' : 'p'}`;
  const photo = !isThermal && opts.mode === 'luftbild';
  const line = isThermal ? t.p.lilac : photo ? t.p.ink : t.p.brand;
  const lo = isThermal ? 0.4 : photo ? 0.7 : 1;
  const cross = '250,290 310,235 370,290 370,350 250,350';
  s +=
    `<defs><clipPath id="${id}m"><rect x="120" y="90" width="360" height="200"/></clipPath><clipPath id="${id}c"><polygon points="${cross}"/></clipPath>` +
    `<filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
  s += `<rect x="112" y="82" width="376" height="216" fill="none" stroke="${line}" stroke-opacity="${isThermal ? 0.2 : 0.35}" stroke-width="1"/>`;
  s += `<rect x="120" y="90" width="360" height="100" fill="${isThermal ? th(0.2) : photo ? t.p.lineStrong : t.p.paper}"/><rect x="120" y="190" width="360" height="100" fill="${isThermal ? th(0.25) : photo ? t.p.inkSubtle : t.p.paper}"/>`;
  let c = '';
  for (let y = 100; y < 290; y += 10) if (y !== 190) c += `M120 ${y}H480`;
  s += `<path d="${c}" stroke="${isThermal ? t.p.lilac : photo ? t.p.ink : t.p.accent}" stroke-opacity="${isThermal ? 0.1 : photo ? 0.22 : 0.28}" stroke-width=".75" clip-path="url(#${id}m)"/>`;
  s += `<polygon points="${cross}" fill="${isThermal ? th(0.23) : photo ? t.p.lineStrong : t.p.paper}"/>`;
  if (photo) s += `<polygon points="310,235 370,290 370,350 310,350" fill="${t.p.inkSubtle}"/>`;
  c = '';
  for (let x = 260; x < 370; x += 10) if (x !== 310) c += `M${x} 230V350`;
  s += `<path d="${c}" stroke="${isThermal ? t.p.lilac : photo ? t.p.ink : t.p.accent}" stroke-opacity="${isThermal ? 0.1 : photo ? 0.22 : 0.28}" stroke-width=".75" clip-path="url(#${id}c)"/>`;
  if (isThermal) {
    s +=
      `<g filter="url(#${id}b)"><path d="M205 190H338" stroke="${th(0.72)}" stroke-width="9" stroke-linecap="round"/><ellipse cx="150" cy="272" rx="26" ry="13" fill="${th(0.58)}"/>` +
      `<rect x="392" y="144" width="30" height="30" fill="${th(0.8)}"/><rect x="164" y="209" width="42" height="52" fill="${th(0.6)}"/><rect x="209" y="209" width="42" height="52" fill="${th(0.6)}"/></g>`;
    s += `<path d="M215 190H330" stroke="${th(0.9)}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  s +=
    `<g fill="none" stroke="${line}" stroke-opacity="${lo}"><rect x="120" y="90" width="360" height="200" stroke-width="1.75"/><path d="M120 190H480" stroke-width="1.75"/>` +
    '<path d="M250 290L310 235L370 290M310 235V350M250 290V350H370V290" stroke-width="1.5"/></g>';
  s += `<rect x="398" y="150" width="18" height="18" fill="${isThermal ? th(0.95) : t.p.paperStrong}" stroke="${line}" stroke-opacity="${lo}" stroke-width="1.5"/>`;
  [170, 215].forEach((wx) => {
    s += `<rect x="${wx}" y="215" width="30" height="40" fill="${isThermal ? th(0.42) : t.p.paperMuted}" stroke="${isThermal ? th(0.78) : line}" stroke-width="${isThermal ? 3 : 1.5}"/>`;
  });
  if (opts.marken !== false) {
    const mt = isThermal ? { markFill: t.p.white, markText: t.p.night } : t;
    s += marke(352, 176, 1, mt) + marke(430, 136, 2, mt) + marke(150, 254, 3, mt);
  }
  if (!isThermal && !photo && opts.labels !== false) {
    s += mass(120, 376, 480, 376, '14,40 m', t) + mass(510, 90, 510, 290, '8,00 m', t);
    s += `<path d="M548 70V38M548 38l-5 9M548 38l5 9" stroke="${t.textSoft}" stroke-width="1.25" fill="none"/>` + txt(548, 84, 'N', { size: 13, fill: t.text, anchor: 'middle' });
  }
  if (isThermal && opts.legende) s += skala(420, 372, 130, t, '2 °C', '14 °C', `${id}s`);
  return s;
}

export function dachaufsicht(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const isThermal = t.night;
  return wrap(
    dachInner(t, opts, isThermal),
    t,
    opts,
    isThermal
      ? 'Beispiel: Wärmebild eines Wohnhausdachs von oben mit warmen Stellen an First, Dachfenster und Traufe'
      : opts.mode === 'luftbild'
        ? 'Beispiel: Schieferdach eines Wohnhauses von oben im sichtbaren Licht'
        : 'Grafik: Dachaufsicht eines Wohnhauses mit Maßen und Prüfpunkten',
  );
}

/* ================= 5. Flugraster ================= */
export function flugraster(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const poly: Pt[] = [
    [92, 300],
    [138, 92],
    [428, 62],
    [522, 172],
    [470, 332],
  ];
  const ang = (-7 * Math.PI) / 180;
  const cx = 300;
  const cy = 200;
  let s = '';
  const rot = (p: Pt, a: number): Pt => {
    const dx = p[0] - cx;
    const dy = p[1] - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const rp = poly.map((p) => rot(p, -ang));
  const pathPts: Pt[] = [];
  let foot = '';
  let dots = '';
  let flip = false;
  for (let y = 98; y <= 316; y += 36) {
    const xs: number[] = [];
    for (let i = 0; i < rp.length; i++) {
      const a = rp[i]!;
      const b = rp[(i + 1) % rp.length]!;
      if ((a[1] - y) * (b[1] - y) < 0) xs.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
    }
    if (xs.length < 2) continue;
    xs.sort((m, n) => m - n);
    const first = xs[0]!;
    const lastX = xs[xs.length - 1]!;
    const pa = rot([first - 10, y], ang);
    const pb = rot([lastX + 10, y], ang);
    for (let x = first + 14; x < lastX - 8; x += 40) {
      const p = rot([x, y], ang);
      foot += `<rect x="${f(p[0] - 30)}" y="${f(p[1] - 23)}" width="60" height="46" transform="rotate(${f((ang * 180) / Math.PI)} ${f(p[0])} ${f(p[1])})"/>`;
      dots += `M${f(p[0])} ${f(p[1])}h0`;
    }
    if (flip) pathPts.push(pb, pa);
    else pathPts.push(pa, pb);
    flip = !flip;
  }
  const points = poly.map((p) => p.join(',')).join(' ');
  s += `<polygon points="${points}" fill="${t.face}" stroke="${t.main}" stroke-opacity=".9" stroke-width="1.5" stroke-dasharray="12 4 2 4"/>`;
  const cid = `tfl${seedOf(opts)}${t.night ? 'n' : 'h'}`;
  s += `<defs><clipPath id="${cid}"><polygon points="${points}"/></clipPath></defs>`;
  if (opts.feld) {
    let rowsD = '';
    let hatch = '';
    const dmg = '238,182 276,156 312,166 350,150 384,192 366,214 372,244 326,262 292,248 256,254 232,222';
    for (let ry = 70; ry < 340; ry += 9) rowsD += `M80 ${ry}L540 ${ry - 26}`;
    for (let hx = 150; hx < 520; hx += 9) hatch += `M${hx} 130L${hx - 130} 290`;
    s += `<path d="${rowsD}" stroke="${t.fine}" stroke-opacity="${t.night ? 0.22 : 0.3}" stroke-width="1" clip-path="url(#${cid})"/>`;
    s += `<defs><clipPath id="${cid}d"><polygon points="${dmg}"/></clipPath></defs>`;
    s += `<polygon points="${dmg}" fill="${t.bg}"/><path d="${hatch}" stroke="${t.main}" stroke-opacity=".7" stroke-width="1.25" clip-path="url(#${cid}d)"/>`;
    s += `<polygon points="${dmg}" fill="none" stroke="${t.main}" stroke-width="1.75" stroke-linejoin="round"/>`;
  } else {
    s += `<g fill="none" stroke="${t.textSoft}" stroke-opacity=".7" stroke-width="1"><rect x="206" y="150" width="150" height="74"/><path d="M206 187H356"/><rect x="376" y="196" width="62" height="46"/><path d="M118 262L250 282L452 268" stroke-dasharray="3 5"/></g>`;
  }
  if (!opts.feld) s += `<g clip-path="url(#${cid})" fill="${t.fine}" fill-opacity="${t.night ? 0.1 : 0.07}">${foot}</g>`;
  s += `<path d="M${pathPts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}" fill="none" stroke="${t.main}" stroke-opacity="${opts.feld ? 0.45 : 1}" stroke-width="${opts.feld ? 1.25 : 1.75}" stroke-linejoin="round"/>`;
  if (!opts.feld) s += `<path d="${dots}" stroke="${t.main}" stroke-width="4.5" stroke-linecap="round"/>`;
  const start = pathPts[0] ?? [92, 300];
  s += punkt(start[0], start[1], t.main);
  if (opts.labels !== false) {
    s += txt(start[0] - 2, start[1] - 18, 'Start', { size: 13, fill: t.text, anchor: 'middle' });
    if (opts.feld)
      s +=
        `<rect class="tf-l" x="398" y="196" width="66" height="34" fill="${t.bg}"/>` +
        txt(431, 212, '0,84 ha', { size: 15, weight: 700, fill: t.main, anchor: 'middle' }) +
        txt(431, 225, 'Schadfläche', { size: 11, fill: t.textSoft, anchor: 'middle' });
  }
  return wrap(s, t, opts, opts.feld ? 'Beispiel: Feld von oben mit markierter Schadfläche, Flächenangabe und Flugbahn' : 'Grafik: Flugbahn in Bahnen über einem Grundstück mit Aufnahmepunkten');
}

/* ================= 6. Geländeschnitt mit Volumen ================= */
export function gelaendeschnitt(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const cell = 6;
  const nx = 100;
  const ny = 40;
  let s = '';
  const fn = (x: number, y: number) => {
    const a = (x - 290) / 150;
    const b = (y - 128) / 62;
    const c = (x - 430) / 60;
    const d = (y - 150) / 40;
    return Math.exp(-(a * a + b * b)) + 0.42 * Math.exp(-(c * c + d * d));
  };
  const a = field(nx, ny, cell, fn);
  let fine = '';
  let idx = '';
  for (let l = 1; l <= 8; l++) {
    const ls = isolines(a, nx, ny, cell, l / 8.6);
    for (const line of ls) {
      if (l % 4 === 0) idx += smooth(line);
      else fine += smooth(line);
    }
  }
  s += `<path d="${fine}" fill="none" stroke="${t.fine}" stroke-opacity=".5" stroke-width="1"/><path d="${idx}" fill="none" stroke="${t.main}" stroke-width="1.6"/>`;
  s += `<path d="M70 128H530" stroke="${t.text}" stroke-width="1.25" stroke-dasharray="14 4 2 4"/>`;
  s += `<circle cx="70" cy="128" r="11" fill="${t.bg}" stroke="${t.text}" stroke-width="1.25"/>` + txt(70, 132.5, 'A', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
  s += `<circle cx="530" cy="128" r="11" fill="${t.bg}" stroke="${t.text}" stroke-width="1.25"/>` + txt(530, 132.5, 'B', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
  const base = 362;
  const hh = 92;
  let d = `M82 ${base}`;
  let peak: Pt = [0, base];
  for (let x = 82; x <= 518; x += 4) {
    const yy = base - fn(x, 128) * hh;
    d += `L${x} ${f(yy)}`;
    if (yy < peak[1]) peak = [x, yy];
  }
  s += `<path d="${d}L518 ${base}Z" fill="${t.fine}" fill-opacity="${t.night ? 0.22 : 0.14}"/><path d="${d.replace(`M82 ${base}L`, 'M')}" fill="none" stroke="${t.main}" stroke-width="1.9"/>`;
  s += `<path d="M70 ${base}H530" stroke="${t.text}" stroke-width="1.25"/><path d="M70 143V${base + 6}M530 143V${base + 6}" stroke="${t.textSoft}" stroke-width="1" stroke-dasharray="2 4"/>`;
  if (opts.labels !== false) {
    s += `<path d="M${peak[0]} ${f(peak[1])}V${base}" stroke="${t.textSoft}" stroke-width="1"/>` + txt(peak[0] + 8, (peak[1] + base) / 2 + 4, '6,20 m', { size: 13, fill: t.text });
    s += txt(70, base + 22, 'A', { size: 13, weight: 700, fill: t.text, anchor: 'middle' }) + txt(530, base + 22, 'B', { size: 13, weight: 700, fill: t.text, anchor: 'middle' });
    s += txt(518, base - 62, '1.240 m³', { size: 20, weight: 700, fill: t.main, anchor: 'end' }) + txt(518, base - 44, 'Volumen', { size: 13, fill: t.textSoft, anchor: 'end' });
  }
  s += punkt(peak[0], 128, t.main);
  return wrap(s, t, opts, 'Beispiel: Höhenlinien einer Halde mit Schnitt von A nach B und Volumen');
}

/* ================= 7. Einsatzgebiet: Ottweiler und die Kernorte, ohne Entfernungsringe ================= */
/** Name, Breite, Länge, Versatz der Beschriftung x und y, Ausrichtung. Koordinaten gerundet (FAKTEN_OFFEN). */
const ORTE: readonly [string, number, number, number, number, 'start' | 'middle' | 'end'][] = [
  ['Saarbrücken', 49.234, 6.997, 0, 21, 'middle'],
  ['Neunkirchen', 49.345, 7.18, -8, 20, 'end'],
  ['Homburg', 49.327, 7.339, 10, -4, 'start'],
  ['Saarlouis', 49.313, 6.752, -10, 5, 'end'],
  ['St. Wendel', 49.467, 7.167, 10, -5, 'start'],
  ['Kaiserslautern', 49.444, 7.769, 10, 5, 'start'],
  ['Trier', 49.757, 6.641, -10, 5, 'end'],
  ['Mainz', 49.999, 8.274, 10, 5, 'start'],
];

export function einsatzgebiet(opts: VisualOptions = {}): string {
  const t = tone(opts);
  const lat0 = 49.401;
  const lon0 = 7.164;
  const k = 3.4;
  const kx = Math.cos((lat0 * Math.PI) / 180) * 111.32 * k;
  const ky = 110.57 * k;
  // Ottweiler so legen, dass die Orte mittig im Bild stehen.
  const cx = 226;
  const cy = 278;
  const pos = (lat: number, lon: number): Pt => [cx + (lon - lon0) * kx, cy - (lat - lat0) * ky];
  let s = '';
  // Gradnetz: echte Längen und Breitengrade, keine Grenzen und keine Straßen.
  let grid = '';
  let gridLabels = '';
  for (let lat = 48.75; lat <= 50.5; lat += 0.25) {
    const y = pos(lat, lon0)[1];
    if (y < 8 || y > 392) continue;
    grid += `M0 ${f(y)}H600`;
    gridLabels += txt(594, y - 5, `${lat.toFixed(2).replace('.', ',')}° N`, { size: 11, weight: 500, fill: t.textSoft, anchor: 'end' });
  }
  for (let lon = 6; lon <= 8.75; lon += 0.5) {
    const x = pos(lat0, lon)[0];
    if (x < 8 || x > 592) continue;
    grid += `M${f(x)} 0V400`;
    gridLabels += txt(x + 5, 16, `${lon.toFixed(1).replace('.', ',')}° O`, { size: 11, weight: 500, fill: t.textSoft });
  }
  s += `<path d="${grid}" fill="none" stroke="${t.fine}" stroke-opacity="${t.night ? 0.16 : 0.22}" stroke-width="1"/>`;
  if (opts.labels !== false) s += gridLabels;
  const fokus = opts.fokus ? [...opts.fokus] : [];
  ORTE.forEach((o) => {
    const p = pos(o[1], o[2]);
    const hit = fokus.includes(o[0]);
    const dim = fokus.length > 0 && !hit;
    if (hit) s += punkt(p[0], p[1], t.main, { r: 3.6 });
    else s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="3.2" fill="${dim ? t.textSoft : t.text}"/>`;
    if (opts.labels !== false)
      s += txt(p[0] + o[3] + (hit ? (o[5] === 'end' ? -4 : o[5] === 'start' ? 4 : 0) : 0), p[1] + o[4] + (hit && o[5] === 'middle' ? 6 : 0), o[0], {
        size: 14,
        weight: hit ? 700 : 500,
        fill: hit ? t.main : dim ? t.textSoft : t.text,
        anchor: o[5],
      });
  });
  s += punkt(cx, cy, t.main, { r: 5.5 });
  if (opts.labels !== false) {
    s += txt(cx - 18, cy + 5, 'Ottweiler', { size: 15, weight: 700, fill: t.main, anchor: 'end' });
    // Maßstab: 20 km
    const bx = 28;
    const by = 372;
    const bw = 20 * k;
    s +=
      `<g class="tf-l"><rect x="${bx - 6}" y="${by - 20}" width="${f(bw + 52)}" height="30" fill="${t.bg}" fill-opacity=".9"/>` +
      `<path d="M${bx} ${by - 5}V${by + 3}H${f(bx + bw)}V${by - 5}M${f(bx + bw / 2)} ${by - 1}V${by + 3}" fill="none" stroke="${t.text}" stroke-width="1.25"/></g>` +
      txt(bx + bw + 8, by + 3, '20 km', { size: 12, fill: t.text });
  }
  return wrap(s, t, opts, 'Grafik: Lage von Ottweiler und der Kernorte im Saarland und in Rheinland-Pfalz, mit Gradnetz');
}

/* ================= 8. Drei Sichten: ein Dach als Detailaufnahme, Wärmebild und 3D Aufmaß ================= */
export function dreiSichten(opts: VisualOptions = {}): string {
  const hell = tone({ ...opts, tone: 'hell' });
  const nacht = tone({ ...opts, tone: 'nacht' });
  const id = `ts${seedOf(opts)}`;
  const o: VisualOptions = { ...opts, marken: false, hotCol: 9, ringLabel: false, befunde: null, mode: null };
  let s =
    `<defs><clipPath id="${id}a"><rect width="200" height="400"/></clipPath><clipPath id="${id}b"><rect x="200" width="200" height="400"/></clipPath><clipPath id="${id}c"><rect x="400" width="200" height="400"/></clipPath>` +
    `<clipPath id="${id}z"><circle cx="112" cy="250" r="62"/></clipPath></defs>`;
  s += `<g clip-path="url(#${id}a)">${modulInner(hell, { ...o, sichtbar: [0, 0, 200, 400] }, 'plan')}</g>`;
  s += `<g clip-path="url(#${id}b)"><rect x="200" width="200" height="400" fill="${nacht.bg}"/>${modulInner(nacht, { ...o, seed: seedOf(opts), sichtbar: [200, 0, 400, 400] }, 'thermal')}</g>`;
  s += `<g clip-path="url(#${id}c)">${modulInner(hell, { ...o, sichtbar: [400, 0, 600, 400] }, 'points')}</g>`;
  s +=
    `<circle cx="112" cy="250" r="62" fill="${hell.p.paper}"/><g clip-path="url(#${id}z)"><g transform="translate(112 250) scale(3.1) translate(-99 -122)">${modulInner(hell, { ...o, sichtbar: [76, 99, 122, 145] }, 'plan')}</g>` +
    `<path d="M84 228l14 9l-6 12l16 10l-4 13" fill="none" stroke="${hell.p.ink}" stroke-width="1.75" stroke-linejoin="round"/></g>` +
    `<circle cx="112" cy="250" r="62" fill="none" stroke="${hell.p.brand}" stroke-width="2"/><path d="M99 122L84 196M99 122L138 194" stroke="${hell.p.brand}" stroke-width="1" stroke-dasharray="2 4" fill="none"/><circle cx="99" cy="122" r="5" fill="none" stroke="${hell.p.brand}" stroke-width="1.5"/>`;
  s += `<path d="M200 0V400M400 0V400" stroke="${hell.p.paper}" stroke-width="3"/>`;
  if (opts.labels !== false) {
    s += mass(418, 376, 560, 376, '14,2 m', hell);
    (
      [
        ['Detail', 14, hell],
        ['Wärmebild', 214, nacht],
        ['3D Aufmaß', 414, hell],
      ] as const
    ).forEach(([label, x, tt]) => {
      const w = label.length * 7.2 + 18;
      s += `<rect class="tf-l" x="${x}" y="12" width="${f(w)}" height="24" fill="${tt.night ? nacht.p.white : hell.p.ink}"/>` + txt(x + 9, 29, label, { size: 14, weight: 700, fill: tt.night ? nacht.p.night : hell.p.white });
    });
  }
  return wrap(s, hell, opts, 'Beispiel: dasselbe Hallendach als Detailaufnahme, als Wärmebild und als 3D Aufmaß');
}

/* ================= 9. Eigene Drohne (Ringrahmen): Draufsicht und Seitenansicht ================= */
export function drohne(opts: VisualOptions = {}): string {
  const t = tone(opts);
  let s = '';
  const cx = 190;
  const cy = 196;
  const R = 104;
  const body = t.night ? t.p.lilac : t.p.ink;
  const puck = t.night ? t.p.nightStrong : t.p.line;
  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${body}" stroke-width="3.5"/>`;
  for (let i = 0; i < 4; i++) {
    const a = ((45 + i * 90) * Math.PI) / 180;
    const rx = cx + R * Math.cos(a);
    const ry = cy + R * Math.sin(a);
    s += `<path d="M${f(cx + 27 * Math.cos(a))} ${f(cy + 27 * Math.sin(a))}L${f(rx)} ${f(ry)}" stroke="${body}" stroke-width="3.5"/>`;
    s += `<circle cx="${f(rx)}" cy="${f(ry)}" r="38" fill="${t.fine}" fill-opacity=".1" stroke="${t.fine}" stroke-opacity=".7" stroke-width="1" stroke-dasharray="3 4"/>`;
    for (let b = 0; b < 3; b++) {
      const ba = a + 0.5 + b * 2.094;
      s += `<path d="M${f(rx)} ${f(ry)}L${f(rx + 36 * Math.cos(ba))} ${f(ry + 36 * Math.sin(ba))}" stroke="${body}" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".75"/>`;
    }
    s += `<circle cx="${f(rx)}" cy="${f(ry)}" r="6.5" fill="${body}"/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="28" fill="${puck}" stroke="${body}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${t.fine}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="9.5" fill="${body}"/>`;
  s += `<path d="M${cx} ${cy - R - 7}v14" stroke="${t.fine}" stroke-width="5" stroke-linecap="round"/>`;
  const sx = 452;
  const sy = 204;
  const off = R * Math.cos(Math.PI / 4);
  s += `<path d="M${sx - R} ${sy}H${sx + R}" stroke="${body}" stroke-width="5" stroke-linecap="round"/>`;
  [-off, off].forEach((o) => {
    s +=
      `<rect x="${f(sx + o - 4)}" y="${sy - 15}" width="8" height="13" fill="${body}"/><ellipse cx="${f(sx + o)}" cy="${sy - 17}" rx="38" ry="2.6" fill="${body}" fill-opacity=".7"/>` +
      `<path d="M${f(sx + o)} ${sy + 3}v17" stroke="${body}" stroke-width="3.5" stroke-linecap="round"/>`;
  });
  s += `<rect x="${sx - 29}" y="${sy - 11}" width="58" height="22" rx="3" fill="${puck}" stroke="${body}" stroke-width="2"/><path d="M${sx - 14} ${sy + 11}a14 14 0 0 0 28 0z" fill="${body}"/><path d="M${sx - 16} ${sy + 11.5}h32" stroke="${t.fine}" stroke-width="2.5"/>`;
  s += `<path d="M${sx - R - 14} ${sy + 23}H${sx + R + 14}" stroke="${t.textSoft}" stroke-width="1" stroke-dasharray="2 4"/>`;
  if (opts.labels !== false) {
    s += mass(cx - R, 338, cx + R, 338, 'D', t) + mass(sx - R, 254, sx + R, 254, 'D', t);
    s += txt(cx, 372, 'Draufsicht', { size: 13, fill: t.textSoft, anchor: 'middle' }) + txt(sx, 284, 'Seitenansicht', { size: 13, fill: t.textSoft, anchor: 'middle' });
    s += txt(sx, sy - 40, 'Rotor 0,36 D, Körper 0,26 D', { size: 13, fill: t.text, anchor: 'middle' }) + txt(sx, 320, 'Sensorkuppel unten in der Mitte', { size: 13, fill: t.text, anchor: 'middle' });
  }
  return wrap(s, t, opts, 'Grafik: eigene neutrale Drohne mit Ringrahmen in Draufsicht und Seitenansicht');
}

/* ================= 10. Berichtsseiten: drei Seiten eines Flugbefunds ================= */
export function bericht(opts: VisualOptions = {}): string {
  const t = tone({ ...opts, tone: 'hell' });
  const p = t.p;
  const th = thermal;
  let s = '';
  const pw = 150;
  const ph = 212;
  const y0 = 94;
  const xs = [60, 225, 390] as const;
  const page = (px: number) => `<rect x="${px}" y="${y0}" width="${pw}" height="${ph}" fill="${p.paper}" stroke="${p.lineStrong}" stroke-width="1"/>`;
  const bar = (bx: number, by: number, w: number, fill?: string, h?: number) => `<rect x="${f(bx)}" y="${f(by)}" width="${f(w)}" height="${h ?? 4}" fill="${fill ?? p.line}"/>`;
  const plan = (px: number, py: number, w: number, h: number, dot: boolean) => {
    let g =
      `<rect x="${px}" y="${py}" width="${w}" height="${h}" fill="${p.paperMuted}" stroke="${p.line}" stroke-width="1"/>` +
      `<rect x="${px + 10}" y="${py + 9}" width="${w - 20}" height="${h - 18}" fill="${p.paper}" stroke="${p.brand}" stroke-width="1.25"/>`;
    const cols = 8;
    const rows = 3;
    const mw = (w - 34) / cols;
    const mh = (h - 30) / rows;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) g += `<rect x="${f(px + 16 + i * mw + 0.75)}" y="${f(py + 14 + j * mh + 0.75)}" width="${f(mw - 1.5)}" height="${f(mh - 1.5)}" fill="${p.paperStrong}"/>`;
    if (dot) g += `<circle cx="${f(px + 16 + 5.5 * mw)}" cy="${f(py + 14 + 0.5 * mh)}" r="5" fill="${p.brand}" stroke="${p.paper}" stroke-width="1.5"/>`;
    return g;
  };
  let x: number = xs[0];
  s += page(x) + punkt(x + 22, y0 + 26, p.brand, { r: 3.5 }) + txt(x + 38, y0 + 31, 'Flugbefund', { size: 15, weight: 700, fill: p.ink });
  s += bar(x + 14, y0 + 52, 96, p.lineStrong) + bar(x + 14, y0 + 62, 70) + plan(x + 14, y0 + 80, 122, 84, false);
  s += bar(x + 14, y0 + 180, 60, p.lineStrong) + bar(x + 14, y0 + 190, 84) + bar(x + 14, y0 + 200, 40);
  x = xs[1];
  s += page(x) + txt(x + 14, y0 + 30, 'Prioritätenliste', { size: 13, weight: 700, fill: p.ink });
  let yy = y0 + 46;
  (
    [
      ['Zuerst prüfen', p.danger, 2],
      ['Beobachten', p.warning, 2],
      ['Unauffällig', p.success, 1],
    ] as const
  ).forEach(([name, color, count]) => {
    s += `<circle cx="${x + 19}" cy="${yy + 5}" r="4.5" fill="${color}"/>` + txt(x + 30, yy + 9.5, name, { size: 12, weight: 700, fill: color });
    yy += 17;
    for (let i = 0; i < count; i++) {
      s += `<rect x="${x + 14}" y="${yy}" width="122" height="13" fill="${p.paperMuted}"/>` + bar(x + 20, yy + 4.5, 54 + ((i * 19) % 30), p.lineStrong) + bar(x + 112, yy + 4.5, 18);
      yy += 16;
    }
    yy += 7;
  });
  x = xs[2];
  s += page(x) + txt(x + 14, y0 + 30, 'Befund 1', { size: 13, weight: 700, fill: p.ink });
  [0, 1].forEach((k) => {
    const tx = x + 14 + k * 63;
    const ty = y0 + 42;
    s += `<rect x="${tx}" y="${ty}" width="59" height="44" fill="${k ? p.paperStrong : th(0.07)}"/>`;
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 4; i++) s += `<rect x="${f(tx + 5 + i * 12.5)}" y="${ty + 5 + j * 17.5}" width="11" height="16" fill="${k ? p.nightSurface : th(0.27 + ((i + j) % 3) * 0.02)}"/>`;
    if (!k) s += `<circle cx="${f(tx + 35.5)}" cy="${ty + 13}" r="9" fill="${th(0.66)}" fill-opacity=".5"/><rect x="${f(tx + 32.5)}" y="${ty + 10}" width="6" height="6" fill="${th(1)}"/>`;
  });
  s += plan(x + 14, y0 + 94, 122, 56, true);
  s += bar(x + 14, y0 + 160, 110, p.lineStrong) + bar(x + 14, y0 + 169, 96) + bar(x + 14, y0 + 178, 70);
  s += `<rect x="${x + 14}" y="${y0 + 189}" width="74" height="15" fill="${p.danger}"/>` + txt(x + 51, y0 + 200, 'Zuerst prüfen', { size: 11, weight: 700, fill: p.white, anchor: 'middle' });
  // Die Seiten bleiben helles Papier. Im Ton Nacht liegen sie auf Nachtviolett (Fassung Flugmodus), sonst auf hellem Grund.
  return wrap(s, opts.tone === 'nacht' ? { ...t, bg: p.night } : t, opts, 'Beispiel: drei Seiten eines Flugbefunds mit Deckblatt, Prioritätenliste und Befund');
}

export const VISUAL_FUNCTIONS = { hoehenlinien, modulraster, punktwolke, dachaufsicht, flugraster, gelaendeschnitt, einsatzgebiet, dreiSichten, drohne, bericht } as const;
export type VisualFunction = keyof typeof VISUAL_FUNCTIONS;
