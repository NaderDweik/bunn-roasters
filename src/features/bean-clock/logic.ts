// Bean clock: when a bag peaks, how long it lasts at your pace, and when to reorder. Pure functions, no DOM.
// Calendar days are 'YYYY-MM-DD' strings in local time. Day counts use UTC arithmetic so daylight saving never shifts a day.
import { PEAK_END, REST_DAYS, recipes, type Brew, type Grind, type Weight } from '../../site/content';

export const BEAN_KEY = 'bunn:bags';
export const MAX_BAGS = 6;
export const MAX_PER_DAY = 10;
/** a roast date older than this is a typing slip, not a bag someone still has */
export const MAX_AGE_DAYS = 365;
/** order one day before the bag runs out: the site delivers next day outside Weibdeh */
export const REORDER_LEAD_DAYS = 1;
const DAY_MS = 86400000;

export interface BagInput {
  pid: string;
  w: Weight;
  g: Grind;
  roast: string;
  opened: string;
  brew: Brew;
  perDay: number;
}
export interface SavedBag extends BagInput { id: string }
export interface Plan {
  bestFrom: string;
  bestUntil: string;
  runsOut: string;
  reorderBy: string;
  daysPerBag: number;
  /** days the bag is past its best before it runs out; 0 when it is used up at peak */
  pastDays: number;
}
export type Phase = 'resting' | 'best' | 'past' | 'empty';
export type BagProblem = 'pid' | 'weight' | 'grind' | 'brew' | 'roast' | 'roastFuture' | 'opened' | 'perDay';

/** a real calendar date written as YYYY-MM-DD */
export function isDay(s: unknown): s is string {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** whole days since 1970 for a calendar day; differences between two days are exact */
export const dayNumber = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
};

/** the calendar day `n` days after `s`, as YYYY-MM-DD */
export function addDays(s: string, n: number): string {
  const t = new Date(dayNumber(s) * DAY_MS + n * DAY_MS);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** the calendar day in local time, which is what a visitor means by today */
export const dayOf = (date: Date) => {
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** grams of coffee a day at this method and number of brews, from the recipes on the site */
export const gramsPerDay = (brew: Brew, perDay: number) => parseFloat(recipes[brew].dose) * perDay;

/** the dates for one bag: when it is best, when it runs out, and when to order the next */
export function bagPlan(b: Pick<BagInput, 'w' | 'roast' | 'opened' | 'brew' | 'perDay'>): Plan {
  const daysPerBag = Math.floor(Number(b.w) / gramsPerDay(b.brew, b.perDay));
  const runsOut = addDays(b.opened, daysPerBag);
  const bestUntil = addDays(b.roast, PEAK_END);
  const lastUse = addDays(runsOut, -1);
  return {
    bestFrom: addDays(b.roast, REST_DAYS),
    bestUntil,
    runsOut,
    reorderBy: addDays(runsOut, -REORDER_LEAD_DAYS),
    daysPerBag,
    pastDays: Math.max(0, dayNumber(lastUse) - dayNumber(bestUntil)),
  };
}

/** where the bag is today */
export function phaseOn(plan: Plan, today: string): Phase {
  if (dayNumber(today) >= dayNumber(plan.runsOut)) return 'empty';
  if (dayNumber(today) < dayNumber(plan.bestFrom)) return 'resting';
  if (dayNumber(today) <= dayNumber(plan.bestUntil)) return 'best';
  return 'past';
}

/** the first problem with a bag as entered, or null */
export function checkBag(b: Partial<BagInput>, today: string): BagProblem | null {
  if (typeof b.pid !== 'string' || !b.pid) return 'pid';
  if (!['250', '500', '1000'].includes(String(b.w))) return 'weight';
  if (!b.g) return 'grind';
  if (!b.brew || !(b.brew in recipes)) return 'brew';
  if (!isDay(b.roast)) return 'roast';
  if (dayNumber(b.roast) > dayNumber(today)) return 'roastFuture';
  if (dayNumber(today) - dayNumber(b.roast) > MAX_AGE_DAYS) return 'roast';
  if (!isDay(b.opened) || dayNumber(b.opened) < dayNumber(b.roast)) return 'opened';
  if (!Number.isInteger(b.perDay) || (b.perDay as number) < 1 || (b.perDay as number) > MAX_PER_DAY) return 'perDay';
  return null;
}

/** saved bags, ignoring anything that is not a bag we wrote */
export function parseBags(raw: unknown, today: string): SavedBag[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is SavedBag => {
      if (!x || typeof x !== 'object') return false;
      const b = x as SavedBag;
      return typeof b.id === 'string' && checkBag(b, today) === null;
    })
    .slice(0, MAX_BAGS);
}
