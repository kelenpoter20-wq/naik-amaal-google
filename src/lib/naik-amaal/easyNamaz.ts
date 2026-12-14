import type { Preset } from "./profiles";
import { audienceOf } from "./bahar";
import { bookItemSafe, safeBookRows } from "./bookSafety";
import { questionAnswer } from "./textQuality";

/**
 * Easy modern-Urdu rulings from Namaz Ke Ahkam (N) and Islami Behno Ki Namaz (I), Maktaba-tul-Madina,
 * shown beside the exact Bahar-e-Shariat / Fatawa-e-Razaviyyah text they match.
 * g: "f" = women's own matters, "h" = Haiz matters that concern the husband too (married adults).
 */
export type EasyPair = { s: "b" | "f"; id: string; tp: string | null; st: "strong" | "partial" | "cited" | "weak"; pg?: string };
export type EasyBook = "N" | "I" | "F" | "K" | "A" | "Z" | "M" | "S" | "H" | "R" | "L" | "D" | "P" | "W" | "G";
export type EasyItem = { u: string; b: EasyBook; q?: string; qa?: string; pdf?: 1; p: number; p1: number; ch: string; t: string; k: "r" | "x"; c: string; s: number; pr: EasyPair[]; lc?: 1; qc?: "chart"; ref?: { pdf: [number, number]; printed: number | null }; g?: "f" | "h"; a?: "teen"; gp?: string[]; m?: string[]; h?: string; al?: [EasyBook, number][] };
export type EasyTopic = { items: EasyItem[]; cross: string[]; crossItems?: EasyItem[]; see?: [string, string][] };
export type EasyIndex = { failed?: Record<string, number[] | string>; total: number; topics: Record<string, number>; cats: Record<string, { n: string; o: number }> };

const BASE = "/easy-data";
const cache = new Map<string, Promise<unknown>>();
const get = <T,>(path: string): Promise<T> => {
  let p = cache.get(path);
  if (!p) {
    p = fetch(`${BASE}/${path}`).then((r) => { if (!r.ok) throw new Error(path); return r.json(); });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p as Promise<T>;
};
const getBundledTopic = async (id: string): Promise<EasyTopic> => {
  const map = await get<Record<string, string>>("bundles/topics-map.json");
  const file = map[id];
  if (!file) throw new Error(`topics/${id}.json`);
  const bundle = await get<Record<string, EasyTopic>>(`bundles/${file}`);
  const item = bundle[id];
  if (!item) throw new Error(`topics/${id}.json`);
  return item;
};
export const loadEasyIndex = () => get<EasyIndex>("index.json");
export const loadEasyTopic = (id: string) => getBundledTopic(id).then((d) => ({ ...d, items: d.items.filter((i) => bookItemSafe("easy", i.u)), crossItems: (d.crossItems ?? []).filter((i) => bookItemSafe("easy", i.u)) })).catch(() => ({ items: [], cross: [] }) as EasyTopic);
/** Bahar unit id / Fatawa record id → [easy uid, topic] (weak matches excluded). */
export const loadEasyLinks = () => get<Record<string, [string, string][]>>("links.json");
export const loadEasySearch = () => get<[string, string, string, string][]>("search.json").then((rows) => safeBookRows("easy", rows));

export const BOOK_NAME: Record<EasyBook, string> = { N: "Namaz Ke Ahkam", I: "Islami Behno Ki Namaz", F: "Farz Uloom Sikhiye", K: "Kufriya Kalmaat", A: "Bunyadi Aqaid", Z: "Ahkam-e-Zakat", M: "Mukhtasar Fatawa Ahle Sunnat", S: "Islami Shadi", H: "Huqooq Ke Mutaliq", R: "Ahkam-e-Roza o I'tikaf", L: "Halal Kamane Ke Madani Phool", D: "Mayyit Ke Ahkaam", P: "Rafiq-ul-Haramain", W: "Usool-e-Wirasat", G: "Zahiri Gunahon Ki Malomat" };

/**
 * Mechanical PDF-extraction fixes only: drop stray spaces before Arabic marks (zabar/zer/pesh…)
 * and turn "{ }10" list markers into a numbered new line. No letter is added, removed or changed.
 */
export function cleanEasy(t: string): string {
  return t
    .replace(/\{\s*\}\s*(\d+)/g, "\n$1) ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Never label an inferred fragment as an answer; explicit splits are exact source slices. */
export function easyLayers(i: Pick<EasyItem, "t" | "q">): { question: string | null; answer: string | null } {
  const split = questionAnswer(i.t);
  if (split) return { question: i.t.slice(...split.q), answer: i.t.slice(...split.a) };
  if (i.q && i.q !== i.t && i.t.trim()) return { question: i.q, answer: i.t };
  return { question: null, answer: null };
}

/** Whether one easy piece is shown for a profile (the chapter itself is filtered by topicVisible). */
export function easyVisible(i: { g?: "f" | "h" | undefined; a?: "teen" | undefined }, preset: Preset | undefined, showOtherGender = false): boolean {
  const a = audienceOf(preset);
  if (i.a === "teen" && a.stage === "child") return false;
  if (i.g === "h") return a.stage === "adult";
  if (i.g === "f") return a.gender !== "male" || showOtherGender;
  return true;
}

/** Confirmed partners shown directly; weak ones only behind "possible match". */
export const confirmedPairs = (i: Pick<EasyItem, "pr">) => i.pr.filter((p) => p.st !== "weak");
export const weakPairs = (i: Pick<EasyItem, "pr">) => i.pr.filter((p) => p.st === "weak");

/** Nested sub-category tree from each piece's `gp` path; single-child levels are collapsed so groups stay meaningful. */
export type EasyNode = { id: string; label: string; items: EasyItem[]; kids: EasyNode[]; n: number };
export function treeEasy(items: EasyItem[], idx: EasyIndex | null): EasyNode {
  const root: EasyNode = { id: "", label: "", items: [], kids: [], n: 0 };
  for (const it of items) {
    let node = root;
    node.n++;
    for (const g of it.gp ?? [it.c]) {
      let k = node.kids.find((x) => x.id === g);
      if (!k) { k = { id: g, label: idx?.cats[g]?.n ?? g, items: [], kids: [], n: 0 }; node.kids.push(k); }
      node = k; node.n++;
    }
    node.items.push(it);
  }
  const squash = (n: EasyNode): EasyNode => {
    n.kids = n.kids.map(squash);
    const only = n.kids[0];
    if (!n.items.length && n.kids.length === 1 && n.id && only) { return { ...only, label: only.label === "Other" ? n.label : only.label }; }
    return n;
  };
  root.kids = root.kids.map(squash);
  while (!root.items.length && root.kids.length === 1) { const c = root.kids[0]; if (!c) break; root.kids = c.kids; root.items = c.items; }
  return root;
}
