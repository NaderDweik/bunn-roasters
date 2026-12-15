// Tasting journal: record validation, storage shape and radar-chart geometry. Pure functions, no DOM.

export const DIMS = ['aroma', 'acidity', 'body', 'sweetness'] as const;
export type Dim = (typeof DIMS)[number];
export type Scores = Record<Dim, number>;

export interface Entry {
  id: string;
  coffee: string;
  date: string; // local calendar day, YYYY-MM-DD
  scores: Scores;
  note: string;
}

export const MAX_SCORE = 5;
export const MAX_ENTRIES = 200;
export const MAX_NOTE = 240;

export const isScore = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MAX_SCORE;

/** Returns the four scores only when every one is a whole number from 1 to 5. */
export function parseScores(raw: unknown): Scores | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!DIMS.every((d) => isScore(r[d]))) return null;
  return { aroma: r.aroma as number, acidity: r.acidity as number, body: r.body as number, sweetness: r.sweetness as number };
}

/** Trims a note and caps its length. Text is stored as typed; the view escapes it when it is shown. */
export const cleanNote = (raw: unknown): string => (typeof raw === 'string' ? raw.trim().slice(0, MAX_NOTE) : '');

/** Local calendar day. Never use toISOString() here: it gives the UTC day, which is wrong near midnight. */
export function localDate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Keeps only well-formed entries from whatever was stored (it may be old, edited or junk). Newest first. */
export function parseEntries(raw: unknown, coffees: readonly string[], max = MAX_ENTRIES): Entry[] {
  if (!Array.isArray(raw)) return [];
  const out: Entry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const scores = parseScores(r.scores);
    if (typeof r.id !== 'string' || !r.id || typeof r.coffee !== 'string' || !coffees.includes(r.coffee)) continue;
    if (!isDate(r.date) || !scores) continue;
    out.push({ id: r.id, coffee: r.coffee, date: r.date, scores, note: cleanNote(r.note) });
  }
  return out.slice(0, max);
}

/** Adds an entry at the top. The oldest entries fall off once the journal is full. */
export const addEntry = (entries: readonly Entry[], entry: Entry, max = MAX_ENTRIES): Entry[] => [entry, ...entries].slice(0, max);

export const removeEntry = (entries: readonly Entry[], id: string): Entry[] => entries.filter((e) => e.id !== id);

// Radar chart. Axes run clockwise from the top in DIMS order. A value of 0 sits at the centre, MAX_SCORE on the rim.
const AXIS_ANGLE = (i: number) => (i * 2 * Math.PI) / DIMS.length;
const fmt = (n: number) => (Math.round(n * 100) / 100).toString();

/** The point on axis `i` for a value between 0 and `max`. */
export function axisPoint(i: number, value: number, cx: number, cy: number, radius: number, max = MAX_SCORE): { x: number; y: number } {
  const r = (radius * Math.min(Math.max(value, 0), max)) / max;
  return { x: cx + r * Math.sin(AXIS_ANGLE(i)), y: cy - r * Math.cos(AXIS_ANGLE(i)) };
}

/** SVG points attribute for a polygon with one vertex per axis. */
export function polygonPoints(values: readonly number[], cx: number, cy: number, radius: number, max = MAX_SCORE): string {
  return values.map((v, i) => axisPoint(i, v, cx, cy, radius, max)).map((p) => `${fmt(p.x)},${fmt(p.y)}`).join(' ');
}

export const radarValues = (s: Scores): number[] => DIMS.map((d) => s[d]);
