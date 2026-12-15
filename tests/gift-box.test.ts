import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products, unitPrice, MAX_QTY } from '../src/site/content';
import { mergeCart, parseCart, cartSubtotal, type CartLine } from '../src/site/cart';
import { addBox, boxCartLines, boxLines, boxTotal, checkGift, cleanNote, noteLength, parseGift, MAX_NOTE, type GiftChoice } from '../src/features/gift-box/logic';

const box = (over: Partial<GiftChoice> = {}): GiftChoice => ({
  pids: ['weibdeh', 'guji', 'cerrado'],
  weights: ['250', '250', '250'],
  grind: 'filter',
  ribbon: 'kraft',
  message: '',
  ...over,
});

test('a box needs three different coffees from the shop', () => {
  assert.equal(checkGift(box()), null);
  assert.equal(checkGift(box({ pids: ['weibdeh', 'weibdeh', 'guji'] })), 'duplicate');
  assert.equal(checkGift(box({ pids: ['weibdeh', 'guji'] })), 'count');
  assert.equal(checkGift(box({ pids: ['weibdeh', 'guji', 'roaster'] })), 'unknown', 'the subscription pseudo-coffee is not a bag');
  assert.equal(checkGift(box({ pids: ['weibdeh', 'guji', 'nope'] })), 'unknown');
});

test('bags come in 250 g or 500 g, and the ribbon must be one we sell', () => {
  assert.equal(checkGift(box({ weights: ['250', '500', '500'] })), null);
  assert.equal(checkGift(box({ weights: ['250', '1000', '250'] })), 'weight', 'a 1 kg bag is too heavy for a gift');
  assert.equal(checkGift(box({ ribbon: 'pink' as GiftChoice['ribbon'] })), 'ribbon');
});

test('each bag is priced as on the shop page, and the box is the sum of its bags', () => {
  const weibdeh = products.find((p) => p.id === 'weibdeh')!;
  const lines = boxLines(box({ weights: ['500', '250', '250'] }));
  assert.equal(lines[0].fils, unitPrice(weibdeh, '500'));
  assert.equal(lines[0].fils, 15250, '8.000 JD x 1.9 rounded to the nearest 250 fils');
  assert.equal(boxTotal(lines), 15250 + unitPrice(products.find((p) => p.id === 'guji')!, '250') + unitPrice(products.find((p) => p.id === 'cerrado')!, '250'));
});

test('the box goes into the basket as three bags at quantity one with no subscription', () => {
  const lines = boxCartLines(box({ grind: 'french' }));
  assert.equal(lines.length, 3);
  for (const l of lines) {
    assert.equal(l.q, 1);
    assert.equal(l.f, 0);
    assert.equal(l.c, false);
    assert.equal(l.g, 'french');
  }
  const basket = addBox([], box());
  assert.equal(cartSubtotal(basket), boxTotal(boxLines(box())), 'the basket subtotal equals the box price');
});

test('adding the same box twice adds to the quantities, and never above the cap', () => {
  let basket: CartLine[] = addBox([], box());
  basket = addBox(basket, box());
  assert.ok(basket.every((l) => l.q === 2));
  assert.equal(basket.length, 3, 'no duplicate lines');
  let big: CartLine[] = [];
  for (let i = 0; i < MAX_QTY + 3; i++) big = addBox(big, box());
  assert.ok(big.every((l) => l.q === MAX_QTY));
});

test('a note is one line, counts Arabic letters once, and is limited to 160 characters', () => {
  assert.equal(cleanNote('  Happy\n\nbirthday   Sara '), 'Happy birthday Sara');
  assert.equal(noteLength('كل عام وأنت بخير'), 16);
  assert.equal(checkGift(box({ message: 'a'.repeat(MAX_NOTE) })), null);
  assert.equal(checkGift(box({ message: 'a'.repeat(MAX_NOTE + 1) })), 'long');
  assert.equal(checkGift(box({ message: `   ${'a'.repeat(MAX_NOTE)}   ` })), null, 'spaces around the note do not count');
});

test('a saved note is read back only when it is the shape we wrote', () => {
  assert.equal(parseGift(null), null);
  assert.equal(parseGift('junk'), null);
  assert.deepEqual(parseGift({ ribbon: 'green', message: ' hi  there ' }), { ribbon: 'green', message: 'hi there' });
  assert.deepEqual(parseGift({ ribbon: 'pink', message: 5 }), { ribbon: 'kraft', message: '' });
  assert.equal(parseGift({ message: 'x'.repeat(400) })!.message.length, MAX_NOTE);
});

test('a basket read from storage drops lines it cannot price', () => {
  const kept = parseCart([
    { pid: 'guji', w: '250', g: 'filter', c: true, f: 0, q: 3 },
    { pid: 'nope', w: '250', g: 'filter', c: false, f: 0, q: 1 },
    { pid: 'guji', w: '2kg', g: 'filter', c: false, f: 0, q: 1 },
    { pid: 'guji', w: '250', g: 'filter', c: false, f: 3, q: 1 },
    null,
  ]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].c, false, 'cardamom only applies to turkish grind');
  assert.equal(parseCart('not an array').length, 0);
});

test('mergeCart keeps lines distinct by weight and grind', () => {
  const a: CartLine = { pid: 'guji', w: '250', g: 'filter', c: false, f: 0, q: 1 };
  const b: CartLine = { ...a, w: '500' };
  assert.equal(mergeCart([a], [b]).length, 2);
  assert.equal(mergeCart([a], [a]).length, 1);
});
