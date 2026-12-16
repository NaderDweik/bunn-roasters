import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../src/site/content';
import {
  addEntry, axisPoint, cleanNote, localDate, parseEntries, parseScores, polygonPoints, removeEntry, MAX_NOTE, type Entry,
} from '../src/features/tasting-journal/logic';

const coffees = products.map((p) => p.id) as string[];
const scores = { aroma: 4, acidity: 3, body: 5, sweetness: 2 };
const entry = (id: string, over: Partial<Entry> = {}): Entry => ({ id, coffee: 'guji', date: '2026-12-15', scores, note: '', ...over });

test('parseScores accepts whole numbers from 1 to 5 only', () => {
  assert.deepEqual(parseScores(scores), scores);
  assert.equal(parseScores({ ...scores, aroma: 0 }), null);
  assert.equal(parseScores({ ...scores, aroma: 6 }), null);
  assert.equal(parseScores({ ...scores, body: 3.5 }), null);
  assert.equal(parseScores({ ...scores, body: '4' }), null);
  assert.equal(parseScores({ aroma: 4, acidity: 3, body: 5 }), null);
  assert.equal(parseScores(null), null);
});

test('localDate gives the local calendar day, even just before midnight', () => {
  assert.equal(localDate(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(localDate(new Date(2026, 11, 31, 0, 1)), '2026-12-31');
  assert.equal(localDate(new Date(2026, 2, 9)), '2026-03-09');
});

test('parseEntries keeps valid entries and drops junk from storage', () => {
  const raw = [
    entry('a'),
    null,
    'text',
    { ...entry('b'), coffee: 'roaster-secret' },
    { ...entry('c'), date: '15/12/2026' },
    { ...entry('d'), scores: { ...scores, sweetness: 9 } },
    { ...entry('e'), id: '' },
    { ...entry('f'), note: 42 },
  ];
  const kept = parseEntries(raw, coffees);
  assert.deepEqual(kept.map((e) => e.id), ['a', 'f']);
  assert.equal(kept[1].note, '');
});

test('parseEntries handles non-arrays and caps the length', () => {
  assert.deepEqual(parseEntries({ a: 1 }, coffees), []);
  assert.deepEqual(parseEntries(null, coffees), []);
  const many = Array.from({ length: 10 }, (_, i) => entry(`id${i}`));
  assert.equal(parseEntries(many, coffees, 4).length, 4);
});

test('addEntry puts the newest first and drops the oldest when full', () => {
  let list: Entry[] = [];
  for (const id of ['one', 'two', 'three']) list = addEntry(list, entry(id), 2);
  assert.deepEqual(list.map((e) => e.id), ['three', 'two']);
});

test('removeEntry removes only the matching id', () => {
  const list = [entry('x'), entry('y')];
  assert.deepEqual(removeEntry(list, 'x').map((e) => e.id), ['y']);
  assert.equal(removeEntry(list, 'missing').length, 2);
});

test('cleanNote trims, caps the length and ignores non-text', () => {
  assert.equal(cleanNote('  bright cherry  '), 'bright cherry');
  assert.equal(cleanNote('x'.repeat(MAX_NOTE + 50)).length, MAX_NOTE);
  assert.equal(cleanNote(undefined), '');
  assert.equal(cleanNote(['a']), '');
});

test('the radar chart puts each score on its own axis, clockwise from the top', () => {
  const top = axisPoint(0, 5, 100, 100, 80);
  assert.ok(Math.abs(top.x - 100) < 1e-9 && Math.abs(top.y - 20) < 1e-9);
  const right = axisPoint(1, 5, 100, 100, 80);
  assert.ok(Math.abs(right.x - 180) < 1e-9 && Math.abs(right.y - 100) < 1e-9);
  const half = axisPoint(2, 2.5, 100, 100, 80);
  assert.ok(Math.abs(half.x - 100) < 1e-9 && Math.abs(half.y - 140) < 1e-9);
  const centre = axisPoint(3, 0, 100, 100, 80);
  assert.deepEqual(centre, { x: 100, y: 100 });
});

test('scores outside the scale are clamped to the rim and the centre', () => {
  assert.deepEqual(axisPoint(0, 99, 0, 0, 10), { x: 0, y: -10 });
  assert.deepEqual(axisPoint(0, -3, 0, 0, 10), { x: 0, y: 0 });
});

test('polygonPoints gives one vertex per axis with rounded coordinates', () => {
  const pts = polygonPoints([5, 5, 5, 5], 100, 100, 80).split(' ');
  assert.equal(pts.length, 4);
  assert.equal(pts[0], '100,20');
  for (const p of pts) assert.match(p, /^-?\d+(\.\d{1,2})?,-?\d+(\.\d{1,2})?$/);
});
