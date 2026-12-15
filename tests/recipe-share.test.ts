import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRecipe, decodeRecipe, defaultRecipe, encodeRecipe, fromBase64Url, phaseAt, poredAt, secondsOf, toBase64Url, type Recipe } from '../src/features/recipe-share/logic';

const pour: Recipe = { brew: 'filter', dose: 15, water: 250, pours: [{ at: 0, to: 40 }, { at: 45, to: 150 }, { at: 90, to: 250 }], end: 180, name: 'Sunday V60', note: 'Grind a notch finer' };

test('a recipe survives the link and comes back the same', () => {
  const back = decodeRecipe(encodeRecipe(pour));
  assert.deepEqual(back, pour);
});

test('Arabic names and notes survive the link', () => {
  const r = { ...pour, name: 'قهوة الجمعة', note: 'طحنة أنعم قليلاً' };
  assert.deepEqual(decodeRecipe(encodeRecipe(r)), r);
  assert.match(encodeRecipe(r), /^[A-Za-z0-9_-]+$/, 'base64url only, no padding or symbols');
});

test('a broken or foreign link gives nothing, never a crash', () => {
  assert.equal(decodeRecipe(''), null);
  assert.equal(decodeRecipe('not base64!'), null);
  assert.equal(decodeRecipe(toBase64Url('not json')), null);
  assert.equal(decodeRecipe(toBase64Url('[1,2,3]')), null);
  assert.equal(decodeRecipe('A'.repeat(2049)), null, 'over 2 KB');
  assert.equal(fromBase64Url(toBase64Url('{"v":1}')), '{"v":1}');
});

test('each field is checked: dose, water, pours, end, brew', () => {
  const ok = JSON.parse(JSON.stringify({ v: 1, m: 'filter', d: 15, w: 250, p: [[0, 40], [45, 250]], e: 180, n: '', s: '' }));
  assert.ok(checkRecipe(ok));
  assert.equal(checkRecipe({ ...ok, v: 2 }), null, 'version');
  assert.equal(checkRecipe({ ...ok, m: 'latte' }), null, 'unknown method');
  assert.equal(checkRecipe({ ...ok, d: 0 }), null, 'dose too small');
  assert.equal(checkRecipe({ ...ok, d: 15.5 }), null, 'dose not whole');
  assert.equal(checkRecipe({ ...ok, w: 5000 }), null, 'water too big');
  assert.equal(checkRecipe({ ...ok, p: [[0, 40], [45, 200]] }), null, 'last pour must reach the water total');
  assert.equal(checkRecipe({ ...ok, p: [[45, 40], [0, 250]] }), null, 'pours in time order');
  assert.equal(checkRecipe({ ...ok, p: [[0, 100], [45, 90], [60, 250]] }), null, 'water never goes down');
  assert.equal(checkRecipe({ ...ok, p: Array.from({ length: 9 }, (_, i) => [i * 10, 250]) }), null, 'too many pours');
  assert.equal(checkRecipe({ ...ok, e: 10 }), null, 'ends before the last pour');
});

test('long names and notes are cut, and spaces are trimmed', () => {
  const r = checkRecipe({ v: 1, m: 'espresso', d: 18, w: 38, p: [[0, 38]], e: 28, n: `  ${'a'.repeat(80)}  `, s: 'b'.repeat(500) });
  assert.ok(r);
  assert.equal(r.name.length, 40);
  assert.equal(r.note.length, 140);
});

test('timer phases follow the pours, then the drip, then done', () => {
  assert.deepEqual(phaseAt(pour, 0), { kind: 'pour', pour: 0 });
  assert.deepEqual(phaseAt(pour, 44), { kind: 'pour', pour: 0 });
  assert.deepEqual(phaseAt(pour, 45), { kind: 'pour', pour: 1 });
  assert.deepEqual(phaseAt(pour, 100), { kind: 'pour', pour: 2 });
  assert.deepEqual(phaseAt(pour, 130), { kind: 'drip' });
  assert.deepEqual(phaseAt(pour, 180), { kind: 'done' });
  assert.deepEqual(phaseAt({ ...pour, pours: [{ at: 5, to: 250 }] }, 2), { kind: 'wait' });
});

test('water on the scale rises through each pour and stops at the target', () => {
  assert.equal(poredAt(pour, 0), 0);
  assert.equal(poredAt(pour, 22), 20, 'halfway through the first 40 g pour');
  assert.equal(poredAt(pour, 45), 40);
  assert.equal(poredAt(pour, 120), 250);
  assert.equal(poredAt(pour, 179), 250);
});

test('the default recipe for a method uses the site recipe', () => {
  const f = defaultRecipe('filter');
  assert.equal(f.dose, 15);
  assert.equal(f.water, 250);
  assert.equal(f.end, 180);
  assert.equal(f.pours.at(-1)?.to, 250);
  assert.deepEqual(checkRecipe({ v: 1, m: 'filter', d: f.dose, w: f.water, p: f.pours.map((p) => [p.at, p.to]), e: f.end, n: '', s: '' }) !== null, true);
  assert.equal(defaultRecipe('espresso').pours.length, 1);
  assert.equal(secondsOf('28 s'), 28);
  assert.equal(secondsOf('2:30'), 150);
});
