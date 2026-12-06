'use client';

/**
 * Drehbare Punktwolke mit three.js. Einzige Datei mit three.js, wird als eigener Chunk nachgeladen (PointCloudLoader.tsx).
 *
 * Bauweise (Recherche: src/features/RESEARCH.md, T1 bis T5):
 *   Punkte          ein Points Objekt, eigener Shader, drei Farbsätze (Foto, Wärme, Höhe) als Attribute.
 *                   Der Wechsel mischt im Shader (Gewichte als Uniform), ohne Puffer neu zu füllen.
 *   Szenen          berechnet in scenes.ts (halle, wohnhaus, gelaende, neubau, dach), Farben aus Tokens (colors.ts).
 *   Zeichnen        nur bei Bedarf: während Drehung, Übergang oder Aufbau. Außerhalb des sichtbaren Bereichs
 *                   (IntersectionObserver) und bei verborgenem Tab steht die Schleife.
 *   Pixeldichte     höchstens 2, am Handy 1,5 (config.ts).
 *   Bewegung        keine Drehung von selbst. Bei „weniger Bewegung“: kein Aufbau, Wechsel ohne Übergang.
 *   Ohne WebGL      Standbild derselben Szene mit Canvas 2D (preview2d.ts) und ein ehrlicher Hinweis.
 *   Aufräumen       beim Verlassen: Schleife, Beobachter, Geometrie, Material, Renderer, Kontext.
 *   Bedienung       Ziehen mit Maus oder Finger (waagerecht, senkrecht scrollt die Seite weiter), Pfeiltasten,
 *                   Plus und Minus, Tasten für Drehen, Zoom, Ansicht, Strecke messen und Zurücksetzen.
 *
 * Haken: data-pointcloud-ready (Name der Szene, sobald gezeichnet), canvas[data-webgl], data-pointcloud-mode,
 * data-pointcloud-marker, data-measure.
 */
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { BufferAttribute, BufferGeometry, Color, Line, LineBasicMaterial, PerspectiveCamera, Points, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer } from 'three';
import { cn } from '@/lib/cn';
import { toolButtonClass } from '@/components/ui/button';
import { Icon } from '@/components/ui/Icon';
import { Inline } from '@/components/ui/Inline';
import { readPalette, sceneColors } from './colors';
import { COMPACT_QUERY, POINTCLOUD, POINTCLOUD_LABEL, VIEW_MODES, type ViewMode } from './config';
import { drawPreview } from './preview2d';
import { MATERIALS, buildScene, fitDistance, type SceneData, type Severity } from './scenes';
import type { PointCloudProps } from './types';

const VERTEX = /* glsl */ `
attribute vec3 cFoto;
attribute vec3 cWaerme;
attribute vec3 cHoehe;
uniform vec3 uWeights;
uniform float uSize;
uniform float uScale;
uniform float uMaxSize;
uniform float uReveal;
uniform vec4 uRevealBox;
uniform vec3 uGlow;
varying vec3 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float r = 0.7 * (position.x - uRevealBox.x) / uRevealBox.y + 0.3 * (position.z - uRevealBox.z) / uRevealBox.w;
  vec3 color = cFoto * uWeights.x + cWaerme * uWeights.y + cHoehe * uWeights.z;
  float edge = uReveal - r;
  vColor = mix(color, uGlow, (1.0 - smoothstep(0.0, 0.05, edge)) * step(uReveal, 1.0));
  gl_PointSize = edge < 0.0 ? 0.0 : clamp(uSize * uScale / -mv.z, 1.0, uMaxSize);
}
`;

const FRAGMENT = /* glsl */ `
varying vec3 vColor;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  if (dot(c, c) > 0.25) discard;
  gl_FragColor = vec4(vColor, 1.0);
}
`;

const MODE_WEIGHTS: Record<ViewMode, [number, number, number]> = { foto: [1, 0, 0], waerme: [0, 1, 0], hoehe: [0, 0, 1] };

