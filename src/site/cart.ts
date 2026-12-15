// Basket rules shared by the cart drawer (Site.astro) and the feature pages that add to it.
// Storage is guarded: a blocked or corrupt localStorage just means an empty basket.
import { MAX_QTY, grinds, productById, unitPrice, weights, type Freq, type Grind, type Weight } from './content';

export const CART_KEY = 'bunn:cart';
/** dispatched on window after a feature page changes the basket, so the drawer redraws */
export const CART_EVENT = 'bn:cart';
const FREQS: Freq[] = [0, 2, 4];

export interface CartLine { pid: string; w: Weight; g: Grind; c: boolean; f: Freq; q: number }

export const lineKey = (l: CartLine) => `${l.pid}|${l.w}|${l.g}|${l.c ? 1 : 0}|${l.f}`;

/** price in fils of one bag on this line, with any subscription discount */
export const unitOfLine = (l: CartLine) => {
  const p = productById(l.pid);
  return p ? unitPrice(p, l.w, l.c, l.f) : 0;
};

/** the same bag at the regular price, used to show what a subscription saves */
export const regularOfLine = (l: CartLine) => {
  const p = productById(l.pid);
  return p ? unitPrice(p, l.w, l.c, 0) : 0;
};

/** keeps only lines that name a real coffee, weight, grind and frequency; caps quantities */
export function parseCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is CartLine => {
      if (!x || typeof x !== 'object') return false;
      const l = x as CartLine;
      return !!productById(String(l.pid)) && weights.includes(l.w) && grinds.includes(l.g) && FREQS.includes(l.f) && Number.isFinite(l.q);
    })
    .map((l) => ({ ...l, c: !!l.c && l.g === 'turkish', q: Math.min(MAX_QTY, Math.max(1, Math.round(l.q))) }));
}

/** adds lines to a basket; an identical line adds to its quantity, never above MAX_QTY */
export function mergeCart(cart: CartLine[], lines: CartLine[]): CartLine[] {
  let next = cart;
  for (const l of lines) {
    const k = lineKey(l);
    const ex = next.find((x) => lineKey(x) === k);
    next = ex
      ? next.map((x) => (x === ex ? { ...x, q: Math.min(MAX_QTY, x.q + l.q) } : x))
      : [...next, { ...l, q: Math.min(MAX_QTY, l.q) }];
  }
  return next;
}

export const cartSubtotal = (cart: CartLine[]) => cart.reduce((sum, l) => sum + unitOfLine(l) * l.q, 0);

export function readCart(): CartLine[] {
  try {
    return parseCart(JSON.parse(window.localStorage.getItem(CART_KEY) ?? 'null'));
  } catch {
    return [];
  }
}

export function writeCart(cart: CartLine[]): boolean {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  }
}
