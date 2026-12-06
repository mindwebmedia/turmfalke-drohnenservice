#!/usr/bin/env node
/**
 * Startet die Next CLI mit abgeschalteter Telemetrie (NEXT_TELEMETRY_DISABLED=1).
 * So gilt die Einstellung auf jedem Betriebssystem und in jedem Befehl: dev, build, start.
 *
 *   node scripts/next.mjs build
 */
process.env.NEXT_TELEMETRY_DISABLED = '1';
await import('next/dist/bin/next');
