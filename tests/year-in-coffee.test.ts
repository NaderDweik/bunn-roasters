import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recapFor, SAMPLE, yearChoices } from '../src/features/year-in-coffee/logic';
import type { SavedBag } from '../src/features/bean-clock/logic';
import type { Entry } from '../src/features/tasting-journal/logic';

const bag = (pid: string, roast: string): SavedBag => ({ id: `${pid}-${roast}`, pid, w: '250', g: 'filter', roast, opened: roast, brew: 'filter', perDay: 1 });
const cup = (coffee: string, date: string): Entry => ({ id: `${coffee}-${date}`, coffee, date, note: '', scores: { aroma: 3, acidity: 3, body: 3, sweetness: 3 } });

test('the recap counts only what was saved in that year', () => {
  const bags = [bag('guji', '2026-02-01'), bag('huila', '2025-12-30'), bag('guji', '2026-11-05')];
  const entries = [cup('guji', '2026-03-03'), cup('haraz', '2025-06-01'), cup('haraz', '2026-07-07')];
  const r = recapFor(2026, bags, entries);
  assert.equal(r.hasData, true);
  assert.equal(r.bags, 2);
  assert.equal(r.cups, 2);
  assert.deepEqual(recapFor(2025, bags, entries).bags, 1);
  assert.deepEqual(recapFor(2025, bags, entries).cups, 1);
});

test('origins are grouped and sorted by what was saved from them', () => {
  const bags = [bag('guji', '2026-02-01'), bag('sidama', '2026-02-02'), bag('huila', '2026-03-01')];
  const entries = [cup('haraz', '2026-04-01'), cup('guji', '2026-04-02')];
  const r = recapFor(2026, bags, entries);
  assert.deepEqual(r.origins[0], { origin: 'ethiopia', bags: 2, cups: 1 });
  assert.deepEqual(r.origins.map((o) => o.origin), ['ethiopia', 'colombia', 'yemen']);
});

test('the favourite is the coffee with most cups, and no cups means none', () => {
  const entries = [cup('guji', '2026-01-01'), cup('huila', '2026-01-02'), cup('huila', '2026-01-03')];
  assert.deepEqual(recapFor(2026, [], entries).favourite, { pid: 'huila', cups: 2 });
  assert.equal(recapFor(2026, [bag('guji', '2026-01-01')], []).favourite, null);
});

test('an empty year has no data, and unknown coffees are left out', () => {
  const r = recapFor(2026, [bag('nope', '2026-01-01')], [cup('nope', '2026-01-02')]);
  assert.equal(r.hasData, false);
  assert.equal(r.bags, 0);
  assert.equal(r.cups, 0);
  assert.equal(r.favourite, null);
});

test('the sample is never mistaken for real data', () => {
  assert.equal(recapFor(2026, [], []).hasData, false);
  assert.equal(SAMPLE.hasData, false);
  assert.ok(SAMPLE.bags > 0 && SAMPLE.cups > 0, 'the sample shows a full card');
});

test('the picker offers this year and the one before', () => {
  assert.deepEqual(yearChoices('2026-12-15'), [2026, 2025]);
});
