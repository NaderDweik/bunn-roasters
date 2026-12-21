// Gift box: three different bags in one box, each priced as on the shop page, added to the real basket.
// Pure functions, no DOM. Prices come from content.ts (unitPrice) and lines are built with cart.ts.
import { products, unitPrice, type Grind, type Weight } from '../../site/content';
import { mergeCart, type CartLine } from '../../site/cart';

export const GIFT_KEY = 'bunn:gift';
export const BOX_SIZE = 3;
/** a box is for a gift, not a bulk order, so bags are 250 g or 500 g */
export const GIFT_WEIGHTS: Weight[] = ['250', '500'];
export const MAX_NOTE = 160;
export const RIBBONS = ['kraft', 'green', 'orange'] as const;
export type Ribbon = (typeof RIBBONS)[number];
export const ribbonColour: Record<Ribbon, string> = { kraft: '#e7d6b8', green: '#5f7134', orange: '#d9531e' };

export interface GiftChoice {
  pids: string[];
  weights: Weight[];
  grind: Grind;
  ribbon: Ribbon;
  message: string;
}
export type GiftProblem = 'count' | 'duplicate' | 'unknown' | 'weight' | 'ribbon' | 'long';

/** collapses spaces and line breaks so a note is one line on the card and in the order */
export const cleanNote = (raw: string) => raw.replace(/\s+/g, ' ').trim();
export const noteLength = (raw: string) => Array.from(cleanNote(raw)).length;

/** the first problem with a choice, or null when it can go in the basket */
export function checkGift(c: GiftChoice): GiftProblem | null {
  if (c.pids.length !== BOX_SIZE || c.weights.length !== BOX_SIZE) return 'count';
  if (new Set(c.pids).size !== BOX_SIZE) return 'duplicate';
  if (c.pids.some((id) => !products.some((p) => p.id === id))) return 'unknown';
  if (c.weights.some((w) => !GIFT_WEIGHTS.includes(w))) return 'weight';
  if (!RIBBONS.includes(c.ribbon)) return 'ribbon';
  if (noteLength(c.message) > MAX_NOTE) return 'long';
  return null;
}

export interface BoxLine { pid: string; w: Weight; fils: number }

/** one line per bag at its regular price, in the order chosen */
export function boxLines(c: GiftChoice): BoxLine[] {
  return c.pids.map((pid, i) => {
    const p = products.find((x) => x.id === pid);
    const w = c.weights[i];
    return { pid, w, fils: p ? unitPrice(p, w) : 0 };
  });
}

export const boxTotal = (lines: BoxLine[]) => lines.reduce((sum, l) => sum + l.fils, 0);
export const boxGrams = (c: GiftChoice) => c.weights.reduce((sum, w) => sum + Number(w), 0);

/** the box as basket lines: one bag each, quantity 1, no subscription */
export const boxCartLines = (c: GiftChoice): CartLine[] =>
  c.pids.map((pid, i) => ({ pid, w: c.weights[i], g: c.grind, c: false, f: 0, q: 1 }));

/** adds the box to a basket; a bag already there goes up by one */
export const addBox = (cart: CartLine[], c: GiftChoice) => mergeCart(cart, boxCartLines(c));

/** reads the saved ribbon and note, ignoring anything that is not what we wrote */
export function parseGift(raw: unknown): { ribbon: Ribbon; message: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as { ribbon?: unknown; message?: unknown };
  const ribbon = RIBBONS.includes(g.ribbon as Ribbon) ? (g.ribbon as Ribbon) : 'kraft';
  const message = typeof g.message === 'string' ? Array.from(cleanNote(g.message)).slice(0, MAX_NOTE).join('') : '';
  return { ribbon, message };
}
