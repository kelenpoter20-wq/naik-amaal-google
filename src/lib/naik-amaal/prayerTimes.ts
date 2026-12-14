/** Hanafi prayer times calculated on the phone (Fajr/Isha 18°, Hanafi Asr, height-corrected Sunrise/Maghrib,
 * precaution minutes). Fully offline; verified against Karachi-method/Hanafi reference timetables in tests. */
import { computeTimes, IHTIYAT, makruhWindows } from "./sunCalc";
export { CITIES, type City } from "./cities";

export const PRAYER_KEYS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerKey = (typeof PRAYER_KEYS)[number];
export type Timings = Record<PrayerKey, string>; // "HH:MM", precautions included
export type PrayerLoc = { lat?: number; lng?: number; accuracy?: number; city?: string; country?: string; label: string; tz?: string | undefined };
export type ElevSource = "map" | "manual" | "city";
export type PrayerCache = {
  loc: PrayerLoc; date: string; timings: Timings; adjust: Partial<Record<PrayerKey, number>>;
  elevation?: number; elevationSource?: ElevSource; useHeight?: boolean; ihtiyat?: boolean;
  sehri?: string; highLat?: boolean;
};

// v2: earlier caches could hold a wrong time zone or stale values, so they are dropped once.
const KEY = "naik-amaal:prayer:v2";

export function readCache(): PrayerCache | null {
  if (typeof window === "undefined") return null;
  try { localStorage.removeItem("naik-amaal:prayer"); return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
export function writeCache(c: PrayerCache) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* ignore */ }
}

const hhmm = (m: number) => { const x = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };

/** Wall-clock date and minutes in an IANA zone (the location's own clock, not the phone's). */
export function nowIn(tz: string | undefined, at = new Date()): { y: number; m: number; d: number; mins: number; key: string } {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz || "Asia/Karachi", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map(x => [x.type, x.value]));
    const y = +p["year"]!, m = +p["month"]!, d = +p["day"]!;
    return { y, m, d, mins: (+p["hour"]! % 24) * 60 + +p["minute"]!, key: `${y}-${m}-${d}` };
  } catch {
    return { y: at.getFullYear(), m: at.getMonth() + 1, d: at.getDate(), mins: at.getHours() * 60 + at.getMinutes(), key: `${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}` };
  }
}

/** UTC offset (hours) of an IANA zone at a moment; falls back to Pakistan (+5). */
export function tzOffset(tz: string | undefined, at: Date): number {
  try {
    const p: Record<string, string> = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz || "Asia/Karachi", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(at).map(x => [x.type, x.value]));
    const asUtc = Date.UTC(+p["year"]!, +p["month"]! - 1, +p["day"]!, +p["hour"]! % 24, +p["minute"]!);
    return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000) / 60;
  } catch { return 5; }
}

/** Sanity guard: times must run in order and Zuhr must sit within 40 min of clock noon ± longitude/zone gap. */
export function timesSane(raw: Record<PrayerKey, number>, lng: number, tzHours: number): boolean {
  const o = PRAYER_KEYS.map(k => raw[k]);
  if (o.some(v => !Number.isFinite(v))) return false;
  for (let i = 1; i < o.length; i++) if (!(o[i]! > o[i - 1]!)) return false;
  const solarNoon = 720 + (tzHours - lng / 15) * 60;
  return Math.abs(raw.Dhuhr - solarNoon) <= 40;
}

/** Pure: a location's timings for the day it currently is THERE (or for `at`'s date there). */
export function localTimings(loc: Required<Pick<PrayerLoc, "lat" | "lng">> & PrayerLoc, at: Date, opts: { elevation?: number; useHeight?: boolean; ihtiyat?: boolean }) {
  const day = nowIn(loc.tz, at);
  const off = tzOffset(loc.tz, new Date(Date.UTC(day.y, day.m - 1, day.d, 12) - tzOffsetGuess(loc.lng)));
  const s = computeTimes(day, loc.lat, loc.lng, off, opts.useHeight === false ? 0 : opts.elevation ?? 0);
  const ih = opts.ihtiyat === false ? null : IHTIYAT;
  const timings = Object.fromEntries(PRAYER_KEYS.map(k => [k, hhmm(s[k] + (ih?.[k] ?? 0))])) as Timings;
  return { timings, raw: s, sehri: hhmm(s.Fajr - (ih ? 3 : 0)), highLat: s.highLat, ok: timesSane(s, loc.lng, off), dayKey: day.key };
}
const tzOffsetGuess = (lng: number) => (lng / 15) * 3600_000;

export function minutesOf(hhmm: string, adjust = 0): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0) + adjust;
}

export const fmt = (mins: number) => {
  const m = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const at = (c: PrayerCache, k: PrayerKey) => minutesOf(c.timings[k], c.adjust[k] ?? 0);

/** Next salah (skips Sunrise) after `nowMins`; wraps to tomorrow's Fajr. */
export function nextPrayer(c: PrayerCache, nowMins: number): { key: PrayerKey; at: number; inMins: number } {
  const order: PrayerKey[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  for (const k of order) { const a = at(c, k); if (a > nowMins) return { key: k, at: a, inMins: a - nowMins }; }
  const a = at(c, "Fajr");
  return { key: "Fajr", at: a, inMins: a + 1440 - nowMins };
}

export type Segment = { from: PrayerKey; to: PrayerKey; start: number; end: number; now: number };
/** The stretch we're in now (Isha→Fajr spans midnight; Fajr→Sunrise counts as Fajr's own window). All in minutes on a continuous line. */
export function currentSegment(c: PrayerCache, nowMins: number): Segment {
  const pts: [PrayerKey, number][] = PRAYER_KEYS.map(k => [k, at(c, k)]);
  const fajr = pts[0]![1], isha = pts[5]![1];
  const ext: [PrayerKey, number][] = [["Isha", isha - 1440], ...pts, ["Fajr", fajr + 1440]];
  for (let i = 0; i < ext.length - 1; i++) {
    const [fk, fs] = ext[i]!, [tk, te] = ext[i + 1]!;
    if (nowMins >= fs && nowMins < te) {
      // Sunrise→Dhuhr is not a prayer window but still counts down to Dhuhr
      return { from: fk, to: tk, start: fs, end: te, now: nowMins };
    }
  }
  return { from: "Isha", to: "Fajr", start: isha, end: fajr + 1440, now: nowMins };
}

export function makruhNow(c: PrayerCache, nowMins: number) {
  return makruhWindows({ Sunrise: at(c, "Sunrise"), Dhuhr: at(c, "Dhuhr"), Maghrib: at(c, "Maghrib") }).find(w => nowMins >= w.from && nowMins < w.to) ?? null;
}

/** Daytime = between Fajr and Maghrib (fallback 6am–6pm). */
export function isDaytime(c: PrayerCache | null, nowMins: number): boolean {
  const start = c ? at(c, "Fajr") : 360;
  const end = c ? at(c, "Maghrib") : 1080;
  return nowMins >= start && nowMins < end;
}

/** Parses "24.8607, 67.0011" or a Google Maps link (…@24.86,67.00… or ?q=24.86,67.00). */
export function parseCoords(raw: string): { lat: number; lng: number } | null {
  const m = raw.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
