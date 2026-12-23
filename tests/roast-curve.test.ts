import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampTime, clock, developmentOf, DROP_AT, riseAt, stageAt, tempAt } from '../src/features/roast-curve/logic';

test('temperature hits the profile points and moves in a straight line between them', () => {
  assert.equal(tempAt(0), 90);
  assert.equal(tempAt(300), 150);
  assert.equal(tempAt(570), 196);
  assert.equal(tempAt(210), 135, 'halfway from 120 C at 2:00 to 150 C at 5:00');
});

test('temperature is held before the charge and after the drop', () => {
  assert.equal(tempAt(-30), 90);
  assert.equal(tempAt(9999), 210);
});

test('the rise per minute is right in a straight stretch and never negative', () => {
  assert.ok(Math.abs(riseAt(210) - 10) < 0.001, 'drying rises 30 C over 3 minutes');
  for (let t = 0; t <= DROP_AT; t += 5) assert.ok(riseAt(t) >= 0, `no falling bean at ${t}s`);
});

test('each stage starts exactly at its boundary', () => {
  assert.equal(stageAt(0), 'drying');
  assert.equal(stageAt(299), 'drying');
  assert.equal(stageAt(300), 'maillard');
  assert.equal(stageAt(569), 'maillard');
  assert.equal(stageAt(570), 'crack');
  assert.equal(stageAt(629), 'crack');
  assert.equal(stageAt(630), 'development');
  assert.equal(stageAt(734), 'development');
  assert.equal(stageAt(735), 'drop');
  assert.equal(stageAt(9999), 'drop');
});

test('the development share is the time from first crack starting to the drop, as a share of the roast', () => {
  const d = developmentOf();
  assert.equal(d.devSec, 105);
  assert.equal(d.fromCrackSec, 165, 'first crack stage runs from its start to the drop');
  assert.equal(d.share, 22.4, '165 s of 735 s');
});

test('the clock and scrubber clamp and print minutes and seconds', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(735), '12:15');
  assert.equal(clock(65.4), '1:05');
  assert.equal(clampTime(-5), 0);
  assert.equal(clampTime(2000), DROP_AT);
  assert.equal(clampTime(NaN), 0);
});
