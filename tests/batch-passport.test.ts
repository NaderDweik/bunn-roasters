import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeFor, cupScore, harvestOn, passportFor, readCode } from '../src/features/batch-passport/logic';
import type { Entry } from '../src/features/tasting-journal/logic';
import { PEAK_END, REST_DAYS } from '../src/site/content';
import { addDays } from '../src/features/bean-clock/logic';

const TODAY = '2026-12-15';
const cup = (coffee: string, s: [number, number, number, number]): Entry => ({
  id: `${coffee}-${s.join('')}`, coffee, date: TODAY, note: '',
  scores: { aroma: s[0], acidity: s[1], body: s[2], sweetness: s[3] },
});

test('codeFor writes the coffee in capitals and the roast day as YYMMDD', () => {
  assert.equal(codeFor('guji', '2026-12-01'), 'GUJI-261201');
  assert.equal(codeFor('weibdeh', '2025-01-09'), 'WEIBDEH-250109');
});

test('readCode accepts what codeFor writes, in any case and with spaces', () => {
  assert.deepEqual(readCode('GUJI-261201', TODAY), { ok: true, pid: 'guji', roast: '2026-12-01' });
  assert.deepEqual(readCode('  guji 261201 ', TODAY), { ok: true, pid: 'guji', roast: '2026-12-01' });
});

test('readCode names the first problem with a code', () => {
  assert.deepEqual(readCode('', TODAY), { ok: false, why: 'format' });
  assert.deepEqual(readCode('GUJI-2612011', TODAY), { ok: false, why: 'format' });
  assert.deepEqual(readCode('<b>GUJI</b>-261201', TODAY), { ok: false, why: 'format' });
  assert.deepEqual(readCode('NOPE-261201', TODAY), { ok: false, why: 'coffee' });
  assert.deepEqual(readCode('GUJI-261332', TODAY), { ok: false, why: 'date' }, 'month 13');
  assert.deepEqual(readCode('GUJI-270229', TODAY), { ok: false, why: 'date' }, '2027 is not a leap year');
  assert.deepEqual(readCode('GUJI-261216', TODAY), { ok: false, why: 'future' }, 'tomorrow is not roasted yet');
  assert.deepEqual(readCode('GUJI-261215', TODAY), { ok: true, pid: 'guji', roast: '2026-12-15' }, 'roasted today is fine');
  assert.deepEqual(readCode('GUJI-250101', TODAY), { ok: false, why: 'old' }, 'more than a year old');
});

test('harvest is the last harvest month on or before the roast day', () => {
  assert.equal(harvestOn('guji', '2026-12-01'), '2026-11-01', 'Guji is picked in November');
  assert.equal(harvestOn('guji', '2026-10-20'), '2025-11-01', 'before this year\'s harvest, use last year');
  assert.equal(harvestOn('antigua', '2026-03-05'), '2026-01-01');
});

test('a passport stamps only what the batch has reached', () => {
  const roast = '2026-12-01';
  const at = (day: string) => passportFor('guji', roast, day, null);
  assert.deepEqual(at(addDays(roast, 1)).stamps, ['roasted']);
  assert.equal(at(addDays(roast, 1)).stage, 'resting');
  assert.deepEqual(at(addDays(roast, REST_DAYS)).stamps, ['roasted', 'rested', 'peak']);
  assert.equal(at(addDays(roast, PEAK_END)).stage, 'best');
  assert.equal(at(addDays(roast, PEAK_END + 1)).stage, 'past');
  assert.deepEqual(at(addDays(roast, PEAK_END + 1)).stamps, ['roasted', 'rested']);
  assert.equal(at(roast).restUntil, addDays(roast, REST_DAYS));
  assert.equal(at(roast).code, 'GUJI-261201');
});

test('cup score averages the visitor\'s own cups of that coffee only', () => {
  const entries = [cup('guji', [5, 5, 4, 4]), cup('guji', [4, 3, 3, 4]), cup('huila', [1, 1, 1, 1])];
  assert.deepEqual(cupScore(entries, 'guji'), { cups: 2, score: 4 }, '(18/4 + 14/4) / 2 = 4');
  assert.deepEqual(cupScore(entries, 'antigua'), { cups: 0, score: null });
});

test('one-decimal rounding of the cup score', () => {
  const entries = [cup('guji', [5, 5, 5, 4]), cup('guji', [4, 4, 4, 4]), cup('guji', [4, 4, 4, 4])];
  assert.equal(cupScore(entries, 'guji').score, 4.3, 'the mean is 4.25, which rounds up');
});

test('a passport with no saved journal shows no cups and no cup stamp', () => {
  const p = passportFor('guji', '2026-12-01', TODAY, 'not json at all');
  assert.equal(p.cups, 0);
  assert.equal(p.cupScore, null);
  assert.ok(!p.stamps.includes('cupped'));
});
