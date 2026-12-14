import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { questionAnswer, qualityReasons } from "./textQuality";
import { bookItemSafe, safeBookRows, type BookSource } from "./bookSafety";
import { easyLayers, cleanEasy } from "./easyNamaz";
import { safeRisala, type Risala } from "./fatawa";
import { recommend } from "./library";

describe("Source-safe religious reading", () => {
  it("withholds an entire treatise if a part is quarantined, without mutating source records", () => {
    const manifest = JSON.parse(readFileSync("src/lib/naik-amaal/book-quarantine.json", "utf8"));
    const id = Object.keys(manifest.fatawa)[0];
    if (!id) throw new Error("Expected a quarantined source record");
    const d: Risala = { id: "test", topic: "wudu", title: "title", j: "1", c: "high", parts: [{ id, j: "1", no: null, p0: 1, p1: 1, l: null, c: "high", t: "original" }] };
    expect(safeRisala(d).parts).toEqual([]);
    expect(d.parts[0]?.t).toBe("original");
  });
  it("never recommends an unverified reading item", () => {
    expect(recommend(9, { itikaf: true }, [], 50).length).toBeGreaterThan(0);
    for (let month = 1; month <= 12; month++) expect(recommend(month, {}, [], 50).every((r) => r.verified)).toBe(true);
  });
  it("never joins legitimate words ending in joining letters", () => {
    expect(cleanEasy("ہم سب مسلمان ہیں")).toBe("ہم سب مسلمان ہیں");
    expect(cleanEasy("ع ن أ ب ي م ا ل ك")).toBe("ع ن أ ب ي م ا ل ك");
  });
  it("quarantines fragmented script instead of repairing by guess", () => {
    expect(qualityReasons({ t: "َو َع ْن َأ ِب ي ُه َر ْي َر َة" }, "mirat")).toContain("fragmented-script");
  });
  it("withholds Volume 4's opening with damaged Quranic Arabic from reading and search", () => {
    expect(bookItemSafe("mirat", "MSH4-0001")).toBe(false);
    expect(safeBookRows("mirat", [["MSH4-0001", "post_salah_dhikr", "opening"]])).toEqual([]);
    expect(qualityReasons({ t: "Source text kept unchanged", qc: "fragmented-script" }, "mirat")).toContain("fragmented-script");
  });
  it("withholds Mishkat 2511's broken opening instead of showing a shortened answer", () => {
    expect(bookItemSafe("mirat", "MSH4-0122")).toBe(false);
    expect(safeBookRows("mirat", [["MSH4-0122", "hajj_core", "broken opening"]])).toEqual([]);
  });
  it("keeps explicit Q/A as exact slices, with the entire conditional answer", () => {
    const text = "سوال : کیا حکم ہے؟ جواب : جائز ہے اگر شرط پوری ہو۔ ورنہ نہیں۔";
    const split = questionAnswer(text);
    expect(split).not.toBeNull();
    if (!split) throw new Error("Expected source markers");
    expect(text.slice(...split.a)).toBe("جائز ہے اگر شرط پوری ہو۔ ورنہ نہیں۔");
    expect(easyLayers({ t: text }).answer).toBe(text.slice(...split.a));
    expect(text.slice(0, split.a[0]) + text.slice(...split.a)).toBe(text);
  });
  it("does not pair two questions with one later answer", () => {
    expect(questionAnswer("سوال : پہلا؟ سوال : دوسرا؟ جواب : دوسرا جواب۔")).toBeNull();
  });
  it("withholds duplicate questions and unanswered fragments", () => {
    const t = "سوال : نماز کا حکم کیا ہے؟";
    expect(qualityReasons({ t, q: t }, "easy")).toContain("question-as-answer");
    expect(qualityReasons({ t }, "easy")).toContain("question-without-answer");
  });
  it("withholds damaged charts and speculative cross-page merges", () => {
    expect(qualityReasons({ t: "اصل متن", qc: "chart" }, "easy")).toContain("damaged-chart");
    expect(qualityReasons({ t: "اصل متن", m: ["next-page"] }, "easy")).toContain("ambiguous-merge");
  });
  it("withholds known inverted questions and contents pages from reading AND search", () => {
    for (const id of ["FZ2-0117", "FZ2-2638", "FZ2-0511"]) expect(bookItemSafe("easy", id)).toBe(false);
    expect(safeBookRows("easy", [["FZ2-2638", "topic", "contents"], ["safe-fixture", "topic", "text"]])).toEqual([["safe-fixture", "topic", "text"]]);
  });
  it("every quarantined source remains intact with its hash and review reason", () => {
    const audit = JSON.parse(readFileSync(".lovable/accuracy/book-review.json", "utf8"));
    const files = new Map<string, Map<string, { t?: string; text?: string }>>();
    for (const row of audit.records) {
      expect(row.reasons.length).toBeGreaterThan(0);
      expect(bookItemSafe(row.source as BookSource, row.id)).toBe(false);
      const path = row.paths[0];
      if (!files.has(path)) {
        const d = JSON.parse(readFileSync(path, "utf8"));
        const records = Array.isArray(d) ? d : d.items ?? d.units ?? d.parts;
        files.set(path, new Map(records.map((i: { u?: string; id?: string }) => [i.u ?? i.id, i])));
      }
      const item = files.get(path)?.get(row.id);
      const text = item?.t ?? item?.text;
      if (text === undefined) throw new Error(`Missing original ${row.id}`);
      expect(createHash("sha256").update(text).digest("hex")).toBe(row.sha256);
    }
  });
  it("no visible topic record matches any configured quarantine rule", () => {
    for (const source of ["easy", "bahar", "fatawa", "mirat"] as const) {
      for (const f of readdirSync(`public/${source}-data/topics`)) {
        const d = JSON.parse(readFileSync(`public/${source}-data/topics/${f}`, "utf8"));
        for (const i of d.items ?? d.units) if (bookItemSafe(source, i.u ?? i.id)) {
          expect(qualityReasons({ ...i, t: i.t ?? i.text }, source), i.u ?? i.id).toEqual([]);
        }
      }
    }
  });
});