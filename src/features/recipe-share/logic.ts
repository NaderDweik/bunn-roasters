// Brew recipe share: a recipe (dose, water, pours, end) packed into a link, checked field by field when it is opened,
// and the pour timer that reads it back. Pure functions, no DOM.
import { recipes, type Brew } from '../../site/content';

export const BREWS: Brew[] = ['espresso', 'filter', 'french', 'turkish'];
export const MAX_LINK = 2048;
export const MAX_POURS = 8;
export const MAX_NAME = 40;
export const MAX_NOTE = 140;
export const DOSE_RANGE = [5, 60] as const;
export const WATER_RANGE = [10, 2000] as const;
const MAX_AT = 900;
const MAX_END = 1200;

/** `at`: seconds from the start; `to`: grams of water in the brewer once this pour is done */
export interface Pour { at: number; to: number }
export interface Recipe { brew: Brew; dose: number; water: number; pours: Pour[]; end: number; name: string; note: string }

const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** a recipe as the sender wrote it: null when any field is wrong. Trims and caps the text. */
export function checkRecipe(raw: unknown): Recipe | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1 || typeof r.m !== 'string' || !BREWS.includes(r.m as Brew)) return null;
  if (!isInt(r.d, DOSE_RANGE[0], DOSE_RANGE[1]) || !isInt(r.w, WATER_RANGE[0], WATER_RANGE[1])) return null;
  const water = r.w;
  if (!Array.isArray(r.p) || r.p.length < 1 || r.p.length > MAX_POURS) return null;
  const pours: Pour[] = [];
  for (const item of r.p) {
    if (!Array.isArray(item) || item.length !== 2) return null;
    const [at, to] = item;
    if (!isInt(at, 0, MAX_AT) || !isInt(to, 1, water)) return null;
    const prev = pours[pours.length - 1];
    if (prev && (at <= prev.at || to < prev.to)) return null;
    pours.push({ at, to });
  }
  if (pours[pours.length - 1].to !== water) return null;
  if (!isInt(r.e, pours[pours.length - 1].at, MAX_END)) return null;
  const name = typeof r.n === 'string' ? r.n.trim().slice(0, MAX_NAME) : '';
  const note = typeof r.s === 'string' ? r.s.trim().slice(0, MAX_NOTE) : '';
  return { brew: r.m as Brew, dose: r.d, water, pours, end: r.e, name, note };
}

/** text to base64url, UTF-8 safe (Arabic names work) */
export function toBase64Url(text: string): string {
  let bin = '';
  for (const b of new TextEncoder().encode(text)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** the reverse; null for anything that is not base64url or not UTF-8 */
export function fromBase64Url(s: string): string | null {
  if (!s || s.length > MAX_LINK || !/^[A-Za-z0-9_-]+$/.test(s) || s.length % 4 === 1) return null;
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='));
    return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** the d parameter of a share link */
export function encodeRecipe(r: Recipe): string {
  return toBase64Url(JSON.stringify({ v: 1, m: r.brew, d: r.dose, w: r.water, p: r.pours.map((p) => [p.at, p.to]), e: r.end, n: r.name.slice(0, MAX_NAME), s: r.note.slice(0, MAX_NOTE) }));
}

/** opens a shared link: null when it is broken, too long or not a recipe we could have written */
export function decodeRecipe(payload: string): Recipe | null {
  const text = fromBase64Url(payload);
  if (text === null) return null;
  try {
    return checkRecipe(JSON.parse(text));
  } catch {
    return null;
  }
}

/** seconds from a time such as '3:00' or '28 s' (the site's own recipe times) */
export function secondsOf(time: string): number {
  if (time.includes(':')) {
    const [m, s] = time.split(':').map(Number);
    return m * 60 + s;
  }
  return parseInt(time, 10);
}

/** a starting recipe for a method, from the recipes on the site: pours spread across a filter or French press */
export function defaultRecipe(brew: Brew): Recipe {
  const r = recipes[brew];
  const dose = parseFloat(r.dose);
  const water = parseFloat(r.water);
  const many = brew === 'filter' || brew === 'french';
  const pours: Pour[] = many
    ? [{ at: 0, to: Math.round(water * 0.2) }, { at: 45, to: Math.round(water * 0.6) }, { at: 90, to: water }]
    : [{ at: 0, to: water }];
  return { brew, dose, water, pours, end: secondsOf(r.time), name: '', note: '' };
}

export type Phase = { kind: 'wait' } | { kind: 'pour'; pour: number } | { kind: 'drip' } | { kind: 'done' };

/** a pour runs until the next pour; the last one runs for 30 seconds, then the drip runs to the end */
const LAST_POUR_SECS = 30;
export const pourEnd = (r: Recipe, i: number) => (i + 1 < r.pours.length ? r.pours[i + 1].at : Math.min(r.end, r.pours[i].at + LAST_POUR_SECS));

/** what the timer shows at `t` seconds: waiting, a pour in progress, the drip, or done */
export function phaseAt(r: Recipe, t: number): Phase {
  if (t >= r.end) return { kind: 'done' };
  if (t < r.pours[0].at) return { kind: 'wait' };
  let i = 0;
  while (i + 1 < r.pours.length && t >= r.pours[i + 1].at) i++;
  return t < pourEnd(r, i) ? { kind: 'pour', pour: i } : { kind: 'drip' };
}

/** grams of water on the scale at `t`, rising in a straight line through each pour */
export function poredAt(r: Recipe, t: number): number {
  let total = 0;
  for (let i = 0; i < r.pours.length && t >= r.pours[i].at; i++) {
    const from = i === 0 ? 0 : r.pours[i - 1].to;
    const share = Math.min(1, (t - r.pours[i].at) / Math.max(1, pourEnd(r, i) - r.pours[i].at));
    total = from + (r.pours[i].to - from) * share;
  }
  return Math.round(total);
}

/** the link path for a recipe, relative to the site root */
export const shareHash = (r: Recipe) => `#/recipe?d=${encodeRecipe(r)}`;
