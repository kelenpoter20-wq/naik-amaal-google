/** Offline Hanafi prayer-time maths (praytimes.org-style): Fajr/Isha 18°, Hanafi Asr (shadow 2x),
 * Sunrise/Maghrib corrected for height, 1/7-of-night rule when twilight never ends. Pure; times in local minutes. */
export type SunTimes = { Fajr: number; Sunrise: number; Dhuhr: number; Asr: number; Maghrib: number; Isha: number; highLat: boolean };

const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => ((a % b) + b) % b;

function sunPos(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15, 24);
  return { decl: deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L)))), eqt: q / 15 - RA };
}
const julian = (y: number, m: number, d: number) => {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
};

/** Height dip: extra degrees below horizon the sun is still visible from `h` metres. */
export const horizonDip = (h: number) => 0.833 + 0.0347 * Math.sqrt(Math.max(0, h));

export function computeTimes(date: { y: number; m: number; d: number }, lat: number, lng: number, tzHours: number, elevation = 0): SunTimes {
  const jd = julian(date.y, date.m, date.d) - lng / 360;
  const hourAngle = (angle: number, t: number) => {
    const { decl } = sunPos(jd + t / 24);
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat)));
    return c < -1 || c > 1 ? NaN : deg(Math.acos(c)) / 15;
  };
  const noon = (t: number) => fix(12 - sunPos(jd + t / 24).eqt, 24);
  const asrAngle = (t: number) => { const { decl } = sunPos(jd + t / 24); return -deg(Math.atan(1 / (2 + Math.tan(rad(Math.abs(lat - decl)))))); };
  // two passes for accuracy
  let t = { Fajr: 5, Sunrise: 6, Dhuhr: 12, Asr: 13, Maghrib: 18, Isha: 18 };
  for (let i = 0; i < 2; i++) {
    const n = noon(t.Dhuhr);
    t = {
      Fajr: n - hourAngle(18, t.Fajr), Sunrise: n - hourAngle(horizonDip(elevation), t.Sunrise), Dhuhr: n,
      Asr: n + hourAngle(asrAngle(t.Asr), t.Asr), Maghrib: n + hourAngle(horizonDip(elevation), t.Maghrib), Isha: n + hourAngle(18, t.Isha),
    };
  }
  const night = 24 - (t.Maghrib - t.Sunrise);
  let highLat = false;
  // 1/7-night fallback only where twilight genuinely fails (|lat| > 48° or no 18° twilight at all);
  // applying it everywhere wrongly shifted Pakistani summer Fajr/Isha by 15-20 min.
  const far = Math.abs(lat) > 48;
  if (isNaN(t.Fajr) || (far && t.Fajr < t.Sunrise - night / 7)) { t.Fajr = t.Sunrise - night / 7; highLat = true; }
  if (isNaN(t.Isha) || (far && t.Isha > t.Maghrib + night / 7)) { t.Isha = t.Maghrib + night / 7; highLat = true; }
  const adj = (h: number) => Math.round((h + tzHours - lng / 15) * 60);
  return { Fajr: adj(t.Fajr), Sunrise: adj(t.Sunrise), Dhuhr: adj(t.Dhuhr), Asr: adj(t.Asr), Maghrib: adj(t.Maghrib), Isha: adj(t.Isha), highLat };
}

/** Default precaution (ihtiyat) minutes as used by Indo-Pak Hanafi timetables; editable per prayer.
 * Sunrise is negative: the Fajr window is treated as ending earlier. */
export const IHTIYAT = { Fajr: 2, Sunrise: -2, Dhuhr: 5, Asr: 2, Maghrib: 3, Isha: 2 } as const;

/** Makruh windows (local minutes): sunrise ~20 min, Zawal ~ before Dhuhr, yellow sun ~20 min before Maghrib. */
export function makruhWindows(s: { Sunrise: number; Dhuhr: number; Maghrib: number }) {
  return [
    { id: "sunrise" as const, from: s.Sunrise, to: s.Sunrise + 20 },
    { id: "zawal" as const, from: s.Dhuhr - 10, to: s.Dhuhr },
    { id: "sunset" as const, from: s.Maghrib - 20, to: s.Maghrib },
  ];
}
