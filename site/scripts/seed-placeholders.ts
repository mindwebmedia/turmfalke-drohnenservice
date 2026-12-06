/**
 * Legt für jeden Slug aus Briefing Abschnitt 9 eine Platzhalter Datei an, falls sie fehlt.
 * Vorhandene Dateien werden NIE überschrieben, auch keine Platzhalter (Schreiben mit Schalter „wx“: scheitert, wenn die Datei
 * inzwischen existiert). Das Skript schreibt nur in Lücken. So bauen beide Hüllen sofort komplett, und die Copy Agenten
 * überschreiben nur noch Dateien.
 *
 * Quelle je Slug: die eingefrorene Beispielseite des Seitentyps (content/examples/<typ>.json), sonst ein kurzer Platzhalter.
 * Zielordner: content/pages, für Tests umlenkbar über die Umgebungsvariable CONTENT_ROOT (siehe scripts/test-validator.py).
 *
 *   npm run seed
 */
import fs from 'node:fs';
import path from 'node:path';
import { siteConfig, EXPECTED_PAGES, type IndustryId, type PriceItem, type RegionId, type ServiceId } from '@config';
import { PAGES_DIR } from '@/content/fs-loader';
import { plainText } from '@/content/inline';
import { registryRef } from '@/content/page-index';
import { PAGE_TYPE_INFO } from '@/content/page-types';
import { slugToFile } from '@/content/routes';
import { PAGE_TYPES } from '@/content/schema';
import { unitLabel } from '@/lib/pricing';

const CTA = { label: 'Preis berechnen', href: '/anfrage', intent: 'calculator' } as const;
const CALLBACK = { label: 'Rückruf anfordern', href: '/kontakt#rueckruf', intent: 'callback' } as const;
const SAMPLE = { label: 'Beispielbericht ansehen', href: '/projekte#beispielbericht', intent: 'sample' } as const;
const STUB = 'Platzhalter. Diesen Text schreibt der Copy Agent nach dem Schema in 03_content/SCHEMA.md.';
const NOTE = 'Kurzer Platzhalter. Aufbau siehe Beispielseite desselben Seitentyps in 03_content/SCHEMA.md.';

interface Seed {
  h1: string;
  title: string;
  description: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  label?: string;
}

