import type { LocalText } from "./extra";
import type { AddonId } from "./addons";

/** Tagged reading items. New booklets are added here with tags and are recommended automatically. */
export type ReadingItem = {
  id: string;
  title: LocalText;
  book: string;
  section?: string;
  months?: number[];
  occasions?: string[];
  subjects?: string[];
  addons?: AddonId[];
  situations?: string[];
  verified: boolean;
  url?: string;
};

export const LIBRARY: ReadingItem[] = [
  { id: "muharram", months: [1], occasions: ["ashura"], subjects: ["history"], book: "Faizan-e-Sunnat / Dawat-e-Islami booklets", title: { en: "Muharram & Ashura — fasting 9–10 or 10–11, Karbala", ur: "Muharram aur Ashura — 9–10 ya 10–11 ka roza, Karbala" }, verified: false },
  { id: "rabi1", months: [3], occasions: ["milad"], subjects: ["seerah"], book: "Dawat-e-Islami booklets", title: { en: "Rabi-ul-Awwal — Seerah and the Milad of the Prophet ﷺ", ur: "Rabi-ul-Awwal — Seerat aur Milad-e-Mustafa ﷺ" }, verified: false },
  { id: "rabi2", months: [4], occasions: ["gyarwi"], subjects: ["awliya"], book: "Dawat-e-Islami booklets", title: { en: "Rabi-us-Saani — Ghaus-e-Azam and Isal-e-Sawab", ur: "Rabi-us-Saani — Ghaus-e-Azam aur Isal-e-Sawab" }, verified: false },
  { id: "rajab", months: [7], occasions: ["miraj"], subjects: ["fasting"], book: "Faizan-e-Sunnat / booklets", title: { en: "Rajab — Mi'raj and preparing for Ramadan", ur: "Rajab — Me'raj aur Ramadan ki tayyari" }, verified: false },
  { id: "shaban", months: [8], occasions: ["shab-e-barat"], subjects: ["tawbah", "fasting"], book: "Dawat-e-Islami booklets", title: { en: "Sha'ban — Shab-e-Bara'at, tawbah and fasting", ur: "Shaban — Shab-e-Baraat, tauba aur roza" }, verified: false },
  { id: "ramadan", months: [9], subjects: ["fasting", "itikaf"], addons: ["itikaf"], book: "Faizan-e-Sunnat", section: "Faizan-e-Ramadan", title: { en: "Faizan-e-Ramadan — fasting, Taraweeh, I'tikaf, Laylat-ul-Qadr", ur: "Faizan-e-Ramadan — roza, taraweeh, aitikaf, Shab-e-Qadr" }, verified: true },
  { id: "ramadan-bs", months: [9, 8], subjects: ["fasting", "itikaf"], addons: ["itikaf"], book: "Bahar-e-Shariat", section: "Part 5 — Roza & Aitikaf", title: { en: "Bahar-e-Shariat — rulings of fasting and I'tikaf", ur: "Bahar-e-Shariat — roze aur aitikaf ke masail" }, verified: true },
  { id: "zakat", months: [9, 8], subjects: ["zakat"], book: "Bahar-e-Shariat", section: "Part 5 — Zakat", title: { en: "Zakat & Sadaqat-ul-Fitr rulings", ur: "Zakat aur Sadqa-e-Fitr ke masail" }, verified: true },
  { id: "shawwal", months: [10], subjects: ["fasting"], book: "Dawat-e-Islami booklets", title: { en: "Shawwal — six fasts and Eid etiquette", ur: "Shawwal — chhe roze aur Eid ke aadab" }, verified: false },
  { id: "hajj", months: [11, 12], occasions: ["hajj"], subjects: ["hajj"], situations: ["hajj"], book: "Rafeeq-ul-Haramain (Dawat-e-Islami)", title: { en: "Hajj & Umrah — step-by-step guide", ur: "Hajj aur Umrah — qadam ba qadam" }, verified: true },
  { id: "qurbani", months: [12], occasions: ["eid-ul-adha"], subjects: ["qurbani"], book: "Bahar-e-Shariat", section: "Part 15 — Qurbani", title: { en: "Qurbani rulings — who must, animal, distribution", ur: "Qurbani ke masail — kis par wajib, janwar, taqseem" }, verified: true },
  { id: "dhulhijjah-10", months: [12], subjects: ["fasting"], book: "Dawat-e-Islami booklets", title: { en: "First ten days of Dhul-Hijjah — Arafah fast, Takbir-e-Tashreeq", ur: "Zul-Hijjah ke pehle das din — Arafah ka roza, Takbeer-e-Tashreeq" }, verified: false },
  { id: "ghibat", subjects: ["tongue"], book: "Faizan-e-Sunnat", section: "Ghibat ki Tabah-kariyan", title: { en: "Ghibat ki Tabah-kariyan — backbiting in detail", ur: "Ghibat ki Tabah-kariyan — ghibat tafseel se" }, verified: true },
  { id: "janaiz", addons: ["janazah", "sick"], situations: ["death", "sick"], subjects: ["janazah"], book: "Bahar-e-Shariat", section: "Part 4 — Janaiz / Iyadat", title: { en: "Sick visiting, Janazah and Isal-e-Sawab rulings", ur: "Iyadat, Janazah aur Isal-e-Sawab ke masail" }, verified: true },
  { id: "nawafil", addons: ["tahajjud", "ishraq"], subjects: ["nafl"], book: "Bahar-e-Shariat", section: "Part 4 — Nawafil", title: { en: "Tahajjud, Ishraq, Chasht, Awwabin", ur: "Tahajjud, Ishraq, Chasht, Awwabeen" }, verified: true },
  { id: "adab-taam", subjects: ["sunnah"], book: "Faizan-e-Sunnat", section: "Adab-e-Ta'am", title: { en: "Sunnahs of eating", ur: "Khane ki Sunnatein" }, verified: true },
];

export function recommend(hijriMonth: number, enabled: Partial<Record<AddonId, boolean>>, situations: string[] = [], limit = 3): ReadingItem[] {
  const score = (r: ReadingItem) =>
    (r.months?.includes(hijriMonth) ? 3 : 0) +
    (r.months?.includes((hijriMonth % 12) + 1) ? 1 : 0) +
    (r.addons?.some((a) => enabled[a]) ? 2 : 0) +
    (r.situations?.some((s) => situations.includes(s)) ? 4 : 0);
  return LIBRARY.map((r) => ({ r, s: score(r) }))
    // Only bibliographic titles, not unverified fasting instructions embedded in titles.
    .filter((x) => x.s > 0 && x.r.verified)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.r);
}
