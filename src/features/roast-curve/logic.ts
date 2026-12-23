// Roast curve: one illustrative medium roast, its stages and the readouts the player shows. Pure functions, no DOM.
// The profile is a typical example for teaching. It is not a record of any batch the roastery has roasted.

export type Stage = 'drying' | 'maillard' | 'crack' | 'development' | 'drop';

/** bean temperature in °C at a time in seconds from the charge */
export const PROFILE: { t: number; c: number }[] = [
  { t: 0, c: 90 },
  { t: 120, c: 120 },
  { t: 300, c: 150 },
  { t: 420, c: 172 },
  { t: 540, c: 188 },
  { t: 570, c: 196 },
  { t: 630, c: 202 },
  { t: 660, c: 204 },
  { t: 720, c: 208 },
  { t: 735, c: 210 },
];

/** where each stage starts; the first crack runs from its start to the end of its band */
export const STAGE_START: Record<Stage, number> = { drying: 0, maillard: 300, crack: 570, development: 630, drop: 735 };
export const CRACK_END = 630;
export const DROP_AT = PROFILE[PROFILE.length - 1].t;
export const TEMP_MIN = 80;
export const TEMP_MAX = 220;

/** the temperature at a time, linear between the points and held at either end */
export function tempAt(t: number): number {
  if (t <= PROFILE[0].t) return PROFILE[0].c;
  const last = PROFILE[PROFILE.length - 1];
  if (t >= last.t) return last.c;
  for (let i = 1; i < PROFILE.length; i++) {
    const a = PROFILE[i - 1];
    const b = PROFILE[i];
    if (t <= b.t) return a.c + ((b.c - a.c) * (t - a.t)) / (b.t - a.t);
  }
  return last.c;
}

/** how fast the bean warms at this moment, in °C per minute, over the 30 seconds around it */
export function riseAt(t: number): number {
  const before = tempAt(Math.max(0, t - 15));
  const after = tempAt(Math.min(DROP_AT, t + 15));
  const span = (Math.min(DROP_AT, t + 15) - Math.max(0, t - 15)) / 60;
  return span === 0 ? 0 : (after - before) / span;
}

export function stageAt(t: number): Stage {
  if (t >= STAGE_START.drop) return 'drop';
  if (t >= STAGE_START.development) return 'development';
  if (t >= STAGE_START.crack) return 'crack';
  if (t >= STAGE_START.maillard) return 'maillard';
  return 'drying';
}

export const clampTime = (t: number) => Math.min(DROP_AT, Math.max(0, Number.isFinite(t) ? t : 0));

/** m:ss for a time in seconds, e.g. 735 -> "12:15" */
export const clock = (sec: number) => {
  const s = Math.round(clampTime(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** the time from the start of first crack to the drop, as a share of the whole roast (roasters call this the development time ratio) */
export function developmentOf() {
  const sec = DROP_AT - STAGE_START.crack;
  const devSec = DROP_AT - CRACK_END;
  return { fromCrackSec: sec, devSec, share: Math.round((sec / DROP_AT) * 1000) / 10 };
}