const serviceSeeds: Record<Exclude<ServiceId, 'pv-thermografie'>, Seed> = {
  'dachinspektion': {
    h1: 'Dachinspektion mit Drohne: Dach und Fassade ohne Gerüst prüfen',
    title: 'Dachinspektion mit Drohne im Saarland | {marke}',
    description: 'Dachinspektion mit Drohne in {gebiet}: Dach und Fassaden Check für {preis:dach-check} bis 500 m² Dachfläche. Befundbericht mit Prioritäten.',
    primaryKeyword: 'dachinspektion drohne',
    secondaryKeywords: ['dachinspektion', 'dachcheck', 'dachinspektion kosten', 'dachinspektion drohne kosten', 'sturmschaden dach', 'fassadeninspektion'],
  },
  'gebaeudethermografie': {
    h1: 'Gebäudethermografie mit Drohne: Wärmeverluste sichtbar machen',
    title: 'Gebäudethermografie mit Drohne | {marke}',
    description: 'Gebäudethermografie in {gebiet}: Wärme Check Gebäude für {preis:waerme-check}. Wärmebilder von Dach und Fassade in der Heizperiode, mit Befundbericht.',
    primaryKeyword: 'gebäudethermografie',
    secondaryKeywords: ['thermografie haus', 'wärmebildkamera haus', 'thermografie haus kosten', 'thermografie kosten', 'bauthermografie'],
  },
  'drohnenvermessung': {
    h1: 'Drohnenvermessung: Aufmaß und Gelände in einem Flug',
    title: 'Drohnenvermessung und Aufmaß im Saarland | {marke}',
    description: 'Drohnenvermessung in {gebiet}: Aufmaß und 3D Modell für {preis:aufmass-3d} je Gebäude oder Hektar. Orthofoto, Punktwolke und Online Viewer.',
    primaryKeyword: 'drohnenvermessung',
    secondaryKeywords: ['vermessung mit drohne', '3d vermessung', 'digitales aufmaß', 'dachaufmaß', 'aufmaß drohne', 'photogrammetrie drohne', 'drohnenvermessung kosten', 'geländevermessung'],
  },
  '3d-modell': {
    h1: '3D Modell vom Gebäude: digitaler Zwilling aus der Luft',
    title: '3D Modell Gebäude und digitaler Zwilling | {marke}',
    description: '3D Modell vom Gebäude in {gebiet}: digitaler Zwilling aus Drohnendaten für {preis:aufmass-3d}. Mit Online Viewer, Punktwolke und Orthofoto.',
    primaryKeyword: '3d modell gebäude',
    secondaryKeywords: ['3d scan gebäude', '3d modell erstellen lassen', 'digitaler zwilling gebäude', 'digitaler zwilling', 'photogrammetrie', 'gaussian splatting', 'punktwolke'],
  },
  'baudokumentation': {
    h1: 'Baudokumentation mit Drohne: jeden Bauabschnitt festhalten',
    title: 'Baudokumentation mit Drohne im Abo | {marke}',
    description: 'Baudokumentation mit Drohne in {gebiet}: Baustellen Abo für {preis:baustellen-abo-monatlich} im Monat. Ein Flug im Monat, gleiche Blickwinkel, Bericht.',
    primaryKeyword: 'baudokumentation drohne',
    secondaryKeywords: ['baustellendokumentation', 'baudokumentation', 'baustellen zeitraffer', 'baustellendokumentation drohne', 'beweissicherung bau'],
  },
  '3d-visualisierung': {
    h1: '3D Visualisierung und Animation aus echten Luftdaten',
    title: '3D Visualisierung und Animation | {marke}',
    description: '3D Visualisierung und Animation in {gebiet}: Ihr Projekt im echten Umfeld, gebaut aus Drohnendaten. Projektpreis, Richtwert ab {preis:visualisierung}.',
    primaryKeyword: '3d visualisierung',
    secondaryKeywords: ['architekturvisualisierung', 'immobilien visualisierung', '3d visualisierung immobilien', '3d animation erstellen lassen', 'virtueller rundgang'],
  },
  'luftaufnahmen': {
    h1: 'Luftaufnahmen mit Drohne für Unternehmen',
    title: 'Luftaufnahmen mit Drohne für Unternehmen | {marke}',
    description: 'Luftaufnahmen mit Drohne in {gebiet}: Fotopaket ab {preis:luftaufnahmen-foto}, Film ab {preis:luftaufnahmen-film}. Für Website, Vertrieb und Immobilien.',
    primaryKeyword: 'luftaufnahmen drohne',
    secondaryKeywords: ['luftaufnahmen', 'drohnenaufnahmen', 'drohnenfotografie', 'drohnenvideo', 'drohnenaufnahmen immobilien', 'drohnenaufnahmen kosten', 'imagefilm'],
  },
  'industrieinspektion': {
    h1: 'Drohneninspektion für Anlagen, Hallen und Dächer',
    title: 'Drohneninspektion für Industrie und Gewerbe | {marke}',
    description: 'Drohneninspektion in {gebiet}: Anlagen, Hallen und Dächer mit Zoom und Wärmebild prüfen. Je Einsatz ab {preis:industrie-einsatz}, mit Befundbericht.',
    primaryKeyword: 'drohneninspektion',
    secondaryKeywords: ['inspektion drohne', 'brückeninspektion drohne'],
  },
  'wild-und-landwirtschaft': {
    h1: 'Kitzrettung mit Drohne und Wildschaden Doku',
    title: 'Kitzrettung mit Drohne und Wildschaden Doku | {marke}',
    description: 'Kitzrettung mit Drohne in {gebiet}: ehrenamtlich und nach Verfügbarkeit. Wildschaden Doku bis 5 Hektar für {preis:wildschaden-doku}.',
    primaryKeyword: 'kitzrettung drohne',
    secondaryKeywords: ['rehkitzrettung', 'kitzrettung', 'rehkitzrettung drohne', 'wildschaden', 'wildschaden mais', 'wildschaden melden', 'wärmebilddrohne jagd'],
  },
};

