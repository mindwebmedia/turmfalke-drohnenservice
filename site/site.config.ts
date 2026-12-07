/**
 * Zentrale Konfiguration der Website.
 *
 * EINE Stelle für Marke, Domain, Kontakt, Navigation, Preise, Preislogik,
 * Einsatzgebiet und die Zuordnung Leistung, Branche, Region.
 * Framework neutral: keine Importe aus next/* oder vite.
 *
 * Offene Punkte, die Joel vor dem Livegang bestätigen muss: siehe FAKTEN_OFFEN.md.
 */

/* ------------------------------------------------------------------ */
/* 1. Marke und Domain (HIER den Namen ändern)                         */
/* ------------------------------------------------------------------ */

/** Voller Name der Marke (Quelle: /home/claude/company/01_naming/decision.json, nameFull). Platzhalter {marke}. */
const BRAND_NAME = 'Turmfalke Drohnenservice';
/** Kurzform für Fließtext nach der ersten Nennung (decision.json, name). Platzhalter {kurzmarke}. */
const BRAND_SHORT = 'Turmfalke';
/** Hauptdomain (decision.json, domainPrimary). Nur Vorschlag, nichts ist registriert. */
const DOMAIN = 'turmfalke-drohnenservice.de';
/**
 * Schalter für den Livegang (EINE Stelle). Solange false: noindex für alles, robots.txt sperrt alles, Kopfzeile X-Robots-Tag.
 * Mit true: Index frei, robots.txt erlaubt alles und nennt die Sitemap, keine X-Robots-Tag Kopfzeile.
 * Zum Prüfen ohne Änderung der Datei: SITE_LAUNCH=1 beim Build (npm run seo:launch baut so in einer Kopie und prüft).
 * Die Variable wirkt nur beim Bauen auf dem Server (Metadaten, robots.txt, Kopfzeilen), nie im Browser.
 */
const LAUNCH_DEFAULT = false;
const LAUNCH_ENV = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.['SITE_LAUNCH'];
const LAUNCH = LAUNCH_DEFAULT || LAUNCH_ENV === '1' || LAUNCH_ENV === 'true';

/* ------------------------------------------------------------------ */
/* 2. Typen                                                            */
/* ------------------------------------------------------------------ */

export type PriceUnit = 'einmalig' | 'monat' | 'einsatztag' | 'kwp' | 'm2' | 'hektar';
export type PriceKind = 'paket' | 'abo' | 'zuschlag';

export interface PriceItem {
  /** Paketname oder Bezeichnung, so wie er auf der Seite steht. */
  label: string;
  /** Nettopreis in Euro. */
  amount: number;
  unit: PriceUnit;
  kind: PriceKind;
  /** true: Anzeige mit „ab“. */
  from?: boolean;
  /** true: Preis ist ein Vorschlag (Stern im Briefing) und steht in FAKTEN_OFFEN.md. */
  proposed?: boolean;
  /** Geltungsbereich, zum Beispiel „bis 100 kWp“. */
  scope?: string;
}

export interface CalcQuantity {
  /** Schlüssel des Eingabewerts, auch Name des Parameters in der Anfragestrecke. */
  id: 'kwp' | 'm2' | 'hektar';
  label: string;
  unit: string;
  /** Menge, die im Grundpaket enthalten ist. */
  included: number;
  /** Preis je weiterer Einheit über der enthaltenen Menge. */
  extra: PriceId;
  min: number;
  max: number;
  step: number;
  default: number;
  /** Ab dieser Menge gilt ein Tagessatz statt der Staffel. */
  dayRate?: { from: number; price: PriceId };
  /**
   * Kleines Einstiegspaket: Bis einschließlich dieser Menge gilt price statt des Grundpakets (Staffel nach Menge).
   * Beispiel PV: bis 30 kWp PV Check Privat, darüber PV Check Gewerbe bis 100 kWp, dann Zuschlag je kWp, ab 1 MWp Tagessatz.
   */
  entry?: {
    upTo: number;
    price: PriceId;
    /**
     * Sammeltermin: Ab from Objekten im selben Ort am selben Termin gilt price je Objekt.
     * Der Rechner zeigt das als Hinweis und rechnet weiter mit einem Objekt (Entscheidung Joel 06.12.2026).
     */
    group?: { from: number; price: PriceId };
  };
  /**
   * Schnellwahl in Alltagssprache für Rechner und Anfragestrecke (ergänzt vom Interaktiv Agenten).
   * value ist eine typische Größe in der Einheit der Menge. Die Werte sind Annahmen und ändern keinen Preis
   * (siehe FAKTEN_OFFEN.md, Abschnitt Rechner und Anfragestrecke).
   */
  presets?: readonly { id: string; label: string; value: number }[];
}

