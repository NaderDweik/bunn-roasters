import { test } from 'node:test';
import assert from 'node:assert/strict';
import { products, content } from '../src/site/content';
import { FAMILIES, NOTE_FAMILY, familyNotes, coffeesWithNote, familyOf, unclassified, type WheelCoffee } from '../src/features/flavour-wheel/logic';

const real: WheelCoffee[] = products.map((p) => ({ id: p.id, notes: content.en.coffees[p.id].notes }));

test('every tasting note of every coffee belongs to a family', () => {
  assert.deepEqual(unclassified(real), []);
});

test('no family is empty, and the map has no notes that no coffee uses', () => {
  const used = new Set(real.flatMap((c) => c.notes));
  for (const f of FAMILIES) assert.ok(familyNotes(f, real).length > 0, `${f} is empty`);
  for (const note of Object.keys(NOTE_FAMILY)) assert.ok(used.has(note), `${note} is not used by any coffee`);
});

test('a note shared by two coffees is listed once, with both coffees', () => {
  const cocoa = familyNotes('cocoa', real).find((n) => n.note === 'Dark chocolate');
  assert.ok(cocoa);
  assert.deepEqual([...cocoa.coffees].sort(), ['sidama', 'weibdeh']);
  assert.equal(familyNotes('cocoa', real).filter((n) => n.note === 'Dark chocolate').length, 1);
});

test('families only contain their own notes', () => {
  for (const f of FAMILIES) for (const { note } of familyNotes(f, real)) assert.equal(familyOf(note), f);
});

test('coffeesWithNote returns matching ids in the order given, and nothing for an unknown note', () => {
  assert.deepEqual(coffeesWithNote('Cherry', real), ['weibdeh']);
  assert.deepEqual(coffeesWithNote('Dark chocolate', real), ['weibdeh', 'sidama']);
  assert.deepEqual(coffeesWithNote('Dark chocolate', [...real].reverse()), ['sidama', 'weibdeh']);
  assert.deepEqual(coffeesWithNote('Pineapple', real), []);
});

test('unknown notes have no family, and unclassified reports them', () => {
  assert.equal(familyOf('Pineapple'), null);
  assert.equal(familyOf('constructor'), null);
  assert.deepEqual(unclassified([{ id: 'x', notes: ['Pineapple', 'Cherry', 'Pineapple'] }]), ['Pineapple']);
});
