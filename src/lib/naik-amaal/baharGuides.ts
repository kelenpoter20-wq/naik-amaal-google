// Three-part chapter guide: Tareeqa (how-to) / Ahadith / Masail.
// Every displayed word comes from the book: a step is an app-written label (an app note)
// pointing at exact slices of book units. Masail stages are contiguous runs in book order
// (the book already follows the order of the act), so each ruling lands in exactly one stage.
import type { BaharUnit } from "./bahar";
import { planFor, stageOf, type StagePlan } from "./baharStages";
import { verdictOf } from "./baharExtract";
import { TAHARAH_GUIDES } from "./baharGuides/taharah";
import { SALAH_GUIDES } from "./baharGuides/salah";
import { IBADAT_GUIDES } from "./baharGuides/ibadat";
import { HAJJ_GUIDES } from "./baharGuides/hajj";
import { CHARACTER_GUIDES } from "./baharGuides/character";
import { CHILDREN_GUIDES } from "./baharGuides/children";
import { MARRIAGE_GUIDES } from "./baharGuides/marriage";
import { BUSINESS_GUIDES } from "./baharGuides/business";
import { LAW_GUIDES } from "./baharGuides/law";
import { BELIEF_GUIDES } from "./baharGuides/beliefs";

/** A slice of one unit: from the first `from` (inclusive) up to the first `until` after it (exclusive). */
export type Piece = { id: string; from?: string; until?: string };
export type GuideStep = { en: string; ru: string; pieces: Piece[] };
export type Guide = {
  kind: "act" | "rules" | "belief";
  steps: GuideStep[];
  stages: { en: string; ru: string; start: string }[];
  /** Ahadith tab follows the stages: each hadith joins the stage of the next ruling after it in the book. */
  hadithByStage?: boolean;
  /** Label for hadith after the last ruling (book order), when hadithByStage is on. */
  hadithTail?: { en: string; ru: string };
};
export type Group = { id: string; label: string; units: BaharUnit[] };

export function slicePiece(text: string, p: Piece): { s: number; e: number } | null {
  const s = p.from ? text.indexOf(p.from) : 0;
  if (s < 0) return null;
  let e = text.length;
  if (p.until) { const u = text.indexOf(p.until, s + 1); if (u < 0) return null; e = u; }
  return { s, e };
}

const P = (id: string, from?: string, until?: string): Piece => ({ id, ...(from ? { from } : {}), ...(until ? { until } : {}) });

// ---- Batch 1: Taharah ----
const WUDU: Guide = {
  kind: "act",
  steps: [
    { en: "When Wudu is Farz, Wajib, Sunnat or Mustahab", ru: "Wuzu kab farz, wajib, sunnat ya mustahab", pieces: [P("u00283"), P("u00284"), P("u00285"), P("u00286"), P("u00288")] },
    { en: "The 4 Faraiz of Wudu & what 'washing' means", ru: "Wuzu ke 4 farz aur 'dhona' ka matlab", pieces: [P("u00230", "احکام فقہی:")] },
    { en: "Faraiz in detail: face, arms, head Masah, feet", ru: "Farz tafseel se: chehra, haath, sar ka masah, paon", pieces: [P("u00234"), P("u00241"), P("u00242"), P("u00243"), P("u00244"), P("u00248"), P("u00249"), P("u00253"), P("u00257", undefined, "وضو کی سنتیں")] },
    { en: "Sunnatain in order: niyyat → Bismillah → hands → Miswak → Kulli → nose → Khilal → thrice → Masah", ru: "Sunnatain tarteeb se: niyyat → Bismillah → haath → miswak → kulli → naak → khilal → teen baar → masah", pieces: [P("u00258"), P("u00259"), P("u00260"), P("u00265"), P("u00266"), P("u00273"), P("u00274"), P("u00275"), P("u00276"), P("u00277"), P("u00279")] },
    { en: "Mustahabbat & Makruhat (the book's numbered list)", ru: "Mustahabbat aur makroohat (kitab ki fehrist)", pieces: [P("u00280"), P("u00281"), P("u00282", undefined, "وضو کے متفرق مسائل")] },
    { en: "What breaks Wudu", ru: "Wuzu kin cheezon se toot-ta hai", pieces: [P("u00292"), P("u00296"), P("u00302"), P("u00317"), P("u00318"), P("u00323"), P("u00328"), P("u00331"), P("u00332"), P("u00335")] },
    { en: "Common myths & doubts", ru: "Aam ghalat-fehmiyan aur shak", pieces: [P("u00340"), P("u00346"), P("u00349"), P("u00350"), P("u00351"), P("u00355")] },
  ],
  stages: [
    { en: "The 4 Faraiz in detail", ru: "Chaar farz tafseel se", start: "u00231" },
    { en: "Sunnatain, Mustahabbat, Makruhat", ru: "Sunnatain, mustahabbat, makroohat", start: "u00258" },
    { en: "When Wudu is needed & misc. rulings", ru: "Wuzu kab zaroori, mutafarriq masail", start: "u00283" },
    { en: "What breaks Wudu", ru: "Wuzu torne wali cheezen", start: "u00292" },
    { en: "Fluids, doubts & breaking mid-Wudu", ru: "Ratoobat, shak, darmiyan mein toot jana", start: "u00341" },
  ],
};

