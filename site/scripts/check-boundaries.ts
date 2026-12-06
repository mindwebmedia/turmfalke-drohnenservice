/**
 * Prüft die Regeln der gemeinsamen Basis. Läuft in `npm run check`.
 *
 *   1. Gemeinsamer Code (src/components, src/features, src/content, src/lib, src/seo, site.config.ts)
 *      importiert nichts aus next/*, vite oder direkt aus einer Hülle. Erlaubt ist nur @shell/* und der Vertrag.
 *   2. import.meta gibt es nur in der Vorschau Hülle.
 *   3. Komponenten nennen keine festen Farben und Schriften. Farben und Schriften kommen aus tokens.css.
 *   4. In der Vorschau verbotene Aufrufe stehen nirgends im gemeinsamen Code.
 *
 * Ausgabe: eine Zeile je Verstoß (ERROR, Datei:Zeile, Problem), am Ende eine Zeile BOUNDARIES.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SHARED_DIRS = ['src/components', 'src/features', 'src/content', 'src/lib', 'src/seo'];
const UI_DIRS = ['src/components', 'src/features'];
const NODE_ONLY = new Set(['src/content/fs-loader.ts']);

function walk(dir: string): string[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return walk(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}

interface Rule {
  pattern: RegExp;
  problem: string;
  /** Regel gilt nur für diese Ordner. */
  only?: string[];
  /** Diese Dateien sind ausgenommen. */
  except?: (file: string) => boolean;
}

const RULES: Rule[] = [
  { pattern: /from\s+['"]next(?:\/[^'"]*)?['"]|import\(\s*['"]next(?:\/[^'"]*)?['"]\s*\)/, problem: 'Import aus next/*. Stattdessen @shell/* verwenden (src/shell/contract.ts)' },
  { pattern: /from\s+['"]vite(?:\/[^'"]*)?['"]/, problem: 'Import aus vite im gemeinsamen Code' },
  { pattern: /from\s+['"]@\/shell\/(?:next|preview)\//, problem: 'Direkter Import aus einer Hülle. Stattdessen den Alias @shell/* verwenden' },
  { pattern: /import\.meta\./, problem: 'import.meta gibt es nur in der Vorschau Hülle (src/shell/preview)' },
  { pattern: /from\s+['"]node:/, problem: 'Node Modul im gemeinsamen Code. Läuft nicht im Browser', except: (file) => NODE_ONLY.has(file) },
  { pattern: /#[0-9a-fA-F]{3,8}\b(?![-\w])/, problem: 'Feste Farbe. Farben kommen aus tokens.css (bg-brand, text-ink, var(--ds-color-...))', only: UI_DIRS, except: (file) => file.endsWith('icons.generated.ts') },
  { pattern: /\b(?:rgb|rgba|hsl|hsla|oklch)\(/, problem: 'Feste Farbe. Farben kommen aus tokens.css', only: UI_DIRS },
  { pattern: /font-family|fontFamily/, problem: 'Feste Schrift. Schriften kommen aus tokens.css (font-sans, font-display)', only: UI_DIRS },
  { pattern: /(?<![\w$.])(?:alert|confirm|prompt)\s*\(/, problem: 'alert, confirm und prompt sind in der Vorschau verboten' },
  { pattern: /window\.open\s*\(/, problem: 'window.open ist in der Vorschau verboten' },
  { pattern: /\.(?:pushState|replaceState)\s*\(/, problem: 'pushState und replaceState sind in der Vorschau verboten. Navigation über @shell/navigation' },
  { pattern: /(?<![\w$.])localStorage\b/, problem: 'localStorage nur über src/lib/storage.ts (mit try und catch)', except: (file) => file === 'src/lib/storage.ts' },
  { pattern: /(?<![\w$.])fetch\s*\(/, problem: 'fetch im gemeinsamen Code. Netzwerkzugriffe gehören in die Next Hülle (src/shell/next)' },
  // Ausnahme svg-tree.ts: SVG Text der Marken Visuals aus eigenem Code (brand-visuals.ts), nie aus Inhalten. Als fertiger Text
  // spart er am Handy Seitendaten und Hydrieren (SEO Lead, 06.12.2026, Lighthouse Total Blocking Time).
  { pattern: /dangerouslySetInnerHTML/, problem: 'Kein HTML aus Inhalten. Texte laufen über die Komponente Inline', except: (file) => file === 'src/components/ui/svg-tree.ts' },
];

const files = [...SHARED_DIRS.flatMap(walk), 'site.config.ts'];
const problems: string[] = [];

for (const file of files) {
  const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  lines.forEach((line, index) => {
    const code = line.replace(/^\s*(?:\/\/|\*|\/\*).*$/, '');
    if (code.trim() === '') return;
    for (const rule of RULES) {
      if (rule.only && !rule.only.some((dir) => file.startsWith(`${dir}/`))) continue;
      if (rule.except?.(file)) continue;
      if (rule.pattern.test(code)) problems.push(['ERROR', `${file}:${index + 1}`, rule.problem].join('\t'));
    }
  });
}

for (const line of problems) console.log(line);
console.log(['BOUNDARIES', `dateien=${files.length}`, `fehler=${problems.length}`].join('\t'));
process.exit(problems.length > 0 ? 1 : 0);
