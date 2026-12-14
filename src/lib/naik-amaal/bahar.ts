import type { Preset } from "./profiles";
import type { AddonId } from "./addons";
import { bookItemSafe, safeBookRows } from "./bookSafety";

/** Bahar-e-Shariat (Maktaba-tul-Madina, takhreej edition). Text is shown exactly as in the source files. */
export type BaharUnit = { id: string; jild: number; kind: string; num: number | null; hissa: number | null; chapter: string | null; topic: string; p0: number; p1: number; tags: string[]; text: string };
export type BaharHeading = { id: string; title_en: string; type: string; count: number; unit_ids: string[]; hadith_ids?: string[] };
export type BaharTopic = { id: string; section: string; title_en: string; title_ur: string; audience: "all" | "male" | "female"; life_stages: string[]; unit_count: number; unit_ids: string[]; headings?: BaharHeading[] };
export type BaharSection = { id: string; title_en: string; description: string; topic_ids: string[]; unit_count: number };
export type BaharSituation = { id: string; title_en: string; keywords_ur: string[]; scope_topics: string[]; total_matches: number; unit_ids: string[] };
export type BaharIndex = { meta: { counts: Record<string, number>; caveats?: unknown }; sections: BaharSection[]; topics: BaharTopic[]; situations: BaharSituation[]; ruling_tags: Record<string, string> };
export type BaharTopicData = { id: string; units: BaharUnit[]; footnotes: Record<string, string> };

const BASE = "/bahar-data";
let indexP: Promise<BaharIndex> | null = null;
let topicMapP: Promise<Record<string, string>> | null = null;
const bundleP = new Map<string, Promise<Record<string, BaharTopicData>>>();
const topicP = new Map<string, Promise<BaharTopicData>>();
let searchP: Promise<[string, string, string][]> | null = null;

const getJson = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Could not load ${url}`);
  return r.json() as Promise<T>;
};
const getTopicBundle = (file: string) => {
  let p = bundleP.get(file);
  if (!p) {
    p = getJson<Record<string, BaharTopicData>>(`${BASE}/bundles/${file}`);
    p.catch(() => bundleP.delete(file));
    bundleP.set(file, p);
  }
  return p;
};
export const loadIndex = () => (indexP ??= getJson<BaharIndex>(`${BASE}/index.json`));
export function loadTopic(id: string) {
  let p = topicP.get(id);
  if (!p) {
    p = (topicMapP ??= getJson<Record<string, string>>(`${BASE}/bundles/topics-map.json`))
      .then((map) => {
        const file = map[id];
        if (!file) throw new Error(`Could not load ${BASE}/topics/${id}.json`);
        return getTopicBundle(file);
      })
      .then((bundle) => {
        const d = bundle[id];
        if (!d) throw new Error(`Could not load ${BASE}/topics/${id}.json`);
        return { ...d, units: d.units.filter((u) => bookItemSafe("bahar", u.id)) };
      });
    p.catch(() => topicP.delete(id));
    topicP.set(id, p);
  }
  return p;
}
export const loadSearch = () => (searchP ??= getJson<[string, string, string][]>(`${BASE}/search.json`).then((rows) => safeBookRows("bahar", rows)));

/** Life stage + gender of a profile preset. */
export function audienceOf(preset: Preset | undefined): { stage: "child" | "teen" | "adult"; gender: "male" | "female" | "any" } {
  switch (preset) {
    case "kid": return { stage: "child", gender: "any" };
    case "teen": return { stage: "teen", gender: "any" };
    case "women": return { stage: "adult", gender: "female" };
    default: return { stage: "adult", gender: "male" };
  }
}

/**
 * Whether a topic is shown for a profile. Follows the index tags exactly:
 * a topic is visible when its life_stages include the profile's stage
 * (adults also see "elder"). Gender-specific topics show only to that gender
 * unless `showOtherGender` is on (e.g. a husband reading Hayz to help his family).
 */
export function topicVisible(t: Pick<BaharTopic, "audience" | "life_stages">, preset: Preset | undefined, showOtherGender = false): boolean {
  const a = audienceOf(preset);
  const stageOk = t.life_stages.includes(a.stage) || (a.stage === "adult" && t.life_stages.includes("elder"));
  if (!stageOk) return false;
  if (t.audience === "all" || a.gender === "any" || showOtherGender) return true;
  return t.audience === a.gender;
}

/** Pages a unit spans, as footnote keys. */
export const footnoteKeys = (u: Pick<BaharUnit, "jild" | "p0" | "p1">) => {
  const out: string[] = [];
  for (let p = u.p0; p <= u.p1; p++) out.push(`j${u.jild}-p${p}`);
  return out;
};

/** Which Bahar-e-Shariat topics each optional ibadah opens from its (i) button. */
export const ADDON_TOPICS: Partial<Record<AddonId, string[]>> = {
  tahajjud: ["sunan_nawafil"],
  ishraq: ["sunan_nawafil"],
  awwabin: ["sunan_nawafil"],
  salat_tasbih: ["salat_tasbih"],
  salat_hajat: ["salat_hajat", "istikhara", "salat_tawba"],
  nafil_roza: ["roza", "roza_makruhat", "suhoor_iftar", "roza_mannat"],
  itikaf: ["itikaf"],
  sadaqah: ["sadaqa_nafl", "sadaqa_fitr"],
  sick: ["sick_salah"],
  janazah: ["janaza", "graves_isal"],
  qurbani: ["zibah_qurbani", "aqiqa"],
  hajj_umrah: ["hajj_core", "hajj_kinds", "hajj_violations", "hajj_misc"],
  durood_zikr: ["durood", "post_salah_dhikr"],
  learning: ["ilm"],
  parents: ["family_ties"],
  rumours: ["jhoot", "zaban_ghibat"],
  mulk: ["quran_reading"],
};

export const SECTION_UR: Record<string, string> = {
  beliefs: "Aqaid", purity: "Taharat", salah: "Namaz", death: "Maut aur Janazah", zakat: "Zakat aur Sadaqat",
  fasting: "Roza aur Aitikaf", hajj: "Hajj aur Umrah", marriage: "Nikah, Talaq aur Khandan", children: "Bachay aur Bulugh",
  business: "Tijarat aur Kamai", law: "Qanoon, Adalat aur Qasam", character: "Akhlaq aur Rozmarra Adaab",
  inheritance: "Wirasat aur Wasiyyat", reference: "Hawala aur Mazameen",
};
