// Command search: finds coffees, brew guides and pages as you type. Pure functions, no DOM.
// Matching ignores case, accents, Arabic diacritics and the alef and ya/alef maksura spellings, so "ethiopia" finds إثيوبيا.

export type Group = 'coffee' | 'recipe' | 'page';
export interface Entry {
  group: Group;
  title: string;
  href: string;
  /** other words a visitor might type: origin, roast, process, tasting notes, method names */
  keys: string[];
}

/** a comparable form of a string: lower case, no accents or diacritics, one spelling per letter */
export function fold(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export const tokensOf = (query: string) => fold(query).split(' ').filter(Boolean).slice(0, 6);

/** a word of the text starts with the token, or the text contains it, scored higher for a word start */
function hit(text: string, token: string): number {
  if (!text) return 0;
  if (text.split(' ').some((w) => w.startsWith(token))) return 3;
  if (text.includes(token)) return 2;
  return 0;
}

/** how well one entry matches every word typed; -1 when any word is missing */
export function scoreOf(e: Entry, tokens: string[]): number {
  if (tokens.length === 0) return -1;
  const title = fold(e.title);
  const keys = e.keys.map(fold);
  let score = 0;
  for (const tok of tokens) {
    const inTitle = hit(title, tok);
    if (inTitle) {
      score += inTitle;
      continue;
    }
    const inKeys = Math.max(0, ...keys.map((k) => hit(k, tok)));
    if (!inKeys) return -1;
    score += Math.max(1, inKeys - 1);
  }
  if (title.startsWith(tokens.join(' '))) score += 5;
  return score;
}

const GROUP_ORDER: Group[] = ['coffee', 'recipe', 'page'];

/** the best matches first; ties keep the order the groups are listed in */
export function search(entries: Entry[], query: string, limit = 12): Entry[] {
  const tokens = tokensOf(query);
  if (tokens.length === 0) return [];
  return entries
    .map((e, i) => ({ e, i, s: scoreOf(e, tokens) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => b.s - a.s || GROUP_ORDER.indexOf(a.e.group) - GROUP_ORDER.indexOf(b.e.group) || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.e);
}