export interface CalcModel {
  /** Grundpaket. Wird von einer gewählten Variante ersetzt. */
  base: PriceId;
  variants?: readonly { id: string; label: string; price: PriceId }[];
  quantity?: CalcQuantity;
  options?: readonly { id: string; label: string; price: PriceId }[];
  /** Hinweis, der mit dem Richtpreis gezeigt wird. */
  note?: string;
}

/* ------------------------------------------------------------------ */
/* 3. Preise (Briefing Abschnitt 4). Alle Beträge netto in Euro.        */
/* ------------------------------------------------------------------ */

const prices = {
  // Entscheidung von Joel vom 06.12.2026: 399 € brutto für Anlagen bis 30 kWp (Einfamilienhaus), als Nettopreis gespeichert.
  'pv-check-privat': { label: 'PV Check Privat', amount: 335.29, unit: 'einmalig', kind: 'paket', scope: 'bis 30 kWp' },
  // Entscheidung von Joel vom 06.12.2026: Sammeltermin 249 € brutto je Haus ab drei Häusern im selben Ort am selben Termin.
  'pv-check-sammeltermin': { label: 'PV Check Privat im Sammeltermin', amount: 209.24, unit: 'einmalig', kind: 'paket', scope: 'je Haus bis 30 kWp, ab 3 Häusern im selben Ort am selben Termin' },
  'pv-check-gewerbe': { label: 'PV Check Gewerbe', amount: 690, unit: 'einmalig', kind: 'paket', scope: 'über 30 bis 100 kWp' },
  'pv-kwp-zuschlag': { label: 'je kWp über 100 kWp', amount: 1.5, unit: 'kwp', kind: 'zuschlag', proposed: true },
  'pv-check-gross': { label: 'PV Check Groß', amount: 2500, unit: 'einsatztag', kind: 'paket', scope: 'Parks ab 1 MWp' },

  'dach-check': { label: 'Dach und Fassaden Check', amount: 590, unit: 'einmalig', kind: 'paket', scope: 'Gebäude bis 500 m² Dachfläche' },
  'dach-m2-zuschlag': { label: 'je m² über 500 m² Dachfläche', amount: 0.4, unit: 'm2', kind: 'zuschlag', proposed: true },
  'dach-waermebild': { label: 'Wärmebild dazu', amount: 150, unit: 'einmalig', kind: 'zuschlag', proposed: true },

  'waerme-check': { label: 'Wärme Check Gebäude', amount: 590, unit: 'einmalig', kind: 'paket', scope: 'nur in der Heizperiode, früh morgens' },

  // Die Volumenberechnung ist im Paket enthalten (Briefing Abschnitt 4). Es gibt keinen Zuschlag dafür.
  'aufmass-3d': { label: 'Aufmaß und 3D Modell', amount: 790, unit: 'einmalig', kind: 'paket', scope: 'ein Gebäude oder bis 1 Hektar, Volumenberechnung inklusive' },
  'aufmass-hektar-zuschlag': { label: 'je weiterer Hektar', amount: 120, unit: 'hektar', kind: 'zuschlag', proposed: true },

  'baustellen-abo-monatlich': { label: 'Baustellen Abo', amount: 490, unit: 'monat', kind: 'abo', scope: 'ein Flug im Monat' },
  'baustellen-abo-14-taegig': { label: 'Baustellen Abo 14 tägig', amount: 890, unit: 'monat', kind: 'abo', scope: 'ein Flug alle 14 Tage', proposed: true },
  'baustellen-abo-woechentlich': { label: 'Baustellen Abo wöchentlich', amount: 1490, unit: 'monat', kind: 'abo', scope: 'ein Flug je Woche', proposed: true },

  'visualisierung': { label: '3D Visualisierung und Animation', amount: 1900, unit: 'einmalig', kind: 'paket', from: true, proposed: true, scope: 'Projektpreis, Richtwert' },

  'luftaufnahmen-foto': { label: 'Fotopaket', amount: 390, unit: 'einmalig', kind: 'paket', from: true, proposed: true },
  'luftaufnahmen-film': { label: 'Film', amount: 890, unit: 'einmalig', kind: 'paket', from: true, proposed: true },

  'industrie-einsatz': { label: 'Industrieinspektion je Einsatz', amount: 890, unit: 'einmalig', kind: 'paket', from: true, proposed: true },
  'industrie-einsatztag': { label: 'Industrieinspektion Einsatztag', amount: 1900, unit: 'einsatztag', kind: 'paket', proposed: true },

  'wildschaden-doku': { label: 'Wildschaden Doku', amount: 390, unit: 'einmalig', kind: 'paket', scope: 'bis 5 Hektar' },
  'kitzrettung': { label: 'Kitzrettung', amount: 0, unit: 'einmalig', kind: 'paket', scope: 'Ehrenamt, nach Verfügbarkeit' },

  'partner-abo-basis': { label: 'Partner Abo Basis', amount: 890, unit: 'monat', kind: 'abo' },
  // Entscheidung von Joel vom 06.12.2026: Partnerpreis für Solarteure. Nur auf /partner und /branchen/solar, nicht im Rechner.
  'pv-inbetriebnahme-partner': { label: 'Inbetriebnahme Check für Solarteure', amount: 290, unit: 'einmalig', kind: 'paket', scope: 'je Anlage, beauftragt über den Solarteur, mehrere Anlagen an einem Tag' },
  'partner-abo-plus': { label: 'Partner Abo Plus', amount: 1690, unit: 'monat', kind: 'abo' },

  'anfahrt-zone-2': { label: 'Anfahrt 50 bis 100 km', amount: 60, unit: 'einmalig', kind: 'zuschlag', proposed: true },
  'anfahrt-zone-3': { label: 'Anfahrt 100 bis 150 km', amount: 120, unit: 'einmalig', kind: 'zuschlag', proposed: true },
} as const satisfies Record<string, PriceItem>;

