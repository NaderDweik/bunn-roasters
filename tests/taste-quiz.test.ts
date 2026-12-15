import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../src/site/content';
import { matchCoffees, parseAnswers, scoreCoffee, DEFAULT_ANSWERS, type Answers, type CoffeeProfile } from '../src/features/taste-quiz/logic';

const real: CoffeeProfile[] = products.map((p) => ({ id: p.id, roast: p.roast, brews: p.brews, taste: p.taste }));
const base: Answers = { brew: 'filter', milk: 'black', flavour: 'fruit', roast: 'light', body: 'medium' };
const profile = (id: string, over: Partial<CoffeeProfile> = {}): CoffeeProfile => ({
  id,
  roast: 'light',
  brews: ['filter'],
  taste: { acidity: 3, body: 3, sweetness: 3 },
  ...over,
});

test('returns three different coffees, closest first', () => {
  const matches = matchCoffees(base, real);
  assert.equal(matches.length, 3);
  assert.equal(new Set(matches.map((m) => m.id)).size, 3);
  for (let i = 1; i < matches.length; i++) assert.ok(matches[i - 1].cost <= matches[i].cost);
});

test('a light, fruity filter drinker gets a light filter coffee first', () => {
  const top = matchCoffees(base, real)[0];
  const picked = real.find((c) => c.id === top.id)!;
  assert.equal(picked.roast, 'light');
  assert.ok(picked.brews.includes('filter'));
});

test('a chocolate, full-bodied espresso drinker gets a full-bodied espresso coffee first', () => {
  const a: Answers = { brew: 'espresso', milk: 'milk', flavour: 'chocolate', roast: 'dark', body: 'full' };
  const top = real.find((c) => c.id === matchCoffees(a, real)[0].id)!;
  assert.ok(top.brews.includes('espresso'));
  assert.ok(top.taste.body >= 4);
});

test('ties break by id, so the same answers always give the same order', () => {
  const twins = [profile('zeta'), profile('alpha')];
  assert.deepEqual(matchCoffees(base, twins, 2).map((m) => m.id), ['alpha', 'zeta']);
  assert.deepEqual(matchCoffees(base, [...twins].reverse(), 2).map((m) => m.id), ['alpha', 'zeta']);
});

test('a coffee not sold for the chosen brew costs more and does not claim the brew reason', () => {
  const sold = scoreCoffee(base, profile('a', { brews: ['filter'] }));
  const notSold = scoreCoffee(base, profile('b', { brews: ['espresso'] }));
  assert.ok(notSold.cost > sold.cost);
  assert.ok(sold.reasons.includes('brew'));
  assert.ok(!notSold.reasons.includes('brew'));
});

test('a dark roast preference prefers the dark coffee when everything else is equal', () => {
  const a: Answers = { ...base, roast: 'dark' };
  const light = profile('light', { roast: 'light' });
  const dark = profile('dark', { roast: 'dark' });
  assert.deepEqual(matchCoffees(a, [light, dark], 2).map((m) => m.id), ['dark', 'light']);
});

test('each match explains itself, with at most two taste reasons', () => {
  const allowed = new Set(['brew', 'roast', 'acidity', 'sweetness', 'body', 'closest']);
  for (const m of matchCoffees(DEFAULT_ANSWERS, real)) {
    assert.ok(m.reasons.length >= 1, `${m.id} has no reason`);
    assert.ok(m.reasons.every((r) => allowed.has(r)), `${m.id} has an unknown reason`);
    assert.ok(m.reasons.filter((r) => !['brew', 'roast', 'closest'].includes(r)).length <= 2);
  }
});

test('a coffee far from every answer still gets a reason', () => {
  const far = profile('far', { roast: 'dark', brews: ['turkish'], taste: { acidity: 1, body: 1, sweetness: 1 } });
  const s = scoreCoffee({ brew: 'filter', milk: 'black', flavour: 'fruit', roast: 'light', body: 'full' }, far);
  assert.ok(s.reasons.length >= 1);
});

test('parseAnswers accepts a complete set and rejects missing or unknown values', () => {
  const ok = { brew: 'french', milk: 'milk', flavour: 'nutty', roast: 'medium', body: 'light' };
  assert.deepEqual(parseAnswers(ok), { brew: 'french', milk: 'milk', flavour: 'nutty', roast: 'medium', body: 'light' });
  assert.equal(parseAnswers({ ...ok, brew: 'latte' }), null);
  assert.equal(parseAnswers({ ...ok, roast: 'toasted' }), null);
  assert.equal(parseAnswers({ ...ok, body: undefined }), null);
  assert.equal(parseAnswers({ ...ok, milk: ['milk'] }), null);
  assert.equal(parseAnswers({}), null);
});
