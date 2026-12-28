// Batch passport: read a batch code (COFFEE-YYMMDD), work out the dates, stamps and cup score. Pure functions, no DOM.
import { PEAK_END, REST_DAYS, products, type Origin, type Process, type ProductId, type Roast } from '../../site/content';
import { addDays, dayNumber, isDay, MAX_AGE_DAYS } from '../bean-clock/logic';
import { parseEntries, type Entry } from '../tasting-journal/logic';

/** the month (1-12) each coffee is usually picked: the harvest shown on its passport */
export const HARVEST_MONTH: Record<ProductId, number> = {
  weibdeh: 10, guji: 11, sidama: 11, haraz: 8, qahwa: 8, huila: 10, cerrado: 6, nyeri: 11, antigua: 1, gayo: 10,
};

/** the tasting journal's storage key, read here only (the journal owns it) */
export const JOURNAL_KEY = 'bn-journal';

export const CODE_RE = /^([a-z]+)-?(\d{2})(\d{2})(\d{2})$/i;

/** the code printed on a bag: coffee id in capitals, then the roast day as YYMMDD */
export const codeFor = (pid: string, roast: string) => `${pid.toUpperCase()}-${roast.slice(2, 4)}${roast.slice(5, 7)}${roast.slice(8, 10)}`;

export type CodeProblem = 'format' | 'coffee' | 'date' | 'future' | 'old';
export type Read = { ok: true; pid: ProductId; roast: string } | { ok: false; why: CodeProblem };

/** Reads a typed or tapped code. Spaces and case do not matter; the roast day cannot be in the future or over a year old. */
export function readCode(raw: string, today: string): Read {
  const m = CODE_RE.exec(raw.trim().replace(/\s+/g, ''));
  if (!m) return { ok: false, why: 'format' };
  const pid = products.find((p) => p.id === m[1].toLowerCase())?.id;
  if (!pid) return { ok: false, why: 'coffee' };
  const roast = `20${m[2]}-${m[3]}-${m[4]}`;
  if (!isDay(roast)) return { ok: false, why: 'date' };
  if (dayNumber(roast) > dayNumber(today)) return { ok: false, why: 'future' };
  if (dayNumber(today) - dayNumber(roast) > MAX_AGE_DAYS) return { ok: false, why: 'old' };
  return { ok: true, pid, roast };
}

/** the first day of the most recent harvest month on or before the roast day */
export function harvestOn(pid: ProductId, roast: string): string {
  const y = Number(roast.slice(0, 4));
  const month = HARVEST_MONTH[pid];
  const start = `${y}-${String(month).padStart(2, '0')}-01`;
  return dayNumber(start) <= dayNumber(roast) ? start : `${y - 1}-${String(month).padStart(2, '0')}-01`;
}

export type Stage = 'resting' | 'best' | 'past';
export type Stamp = 'roasted' | 'rested' | 'peak' | 'cupped';

export interface Passport {
  pid: ProductId;
  code: string;
  roast: string;
  origin: Origin;
  process: Process;
  roastLevel: Roast;
  altitude: string;
  harvest: string;
  restUntil: string;
  bestUntil: string;
  stage: Stage;
  cups: number;
  cupScore: number | null;
  stamps: Stamp[];
}

/** the average of a visitor's own cups of this coffee, out of 5, to one decimal; null with no cups */
export function cupScore(entries: readonly Entry[], pid: string): { cups: number; score: number | null } {
  const mine = entries.filter((e) => e.coffee === pid);
  if (!mine.length) return { cups: 0, score: null };
  const total = mine.reduce((sum, e) => sum + (e.scores.aroma + e.scores.acidity + e.scores.body + e.scores.sweetness) / 4, 0);
  return { cups: mine.length, score: Math.round((total / mine.length) * 10) / 10 };
}

/** the passport for a batch on a given day. The journal is read from the raw saved text, so bad data counts as no cups. */
export function passportFor(pid: ProductId, roast: string, today: string, journalRaw: unknown): Passport {
  const p = products.find((x) => x.id === pid)!;
  const restUntil = addDays(roast, REST_DAYS);
  const bestUntil = addDays(roast, PEAK_END);
  const stage: Stage = dayNumber(today) < dayNumber(restUntil) ? 'resting' : dayNumber(today) <= dayNumber(bestUntil) ? 'best' : 'past';
  const { cups, score } = cupScore(parseEntries(journalRaw, products.map((x) => x.id)), pid);
  const stamps: Stamp[] = ['roasted'];
  if (stage !== 'resting') stamps.push('rested');
  if (stage === 'best') stamps.push('peak');
  if (cups > 0) stamps.push('cupped');
  return {
    pid, code: codeFor(pid, roast), roast, origin: p.origin, process: p.process, roastLevel: p.roast, altitude: p.altitude,
    harvest: harvestOn(pid, roast), restUntil, bestUntil, stage, cups, cupScore: score, stamps,
  };
}
