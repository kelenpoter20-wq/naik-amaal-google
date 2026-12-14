/** Pure: turns calculated prayer times into SAFE, banded estimates.
 * The app's own times can be off by several minutes, so every boundary becomes an
 * uncertainty window [t - endMargin, t + startMargin]: a prayer's time is treated as
 * ending early and the next one as starting late. Nothing here returns exact clock times. */
import { minutesOf, type PrayerCache, type PrayerKey } from "./prayerTimes";

export type MarginMode = "normal" | "careful";
export type Band = "3h+" | "2-3h" | "1-2h" | "1h" | "45m" | "30m" | "u20" | "soon";

export function margins(opts: { mode?: MarginMode; highLat?: boolean | undefined; gps?: boolean }) {
  const extra = (opts.mode === "careful" ? 5 : 0) + (opts.highLat ? 10 : 0) + (opts.gps ? 3 : 0);
  return { end: 10 + extra, fajrEnd: 12 + extra, start: 10 + extra };
}

/** Rounds DOWN into a friendly band (minutes given are already the safe remaining time). */
export function bandFor(mins: number): Band {
  if (mins >= 180) return "3h+";
  if (mins >= 120) return "2-3h";
  if (mins >= 75) return "1-2h";
  if (mins >= 50) return "1h";
  if (mins >= 38) return "45m";
  if (mins >= 20) return "30m";
  if (mins >= 8) return "u20";
  return "soon";
}

export const BAND_TEXT: Record<Band, { en: string; ur: string }> = {
  "3h+": { en: "more than 3 hours", ur: "3 ghante se zyada" },
  "2-3h": { en: "about 2–3 hours", ur: "taqreeban 2–3 ghante" },
  "1-2h": { en: "about 1–2 hours", ur: "taqreeban 1–2 ghante" },
  "1h": { en: "about an hour", ur: "taqreeban 1 ghanta" },
  "45m": { en: "about 45 min", ur: "taqreeban 45 minute" },
  "30m": { en: "about half an hour", ur: "taqreeban aadha ghanta" },
  u20: { en: "under 20 min", ur: "20 minute se kam" },
  soon: { en: "very soon", ur: "bas thori dair" },
};

type Boundary = { t: number; ends: PrayerKey | null; starts: PrayerKey | null };

export type Estimate = {
  /** "around" = inside the uncertainty window: tell the user to check the official app. */
  phase: "steady" | "around";
  /** Prayer whose time is (safely) running now; null between sunrise and Zuhr or inside a window. */
  current: PrayerKey | null;
  /** What the countdown is to: this prayer's end and/or the next one's start. */
  ends: PrayerKey | null;
  starts: PrayerKey | null;
  safeLeft: number;
  safeTotal: number;
  band: Band;
  tone: "calm" | "close" | "urgent";
};

const order: PrayerKey[] = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

export function estimate(c: PrayerCache, nowMins: number, mode: MarginMode = "normal"): Estimate {
  const at = (k: PrayerKey) => minutesOf(c.timings[k], c.adjust[k] ?? 0);
  const m = margins({ mode, highLat: c.highLat, gps: /\(GPS\)/.test(c.loc.label) });
  const day: Boundary[] = [
    { t: at("Fajr"), ends: "Isha", starts: "Fajr" },
    { t: at("Sunrise"), ends: "Fajr", starts: null },
    { t: at("Dhuhr"), ends: null, starts: "Dhuhr" },
    { t: at("Asr"), ends: "Dhuhr", starts: "Asr" },
    { t: at("Maghrib"), ends: "Asr", starts: "Maghrib" },
    { t: at("Isha"), ends: "Maghrib", starts: "Isha" },
  ];
  const all = [...day.map(b => ({ ...b, t: b.t - 1440 })), ...day, ...day.map(b => ({ ...b, t: b.t + 1440 }))];
  const lo = (b: Boundary) => b.t - (b.ends === "Fajr" || b.ends === "Isha" ? m.fajrEnd : b.ends ? m.end : 0);
  const hi = (b: Boundary) => b.t + (b.starts ? m.start : 0);
  for (let i = 0; i < all.length - 1; i++) {
    const a = all[i]!, b = all[i + 1]!;
    if (nowMins >= lo(a) && nowMins < hi(a)) {
      return { phase: "around", current: null, ends: a.ends, starts: a.starts, safeLeft: 0, safeTotal: 1, band: "soon", tone: "urgent" };
    }
    if (nowMins >= hi(a) && nowMins < lo(b)) {
      const safeTotal = Math.max(1, lo(b) - hi(a)), safeLeft = lo(b) - nowMins;
      const band = bandFor(safeLeft);
      const current = order.includes(a.starts as PrayerKey) && a.starts ? a.starts : null;
      return {
        phase: "steady", current, ends: b.ends, starts: b.starts, safeLeft, safeTotal, band,
        tone: toneFor(safeLeft),
      };
    }
  }
  return { phase: "around", current: null, ends: null, starts: null, safeLeft: 0, safeTotal: 1, band: "soon", tone: "urgent" };
}

export type BarPiece = { size: "hour" | "half"; fill: 0 | 0.5 | 1 };
/** One bold bar per whole hour of the (safe) stretch, plus one small bar for a leftover ≥15 min.
 * Bars empty from the left in half-hour steps, rounded up so a bar stays lit while any time remains. */
export function barSegments(total: number, left: number): BarPiece[] {
  const hours = Math.floor(total / 60), rem = total - hours * 60;
  const sizes: ("hour" | "half")[] = [...Array(hours).fill("hour"), ...(rem >= 15 || hours === 0 ? ["half" as const] : [])];
  const halves = Math.ceil(Math.max(0, left) / 30); // remaining time in half-hour units
  let budget = halves;
  const out: BarPiece[] = [];
  for (let i = sizes.length - 1; i >= 0; i--) { // fill from the right (the end of the stretch)
    const cap = sizes[i] === "hour" ? 2 : 1, used = Math.min(cap, budget); budget -= used;
    out[i] = { size: sizes[i]!, fill: (used === cap ? 1 : used === 0 ? 0 : 0.5) as BarPiece["fill"] };
  }
  return out;
}

/** Green → yellow in the last half hour → red in the last 10 minutes. */
export const toneFor = (left: number): "calm" | "close" | "urgent" => (left <= 10 ? "urgent" : left <= 30 ? "close" : "calm");

/** Sehri/Iftar as safe bands only: Sehri treated as ending early, Iftar as starting late. */
export function fastWindow(c: PrayerCache, nowMins: number, mode: MarginMode = "normal"): { phase: "sehri" | "fasting" | "open"; band: Band | null } {
  const m = margins({ mode, highLat: c.highLat, gps: /\(GPS\)/.test(c.loc.label) });
  const sehriEnd = minutesOf(c.sehri ?? c.timings.Fajr, c.adjust.Fajr ?? 0) - m.fajrEnd;
  const iftar = minutesOf(c.timings.Maghrib, c.adjust.Maghrib ?? 0) + m.start;
  if (nowMins < sehriEnd) return { phase: "sehri", band: bandFor(sehriEnd - nowMins) };
  if (nowMins < iftar) return { phase: "fasting", band: bandFor(iftar - nowMins) };
  return { phase: "open", band: null };
}
