// Year in coffee: what a visitor really saved in one calendar year (bags roasted, origins, cups), as numbers for the card. Pure, no DOM.
import { products, type Origin, type ProductId } from '../../site/content';
import type { SavedBag } from '../bean-clock/logic';
import type { Entry } from '../tasting-journal/logic';

export interface OriginCount { origin: Origin; bags: number; cups: number }
export interface Recap {
  year: number;
  /** false when nothing was saved that year: the card then shows a labelled sample */
  hasData: boolean;
  bags: number;
  cups: number;
  /** origins with what was saved from them, most first */
  origins: OriginCount[];
  favourite: { pid: ProductId; cups: number } | null;
}

const originOf = (pid: string): Origin | null => products.find((p) => p.id === pid)?.origin ?? null;
const inYear = (day: string, year: number) => day.startsWith(`${year}-`);

/** the year's recap from saved bags (by roast day) and journal entries (by tasting day). Unknown coffees are left out. */
export function recapFor(year: number, bags: readonly SavedBag[], entries: readonly Entry[]): Recap {
  const byOrigin = new Map<Origin, OriginCount>();
  const slot = (o: Origin) => {
    if (!byOrigin.has(o)) byOrigin.set(o, { origin: o, bags: 0, cups: 0 });
    return byOrigin.get(o)!;
  };
  const yearBags = bags.filter((b) => inYear(b.roast, year));
  const yearCups = entries.filter((e) => inYear(e.date, year) && originOf(e.coffee) !== null);
  yearBags.forEach((b) => { const o = originOf(b.pid); if (o) slot(o).bags++; });
  yearCups.forEach((e) => slot(originOf(e.coffee)!).cups++);
  const perCoffee = new Map<ProductId, number>();
  yearCups.forEach((e) => perCoffee.set(e.coffee as ProductId, (perCoffee.get(e.coffee as ProductId) ?? 0) + 1));
  let favourite: Recap['favourite'] = null;
  perCoffee.forEach((cups, pid) => {
    if (!favourite || cups > favourite.cups) favourite = { pid, cups };
  });
  const origins = [...byOrigin.values()].sort((a, b) => b.bags + b.cups - (a.bags + a.cups) || a.origin.localeCompare(b.origin));
  const bagCount = yearBags.filter((b) => originOf(b.pid) !== null).length;
  return { year, hasData: bagCount + yearCups.length > 0, bags: bagCount, cups: yearCups.length, origins, favourite };
}

/** the sample the card shows when a year is empty: labelled as an example everywhere it appears */
export const SAMPLE: Omit<Recap, 'year'> = {
  hasData: false,
  bags: 6,
  cups: 14,
  origins: [
    { origin: 'ethiopia', bags: 2, cups: 5 },
    { origin: 'colombia', bags: 2, cups: 4 },
    { origin: 'yemen', bags: 1, cups: 3 },
    { origin: 'blend', bags: 1, cups: 2 },
  ],
  favourite: { pid: 'guji', cups: 5 },
};

/** the years a visitor can pick: this year and the one before */
export const yearChoices = (today: string): [number, number] => {
  const y = Number(today.slice(0, 4));
  return [y, y - 1];
};
