/** Detection is conservative, not a scholarly certificate. Never reconstruct words by joining letters. */
export type QualityReason = "empty" | "fragmented-script" | "replacement-character" | "question-without-answer" | "question-as-answer" | "scrambled-question" | "contents-page" | "damaged-chart" | "uncertain-placement" | "ambiguous-merge" | "incomplete-explanation";
export type TextRecord = { t: string; q?: string; h?: string; qc?: string; lc?: number; c?: string; m?: string[] };
const MARKS = "[\\s\\u064B-\\u065F\\u0670\\u06D6-\\u06ED]*";
const spaced = (s: string) => [...s].join(MARKS);
const answer = new RegExp(`(?:${spaced("الجواب")}|${spaced("جواب")})[\\s:：۔\\-]*`, "g");
const question = new RegExp(`${spaced("سوال")}[\\s:：۔\\-]*`, "g");
const compact = (s: string) => s.replace(/[\s\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");

/** Views are exact substrings; the full input remains the authoritative expanded text. */
export function questionAnswer(text: string): { q: [number, number]; a: [number, number] } | null {
  const answers = [...text.matchAll(answer)], questions = [...text.matchAll(question)];
  const a = answers[0];
  // Multiple Q/A pairs stay together; a parser must not attach a later answer to an earlier question.
  if (!a || answers.length !== 1 || questions.length > 1) return null;
  const q = questions[0];
  const start = q ? q.index : 0;
  const end = a.index;
  const body = end + a[0].length;
  if (start >= end || !text.slice(body).trim()) return null;
  return { q: [start, end], a: [body, text.length] };
}

export function qualityReasons(i: TextRecord, source: "easy" | "bahar" | "fatawa" | "mirat"): QualityReason[] {
  const out: QualityReason[] = [];
  const t = i.t, n = compact(t);
  if (!t.trim()) out.push("empty");
  if (t.includes("\uFFFD")) out.push("replacement-character");
  // Five isolated letter/mark clusters in a row are suspect, not proof that spaces may be deleted.
  const tokens = t.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").split(/\s+/).filter(Boolean);
  let run = 0;
  for (const w of tokens) {
    run = /^[\u0621-\u063A\u0641-\u064A\u066E-\u06D3][\u064B-\u065F\u0670]*$/.test(w) || /^[\u064B-\u065F\u0670]+$/.test(w) ? run + 1 : 0;
    if (run >= 5) { out.push("fragmented-script"); break; }
  }
  const qs = [...t.matchAll(question)], as = [...t.matchAll(answer)];
  const q = qs[0], a = as[0];
  if ((q || /کیا\s*فرماتے/.test(t.slice(0, 350))) && !a) out.push("question-without-answer");
  if (q && a && (a.index < q.index || /[؟?]/.test(t.slice(0, q.index)))) out.push("scrambled-question");
  if (i.q && compact(i.q) === n && !a) out.push("question-as-answer");
  if (i.q && compact(i.q) !== n && !a && (/^سوال/.test(n) || /[؟?]\s*$/.test(t))) out.push("question-as-answer");
  if (a && !t.slice(a.index + a[0].length).trim()) out.push("question-without-answer");
  // Quarantine an orphan question even if the upstream extractor omitted its marker.
  if (source === "easy" && !a && /[؟?]\s*(?:\(\)\d+)?\s*$/.test(t) && t.length < 500) out.push("question-without-answer");
  const numbers = t.match(/[0-9۰-۹٠-٩]{2,}/g) ?? [];
  if (numbers.length >= 10 && numbers.length / Math.max(1, tokens.length) > 0.055 && /سبق|فہرست|تعریف|بیان/.test(t) && !a) out.push("contents-page");
  if (i.qc === "chart") out.push("damaged-chart");
  if (i.qc === "fragmented-script") out.push("fragmented-script");
  if (i.lc || i.c === "low") out.push("uncertain-placement");
  if (i.m?.length) out.push("ambiguous-merge");
  if (source === "mirat" && t.length < 140) out.push("incomplete-explanation");
  return [...new Set(out)];
}