const industrySeeds: Record<Exclude<IndustryId, 'solar'>, Seed> = {
  'dachdecker': {
    h1: 'Drohne für Dachdecker und Zimmerer: Aufmaß und Inspektion',
    title: 'Drohne für Dachdecker und Zimmerer | {marke}',
    description: 'Drohne für Dachdecker und Zimmerer in {gebiet}: Dachaufmaß, Inspektion und Wärmebild ohne Gerüst. Mit Festpreis und Bericht.',
    primaryKeyword: 'drohne für dachdecker',
    secondaryKeywords: ['dachaufmaß', 'dachinspektion drohne', 'aufmaß drohne'],
  },
  'bauunternehmen': {
    h1: 'Drohne auf der Baustelle: Dokumentation und Aufmaß für Bauunternehmen',
    title: 'Drohne für Bauunternehmen und Bauträger | {marke}',
    description: 'Drohne auf der Baustelle in {gebiet}: Baudokumentation im Abo, Aufmaß, Volumen und 3D Modell für Bauunternehmen und Bauträger.',
    primaryKeyword: 'drohne baustelle',
    secondaryKeywords: ['baustellendokumentation drohne', 'baudokumentation', 'drohnenvermessung'],
  },
  'architekten': {
    h1: 'Drohnenvermessung für Architekten und Planer',
    title: 'Drohne für Architekten und Planer | {marke}',
    description: 'Drohnenvermessung für Architekten und Planer in {gebiet}: Bestand als 3D Modell, Orthofoto und Punktwolke. Grundlage für den Entwurf.',
    primaryKeyword: 'drohnenvermessung architekten',
    secondaryKeywords: ['3d modell gebäude', 'architekturvisualisierung', 'digitales aufmaß'],
  },
  'hausverwaltung': {
    h1: 'Dachinspektion für Hausverwaltung und Immobilienwirtschaft',
    title: 'Drohne für Hausverwaltung und Immobilien | {marke}',
    description: 'Dachinspektion für Hausverwaltungen in {gebiet}: Zustand von Dach und Fassade ohne Gerüst, Wärmebild und Bericht für Eigentümer.',
    primaryKeyword: 'dachinspektion hausverwaltung',
    secondaryKeywords: ['dachwartung', 'dachcheck', 'thermografie haus'],
  },
  'industrie': {
    h1: 'Drohne für Industrie und Gewerbe: Inspektion ohne Stillstand',
    title: 'Drohne für Industrie und Gewerbe | {marke}',
    description: 'Drohne für Industrie und Gewerbe in {gebiet}: Hallendächer, Anlagen und PV Flächen im laufenden Betrieb prüfen. Mit Festpreis.',
    primaryKeyword: 'drohne industrie',
    secondaryKeywords: ['drohneninspektion', 'inspektion drohne', 'pv anlage prüfen'],
  },
  'landwirtschaft-jagd': {
    h1: 'Wärmebilddrohne für Jagd und Landwirtschaft',
    title: 'Wärmebilddrohne für Jagd und Landwirtschaft | {marke}',
    description: 'Wärmebilddrohne für Jagd und Landwirtschaft in {gebiet}: Kitzrettung im Ehrenamt, Wildschaden Doku für {preis:wildschaden-doku} bis 5 Hektar.',
    primaryKeyword: 'wärmebilddrohne jagd',
    secondaryKeywords: ['kitzrettung drohne', 'wildschaden', 'wildschaden mais'],
  },
  'kommunen': {
    h1: 'Drohne für die Kommune: Dächer, Flächen und Baustellen im Blick',
    title: 'Drohne für Kommunen | {marke}',
    description: 'Drohne für die Kommune in {gebiet}: Dächer öffentlicher Gebäude prüfen, Flächen vermessen, Baustellen dokumentieren. Mit Festpreis.',
    primaryKeyword: 'drohne kommune',
    secondaryKeywords: ['dachinspektion', 'drohnenvermessung', 'gebäudethermografie'],
  },
  'versicherungen': {
    h1: 'Drohne für die Schadensdokumentation: Versicherungen und Sachverständige',
    title: 'Drohne für Versicherer und Sachverständige | {marke}',
    description: 'Drohne für die Schadensdokumentation in {gebiet}: Sturm, Hagel und Wildschaden mit Bild, Lage und Datum festhalten.',
    primaryKeyword: 'drohne schadensdokumentation',
    secondaryKeywords: ['sturmschaden dach', 'hagelschaden', 'beweissicherung bau', 'wildschaden'],
  },
  'energieberater': {
    h1: 'Thermografie für Energieberater: Wärmebilder aus der Luft',
    title: 'Thermografie für Energieberater | {marke}',
    description: 'Thermografie für Energieberater in {gebiet}: Wärmebilder von Dach und Fassade für Ihre Beratung. Wärme Check Gebäude für {preis:waerme-check}.',
    primaryKeyword: 'thermografie energieberater',
    secondaryKeywords: ['gebäudethermografie', 'thermografie haus', 'bauthermografie'],
  },
};

