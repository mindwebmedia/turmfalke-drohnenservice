/**
 * Router der Vorschau. Navigation nur über einfache Hash Namen, kein pushState, keine Query Strings.
 *
 *   /                              kein Hash
 *   /leistungen/pv-thermografie    #leistungen--pv-thermografie
 *
 * Parameter (zum Beispiel leistung) und Anker stehen nie in der Adresse. Sie leben als App State.
 * Hash Namen, die der Vorschau Umgebung gehören (settings, sidebar, customize, upgrade, downloads,
 * comment-*), werden ignoriert: die Seite bleibt stehen.
 */
import { useSyncExternalStore } from 'react';
import { hashToPath, isReservedHash, pathToHash } from '@/content/routes';

export interface RouteState {
  path: string;
  params: Readonly<Record<string, string>>;
  anchor?: string;
  /** Zählt bei jedem Seitenwechsel hoch. Für Scrollen und Fokus. */
  key: number;
}

interface Target {
  path: string;
  params: Record<string, string>;
  anchor?: string;
}

const HASH_NAME = /^[a-z0-9-]*$/;
const listeners = new Set<() => void>();
let pending: Target | undefined;
let state: RouteState = { path: readPath() ?? '/', params: {}, key: 0 };

function currentHash(): string {
  return typeof window === 'undefined' ? '' : window.location.hash.replace(/^#/, '');
}

/** Pfad aus dem Hash. undefined, wenn der Hash der Vorschau Umgebung gehört. */
function readPath(): string | undefined {
  const hash = currentHash();
  if (isReservedHash(hash)) return undefined;
  return HASH_NAME.test(hash) ? hashToPath(hash) : '/404';
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

function commit(target: Target): void {
  state = { path: target.path, params: target.params, ...(target.anchor ? { anchor: target.anchor } : {}), key: state.key + 1 };
  emit();
}

function onHashChange(): void {
  const path = readPath();
  if (path === undefined) return;
  const target = pending && pending.path === path ? pending : { path, params: {} };
  pending = undefined;
  commit(target);
}

function clean(params?: Record<string, string | undefined>): Record<string, string> {
  return Object.fromEntries(Object.entries(params ?? {}).filter((entry): entry is [string, string] => entry[1] !== undefined && entry[1] !== ''));
}

export function startRouter(): void {
  window.addEventListener('hashchange', onHashChange);
}

/** Wechselt die Seite über den Hash. Parameter und Anker gehen als App State mit. */
export function navigate(path: string, options: { params?: Record<string, string | undefined>; anchor?: string; replace?: boolean } = {}): void {
  const target: Target = { path, params: clean(options.params), ...(options.anchor ? { anchor: options.anchor } : {}) };
  const hash = pathToHash(path);
  if (hash === currentHash()) {
    commit(target);
    return;
  }
  pending = target;
  if (options.replace) window.location.replace(`#${hash}`);
  else window.location.hash = hash;
}

/** Setzt Parameter der aktuellen Seite, ohne die Seite zu wechseln. */
export function setRouteParams(params: Record<string, string | undefined>): void {
  state = { ...state, params: clean({ ...state.params, ...params }) };
  emit();
}

/** Springt zu einem Anker auf der aktuellen Seite, ohne den Hash zu ändern. */
export function scrollToAnchor(anchor: string): void {
  const element = document.getElementById(anchor);
  if (!element) return;
  element.scrollIntoView({ block: 'start' });
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
  element.focus({ preventScroll: true });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useRoute(): RouteState {
  return useSyncExternalStore(subscribe, () => state);
}
