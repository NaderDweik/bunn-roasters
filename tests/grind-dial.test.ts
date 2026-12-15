import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixFor, formatTime, GRIND_SPEC, makeParticles, parseTime, scaleBarMm, windowMm, clampZoom, ZOOM_MAX } from '../src/features/grind-dial/logic';
import type { Grind } from '../src/site/content';

test('particle drawings are the same every time and stay inside the field', () => {
  const grinds = Object.keys(GRIND_SPEC) as Grind[];
  for (const g of grinds) {
    const a = makeParticles(g);
    const b = makeParticles(g);
    assert.deepEqual(a, b, `${g} is repeatable`);
    assert.equal(a.length, GRIND_SPEC[g].count);
    const spec = GRIND_SPEC[g];
    for (const p of a) {
      assert.ok(p.x >= 0 && p.x <= spec.field && p.y >= 0 && p.y <= spec.field, `${g} particle inside the field`);
      assert.ok(p.r >= spec.min && p.r <= spec.max, `${g} size inside its range`);
    }
  }
});

test('finer grinds draw smaller particles', () => {
  const avg = (g: Grind) => GRIND_SPEC[g].min + GRIND_SPEC[g].max;
  assert.ok(avg('turkish') < avg('espresso'));
  assert.ok(avg('espresso') < avg('filter'));
  assert.ok(avg('filter') < avg('french'));
  assert.ok(avg('french') < avg('whole'));
});

test('zoom is clamped and makes the window smaller, so the scale bar gets smaller too', () => {
  assert.equal(clampZoom(0), 1);
  assert.equal(clampZoom(99), ZOOM_MAX);
  assert.equal(clampZoom(NaN), 1);
  assert.ok(windowMm('filter', 4) < windowMm('filter', 1));
  let last = Infinity;
  for (const z of [1, 2, 3, 4, 5]) {
    const bar = scaleBarMm(windowMm('espresso', z));
    assert.ok(bar <= last, 'a bar never grows as you zoom in');
    assert.ok(bar <= windowMm('espresso', z) / 3, 'the bar fits in the window');
    last = bar;
  }
});

test('a sour cup asks for one step finer and a longer brew, a bitter one the reverse, within the same method', () => {
  assert.deepEqual(fixFor('sour', 'espresso'), { direction: 'finer', timeChange: 4, baseSec: 28 });
  assert.deepEqual(fixFor('bitter', 'french'), { direction: 'coarser', timeChange: -30, baseSec: 240 });
  assert.equal(fixFor('sour', 'filter').direction, 'finer');
  assert.equal(fixFor('bitter', 'filter').direction, 'coarser');
  assert.equal(fixFor('sour', 'turkish').direction, null, 'turkish is already as fine as grinding goes');
  assert.equal(fixFor('sour', 'turkish').timeChange, 0, 'turkish has no timed step');
  assert.equal(fixFor('bitter', 'turkish').direction, 'coarser');
});

test('times read from the recipes parse and print both ways', () => {
  assert.equal(parseTime('28 s'), 28);
  assert.equal(parseTime('3:00'), 180);
  assert.equal(parseTime('—'), null);
  assert.equal(formatTime(195), '3:15');
  assert.equal(formatTime(28), '28 s');
  assert.equal(formatTime(parseTime('4:00')! + 30), '4:30');
});