const regionPrep: Record<RegionId, string> = {
  'saarland': 'im Saarland',
  'rheinland-pfalz': 'in Rheinland-Pfalz',
  'saarbruecken': 'in Saarbrücken',
  'neunkirchen': 'in Neunkirchen',
  'homburg': 'in Homburg',
  'saarlouis': 'in Saarlouis',
  'st-wendel': 'in St. Wendel',
  'kaiserslautern': 'in Kaiserslautern',
  'trier': 'in Trier',
  'mainz': 'in Mainz',
};

const staticSeeds: Record<string, Seed & { extra?: Record<string, unknown> }> = {
  'branchen': {
    label: 'Branchen',
    h1: 'Drohnenservice nach Branchen: Lösungen für Ihren Betrieb',
    title: 'Drohnenservice nach Branchen | {marke}',
    description: 'Drohnenservice für Solar, Dach, Bau, Planung, Verwaltung, Industrie und Kommunen in {gebiet}. Leistungen je Branche im Überblick.',
    primaryKeyword: 'drohnenservice branchen',
    secondaryKeywords: ['drohnen dienstleister', 'drohnen dienstleistungen'],
  },
  'einsatzgebiet': {
    label: 'Einsatzgebiet',
    h1: 'Einsatzgebiet: Drohnenservice in Saarland und Rheinland-Pfalz',
    title: 'Einsatzgebiet Saarland und Rheinland-Pfalz | {marke}',
    description: 'Einsatzgebiet von {marke}: Saarland und Rheinland-Pfalz ab {ort}. Anfahrt bis 50 km inklusive, darüber fester Aufpreis. Alle Orte im Überblick.',
    primaryKeyword: 'drohnenservice saarland rheinland-pfalz',
    secondaryKeywords: ['drohnenservice saarland', 'drohnenservice rheinland-pfalz'],
  },
  'ratgeber': {
    label: 'Ratgeber',
    h1: 'Drohnen Ratgeber: Kosten, Regeln und Verfahren verständlich erklärt',
    title: 'Drohnen Ratgeber: Kosten, Regeln, Verfahren | {marke}',
    description: 'Drohnen Ratgeber von {marke}: Was Thermografie, Dachinspektion und Vermessung kosten, welche Regeln gelten und wie ein Einsatz abläuft.',
    primaryKeyword: 'drohnen ratgeber',
    secondaryKeywords: ['pv thermografie kosten', 'dachinspektion drohne kosten', 'drohnenvermessung kosten'],
  },
  'datenschutz': {
    label: 'Datenschutz',
    h1: 'Datenschutzerklärung',
    title: 'Datenschutzerklärung | {marke}',
    description: 'Datenschutzerklärung von {marke}, einer Marke der {firma} aus {ort}: welche Daten wir verarbeiten und welche Rechte Sie haben.',
    primaryKeyword: 'datenschutz',
    secondaryKeywords: [],
  },
};

