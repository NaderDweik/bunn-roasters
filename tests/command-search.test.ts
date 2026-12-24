import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, scoreOf, search, tokensOf, type Entry } from '../src/features/command-search/logic';

const entries: Entry[] = [
  { group: 'coffee', title: 'Guji Hambela', href: '#/product?id=guji', keys: ['Ethiopia', 'Light', 'Washed', 'Jasmine', 'White peach', 'Bergamot'] },
  { group: 'coffee', title: 'Sidama', href: '#/product?id=sidama', keys: ['Ethiopia', 'Light', 'Natural', 'Blueberry'] },
  { group: 'coffee', title: 'Huila', href: '#/product?id=huila', keys: ['Colombia', 'Medium', 'Washed', 'Red apple', 'Dark chocolate'] },
  { group: 'coffee', title: 'Qahwa', href: '#/product?id=qahwa', keys: ['Blend', 'Dark', 'Cardamom'] },
  { group: 'recipe', title: 'Filter', href: '#/brew', keys: ['brew guide', 'pour over', 'ratio', 'timer'] },
  { group: 'page', title: 'Compare coffees', href: '#/compare', keys: ['side by side', 'altitude'] },
  { group: 'page', title: 'Cost per cup', href: '#/cost', keys: ['saving', 'cafe'] },
];

test('matching ignores case, accents and Arabic diacritics', () => {
  assert.equal(fold('Éthiopie'), 'ethiopie');
  assert.equal(fold('  Dark   Chocolate '), 'dark chocolate');
  assert.equal(fold('أَثِيوبيا'), fold('اثيوبيا'));
  assert.equal(fold('إثيوبيا'), 'اثيوبيا', 'all alef forms match');
  assert.equal(fold('قهوة'), fold('قهوه'), 'ta marbuta and ha match');
});

test('an empty or blank query finds nothing, so the palette can show its hint', () => {
  assert.deepEqual(search(entries, ''), []);
  assert.deepEqual(search(entries, '   '), []);
  assert.deepEqual(tokensOf(''), []);
});

test('every word typed has to match somewhere', () => {
  const names = search(entries, 'guji dark').map((e) => e.title);
  assert.deepEqual(names, [], 'Guji is light, so "dark" rules it out');
  assert.deepEqual(search(entries, 'ethiopia light').map((e) => e.title), ['Guji Hambela', 'Sidama']);
});

test('a name the visitor starts typing ranks above a word that only appears in its notes', () => {
  const hits = search(entries, 'cost').map((e) => e.title);
  assert.deepEqual(hits, ['Cost per cup']);
  const sid = search(entries, 'sid').map((e) => e.title);
  assert.equal(sid[0], 'Sidama');
});

test('tasting notes, origins and method words find the right coffee or guide', () => {
  assert.equal(search(entries, 'jasmine')[0].title, 'Guji Hambela');
  assert.equal(search(entries, 'dark chocolate')[0].title, 'Huila');
  assert.equal(search(entries, 'pour over')[0].href, '#/brew');
  assert.equal(search(entries, 'side by side')[0].href, '#/compare');
});

test('Arabic typed without the hamza still finds an Arabic title', () => {
  const ar: Entry[] = [{ group: 'coffee', title: 'إثيوبيا جوجي', href: '#/product?id=guji', keys: ['إثيوبيا'] }];
  assert.equal(search(ar, 'اثيوبيا').length, 1);
  assert.equal(search(ar, 'جوجي').length, 1);
  assert.equal(search(ar, 'كولومبيا').length, 0);
});

test('a title that starts with the whole query ranks first, and results are capped', () => {
  const many: Entry[] = Array.from({ length: 30 }, (_, i) => ({ group: 'page' as const, title: `Brew ${i}`, href: `#/p${i}`, keys: [] }));
  assert.equal(search(many, 'brew').length, 12);
  assert.ok(scoreOf(entries[2], ['huila']) > scoreOf(entries[2], ['chocolate']));
});
