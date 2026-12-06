/**
 * Berechnete Demo Szenen für die Punktwolke. Rein funktional, ohne three.js und ohne React. Tests: tests/scenes.test.ts
 *
 * Jede Szene entsteht aus einfachen Flächen (Rechtecke, Dreiecke, Gelände, Baumkronen, Linien), auf denen Punkte
 * zufällig, aber immer gleich (fester Startwert) verteilt werden. Maße in Metern, y zeigt nach oben.
 * Es gibt keine Kundendaten und keine Messwerte: Wärme und Höhe sind berechnet. Die Kennzeichnung im Bild sagt das.
 *
 * Szenen (Feld pointcloud.scene im Block viewer):
 *   halle      Gewerbehalle mit Hof, Toren, Lichtbändern und Lkw
 *   wohnhaus   Wohnhaus mit PV Anlage auf dem Süddach, Garage, Garten
 *   gelaende   Baugelände mit Erdhaufen, Baugrube und Baustraße
 *   neubau     Straße mit Bestand und einem geplanten Neubau in der Baulücke (eigene Farbe)
 *   dach       Dach eines Mehrfamilienhauses von oben, mit vier Beispielbefunden
 */

import { SCENE_MOTIV } from './config';

export const MATERIALS = ['gras', 'erde', 'kies', 'asphalt', 'beton', 'ziegel', 'blech', 'wand', 'fenster', 'pv', 'baum', 'moos', 'laub', 'planung', 'markierung', 'dunkel'] as const;
export type Material = (typeof MATERIALS)[number];
const M = Object.fromEntries(MATERIALS.map((name, index) => [name, index])) as Record<Material, number>;

/** Grundtemperatur je Material (0 kalt bis 1 heiß). Berechnet, keine Messwerte. */
const BASE_HEAT: Record<Material, number> = {
  gras: 0.12, erde: 0.42, kies: 0.36, asphalt: 0.3, beton: 0.33, ziegel: 0.36, blech: 0.44, wand: 0.3, fenster: 0.55,
  pv: 0.58, baum: 0.18, moos: 0.1, laub: 0.22, planung: 0.5, markierung: 0.3, dunkel: 0.5,
};

export type Vec3 = [number, number, number];
export type Severity = 'info' | 'notice' | 'critical';

export interface SceneMarker {
  position: Vec3;
  label: string;
  text: string;
  severity: Severity;
}

export interface SceneCamera {
  target: Vec3;
  distance: number;
  /** Drehung um die Hochachse in Bogenmaß. */
  yaw: number;
  /** Blick von oben in Bogenmaß (0 waagerecht, 1,57 senkrecht). */
  pitch: number;
}

export interface SceneData {
  id: SceneId;
  motiv: string;
  count: number;
  positions: Float32Array;
  material: Uint8Array;
  /** Helligkeit aus Licht und Körnung (0,4 bis 1,15). */
  shade: Float32Array;
  /** Berechnete Temperatur 0 bis 1. */
  heat: Float32Array;
  bounds: { min: Vec3; max: Vec3 };
  camera: SceneCamera;
  /** Punktgröße in Metern. */
  pointSize: number;
  markers: SceneMarker[];
}

interface SceneDef {
  motiv: string;
  camera: SceneCamera;
  pointSize: number;
  markers?: SceneMarker[];
  build: (scene: Composer) => void;
}

