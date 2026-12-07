#!/usr/bin/env node
/**
 * Lädt die mit KI erzeugten Bilder aus 04_images/manifest.json und legt sie als WebP in public/images ab.
 *
 * Warum ein eigenes Skript: Die Arbeitsumgebung der Agenten erreicht die Bildserver von Higgsfield nicht.
 * Auf einem Rechner mit normalem Internetzugang läuft dieses Skript einmal, danach liegen die Dateien im Projekt.
 *
 * Aufruf (im Ordner site):
 *   node scripts/pull-images.mjs                 alle Einträge mit Bildplatz (Gruppe "website")
 *   node scripts/pull-images.mjs --alle          zusätzlich die Drohnen Serie (Gruppe "drohne-serie")
 *   node scripts/pull-images.mjs --nur NAME,...  nur diese Einträge (Name oder Bildplatz)
 *   node scripts/pull-images.mjs --neu           vorhandene Dateien überschreiben
 *   node scripts/pull-images.mjs --trocken       nur anzeigen, nichts laden
 *   node scripts/pull-images.mjs --qualitaet 70  andere WebP Qualität (Standard 80)
 *   node scripts/pull-images.mjs --ungesichtet   auch Einträge mit "sichtung": "ungesichtet" laden
 *   node scripts/pull-images.mjs --lokal ORDNER  nicht aus dem Netz laden, sondern ORDNER/<Name>.png (oder .jpg, .webp) lesen.
 *                                                Für Bilder, die schon heruntergeladen wurden (Skript turmfalke-bilder-laden.sh).
 *
 * Sichtung: Einträge mit "sichtung": "ungesichtet" (zweite Runde, noch nicht angesehen) und "verworfen"
 * werden ohne Schalter übersprungen, damit kein ungeprüftes KI Bild auf die Website kommt. Nach der Sichtung
 * im Manifest "sichtung" auf "geprueft" setzen. Einträge ohne das Feld (erste Runde) gelten als geprüft.
 *
 * Dateigröße: Detailreiche Luftbilder liegen bei Qualität 80 und 1800 x 1200 etwa bei 400 bis 500 KB,
 * also über dem Ziel von 300 KB aus SLOTS.md, aber unter der Warnschwelle von 600 KB in npm run gen.
 *
 * Regeln (art-direction.md, SLOTS.md, Auftrag des Bild Agenten):
 *   Dateiname = Name des Bildplatzes, Format WebP, Qualität 80, lange Kante höchstens 2000 px.
 *   Bildplätze werden mittig auf ihr Seitenverhältnis zugeschnitten und auf die Maße aus SLOTS.md gebracht
 *   (3:2 = 1800 x 1200, 4:3 = 1600 x 1200). Die Drohnen Serie behält ihr Verhältnis, lange Kante 2000 px.
 *   Ein Eintrag mit mehreren Bildplätzen ergibt eine Datei je Bildplatz.
 *
 * Voraussetzung: Node 22 (fetch ist eingebaut) und das Paket sharp. sharp liegt als Abhängigkeit von Next
 * meist schon in node_modules. Falls nicht: npm install --no-save sharp
 *
 * Danach: npm run gen (meldet die erkannten Bilder) und npm run docs (aktualisiert SLOTS.md).
 * Die Kennzeichnung „Symbolbild, mit KI erzeugt“ setzt die Website über das Feld label in content/visuals.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const MANIFEST = path.resolve(SITE, '..', '04_images', 'manifest.json');
const OUT_DIR = path.join(SITE, 'public', 'images');

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const qIndex = args.indexOf('--qualitaet');
const QUALITY = qIndex >= 0 ? Math.min(100, Math.max(1, Number(args[qIndex + 1]) || 80)) : 80;
const MAX_EDGE = 2000;
const SLOT_SIZE = { '3:2': [1800, 1200], '4:3': [1600, 1200], '16:10': [1920, 1200], '4:5': [1200, 1500], '1200x630': [1200, 630] };
const WARN_BYTES = 300 * 1024;
const nurIndex = args.indexOf('--nur');
const nur = nurIndex >= 0 && args[nurIndex + 1] ? new Set(args[nurIndex + 1].split(',').map((s) => s.trim()).filter(Boolean)) : null;
const alle = flag('--alle');
const neu = flag('--neu');
const trocken = flag('--trocken');
const ungesichtet = flag('--ungesichtet');
const lokalIndex = args.indexOf('--lokal');
const LOKAL = lokalIndex >= 0 && args[lokalIndex + 1] ? path.resolve(args[lokalIndex + 1]) : null;

/** Liest ein schon heruntergeladenes Bild aus dem Ordner von --lokal. */
function lokalLesen(name) {
  for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
    const datei = path.join(LOKAL, `${name}.${ext}`);
    if (fs.existsSync(datei)) return fs.readFileSync(datei);
  }
  throw new Error(`nicht im Ordner ${LOKAL} gefunden`);
}

