// Taste quiz matching. Pure functions: no DOM, no storage, no runtime imports from content.ts.
import type { Brew, Roast } from '../../site/content';

export const BREWS = ['espresso', 'filter', 'french', 'turkish'] as const satisfies readonly Brew[];
export const MILKS = ['milk', 'black'] as const;
export const FLAVOURS = ['fruit', 'chocolate', 'nutty'] as const;
export const ROASTS = ['light', 'medium', 'dark'] as const satisfies readonly Roast[];
export const BODIES = ['light', 'medium', 'full'] as const;

export type Milk = (typeof MILKS)[number];
export type Flavour = (typeof FLAVOURS)[number];
export type Body = (typeof BODIES)[number];

export interface Answers {
  brew: Brew;
  milk: Milk;
  flavour: Flavour;
  roast: Roast;
  body: Body;
}

export type Dim = 'acidity' | 'body' | 'sweetness';
export type Reason = 'brew' | 'roast' | Dim | 'closest';

export interface CoffeeProfile {
  id: string;
  roast: Roast;
  brews: readonly Brew[];
  taste: Record<Dim, number>;
}

export interface Match {
  id: string;
  cost: number;
  reasons: Reason[];
}

export const DEFAULT_ANSWERS: Answers = { brew: 'filter', milk: 'black', flavour: 'fruit', roast: 'light', body: 'medium' };

type Target = Partial<Record<Dim, number>>;

// Each answer says which taste levels (1 to 5) it wants. Answers that touch the same
// dimension are simply added together, so a choice never cancels another one out.
const MILK_TARGET: Record<Milk, Target> = { milk: { sweetness: 4, acidity: 2 }, black: { acidity: 4, sweetness: 3 } };
const FLAVOUR_TARGET: Record<Flavour, Target> = {
  fruit: { acidity: 5, sweetness: 3 },
  chocolate: { acidity: 1, sweetness: 4, body: 4 },
  nutty: { acidity: 2, body: 3 },
};
const BODY_TARGET: Record<Body, Target> = { light: { body: 2 }, medium: { body: 3 }, full: { body: 5 } };

const ROAST_LEVEL: Record<Roast, number> = { light: 1, medium: 2, dark: 3 };
const BREW_MISS_COST = 3; // a coffee not sold for your brew method
const ROAST_STEP_COST = 2; // per roast level apart
const CLOSE_TASTE = 1; // a taste level within one point of what you asked for counts as a reason
const MAX_TASTE_REASONS = 2; // keep the explanation short: the two closest taste levels

const targets = (a: Answers): Target[] => [MILK_TARGET[a.milk], FLAVOUR_TARGET[a.flavour], BODY_TARGET[a.body]];

/** Lower cost is a closer match. Reasons explain the match in plain terms. */
export function scoreCoffee(a: Answers, c: CoffeeProfile): Omit<Match, 'id'> {
  let cost = 0;
  const reasons: Reason[] = [];

  if (c.brews.includes(a.brew)) reasons.push('brew');
  else cost += BREW_MISS_COST;

  const gap = Math.abs(ROAST_LEVEL[a.roast] - ROAST_LEVEL[c.roast]);
  cost += gap * ROAST_STEP_COST;
  if (gap === 0) reasons.push('roast');

  const diffs = new Map<Dim, number>();
  for (const target of targets(a)) {
    for (const [dim, want] of Object.entries(target) as [Dim, number][]) {
      const diff = Math.abs(want - c.taste[dim]);
      cost += diff;
      diffs.set(dim, Math.min(diffs.get(dim) ?? Infinity, diff));
    }
  }
  const closest = [...diffs].filter(([, d]) => d <= CLOSE_TASTE).sort((x, y) => x[1] - y[1]);
  reasons.push(...closest.slice(0, MAX_TASTE_REASONS).map(([dim]) => dim));

  return { cost, reasons: reasons.length ? reasons : ['closest'] };
}

/** The best `count` coffees, closest first. Ties go to the id that sorts first, so results never shuffle. */
export function matchCoffees(a: Answers, coffees: readonly CoffeeProfile[], count = 3): Match[] {
  return coffees
    .map((c) => ({ id: c.id, ...scoreCoffee(a, c) }))
    .sort((x, y) => x.cost - y.cost || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))
    .slice(0, count);
}

const pick = <T extends string>(list: readonly T[], v: unknown): T | null =>
  typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T) : null;

/** Validates raw form or URL values. Returns null when anything is missing or unknown. */
export function parseAnswers(raw: Record<string, unknown>): Answers | null {
  const brew = pick(BREWS, raw.brew);
  const milk = pick(MILKS, raw.milk);
  const flavour = pick(FLAVOURS, raw.flavour);
  const roast = pick(ROASTS, raw.roast);
  const body = pick(BODIES, raw.body);
  if (!brew || !milk || !flavour || !roast || !body) return null;
  return { brew, milk, flavour, roast, body };
}
