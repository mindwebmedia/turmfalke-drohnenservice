/**
 * Block Schema der Inhalte (zod 4). Quelle der Wahrheit für
 *   content/pages/**\/*.json            eine Datei je Seite, Dateipfad = Slug
 *   /home/claude/company/03_content/SCHEMA.md   wird mit `npm run docs` aus diesem Schema erzeugt
 *   scripts/validate.ts                 `npm run validate`
 *
 * Regeln:
 *   Texte sind reiner Text, kein HTML. Erlaubt sind **fett**, [Text](/slug) und Platzhalter wie {marke}.
 *   Jeder Block lässt sich später 1:1 auf einen Payload Block abbilden (type = Block Slug).
 *   Keine Standardwerte (.default) und keine Umformungen (.transform): geprüfte Daten = Rohdaten.
 *   Die Vorschau lädt die JSON Dateien deshalb ohne zod.
 *
 * Metadaten je Feld: description (Bedeutung), empfehlung (Text für die Doku),
 * recMax (empfohlene Höchstlänge in Zeichen, der Validator warnt darüber).
 */
import { z } from 'zod';
import { PRICE_IDS, SERVICE_IDS } from '@config';
import { ICON_NAMES } from './icon-map';
import { ANCHOR_RE, SEGMENT_RE } from './routes';

/* ------------------------------------------------------------------ */
/* Grundbausteine                                                      */
/* ------------------------------------------------------------------ */

/** Textfeld mit Beschreibung, harter Höchstlänge und optionaler Empfehlung. */
function text(description: string, max: number, empfehlung?: string, recMax?: number) {
  return z
    .string()
    .min(1)
    .max(max)
    .meta({ description, ...(empfehlung ? { empfehlung } : {}), ...(recMax ? { recMax } : {}) });
}

const flag = (description: string) => z.boolean().meta({ description });

const isoDate = (description: string) =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum im Format JJJJ-MM-TT')
    .meta({ description, empfehlung: 'JJJJ-MM-TT' });

export const PAGE_TYPES = [
  'home',
  'hub',
  'service',
  'industry',
  'region',
  'pricing',
  'funnel',
  'thanks',
  'projects',
  'tech',
  'article',
  'about',
  'partner',
  'contact',
  'legal',
  'notFound',
] as const;

export const CTA_INTENTS = ['calculator', 'callback', 'sample', 'phone', 'link'] as const;
export const TONES = ['default', 'muted', 'contrast'] as const;
export const VIEWER_MODES = ['thermal-slider', 'pointcloud'] as const;

const anchorId = z
  .string()
  .regex(ANCHOR_RE, 'Anker: Kleinbuchstaben, Ziffern, Bindestriche, beginnt mit Buchstabe')
  .max(40)
  .meta({ description: 'Anker des Blocks für Sprungmarken wie /preise#rechner. Je Seite eindeutig.', empfehlung: 'kurz, zum Beispiel rechner, faq, ablauf' });

const visual = (description: string) =>
  z
    .string()
    .regex(SEGMENT_RE, 'Bildname: Kleinbuchstaben, Ziffern, Bindestriche')
    .max(60)
    .meta({ description });

const icon = z.enum(ICON_NAMES).meta({ description: 'Icon Name aus der Icon Liste in SCHEMA.md.' });
const serviceId = z.enum(SERVICE_IDS).meta({ description: 'Leistung (Kennung aus der Liste der Leistungen in SCHEMA.md).' });
const priceId = z.enum(PRICE_IDS).meta({ description: 'Preis ID aus der Preisliste in SCHEMA.md. Betrag und Einheit kommen aus site.config.ts.' });

const href = z
  .string()
  .min(1)
  .max(300)
  .meta({
    description:
      'Linkziel. Intern: /slug, /slug#anker, /anfrage?leistung=<Leistung>. Sonst tel:{telefon}, mailto:{email} oder https://... Der Validator prüft, dass interne Ziele existieren.',
  });

const httpsUrl = z
  .string()
  .regex(/^https:\/\/\S+$/, 'vollständige https Adresse')
  .max(400)
  .meta({ description: 'Vollständige https Adresse der Quelle.' });

/** CTA Objekt. intent steuert Messpunkt und Darstellung. */
export const CtaSchema = z
  .strictObject({
    label: text('Beschriftung des Buttons. Bei intent calculator immer genau „Preis berechnen“.', 60, 'bis 28 Zeichen', 28),
    href,
    intent: z.enum(CTA_INTENTS).meta({
      description:
        'calculator = Hauptaktion (Rechner, Anfragestrecke). callback = Rückruf. sample = Beispielbericht. phone = Anruf (href tel:{telefon}). link = sonstiger Link.',
    }),
  })
  .meta({ id: 'Cta', title: 'CTA Objekt' });

const labelValue = z.strictObject({
  label: text('Bezeichnung.', 80, 'bis 40 Zeichen', 40),
  value: text('Wert mit Einheit.', 200, 'bis 60 Zeichen', 60),
});

/* ------------------------------------------------------------------ */
/* Inhaltsknoten für richText, legalText und articleBody               */
/* ------------------------------------------------------------------ */

