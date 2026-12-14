// Step-by-step ("Tariqa") view: whole units placed into stages by the book's own words.
// Stage labels are app labels; unit text is never changed. Each unit lands in exactly one stage.
export type Stage = { id: string; en: string; ru: string; keys: [string, number][] };
export type StagePlan = { sections: string[]; stages: Stage[] };

const HAJJ: Stage[] = [
  { id: "prep", en: "Before travel: is Hajj due, money, conditions", ru: "Safar se pehle: Hajj farz, shara'it, maal", keys: [["فرض ہونے", 3], ["فرض ہے", 1], ["شرائط", 2], ["استطاعت", 3], ["زاد", 2], ["سواری", 2], ["حج بدل", 3], ["نیابت", 3], ["وصیت", 2], ["عدت", 2], ["شوہر", 1], ["قرض", 1], ["فضائل", 1]] },
  { id: "ihram", en: "Miqat & Ihram: niyyat, Talbiyah, what's forbidden", ru: "Miqat aur Ehram: niyyat, Labbaik, mamnu'at", keys: [["میقات", 3], ["احرام", 2], ["تلبیہ", 3], ["لبیک", 3], ["خوشبو", 2], ["سلا ہوا", 2], ["سِلا", 2], ["شکار", 2]] },
  { id: "arrive", en: "Reaching Makkah: Tawaf, Sa'i, Umrah", ru: "Makkah pohanch kar: Tawaf, Sa'i, Umrah", keys: [["طواف قدوم", 4], ["حجر اسود", 3], ["استلام", 3], ["رمل", 3], ["اضطباع", 3], ["سعی", 3], ["صفا", 3], ["مروہ", 3], ["ملتزم", 3], ["مقام ابراہیم", 2], ["طواف", 1], ["عمرہ", 2], ["مسجد الحرام", 2]] },
  { id: "d8", en: "8 Zil-Hajj: to Mina", ru: "8 Zil-Hajj: Mina rawangi", keys: [["آٹھویں", 4], ["ترویہ", 4], ["منیٰ کو", 2]] },
  { id: "d9", en: "9 Zil-Hajj: Arafat & Muzdalifah", ru: "9 Zil-Hajj: Arafat aur Muzdalifah", keys: [["عرفات", 3], ["عرفہ", 3], ["وقوف", 3], ["مزدلفہ", 3], ["مشعر", 3], ["نویں", 3]] },
  { id: "d10", en: "10 Zil-Hajj: Rami, Qurbani, Halq, Tawaf-e-Ziyarat", ru: "10 Zil-Hajj: Rami, Qurbani, Halq, Tawaf-e-Ziyarat", keys: [["دسویں", 4], ["جمرۂ عقبہ", 4], ["جمرہ عقبہ", 4], ["قربانی", 2], ["ہدی", 3], ["حلق", 3], ["قصر", 2], ["طواف زیارت", 5], ["طواف افاضہ", 5]] },
  { id: "d11", en: "11–13 Zil-Hajj: Rami at the three Jamarat", ru: "11–13 Zil-Hajj: teeno Jamarat ki Rami", keys: [["گیارہویں", 4], ["بارہویں", 4], ["تیرہویں", 4], ["تشریق", 3], ["رمی", 2], ["کنکری", 2], ["جمرہ", 2]] },
  { id: "wida", en: "Farewell Tawaf", ru: "Tawaf-e-Wida (rukhsat)", keys: [["طواف وداع", 5], ["وداع", 3], ["طواف رخصت", 5], ["طواف صدر", 5]] },
  { id: "madina", en: "Madinah & Ziyarat of Huzoor ﷺ", ru: "Madinah aur Roza-e-Aqdas ki haaziri", keys: [["مدینہ", 3], ["روضہ", 3], ["مسجد نبوی", 3], ["زیارت اقدس", 4], ["شفاعت", 1]] },
  { id: "mistakes", en: "Mistakes: Dam, Sadqa, Jaza", ru: "Ghaltiyan: Dam, Sadqa, Jaza", keys: [["دم", 1], ["جزا", 2], ["بدنہ", 2], ["جنایت", 2], ["کفارہ", 1]] },
];

const ROZA: Stage[] = [
  { id: "moon", en: "Moon sighting & who must fast", ru: "Chand dekhna aur kis par roza farz", keys: [["چاند", 3], ["رویت", 3], ["ہلال", 3], ["شہادت", 2], ["فرض ہے", 1], ["بالغ", 1]] },
  { id: "niyyat", en: "Niyyat (intention)", ru: "Niyyat", keys: [["نیت", 3]] },
  { id: "sehri", en: "Sehri", ru: "Sehri", keys: [["سحری", 4], ["صبح صادق", 2]] },
  { id: "day", en: "During the day: doesn't break / makruh", ru: "Din mein: nahin toot-ta / makrooh", keys: [["نہیں ٹوٹتا", 4], ["نہ ٹوٹا", 4], ["نہیں جاتا", 3], ["مکروہ", 2], ["بھول کر", 3], ["مسواک", 2]] },
  { id: "breaks", en: "What breaks the fast", ru: "Roza kis cheez se toot-ta hai", keys: [["ٹوٹ", 2], ["فاسد", 3], ["جاتا رہا", 3], ["جاتا رہے گا", 3]] },
  { id: "qaza", en: "Qaza, Kaffarah, Fidyah", ru: "Qaza, Kaffara, Fidya", keys: [["کفارہ", 4], ["فدیہ", 4], ["قضا", 2]] },
  { id: "excuse", en: "Excuses: travel, illness, women", ru: "Uzr: safar, bimari, khawateen", keys: [["مسافر", 3], ["سفر", 2], ["مریض", 3], ["بیمار", 3], ["حیض", 3], ["نفاس", 3], ["حاملہ", 3], ["دودھ پلانے", 3], ["بوڑھا", 3]] },
  { id: "iftar", en: "Iftar", ru: "Iftar", keys: [["افطار", 4], ["غروب", 2]] },
];

export const STAGE_PLANS: StagePlan[] = [
  { sections: ["hajj"], stages: HAJJ },
  { sections: ["fasting"], stages: ROZA },
];

export const planFor = (section: string | undefined) => STAGE_PLANS.find((p) => section && p.sections.includes(section)) ?? null;

// Whole-word match: short keys like "دم" must not hit "آدمی" / "قدم".
const B = "(?:^|[\\s،۔:؛()\\[\\]’‘\"])";
const reCache = new Map<string, RegExp>();
const count = (t: string, k: string) => {
  let re = reCache.get(k);
  if (!re) { re = new RegExp(`${B}${k}${k.length <= 3 ? "(?=$|[\\s،۔:؛()\\[\\]’‘\"])" : ""}`, "g"); reCache.set(k, re); }
  return t.match(re)?.length ?? 0;
};

/** Best stage by weighted key hits; ties go to the earlier stage. null = "General". */
export function stageOf(plan: StagePlan, text: string): string | null {
  let best: { id: string; sc: number } | null = null;
  for (const st of plan.stages) {
    const sc = st.keys.reduce((a, [k, w]) => a + count(text, k) * w, 0);
    if (sc > 0 && (!best || sc > best.sc)) best = { id: st.id, sc };
  }
  return best?.id ?? null;
}
