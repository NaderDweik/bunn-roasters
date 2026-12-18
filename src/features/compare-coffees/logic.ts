// Compare coffees: selection rules and cup prices. Pure functions, no DOM.
// cupPrice is shared with the cost-per-cup calculator.

export const MAX_COMPARE = 3;

/** Toggles one coffee in the comparison. Unknown ids and a fourth coffee are ignored. */
export function toggleCompare(selected: readonly string[], id: string, known: readonly string[], max = MAX_COMPARE): string[] {
  if (!known.includes(id)) return [...selected];
  if (selected.includes(id)) return selected.filter((x) => x !== id);
  if (selected.length >= max) return [...selected];
  return [...selected, id];
}

/** The grams in a recipe dose such as "15 g". Anything else (a dash, millilitres) gives null. */
export function parseGrams(dose: string): number | null {
  const m = /^(\d+(?:\.\d+)?)\s*g$/.exec(dose.trim());
  return m ? Number(m[1]) : null;
}

/** Cost in fils of one cup: the bag's price per 250 g, scaled to the dose. Rounded to whole fils. */
export const cupFils = (basePer250Fils: number, grams: number): number => Math.round((basePer250Fils * grams) / 250);

/**
 * Prices one cup by the first brew method in the coffee's list that has a usable dose.
 * Returns null when none of its methods has a dose in grams.
 */
export function pickCup(
  brews: readonly string[],
  basePer250Fils: number,
  doseOf: (brew: string) => string | undefined,
): { brew: string; grams: number; fils: number } | null {
  for (const brew of brews) {
    const dose = doseOf(brew);
    const grams = dose ? parseGrams(dose) : null;
    if (grams) return { brew, grams, fils: cupFils(basePer250Fils, grams) };
  }
  return null;
}
