// Grind guide: how big each grind's particles are, the window a zoom shows, and one-step fixes for sour or bitter cups.
// Pure functions, no DOM. Sizes are typical ranges; real grinders vary, so the drawings are approximate.
import { recipes, type Brew, type Grind } from '../../site/content';

export type Symptom = 'sour' | 'bitter';
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 5;
/** seconds added to (sour) or taken from (bitter) the brew time for one step */
export const TIME_STEP: Record<Brew, number> = { espresso: 4, filter: 15, french: 30, turkish: 0 };

export interface GrindSpec {
  /** width of the drawing at zoom 1, in millimetres */
  field: number;
  /** particle diameter range in millimetres */
  min: number;
  max: number;
  count: number;
  /** whole beans are drawn as ovals, not as broken particles */
  bean?: boolean;
}

export const GRIND_SPEC: Record<Grind, GrindSpec> = {
  whole: { field: 16, min: 6, max: 8, count: 5, bean: true },
  french: { field: 4.8, min: 0.8, max: 1.4, count: 40 },
  filter: { field: 3.6, min: 0.4, max: 0.8, count: 60 },
  espresso: { field: 2.4, min: 0.18, max: 0.36, count: 90 },
  turkish: { field: 1.2, min: 0.05, max: 0.15, count: 130 },
};

export interface Particle { x: number; y: number; r: number; rot: number; aspect: number; jitter: number[] }

/** mulberry32: a small seeded generator, so the same grind always draws the same particles */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** particles scattered over the field; sizes stay inside the grind's range */
export function makeParticles(g: Grind, seed = 7): Particle[] {
  const spec = GRIND_SPEC[g];
  const rand = rng(seed + g.length * 101);
  return Array.from({ length: spec.count }, () => ({
    x: rand() * spec.field,
    y: rand() * spec.field,
    r: spec.min + rand() * (spec.max - spec.min),
    rot: rand() * Math.PI,
    aspect: spec.bean ? 0.62 + rand() * 0.08 : 0.7 + rand() * 0.3,
    jitter: Array.from({ length: 7 }, () => 0.85 + rand() * 0.3),
  }));
}

/** the square of the drawing that a zoom shows, in millimetres */
export const windowMm = (g: Grind, zoom: number) => GRIND_SPEC[g].field / clampZoom(zoom);
export const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number.isFinite(z) ? z : ZOOM_MIN));

const BARS = [0.05, 0.1, 0.2, 0.5, 1, 2];
/** the longest round scale bar that is at most a third of the window and at least a tenth */
export function scaleBarMm(windowSize: number) {
  const fits = BARS.filter((b) => b <= windowSize / 3);
  return fits.length ? fits[fits.length - 1] : BARS[0];
}

/** "3:00" -> 180, "28 s" -> 28, anything else -> null */
export function parseTime(raw: string): number | null {
  const m = /^(\d+):(\d{2})$/.exec(raw.trim());
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const s = /^(\d+)\s*s$/.exec(raw.trim());
  return s ? Number(s[1]) : null;
}

/** 180 -> "3:00", 195 -> "3:15", 28 -> "28 s" */
export function formatTime(sec: number) {
  if (sec < 60) return `${sec} s`;
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

export interface Fix {
  /** which way to move the grinder, or null when the method is already as fine as grinding goes */
  direction: 'finer' | 'coarser' | null;
  /** seconds to add to the brew (negative to take away) */
  timeChange: number;
  /** the brew's own time in seconds, or null when the method has no timed recipe */
  baseSec: number | null;
}

/**
 * One step at a time on the grinder, for the method being brewed: sour is under-extracted (finer, longer),
 * bitter is over-extracted (coarser, shorter). Each method keeps its own grind family, so espresso never moves to a Turkish powder.
 */
export function fixFor(symptom: Symptom, brew: Brew): Fix {
  const base = parseTime(recipes[brew].time);
  const step = TIME_STEP[brew];
  const finer = symptom === 'sour';
  return {
    direction: finer && brew === 'turkish' ? null : finer ? 'finer' : 'coarser',
    timeChange: finer ? step : -step,
    baseSec: base,
  };
}
