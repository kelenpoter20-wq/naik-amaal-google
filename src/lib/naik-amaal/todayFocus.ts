/** What Today should keep open: pure rules, tested. */
export function qazaOwed(data: { qaza_tracker: { count: number }[] }): number {
  return data.qaza_tracker.reduce((n, q) => n + Math.max(0, q.count || 0), 0);
}
/** "Read this month" is open in the first 3 days of the Hijri month, folded after. */
export function monthReadingOpen(hijriDay: number): boolean {
  return hijriDay >= 1 && hijriDay <= 3;
}
