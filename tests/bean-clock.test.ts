import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, bagPlan, checkBag, dayNumber, dayOf, gramsPerDay, isDay, parseBags, phaseOn, REORDER_LEAD_DAYS } from '../src/features/bean-clock/logic';
import { PEAK_END, REST_DAYS } from '../src/site/content';

const bag = { pid: 'guji', w: '250' as const, g: 'filter' as const, roast: '2026-12-01', opened: '2026-12-10', brew: 'filter' as const, perDay: 2 };

test('isDay accepts real calendar dates only', () => {
  assert.equal(isDay('2026-12-15'), true);
  assert.equal(isDay('2028-02-29'), true, '2028 is a leap year');
  assert.equal(isDay('2026-02-29'), false);
  assert.equal(isDay('2026-2-1'), false);
  assert.equal(isDay('15/12/2026'), false);
  assert.equal(isDay(undefined), false);
});

test('addDays moves across month, year and leap-day boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(addDays('2026-12-15', 0), '2026-12-15');
});

test('dayNumber counts whole days, so a spring-forward week is exactly seven', () => {
  assert.equal(dayNumber('2026-03-29') - dayNumber('2026-03-22'), 7);
  assert.equal(dayNumber('2028-03-01') - dayNumber('2028-02-28'), 2);
});

test('dayOf reads the local calendar day, not the UTC one', () => {
  assert.equal(dayOf(new Date(2026, 11, 15, 23, 59)), '2026-12-15');
  assert.equal(dayOf(new Date(2026, 0, 1, 0, 5)), '2026-01-01');
});

test('grams per day come from the site recipes', () => {
  assert.equal(gramsPerDay('filter', 2), 30, 'two filter cups use 15 g each');
  assert.equal(gramsPerDay('espresso', 3), 54);
});

test('a 250 g filter bag at two cups a day lasts eight days and peaks on the site dates', () => {
  const p = bagPlan(bag);
  assert.equal(p.daysPerBag, 8, '250 / 30 rounds down to whole days');
  assert.equal(p.runsOut, '2026-12-18', 'opened the 10th, last cup on the 17th');
  assert.equal(p.bestFrom, addDays('2026-12-01', REST_DAYS));
  assert.equal(p.bestUntil, addDays('2026-12-01', PEAK_END));
  assert.equal(p.reorderBy, addDays(p.runsOut, -REORDER_LEAD_DAYS));
  assert.equal(p.pastDays, 0, 'used up well inside the peak window');
});

test('a big bag of a slow brew runs past its best, and the plan says for how long', () => {
  const p = bagPlan({ ...bag, w: '1000', brew: 'turkish', perDay: 1, opened: '2026-12-01' });
  assert.equal(p.daysPerBag, 142);
  assert.equal(p.pastDays, dayNumber(addDays(p.runsOut, -1)) - dayNumber(p.bestUntil));
  assert.ok(p.pastDays > 100);
});

test('the phase changes exactly on the rest, peak and run-out days', () => {
  const p = bagPlan({ ...bag, w: '1000', brew: 'turkish', perDay: 1, opened: '2026-12-01' });
  assert.equal(phaseOn(p, addDays(p.bestFrom, -1)), 'resting');
  assert.equal(phaseOn(p, p.bestFrom), 'best');
  assert.equal(phaseOn(p, p.bestUntil), 'best');
  assert.equal(phaseOn(p, addDays(p.bestUntil, 1)), 'past');
  assert.equal(phaseOn(p, addDays(p.runsOut, -1)), 'past');
  assert.equal(phaseOn(p, p.runsOut), 'empty');
});

test('a bag entered with a future roast date, an opening before the roast, or a bad pace is refused', () => {
  const today = '2026-12-15';
  assert.equal(checkBag({ ...bag, opened: '2026-12-15' }, today), null);
  assert.equal(checkBag({ ...bag, roast: '2026-12-20' }, today), 'roastFuture');
  assert.equal(checkBag({ ...bag, opened: '2026-11-30' }, today), 'opened');
  assert.equal(checkBag({ ...bag, roast: '2026-02-30' }, today), 'roast');
  assert.equal(checkBag({ ...bag, roast: '1999-01-01', opened: '1999-01-02' }, today), 'roast', 'a roast date years back is a typing slip');
  assert.equal(checkBag({ ...bag, perDay: 0 }, today), 'perDay');
  assert.equal(checkBag({ ...bag, perDay: 2.5 }, today), 'perDay');
  assert.equal(checkBag({ ...bag, perDay: 11 }, today), 'perDay');
  assert.equal(checkBag({ ...bag, w: '2000' as '250' }, today), 'weight');
  assert.equal(checkBag({ ...bag, brew: 'cold' as 'filter' }, today), 'brew');
});

test('saved bags that do not pass the same checks are dropped', () => {
  const today = '2026-12-15';
  const good = { id: 'a', ...bag };
  const kept = parseBags([good, { id: 'b', ...bag, roast: 'soon' }, 'junk', { ...good, id: 7 }], today);
  assert.deepEqual(kept.map((b) => b.id), ['a']);
  assert.equal(parseBags({ not: 'a list' }, today).length, 0);
});
