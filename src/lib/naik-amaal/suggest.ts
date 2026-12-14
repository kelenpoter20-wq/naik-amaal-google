import type { AddonId } from "./addons";

export type Suggestion = { id: string; addon?: AddonId; libraryTag?: string; en: string; ur: string };

/** Keyword rules (English + Roman Urdu). Runs on the phone only. */
const RULES: { id: string; words: RegExp; s: Omit<Suggestion, "id"> }[] = [
  {
    id: "sick",
    words: /\b(sick|ill|hospital|fever|bemar|beemar|bimar|hospital|bukhar|ilaj|operation)\b/i,
    s: { addon: "sick", en: "Someone is unwell? Turn on “Visiting the sick” for Sunnah ways to care for them.", ur: "Koi bemar hai? “Bemar ki iyadat” on karein — khidmat ke Sunnat tareeqay." },
  },
  {
    id: "death",
    words: /\b(passed away|died|death|funeral|janaza|janazah|inteqal|intiqal|wafat|faut)\b/i,
    s: { addon: "janazah", en: "Someone passed away? Turn on “Janazah & Isal-e-Sawab” for what to do and dua.", ur: "Kisi ka inteqal hua? “Janazah aur Isal-e-Sawab” on karein — kya karna hai aur dua." },
  },
  {
    id: "hajj",
    words: /\b(hajj|umrah|umra|makkah|madinah|madina)\b/i,
    s: { libraryTag: "hajj", en: "Planning Hajj or Umrah? Open the Hajj & Umrah reading below.", ur: "Hajj ya Umrah ka irada? Neeche Hajj/Umrah ki kitab kholein." },
  },
  {
    id: "wake",
    words: /\b(overslept|couldn'?t wake|can'?t wake|late for fajr|uth nahi|uth nahin|aankh nahi khuli|so gaya|so gayi)\b/i,
    s: { addon: "tahajjud", en: "Waking up is hard? The Tahajjud planner builds a realistic alarm around your sleep.", ur: "Uthna mushkil hai? Tahajjud planner aap ki neend ke hisaab se alarm banata hai." },
  },
  {
    id: "helped",
    words: /\b(helped|taught|helped him|helped her|madad ki|sikhaya|samjhaya|khidmat)\b/i,
    s: { en: "You helped someone today — record it under “Helping others do good”.", ur: "Aaj kisi ki madad ki — “Doosron ko naiki mein madad” mein likh lein." },
  },
  {
    id: "gave",
    words: /\b(gave|charity|sadqa|sadaqah|khairat|diya|khilaya)\b/i,
    s: { addon: "sadaqah", en: "Giving is a habit worth tracking — turn on the Sadaqah add-on.", ur: "Dena achhi aadat hai — Sadaqah add-on on karein." },
  },
];

export function suggestFrom(text: string, enabled: Partial<Record<AddonId, boolean>>, dismissed: string[] = []): Suggestion[] {
  if (!text?.trim()) return [];
  return RULES.filter((r) => r.words.test(text))
    .filter((r) => !dismissed.includes(r.id))
    .filter((r) => !r.s.addon || !enabled[r.s.addon])
    .map((r) => ({ id: r.id, ...r.s }));
}