/* ------------------------------------------------------------------ */
/* Zufall und Vektoren                                                 */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
const normalize = (a: Vec3): Vec3 => {
  const l = length(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const LIGHT = normalize([0.62, 0.55, 0.4]);

/* ------------------------------------------------------------------ */
/* Flächen                                                             */
/* ------------------------------------------------------------------ */

type MatFn = (s: number, t: number, p: Vec3) => number;
type ValueFn = (s: number, t: number, p: Vec3) => number;

interface Surface {
  area: number;
  weight: number;
  sample: (out: Writer, n: number) => void;
}

interface SurfaceStyle {
  /** Material oder Funktion, die es je Punkt wählt. */
  mat: Material | MatFn;
  /** Zusätzliche Temperatur je Punkt (wird zur Grundtemperatur addiert). */
  heat?: ValueFn;
  /** Muster der Helligkeit (Ziegelreihen, Fugen), 1 = neutral. */
  texture?: ValueFn;
  /** Dichte im Verhältnis zum Gelände (1). Gebäude stehen dichter, damit Kanten scharf werden. */
  weight?: number;
  /** Rauigkeit senkrecht zur Fläche in Metern. */
  rough?: number;
  normal?: Vec3;
}

class Writer {
  readonly positions: Float32Array;
  readonly material: Uint8Array;
  readonly shade: Float32Array;
  readonly heat: Float32Array;
  index = 0;
  constructor(
    readonly capacity: number,
    readonly random: () => number,
    private readonly hotspots: { at: Vec3; radius: number; amount: number }[],
  ) {
    this.positions = new Float32Array(capacity * 3);
    this.material = new Uint8Array(capacity);
    this.shade = new Float32Array(capacity);
    this.heat = new Float32Array(capacity);
  }

  push(p: Vec3, mat: number, normal: Vec3, extraHeat: number, texture: number): void {
    if (this.index >= this.capacity) return;
    const i = this.index;
    this.positions[i * 3] = p[0];
    this.positions[i * 3 + 1] = p[1];
    this.positions[i * 3 + 2] = p[2];
    this.material[i] = mat;
    const light = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
    const grain = 0.9 + this.random() * 0.2;
    this.shade[i] = Math.min(1.15, Math.max(0.4, (0.5 + 0.5 * light) * grain * texture));
    let heat = BASE_HEAT[MATERIALS[mat] ?? 'beton'] + extraHeat + (this.random() - 0.5) * 0.05;
    for (const spot of this.hotspots) {
      const d2 = (p[0] - spot.at[0]) ** 2 + (p[1] - spot.at[1]) ** 2 + (p[2] - spot.at[2]) ** 2;
      heat += spot.amount * Math.exp(-d2 / (2 * spot.radius * spot.radius));
    }
    this.heat[i] = Math.min(1, Math.max(0, heat));
    this.index += 1;
  }
}

const matOf = (mat: Material | MatFn, s: number, t: number, p: Vec3): number => (typeof mat === 'function' ? mat(s, t, p) : M[mat]);

/** Zusammenbau einer Szene aus Flächen. */
class Composer {
  readonly surfaces: Surface[] = [];
  readonly hotspots: { at: Vec3; radius: number; amount: number }[] = [];

  /** Rechteck o + s·u + t·v. */
  quad(o: Vec3, u: Vec3, v: Vec3, style: SurfaceStyle): void {
    const normal = style.normal ?? normalize(cross(u, v));
    const area = length(cross(u, v));
    this.surfaces.push({
      area,
      weight: style.weight ?? 2,
      sample: (out, n) => {
        for (let k = 0; k < n; k += 1) {
          const s = out.random();
          const t = out.random();
          let p = add(o, add(scale(u, s), scale(v, t)));
          if (style.rough) p = add(p, scale(normal, (out.random() - 0.5) * style.rough));
          out.push(p, matOf(style.mat, s, t, p), normal, style.heat?.(s, t, p) ?? 0, style.texture?.(s, t, p) ?? 1);
        }
      },
    });
  }

  /** Dreieck o, o + u, o + v (Giebel). */
  tri(o: Vec3, u: Vec3, v: Vec3, style: SurfaceStyle): void {
    const normal = style.normal ?? normalize(cross(u, v));
    this.surfaces.push({
      area: length(cross(u, v)) / 2,
      weight: style.weight ?? 2,
      sample: (out, n) => {
        for (let k = 0; k < n; k += 1) {
          let s = out.random();
          let t = out.random();
          if (s + t > 1) {
            s = 1 - s;
            t = 1 - t;
          }
          const p = add(o, add(scale(u, s), scale(v, t)));
          out.push(p, matOf(style.mat, s, t, p), normal, style.heat?.(s, t, p) ?? 0, style.texture?.(s, t, p) ?? 1);
        }
      },
    });
  }

  /** Gelände über einem Rechteck, Höhe aus einer Funktion. */
  terrain(x0: number, x1: number, z0: number, z1: number, height: (x: number, z: number) => number, style: Omit<SurfaceStyle, 'mat'> & { mat: (x: number, z: number, y: number) => number }): void {
    this.surfaces.push({
      area: (x1 - x0) * (z1 - z0),
      weight: style.weight ?? 1,
      sample: (out, n) => {
        for (let k = 0; k < n; k += 1) {
          const x = x0 + out.random() * (x1 - x0);
          const z = z0 + out.random() * (z1 - z0);
          const y = height(x, z);
          const e = 0.5;
          const normal = normalize([height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)]);
          const p: Vec3 = [x, y + (style.rough ? (out.random() - 0.5) * style.rough : 0), z];
          out.push(p, style.mat(x, z, y), normal, style.heat?.(x, z, p) ?? 0, style.texture?.(x, z, p) ?? 1);
        }
      },
    });
  }

  /** Baum: Stamm und eine unruhige Krone. */
  tree(base: Vec3, height: number, radius: number): void {
    const crown: Vec3 = [base[0], base[1] + height - radius * 0.9, base[2]];
    this.surfaces.push({
      area: 4 * Math.PI * radius * radius * 0.8,
      weight: 0.9,
      sample: (out, n) => {
        for (let k = 0; k < n; k += 1) {
          const u = out.random() * 2 - 1;
          const a = out.random() * Math.PI * 2;
          const r = Math.sqrt(1 - u * u);
          const dir: Vec3 = [r * Math.cos(a), u, r * Math.sin(a)];
          const depth = 0.72 + out.random() * 0.28;
          const p: Vec3 = [crown[0] + dir[0] * radius * depth, crown[1] + dir[1] * radius * 0.85 * depth, crown[2] + dir[2] * radius * depth];
          out.push(p, M.baum, dir, 0, 0.75 + depth * 0.25);
        }
      },
    });
    this.line(base, [base[0], base[1] + height - radius * 1.5, base[2]], 0.18, { mat: 'dunkel', weight: 1.5 });
  }

  /** Linie mit kleinem Querschnitt (Rinne, Zaunpfosten, Stamm, Markierung). */
  line(a: Vec3, b: Vec3, radius: number, style: SurfaceStyle): void {
    const dir = sub(b, a);
    const len = length(dir);
    this.surfaces.push({
      area: len * radius * 2 * Math.PI,
      weight: style.weight ?? 2,
      sample: (out, n) => {
        for (let k = 0; k < n; k += 1) {
          const s = out.random();
          const angle = out.random() * Math.PI * 2;
          const offset: Vec3 = [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.6, Math.sin(angle) * radius];
          const p = add(add(a, scale(dir, s)), offset);
          out.push(p, matOf(style.mat, s, 0, p), normalize(offset), style.heat?.(s, 0, p) ?? 0, 1);
        }
      },
    });
  }

  /** Quader ohne Boden: vier Wände und ein flaches Dach. */
  box(min: Vec3, max: Vec3, wall: SurfaceStyle, roof: SurfaceStyle | null): void {
    const [x0, y0, z0] = min;
    const [x1, y1, z1] = max;
    const h = y1 - y0;
    this.quad([x0, y0, z1], [x1 - x0, 0, 0], [0, h, 0], { ...wall, normal: [0, 0, 1] });
    this.quad([x0, y0, z0], [x1 - x0, 0, 0], [0, h, 0], { ...wall, normal: [0, 0, -1] });
    this.quad([x1, y0, z0], [0, 0, z1 - z0], [0, h, 0], { ...wall, normal: [1, 0, 0] });
    this.quad([x0, y0, z0], [0, 0, z1 - z0], [0, h, 0], { ...wall, normal: [-1, 0, 0] });
    if (roof) this.quad([x0, y1, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], { ...roof, normal: [0, 1, 0] });
  }

  /**
   * Haus mit Satteldach, First entlang x. Wände bis eave, First auf ridge, Dachüberstand over.
   * roofSouth und roofNorth erlauben eigene Muster (PV, Befunde).
   */
  gableHouse(x0: number, x1: number, z0: number, z1: number, eave: number, ridge: number, wall: SurfaceStyle, roofSouth: SurfaceStyle, roofNorth: SurfaceStyle = roofSouth, over = 0.5): void {
    this.box([x0, 0, z0], [x1, eave, z1], wall, null);
    const zc = (z0 + z1) / 2;
    // Giebel
    this.tri([x0, eave, z0], [0, 0, z1 - z0], [0, ridge - eave, zc - z0], { ...wall, normal: [-1, 0, 0] });
    this.tri([x1, eave, z0], [0, 0, z1 - z0], [0, ridge - eave, zc - z0], { ...wall, normal: [1, 0, 0] });
    // Dachflächen mit Überstand
    const slope = (ridge - eave) / (zc - z0);
    const southEdge: Vec3 = [x0 - over, eave - over * slope, z1 + over];
    const ridgeStart: Vec3 = [x0 - over, ridge, zc];
    this.quad(ridgeStart, [x1 - x0 + 2 * over, 0, 0], sub(southEdge, ridgeStart), { ...roofSouth, normal: normalize([0, zc - z0, ridge - eave]) });
    const northEdge: Vec3 = [x0 - over, eave - over * slope, z0 - over];
    this.quad(ridgeStart, [x1 - x0 + 2 * over, 0, 0], sub(northEdge, ridgeStart), { ...roofNorth, normal: normalize([0, zc - z0, -(ridge - eave)]) });
  }

  hot(at: Vec3, radius: number, amount: number): void {
    this.hotspots.push({ at, radius, amount });
  }
}

/* ------------------------------------------------------------------ */
/* Muster                                                              */
/* ------------------------------------------------------------------ */

/** Ziegelreihen: Helligkeit sinkt an den Fugen. s quer, t entlang der Neigung. */
const tiles =
  (rowsPerUnit: number, colsPerUnit: number, lengthS: number, lengthT: number): ValueFn =>
  (s, t) => {
    const row = (t * lengthT * rowsPerUnit) % 1;
    const col = (s * lengthS * colsPerUnit + Math.floor(t * lengthT * rowsPerUnit) * 0.5) % 1;
    return row < 0.12 || col < 0.06 ? 0.72 : 1;
  };

/** Fensterband: Material Fenster in einem Raster auf einer Wand. */
const windows =
  (cols: number, rowLow: number, rowHigh: number, wallMat: Material = 'wand'): MatFn =>
  (s, t) => {
    const inCol = (s * cols) % 1 > 0.25 && (s * cols) % 1 < 0.75;
    return inCol && t > rowLow && t < rowHigh ? M.fenster : M[wallMat];
  };

/* ------------------------------------------------------------------ */
/* Szenen                                                              */
/* ------------------------------------------------------------------ */

const flat = (): number => 0;
const ripple = (x: number, z: number): number => 0.08 * Math.sin(x * 0.35) * Math.cos(z * 0.28);

const SCENES = {
  halle: {
    motiv: SCENE_MOTIV.halle as string,
    camera: { target: [2, 3, 2], distance: 92, yaw: 0.62, pitch: 0.52 },
    pointSize: 0.2,
    build: (c) => {
      c.terrain(-46, 46, -36, 36, ripple, {
        mat: (x, z) => (z > 13 && z < 32 && x > -30 && x < 34 ? M.asphalt : Math.abs(x) < 23 && Math.abs(z) < 15 ? M.kies : M.gras),
        texture: (x, z) => (z > 18 && z < 30 && x > -28 && x < 0 && Math.abs(((x + 28) % 3.2) - 0.05) < 0.12 ? 1.9 : 1),
        heat: (x, z) => (z > 13 && z < 32 ? 0.04 : 0),
      });
      // Halle: Wände, Fensterband, Tore, flaches Satteldach mit Lichtbändern
      const wall: SurfaceStyle = { mat: windows(10, 0.68, 0.82), weight: 2.4 };
      c.box([-20, 0, -12], [20, 9, 12], wall, null);
      c.quad([-20, 9, 0], [40, 0, 0], [0, -1.1, 12.4], {
        mat: (s, t) => ((t * 12.4) % 4 < 0.9 && t > 0.1 && t < 0.9 ? M.fenster : M.blech),
        texture: (s) => ((s * 40) % 1.2 < 0.12 ? 0.82 : 1),
        heat: (s, t) => ((t * 12.4) % 4 < 0.9 ? 0.22 : 0.02),
        weight: 2.2,
        normal: normalize([0, 1, 0.09]),
      });
      c.quad([-20, 9, 0], [40, 0, 0], [0, -1.1, -12.4], {
        mat: (s, t) => ((t * 12.4) % 4 < 0.9 && t > 0.1 && t < 0.9 ? M.fenster : M.blech),
        texture: (s) => ((s * 40) % 1.2 < 0.12 ? 0.82 : 1),
        weight: 2.2,
        normal: normalize([0, 1, -0.09]),
      });
      c.quad([-20, 7.9, 12.05], [40, 0, 0], [0, 1.1, -0.05], { mat: 'blech', weight: 1 });
      for (const x of [-15, -8, -1]) c.quad([x, 0, 12.08], [4.5, 0, 0], [0, 4.6, 0], { mat: 'dunkel', weight: 3, normal: [0, 0, 1], heat: (s, t) => (t > 0.85 ? 0.35 : 0.12) });
      // Bürotrakt mit Kiesdach
      c.box([20, 0, -4], [30, 6.5, 8], { mat: windows(5, 0.25, 0.85), weight: 2.4 }, { mat: 'kies', weight: 2, heat: () => 0.08 });
      // Lkw an Tor 2
      c.box([-7.2, 0.6, 14], [-4.6, 4, 26], { mat: 'blech', weight: 2.5 }, { mat: 'blech', weight: 2.5 });
      c.box([-7.2, 0.6, 26.2], [-4.6, 3.3, 29], { mat: 'markierung', weight: 2.5 }, { mat: 'fenster', weight: 2.5 });
      c.hot([-5.9, 1.2, 28.5], 0.9, 0.45);
      // Bäume an der Grenze
      for (const [x, z, h, r] of [[-40, -28, 11, 3.6], [-41, -14, 9, 3.2], [-39, 0, 12, 3.8], [-40, 16, 10, 3.4], [-26, -31, 9, 3], [-6, -32, 11, 3.6], [14, -31, 10, 3.2], [36, -26, 12, 3.9], [40, -6, 9, 3]] as const) c.tree([x, 0, z], h, r);
    },
  },

  wohnhaus: {
    motiv: SCENE_MOTIV.wohnhaus as string,
    camera: { target: [0, 4, 1], distance: 36, yaw: -0.62, pitch: 0.5 },
    pointSize: 0.085,
    build: (c) => {
      c.terrain(-20, 20, -16, 18, (x, z) => 0.03 * x + 0.05 * Math.sin(x * 0.6 + z * 0.4), {
        mat: (x, z) => (z > 12 ? M.asphalt : z > 10.5 ? M.beton : x > 7.5 && x < 13.5 && z > 4 ? M.kies : x > -4 && x < -2.5 && z > 4.5 ? M.beton : M.gras),
        texture: (x, z) => (z > 12 && Math.abs(z - 15) < 0.08 ? 1.7 : 1),
        heat: (x, z) => (z > 12 ? 0.05 : 0),
      });
      const twoFloors: MatFn = (s, t) => ((s * 5) % 1 > 0.3 && (s * 5) % 1 < 0.7 && ((t > 0.12 && t < 0.38) || (t > 0.6 && t < 0.85)) ? M.fenster : M.wand);
      c.box([-6, 0, -4.5], [6, 5.8, 4.5], { mat: twoFloors, weight: 3 }, null);
      const zc = 0;
      c.tri([-6, 5.8, -4.5], [0, 0, 9], [0, 3.7, 4.5], { mat: 'wand', weight: 3, normal: [-1, 0, 0] });
      c.tri([6, 5.8, -4.5], [0, 0, 9], [0, 3.7, 4.5], { mat: 'wand', weight: 3, normal: [1, 0, 0] });
      const roofLen = Math.hypot(5, 4.1);
      const southNormal = normalize([0, 4.5, 3.7]);
      // Süddach: Ziegel, darauf das PV Feld
      c.quad([-6.5, 9.5, zc], [13, 0, 0], [0, -4.1, 5], { mat: 'ziegel', texture: tiles(3, 3.4, 13, roofLen), weight: 2.4, normal: southNormal });
      c.quad([-6.5, 9.5, zc], [13, 0, 0], [0, -4.1, -5], { mat: 'ziegel', texture: tiles(3, 3.4, 13, roofLen), weight: 2.4, normal: normalize([0, 4.5, -3.7]) });
      const lift = scale(southNormal, 0.14);
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 9; col += 1) {
          const along = 0.55 + row * 1.75;
          const o = add(add([-5.1 + col * 1.08, 9.5, zc], scale([0, -4.1 / roofLen, 5 / roofLen], along)), lift);
          const hotCell = row === 0 && col === 2;
          const string = row === 2 && col >= 5;
          c.quad(o, [1.02, 0, 0], scale([0, -4.1 / roofLen, 5 / roofLen], 1.68), {
            mat: 'pv',
            texture: (s, t) => ((s * 6) % 1 < 0.08 || (t * 10) % 1 < 0.06 ? 1.25 : 1),
            heat: (s, t) => (hotCell && Math.abs(s - 0.4) < 0.17 && Math.abs(t - 0.55) < 0.1 ? 0.42 : string ? 0.2 : 0),
            weight: 4,
            normal: southNormal,
          });
        }
      }
      // Schornstein, Garage, Hecke, Bäume
      c.box([2.2, 7.5, -2.6], [2.9, 10.6, -1.9], { mat: 'dunkel', weight: 3 }, { mat: 'dunkel', weight: 3, heat: () => 0.45 });
      c.box([8, 0, -2], [13, 3, 4], { mat: (s, t) => (s > 0.15 && s < 0.85 && t < 0.8 ? M.blech : M.wand), weight: 2.5 }, { mat: 'kies', weight: 2 });
      for (let x = -19; x < 7; x += 1.4) c.tree([x, 0, 10], 1.6, 0.8);
      for (const [x, z, h, r] of [[-14, -10, 7, 2.6], [-16, 2, 6, 2.2], [15, -11, 8, 2.8]] as const) c.tree([x, 0, z], h, r);
    },
  },

  gelaende: {
    motiv: SCENE_MOTIV.gelaende as string,
    camera: { target: [0, 2, 2], distance: 112, yaw: 0.42, pitch: 0.62 },
    pointSize: 0.34,
    build: (c) => {
      const heaps: [number, number, number, number][] = [
        [14, -8, 7, 11],
        [32, 10, 4.5, 8],
        [-2, 18, 3, 6],
      ];
      const pit = (x: number, z: number) => -3.2 * smoothBox(x, z, -42, -18, -26, 4, 4);
      const road = (x: number, z: number) => Math.abs(z - (0.18 * x - 2 + 6 * Math.sin(x * 0.05))) < 3.2;
      const height = (x: number, z: number) => {
        let y = 0.045 * x + 0.9 * Math.sin(x * 0.04) * Math.cos(z * 0.05) + pit(x, z);
        for (const [hx, hz, hh, hr] of heaps) {
          const d = Math.hypot(x - hx, (z - hz) * 1.15) / hr;
          if (d < 1) y += hh * (1 - d * d) ** 1.4;
        }
        return y;
      };
      c.terrain(-60, 60, -45, 45, height, {
        mat: (x, z, y) => {
          const base = 0.045 * x + 0.9 * Math.sin(x * 0.04) * Math.cos(z * 0.05);
          if (y - base > 0.25) return M.erde;
          if (pit(x, z) < -0.4) return M.erde;
          if (road(x, z)) return M.beton;
          return Math.abs(x) > 48 || Math.abs(z) > 36 ? M.gras : M.kies;
        },
        texture: (x, z) => (road(x, z) && Math.abs(((x + 60) % 2.4) - 1.2) < 0.15 ? 0.8 : 1),
        heat: (x, z, p) => (pit(x, z) < -0.4 ? -0.12 : road(x, z) ? 0.06 : (p[1] - 0.045 * x) * 0.02),
        rough: 0.12,
      });
      // Baucontainer und Zaun
      c.box([-52, 0, 26], [-46, 2.7, 28.6], { mat: 'blech', weight: 3 }, { mat: 'blech', weight: 3 });
      c.box([-52, 2.7, 26], [-46, 5.4, 28.6], { mat: windows(3, 0.3, 0.8, 'blech'), weight: 3 }, { mat: 'blech', weight: 3, heat: () => 0.12 });
      for (let x = -58; x <= 58; x += 3) c.line([x, height(x, -44), -44], [x, height(x, -44) + 2, -44], 0.06, { mat: 'beton', weight: 4 });
      for (const [x, z, h, r] of [[-56, -40, 11, 3.6], [-54, -28, 9, 3], [50, -40, 12, 3.8], [56, 30, 10, 3.4], [-56, 40, 9, 3]] as const) c.tree([x, height(x, z), z], h, r);
    },
  },

  neubau: {
    motiv: SCENE_MOTIV.neubau as string,
    camera: { target: [0, 5, 3], distance: 66, yaw: 0.28, pitch: 0.44 },
    pointSize: 0.15,
    build: (c) => {
      c.terrain(-40, 40, -22, 24, ripple, {
        mat: (x, z) => (z > 10 && z < 18 ? M.asphalt : z > 8 && z <= 10 ? M.beton : z >= 18 && z < 20 ? M.beton : M.gras),
        texture: (x, z) => (z > 13.9 && z < 14.1 && (x + 40) % 4 < 2 ? 1.8 : 1),
        heat: (x, z) => (z > 10 && z < 18 ? 0.04 : 0),
      });
      const houses: [number, number, number][] = [
        [-31, 6.2, 10.4],
        [-19, 6.8, 11.2],
        [12, 6.4, 10.6],
        [24, 7, 11.4],
      ];
      for (const [x, eave, ridge] of houses) {
        c.gableHouse(x - 4.5, x + 4.5, -5, 6, eave, ridge, { mat: windows(4, 0.2, 0.85), weight: 2.4 }, { mat: 'ziegel', texture: tiles(3, 3.4, 9, 6), weight: 2.2 });
      }
      // Geplanter Neubau: eigene Farbe in jeder Ansicht, regelmäßig wie ein Modell.
      const plan: SurfaceStyle = { mat: 'planung', texture: (s, t) => ((s * 7) % 1 < 0.08 || (t * 4) % 1 < 0.06 ? 1.15 : 0.9), weight: 2.8 };
      c.box([-7, 0, -4.5], [7, 12, 6.5], plan, { ...plan, texture: () => 1 });
      c.box([-5, 12, -2.5], [1, 14.4, 2.5], plan, { ...plan, texture: () => 1 });
      for (const x of [-36, -24, -12, 0, 12, 24, 36]) c.tree([x + 2, 0, 19], 8, 2.6);
    },
  },

  dach: {
    motiv: SCENE_MOTIV.dach as string,
    camera: { target: [0, 9.5, 0.5], distance: 34, yaw: 0.18, pitch: 1.0 },
    pointSize: 0.07,
    markers: [
      { position: [-1.4, 11.3, 3.1], label: 'Ziegel verschoben', text: 'Durch die Lücke kann Wasser eindringen. Stufe im Bericht: Zuerst prüfen.', severity: 'critical' },
      { position: [7.5, 9.4, 6.3], label: 'Moos an der Traufe', text: 'Hält Feuchte auf den Ziegeln. Stufe im Bericht: Beobachten.', severity: 'notice' },
      { position: [-8, 9.1, -6.75], label: 'Laub in der Rinne', text: 'Regenwasser kann überlaufen. Stufe im Bericht: Beobachten.', severity: 'notice' },
      { position: [4.35, 13.2, -2.1], label: 'Anschluss am Schornstein', text: 'Das Blech liegt im Beispiel sauber an. Stufe im Bericht: Unauffällig.', severity: 'info' },
    ],
    build: (c) => {
      c.terrain(-18, 18, -14, 14, flat, {
        mat: (x, z) => (z > 9 ? M.beton : Math.abs(x) < 12.5 && Math.abs(z) < 7.5 ? M.kies : M.gras),
        weight: 0.35,
      });
      const roofLen = Math.hypot(6.6, 4.4);
      const slopeDir: Vec3 = [0, -4.4 / roofLen, 6.6 / roofLen];
      const roofSouth: SurfaceStyle = {
        mat: (s, t, p) => {
          if (Math.hypot(p[0] + 1.4, p[2] - 3.1) < 0.5) return M.dunkel;
          if (p[0] > 5.8 && p[0] < 9.4 && t > 0.82) return (p[0] * 7.3 + t * 31) % 1 > 0.35 ? M.moos : M.ziegel;
          return M.ziegel;
        },
        texture: tiles(3.2, 3.6, 23.2, roofLen),
        heat: (s, t, p) => (Math.hypot(p[0] + 1.4, p[2] - 3.1) < 0.6 ? 0.45 : p[0] > 5.8 && p[0] < 9.4 && t > 0.82 ? -0.2 : 0),
        weight: 3,
      };
      const roofNorth: SurfaceStyle = { mat: 'ziegel', texture: tiles(3.2, 3.6, 23.2, roofLen), weight: 2.2 };
      c.gableHouse(-11, 11, -6, 6, 9, 13, { mat: windows(8, 0.25, 0.8), weight: 1.2 }, roofSouth, roofNorth, 0.6);
      // Verschobener Ziegel: ein Stück liegt quer neben der Reihe.
      c.quad(add([-1.0, 11.5, 2.3], [0, 0.12, 0]), [0.45, 0, 0.12], scale(slopeDir, 0.38), { mat: 'ziegel', weight: 9, texture: () => 1.12, normal: normalize([0, 6.6, 4.4]) });
      // Schornstein mit Blechanschluss, Gaube
      c.box([4, 11, -2.5], [4.8, 14.2, -1.7], { mat: 'dunkel', weight: 4 }, { mat: 'dunkel', weight: 4, heat: () => 0.42 });
      c.quad([3.85, 12.95, -2.65], [1.1, 0, 0], [0, 0, 1.1], { mat: 'blech', weight: 6, normal: [0, 1, 0] });
      c.box([-7, 10.4, 1.5], [-4, 12.2, 3.6], { mat: (s, t) => (s > 0.2 && s < 0.8 && t < 0.8 ? M.fenster : M.wand), weight: 4 }, { mat: 'blech', weight: 4 });
      // Rinnen an beiden Traufen, im Norden mit Laub
      c.line([-11.6, 9.0, 6.75], [11.6, 9.0, 6.75], 0.08, { mat: 'blech', weight: 5 });
      c.line([-11.6, 9.0, -6.75], [11.6, 9.0, -6.75], 0.08, { mat: (s) => (s > 0.08 && s < 0.22 ? M.laub : M.blech), weight: 5, heat: (s) => (s > 0.08 && s < 0.22 ? 0.12 : 0) });
      c.tree([-15, 0, -11], 12, 3.5);
    },
  },
} satisfies Record<string, SceneDef>;

