#!/usr/bin/env node
/**
 * Erzeugt src/features/shared/plz-table.generated.ts: geschätzte Straßenkilometer ab Ottweiler je Postleitzahl.
 *
 *   npm run gen:travel        (läuft auch in `npm run gen`, also vor dev, build und typecheck)
 *
 * Quelle der Koordinaten: Entwicklungsabhängigkeit geodata-kit-postal (Datei data/DE.json.gz).
 * Die Daten stammen von GeoNames (https://www.geonames.org) und stehen unter CC BY 4.0. Gelesen wird nur
 * die Datendatei. Der Code des Pakets wird nicht ausgeführt.
 *
 * Rechenweg (Annahme, siehe FAKTEN_OFFEN.md):
 *   Entfernung = Luftlinie ab Ottweiler (Postleitzahl 66564) mal Straßenfaktor 1,3, auf ganze Kilometer gerundet.
 *   Je Postleitzahl zählt der Median der Koordinaten aller Orte (die Daten enthalten einzelne Ausreißer).
 * Umfang: alle Postleitzahlen im Saarland und in Rheinland-Pfalz, dazu alle weiteren bis 200 km.
 *
 * Fehlt das Paket (zum Beispiel bei einer Installation ohne Entwicklungsabhängigkeiten), bleibt die vorhandene
 * Tabelle stehen. Die erzeugte Datei liegt im Repository, damit ein Build nie von diesem Schritt abhängt.
 * Kein TypeScript: So bleibt Node Code aus der Prüfung der gemeinsamen Basis heraus (check:boundaries).
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const PACKAGE = path.join(ROOT, 'node_modules', 'geodata-kit-postal');
const SOURCE = path.join(PACKAGE, 'data', 'DE.json.gz');
const TARGET = path.join(HERE, 'plz-table.generated.ts');

const BASE_POSTAL_CODE = '66564';
const BASE_NAME = 'Ottweiler';
const ROAD_FACTOR = 1.3;
const MAX_KM = 200;
const ALWAYS_STATES = new Set(['SL', 'RP']);

/**
 * Kernorte aus dem Briefing (Abschnitt 7) mit ihrer Hauptpostleitzahl. Damit versteht das Feld
 * „Ort oder Postleitzahl“ auch diese Namen. Schlüssel: Schreibweise nach normalizePlace() in travel.ts.
 * name: so steht der Ort in den Daten. Der Generator prüft das.
 */
const PLACES = [
  { key: 'ottweiler', postalCode: '66564', name: 'Ottweiler', label: 'Ottweiler' },
  { key: 'saarbruecken', postalCode: '66111', name: 'Saarbrücken', label: 'Saarbrücken' },
  { key: 'neunkirchen', postalCode: '66538', name: 'Neunkirchen/Saar', label: 'Neunkirchen (Saar)' },
  { key: 'homburg', postalCode: '66424', name: 'Homburg', label: 'Homburg (Saar)' },
  { key: 'saarlouis', postalCode: '66740', name: 'Saarlouis', label: 'Saarlouis' },
  { key: 'stwendel', postalCode: '66606', name: 'Sankt Wendel', label: 'St. Wendel' },
  { key: 'kaiserslautern', postalCode: '67655', name: 'Kaiserslautern', label: 'Kaiserslautern' },
  { key: 'trier', postalCode: '54290', name: 'Trier', label: 'Trier' },
  { key: 'mainz', postalCode: '55116', name: 'Mainz', label: 'Mainz' },
];

/** Plausibilität: bekannte Orte müssen in diesem Bereich landen (geschätzte Straßenkilometer). */
const EXPECTED = [
  ['66564', 0, 3],
  ['66111', 20, 40],
  ['67655', 45, 70],
  ['54290', 60, 90],
  ['55116', 120, 150],
];

