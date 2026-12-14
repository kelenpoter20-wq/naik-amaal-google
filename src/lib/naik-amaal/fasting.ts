import type { Hijri } from "./hijri";
import type { LocalText } from "./extra";

export type DayKind = "haram" | "sunnah" | "mustahab" | "farz";
export type FastNote = { kind: DayKind; label: LocalText; ref: string };

/** Fasting status for a Hijri day (Hanafi). weekday: 0=Sun … 6=Sat. */
export function fastingFor(h: Hijri, weekday: number): FastNote[] {
  const out: FastNote[] = [];
  const { day: d, month: m } = h;
  if ((m === 10 && d === 1) || (m === 12 && d >= 10 && d <= 13))
    return [{ kind: "haram", label: { en: "Fasting is HARAM today (Eid / Ayyam-ut-Tashreeq)", ur: "Aaj roza rakhna HARAM hai (Eid / Ayyam-e-Tashreeq)" }, ref: "Bahar-e-Shariat, Hissa 5" }];
  if (m === 9) out.push({ kind: "farz", label: { en: "Ramadan — fasting is farz", ur: "Ramadan — roza farz" }, ref: "Qur'an 2:183" });
  if (m === 1 && (d === 9 || d === 10 || d === 11)) out.push({ kind: "sunnah", label: { en: "Ashura — fast the 10th with the 9th or 11th", ur: "Ashura — 10 ke saath 9 ya 11 ka roza" }, ref: "Sahih Muslim 1162 · Bahar-e-Shariat" });
  if (m === 12 && d >= 1 && d <= 9) out.push({ kind: d === 9 ? "sunnah" : "mustahab", label: d === 9 ? { en: "Yaum-e-Arafah — expiates two years of sins", ur: "Yaum-e-Arafa — do saal ke gunahon ka kaffara" } : { en: "First ten of Zul-Hijjah", ur: "Zul-Hijjah ke pehle das din" }, ref: "Sahih Muslim 1162" });
  if (m === 10 && d >= 2) out.push({ kind: "sunnah", label: { en: "Six fasts of Shawwal — like fasting the whole year", ur: "Shawwal ke 6 roze — saal bhar ke roze ka sawaab" }, ref: "Sahih Muslim 1164" });
  if (m === 8 && d === 15) out.push({ kind: "mustahab", label: { en: "15 Sha'ban (after Shab-e-Bara'at)", ur: "15 Sha'ban (Shab-e-Bara'at ke baad)" }, ref: "Sunan Ibn Majah 1388 · Faizan-e-Sunnat" });
  if (m === 8 && d < 15) out.push({ kind: "mustahab", label: { en: "Sha'ban — the Prophet ﷺ fasted most of it", ur: "Sha'ban — Nabi ﷺ aksar roze rakhte" }, ref: "Sahih al-Bukhari 1969" });
  if (m === 7 && d === 27) out.push({ kind: "mustahab", label: { en: "27 Rajab (Mi'raj)", ur: "27 Rajab (Shab-e-Mi'raj)" }, ref: "Faizan-e-Sunnat" });
  if (m === 7 && d <= 3) out.push({ kind: "mustahab", label: { en: "Rajab — a sacred month, fasting is virtuous", ur: "Rajab — hurmat wala mahina, roze ki fazilat" }, ref: "Faizan-e-Sunnat" });
  if (m === 1 && d <= 8) out.push({ kind: "mustahab", label: { en: "Muharram — best fasting after Ramadan", ur: "Muharram — Ramadan ke baad afzal roze" }, ref: "Sahih Muslim 1163" });
  if (d >= 13 && d <= 15 && m !== 9) out.push({ kind: "sunnah", label: { en: "Ayyam-e-Beez (13, 14, 15)", ur: "Ayyam-e-Beez (13, 14, 15)" }, ref: "Sunan an-Nasa'i 2420" });
  if (m !== 9 && (weekday === 1 || weekday === 4)) out.push({ kind: "sunnah", label: weekday === 1 ? { en: "Monday — the Prophet ﷺ fasted: 'the day I was born'", ur: "Peer — Nabi ﷺ roza rakhte: 'is din meri wiladat hui'" } : { en: "Thursday — deeds are presented to Allah", ur: "Jumeraat — aamal Allah ke huzoor pesh hote hain" }, ref: weekday === 1 ? "Sahih Muslim 1162" : "Sunan at-Tirmidhi 747" });
  if (weekday === 5 && out.length === 0) out.push({ kind: "mustahab", label: { en: "Friday alone is makrooh-e-tanzeehi — join it with Thursday or Saturday", ur: "Sirf Jumu'ah ka roza makrooh — Jumeraat ya Hafte ke saath milayein" }, ref: "Sahih al-Bukhari 1985" });
  return out;
}

export type IslamicEvent = { month: number; day?: number; label: LocalText; tip: LocalText };