const articleSeeds: Record<string, Seed> = {
  'dachinspektion-drohne-kosten': {
    label: 'Dachinspektion Kosten',
    h1: 'Dachinspektion mit Drohne: Kosten und Ablauf',
    title: 'Dachinspektion Drohne Kosten und Ablauf | {marke}',
    description: 'Dachinspektion mit Drohne: Kosten ab {preis:dach-check} für Gebäude bis 500 m² Dachfläche. Was im Preis steckt und wie der Einsatz abläuft.',
    primaryKeyword: 'dachinspektion drohne kosten',
    secondaryKeywords: ['dachinspektion kosten', 'dachinspektion drohne', 'dachcheck'],
  },
  'drohnenvermessung-genauigkeit-kosten': {
    label: 'Genauigkeit der Vermessung',
    h1: 'Drohnenvermessung: Genauigkeit und Kosten',
    title: 'Drohnenvermessung: Genauigkeit und Kosten | {marke}',
    description: 'Drohnenvermessung: Kosten ab {preis:aufmass-3d}, Genauigkeit im Zentimeterbereich mit RTK. Was die Werte bedeuten und wo die Grenzen liegen.',
    primaryKeyword: 'drohnenvermessung kosten',
    secondaryKeywords: ['drohnenvermessung', 'vermessung mit drohne', 'photogrammetrie drohne'],
  },
  'waermebildkamera-leihen-oder-beauftragen': {
    label: 'Wärmebildkamera leihen?',
    h1: 'Wärmebildkamera leihen oder Thermografie beauftragen?',
    title: 'Wärmebildkamera leihen oder beauftragen? | {marke}',
    description: 'Wärmebildkamera leihen oder Thermografie beauftragen? Was beides kostet, was Sie selbst erkennen können und wann sich der Auftrag lohnt.',
    primaryKeyword: 'wärmebildkamera leihen',
    secondaryKeywords: ['wärmebildkamera mieten', 'thermografie haus kosten', 'wärmebildkamera haus'],
  },
  'drohnenflug-regeln-saarland-rheinland-pfalz': {
    label: 'Regeln für Drohnenflüge',
    h1: 'Drohnenflug Regeln im Saarland und in Rheinland-Pfalz',
    title: 'Drohnenflug Regeln für Auftraggeber | {marke}',
    description: 'Drohnenflug Regeln im Saarland und in Rheinland-Pfalz: was bei gewerblichen Flügen gilt und was Auftraggeber vor dem Einsatz wissen sollten.',
    primaryKeyword: 'drohnenflug regeln',
    secondaryKeywords: ['drohne fliegen saarland', 'drohne fliegen rheinland-pfalz'],
  },
  'kitzrettung-drohne-ablauf': {
    label: 'Kitzrettung: Ablauf',
    h1: 'Kitzrettung mit Drohne: Ablauf, Zeitpunkt und Kontakt',
    title: 'Kitzrettung mit Drohne: Ablauf, Zeitpunkt | {marke}',
    description: 'Kitzrettung mit Drohne: So läuft die Suche vor der Mahd ab, wann der richtige Zeitpunkt ist und wie Landwirte und Jäger einen Einsatz anfragen.',
    primaryKeyword: 'kitzrettung drohne ablauf',
    secondaryKeywords: ['rehkitzrettung', 'kitzrettung', 'rehkitzrettung drohne'],
  },
  'pv-anlage-pruefen-wann-wie-oft': {
    label: 'PV Anlage prüfen: wann und wie oft',
    h1: 'PV Anlage prüfen und Wartung planen: wann und wie oft?',
    title: 'PV Anlage Wartung: wann, wie oft | {marke}',
    description: 'PV Anlage Wartung: wann die erste Thermografie fällig ist, wie oft Sichtprüfung und elektrische Prüfung anstehen und was sie am Markt kosten.',
    primaryKeyword: 'pv anlage wartung',
    secondaryKeywords: ['pv anlage prüfen', 'photovoltaik wartung', 'solaranlage wartung'],
  },
  'drohne-wohngebiet-datenschutz': {
    label: 'Drohne im Wohngebiet',
    h1: 'Drohne im Wohngebiet: Datenschutz, Nachbarn und Mieter',
    title: 'Drohne im Wohngebiet, Datenschutz | {marke}',
    description: 'Drohne im Wohngebiet: was über Wohngrundstücken gilt, wann Nachbarn zustimmen müssen und was Auftraggeber zum Datenschutz wissen sollten.',
    primaryKeyword: 'drohne wohngebiet datenschutz',
    secondaryKeywords: ['drohne wohngebiet', 'drohne datenschutz'],
  },
  'gebaeudethermografie-innen-oder-aussen': {
    label: 'Thermografie: innen, außen',
    h1: 'Thermografie am Haus: innen oder außen messen?',
    title: 'Thermografie Haus innen und außen | {marke}',
    description: 'Thermografie am Haus: ob Wärmebilder von innen oder von außen mehr zeigen, welche Bedingungen nötig sind und was die Messung am Markt kostet.',
    primaryKeyword: 'thermografie haus',
    secondaryKeywords: ['wärmebildkamera haus', 'gebäudethermografie', 'thermografie haus kosten'],
  },
};

