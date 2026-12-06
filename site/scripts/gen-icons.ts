/**
 * Schreibt die Pfade der Icons aus src/content/icon-map.ts nach src/components/ui/icons.generated.ts.
 * Quelle: Paket lucide (ISC Lizenz). Zur Laufzeit wird kein Icon Paket geladen.
 *
 *   npm run gen:icons
 */
import fs from 'node:fs';
import path from 'node:path';
import * as lucide from 'lucide';
import { ICON_MAP } from '@/content/icon-map';

type Node = [string, Record<string, string | number>];
const camel = (name: string) => name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const entries: string[] = [];
const missing: string[] = [];
for (const [name, lucideName] of Object.entries(ICON_MAP)) {
  const nodes = (lucide as unknown as Record<string, unknown>)[lucideName] as Node[] | undefined;
  if (!Array.isArray(nodes)) {
    missing.push(`${name} (${lucideName})`);
    continue;
  }
  const cleaned = nodes.map(([tag, attrs]) => [tag, Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'key').map(([key, value]) => [camel(key), value]))]);
  entries.push(`  ${JSON.stringify(name)}: ${JSON.stringify(cleaned)},`);
}

if (missing.length > 0) {
  console.error(`ICONS\tfehlen in lucide: ${missing.join(', ')}`);
  process.exit(1);
}

const out = `// Automatisch erzeugt von scripts/gen-icons.ts. Nicht von Hand ändern: npm run gen:icons
// Pfade aus Lucide (ISC Lizenz, https://lucide.dev/license).
import type { IconName } from '@/content/icon-map';

export type IconNode = readonly [tag: string, attrs: Readonly<Record<string, string | number>>];

export const ICONS: Readonly<Record<IconName, readonly IconNode[]>> = {
${entries.join('\n')}
};
`;
const file = path.join(process.cwd(), 'src/components/ui/icons.generated.ts');
fs.writeFileSync(file, out);
console.log(`ICONS\t${entries.length} Icons\t${path.relative(process.cwd(), file)}`);
