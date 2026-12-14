import {
  PRAYER_NAMES,
  calculateScore,
  getTodayStr,
  rowQuality,
  shiftDays,
  type Practice,
  type PrayerQuality,
  type ScoreConfig,
  type ScoreResult,
} from "./domain";
import { presetConfig } from "./profiles";
import type { StoreShape } from "./store";

/** The profile's own (editable) good-deeds catalogue. */
export function allPractices(store: StoreShape): Practice[] {
  return (store.practices || []).map((p, idx) => ({
    ...p,
    id: p.id ? String(p.id) : `practice-${idx}`,
    weight: p.weight || 1,
    disabled: p.disabled === true,
  }));
}

export function activePractices(store: StoreShape): Practice[] {
  return allPractices(store).filter((p) => !p.disabled);
}

/** Scoring rules for this profile: preset quality table + edited sin list. */
export function scoreConfigFor(store: StoreShape): ScoreConfig {
  const cfg = presetConfig(store.preset);
  return {
    quality: cfg.quality,
    missedFarazPenalty: cfg.missedFarazPenalty,
    sins: store.sin_defs || [],
  };
}

/** Net Qaza prayers fulfilled on a given date (negative deltas only). */
export function qazaFulfilledOn(store: StoreShape, date: string): number {
  return (store.qaza_events || [])
    .filter((e) => e.date === date && e.delta < 0)
    .reduce((acc, e) => acc + Math.abs(e.delta), 0);
}

export function scoreForDate(store: StoreShape, date: string): ScoreResult {
  return calculateScore(
    store.prayers.filter((p) => p.date === date),
    store.practice_logs.filter((l) => l.date === date),
    store.sins_avoided.filter((s) => s.date === date),
    allPractices(store),
    qazaFulfilledOn(store, date),
    scoreConfigFor(store),
  );
}


export function prayerQualityOn(
  store: StoreShape,
  date: string,
  name: string,
): PrayerQuality | null {
  return rowQuality(store.prayers.find((p) => p.date === date && p.prayer_name === name));
}

export function hasActivity(store: StoreShape, date: string): boolean {
  return (
    store.prayers.some((p) => p.date === date) ||
    store.practice_logs.some((l) => l.date === date && l.is_completed) ||
    store.sins_avoided.some((s) => s.date === date) ||
    store.daily_entries.some(
      (e) => e.date === date && (e.reflection || e.is_locked || e.is_exempted || e.logged_at),
    )
  );
}

export function isSealed(store: StoreShape, date: string): boolean {
  return store.daily_entries.some((e) => e.date === date && Boolean(e.logged_at));
}

export function loggedDates(store: StoreShape): string[] {
  const set = new Set<string>();
  store.prayers.forEach((p) => set.add(p.date));
  store.practice_logs.forEach((l) => l.is_completed && set.add(l.date));
  store.sins_avoided.forEach((s) => set.add(s.date));
  store.daily_entries.forEach((e) => {
    if (e.reflection || e.is_locked || e.is_exempted || e.logged_at) set.add(e.date);
  });
  return Array.from(set).sort();
}

/** Consecutive days ending today (or yesterday) where all 5 Faraz were performed. */
export function currentStreak(store: StoreShape, today = getTodayStr()): number {
  const done = (date: string) => {
    if (store.daily_entries.some((e) => e.date === date && e.is_exempted)) return true;
    return PRAYER_NAMES.every((n) => {
      const q = prayerQualityOn(store, date, n);
      return q !== null && q !== "missed";
    });
  };

  let cursor = done(today) ? today : shiftDays(today, -1);
  let streak = 0;
  while (done(cursor) && streak < 3650) {
    streak++;
    cursor = shiftDays(cursor, -1);
  }
  return streak;
}

export function averageScore(store: StoreShape): number {
  const dates = loggedDates(store);
  if (dates.length === 0) return 0;
  const sum = dates.reduce((acc, d) => acc + scoreForDate(store, d).total, 0);
  return Math.round(sum / dates.length);
}

/** Total Qaza prayers still owed. */
export function totalQazaOwed(store: StoreShape): number {
  return store.qaza_tracker.reduce((acc, q) => acc + Math.max(0, q.count || 0), 0);
}

/** Total Qaza prayers fulfilled across all history. */
export function totalQazaFulfilled(store: StoreShape): number {
  return (store.qaza_events || [])
    .filter((e) => e.delta < 0)
    .reduce((acc, e) => acc + Math.abs(e.delta), 0);
}

export type QazaProjection = {
  owed: number;
  fulfilled: number;
  perWeek: number;
  weeksLeft: number | null;
  finishBy: string | null;
};

export function qazaProjection(store: StoreShape, today = getTodayStr()): QazaProjection {
  const owed = totalQazaOwed(store);
  const fulfilled = totalQazaFulfilled(store);
  const recent = (store.qaza_events || []).filter(
    (e) => e.delta < 0 && e.date >= shiftDays(today, -27),
  );
  const perWeek = recent.reduce((acc, e) => acc + Math.abs(e.delta), 0) / 4;
  if (owed === 0 || perWeek <= 0) {
    return { owed, fulfilled, perWeek: Math.round(perWeek * 10) / 10, weeksLeft: null, finishBy: null };
  }
  const weeksLeft = Math.ceil(owed / perWeek);
  return {
    owed,
    fulfilled,
    perWeek: Math.round(perWeek * 10) / 10,
    weeksLeft,
    finishBy: shiftDays(today, weeksLeft * 7),
  };
}