export const ContentNodeSchema = z
  .discriminatedUnion('type', [
    z.strictObject({
      type: z.literal('p'),
      text: text('Absatz.', 1600, 'bis 500 Zeichen, 2 bis 4 Sätze', 500),
    }),
    z.strictObject({
      type: z.literal('h3'),
      text: text('Zwischenüberschrift H3.', 140, 'bis 70 Zeichen', 70),
    }),
    z.strictObject({
      type: z.literal('ul'),
      items: z.array(text('Listenpunkt.', 500, 'bis 160 Zeichen', 160)).min(1).max(24).meta({ description: 'Aufzählung.' }),
    }),
    z.strictObject({
      type: z.literal('ol'),
      items: z.array(text('Listenpunkt.', 500, 'bis 160 Zeichen', 160)).min(1).max(24).meta({ description: 'Nummerierte Liste.' }),
    }),
    z.strictObject({
      type: z.literal('table'),
      caption: text('Tabellenunterschrift.', 200, 'bis 100 Zeichen', 100).optional(),
      head: z.array(text('Spaltenkopf.', 80, 'bis 30 Zeichen', 30)).min(2).max(6).meta({ description: 'Kopfzeile, 2 bis 6 Spalten.' }),
      rows: z
        .array(z.array(text('Zelle.', 300, 'bis 80 Zeichen', 80)).min(2).max(6))
        .min(1)
        .max(40)
        .meta({ description: 'Zeilen. Jede Zeile hat so viele Zellen wie die Kopfzeile.' }),
    }),
    z.strictObject({
      type: z.literal('callout'),
      variant: z.enum(['info', 'tip', 'warning', 'example']).meta({ description: 'Art des Infokastens: info, tip, warning oder example.' }),
      title: text('Titel des Infokastens.', 100, 'bis 50 Zeichen', 50).optional(),
      text: text('Text des Infokastens.', 900, 'bis 400 Zeichen', 400),
    }),
    z.strictObject({
      type: z.literal('visual'),
      visual: visual('Bild im Textfluss.'),
      caption: text('Bildunterschrift.', 240, 'bis 120 Zeichen', 120).optional(),
    }),
  ])
  .meta({ id: 'ContentNode', title: 'Inhaltsknoten' });

const contentNodes = (max: number) => z.array(ContentNodeSchema).min(1).max(max).meta({ description: 'Liste von Inhaltsknoten (p, h3, ul, ol, table, callout, visual).' });

/* ------------------------------------------------------------------ */
/* Gemeinsame Felder der Blöcke                                        */
/* ------------------------------------------------------------------ */

const common = {
  id: anchorId.optional(),
  eyebrow: text('Kleine Zeile über der Überschrift.', 60, 'bis 32 Zeichen', 32).optional(),
  tone: z.enum(TONES).meta({ description: 'Hintergrund des Blocks: default, muted oder contrast. Ohne Angabe entscheidet das Design. contrast steht nur im Abschlussblock, sonst wird daraus muted.' }).optional(),
  band: z
    .string()
    .regex(SEGMENT_RE, 'Bildname: Kleinbuchstaben, Ziffern, Bindestriche')
    .max(60)
    .meta({ description: 'Bildband: breites Bild über dem Block, als ruhige Pause zwischen zwei Abschnitten. Bildname aus content/visuals.json. Ohne Datei steht das Marken Visual.', empfehlung: 'höchstens zwei je Seite, nie direkt über einem Block mit eigenem Bild' })
    .optional(),
};

const h2 = text('Überschrift H2 des Blocks.', 140, '30 bis 70 Zeichen', 70);
const intro = text('Einleitung unter der Überschrift.', 600, 'bis 240 Zeichen', 240);
const note = (description: string) => text(description, 500, 'bis 200 Zeichen', 200);

const blockCtas = {
  cta: CtaSchema.optional().meta({ description: 'Button am Ende des Blocks. Für die Wiederholung der Hauptaktion nach Nutzen, Ablauf und Preis.' }),
  secondaryCta: CtaSchema.optional().meta({ description: 'Zweite, leichtere Aktion neben dem Button.' }),
};

/* ------------------------------------------------------------------ */
/* Blöcke                                                              */
/* ------------------------------------------------------------------ */

const Trust = z
  .strictObject({
    type: z.literal('trust'),
    ...common,
    title: h2.optional(),
    layout: z.enum(['strip', 'words']).meta({ description: 'strip (Standard): eine Zeile mit kurzen Belegen. words: vollflächiger Abschnitt in Signalgelb, je Beleg ein Riesenwort (Feld word), daneben Beleg und Ergänzung. Nur für die Startseite.' }).optional(),
    items: z
      .array(
        z.strictObject({
          icon: icon.optional(),
          word: text('Schlagwort für layout words: ein Wort in Kleinbuchstaben mit Punkt, zum Beispiel „fest.“. Schmuck, keine neue Behauptung.', 14, 'bis 11 Zeichen', 11).optional(),
          label: text('Kurzer Beleg, zum Beispiel „Festpreis vor dem Flug“.', 80, 'bis 32 Zeichen', 32),
          text: text('Ergänzung in einem Halbsatz.', 200, 'bis 80 Zeichen', 80).optional(),
        }),
      )
      .min(2)
      .max(6)
      .meta({ description: 'Belege ohne erfundene Zahlen, Siegel oder Bewertungen.' }),
  })
  .meta({ title: 'trust', description: 'Vertrauensleiste: 2 bis 6 kurze, ehrliche Belege direkt unter dem ersten Bildschirm.' });

