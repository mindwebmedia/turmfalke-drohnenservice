/** Berechnete Szenen der Punktwolke und Farben. `npm test` */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { thermalRamp } from '@/features/viewer/colors';
import { SCENE_MOTIV } from '@/features/viewer/config';
import { MATERIALS, SCENE_IDS, buildScene, cameraPosition, fitDistance, project, sceneIdOf } from '@/features/viewer/scenes';

test('Fünf Szenen, jede mit Motiv, unbekannte Namen werden zur Halle', () => {
  assert.deepEqual([...SCENE_IDS].sort(), ['dach', 'gelaende', 'halle', 'neubau', 'wohnhaus']);
  for (const id of SCENE_IDS) assert.ok(SCENE_MOTIV[id], id);
  assert.equal(sceneIdOf('gibt-es-nicht'), 'halle');
});

test('Szenen: genaue Punktzahl, gleiche Eingabe gleiches Ergebnis, Werte im erlaubten Bereich', () => {
  for (const id of SCENE_IDS) {
    const started = performance.now();
    const scene = buildScene(id, 20_000);
    const took = performance.now() - started;
    assert.equal(scene.count, 20_000, id);
    assert.ok(took < 500, `${id}: ${Math.round(took)} ms`);
    const again = buildScene(id, 20_000);
    assert.deepEqual(scene.positions.slice(0, 300), again.positions.slice(0, 300), `${id}: fester Startwert`);
    for (let i = 0; i < scene.count; i += 97) {
      assert.ok((scene.heat[i] ?? -1) >= 0 && (scene.heat[i] ?? 2) <= 1, `${id}: Wärme`);
      assert.ok((scene.shade[i] ?? 0) >= 0.4 && (scene.shade[i] ?? 9) <= 1.15, `${id}: Helligkeit`);
      assert.ok((scene.material[i] ?? 99) < MATERIALS.length, `${id}: Material`);
    }
    for (let axis = 0; axis < 3; axis += 1) assert.ok(scene.bounds.max[axis]! > scene.bounds.min[axis]!, `${id}: Ausdehnung`);
    // Maße in Metern: Gelände und Gebäude bleiben in plausiblen Größen.
    assert.ok(scene.bounds.max[1]! - scene.bounds.min[1]! < 30, `${id}: Höhe`);
    assert.ok(scene.bounds.max[0]! - scene.bounds.min[0]! < 150, `${id}: Breite`);
  }
});

test('Dachaufsicht: vier Befunde mit Gewicht, alle innerhalb der Szene und im Startbild', () => {
  const scene = buildScene('dach', 20_000);
  assert.deepEqual(
    scene.markers.map((marker) => marker.severity),
    ['critical', 'notice', 'notice', 'info'],
  );
  const distance = fitDistance(scene, 16 / 10);
  for (const marker of scene.markers) {
    for (let axis = 0; axis < 3; axis += 1) assert.ok(marker.position[axis]! >= scene.bounds.min[axis]! - 1 && marker.position[axis]! <= scene.bounds.max[axis]! + 1);
    const p = project(marker.position, { ...scene.camera, distance }, 1600, 1000);
    assert.ok(p && p.x > 0 && p.x < 1600 && p.y > 0 && p.y < 1000, marker.label);
    assert.doesNotMatch(marker.text + marker.label, /[–—]| - /, 'keine Gedankenstriche');
  }
  // Der verschobene Ziegel ist im Wärmebild auffällig wärmer als das Dach.
  let near = 0;
  let nearCount = 0;
  let roof = 0;
  let roofCount = 0;
  for (let i = 0; i < scene.count; i += 1) {
    const x = scene.positions[i * 3]!;
    const y = scene.positions[i * 3 + 1]!;
    const z = scene.positions[i * 3 + 2]!;
    if (y < 9.5) continue;
    if (Math.hypot(x + 1.4, z - 3.1) < 0.45) {
      near += scene.heat[i]!;
      nearCount += 1;
    } else if (x > -10 && x < -3) {
      roof += scene.heat[i]!;
      roofCount += 1;
    }
  }
  assert.ok(nearCount > 0 && roofCount > 0);
  assert.ok(near / nearCount > roof / roofCount + 0.2, `${near / nearCount} gegen ${roof / roofCount}`);
});

test('Startansicht passt ins Bild, auch schmal am Handy', () => {
  for (const id of SCENE_IDS) {
    const scene = buildScene(id, 6_000);
    const wide = fitDistance(scene, 16 / 10);
    const narrow = fitDistance(scene, 4 / 3);
    assert.ok(narrow >= wide * 0.98, `${id}: schmal braucht nicht weniger Abstand`);
    const eye = cameraPosition({ ...scene.camera, distance: narrow });
    assert.ok(eye[1] > scene.bounds.max[1]!, `${id}: Kamera über der Szene`);
    let inside = 0;
    for (let i = 0; i < scene.count; i += 1) {
      const p = project([scene.positions[i * 3]!, scene.positions[i * 3 + 1]!, scene.positions[i * 3 + 2]!], { ...scene.camera, distance: narrow }, 1200, 900);
      if (p && p.x >= 0 && p.x <= 1200 && p.y >= 0 && p.y <= 900) inside += 1;
    }
    assert.equal(inside, scene.count, `${id}: alle Punkte im Bild`);
  }
});

test('Wärmebild Skala: 256 Stufen, Enden gleich den Stützfarben, Helligkeit steigt', () => {
  const stops: [number, number, number][] = [
    [23, 18, 52],
    [90, 35, 145],
    [208, 53, 125],
    [255, 147, 64],
    [255, 235, 211],
  ];
  const ramp = thermalRamp(stops);
  assert.equal(ramp.length, 256 * 3);
  assert.deepEqual([...ramp.slice(0, 3)], stops[0]);
  assert.deepEqual([...ramp.slice(255 * 3)], stops[4]);
  const luma = (i: number) => 0.2126 * ramp[i * 3]! + 0.7152 * ramp[i * 3 + 1]! + 0.0722 * ramp[i * 3 + 2]!;
  for (let i = 8; i < 256; i += 8) assert.ok(luma(i) >= luma(i - 8) - 1, `Stufe ${i}`);
});