function seo(seed: Seed) {
  return { title: seed.title, description: seed.description, primaryKeyword: seed.primaryKeyword, secondaryKeywords: seed.secondaryKeywords };
}

const closing = (leistung?: ServiceId) => ({
  type: 'cta',
  title: 'In einer Minute zum Richtpreis',
  text: 'Beschreiben Sie Ihr Objekt. Den Festpreis bekommen Sie vor dem Flug.',
  primary: leistung ? { ...CTA, href: `/anfrage?leistung=${leistung}` } : CTA,
  secondary: CALLBACK,
});

function servicePage(id: ServiceId, seed: Seed) {
  const service = siteConfig.services[id];
  const cta = { ...CTA, href: `/anfrage?leistung=${id}` };
  const packages = service.prices
    .map((priceId) => ({ priceId, price: siteConfig.prices[priceId] as PriceItem }))
    .filter(({ price }) => price.kind !== 'zuschlag')
    .map(({ priceId, price }) => ({
      name: price.label,
      priceId,
      ...(price.scope ? { description: `Umfang: ${price.scope}.` } : {}),
      features: ['Flug, Auswertung und Bericht', 'Zugang zum Online Viewer'],
      cta,
    }));
  const first: PriceItem = siteConfig.prices[service.priceFrom];
  const unit = unitLabel(first.unit);
  const priceSentence =
    first.amount === 0
      ? `${first.label} ist kostenlos.`
      : `${first.label} kostet ${first.from ? 'ab ' : ''}{preis:${service.priceFrom}}${unit ? ` ${unit}` : ''}.`;
  return {
    _placeholder: true,
    _note: NOTE,
    type: 'service',
    seo: seo(seed),
    hero: { eyebrow: 'Leistung', h1: seed.h1, sub: STUB, primaryCta: cta, secondaryCta: SAMPLE, visual: `hero-${id}`, priceFrom: service.priceFrom },
    sections: [
      { type: 'richText', content: [{ type: 'p', text: STUB }] },
      { type: 'pricing', id: 'preise', title: `Was kostet die Leistung ${service.label}?`, packages },
      { type: 'faq', id: 'faq', title: `Häufige Fragen: ${service.label}`, items: [{ question: `Was kostet die Leistung ${service.label}?`, answer: `${priceSentence} Alle Preise stehen auf der Seite [Preise](/preise).` }] },
      closing(id),
    ],
  };
}