export type SceneId = keyof typeof SCENES;
export const SCENE_IDS = Object.keys(SCENES) as SceneId[];

/** Bekannte Szene oder die Halle als Ersatz. */
export function sceneIdOf(name: string): SceneId {
  return (SCENE_IDS as string[]).includes(name) ? (name as SceneId) : 'halle';
}

export function sceneMotiv(name: string): string {
  return SCENES[sceneIdOf(name)].motiv;
}

function smoothBox(x: number, z: number, x0: number, x1: number, z0: number, z1: number, edge: number): number {
  const fx = Math.min(1, Math.max(0, Math.min(x - x0, x1 - x) / edge));
  const fz = Math.min(1, Math.max(0, Math.min(z - z0, z1 - z) / edge));
  return fx * fz;
}

/** Erzeugt eine Szene mit count Punkten. Gleiche Eingabe, gleiches Ergebnis. */
export function buildScene(name: string, count: number): SceneData {
  const id = sceneIdOf(name);
  const def: SceneDef = SCENES[id];
  const composer = new Composer();
  def.build(composer);
  const random = mulberry32(hashSeed(id));
  const writer = new Writer(count, random, composer.hotspots);

  const total = composer.surfaces.reduce((sum, surface) => sum + surface.area * surface.weight, 0);
  const shares = composer.surfaces.map((surface) => Math.floor((count * surface.area * surface.weight) / total));
  let rest = count - shares.reduce((sum, value) => sum + value, 0);
  for (let i = 0; rest > 0; i = (i + 1) % shares.length, rest -= 1) shares[i] = (shares[i] ?? 0) + 1;
  composer.surfaces.forEach((surface, index) => surface.sample(writer, shares[index] ?? 0));

  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < writer.index; i += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = writer.positions[i * 3 + axis] ?? 0;
      if (value < min[axis]!) min[axis] = value;
      if (value > max[axis]!) max[axis] = value;
    }
  }
  return {
    id,
    motiv: def.motiv,
    count: writer.index,
    positions: writer.positions.subarray(0, writer.index * 3),
    material: writer.material.subarray(0, writer.index),
    shade: writer.shade.subarray(0, writer.index),
    heat: writer.heat.subarray(0, writer.index),
    bounds: { min, max },
    camera: def.camera,
    pointSize: def.pointSize,
    markers: def.markers ?? [],
  };
}