const SEVERITY_CLASS: Record<Severity, string> = {
  info: 'bg-brand text-on-brand',
  notice: 'bg-warning text-on-brand',
  critical: 'bg-danger text-on-brand',
};

interface Controller {
  setMode: (mode: ViewMode) => void;
  rotate: (yaw: number, pitch: number) => void;
  zoom: (factor: number) => void;
  reset: () => void;
  setMeasuring: (on: boolean) => void;
}

type Status = 'starting' | 'ready' | 'fallback';

export default function PointCloudScene({ data }: PointCloudProps) {
  const id = useId();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const controller = useRef<Controller | null>(null);
  const [status, setStatus] = useState<Status>('starting');
  const [scene, setScene] = useState<SceneData | null>(null);
  const [mode, setModeState] = useState<ViewMode>('foto');
  const [measuring, setMeasuring] = useState(false);
  const [distance, setDistance] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const compact = window.matchMedia(COMPACT_QUERY).matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCoarse(window.matchMedia('(pointer: coarse)').matches);
    const built = buildScene(data.scene, compact ? POINTCLOUD.points.compact : POINTCLOUD.points.wide);
    const palette = readPalette();
    const colors = sceneColors(built, palette);
    setScene(built);
    stage.dataset.reveal = POINTCLOUD.reveal && !reduced ? 'an' : 'aus';

    let renderer: WebGLRenderer;
    try {
      if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) throw new Error('kein WebGL');
      renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch {
      // Ohne WebGL: Standbild derselben Szene.
      const fallback = fallbackRef.current;
      if (fallback) drawPreview(fallback, { scene: built, colors });
      setStatus('fallback');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? POINTCLOUD.pixelRatio.compact : POINTCLOUD.pixelRatio.wide));
    renderer.setClearColor(new Color(0, 0, 0), 0);

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(built.positions, 3));
    geometry.setAttribute('cFoto', new BufferAttribute(colors.foto, 3, true));
    geometry.setAttribute('cWaerme', new BufferAttribute(colors.waerme, 3, true));
    geometry.setAttribute('cHoehe', new BufferAttribute(colors.hoehe, 3, true));
    const { min, max } = built.bounds;
    const glow = palette.materials[MATERIALS.indexOf('planung')] ?? palette.background;
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uWeights: { value: new Vector3(1, 0, 0) },
        uSize: { value: built.pointSize * (compact ? 1.5 : 1.3) },
        uScale: { value: 400 },
        uMaxSize: { value: 8 },
        uReveal: { value: POINTCLOUD.reveal && !reduced ? 0 : 2 },
        uRevealBox: { value: [min[0], Math.max(1, max[0] - min[0]), min[2], Math.max(1, max[2] - min[2])] },
        uGlow: { value: new Vector3(glow[0] / 255, glow[1] / 255, glow[2] / 255) },
      },
    });
    const points = new Points(geometry, material);
    const world = new Scene();
    world.add(points);

    // Linie der Streckenmessung (zwei Punkte).
    const lineGeometry = new BufferGeometry();
    lineGeometry.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
    const mark = palette.materials[MATERIALS.indexOf('markierung')] ?? palette.background;
    const lineMaterial = new LineBasicMaterial({ color: new Color(mark[0] / 255, mark[1] / 255, mark[2] / 255), depthTest: false, transparent: true });
    const line = new Line(lineGeometry, lineMaterial);
    line.visible = false;
    line.renderOrder = 2;
    world.add(line);

    const camera = new PerspectiveCamera(45, 1, 0.5, 4000);
    const home = { ...built.camera };
    const view = { yaw: home.yaw, pitch: home.pitch, distance: home.distance, target: new Vector3(...home.target) };
    const goal = { ...view, target: view.target.clone() };
    const weights = new Vector3(1, 0, 0);
    const weightGoal = new Vector3(1, 0, 0);
    let revealStart = 0;
    const picked: Vector3[] = [];
    let measureOn = false;

    let frame = 0;
    let visible = true;
    let pageVisible = document.visibilityState !== 'hidden';
    let firstFrame = true;

    const clampPitch = (value: number) => Math.min(1.45, Math.max(0.08, value));
    const clampDistance = (value: number) => Math.min(home.distance * 2.2, Math.max(home.distance * 0.3, value));

    const updateOverlays = (width: number, height: number) => {
      const place = (element: HTMLElement | null | undefined, point: Vector3 | undefined) => {
        if (!element) return;
        if (!point) {
          element.style.visibility = 'hidden';
          return;
        }
        const p = point.clone().project(camera);
        const inside = p.z < 1 && p.x > -1.05 && p.x < 1.05 && p.y > -1.05 && p.y < 1.05;
        element.style.visibility = inside ? 'visible' : 'hidden';
        element.style.transform = `translate(${((p.x + 1) / 2) * width}px, ${((1 - p.y) / 2) * height}px) translate(-50%, -50%)`;
      };
      built.markers.forEach((marker, index) => place(markerRefs.current[index], new Vector3(...marker.position)));
      place(measureRefs.current[0], picked[0]);
      place(measureRefs.current[1], picked[1]);
      place(measureRefs.current[2], picked.length === 2 ? picked[0]!.clone().add(picked[1]!).multiplyScalar(0.5) : undefined);
    };

    const draw = (now: number): boolean => {
      let moving = false;
      // Weiches Nachführen von Drehung und Zoom. Ohne Übergang bei weniger Bewegung.
      const ease = reduced ? 1 : 0.22;
      for (const key of ['yaw', 'pitch', 'distance'] as const) {
        const delta = goal[key] - view[key];
        if (Math.abs(delta) > 0.0005 * (key === 'distance' ? view.distance : 1)) {
          view[key] += delta * ease;
          moving = true;
        } else view[key] = goal[key];
      }
      if (!weights.equals(weightGoal)) {
        const step = reduced ? 1 : Math.min(1, 16 / POINTCLOUD.modeMs);
        weights.lerp(weightGoal, step * 2.2);
        if (weights.distanceTo(weightGoal) < 0.01) weights.copy(weightGoal);
        else moving = true;
      }
      const reveal = material.uniforms.uReveal!;
      if ((reveal.value as number) < 2) {
        if (!revealStart) revealStart = now;
        reveal.value = Math.min(2, ((now - revealStart) / POINTCLOUD.revealMs) * 1.1);
        moving = true;
      }
      material.uniforms.uWeights!.value = weights;

      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const d = view.distance;
      camera.position.set(view.target.x + d * Math.cos(view.pitch) * Math.sin(view.yaw), view.target.y + d * Math.sin(view.pitch), view.target.z + d * Math.cos(view.pitch) * Math.cos(view.yaw));
      camera.lookAt(view.target);
      renderer.render(world, camera);
      updateOverlays(width, height);
      if (firstFrame) {
        firstFrame = false;
        stage.dataset.pointcloudDrawn = 'true';
        setStatus('ready');
      }
      return moving;
    };

    const loop = (now: number) => {
      frame = 0;
      if (!visible || !pageVisible) return;
      if (draw(now)) frame = requestAnimationFrame(loop);
    };
    const request = () => {
      if (!frame && visible && pageVisible) frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      // Startansicht passend zum Seitenverhältnis. Eine eigene Ansicht des Besuchers bleibt erhalten.
      const fitted = fitDistance(built, width / height);
      const untouched = Math.abs(goal.distance - home.distance) < 0.001 * home.distance;
      home.distance = fitted;
      if (untouched) {
        goal.distance = fitted;
        view.distance = fitted;
      }
      const ratio = renderer.getPixelRatio();
      material.uniforms.uScale!.value = (height * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
      material.uniforms.uMaxSize!.value = 7 * ratio;
      request();
    };
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    resize();

    const viewObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) request();
    });
    viewObserver.observe(stage);
    const onVisibility = () => {
      pageVisible = document.visibilityState !== 'hidden';
      if (pageVisible) request();
    };
    document.addEventListener('visibilitychange', onVisibility);

    /* ---------- Zeiger ---------- */
    const raycaster = new Raycaster();
    raycaster.params.Points = { threshold: built.pointSize * 4 };
    let pointer: { id: number; x: number; y: number; startX: number; startY: number; type: string; dragging: boolean } | null = null;

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const ndc = new Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(points, false)[0];
      if (!hit) return;
      if (picked.length >= 2) picked.length = 0;
      picked.push(hit.point.clone());
      const array = lineGeometry.getAttribute('position') as BufferAttribute;
      if (picked.length === 2) {
        array.setXYZ(0, picked[0]!.x, picked[0]!.y, picked[0]!.z);
        array.setXYZ(1, picked[1]!.x, picked[1]!.y, picked[1]!.z);
        array.needsUpdate = true;
        line.visible = true;
        setDistance(picked[0]!.distanceTo(picked[1]!));
      } else {
        line.visible = false;
        setDistance(null);
      }
      request();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (pointer) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, type: event.pointerType, dragging: event.pointerType !== 'touch' };
      if (event.pointerType !== 'touch') canvas.setPointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x;
      const dy = event.clientY - pointer.y;
      if (!pointer.dragging) {
        // Am Touchgerät dreht erst eine waagerechte Bewegung. Senkrecht scrollt die Seite (touch-action: pan-y).
        const totalX = Math.abs(event.clientX - pointer.startX);
        const totalY = Math.abs(event.clientY - pointer.startY);
        if (totalX > 8 && totalX > totalY) {
          pointer.dragging = true;
          canvas.setPointerCapture(event.pointerId);
        } else return;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      goal.yaw -= dx * 0.005;
      if (pointer.type !== 'touch') goal.pitch = clampPitch(goal.pitch + dy * 0.004);
      setTouched(true);
      request();
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const moved = Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY);
      pointer = null;
      if (moved < 6 && measureOn) pick(event.clientX, event.clientY);
    };
    const onKey = (event: KeyboardEvent) => {
      const step = event.shiftKey ? 0.4 : 0.15;
      const actions: Record<string, () => void> = {
        ArrowLeft: () => (goal.yaw += step),
        ArrowRight: () => (goal.yaw -= step),
        ArrowUp: () => (goal.pitch = clampPitch(goal.pitch + step * 0.6)),
        ArrowDown: () => (goal.pitch = clampPitch(goal.pitch - step * 0.6)),
        '+': () => (goal.distance = clampDistance(goal.distance * 0.85)),
        '=': () => (goal.distance = clampDistance(goal.distance * 0.85)),
        '-': () => (goal.distance = clampDistance(goal.distance / 0.85)),
        '0': () => controller.current?.reset(),
      };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      action();
      setTouched(true);
      request();
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('keydown', onKey);

    controller.current = {
      setMode: (next) => {
        weightGoal.set(...MODE_WEIGHTS[next]);
        if (reduced) weights.copy(weightGoal);
        request();
      },
      rotate: (yaw, pitch) => {
        goal.yaw += yaw;
        goal.pitch = clampPitch(goal.pitch + pitch);
        request();
      },
      zoom: (factor) => {
        goal.distance = clampDistance(goal.distance * factor);
        request();
      },
      reset: () => {
        goal.yaw = home.yaw;
        goal.pitch = home.pitch;
        goal.distance = home.distance;
        picked.length = 0;
        line.visible = false;
        setDistance(null);
        request();
      },
      setMeasuring: (on) => {
        measureOn = on;
        if (!on) {
          picked.length = 0;
          line.visible = false;
          setDistance(null);
        }
        request();
      },
    };
    request();

    return () => {
      controller.current = null;
      if (frame) cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('keydown', onKey);
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [data.scene]);

  const chooseMode = (next: ViewMode) => {
    setModeState(next);
    controller.current?.setMode(next);
    if (status === 'fallback' && scene && fallbackRef.current) drawPreview(fallbackRef.current, { scene, colors: sceneColors(scene, readPalette()) }, next);
  };
  const toggleMeasure = () => {
    const next = !measuring;
    setMeasuring(next);
    controller.current?.setMeasuring(next);
  };

  const ready = status === 'ready';
  const markers = scene?.markers ?? [];
  const span = scene ? scene.bounds.max[1] - scene.bounds.min[1] : 0;
  const toolButton = toolButtonClass();

  return (
    <div data-pointcloud-ready={ready || status === 'fallback' ? (scene?.id ?? data.scene) : undefined} data-pointcloud-mode={mode} className="flex flex-col">
      <div ref={stageRef} data-tone="contrast" className="relative aspect-[4/3] overflow-hidden bg-contrast sm:aspect-[16/10]">
        <canvas
          ref={canvasRef}
          data-webgl={ready ? 'true' : 'false'}
          tabIndex={status === 'fallback' ? -1 : 0}
          role="img"
          aria-label={`Punktwolke: ${scene?.motiv ?? 'Demo Szene'}. ${POINTCLOUD_LABEL}.`}
          aria-describedby={`${id}-help`}
          className={cn('absolute inset-0 size-full touch-pan-y outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus', measuring ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing', status === 'fallback' && 'hidden')}
          style={{ touchAction: 'pan-y pinch-zoom' } as CSSProperties}
        />
        <canvas ref={fallbackRef} aria-hidden="true" className={cn('absolute inset-0 size-full', status !== 'fallback' && 'hidden')} />

        {/* Befunde der Szene (Dachaufsicht) */}
        {markers.map((marker, index) => (
          <span
            key={index}
            ref={(element) => {
              markerRefs.current[index] = element;
            }}
            aria-hidden="true"
            data-pointcloud-marker={marker.severity}
            className={cn('pointer-events-none absolute top-0 left-0 flex size-6 items-center justify-center rounded-pill border-2 border-on-contrast text-xs font-semibold shadow-md', SEVERITY_CLASS[marker.severity], !ready && 'invisible')}
          >
            {index + 1}
          </span>
        ))}
        {/* Streckenmessung: zwei Punkte und der Wert in der Mitte */}
        {[0, 1].map((index) => (
          <span
            key={index}
            ref={(element) => {
              measureRefs.current[index] = element;
            }}
            aria-hidden="true"
            className="pointer-events-none invisible absolute top-0 left-0 size-3.5 rounded-pill border-2 border-contrast bg-on-contrast shadow-md"
          />
        ))}
        <span
          ref={(element) => {
            measureRefs.current[2] = element;
          }}
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 rounded-sm bg-surface px-2 py-0.5 text-sm font-semibold text-ink shadow-md"
        >
          {distance !== null ? formatMeters(distance) : ''}
        </span>

        <span className="tf-tag tf-tag--light pointer-events-none">{POINTCLOUD_LABEL}</span>
        {!touched && ready ? (
          <span aria-hidden="true" className="tf-tag pointer-events-none top-2 right-2 bottom-auto left-auto font-normal">
            {coarse ? 'Mit dem Finger drehen' : 'Ziehen zum Drehen'}
          </span>
        ) : null}
        {status === 'starting' ? <span className="absolute inset-0 flex items-center justify-center text-sm text-on-contrast">Punktwolke wird berechnet</span> : null}
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-surface p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Ansicht" className="flex gap-1.5">
            {VIEW_MODES.map((item) => (
              <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => chooseMode(item.id)} className={toolButton}>
                {item.label}
              </button>
            ))}
          </div>
          {status === 'fallback' ? null : (
            <div role="group" aria-label="Bewegen" className="flex flex-wrap gap-1.5 sm:ml-auto">
              <button type="button" className={toolButton} onClick={() => controller.current?.rotate(0.5, 0)} aria-label="Nach links drehen">
                <span aria-hidden="true" className="inline-block rotate-180">
                  <Icon name="arrow-right" size={18} />
                </span>
              </button>
              <button type="button" className={toolButton} onClick={() => controller.current?.rotate(-0.5, 0)} aria-label="Nach rechts drehen">
                <Icon name="arrow-right" size={18} />
              </button>
              <button type="button" className={toolButton} onClick={() => controller.current?.zoom(0.8)} aria-label="Näher heran">
                <Icon name="plus" size={18} />
              </button>
              <button type="button" className={toolButton} onClick={() => controller.current?.zoom(1.25)} aria-label="Weiter weg">
                <Icon name="minus" size={18} />
              </button>
              <button type="button" className={toolButton} aria-pressed={measuring} onClick={toggleMeasure}>
                <Icon name="ruler" size={18} />
                <span className="hidden sm:inline">Strecke messen</span>
                <span className="sr-only sm:hidden">Strecke messen</span>
              </button>
              <button type="button" className={toolButton} onClick={() => controller.current?.reset()}>
                Zurücksetzen
              </button>
            </div>
          )}
        </div>

        {mode !== 'foto' ? (
          <div className="flex flex-col gap-1" data-pointcloud-legend={mode}>
            <div aria-hidden="true" className="h-2.5 rounded-pill" style={{ backgroundImage: 'linear-gradient(to right in oklab, var(--ds-color-thermal-2), var(--ds-color-thermal-3), var(--ds-color-thermal-4), var(--ds-color-thermal-5))' }} />
            <p className="flex justify-between text-sm text-ink-muted">
              <span>{mode === 'waerme' ? 'kühler' : '0 m'}</span>
              <span className="text-ink-subtle">{mode === 'waerme' ? 'berechnete Werte, keine Messung' : 'Höhe über dem tiefsten Punkt'}</span>
              <span>{mode === 'waerme' ? 'wärmer' : `${Math.round(span)} m`}</span>
            </p>
          </div>
        ) : null}

        <p id={`${id}-help`} className="text-sm text-ink-muted" aria-live="polite">
          {status === 'fallback'
            ? 'Ihr Browser zeigt hier keine 3D Ansicht. Das Standbild zeigt dieselbe berechnete Szene.'
            : measuring
              ? distance !== null
                ? `Strecke im Beispiel: ${formatMeters(distance)}. Ein weiterer Klick beginnt eine neue Messung.`
                : 'Klicken oder tippen Sie nacheinander auf zwei Punkte.'
              : 'Drehen mit Maus, Finger oder Pfeiltasten, Zoom mit Plus und Minus.'}
        </p>

        {markers.length > 0 ? (
          <ol className="flex flex-col gap-2 border-t border-line pt-3 text-sm text-ink-muted">
            {markers.map((marker, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span aria-hidden="true" className={cn('mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill text-xs font-semibold', SEVERITY_CLASS[marker.severity])}>
                  {index + 1}
                </span>
                <span>
                  <span className="font-semibold text-ink">{marker.label}</span>: {marker.text}
                </span>
              </li>
            ))}
          </ol>
        ) : null}

        {data.facts && data.facts.length > 0 ? (
          <dl className="grid gap-x-8 gap-y-1.5 border-t border-line pt-3 text-sm sm:grid-cols-2">
            {data.facts.map((fact, index) => (
              <div key={index} className="flex gap-2">
                <dt className="text-ink-subtle">
                  <Inline text={fact.label} />:
                </dt>
                <dd className="font-semibold text-ink">
                  <Inline text={fact.value} />
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>
  );
}

/** 12.437 wird „etwa 12,4 m“. */
function formatMeters(value: number): string {
  return `etwa ${value.toFixed(1).replace('.', ',')} m`;
}