function haversineKm(a, b) {
  const R = 6371.0088;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function median(values) {
  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mostCommon(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0]?.[0];
}

const toBase36 = (value) => value.toString(36).padStart(2, '0');

function main() {
  if (!fs.existsSync(SOURCE)) {
    const state = fs.existsSync(TARGET) ? 'Die vorhandene Tabelle bleibt stehen.' : 'Es gibt noch keine Tabelle: bitte `npm install` ausführen.';
    console.log(['TRAVEL', 'quelle=fehlt (geodata-kit-postal)', state].join('\t'));
    process.exit(fs.existsSync(TARGET) ? 0 : 1);
  }

  const version = JSON.parse(fs.readFileSync(path.join(PACKAGE, 'package.json'), 'utf8')).version;
  /** Zeile: [Postleitzahl, Ort, Land, Landeskürzel, Bezirk, Kreis, Breite, Länge] */
  const rows = JSON.parse(zlib.gunzipSync(fs.readFileSync(SOURCE)).toString('utf8')).rows;

  const byCode = new Map();
  for (const row of rows) {
    const [code, name, , state, , , lat, lng] = row;
    if (!/^\d{5}$/.test(code) || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    if (!byCode.has(code)) byCode.set(code, []);
    byCode.get(code).push({ name, state, lat, lng });
  }

  const baseRows = byCode.get(BASE_POSTAL_CODE);
  if (!baseRows) throw new Error(`Basis ${BASE_POSTAL_CODE} fehlt in den Daten`);
  const base = { lat: median(baseRows.map((row) => row.lat)), lng: median(baseRows.map((row) => row.lng)) };

  const entries = [];
  for (const [code, places] of byCode) {
    const point = { lat: median(places.map((place) => place.lat)), lng: median(places.map((place) => place.lng)) };
    const km = Math.round(haversineKm(base, point) * ROAD_FACTOR);
    const state = mostCommon(places.map((place) => place.state));
    if (km <= MAX_KM || ALWAYS_STATES.has(state)) entries.push({ code, km });
  }
  entries.sort((a, b) => a.code.localeCompare(b.code));

  const kmOf = new Map(entries.map((entry) => [entry.code, entry.km]));
  for (const [code, min, max] of EXPECTED) {
    const km = kmOf.get(code);
    if (km === undefined || km < min || km > max) throw new Error(`Plausibilität: ${code} ergibt ${km} km, erwartet ${min} bis ${max} km`);
  }
  for (const place of PLACES) {
    const names = (byCode.get(place.postalCode) ?? []).map((row) => row.name);
    if (!names.includes(place.name)) throw new Error(`Kernort ${place.name} steht nicht unter ${place.postalCode} (gefunden: ${names.join(', ') || 'nichts'})`);
  }
  const maxKm = Math.max(...entries.map((entry) => entry.km));
  if (maxKm > 36 * 36 - 1) throw new Error(`Entfernung ${maxKm} km passt nicht in zwei Zeichen zur Basis 36`);

  /** Schlüssel: die ersten drei Ziffern. Wert: je Postleitzahl vier Zeichen (zwei Ziffern, dann Kilometer zur Basis 36). */
  const blocks = new Map();
  for (const { code, km } of entries) {
    const prefix = code.slice(0, 3);
    blocks.set(prefix, (blocks.get(prefix) ?? '') + code.slice(3) + toBase36(km));
  }

  const lines = [
    '/**',
    ' * ERZEUGT von src/features/shared/build-plz-table.mjs (`npm run gen:travel`). Nicht von Hand ändern.',
    ' *',
    ' * Geschätzte Straßenkilometer ab Ottweiler je Postleitzahl: Luftlinie mal Straßenfaktor, gerundet.',
    ' * Das sind Schätzwerte. Die Oberfläche zeigt sie immer als „etwa“ (siehe FAKTEN_OFFEN.md).',
    ' *',
    ` * Koordinaten: GeoNames (https://www.geonames.org), Lizenz CC BY 4.0, über das npm Paket geodata-kit-postal ${version}.`,
    ' * Verändert: auf die Region gefiltert, je Postleitzahl zum Median zusammengefasst, in Entfernungen umgerechnet.',
    ' */',
    '',
    'export const PLZ_TABLE_META = {',
    `  base: '${BASE_NAME}',`,
    `  basePostalCode: '${BASE_POSTAL_CODE}',`,
    `  roadFactor: ${ROAD_FACTOR},`,
    `  maxKm: ${MAX_KM},`,
    `  count: ${entries.length},`,
    `  source: 'GeoNames, CC BY 4.0, über geodata-kit-postal ${version}',`,
    '} as const;',
    '',
    '/** Schlüssel: die ersten drei Ziffern. Wert: je Postleitzahl vier Zeichen (zwei Ziffern, dann Kilometer zur Basis 36). */',
    'export const PLZ_KM: Readonly<Record<string, string>> = {',
    ...[...blocks.entries()].map(([prefix, block]) => `  '${prefix}': '${block}',`),
    '};',
    '',
    '/** Kernorte (Briefing Abschnitt 7): normalisierter Name, Hauptpostleitzahl und Anzeige. */',
    'export const PLACE_PLZ: Readonly<Record<string, { postalCode: string; label: string }>> = {',
    ...PLACES.map((place) => `  ${place.key}: { postalCode: '${place.postalCode}', label: '${place.label}' },`),
    '};',
    '',
  ];
  const content = lines.join('\n');

  const previous = fs.existsSync(TARGET) ? fs.readFileSync(TARGET, 'utf8') : '';
  if (previous !== content) {
    // Erst in eine Nachbardatei schreiben, dann umbenennen: Ein Build, der gleichzeitig läuft, liest nie eine halbe Datei.
    const temp = `${TARGET}.${process.pid}.tmp`;
    fs.writeFileSync(temp, content);
    fs.renameSync(temp, TARGET);
  }

  const zones = { 'bis 50': 0, 'bis 100': 0, 'bis 150': 0, 'darüber': 0 };
  for (const { km } of entries) zones[km <= 50 ? 'bis 50' : km <= 100 ? 'bis 100' : km <= 150 ? 'bis 150' : 'darüber'] += 1;
  console.log(
    [
      'TRAVEL',
      `postleitzahlen=${entries.length}`,
      `zonen=${Object.entries(zones)
        .map(([label, count]) => `${label} km: ${count}`)
        .join(', ')}`,
      `groesse=${(Buffer.byteLength(content) / 1024).toFixed(1)} KB`,
      previous === content ? 'unverändert' : 'geschrieben',
    ].join('\t'),
  );
}

main();
