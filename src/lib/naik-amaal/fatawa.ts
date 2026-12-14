import { bookItemSafe, safeBookRows } from "./bookSafety";
import { questionAnswer } from "./textQuality";
/** Fatawa-e-Razaviyyah (Raza Foundation edition), shown verbatim, sorted into the 142 Bahar-e-Shariat topics. */
export type FatwaSource = { page: number; text: string };
export type Fatwa = { id: string; j: string; no: string | null; p0: number; p1: number; l: number | null; c: "high" | "medium" | "low"; t: string; alt?: string[]; br?: string[]; src?: FatwaSource[]; ix?: string[] };
export type RisalaMeta = { id: string; title: string; j: string; n: number; c: Fatwa["c"]; p0: number; p1: number };
export type FatawaTopic = { items: Fatwa[]; rasail: RisalaMeta[]; lessons: Record<string, string> };
export type Risala = { id: string; topic: string; title: string; j: string; c: Fatwa["c"]; parts: Fatwa[] };
export type FatawaIndex = { total: number; topics: Record<string, { n: number; low: number; r: number }>; jilds: { jild: string; records: number; front: number }[] };
/** [recordId, topicId, opening text, book-index keywords, risalaId?] */
export type FatawaSearchRow = [string, string, string, string, string?];

const BASE = "/fatawa-data";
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
const getBundled = async <T,>(kind: "topics" | "rasail" | "front", id: string): Promise<T> => {
  const map = await get<Record<string, string>>(`bundles/${kind}-map.json`);
  const file = map[id];
  if (!file) throw new Error(`${kind}/${id}.json`);
  const bundle = await get<Record<string, T>>(`bundles/${file}`);
  const item = bundle[id];
  if (item === undefined) throw new Error(`${kind}/${id}.json`);
  return item;
};
export const loadFatawaIndex = () => get<FatawaIndex>("index.json");
export const loadFatawaTopic = (id: string) => getBundled<FatawaTopic>("topics", id).then((d) => ({ ...d, items: d.items.filter((f) => bookItemSafe("fatawa", f.id)) })).catch(() => ({ items: [], rasail: [], lessons: {} }) as FatawaTopic);
/** Never serve a partial treatise as complete: omitted conditions may qualify later rulings. */
export const safeRisala = (d: Risala): Risala => ({ ...d, parts: d.parts.every((f) => bookItemSafe("fatawa", f.id)) ? d.parts : [] });
export const loadRisala = (id: string) => getBundled<Risala>("rasail", id).then(safeRisala);
export const loadFront = (jild: string) => getBundled<Fatwa[]>("front", jild).then((d) => d.filter((f) => bookItemSafe("fatawa", f.id))).catch(() => [] as Fatwa[]);
export const loadFatawaSearch = () => get<FatawaSearchRow[]>("search.json").then((rows) => safeBookRows("fatawa", rows));
/** Bahar unit id → fatawa that explain it further. */
export const loadBaharLinks = () => get<Record<string, [string, string][]>>("bahar-links.json");

/**
 * Exact-word layers of a fatwa: [start,end) slices of the untouched text.
 * q = the question (up to "الجواب"), a = opening of the answer (first sentence, ≤ 320 chars).
 * Returns null slices when the fatwa has no question/answer shape.
 */
export function fatwaLayers(text: string): { q: [number, number] | null; a: [number, number] | null } {
  const split = questionAnswer(text);
  if (!split) return { q: null, a: null };
  const k = split.q[1];
  let qs = 0;
  const firstNl = text.indexOf("\n");
  // Skip the "مسئلہ ۸۵۱ : از … مرسلہ …" header line when a real question follows it.
  if (/^\s*مسئل/.test(text) && firstNl > 0 && firstNl < k - 10) qs = firstNl + 1;
  const q: [number, number] = [qs, k];
  let as = split.a[0];
  while (as < text.length && /[\s:：۔\-]/.test(text.charAt(as))) as++;
  const rest = text.slice(as, as + 320);
  const m = rest.search(/[۔؟!]/);
  const ae = as + (m >= 0 ? m + 1 : rest.length);
  return { q, a: ae > as ? [as, ae] : null };
}

/** Urdu/Arabic normalisation for spelling-tolerant search. */
export function normUr(s: string | null | undefined): string {
  return (s ?? "")
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[هھ]/g, "ہ").replace(/ة/g, "ۃ").replace(/[أإآٱ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ی").replace(/ۓ/g, "ے")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

/** Score a row: every query word must appear (normalised); words in book-index keywords count double. */
export function matchScore(query: string, text: string, keywords = ""): number {
  const words = normUr(query).split(" ").filter((w) => w.length >= 2);
  if (!words.length) return 0;
  const t = normUr(text), k = normUr(keywords);
  let s = 0;
  for (const w of words) {
    const inK = k.includes(w), inT = t.includes(w);
    if (!inK && !inT) return 0;
    s += (inK ? 2 : 0) + (inT ? 1 : 0);
  }
  return s;
}

/** Group a topic's fatawa by the book's own lesson (kitab/risala title), keeping book order; low-confidence ones apart. */
export function groupFatawa(d: FatawaTopic): { main: { id: string; label: string; items: Fatwa[] }[]; low: Fatwa[] } {
  const main: { id: string; label: string; items: Fatwa[] }[] = [];
  const low: Fatwa[] = [];
  for (const f of d.items) {
    if (f.c === "low") { low.push(f); continue; }
    const id = `${f.j}-${f.l ?? "x"}`;
    let g = main[main.length - 1];
    if (!g || g.id !== id) { g = { id, label: (f.l != null && d.lessons[String(f.l)]) || `Jild ${f.j}`, items: [] }; main.push(g); }
    g.items.push(f);
  }
  return { main, low };
}

export const hawala = (f: Pick<Fatwa, "j" | "no" | "p0" | "p1">) =>
  `Fatawa-e-Razaviyyah, Jild ${f.j}${f.no ? `, Masla ${f.no}` : ""}, p.${f.p0}${f.p1 !== f.p0 ? `–${f.p1}` : ""}`;
