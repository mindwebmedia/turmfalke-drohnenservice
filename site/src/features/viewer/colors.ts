/**
 * Farben der Punktwolke aus den Tokens (CSS Variablen). Im Code steht keine einzige feste Farbe.
 *
 *   Foto    Farbe je Material: zuerst --ds-scene-<material> (kann der UI Agent in tokens.css setzen),
 *           sonst ein vorhandenes Token (Gras: --ds-color-success, Ziegel: --ds-color-danger ...).
 *   Wärme   Wärmebild Skala --ds-color-thermal-1 bis -5, gemischt in OKLab (02_design/design-system.md 3.5).
 *   Höhe    dieselbe Skala über die Höhe.
 *   Planung (Szene neubau) behält in jeder Ansicht ihre eigene Farbe.
 *
 * Werte werden einmal mit getComputedStyle gelesen und über eine 1×1 Fläche in Zahlen übersetzt.
 * So funktioniert jedes Farbformat, das der Browser kennt (hex, rgb, oklch ...).
 */
import { MATERIALS, type Material, type SceneData } from './scenes';

export type Rgb = [number, number, number];

const MATERIAL_TOKENS: Record<Material, { tokens: string[]; tone: number }> = {
  gras: { tokens: ['--ds-scene-gras', '--ds-color-success'], tone: 1 },
  erde: { tokens: ['--ds-scene-erde', '--ds-color-warning'], tone: 1 },
  kies: { tokens: ['--ds-scene-kies', '--ds-color-line-strong'], tone: 1.05 },
  asphalt: { tokens: ['--ds-scene-asphalt', '--ds-color-ink-subtle'], tone: 0.85 },
  beton: { tokens: ['--ds-scene-beton', '--ds-color-line'], tone: 0.95 },
  ziegel: { tokens: ['--ds-scene-ziegel', '--ds-color-danger'], tone: 0.95 },
  blech: { tokens: ['--ds-scene-blech', '--ds-color-surface-strong'], tone: 0.9 },
  wand: { tokens: ['--ds-scene-wand', '--ds-color-surface-muted'], tone: 1 },
  fenster: { tokens: ['--ds-scene-fenster', '--ds-color-info'], tone: 0.9 },
  pv: { tokens: ['--ds-scene-pv', '--ds-color-brand'], tone: 0.75 },
  baum: { tokens: ['--ds-scene-baum', '--ds-color-success'], tone: 0.7 },
  moos: { tokens: ['--ds-scene-moos', '--ds-color-success'], tone: 1.25 },
  laub: { tokens: ['--ds-scene-laub', '--ds-color-warning'], tone: 1.15 },
  planung: { tokens: ['--ds-scene-planung', '--ds-color-accent'], tone: 1.1 },
  markierung: { tokens: ['--ds-scene-markierung', '--ds-color-bg'], tone: 1 },
  dunkel: { tokens: ['--ds-scene-dunkel', '--ds-color-ink-muted'], tone: 1 },
};

const THERMAL_TOKENS = ['--ds-color-thermal-1', '--ds-color-thermal-2', '--ds-color-thermal-3', '--ds-color-thermal-4', '--ds-color-thermal-5'];

export interface ScenePalette {
  materials: Rgb[];
  /** 256 Stufen der Wärmebild Skala, in OKLab gemischt. */
  thermal: Uint8Array;
  background: Rgb;
}

/** Übersetzt einen CSS Farbwert in Zahlen 0 bis 255. Ohne Canvas oder bei unbekanntem Wert: mittleres Grau. */
export function resolveColor(value: string, context: CanvasRenderingContext2D | null): Rgb {
  if (!context || value.trim() === '') return [128, 128, 128];
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = value.trim();
  context.fillRect(0, 0, 1, 1);
  const data = context.getImageData(0, 0, 1, 1).data;
  return [data[0] ?? 128, data[1] ?? 128, data[2] ?? 128];
}

/** Liest die Palette aus den Tokens der Seite (Wurzel, damit dunkle Blöcke die Farben nicht verschieben). */
export function readPalette(root: Element = document.documentElement): ScenePalette {
  const style = getComputedStyle(root);
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const token = (names: string[]) => names.map((name) => style.getPropertyValue(name).trim()).find((value) => value !== '') ?? '';
  const materials = MATERIALS.map((name) => {
    const entry = MATERIAL_TOKENS[name];
    const rgb = resolveColor(token(entry.tokens), context);
    return rgb.map((channel) => Math.min(255, Math.round(channel * entry.tone))) as Rgb;
  });
  const stops = THERMAL_TOKENS.map((name) => resolveColor(token([name]), context));
  return { materials, thermal: thermalRamp(stops), background: resolveColor(token(['--ds-color-contrast']), context) };
}

/* ---------- OKLab ---------- */

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));

function rgbToOklab([r, g, b]: Rgb): Rgb {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

function oklabToRgb([L, a, b]: Rgb): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}

/** 256 Stufen zwischen den Stützfarben, in OKLab gemischt (keine grauen Löcher zwischen Violett und Orange). */
export function thermalRamp(stops: Rgb[]): Uint8Array {
  const lab = stops.map(rgbToOklab);
  const out = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i += 1) {
    const t = (i / 255) * (lab.length - 1);
    const k = Math.min(lab.length - 2, Math.floor(t));
    const f = t - k;
    const a = lab[k]!;
    const b = lab[k + 1]!;
    const rgb = oklabToRgb([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    out.set(rgb, i * 3);
  }
  return out;
}

/** Die kälteste Stufe entspricht der dunklen Fläche. Damit kalte Punkte sichtbar bleiben, beginnt die Skala etwas höher. */
const RAMP_START = 0.14;

export interface SceneColors {
  foto: Uint8Array;
  waerme: Uint8Array;
  hoehe: Uint8Array;
}

/** Farben je Punkt für die drei Ansichten. */
export function sceneColors(scene: SceneData, palette: ScenePalette): SceneColors {
  const n = scene.count;
  const foto = new Uint8Array(n * 3);
  const waerme = new Uint8Array(n * 3);
  const hoehe = new Uint8Array(n * 3);
  const minY = scene.bounds.min[1];
  const spanY = Math.max(0.01, scene.bounds.max[1] - minY);
  const plan = MATERIALS.indexOf('planung');
  const ramp = (value: number, shade: number, out: Uint8Array, index: number) => {
    const step = Math.round((RAMP_START + (1 - RAMP_START) * Math.min(1, Math.max(0, value))) * 255) * 3;
    const light = 0.82 + 0.18 * Math.min(1, shade);
    out[index] = Math.min(255, (palette.thermal[step] ?? 0) * light);
    out[index + 1] = Math.min(255, (palette.thermal[step + 1] ?? 0) * light);
    out[index + 2] = Math.min(255, (palette.thermal[step + 2] ?? 0) * light);
  };
  for (let i = 0; i < n; i += 1) {
    const material = scene.material[i] ?? 0;
    const shade = scene.shade[i] ?? 1;
    const base = palette.materials[material] ?? [128, 128, 128];
    const index = i * 3;
    foto[index] = Math.min(255, base[0] * shade);
    foto[index + 1] = Math.min(255, base[1] * shade);
    foto[index + 2] = Math.min(255, base[2] * shade);
    if (material === plan) {
      waerme.set(foto.subarray(index, index + 3), index);
      hoehe.set(foto.subarray(index, index + 3), index);
      continue;
    }
    ramp(scene.heat[i] ?? 0, shade, waerme, index);
    ramp(((scene.positions[index + 1] ?? 0) - minY) / spanY, shade, hoehe, index);
  }
  return { foto, waerme, hoehe };
}