/* ------------------------------------------------------------------ */
/* Kamera ohne three.js (Standbild und Prüfung)                         */
/* ------------------------------------------------------------------ */

/** Lage der Kamera aus Ziel, Abstand und Winkeln. */
export function cameraPosition(camera: SceneCamera): Vec3 {
  const { target, distance, yaw, pitch } = camera;
  return [target[0] + distance * Math.cos(pitch) * Math.sin(yaw), target[1] + distance * Math.sin(pitch), target[2] + distance * Math.cos(pitch) * Math.cos(yaw)];
}

/**
 * Projiziert einen Punkt wie eine Perspektivkamera mit senkrechtem Bildwinkel fov (Grad).
 * Liefert Pixel und Tiefe, oder undefined hinter der Kamera.
 */
export function project(point: Vec3, camera: SceneCamera, width: number, height: number, fov = 45): { x: number; y: number; depth: number } | undefined {
  const eye = cameraPosition(camera);
  const forward = normalize(sub(camera.target, eye));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const rel = sub(point, eye);
  const depth = rel[0] * forward[0] + rel[1] * forward[1] + rel[2] * forward[2];
  if (depth <= 0.1) return undefined;
  const f = height / 2 / Math.tan((fov * Math.PI) / 360);
  const x = (rel[0] * right[0] + rel[1] * right[1] + rel[2] * right[2]) * (f / depth);
  const y = (rel[0] * up[0] + rel[1] * up[1] + rel[2] * up[2]) * (f / depth);
  return { x: width / 2 + x, y: height / 2 - y, depth };
}

/**
 * Abstand, bei dem die ganze Szene ins Bild passt, mit etwas Rand. Geprüft an einer Auswahl der Punkte.
 * Gilt für die Startansicht. Schmale Bilder (Handy) brauchen mehr Abstand als breite.
 */
export function fitDistance(scene: Pick<SceneData, 'positions' | 'count' | 'camera'>, aspect: number, margin = 0.94): number {
  const step = Math.max(1, Math.floor(scene.count / 3000));
  const height = 1000;
  const width = height * aspect;
  let distance = scene.camera.distance;
  for (let round = 0; round < 5; round += 1) {
    let need = 0;
    for (let i = 0; i < scene.count; i += step) {
      const p = project([scene.positions[i * 3]!, scene.positions[i * 3 + 1]!, scene.positions[i * 3 + 2]!], { ...scene.camera, distance }, width, height);
      if (!p) {
        need = Math.max(need, 1.5);
        continue;
      }
      need = Math.max(need, Math.abs(p.x - width / 2) / (width / 2), Math.abs(p.y - height / 2) / (height / 2));
    }
    distance *= Math.min(2, Math.max(0.5, need / margin));
  }
  // Etwas Luft für Punkte, die nicht in der Auswahl waren.
  return distance * 1.02;
}