export type PriceId = keyof typeof prices;

/** Ratgeber Artikel unter /ratgeber/<id>. */
const articles = [
  'pv-thermografie-kosten',
  'dachinspektion-drohne-kosten',
  'drohnenvermessung-genauigkeit-kosten',
  'waermebildkamera-leihen-oder-beauftragen',
  'drohnenflug-regeln-saarland-rheinland-pfalz',
  'kitzrettung-drohne-ablauf',
  'pv-anlage-pruefen-wann-wie-oft',
  'drohne-wohngebiet-datenschutz',
  'gebaeudethermografie-innen-oder-aussen',
] as const;

export type ArticleId = (typeof articles)[number];

/* ------------------------------------------------------------------ */
/* 4. Leistungen mit Preislogik                                        */
/* ------------------------------------------------------------------ */

interface ServiceDef {
  /** Kurzname für Navigation, Karten und Brotkrumen. */
  label: string;
  /** Ergebnis für den Kunden in einer kurzen Zeile, steht auf den Karten unter dem Namen. Bis 44 Zeichen. */
  benefit: string;
  /** Icon Name aus src/content/icons.ts. */
  icon: string;
  /** „ab“ Preis der Leistung. */
  priceFrom: PriceId;
  /** Preise, die in der Preistabelle unter dieser Leistung stehen. */
  prices: readonly PriceId[];
  calc: CalcModel;
  /** Ratgeber zur Leistung (interne Verlinkung Leistung, Branche, Region zu Ratgeber). Reihenfolge = Priorität. */
  articles?: readonly ArticleId[];
}

