/** Taps more than this far apart start a new counting session. */
export const SESSION_GAP_MS = 60_000;
/** Undo window = this share of the user's usual gap between taps. */
export const UNDO_SHARE = 0.75;
/** Used until the app has seen enough taps to learn a pace. */
export const DEFAULT_WINDOW_MS = 400;

/** Gaps inside the current session (taps sorted oldest → newest). */
export function sessionGaps(taps: number[]): number[] {
  const gaps: number[] = [];
  for (let i = taps.length - 1; i > 0; i--) {
    const g = taps[i]! - taps[i - 1]!;
    if (g > SESSION_GAP_MS) break;
    gaps.unshift(g);
  }
  return gaps;
}

/** The user's usual time between taps: mean of recent gaps, ignoring very long pauses. */
export function paceMs(taps: number[]): number | null {
  const gaps = sessionGaps(taps).slice(-20);
  if (gaps.length < 3) return null;
  const sorted = [...gaps].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)]!;
  // Drop pauses (>3× median) and accidental bursts (<0.25× median) so they don't skew the pace.
  const kept = gaps.filter((g) => g <= median * 3 && g >= median * 0.25);
  return kept.reduce((a, b) => a + b, 0) / kept.length;
}

export function undoWindowMs(taps: number[]): number {
  const p = paceMs(taps);
  return p === null ? DEFAULT_WINDOW_MS : p * UNDO_SHARE;
}

/**
 * How many of the latest taps to remove on Undo: the trailing taps that came
 * faster than the undo window (accidental double taps). At least one.
 */
export function tapsToUndo(taps: number[]): number {
  if (taps.length === 0) return 0;
  const win = undoWindowMs(taps);
  let n = 0;
  for (let i = taps.length - 1; i > 0; i--) {
    if (taps[i]! - taps[i - 1]! < win) n++;
    else break;
  }
  return Math.max(1, n);
}

/** Step size while holding + or − : nothing for 1s, then 1, 2, 5, 10. */
export function holdStep(heldMs: number): number {
  if (heldMs < 1000) return 0;
  if (heldMs < 2500) return 1;
  if (heldMs < 4000) return 2;
  if (heldMs < 6000) return 5;
  return 10;
}
