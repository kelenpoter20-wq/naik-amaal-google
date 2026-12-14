/** Pure fasting-ledger rules. */
import type { RozaLog } from "./store";

export type RozaExtra = {
  oldOwed: number; oldDone: number;
  kaffarah: string[]; kaffarahOn?: boolean;
  nafl: { date: string; kind: string }[];
  taraweeh: Record<string, number>;
  fitr?: { people: number; rate: number; paid?: string; pinned?: boolean };
  fidya?: { days: number; paid: number };
};
export const emptyRozaExtra = (): RozaExtra => ({ oldOwed: 0, oldDone: 0, kaffarah: [], nafl: [], taraweeh: {} });

/** Every missed fast (travel, illness, haiz, nifas, other) is owed as Qaza. */
export function qazaSummary(logs: RozaLog[], extra: RozaExtra) {
  const missed = logs.filter(l => l.status === "missed");
  const byYear: Record<string, { owed: number; done: number }> = {};
  for (const l of missed) { const y = l.date.slice(0, 4); const b = byYear[y] ??= { owed: 0, done: 0 }; b.owed++; if (l.qazaDone) b.done++; }
  const logged = missed.filter(l => !l.qazaDone).length;
  const old = Math.max(0, extra.oldOwed - extra.oldDone);
  return { byYear, logged, old, total: logged + old };
}

const dayNum = (d: string) => Math.round(Date.parse(d + "T00:00:00Z") / 864e5);
/** Kaffarah needs 60 continuous fasts; the current run restarts after any gap. */
export function kaffarahRun(dates: string[]) {
  const s = [...new Set(dates)].sort();
  let run = 0, broken = false;
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && dayNum(s[i]!) - dayNum(s[i - 1]!) !== 1) { run = 0; broken = true; }
    run++;
  }
  return { run, left: Math.max(0, 60 - run), done: run >= 60, broken };
}

/** Days on which fasting is haram (Eid-ul-Fitr, 10–13 Zul-Hijjah) — never loggable as a fast. */
export const fastForbidden = (h: { day: number; month: number }) => (h.month === 10 && h.day === 1) || (h.month === 12 && h.day >= 10 && h.day <= 13);

/** Shawwal six: counted inside one Hijri year's Shawwal (after Eid). */
export const shawwalCount = (nafl: RozaExtra["nafl"], hijriOf: (date: string) => { month: number; year: number }, year: number) =>
  nafl.filter(n => n.kind === "shawwal").filter(n => { const h = hijriOf(n.date); return h.month === 10 && h.year === year; }).length;
