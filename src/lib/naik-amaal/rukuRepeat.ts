import type { QuranState } from "./store";

const DAY = 86_400_000;
export const DEFAULT_KEEP_DAYS = 1;

export const clampKeepDays = (d: number) => Math.min(30, Math.max(1, Math.round(Number.isFinite(d) ? d : DEFAULT_KEEP_DAYS)));
export const keepDaysOf = (q: QuranState) => clampKeepDays(q.keepDays ?? DEFAULT_KEEP_DAYS);

/** Drop counts older than the chosen keep period. */
export function pruneExpired(q: QuranState, now: number): QuranState {
  const limit = keepDaysOf(q) * DAY;
  const repeats = Object.fromEntries(Object.entries(q.repeats ?? {}).filter(([, v]) => v.count > 0 && now - v.updatedAt < limit));
  return { ...q, repeats };
}

export function repeatCount(q: QuranState, ruku: number, now: number): number {
  const v = q.repeats?.[ruku];
  if (!v || now - v.updatedAt >= keepDaysOf(q) * DAY) return 0;
  return v.count;
}

export function setRepeat(q: QuranState, ruku: number, count: number, now: number): QuranState {
  const p = pruneExpired(q, now);
  const repeats = { ...p.repeats };
  const c = Math.max(0, Math.round(count));
  if (c === 0) delete repeats[ruku];
  else repeats[ruku] = { count: c, updatedAt: now };
  return { ...p, repeats };
}

export const addRepeat = (q: QuranState, ruku: number, now: number) => setRepeat(q, ruku, repeatCount(q, ruku, now) + 1, now);

export const setKeepDays = (q: QuranState, days: number): QuranState => ({ ...q, keepDays: clampKeepDays(days) });

/** No-touch scroll: move 2 of 5 screen parts; marker sits at the old bottom (down) or old top (up). */
export function stepScroll(viewportH: number, scrollY: number, maxY: number, dir: 1 | -1) {
  const step = viewportH * 0.4;
  const target = Math.min(maxY, Math.max(0, scrollY + dir * step));
  const marker = dir === 1 ? scrollY + viewportH : scrollY;
  return { target, marker };
}
