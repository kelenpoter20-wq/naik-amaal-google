export type Hijri = { day: number; month: number; year: number };

export const HIJRI_MONTHS = ["Muharram", "Safar", "Rabi-ul-Awwal", "Rabi-us-Saani", "Jumada-al-Ula", "Jumada-al-Ukhra", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Zul-Qa'dah", "Zul-Hijjah"];

/** Hijri date from the phone's date, shifted by the moon-sighting offset (Pakistan is often −1). */
export function toHijri(date: Date, offsetDays = 0): Hijri {
  const d = new Date(date.getTime() + offsetDays * 864e5);
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }).formatToParts(d);
  const get = (t: string) => parseInt(parts.find((p) => p.type === t)?.value ?? "0", 10);
  return { day: get("day"), month: get("month"), year: get("year") };
}

export const isRamadan = (h: Hijri) => h.month === 9;
export const hijriLabel = (h: Hijri) => `${h.day} ${HIJRI_MONTHS[h.month - 1] ?? ""} ${h.year} AH`;

/** South-Asian moon sighting usually runs one day behind Umm-al-Qura. */
const SOUTH_ASIA = ["Asia/Karachi", "Asia/Kolkata", "Asia/Calcutta", "Asia/Dhaka"];
export const regionMoonOffset = (tz?: string) => (!tz || SOUTH_ASIA.includes(tz) ? -1 : 0);
/** The user's own offset wins; otherwise the region default (Pakistan when unknown). */
export const effectiveOffset = (userOffset: number | undefined, tz?: string) => userOffset ?? regionMoonOffset(tz);

/** Islamic day begins at Maghrib: after sunset the next Hijri date is shown. */
export const islamicDayAt = (date: Date, offset: number, afterMaghrib: boolean) => toHijri(date, offset + (afterMaghrib ? 1 : 0));

/** Months whose 29th evening decides something (Ramadan start/end, Shawwal, Zul-Hijjah). */
const MOON_MONTHS = [8, 9, 10, 11];
export const moonKey = (h: Hijri) => `${h.year}-${h.month}`;
/** Ask once, only on the evening of the 29th (h = the daytime date, before the Maghrib flip). */
export function moonPrompt(h: Hijri, afterMaghrib: boolean, answers: Record<string, string> | undefined): boolean {
  return afterMaghrib && h.day === 29 && MOON_MONTHS.includes(h.month) && !answers?.[moonKey(h)];
}
