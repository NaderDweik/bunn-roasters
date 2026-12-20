// Cost-per-cup calculator: a cafe habit against brewing at home. Money in whole fils. Pure functions, no DOM.
// The cost of a home cup comes from compare-coffees (cupFils via pickCup), so both pages agree.

export const DAYS_PER_MONTH = 30;
export const DAYS_PER_YEAR = 365;
const MAX_CAFE_FILS = 50000; // 50 JD a drink is more than any real cafe charges; anything above is a typo
const MAX_CUPS = 20;

export interface Habit {
  cafeFils: number; // price of one cafe drink
  cupsPerDay: number;
  homeFils: number; // cost of one cup brewed at home
}

export interface Saving {
  perCup: number;
  perDay: number;
  perMonth: number;
  perYear: number;
}

/** Reads a price in dinars typed with a dot or a comma ("2.500", "2,5") and returns whole fils, or null. */
export function parseJD(raw: unknown): number | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,3})?$/.test(t)) return null;
  const fils = Math.round(Number(t) * 1000);
  return fils <= MAX_CAFE_FILS ? fils : null;
}

/** Whole cups per day from 1 to 20, or null. */
export function parseCups(raw: unknown): number | null {
  const n = typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw) : null;
  return n !== null && n >= 1 && n <= MAX_CUPS ? n : null;
}

/** The saving on every cup, and what it adds up to over a month and a year. Negative means home costs more. */
export function habitSaving(h: Habit, days = DAYS_PER_MONTH): Saving {
  const perCup = h.cafeFils - h.homeFils;
  const perDay = perCup * h.cupsPerDay;
  return { perCup, perDay, perMonth: perDay * days, perYear: perDay * DAYS_PER_YEAR };
}
