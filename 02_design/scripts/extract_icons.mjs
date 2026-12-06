// Liest Lucide Icons (ISC Lizenz) aus dem Website Projekt und baut ein SVG Sprite für die Vorschau.
// Aufruf: node extract_icons.mjs <pfad zu node_modules/lucide> <kennung>=<LucideName> [...]
// Beispiel: node extract_icons.mjs ../../site/node_modules/lucide phone=Phone alert=TriangleAlert
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [root, ...pairs] = process.argv.slice(2);
const L = await import(pathToFileURL(path.join(root, 'dist/esm/lucide.mjs')).href);
let out = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">';
for (const pair of pairs) {
  const [id, name] = pair.split('=');
  const nodes = L[name];
  if (!Array.isArray(nodes)) { console.error('Icon fehlt: ' + name); process.exit(1); }
  const inner = nodes.map(([tag, attrs]) => '<' + tag + ' ' + Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ') + '/>').join('');
  out += `<symbol id="i-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`;
}
out += '</svg>';
process.stdout.write(out);