function industryPage(id: IndustryId, seed: Seed) {
  const industry = siteConfig.industries[id];
  return {
    _placeholder: true,
    _note: NOTE,
    type: 'industry',
    seo: seo(seed),
    hero: { eyebrow: industry.label, h1: seed.h1, sub: STUB, primaryCta: CTA, secondaryCta: CALLBACK, visual: `hero-branche-${id}` },
    sections: [
      {
        type: 'useCases',
        id: 'leistungen',
        title: `Leistungen für ${industry.label}`,
        items: industry.services.map((serviceId) => ({
          icon: siteConfig.services[serviceId].icon,
          title: siteConfig.services[serviceId].label,
          text: STUB,
          href: `/leistungen/${serviceId}`,
          linkLabel: 'Zur Leistung',
        })),
      },
      closing(),
    ],
  };
}

function regionPage(id: RegionId) {
  const region = siteConfig.regions[id];
  const prep = regionPrep[id];
  const land = region.kind === 'land';
  const description = land
    ? `Drohnenservice ${prep}: Thermografie, Dachinspektion, Vermessung und Luftaufnahmen mit Festpreis. Basis in {ort}, mit Befundbericht.`
    : `Drohnenservice ${prep}: PV Thermografie, Dachinspektion und Vermessung mit Festpreis. Wir starten in {ort}. Befundbericht mit Prioritäten.`;
  return {
    _placeholder: true,
    _note: NOTE,
    type: 'region',
    seo: {
      title: land ? `Drohnenservice ${region.label} | {marke}` : `Drohnenservice ${region.label} mit Festpreis | {marke}`,
      description,
      primaryKeyword: `drohnenservice ${region.label.toLowerCase()}`,
      secondaryKeywords: [`dachinspektion ${region.label.toLowerCase()}`, `pv thermografie ${region.label.toLowerCase()}`, `drohnenvermessung ${region.label.toLowerCase()}`],
    },
    hero: { eyebrow: `Einsatzgebiet ${region.label}`, h1: `Drohnenservice ${prep}`, sub: STUB, primaryCta: CTA, secondaryCta: CALLBACK, visual: `hero-region-${id}` },
    sections: [{ type: 'serviceArea', title: `Unterwegs ${prep}`, intro: STUB }, closing()],
  };
}

function hubPage(slug: string, seed: Seed, source: 'industries' | 'regions' | 'articles') {
  return {
    _placeholder: true,
    _note: NOTE,
    type: 'hub',
    label: seed.label,
    seo: seo(seed),
    hero: { eyebrow: seed.label, h1: seed.h1, sub: STUB, primaryCta: CTA, visual: `hero-${slug}` },
    sections: [
      { type: 'pageList', source, ...(source === 'articles' ? { layout: 'list' } : {}) },
      ...(source === 'regions' ? [{ type: 'serviceArea', title: 'Anfahrt ab Ottweiler', intro: STUB, visual: 'einsatzgebiet-karte' }] : []),
      closing(),
    ],
  };
}

function articlePage(id: string, seed: Seed) {
  return {
    _placeholder: true,
    _note: NOTE,
    type: 'article',
    label: seed.label,
    seo: seo(seed),
    hero: { eyebrow: 'Ratgeber', h1: seed.h1, sub: STUB, primaryCta: CTA, visual: `hero-ratgeber-${id}` },
    meta: { publishedAt: '2026-12-03' },
    sections: [
      { type: 'articleBody', summary: { text: STUB }, sections: [{ title: 'Abschnitt folgt', content: [{ type: 'p', text: STUB }] }] },
      closing(),
    ],
  };
}

