import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products, unitPrice, recipes } from '../src/site/content';
import { pickCup } from '../src/features/compare-coffees/logic';
import { habitSaving, parseCups, parseJD, DAYS_PER_YEAR } from '../src/features/cost-per-cup/logic';

test('parseJD reads dinars with a dot or a comma and returns whole fils', () => {
  assert.equal(parseJD('2.500'), 2500);
  assert.equal(parseJD('2,5'), 2500);
  assert.equal(parseJD(' 1.25 '), 1250);
  assert.equal(parseJD('0.333'), 333);
  assert.equal(parseJD('2.5555'), null, 'more than three decimals is refused');
  assert.equal(parseJD('-1'), null);
  assert.equal(parseJD('abc'), null);
  assert.equal(parseJD('60'), null, 'a drink above 50 JD is treated as a typo');
  assert.equal(parseJD(undefined), null);
});

test('parseCups accepts whole numbers from 1 to 20', () => {
  assert.equal(parseCups('1'), 1);
  assert.equal(parseCups('20'), 20);
  assert.equal(parseCups('0'), null);
  assert.equal(parseCups('21'), null);
  assert.equal(parseCups('2.5'), null);
  assert.equal(parseCups(''), null);
});

test('habitSaving multiplies the cup saving up to a month and a year', () => {
  const s = habitSaving({ cafeFils: 2000, cupsPerDay: 2, homeFils: 500 });
  assert.equal(s.perCup, 1500);
  assert.equal(s.perDay, 3000);
  assert.equal(s.perMonth, 90000);
  assert.equal(s.perYear, 3000 * DAYS_PER_YEAR);
});

test('a month can be given its own number of days', () => {
  assert.equal(habitSaving({ cafeFils: 1000, cupsPerDay: 1, homeFils: 0 }, 28).perMonth, 28000);
});

test('when home costs more the saving is negative, not hidden', () => {
  const s = habitSaving({ cafeFils: 800, cupsPerDay: 1, homeFils: 1200 });
  assert.equal(s.perCup, -400);
  assert.ok(s.perYear < 0);
});

test('every real coffee gives a home cup that costs less than a 2 JD cafe drink', () => {
  for (const p of products) {
    const cup = pickCup(p.brews, unitPrice(p, '250'), (b) => recipes[b as keyof typeof recipes]?.dose);
    assert.ok(cup);
    assert.ok(habitSaving({ cafeFils: 2000, cupsPerDay: 1, homeFils: cup.fils }).perCup > 0, p.id);
  }
});
