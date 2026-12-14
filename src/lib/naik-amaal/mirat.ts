import type { Preset } from "./profiles";
import { audienceOf } from "./bahar";
import { bookItemSafe, safeBookRows } from "./bookSafety";

/**
 * Mirat-ul-Manajih Sharh Mishkat-ul-Masabih (Mufti Ahmad Yar Khan Naeemi), pre-split by scripts/build-mirat-data.py.
 * `t` is an exact suffix of the book's Urdu text (scrambled PDF Arabic dropped); `t.slice(0,e)` = translation, rest = sharh.
 * `st` is the stage in the act's lifecycle (virtues → when required → method → what breaks it …).
 */
export type MiratPlace = { s: "b" | "f"; id: string; w: string; x: string };
export type MiratItem = { u: string; v: number; n: number | null; o: number; c: string; st: number; t: string; e: number; h: string; pg: string; kb?: string; bab?: string; fs?: string; rf: "duplicate_in_big_books" | "partly_in_big_books" | "possible_overlap_review" | "unique"; pb: MiratPlace[]; al: string[]; inf?: 1; g?: "h" };
export type MiratTopic = { stages: Record<string, [string, string]>; items: MiratItem[]; hidden: Record<string, string> };
export type MiratIndex = { total: number; topics: Record<string, number>; missing: number[]; failed: number[]; volumes: number[] };

const cache = new Map<string, Promise<unknown>>();
const get = <T,>(path: string): Promise<T> => {
  let p = cache.get(path);
  if (!p) { p = fetch(`/mirat-data/${path}`).then((r) => { if (!r.ok) throw new Error(path); return r.json(); }); p.catch(() => cache.delete(path)); cache.set(path, p); }
  return p as Promise<T>;
};
const getBundledTopic = async (id: string): Promise<MiratTopic> => {
  const map = await get<Record<string, string>>("bundles/topics-map.json");
  const file = map[id];
  if (!file) throw new Error(`topics/${id}.json`);
  const bundle = await get<Record<string, MiratTopic>>(`bundles/${file}`);
  const item = bundle[id];
  if (!item) throw new Error(`topics/${id}.json`);
  return item;
};
export const loadMiratIndex = () => get<MiratIndex>("index.json");
export const loadMiratTopic = (id: string) => getBundledTopic(id).then((d) => ({ ...d, items: d.items.filter((i) => bookItemSafe("mirat", i.u)), hidden: Object.fromEntries(Object.entries(d.hidden).filter(([, uid]) => bookItemSafe("mirat", uid))) })).catch(() => ({ stages: {}, items: [], hidden: {} }) as MiratTopic);
export const loadMiratSearch = () => get<[string, string, string, string][]>("search.json").then((rows) => safeBookRows("mirat", rows));

/** Haiz/Nifas sharh: women's chapter is already gated by topicVisible; also shown to married adult men. */
export function miratVisible(i: Pick<MiratItem, "g">, preset: Preset | undefined): boolean {
  if (i.g === "h") return audienceOf(preset).stage === "adult";
  return true;
}

/** Group by lifecycle stage, in stage order then Mishkat book order. */
export function miratStages(d: MiratTopic, ur: boolean): { id: number; label: string; items: MiratItem[] }[] {
  const by = new Map<number, MiratItem[]>();
  for (const it of [...d.items].sort((a, b) => a.st - b.st || a.o - b.o)) { const l = by.get(it.st) ?? []; l.push(it); by.set(it.st, l); }
  return [...by.entries()].map(([id, items]) => ({ id, label: d.stages[id]?.[ur ? 1 : 0] ?? "", items }));
}

/**
 * Bahar units hidden from the Ahadith tab because the same hadith is now shown with full sharh.
 * Only kind "hadith" units can ever be hidden — anything carrying a ruling (masla) stays. User can restore all.
 */
export function hiddenBaharIds(d: MiratTopic | null, units: { id: string; kind: string }[], restored: boolean): Set<string> {
  if (!d || restored) return new Set();
  const kind = new Map(units.map((u) => [u.id, u.kind]));
  return new Set(Object.keys(d.hidden).filter((id) => kind.get(id) === "hadith"));
}

/** Split into parts of at most `size`, so long stages stay readable. */
export function chunk<T>(xs: T[], size = 30): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < xs.length; i += size) out.push(xs.slice(i, i + size));
  return out;
}
