// Flavour wheel: tasting notes grouped into six families. Pure functions, no DOM.

export const FAMILIES = ['floral', 'citrus', 'fruit', 'sweet', 'cocoa', 'spice'] as const;
export type Family = (typeof FAMILIES)[number];

export interface WheelCoffee {
  id: string;
  notes: readonly string[];
}

export interface NoteEntry {
  note: string;
  coffees: string[];
}

// Keyed by the English note text used in the coffee copy.
export const NOTE_FAMILY: Record<string, Family> = {
  Jasmine: 'floral',
  Bergamot: 'citrus',
  'Pink grapefruit': 'citrus',
  'Orange peel': 'citrus',
  Cherry: 'fruit',
  'White peach': 'fruit',
  Blueberry: 'fruit',
  'Red grape': 'fruit',
  'Red apple': 'fruit',
  Blackcurrant: 'fruit',
  'Dried fig': 'fruit',
  Dates: 'fruit',
  Caramel: 'sweet',
  Toffee: 'sweet',
  'Brown sugar': 'sweet',
  'Cane sugar': 'sweet',
  Panela: 'sweet',
  Molasses: 'sweet',
  'Dark chocolate': 'cocoa',
  'Milk chocolate': 'cocoa',
  Cocoa: 'cocoa',
  'Dark cocoa': 'cocoa',
  'Bitter cocoa': 'cocoa',
  Hazelnut: 'cocoa',
  Almond: 'cocoa',
  'Toasted nuts': 'cocoa',
  'Warm spice': 'spice',
  Clove: 'spice',
  Cedar: 'spice',
};

// Own properties only, so notes such as "constructor" are not mistaken for prototype entries.
export const familyOf = (note: string): Family | null => (Object.hasOwn(NOTE_FAMILY, note) ? NOTE_FAMILY[note] : null);

/** Every note in a family, in the order it first appears, with the coffees that carry it. */
export function familyNotes(family: Family, coffees: readonly WheelCoffee[]): NoteEntry[] {
  const entries = new Map<string, string[]>();
  for (const c of coffees) {
    for (const note of c.notes) {
      if (familyOf(note) !== family) continue;
      const ids = entries.get(note) ?? [];
      if (!ids.includes(c.id)) ids.push(c.id);
      entries.set(note, ids);
    }
  }
  return [...entries].map(([note, coffees]) => ({ note, coffees }));
}

/** Coffee ids that carry a note, in the order given. Unknown notes give an empty list. */
export const coffeesWithNote = (note: string, coffees: readonly WheelCoffee[]): string[] =>
  coffees.filter((c) => c.notes.includes(note)).map((c) => c.id);

/** Notes used by a coffee that have no family yet. Should always be empty. */
export const unclassified = (coffees: readonly WheelCoffee[]): string[] => [
  ...new Set(coffees.flatMap((c) => c.notes).filter((n) => familyOf(n) === null)),
];
