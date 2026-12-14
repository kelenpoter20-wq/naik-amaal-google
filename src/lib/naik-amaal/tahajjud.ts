/** Pure Tahajjud / nafl timing rules. All times are minutes from local midnight (0–1439). */

export type SleepBlock = { start: number; end: number };
export type SleepProfile = {
  blocks: SleepBlock[];
  /** Minutes to become fully awake after the alarm. */
  wakeMins: number;
  /** Minutes for wudu and getting ready. */
  wuduMins: number;
  /** Minutes the user wants to pray (min 2 rak'at ≈ 5). */
  prayMins: number;
  /** Could the user move bedtime earlier? */
  flexible: boolean;
};

export const DEFAULT_SLEEP: SleepProfile = {
  blocks: [{ start: 23 * 60, end: 6 * 60 + 30 }],
  wakeMins: 5,
  wuduMins: 10,
  prayMins: 15,
  flexible: true,
};

const DAY = 1440;
const norm = (m: number) => ((m % DAY) + DAY) % DAY;
/** Map a clock time onto the night axis that starts at Maghrib (so the night is one increasing range). */
const onNight = (m: number, maghrib: number) => (norm(m) < maghrib ? norm(m) + DAY : norm(m));

export type TahajjudPlan =
  | {
      ok: true;
      /** Earliest moment Tahajjud is valid for this user (after Isha and after some sleep). */
      windowStart: number;
      /** Subh Sadiq — Tahajjud ends here. */
      fajr: number;
      lastThirdStart: number;
      /** Suggested alarm time. */
      alarm: number;
      /** When prayer actually begins after waking + wudu. */
      prayAt: number;
      /** Minutes of sleep before the alarm in the block that wakes them. */
      sleepBefore: number;
      note: "last_third" | "before_fajr_short" | "after_first_sleep";
    }
  | { ok: false; reason: "no_night_sleep" | "too_tight" };

/**
 * Hanafi: Tahajjud is nafl prayed after Isha and after having slept, ending at Subh Sadiq.
 * We find the sleep block that covers the night, then wake the user as late into it as
 * possible (ideally inside the last third) while leaving wake-up + wudu + prayer before Fajr.
 */
export function planTahajjud(p: SleepProfile, t: { maghrib: number; isha: number; fajr: number }): TahajjudPlan {
  const maghrib = norm(t.maghrib);
  const isha = onNight(t.isha, maghrib);
  const fajr = onNight(t.fajr, maghrib);
  const nightLen = fajr - maghrib;
  const lastThirdStart = maghrib + Math.round((nightLen * 2) / 3);
  const need = p.wakeMins + p.wuduMins + p.prayMins;

  // Sleep blocks clipped to the Isha → Fajr range on the night axis.
  const blocks = p.blocks
    .map((b) => {
      let s = onNight(b.start, maghrib);
      let e = onNight(b.end, maghrib);
      if (e <= s) e += DAY;
      return { s, e };
    })
    .flatMap((b) => [b, { s: b.s - DAY, e: b.e - DAY }])
    .map((b) => ({ s: Math.max(b.s, isha), e: Math.min(b.e, fajr), raw: b.s }))
    .filter((b) => b.e - b.s >= 30)
    .sort((a, b) => a.s - b.s);

  if (!blocks.length) return { ok: false, reason: "no_night_sleep" };

  // Prefer the block that reaches closest to Fajr.
  const b = blocks.reduce((a, c) => (c.e > a.e ? c : a));
  const latestAlarm = fajr - need;
  // The night sleep already ends well before Fajr (split / early sleeper): pray when they naturally wake.
  if (b.e + need <= fajr && b.e < lastThirdStart && b.e - b.s >= 60) {
    return finish(b.e - p.wakeMins, b.s, "after_first_sleep");
  }
  const earliest = b.s + 60; // at least an hour of sleep first
  if (latestAlarm < earliest) {
    // Maybe an earlier block ends before the last third — wake at its natural end.
    const other = blocks.find((x) => x !== b && x.e + need <= fajr && x.e - x.s >= 60);
    if (!other) return { ok: false, reason: "too_tight" };
    const alarm = other.e - p.wakeMins;
    return finish(alarm, other.s, "after_first_sleep");
  }
  // Aim for the last third, otherwise as late as fits; never more than 90 min earlier than the user's normal wake.
  let alarm = Math.max(lastThirdStart, earliest);
  alarm = Math.max(alarm, Math.min(b.e, fajr) - need - 90);
  alarm = Math.min(alarm, latestAlarm);
  const note = alarm >= lastThirdStart ? "last_third" : "before_fajr_short";
  return finish(alarm, b.s, note);

  function finish(alarm: number, sleptFrom: number, note: "last_third" | "before_fajr_short" | "after_first_sleep"): TahajjudPlan {
    return {
      ok: true,
      windowStart: norm(Math.max(isha, sleptFrom + 30)),
      fajr: norm(fajr),
      lastThirdStart: norm(lastThirdStart),
      alarm: norm(alarm),
      prayAt: norm(alarm + p.wakeMins + p.wuduMins),
      sleepBefore: Math.max(0, alarm - sleptFrom),
      note,
    };
  }
}

/**
 * Ishraq / Chasht windows. The sun-rising makruh time is covered with a safety margin
 * (default 20 min) and the zawal makruh time before Dhuhr likewise. These margins are
 * precautions, not rulings in themselves.
 */
export function naflWindows(t: { sunrise: number; dhuhr: number }, margin = { afterSunrise: 20, beforeZawal: 20 }) {
  const ishraqStart = t.sunrise + margin.afterSunrise;
  const zawalSafe = t.dhuhr - margin.beforeZawal;
  const dayQuarter = t.sunrise + Math.round((t.dhuhr - t.sunrise) / 2); // quarter of the day ≈ halfway to zawal
  return {
    ishraq: { start: ishraqStart, end: Math.min(ishraqStart + 60, zawalSafe) },
    chasht: { start: ishraqStart, best: dayQuarter, end: zawalSafe },
  };
}

/** Build a tiny .ics calendar event so the phone's own calendar can remind the user. */
export function tahajjudIcs(alarm: number, dateISO: string, title: string): string {
  const [y, m, d] = dateISO.split("-");
  const hh = String(Math.floor(alarm / 60)).padStart(2, "0");
  const mm = String(alarm % 60).padStart(2, "0");
  const stamp = `${y}${m}${d}T${hh}${mm}00`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NaikAmaal//EN",
    "BEGIN:VEVENT", `UID:tahajjud-${stamp}@naik-amaal`, `DTSTART:${stamp}`, "DURATION:PT15M",
    "RRULE:FREQ=DAILY", `SUMMARY:${title}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", `DESCRIPTION:${title}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}