/** Seven consecutive days ending today with zero sins logged and at least some activity. */
export function cleanWeek(store: StoreShape, today = getTodayStr()): boolean {
  const logged = new Set(loggedDates(store));
  for (let i = 0; i < 7; i++) {
    const date = shiftDays(today, -i);
    if (!logged.has(date)) return false;
    if (store.sins_avoided.some((s) => s.date === date)) return false;
  }
  return true;
}

export function lastNDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => shiftDays(today, -(n - 1 - i)));
}

export function scoreTrend(store: StoreShape, today = getTodayStr(), n = 30) {
  return lastNDays(today, n).map((date) => ({
    date,
    score: hasActivity(store, date) ? scoreForDate(store, date).total : 0,
    logged: hasActivity(store, date),
  }));
}

export type WeekSummary = {
  weekStart: string;
  days: string[];
  loggedDays: number;
  averageScore: number;
  bestDay: { date: string; score: number } | null;
  worstDay: { date: string; score: number } | null;
  jamaatCount: number;
  weakestPrayer: { name: string; missed: number } | null;
  topSin: { name: string; count: number } | null;
  topTrigger: { name: string; count: number } | null;
  qazaFulfilled: number;
  suggestion: string;
};

export function weekStartOf(date: string): string {
  const d = new Date(
    parseInt(date.slice(0, 4), 10),
    parseInt(date.slice(5, 7), 10) - 1,
    parseInt(date.slice(8, 10), 10),
  );
  return shiftDays(date, -d.getDay());
}

export function weekSummary(store: StoreShape, today = getTodayStr()): WeekSummary {
  const weekStart = weekStartOf(today);
  const days = Array.from({ length: 7 }, (_, i) => shiftDays(weekStart, i)).filter(
    (d) => d <= today,
  );
  const scored = days
    .filter((d) => hasActivity(store, d))
    .map((d) => ({ date: d, score: scoreForDate(store, d).total }));

  const missedByPrayer = PRAYER_NAMES.map((name) => ({
    name: String(name),
    missed: days.filter((d) => {
      const q = prayerQualityOn(store, d, name);
      return q === "missed" || (q === null && hasActivity(store, d));
    }).length,
  })).sort((a, b) => b.missed - a.missed);

  const sinCounts = new Map<string, number>();
  const triggerCounts = new Map<string, number>();
  store.sins_avoided
    .filter((s) => days.includes(s.date))
    .forEach((s) => {
      sinCounts.set(s.sin_name, (sinCounts.get(s.sin_name) ?? 0) + 1);
      if (s.trigger) triggerCounts.set(s.trigger, (triggerCounts.get(s.trigger) ?? 0) + 1);
    });
  const top = (m: Map<string, number>) => {
    const entries = Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
    const first = entries[0];
    return first ? { name: first[0], count: first[1] } : null;
  };

  const jamaatCount = days.reduce(
    (acc, d) =>
      acc + PRAYER_NAMES.filter((n) => prayerQualityOn(store, d, n) === "jamaat").length,
    0,
  );

  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const weakest = missedByPrayer[0] && missedByPrayer[0].missed > 0 ? missedByPrayer[0] : null;
  const topSin = top(sinCounts);

  let suggestion = "Keep your five Faraz on time every day this week.";
  if (weakest) suggestion = `Pray ${weakest.name} on time all 7 days — it slipped ${weakest.missed} time${weakest.missed === 1 ? "" : "s"}.`;
  else if (topSin) suggestion = `Cut out \u201c${topSin.name}\u201d — it appeared ${topSin.count} time${topSin.count === 1 ? "" : "s"}.`;
  else if (jamaatCount < days.length * 2)
    suggestion = "Aim for at least two Faraz in Jama'at every day.";

  return {
    weekStart,
    days,
    loggedDays: scored.length,
    averageScore: scored.length
      ? Math.round(scored.reduce((a, s) => a + s.score, 0) / scored.length)
      : 0,
    bestDay: sorted[0] ?? null,
    worstDay: sorted.length > 1 ? (sorted[sorted.length - 1] ?? null) : null,
    jamaatCount,
    weakestPrayer: weakest,
    topSin,
    topTrigger: top(triggerCounts),
    qazaFulfilled: days.reduce((acc, d) => acc + qazaFulfilledOn(store, d), 0),
    suggestion,
  };
}

export function weakestCategory(
  store: StoreShape,
  today = getTodayStr(),
): "salah" | "practices" | "taqwa" | "balanced" {
  const days = lastNDays(today, 7).filter((d) => hasActivity(store, d));
  if (days.length === 0) return "balanced";
  const avg = (pick: (r: ScoreResult) => number) =>
    days.reduce((a, d) => a + pick(scoreForDate(store, d)), 0) / days.length;
  const ratios: [("salah" | "practices" | "taqwa"), number][] = [
    ["salah", avg((r) => r.breakdown.prayers) / 50],
    ["practices", avg((r) => r.breakdown.practices) / 25],
    ["taqwa", avg((r) => r.breakdown.sins) / 25],
  ];
  ratios.sort((a, b) => a[1] - b[1]);
  const worst = ratios[0]!;
  return worst[1] >= 0.9 ? "balanced" : worst[0];
}
