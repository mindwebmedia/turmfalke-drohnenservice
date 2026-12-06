/**
 * Zahl und Einheit bleiben zusammen (design-system.md 4.5): das Leerzeichen zwischen Ziffer und Einheit wird bei der
 * Ausgabe zum geschützten Leerzeichen. Die Inhalte bleiben unverändert.
 */
const UNIT_SPACE =
  /(\d) (?=(?:€|%|km|m²|m³|m|cm|mm|ha|Hektar|kWp|MWp|kW|K|°C|mK|g|kg|Minuten|Minute|Werktagen|Werktage|Werktag|Tagen|Tage|Stunden|Stunde|Megapixel|MP|Sekunden|fach|x|×|ppm|Prozent|Euro|Monat|Monate|Wochen|Jahre|Jahren)(?![\p{L}\d]))/gu;
export function keepUnits(text: string): string {
  return text
    .replace(UNIT_SPACE, "$1\u00a0")
    .replace(/(×) (?=\d)/g, "$1\u00a0");
}
