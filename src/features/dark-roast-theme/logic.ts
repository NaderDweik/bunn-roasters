// Dark roast theme: which theme applies and what to remember. Pure functions, no DOM.

export type Theme = 'light' | 'dark';

export const THEME_KEY = 'bn-theme';

/** Only the two known values count. Anything else in storage is treated as no choice. */
export const parseStored = (raw: unknown): Theme | null => (raw === 'light' || raw === 'dark' ? raw : null);

/** A saved choice wins. Without one, the theme follows the device setting. */
export const effectiveTheme = (stored: Theme | null, systemDark: boolean): Theme => stored ?? (systemDark ? 'dark' : 'light');

/**
 * What to store after the switch is flipped. When the new theme is the same as the device setting,
 * the saved choice is removed, so the site goes back to following the device.
 */
export function nextStored(current: Theme, systemDark: boolean): Theme | null {
  const target: Theme = current === 'dark' ? 'light' : 'dark';
  return target === (systemDark ? 'dark' : 'light') ? null : target;
}