const services = {
  'pv-thermografie': {
    label: 'PV Thermografie',
    benefit: 'Auffällige Solarmodule finden',
    articles: ['pv-thermografie-kosten', 'pv-anlage-pruefen-wann-wie-oft', 'drohne-wohngebiet-datenschutz', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'solar',
    priceFrom: 'pv-check-privat',
    prices: ['pv-check-privat', 'pv-check-sammeltermin', 'pv-check-gewerbe', 'pv-kwp-zuschlag', 'pv-check-gross'],
    calc: {
      base: 'pv-check-gewerbe',
      quantity: {
        id: 'kwp', label: 'Leistung der Anlage', unit: 'kWp', included: 100, extra: 'pv-kwp-zuschlag',
        min: 10, max: 20000, step: 10, default: 100, dayRate: { from: 1000, price: 'pv-check-gross' },
        entry: { upTo: 30, price: 'pv-check-privat', group: { from: 3, price: 'pv-check-sammeltermin' } },
        presets: [
          { id: 'einfamilienhaus', label: 'Einfamilienhaus', value: 10 },
          { id: 'gewerbedach', label: 'Gewerbedach', value: 100 },
          { id: 'halle', label: 'Große Halle', value: 500 },
          { id: 'solarpark', label: 'Solarpark', value: 1000 },
        ],
      },
      note: 'Bis 30 kWp gilt der PV Check Privat. Ab 1 MWp rechnen wir je Einsatztag. Die Zahl der Tage klären wir vor dem Flug.',
    },
  },
  'dachinspektion': {
    label: 'Dachinspektion',
    benefit: 'Schäden am Dach sehen, ohne Gerüst',
    articles: ['dachinspektion-drohne-kosten', 'drohne-wohngebiet-datenschutz', 'waermebildkamera-leihen-oder-beauftragen', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'roof',
    priceFrom: 'dach-check',
    prices: ['dach-check', 'dach-m2-zuschlag', 'dach-waermebild'],
    calc: {
      base: 'dach-check',
      quantity: {
        id: 'm2', label: 'Dachfläche', unit: 'm²', included: 500, extra: 'dach-m2-zuschlag', min: 50, max: 50000, step: 50, default: 300,
        presets: [
          { id: 'einfamilienhaus', label: 'Einfamilienhaus', value: 150 },
          { id: 'mehrfamilienhaus', label: 'Mehrfamilienhaus', value: 400 },
          { id: 'halle', label: 'Halle', value: 1500 },
          { id: 'grosse-halle', label: 'Große Halle', value: 5000 },
        ],
      },
      options: [{ id: 'waermebild', label: 'Wärmebild dazu', price: 'dach-waermebild' }],
    },
  },
  'gebaeudethermografie': {
    label: 'Gebäudethermografie',
    benefit: 'Wärmeverluste am Gebäude sichtbar machen',
    articles: ['gebaeudethermografie-innen-oder-aussen', 'waermebildkamera-leihen-oder-beauftragen', 'dachinspektion-drohne-kosten'],
    icon: 'thermal',
    priceFrom: 'waerme-check',
    prices: ['waerme-check'],
    calc: { base: 'waerme-check', note: 'Nur in der Heizperiode sinnvoll. Geflogen wird früh morgens.' },
  },
  'drohnenvermessung': {
    label: 'Drohnenvermessung',
    benefit: 'Dach, Grundstück und Baustelle aufmessen',
    articles: ['drohnenvermessung-genauigkeit-kosten', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'ruler',
    priceFrom: 'aufmass-3d',
    prices: ['aufmass-3d', 'aufmass-hektar-zuschlag'],
    calc: {
      base: 'aufmass-3d',
      quantity: {
        id: 'hektar', label: 'Fläche', unit: 'Hektar', included: 1, extra: 'aufmass-hektar-zuschlag', min: 1, max: 200, step: 1, default: 1,
        presets: [
          { id: 'gebaeude', label: 'Gebäude oder Grundstück', value: 1 },
          { id: 'baugebiet', label: 'Baugebiet', value: 5 },
          { id: 'grube', label: 'Kiesgrube oder Deponie', value: 10 },
          { id: 'gelaende', label: 'Großes Gelände', value: 25 },
        ],
      },
      note: 'Volumenberechnung inklusive. Keine amtliche Vermessung. Katastervermessung bleibt Vermessungsämtern und öffentlich bestellten Vermessungsingenieuren vorbehalten.',
    },
  },
  '3d-modell': {
    label: '3D Modell',
    benefit: 'Ihr Gebäude als 3D Modell im Browser',
    articles: ['drohnenvermessung-genauigkeit-kosten', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'cube',
    priceFrom: 'aufmass-3d',
    prices: ['aufmass-3d', 'aufmass-hektar-zuschlag'],
    calc: {
      base: 'aufmass-3d',
      quantity: {
        id: 'hektar', label: 'Fläche', unit: 'Hektar', included: 1, extra: 'aufmass-hektar-zuschlag', min: 1, max: 200, step: 1, default: 1,
        presets: [
          { id: 'gebaeude', label: 'Ein Gebäude', value: 1 },
          { id: 'gebaeudegruppe', label: 'Mehrere Gebäude', value: 2 },
          { id: 'werksgelaende', label: 'Werksgelände', value: 5 },
          { id: 'quartier', label: 'Quartier', value: 15 },
        ],
      },
      note: 'Online Viewer inklusive.',
    },
  },
  'baudokumentation': {
    label: 'Baudokumentation',
    benefit: 'Baufortschritt jeden Monat belegen',
    articles: ['drohnenvermessung-genauigkeit-kosten', 'drohne-wohngebiet-datenschutz', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'construction',
    priceFrom: 'baustellen-abo-monatlich',
    prices: ['baustellen-abo-monatlich', 'baustellen-abo-14-taegig', 'baustellen-abo-woechentlich'],
    calc: {
      base: 'baustellen-abo-monatlich',
      variants: [
        { id: 'monatlich', label: 'Ein Flug im Monat', price: 'baustellen-abo-monatlich' },
        { id: '14-taegig', label: 'Ein Flug alle 14 Tage', price: 'baustellen-abo-14-taegig' },
        { id: 'woechentlich', label: 'Ein Flug je Woche', price: 'baustellen-abo-woechentlich' },
      ],
    },
  },
  '3d-visualisierung': {
    label: '3D Visualisierung',
    benefit: 'Ihr Bauvorhaben zeigen, bevor gebaut wird',
    articles: ['drohnenvermessung-genauigkeit-kosten'],
    icon: 'layers',
    priceFrom: 'visualisierung',
    prices: ['visualisierung'],
    calc: { base: 'visualisierung', note: 'Projektpreis. Den Festpreis nennen wir nach einem kurzen Gespräch zum Umfang.' },
  },
  'luftaufnahmen': {
    label: 'Luftaufnahmen',
    benefit: 'Fotos und Film von Ihrem Standort',
    articles: ['drohne-wohngebiet-datenschutz', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'camera',
    priceFrom: 'luftaufnahmen-foto',
    prices: ['luftaufnahmen-foto', 'luftaufnahmen-film'],
    calc: {
      base: 'luftaufnahmen-foto',
      variants: [
        { id: 'foto', label: 'Fotopaket', price: 'luftaufnahmen-foto' },
        { id: 'film', label: 'Film', price: 'luftaufnahmen-film' },
      ],
    },
  },
  'industrieinspektion': {
    label: 'Industrieinspektion',
    benefit: 'Halle und Anlage prüfen, ohne Hubsteiger',
    articles: ['drohnenflug-regeln-saarland-rheinland-pfalz', 'pv-thermografie-kosten'],
    icon: 'factory',
    priceFrom: 'industrie-einsatz',
    prices: ['industrie-einsatz', 'industrie-einsatztag'],
    calc: {
      base: 'industrie-einsatz',
      variants: [
        { id: 'einsatz', label: 'Einzelner Einsatz', price: 'industrie-einsatz' },
        { id: 'einsatztag', label: 'Ganzer Einsatztag', price: 'industrie-einsatztag' },
      ],
    },
  },
  'wild-und-landwirtschaft': {
    label: 'Wild und Landwirtschaft',
    benefit: 'Wildschaden belegen, Rehkitze finden',
    articles: ['kitzrettung-drohne-ablauf', 'drohnenflug-regeln-saarland-rheinland-pfalz'],
    icon: 'leaf',
    priceFrom: 'wildschaden-doku',
    prices: ['wildschaden-doku', 'kitzrettung'],
    calc: {
      base: 'wildschaden-doku',
      variants: [
        { id: 'wildschaden', label: 'Wildschaden Doku', price: 'wildschaden-doku' },
        { id: 'kitzrettung', label: 'Kitzrettung', price: 'kitzrettung' },
      ],
      note: 'Kitzrettung ist ein Ehrenamt und nur nach Verfügbarkeit möglich.',
    },
  },
} as const satisfies Record<string, ServiceDef>;

export type ServiceId = keyof typeof services;

/* ------------------------------------------------------------------ */
/* 5. Branchen und Regionen, mit Zuordnung für automatische Querverweise */
/* ------------------------------------------------------------------ */

interface IndustryDef {
  label: string;
  icon: string;
  /** Leistungen, die auf der Branchenseite verlinkt werden (Reihenfolge = Priorität). */
  services: readonly ServiceId[];
}

const industries = {
  'solar': { label: 'Solar und PV', icon: 'solar', services: ['pv-thermografie', 'dachinspektion', 'drohnenvermessung', 'luftaufnahmen'] },
  'dachdecker': { label: 'Dachdecker und Zimmerer', icon: 'roof', services: ['dachinspektion', 'drohnenvermessung', 'gebaeudethermografie', '3d-modell'] },
  'bauunternehmen': { label: 'Bauunternehmen und Bauträger', icon: 'construction', services: ['baudokumentation', 'drohnenvermessung', '3d-modell', '3d-visualisierung', 'luftaufnahmen'] },
  'architekten': { label: 'Architekten und Planer', icon: 'compass', services: ['drohnenvermessung', '3d-modell', '3d-visualisierung', 'gebaeudethermografie'] },
  'hausverwaltung': { label: 'Hausverwaltung und Immobilien', icon: 'building', services: ['dachinspektion', 'gebaeudethermografie', 'pv-thermografie', 'luftaufnahmen'] },
  'industrie': { label: 'Industrie und Gewerbe', icon: 'factory', services: ['industrieinspektion', 'pv-thermografie', 'dachinspektion', 'drohnenvermessung'] },
  'landwirtschaft-jagd': { label: 'Landwirtschaft und Jagd', icon: 'leaf', services: ['wild-und-landwirtschaft', 'drohnenvermessung', 'luftaufnahmen'] },
  'kommunen': { label: 'Kommunen', icon: 'landmark', services: ['dachinspektion', 'drohnenvermessung', 'gebaeudethermografie', 'baudokumentation', 'pv-thermografie'] },
  'versicherungen': { label: 'Versicherungen und Sachverständige', icon: 'shield', services: ['dachinspektion', 'industrieinspektion', 'drohnenvermessung', 'wild-und-landwirtschaft'] },
  'energieberater': { label: 'Energieberater', icon: 'gauge', services: ['gebaeudethermografie', 'pv-thermografie', 'dachinspektion', '3d-modell'] },
} as const satisfies Record<string, IndustryDef>;

export type IndustryId = keyof typeof industries;

interface RegionDef {
  label: string;
  kind: 'land' | 'stadt';
  state: 'Saarland' | 'Rheinland-Pfalz';
}

/** Regionsseiten liegen flach auf oberster Ebene: /drohnenservice-<id>. */
const regions = {
  'saarland': { label: 'Saarland', kind: 'land', state: 'Saarland' },
  'rheinland-pfalz': { label: 'Rheinland-Pfalz', kind: 'land', state: 'Rheinland-Pfalz' },
  'saarbruecken': { label: 'Saarbrücken', kind: 'stadt', state: 'Saarland' },
  'neunkirchen': { label: 'Neunkirchen', kind: 'stadt', state: 'Saarland' },
  'homburg': { label: 'Homburg', kind: 'stadt', state: 'Saarland' },
  'saarlouis': { label: 'Saarlouis', kind: 'stadt', state: 'Saarland' },
  'st-wendel': { label: 'St. Wendel', kind: 'stadt', state: 'Saarland' },
  'kaiserslautern': { label: 'Kaiserslautern', kind: 'stadt', state: 'Rheinland-Pfalz' },
  'trier': { label: 'Trier', kind: 'stadt', state: 'Rheinland-Pfalz' },
  'mainz': { label: 'Mainz', kind: 'stadt', state: 'Rheinland-Pfalz' },
} as const satisfies Record<string, RegionDef>;

export type RegionId = keyof typeof regions;


/* ------------------------------------------------------------------ */
/* 6. Konfiguration                                                    */
/* ------------------------------------------------------------------ */

export const siteConfig = {
  launch: LAUNCH,

  brand: {
    name: BRAND_NAME,
    shortName: BRAND_SHORT,
    /** true, solange BRAND_NAME ein Arbeitstitel ist. Markenrecherche und Zustimmung von Joel: siehe FAKTEN_OFFEN.md. */
    workingTitle: false,
    claim: 'Schäden finden, Flächen vermessen, Baustellen dokumentieren.',
    /** Rechtsträger. Die Sparte startet als Marke der MindWebMedia GbR. */
    legalName: 'MindWebMedia GbR',
    legalNote: 'Eine Marke der MindWebMedia GbR',
    owners: ['Joel Westenburger', 'Luca Weigerding'],
  },

  domain: DOMAIN,
  url: `https://www.${DOMAIN}`,
  locale: 'de-DE',
  language: 'de',

  contact: {
    /** Anzeige. In FAKTEN_OFFEN.md geführt. */
    phone: '0151 44915708',
    /** Für tel: Links. */
    phoneE164: '+4915144915708',
    email: `kontakt@${DOMAIN}`,
  },

  /** Anschrift: muss vor dem Livegang aus dem Impressum von mindwebmedia.de bestätigt werden. */
  address: {
    street: null as string | null,
    postalCode: null as string | null,
    city: 'Ottweiler',
    district: 'Landkreis Neunkirchen',
    state: 'Saarland',
    country: 'DE',
  },

  /** Einsatzgebiet (Briefing Abschnitt 7). */
  area: {
    base: 'Ottweiler',
    states: ['Saarland', 'Rheinland-Pfalz'],
    summary: 'Saarland und Rheinland-Pfalz',
    /** Sinnvolle Obergrenze der Anfahrt. */
    maxDriveHours: 2,
    /** Anfahrt ab Ottweiler (Vorschlag, siehe FAKTEN_OFFEN.md). */
    travel: [
      { id: 'zone-1', label: 'bis 50 km ab Ottweiler', fromKm: 0, toKm: 50, price: null },
      { id: 'zone-2', label: '50 bis 100 km', fromKm: 50, toKm: 100, price: 'anfahrt-zone-2' },
      { id: 'zone-3', label: '100 bis 150 km', fromKm: 100, toKm: 150, price: 'anfahrt-zone-3' },
    ] as readonly { id: string; label: string; fromKm: number; toKm: number; price: PriceId | null }[],
  },

  /**
   * Stand und Verantwortung der Inhalte (E-E-A-T, Google: Wer, Wie, Warum). Sichtbar auf Leistungsseiten und Ratgebern
   * und in den strukturierten Daten. Platzhalter bis zur Bestätigung durch Joel (FAKTEN_OFFEN.md).
   */
  editorial: {
    /** Stand der Leistungsseiten (Texte und Preise), solange eine Seite kein eigenes meta.updatedAt hat. JJJJ-MM-TT. */
    stand: '2026-12-06',
    /**
     * Autor der Ratgeber und verantwortliche Person, zum Beispiel { name: 'Joel Westenburger', jobTitle: 'Fernpilot' }.
     * null: Es steht die Marke als Herausgeber. Eine Person erst nach Zustimmung von Joel eintragen (Leitfaden 10.1 Nr. 12).
     */
    author: null as null | { name: string; jobTitle?: string },
    /** Seite über die Menschen hinter der Marke. Ziel des Links „Von …“ und url des Autors in den Daten. */
    aboutPath: '/ueber-uns',
  },

  /** Profile der Marke (Unternehmensprofil bei Google, LinkedIn, Instagram). Leer, bis es sie gibt. Gehen als sameAs in die Daten. */
  profiles: [] as readonly string[],

  /** Umsatzsteuer für die Bruttoanzeige (Privatkunden). */
  vatRate: 0.19,
  currency: 'EUR',

  /** Hauptaktion der ganzen Website. Immer gleich benannt (Briefing Abschnitt 10). */
  primaryCta: { label: 'Preis berechnen', href: '/anfrage', intent: 'calculator' },
  /** Zweite, leichtere Aktionen. */
  secondaryCtas: {
    sample: { label: 'Beispielbericht ansehen', href: '/projekte#beispielbericht', intent: 'sample' },
    callback: { label: 'Rückruf anfordern', href: '/kontakt#rueckruf', intent: 'callback' },
  },

  /**
   * Ziel für Formulare (Anfragestrecke, Rückruf, Nachricht) in der Next Hülle: eigene Route /api/anfrage
   * (src/app/api/anfrage/route.ts). Sie leitet an LEAD_WEBHOOK_URL und, falls eingerichtet, per Resend als E-Mail weiter.
   * Ohne diese Umgebungsvariablen antwortet sie „unconfigured“, das Formular sagt das ehrlich und nennt Telefon und E-Mail.
   * null = gar nicht senden. Die Vorschau versendet nie etwas.
   */
  forms: { endpoint: '/api/anfrage' as string | null },

  /** Parameter der Anfragestrecke. Next: Query (?leistung=...), Vorschau: App State. */
  funnelParams: ['leistung', 'variante', 'kwp', 'm2', 'hektar', 'optionen', 'kunde', 'ort', 'objekt'],

  prices,
  services,
  industries,
  regions,
  articles,

  /** Leistungen, die auf Regionsseiten und in der Fußzeile vorn stehen. */
  featuredServices: ['pv-thermografie', 'dachinspektion', 'gebaeudethermografie', 'drohnenvermessung', 'baudokumentation'] as readonly ServiceId[],

  /** Kopfzeile. „menu“ erzeugt ein Aufklappmenü aus der jeweiligen Liste. */
  nav: {
    main: [
      { label: 'Leistungen', href: '/leistungen', menu: 'services' },
      { label: 'Branchen', href: '/branchen', menu: 'industries' },
      { label: 'Preise', href: '/preise' },
      { label: 'Projekte', href: '/projekte' },
      { label: 'Ratgeber', href: '/ratgeber' },
      { label: 'Über uns', href: '/ueber-uns' },
    ] as readonly { label: string; href: string; menu?: 'services' | 'industries' }[],
    /** Fußzeile: Spalte Unternehmen und Rechtliches. */
    company: [
      { label: 'Über uns', href: '/ueber-uns' },
      { label: 'Technik', href: '/technik' },
      { label: 'Projekte', href: '/projekte' },
      { label: 'Partnerprogramm', href: '/partner' },
      { label: 'Ratgeber', href: '/ratgeber' },
      { label: 'Kontakt', href: '/kontakt' },
    ] as readonly { label: string; href: string }[],
    legal: [
      { label: 'Impressum', href: '/impressum' },
      { label: 'Datenschutz', href: '/datenschutz' },
    ] as readonly { label: string; href: string }[],
  },
} as const;

export type SiteConfig = typeof siteConfig;

/* ------------------------------------------------------------------ */
/* 7. Abgeleitete Listen und Pfade                                     */
/* ------------------------------------------------------------------ */

export const SERVICE_IDS = Object.keys(services) as [ServiceId, ...ServiceId[]];
export const INDUSTRY_IDS = Object.keys(industries) as [IndustryId, ...IndustryId[]];
export const REGION_IDS = Object.keys(regions) as [RegionId, ...RegionId[]];
export const PRICE_IDS = Object.keys(prices) as [PriceId, ...PriceId[]];
export const ARTICLE_IDS = articles;

export const servicePath = (id: ServiceId): string => `/leistungen/${id}`;
export const industryPath = (id: IndustryId): string => `/branchen/${id}`;
export const regionPath = (id: RegionId): string => `/drohnenservice-${id}`;
export const articlePath = (id: ArticleId): string => `/ratgeber/${id}`;

/**
 * Alle Slugs aus Briefing Abschnitt 9 mit ihrem Seitentyp.
 * Slug = Dateipfad unter content/pages ohne .json („“ = index.json = Startseite).
 */
export const EXPECTED_PAGES: Readonly<Record<string, string>> = {
  '': 'home',
  'leistungen': 'hub',
  ...Object.fromEntries(SERVICE_IDS.map((id) => [`leistungen/${id}`, 'service'])),
  'branchen': 'hub',
  ...Object.fromEntries(INDUSTRY_IDS.map((id) => [`branchen/${id}`, 'industry'])),
  'einsatzgebiet': 'hub',
  ...Object.fromEntries(REGION_IDS.map((id) => [`drohnenservice-${id}`, 'region'])),
  'preise': 'pricing',
  'anfrage': 'funnel',
  'anfrage/danke': 'thanks',
  'projekte': 'projects',
  'technik': 'tech',
  'ratgeber': 'hub',
  ...Object.fromEntries(ARTICLE_IDS.map((id) => [`ratgeber/${id}`, 'article'])),
  'ueber-uns': 'about',
  'partner': 'partner',
  'kontakt': 'contact',
  'impressum': 'legal',
  'datenschutz': 'legal',
  '404': 'notFound',
};
