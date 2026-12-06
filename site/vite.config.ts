/**
 * Vorschau: Vite baut dieselben Komponenten und Inhalte als Single Page App für eine claude.ai Artefakt Vorschau.
 *
 * Harte Regeln der Vorschau (siehe ARCHITECTURE.md):
 *   Ausgabe nach preview-dist/: eine index.html plus eigene Dateien, alle Pfade relativ (base "./")
 *   höchstens rund 60 Dateien, keine Datei über 5 MB, wenige Chunks
 *   Navigation nur über Hash Namen, nichts von fremden Hosts laden
 *
 * Der Alias @shell zeigt hier auf src/shell/preview. Importe aus next/* brechen den Build ab.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
const fromRoot = (...parts: string[]) => path.resolve(root, ...parts);

/** Gemeinsamer Code darf nichts aus Next importieren. In der Vorschau ist das ein Fehler. */
function forbidNextImports(): Plugin {
  return {
    name: 'forbid-next-imports',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'next' || source.startsWith('next/')) {
        this.error(`Import aus "${source}" in ${importer ?? 'unbekannt'}. Gemeinsame Komponenten nutzen stattdessen @shell/* (src/shell/contract.ts).`);
      }
      return null;
    },
  };
}

export default defineConfig({
  root: fromRoot('preview'),
  base: './',
  // Nur die Dateien, die scripts/gen-visuals.ts für die Vorschau ausgewählt hat (Dateigrenze).
  publicDir: fromRoot('.cache/preview-public'),
  plugins: [forbidNextImports(), react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@shell\//, replacement: `${fromRoot('src/shell/preview')}/` },
      { find: /^@config$/, replacement: fromRoot('site.config.ts') },
      { find: /^@\//, replacement: `${fromRoot('src')}/` },
    ],
  },
  // Tailwind läuft über das Vite Plugin. Die postcss.config.mjs gehört nur zur Next Hülle.
  css: { postcss: { plugins: [] } },
  build: {
    outDir: fromRoot('preview-dist'),
    emptyOutDir: true,
    assetsDir: 'assets',
    // Schriften und Bilder immer als eigene Dateien, nie als data: Adresse im Skript.
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    sourcemap: false,
    modulePreload: { polyfill: false },
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        // Nachfolger von manualChunks in Vite 8 (Rolldown): wenige, benannte Chunks.
        //   vendor   React
        //   content  alle Inhaltsdateien aus content/pages
        //   app      gemeinsame Komponenten, Inhaltslogik und Hilfen (auch von nachgeladenen Teilen genutzt)
        // Dazu kommen der Einstieg (index) und je ein nachgeladener Chunk für Rechner, Anfragestrecke und Punktwolke.
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'content', test: /[\\/]content[\\/]pages[\\/]/, priority: 20 },
            { name: 'app', test: /[\\/](src[\\/](components|content|lib|seo|generated)[\\/]|site\.config\.ts)/, priority: 10 },
          ],
        },
      },
    },
  },
  server: { port: 5173, strictPort: false },
});