function legalPage(seed: Seed) {
  return {
    _placeholder: true,
    _note: `${NOTE} Keine Rechtsberatung. Der Text muss vor dem Livegang rechtlich geprüft werden.`,
    type: 'legal',
    label: seed.label,
    seo: seo(seed),
    hero: { h1: seed.h1 },
    sections: [
      {
        type: 'legalText',
        sections: [{ title: 'Text folgt', content: [{ type: 'callout', variant: 'warning', title: 'Vor dem Livegang ergänzen', text: STUB }] }],
      },
    ],
  };
}

function build(slug: string): unknown {
  const ref = registryRef(slug);
  if (ref?.kind === 'service' && ref.id !== 'pv-thermografie') return servicePage(ref.id, serviceSeeds[ref.id]);
  if (ref?.kind === 'industry' && ref.id !== 'solar') return industryPage(ref.id, industrySeeds[ref.id]);
  if (ref?.kind === 'region') return regionPage(ref.id);
  if (slug === 'branchen') return hubPage(slug, staticSeeds.branchen!, 'industries');
  if (slug === 'einsatzgebiet') return hubPage(slug, staticSeeds.einsatzgebiet!, 'regions');
  if (slug === 'ratgeber') return hubPage(slug, staticSeeds.ratgeber!, 'articles');
  if (slug === 'datenschutz') return legalPage(staticSeeds.datenschutz!);
  if (slug.startsWith('ratgeber/')) {
    const id = slug.slice('ratgeber/'.length);
    const seed = articleSeeds[id];
    if (seed) return articlePage(id, seed);
  }
  return undefined;
}

/** Slug der Beispielseite je Seitentyp. Fehlt eine dieser Seiten, kommt sie aus content/examples/<typ>.json. */
const EXAMPLE_TYPE_BY_SLUG = new Map<string, string>(PAGE_TYPES.map((type) => [PAGE_TYPE_INFO[type].example, type]));

/** Schreibt nur, wenn es die Datei nicht gibt. Liefert false, falls sie in der Zwischenzeit angelegt wurde. */
function writeNew(file: string, content: string): boolean {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  try {
    fs.writeFileSync(file, content, { flag: 'wx' });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false;
    throw error;
  }
}

let created = 0;
const missing: string[] = [];
for (const slug of Object.keys(EXPECTED_PAGES)) {
  const file = path.join(PAGES_DIR, path.relative('content/pages', slugToFile(slug)));
  if (fs.existsSync(file)) continue;
  const exampleType = EXAMPLE_TYPE_BY_SLUG.get(slug);
  const exampleFile = exampleType ? path.join(process.cwd(), 'content/examples', `${exampleType}.json`) : undefined;
  if (exampleFile && fs.existsSync(exampleFile)) {
    if (writeNew(file, fs.readFileSync(exampleFile, 'utf8'))) created += 1;
    continue;
  }
  const page = build(slug) as { seo: { title: string; description: string } } | undefined;
  if (!page) {
    missing.push(slug);
    continue;
  }
  // Passt der volle Name nicht in die Grenzen, steht die Kurzform ({kurzmarke}) im Platzhalter.
  if (plainText(page.seo.title).length > 60) page.seo.title = page.seo.title.replace('{marke}', '{kurzmarke}');
  const before = plainText(page.seo.description).length;
  if (before < 120 || before > 155) page.seo.description = page.seo.description.replace('{marke}', '{kurzmarke}');
  const title = plainText(page.seo.title).length;
  const description = plainText(page.seo.description).length;
  if (title > 60 || description < 120 || description > 155) {
    console.log(`LÄNGE\t${slug}\ttitle=${title}\tdescription=${description}`);
  }
  if (writeNew(file, `${JSON.stringify(page, null, 2)}\n`)) created += 1;
}
console.log(`SEED\tangelegt=${created}\tohne Vorlage=${missing.length}${missing.length ? `\t${missing.join(', ')}` : ''}`);