const GHUSL: Guide = {
  kind: "act",
  steps: [
    { en: "What makes Ghusl Farz", ru: "Ghusl kin cheezon se farz hota hai", pieces: [P("u00390", "غسل کن چیزوں سے فرض"), P("u00391"), P("u00394", "(۲) احتلام"), P("u00395"), P("u00404", "(۳) حشفہ"), P("u00410")] },
    { en: "The 3 Faraiz: Kulli, water in the nose, whole body", ru: "Teen farz: kulli, naak mein paani, poora badan", pieces: [P("u00378", "غسل کے مسائل"), P("u00380", "(۲) ناک"), P("u00381", "(۳) تمام ظاہر بدن")] },
    { en: "Sunnat method, step by step", ru: "Sunnat tareeqa, qadam ba qadam", pieces: [P("u00385", "غسل کی سنتیں")] },
    { en: "Things that don't stop Ghusl / excuses", ru: "Jo cheezen ghusl ko nahin rokti / uzr", pieces: [P("u00379"), P("u00383"), P("u00385", undefined, "غسل کی سنتیں"), P("u00388")] },
    { en: "Sunnat Ghusls (Jumu'ah, Eid, Ihram…)", ru: "Sunnat ghusl (Juma, Eid, Ehram…)", pieces: [P("u00414"), P("u00416"), P("u00418")] },
    { en: "Before Ghusl: Quran, Masjid, delay", ru: "Ghusl se pehle: Quran, masjid, takheer", pieces: [P("u00420"), P("u00421"), P("u00422"), P("u00424"), P("u00427"), P("u00430"), P("u00431")] },
  ],
  stages: [
    { en: "The 3 Faraiz & places to take care", ru: "Teen farz aur ehtiyat ki jagahen", start: "u00379" },
    { en: "Sunnat way & manners", ru: "Sunnat tareeqa aur aadab", start: "u00386" },
    { en: "What makes Ghusl Farz; Sunnat Ghusls; rules for the Junub", ru: "Ghusl kab farz; sunnat ghusl; junubi ke ahkaam", start: "u00391" },
  ],
};

const TAYAMMUM: Guide = {
  kind: "act",
  steps: [
    { en: "When Tayammum is allowed", ru: "Tayammum kab jaiz hai", pieces: [P("u00547"), P("u00548"), P("u00549"), P("u00553"), P("u00554")] },
    { en: "Method", ru: "Tareeqa", pieces: [P("u00587")] },
    { en: "The 3 Faraiz", ru: "Teen farz", pieces: [P("u00589"), P("u00597"), P("u00598"), P("u00599"), P("u00604"), P("u00605"), P("u00606")] },
    { en: "Sunnatain", ru: "Sunnatain", pieces: [P("u00609", "تیمم کی سنتیں")] },
    { en: "What Tayammum can be done with", ru: "Kis cheez se tayammum ho sakta hai", pieces: [P("u00613"), P("u00614"), P("u00617"), P("u00621")] },
  ],
  stages: [
    { en: "When allowed, niyyat & the Faraiz", ru: "Kab jaiz, niyyat aur farz", start: "u00547" },
    { en: "Sunnatain & how to wipe", ru: "Sunnatain aur masah ka tareeqa", start: "u00610" },
    { en: "What it can be done with", ru: "Kis cheez se", start: "u00613" },
    { en: "What breaks Tayammum", ru: "Tayammum kin cheezon se toot-ta hai", start: "u00639" },
  ],
};

export const GUIDES: Record<string, Guide> = { wudu: WUDU, ghusl: GHUSL, tayammum: TAYAMMUM, ...TAHARAH_GUIDES, ...SALAH_GUIDES, ...IBADAT_GUIDES, ...HAJJ_GUIDES, ...CHARACTER_GUIDES, ...CHILDREN_GUIDES, ...MARRIAGE_GUIDES, ...BUSINESS_GUIDES, ...LAW_GUIDES, ...BELIEF_GUIDES };

// ---- Masail stages ----
const TAIL = /\(\s*[0-9۰-۹]+\s*\)\s*([^()۔{}[\]]{3,70})$/;
const HEADWORD = /(بیان|سنت|سنتیں|مستحبات|مکروہات|فرائض|واجبات|شرائط|طریقہ|احکام|مسائل|فضائل|اقسام|آداب|اداب|ٹوٹتا)/;

/** Book's own sub-sections: the book restarts "مسئلہ ۱" at each one; label = heading the book left at the previous unit's end. */
export function bookParts(units: BaharUnit[]): Group[] {
  const out: Group[] = [];
  units.forEach((u, i) => {
    if (!out.length || (u.kind === "masla" && u.num === 1 && i > 0)) {
      const m = i > 0 ? TAIL.exec(units[i - 1]!.text.trim()) : null;
      const label = m && HEADWORD.test(m[1]!) ? m[1]!.trim() : "";
      out.push({ id: `p${out.length}`, label, units: [] });
    }
    out[out.length - 1]!.units.push(u);
  });
  return out;
}

