import { test } from 'node:test';
import assert from 'node:assert/strict';
import { effectiveTheme, nextStored, parseStored } from '../src/features/dark-roast-theme/logic';

test('parseStored accepts only light or dark', () => {
  assert.equal(parseStored('dark'), 'dark');
  assert.equal(parseStored('light'), 'light');
  assert.equal(parseStored('Dark'), null);
  assert.equal(parseStored('system'), null);
  assert.equal(parseStored(null), null);
  assert.equal(parseStored(1), null);
  assert.equal(parseStored(['dark']), null);
});

test('without a saved choice the theme follows the device', () => {
  assert.equal(effectiveTheme(null, true), 'dark');
  assert.equal(effectiveTheme(null, false), 'light');
});

test('a saved choice wins over the device setting', () => {
  assert.equal(effectiveTheme('light', true), 'light');
  assert.equal(effectiveTheme('dark', false), 'dark');
});

test('flipping the switch saves the new theme while it differs from the device', () => {
  assert.equal(nextStored('light', false), 'dark');
  assert.equal(nextStored('dark', true), 'light');
});

test('flipping to the device setting forgets the choice, so it follows the device again', () => {
  assert.equal(nextStored('dark', false), null);
  assert.equal(nextStored('light', true), null);
});

test('a full round trip on a light device returns to following the device', () => {
  let stored = null as ReturnType<typeof parseStored>;
  stored = nextStored(effectiveTheme(stored, false), false);
  assert.equal(stored, 'dark');
  assert.equal(effectiveTheme(stored, false), 'dark');
  stored = nextStored(effectiveTheme(stored, false), false);
  assert.equal(stored, null);
  assert.equal(effectiveTheme(stored, false), 'light');
});