const Problem = z
  .strictObject({
    type: z.literal('problem'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          icon: icon.optional(),
          title: text('Problem in wenigen Worten.', 100, 'bis 50 Zeichen', 50),
          text: text('Was das Problem kostet oder verhindert.', 500, 'bis 200 Zeichen', 200),
        }),
      )
      .min(1)
      .max(6),
    conclusion: text('Überleitung zur Lösung.', 400, 'bis 200 Zeichen', 200).optional(),
    visual: visual('Bild zum Problem.').optional(),
  })
  .meta({ title: 'problem', description: 'Ausgangslage des Kunden: 1 bis 6 Probleme, dann die Überleitung zur Lösung.' });

const Benefits = z
  .strictObject({
    type: z.literal('benefits'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          icon,
          title: text('Nutzen in wenigen Worten.', 100, 'bis 50 Zeichen', 50),
          text: text('Ein bis zwei Sätze mit konkreter Aussage.', 500, 'bis 200 Zeichen', 200),
        }),
      )
      .min(2)
      .max(8),
    ...blockCtas,
  })
  .meta({ title: 'benefits', description: 'Nutzenblock mit Icons. Danach steht die Hauptaktion (etwa 30 % Scrolltiefe).' });

const Deliverables = z
  .strictObject({
    type: z.literal('deliverables'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          icon: icon.optional(),
          title: text('Was der Kunde bekommt, zum Beispiel „Befundbericht als PDF“.', 100, 'bis 50 Zeichen', 50),
          text: text('Inhalt und Nutzen des Ergebnisses.', 500, 'bis 200 Zeichen', 200).optional(),
          format: text('Format oder Datei, zum Beispiel „PDF“, „Online Viewer“, „DXF“.', 40, 'bis 20 Zeichen', 20).optional(),
        }),
      )
      .min(1)
      .max(8),
    visual: visual('Bild des Ergebnisses, zum Beispiel Berichtsseite.').optional(),
    note: note('Hinweis, zum Beispiel zur Kennzeichnung als Beispiel.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'deliverables', description: 'Was der Kunde bekommt: Bericht, Daten, Viewer. Ergebnisse statt Bilderflut.' });

const Process = z
  .strictObject({
    type: z.literal('process'),
    ...common,
    title: h2,
    intro: intro.optional(),
    steps: z
      .array(
        z.strictObject({
          title: text('Schritt in wenigen Worten.', 100, 'bis 40 Zeichen', 40),
          text: text('Was passiert und was der Kunde tun muss.', 500, 'bis 200 Zeichen', 200),
          duration: text('Dauer mit Einheit, zum Beispiel „1 Minute“ oder „3 Werktage“.', 40, 'bis 20 Zeichen', 20).optional(),
        }),
      )
      .min(2)
      .max(7),
    note: note('Hinweis unter dem Ablauf.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'process', description: 'Ablauf in 2 bis 7 Schritten, jeweils mit Dauer.' });

const Pricing = z
  .strictObject({
    type: z.literal('pricing'),
    ...common,
    title: h2,
    intro: intro.optional(),
    packages: z
      .array(
        z.strictObject({
          name: text('Name des Pakets.', 80, 'bis 30 Zeichen', 30),
          priceId: priceId.optional(),
          priceText: text('Freier Preistext, wenn es keine Preis ID gibt, zum Beispiel „Projektpreis“ oder „kostenlos“.', 80, 'bis 30 Zeichen', 30).optional(),
          description: text('Für wen oder wofür das Paket ist.', 300, 'bis 120 Zeichen', 120).optional(),
          features: z.array(text('Enthaltene Leistung.', 200, 'bis 70 Zeichen', 70)).min(1).max(12).meta({ description: 'Enthaltene Leistungen.' }),
          note: text('Hinweis zum Paket, zum Beispiel Geltungsbereich.', 300, 'bis 120 Zeichen', 120).optional(),
          highlight: flag('true hebt das Paket hervor. Höchstens eines je Block.').optional(),
          cta: CtaSchema.optional().meta({ description: 'Button des Pakets.' }),
        }),
      )
      .min(1)
      .max(6)
      .meta({ description: 'Pakete. Je Paket priceId oder priceText (genau eines von beiden).' }),
    note: note('Hinweis unter den Paketen, zum Beispiel zur Anfahrt.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'pricing', description: 'Pakete mit Preis, Einheit, Leistungen und Hinweis. Preise kommen über priceId aus site.config.ts, der Umschalter netto und brutto wirkt automatisch.' });

const Compare = z
  .strictObject({
    type: z.literal('compare'),
    ...common,
    title: h2,
    intro: intro.optional(),
    criterionLabel: text('Kopf der ersten Spalte.', 40, 'bis 20 Zeichen', 20).optional(),
    columns: z.array(text('Name der verglichenen Lösung.', 60, 'bis 24 Zeichen', 24)).min(2).max(4).meta({ description: 'Verglichene Lösungen, zum Beispiel Drohne und Gerüst.' }),
    highlightColumn: z.number().int().min(0).max(3).meta({ description: 'Nummer der hervorgehobenen Spalte, gezählt ab 0.' }).optional(),
    rows: z
      .array(
        z.strictObject({
          label: text('Kriterium.', 80, 'bis 30 Zeichen', 30),
          values: z.array(text('Wert je Lösung.', 200, 'bis 60 Zeichen', 60)).min(2).max(4).meta({ description: 'Ein Wert je Spalte, gleiche Reihenfolge wie columns.' }),
        }),
      )
      .min(1)
      .max(12),
    note: note('Annahmen und Quelle des Vergleichs.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'compare', description: 'Vergleichstabelle, zum Beispiel Drohne gegen Gerüst. Sachlich, mit Annahmen im Hinweis.' });

const UseCases = z
  .strictObject({
    type: z.literal('useCases'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          icon: icon.optional(),
          visual: visual('Bild der Karte.').optional(),
          title: text('Titel der Karte.', 100, 'bis 40 Zeichen', 40),
          text: text('Ein bis zwei Sätze.', 500, 'bis 160 Zeichen', 160),
          href: href.optional(),
          linkLabel: text('Linktext der Karte.', 60, 'bis 28 Zeichen', 28).optional(),
        }),
      )
      .min(1)
      .max(12),
    ...blockCtas,
  })
  .meta({ title: 'useCases', description: 'Karten mit Link: Anwendungsfälle, Leistungen einer Branche, Einstiege.' });

const Tech = z
  .strictObject({
    type: z.literal('tech'),
    ...common,
    title: h2,
    intro: intro.optional(),
    groups: z
      .array(
        z.strictObject({
          title: text('Name der Gruppe, zum Beispiel „Wärmebildkamera“.', 80, 'bis 40 Zeichen', 40).optional(),
          specs: z
            .array(
              z.strictObject({
                label: text('Eigenschaft.', 80, 'bis 40 Zeichen', 40),
                value: text('Wert mit Einheit.', 200, 'bis 60 Zeichen', 60),
                note: text('Was der Wert für den Kunden bedeutet.', 300, 'bis 120 Zeichen', 120).optional(),
              }),
            )
            .min(1)
            .max(16),
        }),
      )
      .min(1)
      .max(8),
    visual: visual('Bild zur Technik. Keine Herstellerlogos, kein Nachbau des Produktdesigns.').optional(),
    note: note('Quelle der Daten, zum Beispiel „Herstellerangaben“.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'tech', description: 'Spezifikationsliste in Gruppen: Wert plus Bedeutung für den Kunden.' });

const Faq = z
  .strictObject({
    type: z.literal('faq'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          question: text('Frage, so wie Kunden sie stellen.', 200, 'bis 90 Zeichen', 90),
          answer: text('Antwort. Erster Satz beantwortet die Frage direkt. Eine Leerzeile (\\n\\n) trennt Absätze.', 1600, '200 bis 500 Zeichen', 500),
        }),
      )
      .min(1)
      .max(16),
    ...blockCtas,
  })
  .meta({ title: 'faq', description: 'Häufige Fragen. Erzeugt in der Next Hülle strukturierte Daten vom Typ FAQPage.' });

const CtaBlock = z
  .strictObject({
    type: z.literal('cta'),
    ...common,
    title: h2,
    text: text('Ein bis zwei Sätze.', 500, 'bis 180 Zeichen', 180).optional(),
    bullets: z.array(text('Kurzer Beleg.', 80, 'bis 40 Zeichen', 40)).max(3).meta({ description: 'Bis zu 3 kurze Belege.' }).optional(),
    primary: CtaSchema.meta({ description: 'Hauptbutton.' }),
    secondary: CtaSchema.optional().meta({ description: 'Zweite, leichtere Aktion.' }),
    showPhone: flag('Telefonnummer als Text und Link zeigen. Standard: true.').optional(),
  })
  .meta({ title: 'cta', description: 'Handlungsaufforderung. Als letzter Block der Seite ist er der Abschlussblock.' });

const RichText = z
  .strictObject({
    type: z.literal('richText'),
    ...common,
    title: h2.optional(),
    content: contentNodes(60),
    ...blockCtas,
  })
  .meta({ title: 'richText', description: 'Freier Textblock: H2, Absätze, Listen, einfache Tabellen, Infokästen.' });

const Links = z
  .strictObject({
    type: z.literal('links'),
    ...common,
    title: h2.optional(),
    intro: intro.optional(),
    source: z
      .enum(['manual', 'related'])
      .meta({ description: 'manual = Liste aus items. related = automatische Querverweise Leistung, Branche, Region aus site.config.ts. Standard: manual.' })
      .optional(),
    items: z
      .array(
        z.strictObject({
          label: text('Linktext mit Suchbegriff der Zielseite.', 100, 'bis 50 Zeichen', 50),
          href,
          text: text('Kurzer Zusatz.', 240, 'bis 100 Zeichen', 100).optional(),
        }),
      )
      .max(24)
      .optional(),
  })
  .meta({ title: 'links', description: 'Interne Verlinkung. Bei source manual sind items Pflicht. Leistungs, Branchen und Regionsseiten bekommen die Querverweise auch ohne diesen Block.' });

const Stats = z
  .strictObject({
    type: z.literal('stats'),
    ...common,
    title: h2.optional(),
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          value: text('Zahl mit Einheit, zum Beispiel „≤ 50 mK“.', 40, 'bis 14 Zeichen', 14),
          label: text('Was die Zahl beschreibt.', 160, 'bis 60 Zeichen', 60),
          source: text('Quelle der Zahl. Pflicht. Keine eigenen Projektzahlen erfinden.', 200, 'bis 80 Zeichen', 80),
          sourceUrl: httpsUrl.optional(),
        }),
      )
      .min(1)
      .max(6),
    note: note('Hinweis zu den Zahlen.').optional(),
  })
  .meta({ title: 'stats', description: 'Kennzahlen, nur mit Quelle. Für Technikdaten und belegte Fakten, nicht für erfundene Erfolgszahlen.' });

const Promise = z
  .strictObject({
    type: z.literal('promise'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          icon: icon.optional(),
          title: text('Versprechen, zum Beispiel „Festpreis vor dem Flug“.', 100, 'bis 50 Zeichen', 50),
          text: text('Was genau zugesagt wird.', 500, 'bis 200 Zeichen', 200),
          condition: text('Bedingung oder Grenze der Zusage.', 300, 'bis 120 Zeichen', 120).optional(),
        }),
      )
      .min(1)
      .max(4),
    note: note('Hinweis zu den Zusagen.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'promise', description: 'Serviceversprechen. Nur Zusagen, die Joel bestätigt hat (siehe FAKTEN_OFFEN.md).' });

const Viewer = z
  .strictObject({
    type: z.literal('viewer'),
    ...common,
    title: h2,
    intro: intro.optional(),
    mode: z.enum(VIEWER_MODES).meta({ description: 'thermal-slider = Schieber zwischen Foto und Wärmebild. pointcloud = drehbare Punktwolke.' }),
    badge: text('Kennzeichnung der Demo. Standard: „Beispiel“.', 40, 'bis 20 Zeichen', 20).optional(),
    caption: text('Bildunterschrift. Sagt ehrlich, was zu sehen ist.', 300, 'bis 160 Zeichen', 160).optional(),
    thermal: z
      .strictObject({
        visible: visual('Foto im sichtbaren Licht.'),
        thermal: visual('Wärmebild, deckungsgleich zum Foto.'),
        visibleLabel: text('Beschriftung der Fotoseite.', 30, 'bis 14 Zeichen', 14).optional(),
        thermalLabel: text('Beschriftung der Wärmebildseite.', 30, 'bis 14 Zeichen', 14).optional(),
        findings: z
          .array(
            z.strictObject({
              x: z.number().min(0).max(100).meta({ description: 'Lage von links in Prozent.' }),
              y: z.number().min(0).max(100).meta({ description: 'Lage von oben in Prozent.' }),
              label: text('Kurzer Befund.', 80, 'bis 30 Zeichen', 30),
              text: text('Erklärung des Befunds.', 300, 'bis 120 Zeichen', 120).optional(),
              severity: z.enum(['info', 'notice', 'critical']).meta({ description: 'Gewicht des Befunds: info, notice oder critical.' }).optional(),
            }),
          )
          .max(8)
          .meta({ description: 'Markierte Befunde im Bild.' })
          .optional(),
      })
      .meta({ description: 'Pflicht bei mode thermal-slider.' })
      .optional(),
    pointcloud: z
      .strictObject({
        scene: z
          .string()
          .regex(SEGMENT_RE, 'Szenenname: Kleinbuchstaben, Ziffern, Bindestriche')
          .max(40)
          .meta({ description: 'Name der Demo Szene, zum Beispiel „halle“. Die Szenen legt der Interaktiv Agent fest.' }),
        poster: visual('Standbild, das vor dem Laden gezeigt wird.').optional(),
        facts: z.array(labelValue).max(6).meta({ description: 'Eckdaten der Szene, zum Beispiel Punktzahl oder Fläche.' }).optional(),
      })
      .meta({ description: 'Pflicht bei mode pointcloud.' })
      .optional(),
    ...blockCtas,
  })
  .meta({ title: 'viewer', description: 'Interaktive Demo. Immer als Beispiel gekennzeichnet, solange es keine Kundenprojekte gibt.' });

const Calculator = z
  .strictObject({
    type: z.literal('calculator'),
    ...common,
    title: h2,
    intro: intro.optional(),
    service: serviceId.optional().meta({ description: 'Vorausgewählte Leistung. Ohne Angabe wählt der Besucher selbst.' }),
    services: z.array(serviceId).min(1).max(10).meta({ description: 'Beschränkt die Auswahl auf diese Leistungen.' }).optional(),
    note: note('Hinweis unter dem Ergebnis, zum Beispiel „Richtpreis, Festpreis vor dem Flug“.').optional(),
    start: z
      .strictObject({
        variant: z.string().max(40).meta({ description: 'id einer Variante aus calc.variants der Leistung, zum Beispiel „14-taegig“.' }).optional(),
        quantity: z.number().positive().max(100000).meta({ description: 'Menge in der Einheit der Leistung (kWp, m², Hektar), zum Beispiel 300.' }).optional(),
        options: z.array(z.string().max(40)).max(5).meta({ description: 'ids aus calc.options, zum Beispiel ["waermebild"].' }).optional(),
        kind: z.string().max(40).meta({ description: 'Art des Objekts, wo sie den Preis ändert (Gebäudethermografie: einfamilienhaus, mehrfamilienhaus, gross).' }).optional(),
        place: text('Ort oder Postleitzahl für die Anfahrt, zum Beispiel „Trier“ oder „54290“.', 60, 'bis 30 Zeichen', 30).optional(),
      })
      .meta({ description: 'Startwerte für ein Rechenbeispiel, zum Beispiel 300 kWp in Trier. Der Rechner zeigt den Preis sofort, Besucher ändern die Werte selbst. Nur zusammen mit service. Unbekannte Werte ignoriert der Rechner.' })
      .optional(),
  })
  .meta({ title: 'calculator', description: 'Preisrechner. Rechnet mit den Daten aus site.config.ts und führt in die Anfragestrecke.' });

const Funnel = z
  .strictObject({
    type: z.literal('funnel'),
    ...common,
    title: h2.optional(),
    intro: intro.optional(),
    service: serviceId.optional().meta({ description: 'Vorausgewählte Leistung. Der Parameter leistung in der Adresse hat Vorrang.' }),
    steps: z
      .array(
        z.strictObject({
          title: text('Titel des Schritts.', 80, 'bis 40 Zeichen', 40),
          text: text('Kurze Hilfe zum Schritt.', 300, 'bis 120 Zeichen', 120).optional(),
        }),
      )
      .length(4)
      .meta({ description: 'Texte der 4 festen Schritte: Leistung wählen, Objekt beschreiben, Ort und Zeitraum, Richtpreis mit Kontaktdaten.' })
      .optional(),
    assurances: z.array(text('Kurze Zusage neben dem Formular.', 120, 'bis 60 Zeichen', 60)).max(4).meta({ description: 'Bis zu 4 kurze Zusagen neben dem Formular.' }).optional(),
    submitLabel: text('Beschriftung des Absenden Buttons.', 60, 'bis 28 Zeichen', 28).optional(),
    privacyNote: text('Hinweis zum Datenschutz mit Link auf /datenschutz.', 400, 'bis 200 Zeichen', 200).optional(),
  })
  .meta({ title: 'funnel', description: 'Anfragestrecke in 4 Schritten. Leichte Fragen zuerst, Kontaktdaten zuletzt.' });

const Contact = z
  .strictObject({
    type: z.literal('contact'),
    ...common,
    title: h2,
    intro: intro.optional(),
    form: z.enum(['message', 'callback', 'none']).meta({ description: 'message = Nachricht. callback = Rückruf mit Wunschzeit. none = nur Kontaktdaten. Standard: message.' }).optional(),
    formTitle: text('Überschrift über dem Formular.', 100, 'bis 40 Zeichen', 40).optional(),
    submitLabel: text('Beschriftung des Absenden Buttons.', 60, 'bis 28 Zeichen', 28).optional(),
    availability: text('Erreichbarkeit, zum Beispiel Zeiten.', 240, 'bis 100 Zeichen', 100).optional(),
    privacyNote: text('Hinweis zum Datenschutz mit Link auf /datenschutz.', 400, 'bis 200 Zeichen', 200).optional(),
    showAddress: flag('Ort und Anschrift aus site.config.ts zeigen. Standard: true.').optional(),
  })
  .meta({ title: 'contact', description: 'Kontakt: Telefon und E-Mail aus site.config.ts, dazu Formular für Nachricht oder Rückruf.' });

const Team = z
  .strictObject({
    type: z.literal('team'),
    ...common,
    title: h2,
    intro: intro.optional(),
    members: z
      .array(
        z.strictObject({
          name: text('Vor und Nachname. Nur echte Personen.', 80, 'bis 40 Zeichen', 40),
          role: text('Aufgabe.', 120, 'bis 60 Zeichen', 60),
          text: text('Zwei bis drei Sätze zur Person.', 600, 'bis 240 Zeichen', 240).optional(),
          visual: visual('Echtes Foto der Person. Kein KI Bild.').optional(),
        }),
      )
      .min(1)
      .max(6),
  })
  .meta({ title: 'team', description: 'Ansprechpartner. Nur echte Personen, keine erfundenen Teamfotos.' });

const LegalText = z
  .strictObject({
    type: z.literal('legalText'),
    ...common,
    updatedAt: isoDate('Stand des Textes.').optional(),
    sections: z
      .array(
        z.strictObject({
          title: text('Überschrift H2 des Abschnitts.', 140, 'bis 70 Zeichen', 70),
          content: contentNodes(60),
        }),
      )
      .min(1)
      .max(40),
  })
  .meta({ title: 'legalText', description: 'Rechtstext für Impressum und Datenschutz: Abschnitte mit H2 und Inhaltsknoten.' });

const ArticleBody = z
  .strictObject({
    type: z.literal('articleBody'),
    ...common,
    summary: z
      .strictObject({
        title: text('Überschrift der Kurzantwort. Standard: „Kurz gesagt“.', 60, 'bis 30 Zeichen', 30).optional(),
        text: text('Kurzantwort auf die Frage des Artikels. Steht ganz am Anfang.', 800, '200 bis 400 Zeichen', 400),
      })
      .meta({ description: 'Kurzantwort am Anfang.' }),
    toc: flag('Inhaltsverzeichnis aus den H2 zeigen. Standard: true.').optional(),
    sections: z
      .array(
        z.strictObject({
          id: anchorId.optional(),
          title: text('Überschrift H2 des Abschnitts, gern als Frage.', 140, '30 bis 70 Zeichen', 70),
          content: contentNodes(60),
        }),
      )
      .min(1)
      .max(20),
    sources: z
      .array(
        z.strictObject({
          label: text('Titel der Quelle.', 200, 'bis 100 Zeichen', 100),
          url: httpsUrl,
          publisher: text('Herausgeber.', 100, 'bis 50 Zeichen', 50).optional(),
          accessed: isoDate('Abrufdatum.').optional(),
        }),
      )
      .max(24)
      .meta({ description: 'Quellenliste. Jede Behauptung aus dem Netz braucht eine Quelle.' })
      .optional(),
  })
  .meta({ title: 'articleBody', description: 'Ratgeber: Kurzantwort, Abschnitte mit H2 und H3, Absätze, Listen, Tabellen, Infokästen, Quellenliste.' });

const PageList = z
  .strictObject({
    type: z.literal('pageList'),
    ...common,
    title: h2.optional(),
    intro: intro.optional(),
    source: z.enum(['services', 'industries', 'regions', 'articles']).meta({ description: 'Welche Seiten gelistet werden. Titel und Kurztext kommen aus label und teaser der Zielseiten.' }),
    layout: z.enum(['cards', 'list', 'carousel']).meta({ description: 'cards (Fotoraster), list oder carousel (waagerechtes Karussell mit großen Fotokarten, Pfeilen und Zähler). Standard: cards.' }).optional(),
    showPrice: flag('„ab“ Preis der Leistung zeigen (nur bei source services). Standard: true.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'pageList', description: 'Automatische Liste aller Leistungen, Branchen, Regionen oder Ratgeber. Für Übersichtsseiten.' });

const ServiceArea = z
  .strictObject({
    type: z.literal('serviceArea'),
    ...common,
    title: h2,
    intro: intro.optional(),
    hints: z.array(text('Kurzer Hinweis mit echtem Ortsbezug.', 300, 'bis 120 Zeichen', 120)).max(6).meta({ description: 'Bis zu 6 eigene Hinweise zum Ort, als Liste unter der Einleitung.' }).optional(),
    showTravelCosts: flag('Tabelle der Anfahrt aus site.config.ts zeigen. Standard: true.').optional(),
    visual: visual('Karte oder Bild des Einsatzgebiets.').optional(),
    note: note('Hinweis zum Einsatzgebiet.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'serviceArea', description: 'Einsatzgebiet: Basis, Kernorte mit Link und Anfahrt. Orte und Preise kommen aus site.config.ts.' });

const Examples = z
  .strictObject({
    type: z.literal('examples'),
    ...common,
    title: h2,
    intro: intro.optional(),
    items: z
      .array(
        z.strictObject({
          title: text('Titel des Beispiels.', 100, 'bis 50 Zeichen', 50),
          text: text('Was das Beispiel zeigt.', 600, 'bis 240 Zeichen', 240),
          visual: visual('Bild des Beispiels.').optional(),
          badge: text('Kennzeichnung. Standard: „Beispiel“.', 40, 'bis 20 Zeichen', 20).optional(),
          service: serviceId.optional().meta({ description: 'Leistung, zu der das Beispiel gehört.' }),
          facts: z.array(labelValue).max(5).meta({ description: 'Eckdaten des Beispiels.' }).optional(),
          href: href.optional(),
          linkLabel: text('Linktext.', 60, 'bis 28 Zeichen', 28).optional(),
        }),
      )
      .min(1)
      .max(12),
    note: note('Hinweis, dass es Beispiele und keine Kundenprojekte sind.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'examples', description: 'Beispielergebnisse, klar als Beispiel gekennzeichnet. Später Referenzen.' });

const PriceTable = z
  .strictObject({
    type: z.literal('priceTable'),
    ...common,
    title: h2,
    intro: intro.optional(),
    services: z.array(serviceId).min(1).max(10).meta({ description: 'Beschränkt die Tabelle auf diese Leistungen. Ohne Angabe: alle.' }).optional(),
    showTravel: flag('Anfahrt zeigen. Standard: true.').optional(),
    showPartner: flag('Partner Abos zeigen. Standard: false.').optional(),
    note: note('Hinweis unter der Tabelle.').optional(),
    ...blockCtas,
  })
  .meta({ title: 'priceTable', description: 'Vollständige Preistabelle aus site.config.ts. Für /preise. Mit Umschalter netto und brutto.' });

export const BlockSchema = z.discriminatedUnion('type', [
  Trust,
  Problem,
  Benefits,
  Deliverables,
  Process,
  Pricing,
  Compare,
  UseCases,
  Tech,
  Faq,
  CtaBlock,
  RichText,
  Links,
  Stats,
  Promise,
  Viewer,
  Calculator,
  Funnel,
  Contact,
  Team,
  LegalText,
  ArticleBody,
  PageList,
  ServiceArea,
  Examples,
  PriceTable,
]);

export const BLOCK_TYPES = [
  'trust',
  'problem',
  'benefits',
  'deliverables',
  'process',
  'pricing',
  'compare',
  'useCases',
  'tech',
  'faq',
  'cta',
  'richText',
  'links',
  'stats',
  'promise',
  'viewer',
  'calculator',
  'funnel',
  'contact',
  'team',
  'legalText',
  'articleBody',
  'pageList',
  'serviceArea',
  'examples',
  'priceTable',
] as const;

/* ------------------------------------------------------------------ */
/* Seite                                                               */
/* ------------------------------------------------------------------ */

export const SeoSchema = z.strictObject({
  title: text('Seitentitel für Suchergebnis und Browser Tab. Hauptkeyword vorn, Marke über {marke} am Ende. Höchstens 60 Zeichen nach Ersetzen der Platzhalter.', 100, '50 bis 60 Zeichen'),
  description: text('Beschreibung für das Suchergebnis: Nutzen, Region, Preis. 120 bis 155 Zeichen nach Ersetzen der Platzhalter.', 240, '120 bis 155 Zeichen'),
  primaryKeyword: text('Hauptkeyword der Seite aus keywords.md, klein geschrieben.', 80),
  secondaryKeywords: z.array(text('Nebenkeyword.', 80)).max(12).meta({ description: 'Nebenkeywords aus keywords.md. Leere Liste ist erlaubt.' }),
  noindex: flag('true nimmt die Seite aus Index und Sitemap. Danke und Fehlerseite sind immer noindex.').optional(),
  ogImage: visual('Bild für die Vorschau beim Teilen. Standard: hero.visual, sonst og-standard.').optional(),
});

export const HeroSchema = z.strictObject({
  eyebrow: text('Kleine Zeile über der H1, zum Beispiel Leistungsart oder Region.', 60, 'bis 32 Zeichen', 32).optional(),
  h1: text('Einzige H1 der Seite. Enthält das Hauptkeyword.', 140, '30 bis 70 Zeichen', 70),
  sub: text('Ein Satz Nutzen.', 400, '90 bis 180 Zeichen', 180).optional(),
  bullets: z.array(text('Kurzer Beleg.', 100, 'bis 45 Zeichen', 45)).max(3).meta({ description: 'Bis zu 3 kurze Belege.' }).optional(),
  primaryCta: CtaSchema.optional().meta({ description: 'Hauptbutton, in der Regel „Preis berechnen“.' }),
  secondaryCta: CtaSchema.optional().meta({ description: 'Zweite Aktion, zum Beispiel „Beispielbericht ansehen“ oder „Rückruf anfordern“.' }),
  visual: visual('Bild im ersten Bildschirm.').optional(),
  priceFrom: priceId.optional().meta({ description: 'Preis ID für die Zeile „ab ... €“ im ersten Bildschirm.' }),
  note: text('Kleiner Hinweis unter den Buttons.', 200, 'bis 90 Zeichen', 90).optional(),
});

export const PageSchema = z.strictObject({
  _placeholder: flag('true markiert die Seite als Platzhalter. Der Copy Agent entfernt das Feld, sobald der echte Text steht.').optional(),
  _note: z.string().max(2000).meta({ description: 'Interne Notiz. Wird nie angezeigt.' }).optional(),
  type: z.enum(PAGE_TYPES).meta({ description: 'Seitentyp. Muss zum Slug passen (siehe Tabelle Seitentypen).' }),
  label: text('Kurzname für Brotkrumen, Karten und Listen. Bei Leistungs, Branchen und Regionsseiten kommt der Kurzname aus site.config.ts.', 60, 'bis 28 Zeichen', 28).optional(),
  teaser: text('Kurztext für Karten und Listen auf Übersichtsseiten. Ohne Angabe wird hero.sub verwendet.', 300, '80 bis 140 Zeichen', 140).optional(),
  seo: SeoSchema,
  hero: HeroSchema,
  meta: z
    .strictObject({
      publishedAt: isoDate('Datum der Veröffentlichung. Pflicht bei Ratgebern.').optional(),
      updatedAt: isoDate('Datum der letzten inhaltlichen Änderung.').optional(),
      author: text('Autor. Nur echte Personen.', 80).optional(),
      readingMinutes: z.number().int().min(1).max(60).meta({ description: 'Lesezeit in Minuten.' }).optional(),
    })
    .meta({ description: 'Angaben für Ratgeber und strukturierte Daten.' })
    .optional(),
  options: z
    .strictObject({
      autoLinks: flag('false schaltet die automatischen Querverweise ab. Standard: true bei service, industry, region.').optional(),
      stickyBar: flag('Entfällt seit 04.12.2026: Es gibt keine feste Leiste und keinen anderen dauerhaft sichtbaren Button. Der Validator meldet das Feld als Fehler. Bleibt nur, damit alte Dateien lesbar bleiben.').optional(),
      breadcrumbs: flag('false blendet die Brotkrumen aus. Standard: true außer auf der Startseite.').optional(),
    })
    .meta({ description: 'Schalter für das Verhalten der Seite.' })
    .optional(),
  sections: z.array(BlockSchema).max(30).meta({ description: 'Blöcke in der Reihenfolge der Seite.' }),
});