let sharp;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.error('Das Paket sharp fehlt. Bitte im Ordner site ausführen: npm install --no-save sharp');
  process.exit(1);
}

if (!fs.existsSync(MANIFEST)) {
  console.error(`Manifest nicht gefunden: ${MANIFEST}`);
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const uebersprungen = [];
const eintraege = (manifest.bilder ?? []).filter((e) => {
  if (e.sichtung === 'verworfen') { uebersprungen.push(`${e.name} (verworfen)`); return false; }
  if (e.sichtung === 'ungesichtet' && !ungesichtet) { uebersprungen.push(`${e.name} (ungesichtet)`); return false; }
  if (nur) return nur.has(e.name) || (e.slots ?? []).some((s) => nur.has(s));
  if (e.gruppe === 'drohne-serie') return alle;
  return (e.slots ?? []).length > 0;
});
if (uebersprungen.length > 0) {
  console.log(`${uebersprungen.length} Einträge übersprungen (Sichtung fehlt oder verworfen, siehe 04_images/README.md). Mit --ungesichtet trotzdem laden.`);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

async function laden(url, versuche = 3) {
  let fehler;
  for (let i = 1; i <= versuche; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'pull-images/1.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      fehler = error;
      await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
  throw fehler;
}

/** Mittiger Zuschnitt auf das Seitenverhältnis des Bildplatzes, dann auf die Maße aus SLOTS.md. */
async function alsSlot(buffer, ratio) {
  const ziel = SLOT_SIZE[ratio];
  if (!ziel) throw new Error(`unbekanntes Seitenverhältnis ${ratio}`);
  let [w, h] = ziel;
  const lang = Math.max(w, h);
  if (lang > MAX_EDGE) { w = Math.round((w * MAX_EDGE) / lang); h = Math.round((h * MAX_EDGE) / lang); }
  return sharp(buffer).rotate().resize(w, h, { fit: 'cover', position: 'centre' }).webp({ quality: QUALITY }).toBuffer({ resolveWithObject: true });
}

/** Seitenverhältnis bleibt, lange Kante höchstens 2000 px. */
async function frei(buffer) {
  return sharp(buffer).rotate().resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true }).webp({ quality: QUALITY }).toBuffer({ resolveWithObject: true });
}

let ok = 0;
let fehlerZahl = 0;
const zeilen = [];
for (const e of eintraege) {
  const ziele = (e.slots ?? []).length > 0 ? e.slots.map((s) => ({ datei: s, ratio: e.ratio })) : [{ datei: e.name, ratio: null }];
  const offen = ziele.filter((z) => neu || !fs.existsSync(path.join(OUT_DIR, `${z.datei}.webp`)));
  if (offen.length === 0) { zeilen.push(`DA\t${ziele.map((z) => z.datei).join(', ')}`); continue; }
  if (trocken) { zeilen.push(`LADEN\t${offen.map((z) => z.datei).join(', ')}\t${e.url}`); continue; }
  try {
    const roh = LOKAL ? lokalLesen(e.name) : await laden(e.url);
    for (const z of offen) {
      const { data, info } = z.ratio ? await alsSlot(roh, z.ratio) : await frei(roh);
      fs.writeFileSync(path.join(OUT_DIR, `${z.datei}.webp`), data);
      const kb = Math.round(data.length / 1024);
      zeilen.push(`OK\t${z.datei}.webp\t${info.width} x ${info.height}\t${kb} KB${data.length > WARN_BYTES ? '\t(über 300 KB, Ziel aus SLOTS.md)' : ''}`);
      ok++;
    }
  } catch (error) {
    fehlerZahl++;
    zeilen.push(`FEHLER\t${e.name}\t${error instanceof Error ? error.message : String(error)}`);
  }
}

console.log(zeilen.join('\n'));
console.log(`\n${ok} Dateien geschrieben, ${fehlerZahl} Fehler. Ziel: ${path.relative(process.cwd(), OUT_DIR) || OUT_DIR}`);
if (ok > 0) console.log('Weiter: npm run gen, dann npm run docs. In content/visuals.json je Bild label „Symbolbild, mit KI erzeugt“ setzen (siehe 04_images/README.md).');
process.exit(fehlerZahl > 0 ? 1 : 0);
