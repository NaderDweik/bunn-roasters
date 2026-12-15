// Brew ratio calculator and brew timer for the #/brew view.
import { content, type Brew, type Grind, type Lang } from './content';

const BREW: Record<Brew, { dose: number; ratio: number; secs: number; grind: Grind }> = {
  espresso: { dose: 18, ratio: 2.1, secs: 28, grind: 'espresso' },
  filter: { dose: 15, ratio: 16.7, secs: 180, grind: 'filter' },
  french: { dose: 30, ratio: 16.7, secs: 240, grind: 'french' },
  turkish: { dose: 7, ratio: 10, secs: 150, grind: 'turkish' },
};
const METHODS = Object.keys(BREW) as Brew[];
const KEY = 'bunn:brew';
const DOSE_MIN = 5;
const DOSE_MAX = 60;
const RATIO_MIN = 1.5;
const RATIO_MAX = 20;

const fmtTime = (secs: number) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

const readStore = (): Partial<{ m: string; dose: number; ratio: number }> | null => {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Partial<{ m: string; dose: number; ratio: number }>) : null;
  } catch {
    return null;
  }
};
const writeStore = (v: unknown) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* storage unavailable: the calculator still works */
  }
};

export function initBrewCalc(view: HTMLElement, lang: Lang) {
  const t = content[lang];
  const C = t.brewCalc;
  const N = t.names;
  const $ = <T extends Element = HTMLElement>(sel: string) => view.querySelector<T>(sel);

  const form = $<HTMLFormElement>('[data-bc-form]');
  const doseIn = $<HTMLInputElement>('[data-bc-dose]');
  const ratioIn = $<HTMLInputElement>('[data-bc-ratio]');
  const ratioOut = $('[data-bc-ratio-out]');
  const err = $('[data-bc-err]');
  const outWater = $('[data-bc-water]');
  const outGrind = $('[data-bc-grind]');
  const outTarget = $('[data-bc-target]');
  const shop = $<HTMLAnchorElement>('[data-bc-shop]');
  const timeEl = $('[data-bc-time]');
  const startBtn = $<HTMLButtonElement>('[data-bc-start]');
  const resetBtn = $<HTMLButtonElement>('[data-bc-reset]');
  const live = $('[data-bc-live]');
  if (!form || !doseIn || !ratioIn || !timeEl || !startBtn || !resetBtn) return;

  let method: Brew = 'filter';
  let dose: number = BREW.filter.dose;
  let ratio: number = BREW.filter.ratio;

  // timer state: accumulated ms while paused, plus the start stamp while running
  let base = 0;
  let startedAt = 0;
  let ticker = 0;
  let announced = false;
  const target = () => BREW[method].secs;
  const elapsed = () => base + (startedAt ? Date.now() - startedAt : 0);
  const running = () => startedAt !== 0;

  const renderTimer = () => {
    const secs = Math.min(target(), Math.floor(elapsed() / 1000));
    timeEl.textContent = fmtTime(secs);
    timeEl.classList.toggle('is-due', announced);
    startBtn.textContent = running() ? C.pause : base > 0 ? C.resume : C.start;
    startBtn.setAttribute('aria-pressed', String(running()));
  };
  const stopTicker = () => {
    window.clearInterval(ticker);
    ticker = 0;
  };
  const pause = () => {
    if (!running()) return;
    base = elapsed();
    startedAt = 0;
    stopTicker();
    renderTimer();
  };
  const update = () => {
    if (!announced && elapsed() >= target() * 1000) {
      announced = true;
      base = target() * 1000;
      startedAt = 0;
      stopTicker();
      if (live) live.textContent = fill(C.done, { method: N.brews[method] });
    }
    renderTimer();
  };
  const start = () => {
    if (announced) resetTimer(false);
    if (!running()) {
      startedAt = Date.now();
      ticker = window.setInterval(update, 200);
    }
    renderTimer();
  };
  const resetTimer = (announce: boolean) => {
    stopTicker();
    base = 0;
    startedAt = 0;
    announced = false;
    renderTimer();
    if (announce && live) live.textContent = C.resetDone;
  };

  const renderResults = () => {
    const water = Math.round(dose * ratio);
    if (outWater) outWater.textContent = `${water} ml`;
    if (ratioOut) ratioOut.textContent = `1:${ratio.toFixed(1)}`;
    if (outGrind) outGrind.textContent = N.grinds[BREW[method].grind];
    if (outTarget) outTarget.textContent = fill(C.target, { time: fmtTime(target()) });
    if (shop) {
      shop.href = `#/shop?brew=${method}`;
      shop.textContent = fill(C.shopCta, { method: N.brews[method] });
    }
    renderTimer();
  };

  const persist = () => writeStore({ m: method, dose, ratio });

  const setMethod = (m: Brew) => {
    method = m;
    dose = BREW[m].dose;
    ratio = BREW[m].ratio;
    syncInputs();
    resetTimer(false);
    persist();
    renderResults();
  };

  const syncInputs = () => {
    doseIn.value = String(dose);
    ratioIn.value = String(ratio);
    doseIn.removeAttribute('aria-invalid');
    if (err) err.textContent = '';
    form.querySelectorAll<HTMLInputElement>('input[name="bc-m"]').forEach((r) => (r.checked = r.value === method));
  };

  // restore the last setup, falling back to the house defaults
  const saved = readStore();
  if (saved && typeof saved.m === 'string' && (METHODS as string[]).includes(saved.m)) {
    method = saved.m as Brew;
    const d = Number(saved.dose);
    const r = Number(saved.ratio);
    dose = d >= DOSE_MIN && d <= DOSE_MAX ? d : BREW[method].dose;
    ratio = r >= RATIO_MIN && r <= RATIO_MAX ? r : BREW[method].ratio;
  }
  syncInputs();

  form.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'bc-m' && input.checked && (METHODS as string[]).includes(input.value)) setMethod(input.value as Brew);
  });

  doseIn.addEventListener('input', () => {
    const v = Number(doseIn.value);
    const ok = doseIn.value.trim() !== '' && Number.isFinite(v) && v >= DOSE_MIN && v <= DOSE_MAX;
    doseIn.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : C.doseErr;
    if (!ok) return;
    dose = v;
    persist();
    renderResults();
  });

  ratioIn.addEventListener('input', () => {
    ratio = Number(ratioIn.value);
    persist();
    renderResults();
  });

  form.addEventListener('submit', (e) => e.preventDefault());

  startBtn.addEventListener('click', () => {
    if (running()) pause();
    else start();
  });
  resetBtn.addEventListener('click', () => resetTimer(true));

  renderResults();
}