export function masailUnits(units: BaharUnit[]) { return units.filter((u) => u.kind !== "hadith"); }

export function masailStages(topicId: string, section: string | undefined, units: BaharUnit[], ur: boolean): Group[] {
  const ms = masailUnits(units);
  const g = GUIDES[topicId];
  if (g?.stages.length) {
    const order = new Map(ms.map((u, i) => [u.id, i]));
    const starts = g.stages.map((s) => order.get(s.start) ?? -1);
    const out: Group[] = [];
    const intro = ms.slice(0, Math.max(0, starts[0]!));
    if (intro.length) out.push({ id: "intro", label: ur ? "Ibtida" : "Introduction", units: intro });
    g.stages.forEach((s, i) => out.push({ id: `s${i}`, label: ur ? s.ru : s.en, units: ms.slice(starts[i]!, i + 1 < starts.length ? starts[i + 1]! : ms.length) }));
    return out.filter((x) => x.units.length);
  }
  const plan = planFor(section);
  if (plan) {
    const by = new Map<string, BaharUnit[]>();
    for (const u of ms) { const s = stageOf(plan, u.text) ?? "general"; by.set(s, [...(by.get(s) ?? []), u]); }
    const out = plan.stages.filter((s) => by.has(s.id)).map((s) => ({ id: s.id, label: ur ? s.ru : s.en, units: by.get(s.id)! }));
    if (by.has("general")) out.push({ id: "general", label: ur ? "Aam masail" : "General rulings", units: by.get("general")! });
    return out;
  }
  const parts = bookParts(ms);
  // No heading in the book: show the opening words of the part's first ruling (book's words, not a summary).
  const opening = (u: BaharUnit) => u.text.replace(/^مسئلہ\s*[0-9۰-۹]+\s*:\s*/, "").split(/\s+/).slice(0, 7).join(" ") + "…";
  return parts.map((p, i) => ({ ...p, label: p.label || `${ur ? "Hissa" : "Part"} ${i + 1} · ${opening(p.units[0]!)}` }));
}

// ---- Ahadith grouping (by the hadith's own words) ----
const HADITH_PLAN: StagePlan = {
  sections: [],
  stages: [
    { id: "virtue", en: "Virtues & reward", ru: "Fazail aur sawab", keys: [["ثواب", 2], ["جنت", 2], ["مغفرت", 2], ["بخش", 2], ["فضیلت", 2], ["درجے", 2], ["نیکیاں", 2], ["محبوب", 1]] },
    { id: "warning", en: "Warnings", ru: "Waeed (daraawa)", keys: [["عذاب", 3], ["جہنم", 3], ["دوزخ", 3], ["لعنت", 3], ["ہلاک", 2], ["گناہ", 1], ["حرام", 1]] },
  ],
};

export function hadithGroups(units: BaharUnit[], ur: boolean, topicId?: string): Group[] {
  const hs = units.filter((u) => u.kind === "hadith");
  const gd = topicId ? GUIDES[topicId] : undefined;
  if (gd?.hadithByStage && gd.stages.length) {
    const starts = new Map(gd.stages.map((s, i) => [s.start, i]));
    const groups: BaharUnit[][] = gd.stages.map(() => []);
    const tail: BaharUnit[] = [];
    let pending: BaharUnit[] = [];
    let cur = 0;
    for (const u of units) {
      if (u.kind === "hadith") { pending.push(u); continue; }
      const si = starts.get(u.id);
      if (si !== undefined) cur = si;
      groups[cur]!.push(...pending);
      pending = [];
    }
    tail.push(...pending);
    const out: Group[] = gd.stages.map((s, i) => ({ id: `h${i}`, label: ur ? s.ru : s.en, units: groups[i]! }));
    if (tail.length) out.push({ id: "tail", label: gd.hadithTail ? (ur ? gd.hadithTail.ru : gd.hadithTail.en) : (ur ? "Mazeed ahadith" : "More ahadith"), units: tail });
    return out.filter((x) => x.units.length);
  }
  const by = new Map<string, BaharUnit[]>();
  for (const u of hs) { const s = stageOf(HADITH_PLAN, u.text) ?? "method"; by.set(s, [...(by.get(s) ?? []), u]); }
  const out = HADITH_PLAN.stages.filter((s) => by.has(s.id)).map((s) => ({ id: s.id, label: ur ? s.ru : s.en, units: by.get(s.id)! }));
  if (by.has("method")) out.push({ id: "method", label: ur ? "Tareeqa aur ahkaam" : "Method & guidance", units: by.get("method")! });
  return out;
}

/** Fallback "key rulings" for chapters whose hand-made guide isn't ready: book units whose own verdict is Farz/Wajib. */
export function keyRulings(units: BaharUnit[]) {
  return masailUnits(units).filter((u) => u.kind === "masla" && ["فرض", "واجب"].includes(verdictOf(u.text) ?? ""));
}
