/**
 * Übersetzt den SVG Text der Marken Visuals (brand-visuals.ts) in React Elemente. Kein HTML aus Inhalten:
 * der Text kommt ausschließlich aus unserem eigenen Code und hat eine feste, einfache Form
 * (Elemente mit Attributen in doppelten Anführungszeichen, Text nur in <text>, keine Entitäten).
 *
 * Ids und Verweise (url(#...)) bekommen einen Präfix je Bildplatz, damit zwei Visuals auf einer Seite sich nie
 * gegenseitig Verläufe oder Masken leihen.
 */
import { createElement, type ReactElement, type ReactNode } from 'react';

export interface SvgNode {
  tag: string;
  attrs: Record<string, string>;
  children: (SvgNode | string)[];
}

const TAG = /<\/?([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g;
const ATTR = /([\w:-]+)="([^"]*)"/g;

/** Liest den SVG Text in einen Baum. Wirft bei unpassenden Tags (Fehler im eigenen Code, nie in Inhalten). */
export function parseSvg(text: string): SvgNode {
  const root: SvgNode = { tag: '#root', attrs: {}, children: [] };
  const stack: SvgNode[] = [root];
  let last = 0;
  for (const match of text.matchAll(TAG)) {
    const index = match.index ?? 0;
    const between = text.slice(last, index);
    if (between.trim() !== '') stack[stack.length - 1]!.children.push(between);
    last = index + match[0].length;
    const [whole, tag = '', rawAttrs = '', selfClosing] = match;
    if (whole.startsWith('</')) {
      const open = stack.pop();
      if (!open || open.tag !== tag) throw new Error(`SVG: </${tag}> passt nicht zu <${open?.tag ?? ''}>`);
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const attr of rawAttrs.matchAll(ATTR)) attrs[attr[1]!] = attr[2]!;
    const node: SvgNode = { tag, attrs, children: [] };
    stack[stack.length - 1]!.children.push(node);
    if (!selfClosing) stack.push(node);
  }
  const first = root.children.find((child): child is SvgNode => typeof child !== 'string');
  if (!first || stack.length !== 1) throw new Error('SVG: unvollständig');
  return first;
}

/** SVG Attribut in den Namen, den React erwartet. */
function propName(name: string): string {
  if (name === 'class') return 'className';
  if (name.startsWith('aria-') || name.startsWith('data-')) return name;
  return name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

function styleObject(value: string): Record<string, string> {
  const style: Record<string, string> = {};
  for (const part of value.split(';')) {
    const [key, ...rest] = part.split(':');
    if (!key || rest.length === 0) continue;
    style[propName(key.trim())] = rest.join(':').trim();
  }
  return style;
}

/** Baum in React Elemente. prefix macht ids eindeutig. rootProps ergänzt oder ersetzt Attribute des äußeren svg. */
export function renderSvg(node: SvgNode, prefix: string, rootProps?: Record<string, unknown>): ReactElement {
  const build = (current: SvgNode, key: number | undefined, isRoot: boolean): ReactElement => {
    const props: Record<string, unknown> = { key };
    for (const [name, raw] of Object.entries(current.attrs)) {
      let value = raw;
      if (name === 'id') value = `${prefix}${raw}`;
      else if (value.includes('url(#')) value = value.replace(/url\(#/g, `url(#${prefix}`);
      props[propName(name)] = name === 'style' ? styleObject(value) : value;
    }
    if (isRoot && rootProps) Object.assign(props, rootProps);
    const children: ReactNode[] = current.children.map((child, index) => (typeof child === 'string' ? child : build(child, index, false)));
    return createElement(current.tag, props, ...children);
  };
  return build(node, undefined, true);
}

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, '&quot;');
}

/** Baum als SVG Text, ids und url(#...) mit Präfix. Nur für Kinder des äußeren svg. */
function serialize(node: SvgNode | string, prefix: string): string {
  if (typeof node === 'string') return escapeText(node);
  const attrs = Object.entries(node.attrs)
    .map(([name, raw]) => {
      let value = raw;
      if (name === 'id') value = `${prefix}${raw}`;
      else if (value.includes('url(#')) value = value.replace(/url\(#/g, `url(#${prefix}`);
      return ` ${name}="${escapeAttr(value)}"`;
    })
    .join('');
  const inner = node.children.map((child) => serialize(child, prefix)).join('');
  return inner ? `<${node.tag}${attrs}>${inner}</${node.tag}>` : `<${node.tag}${attrs}/>`;
}

/**
 * Wie renderSvg, aber nur das äußere svg ist ein React Element. Der Inhalt (oft tausende Linien und Punkte) steht als
 * fertiger SVG Text darin. Das spart am Handy viel Zeit: React muss diese Knoten weder in den Seitendaten (RSC) noch beim
 * Hydrieren einzeln anfassen. Der Text stammt nur aus unserem eigenen Code (brand-visuals.ts), nie aus Inhalten.
 */
export function renderSvgStatic(node: SvgNode, prefix: string, rootProps?: Record<string, unknown>): ReactElement {
  const props: Record<string, unknown> = {};
  for (const [name, raw] of Object.entries(node.attrs)) {
    let value = raw;
    if (name === 'id') value = `${prefix}${raw}`;
    else if (value.includes('url(#')) value = value.replace(/url\(#/g, `url(#${prefix}`);
    props[propName(name)] = name === 'style' ? styleObject(value) : value;
  }
  if (rootProps) Object.assign(props, rootProps);
  props.dangerouslySetInnerHTML = { __html: node.children.map((child) => serialize(child, prefix)).join('') };
  return createElement(node.tag, props);
}
