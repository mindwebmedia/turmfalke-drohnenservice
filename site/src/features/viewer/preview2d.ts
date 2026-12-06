/**
 * Standbild der Punktwolke mit Canvas 2D, ohne WebGL und ohne three.js.
 * Zeigt dieselbe berechnete Szene aus der Startansicht: vor dem Laden der 3D Ansicht, ohne WebGL und als Ersatz.
 * Wird als kleiner eigener Chunk nachgeladen (PointCloudLoader.tsx).
 */
import { readPalette, sceneColors, type SceneColors } from './colors';
import { buildScene, fitDistance, project, type SceneData } from './scenes';

export interface PreviewResult {
  scene: SceneData;
  colors: SceneColors;
}

/** Punktzahl des Standbilds: genug für Form und Farbe, schnell genug für das Handy. */
export const PREVIEW_POINTS = 26_000;

export function preparePreview(name: string, count = PREVIEW_POINTS): PreviewResult {
  const scene = buildScene(name, count);
  return { scene, colors: sceneColors(scene, readPalette()) };
}

/**
 * Zeichnet die Szene in einen Canvas. Ferne Punkte zuerst (Maler Verfahren), Punktgröße nach Tiefe.
 * Hintergrund bleibt durchsichtig: die Fläche dahinter kommt aus den Tokens (bg-contrast).
 */
export function drawPreview(canvas: HTMLCanvasElement, preview: PreviewResult, mode: keyof SceneColors = 'foto'): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
  canvas.width = width;
  canvas.height = height;
  context.clearRect(0, 0, width, height);

  const { scene, colors } = preview;
  const camera = { ...scene.camera, distance: fitDistance(scene, width / height) };
  const projected: { x: number; y: number; depth: number; i: number }[] = [];
  for (let i = 0; i < scene.count; i += 1) {
    const p = project([scene.positions[i * 3]!, scene.positions[i * 3 + 1]!, scene.positions[i * 3 + 2]!], camera, width, height);
    if (p && p.x > -4 && p.y > -4 && p.x < width + 4 && p.y < height + 4) projected.push({ ...p, i });
  }
  projected.sort((a, b) => b.depth - a.depth);
  const f = height / 2 / Math.tan((45 * Math.PI) / 360);
  const color = colors[mode];
  // Das Standbild hat weniger Punkte als die 3D Ansicht. Größere Punkte gleichen das aus.
  const size = scene.pointSize * 2.4;
  // Direkt in die Pixel schreiben: schnell und ohne Farbtexte.
  const image = context.createImageData(width, height);
  const data = image.data;
  for (const p of projected) {
    const r = Math.max(1, Math.min(4 * ratio, Math.round((size * f) / p.depth)));
    const k = p.i * 3;
    const x0 = Math.round(p.x - r / 2);
    const y0 = Math.round(p.y - r / 2);
    for (let y = Math.max(0, y0); y < Math.min(height, y0 + r); y += 1) {
      for (let x = Math.max(0, x0); x < Math.min(width, x0 + r); x += 1) {
        const o = (y * width + x) * 4;
        data[o] = color[k] ?? 0;
        data[o + 1] = color[k + 1] ?? 0;
        data[o + 2] = color[k + 2] ?? 0;
        data[o + 3] = 255;
      }
    }
  }
  context.putImageData(image, 0, 0);
}
