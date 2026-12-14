// Short "glance" layer for Bahar-e-Shariat units.
// RULE: never paraphrase. Every piece is a [start,end) slice of the untouched
// unit text, and the slices together cover the whole text in order.
import { GLOSSARY, type GlossEntry } from "./baharGlossary";
export { GLOSSARY };

export type SegRole = "head" | "lead" | "words" | "ask" | "context" | "point" | "if" | "then";
export type Seg = { s: number; e: number; role: SegRole };
export type Extract = { segs: Seg[]; books: string[]; short: boolean; verdict: string | null; shape: string };

const D = "[۰-۹0-9]+";
const HEAD = new RegExp(`^\\s*(حدیث|مسئلہ)\\s*${D}(\\s*(و|،|-)\\s*${D})*\\s*[:：]\\s*`);
const NARR = /(سے\s*(مروی|روایت|راوی)(\s*(کی|ہے|کرتے ہیں|فرماتے ہیں|کہتے ہیں))?|نے\s*روایت\s*کی)/;
const ASK = /(عرض کی|عرض کیا|پوچھا|سوال کیا|دریافت کیا)/g;
const SAID = /(ارشاد فرمایا|فرماتے ہیں|فرمایا)\s*(کہ)?\s*[:：]?\s*/g;
const FOOT = /\(\s*[0-9۰-۹]+\s*\)/;

/** Ruling words the book itself uses — the chip shows the book's own word. Most specific first. */
export const VERDICTS = [
  "فرض", "واجب", "سنت مؤکدہ", "سنت", "مستحب", "مکروہ تحریمی", "مکروہ تنزیہی", "مکروہ", "حرام", "ناجائز", "جائز",
  "فاسد", "باطل", "کفارہ", "قضا", "دم", "صدقہ", "معاف", "ٹوٹ جائے گا", "نہیں ٹوٹے گا", "نہ ٹوٹا", "جاتا رہا",
];

/** Hadith collections, matched literally in the opening lead only. */
export const BOOKS: [string, string][] = [
  ["صحیح بخاری", "Sahih Bukhari"], ["بخاری", "Bukhari"], ["صحیح مسلم", "Sahih Muslim"], ["مسلم", "Muslim"],
  ["ترمذی", "Tirmizi"], ["ابو داود", "Abu Dawood"], ["ابوداود", "Abu Dawood"], ["نسائی", "Nasai"],
  ["ابن ماجہ", "Ibn Majah"], ["امام احمد", "Imam Ahmad"], ["مسند", "Musnad"], ["طبرانی", "Tabarani"],
  ["بیہقی", "Baihaqi"], ["حاکم", "Hakim"], ["دارمی", "Darimi"], ["ادب مفرد", "Adab-ul-Mufrad"],
  ["ابن حبان", "Ibn Hibban"], ["ابن خزیمہ", "Ibn Khuzaimah"], ["دارقطنی", "Daraqutni"], ["مالک", "Imam Malik"],
  ["بزار", "Bazzar"], ["ابو یعلی", "Abu Ya'la"], ["ابن ابی شیبہ", "Ibn Abi Shaibah"], ["عبدالرزاق", "Abdur Razzaq"],
  ["شرح السنہ", "Sharh-us-Sunnah"], ["شعب الایمان", "Shu'ab-ul-Iman"], ["مشکوۃ", "Mishkat"],
];

function cover(len: number, picked: Seg[], fill: SegRole): Seg[] {
  const out: Seg[] = [];
  let at = 0;
  for (const p of picked.sort((a, b) => a.s - b.s)) {
    if (p.s < at || p.e <= p.s) continue;
    if (p.s > at) out.push({ s: at, e: p.s, role: fill });
    out.push(p);
    at = p.e;
  }
  if (at < len) out.push({ s: at, e: len, role: fill });
  return out;
}

const overlaps = (a: Seg, list: Seg[]) => list.some((b) => a.s < b.e && b.s < a.e);

/** Last verdict word in the text = the book's own ruling (rulings usually end with the hukm). */
export function verdictOf(text: string): string | null {
  let best: { w: string; at: number } | null = null;
  for (const w of VERDICTS) {
    const re = wordRe(w);
    let at = -1, m: RegExpExecArray | null;
    while ((m = re.exec(text))) at = m.index + m[1]!.length;
    if (at >= 0 && (!best || at > best.at || (at === best.at && w.length > best.w.length))) best = { w, at };
  }
  return best?.w ?? null;
}

function sentenceStart(text: string, at: number, floor: number) {
  let i = at;
  while (i > floor && !"۔؟!".includes(text[i - 1] ?? "")) i--;
  while (i < at && /\s/.test(text[i] ?? "")) i++;
  return i;
}

