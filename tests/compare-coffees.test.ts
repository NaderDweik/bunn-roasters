import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products, recipes, unitPrice } from '../src/site/content';
import { cupFils, MAX_COMPARE, parseGrams, pickCup, toggleCompare } from '../src/features/compare-coffees/logic';

const ids = products.map((p) => p.id) as string[];

test('toggleCompare adds up to three coffees and removes one when it is picked again', () => {
  let s: string[] = [];
  s = toggleCompare(s, ids[0], ids);
  s = toggleCompare(s, ids[1], ids);
  s = toggleCompare(s, ids[2], ids);
  assert.equal(s.length, MAX_COMPARE);
  assert.deepEqual(toggleCompare(s, ids[3], ids), s, 'a fourth coffee is refused');
  assert.deepEqual(toggleCompare(s, ids[1], ids), [ids[0], ids[2]], 'picking a selected coffee removes it');
});

test('toggleCompare ignores unknown ids and never repeats a coffee', () => {
  assert.deepEqual(toggleCompare([], 'roaster', ids), []);
  assert.deepEqual(toggleCompare(['guji'], 'guji', ['guji', 'huila']), []);
  assert.equal(toggleCompare([], '__proto__', ids).length, 0);
});

test('toggleCompare does not change the array it is given', () => {
  const s = ['guji'];
  toggleCompare(s, 'huila', ids);
  assert.deepEqual(s, ['guji']);
});

test('parseGrams reads a dose in grams and refuses anything else', () => {
  assert.equal(parseGrams('15 g'), 15);
  assert.equal(parseGrams('7.5 g'), 7.5);
  assert.equal(parseGrams('250 ml'), null);
  assert.equal(parseGrams('—'), null);
  assert.equal(parseGrams(''), null);
});

test('cupFils scales the price per 250 g to the dose and rounds to whole fils', () => {
  assert.equal(cupFils(8000, 15), 480);
  assert.equal(cupFils(8000, 18), 576);
  assert.equal(cupFils(9000, 7), 252);
  assert.equal(cupFils(10000, 0), 0);
});

test('pickCup uses the first brew method with a gram dose', () => {
  const doses: Record<string, string> = { turkish: '—', filter: '15 g' };
  const got = pickCup(['turkish', 'filter', 'french'], 8000, (b) => doses[b]);
  assert.deepEqual(got, { brew: 'filter', grams: 15, fils: 480 });
  assert.equal(pickCup(['turkish'], 8000, (b) => doses[b]), null);
});

test('every real coffee has a cup price from its own recipes', () => {
  for (const p of products) {
    const cup = pickCup(p.brews, unitPrice(p, '250'), (b) => recipes[b as keyof typeof recipes]?.dose);
    assert.ok(cup, `${p.id} has no gram dose`);
    assert.ok(cup.fils > 0 && cup.fils < 2000, `${p.id} cup price ${cup.fils} fils looks wrong`);
  }
});