/** Key days of the Hijri year (Ahl-e-Sunnat observances). */
export const EVENTS: IslamicEvent[] = [
  { month: 1, day: 1, label: { en: "Islamic New Year", ur: "Islami naya saal" }, tip: { en: "Start with tawbah and a niyyah for the year.", ur: "Tauba aur saal bhar ki achhi niyyat se shuru karein." } },
  { month: 1, day: 10, label: { en: "Ashura · Shahadat of Imam Husain", ur: "Ashura · Shahadat-e-Imam Husain" }, tip: { en: "Fast, give Isaal-e-Sawab, be generous to the family; avoid wailing and chest-beating.", ur: "Roza, Isaal-e-Sawab, ghar walon par kushadgi; nauha aur seena-zani se bachein." } },
  { month: 2, day: 25, label: { en: "Urs of Ala Hazrat (25 Safar)", ur: "Urs-e-Ala Hazrat (25 Safar)" }, tip: { en: "Read Kanzul Iman and Hadaiq-e-Bakhshish; send Isaal-e-Sawab.", ur: "Kanzul Iman aur Hadaiq-e-Bakhshish parhein; Isaal-e-Sawab karein." } },
  { month: 3, day: 12, label: { en: "12 Rabi-ul-Awwal · Milad-un-Nabi ﷺ", ur: "12 Rabi-ul-Awwal · Eid Milad-un-Nabi ﷺ" }, tip: { en: "Abundant Durood, Naat, feeding people, lighting with respect; no music or waste.", ur: "Kasrat se Durood, Naat, khana khilana, adab se chiraghan; music aur israaf nahin." } },
  { month: 4, day: 11, label: { en: "Giyarhween Shareef (Ghaus-e-Azam)", ur: "Giyarhween Shareef (Ghaus-e-Azam)" }, tip: { en: "Niyaz and Isaal-e-Sawab for Shaikh Abdul Qadir Jilani.", ur: "Huzoor Ghaus-e-Pak ke Isaal-e-Sawab ki niyaz." } },
  { month: 7, day: 27, label: { en: "Shab-e-Mi'raj", ur: "Shab-e-Mi'raj" }, tip: { en: "Nafl, Durood and a fast on the 27th.", ur: "Nawafil, Durood aur 27 ka roza." } },
  { month: 8, day: 15, label: { en: "Shab-e-Bara'at (night of 14→15)", ur: "Shab-e-Bara'at (14 ki raat)" }, tip: { en: "Make up with people, visit graves, ibadah at night, fast on the 15th. No fireworks.", ur: "Naraaz logon se sulah, qabristan, raat ibadat, 15 ka roza. Pataakhe nahin." } },
  { month: 9, day: 1, label: { en: "Ramadan begins", ur: "Ramadan shuru" }, tip: { en: "Set Quran, Taraweeh and sadaqah goals.", ur: "Quran, Taraweeh aur sadqa ke ahdaaf banayein." } },
  { month: 9, day: 21, label: { en: "Taak raatein begin (Shab-e-Qadr)", ur: "Taak raatein (Shab-e-Qadr talash)" }, tip: { en: "21, 23, 25, 27, 29 — leave screens, stay in ibadah.", ur: "21, 23, 25, 27, 29 — screen chhor kar ibadat." } },
  { month: 10, day: 1, label: { en: "Eid-ul-Fitr", ur: "Eid-ul-Fitr" }, tip: { en: "Pay Sadqa-e-Fitr before Eid salah. Fasting is haram today.", ur: "Eid namaz se pehle Sadqa-e-Fitr. Aaj roza haram." } },
  { month: 12, day: 9, label: { en: "Yaum-e-Arafah", ur: "Yaum-e-Arafa" }, tip: { en: "Fast; Takbeer-e-Tashreeq starts after Fajr until Asr of the 13th.", ur: "Roza; Fajr se 13 ki Asr tak Takbeer-e-Tashreeq." } },
  { month: 12, day: 10, label: { en: "Eid-ul-Adha", ur: "Eid-ul-Adha" }, tip: { en: "Qurbani is wajib on the Sahib-e-Nisab. One who intends Qurbani should not cut hair/nails from 1 Zul-Hijjah (mustahab).", ur: "Sahib-e-nisab par Qurbani wajib. Qurbani karne wala 1 Zul-Hijjah se baal naakhun na kaate (mustahab)." } },
];

/** Events today or within the next `days` Hijri days of this month. */
export function upcomingEvents(h: Hijri, days = 10): (IslamicEvent & { inDays: number })[] {
  return EVENTS.filter(e => e.month === h.month && (e.day ?? 1) >= h.day && (e.day ?? 1) - h.day <= days)
    .map(e => ({ ...e, inDays: (e.day ?? 1) - h.day }));
}

/** Odd nights of the last ten. The night of the 21st begins at Maghrib of the 20th. */
export function isTaakRaat(h: Hijri, afterMaghrib: boolean): number | null {
  if (h.month !== 9) return null;
  const night = afterMaghrib ? h.day + 1 : h.day;
  return [21, 23, 25, 27, 29].includes(night) ? night : null;
}