function hadith(text: string, h0: number): Extract {
  const len = text.length;
  const picked: Seg[] = h0 ? [{ s: 0, e: h0, role: "head" }] : [];
  const n = NARR.exec(text.slice(h0, h0 + 300));
  const leadEnd = n ? h0 + n.index + n[0].length : h0;
  if (leadEnd > h0) picked.push({ s: h0, e: leadEnd, role: "lead" });
  const lead = text.slice(0, Math.max(leadEnd, Math.min(len, h0 + 120)));
  const books = [...new Set(BOOKS.filter(([u]) => lead.includes(u)).map(([, en]) => en))]
    .filter((b, _, all) => !(b === "Bukhari" && all.includes("Sahih Bukhari")) && !(b === "Muslim" && all.includes("Sahih Muslim")));

  // 1) Quoted words of Huzoor ﷺ.
  const words: Seg[] = [];
  const re = /’’[\s\S]*?‘‘/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) if (m.index >= leadEnd) words.push({ s: m.index, e: m.index + m[0].length, role: "words" });
  // 2) Questions put to Huzoor ﷺ: from the sentence start up to the next "farmaya".
  const asks: Seg[] = [];
  ASK.lastIndex = 0;
  while ((m = ASK.exec(text))) {
    if (m.index < leadEnd) continue;
    const s = Math.max(leadEnd, sentenceStart(text, m.index, leadEnd));
    SAID.lastIndex = m.index;
    const nx = SAID.exec(text);
    let e = nx ? nx.index : len;
    const q = words.find((w) => w.s > m!.index);
    if (q && q.s < e) e = q.s;
    const seg = { s, e, role: "ask" as const };
    if (e > s && !overlaps(seg, words) && !overlaps(seg, asks)) asks.push(seg);
  }
  // 3) No quote marks: the saying runs from after "farmaya:" to the footnote / next question.
  // With quotes present, only the saying that comes BEFORE a question is added (it is the context of the question).
  const limit = words.length ? (asks[0]?.s ?? -1) : text.length;
  {
    SAID.lastIndex = leadEnd;
    while ((m = SAID.exec(text))) {
      if (m.index >= limit) break;
      const s = m.index + m[0].length;
      let e = len;
      const f = FOOT.exec(text.slice(s));
      if (f) e = s + f.index;
      const a = asks.find((x) => x.s >= s);
      if (a && a.s < e) e = a.s;
      SAID.lastIndex = Math.max(SAID.lastIndex, e);
      const seg = { s, e, role: "words" as const };
      if (e - s > 6 && !overlaps(seg, asks) && !overlaps(seg, words)) words.push(seg);
    }
  }
  const all = [...picked, ...asks, ...words];
  const shape = asks.length ? "qa" : words.length ? (text.includes("’’") ? "quote" : "said") : "story";
  return { segs: cover(len, all, "context"), books, short: words.length > 0, verdict: null, shape };
}

function masla(text: string, h0: number): Extract {
  const len = text.length;
  const picked: Seg[] = h0 ? [{ s: 0, e: h0, role: "head" }] : [];
  const body = text.slice(h0);
  const sentences: Seg[] = [];
  const r2 = /[^۔؟]+[۔؟]+(\s*\([۰-۹0-9]+\))*\s*/g;
  let m: RegExpExecArray | null;
  while ((m = r2.exec(body))) sentences.push({ s: h0 + m.index, e: h0 + m.index + m[0].length, role: "point" });
  const verdict = verdictOf(text);
  // A trailing source tag like "(درمختار)" stays with the last point instead of becoming its own bullet.
  const lastS = sentences[sentences.length - 1];
  if (lastS && len - lastS.e < 40) lastS.e = len;
  if (sentences.length >= 2 && len > 140) {
    sentences[0]!.role = "lead";
    return { segs: cover(len, [...picked, ...sentences], "point"), books: [], short: true, verdict, shape: "points" };
  }
  // One sentence "اگر … تو …": If / Then rows.
  const ifAt = body.indexOf("اگر");
  const toM = ifAt >= 0 ? /\s(تو)\s/.exec(body.slice(ifAt + 3)) : null;
  if (ifAt >= 0 && ifAt < 40 && toM) {
    const cut = h0 + ifAt + 3 + toM.index + 1;
    const pre: Seg[] = ifAt > 0 ? [{ s: h0, e: h0 + ifAt, role: "lead" }] : [];
    return { segs: cover(len, [...picked, ...pre, { s: h0 + ifAt, e: cut, role: "if" }, { s: cut, e: len, role: "then" }], "context"), books: [], short: true, verdict, shape: "ifthen" };
  }
  return { segs: cover(len, picked, "context"), books: [], short: false, verdict, shape: "plain" };
}

export function extractUnit(kind: string, text: string): Extract {
  const head = HEAD.exec(text);
  const h0 = head ? head[0].length : 0;
  if (kind === "hadith") return hadith(text, h0);
  if (kind === "masla") return masla(text, h0);
  return { segs: [{ s: 0, e: text.length, role: "context" }], books: [], short: false, verdict: verdictOf(text), shape: "text" };
}

const EDGE = "[\\s،۔:؛()\\[\\]’‘\"!؟]";
const wordRes = new Map<string, RegExp>();
/** Whole-word test (Urdu has no \b): "حد" must not match inside "حدیث". */
export function wordRe(w: string) {
  let r = wordRes.get(w);
  if (!r) { r = new RegExp(`(^|${EDGE})(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=$|${EDGE})`, "g"); wordRes.set(w, r); }
  r.lastIndex = 0;
  return r;
}
export const hasWord = (text: string, w: string) => wordRe(w).test(text);

/** Glossary words found in a unit (longest first, so "سنت مؤکدہ" beats "سنت"). */
export function termsIn(text: string, max = 12): GlossEntry[] {
  const hits = GLOSSARY.filter((g) => hasWord(text, g.w)).sort((a, b) => b.w.length - a.w.length);
  const out: GlossEntry[] = [];
  for (const g of hits) if (!out.some((o) => o.w.includes(g.w))) out.push(g);
  return out.slice(0, max);
}
