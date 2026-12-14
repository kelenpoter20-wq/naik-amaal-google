import { describe, expect, it } from "vitest";
import { createHash as sourceHash } from "node:crypto";
import { naflWindows, planTahajjud, DEFAULT_SLEEP } from "./tahajjud";
import { suggestFrom } from "./suggest";
import { addonOn } from "./addons";
import { normalize } from "./store";
import { holdStep, tapsToUndo, undoWindowMs } from "./tapPace";
import { currentYear, paidOf, parseAmount, remainingOf, removalConfirmed, type ZakatYear } from "./zakat";

const steady = (gap: number, n: number) => Array.from({ length: n }, (_, i) => i * gap);

describe("Durood smart undo", () => {
  it("window is 75% of a 2-second pace", () => {
    expect(undoWindowMs(steady(2000, 10))).toBe(1500);
  });
  it("window is 75% of a 10-second pace", () => {
    expect(undoWindowMs(steady(10000, 10))).toBe(7500);
  });
  it("removes both extra taps of a burst inside one second", () => {
    const t = steady(2000, 10);
    const last = t[t.length - 1]!;
    expect(tapsToUndo([...t, last + 2000, last + 2300, last + 2600])).toBe(2);
  });
  it("removes just one tap when there was no burst", () => {
    expect(tapsToUndo(steady(2000, 10))).toBe(1);
  });
});

describe("Hold to speed up", () => {
  it("does nothing for the first second, then 1, 2, 5, 10", () => {
    expect([500, 1200, 3000, 5000, 8000].map(holdStep)).toEqual([0, 1, 2, 5, 10]);
  });
});

describe("Zakat", () => {
  const year: ZakatYear = {
    id: "y", label: "1448", due: 100000, startDate: "2026-01-01",
    payments: [
      { id: "a", date: "2026-01-02", amount: 20000 },
      { id: "b", date: "2026-02-02", amount: 30000 },
      { id: "c", date: "2026-03-02", amount: 9999, removedAt: "2026-03-03T00:00:00Z" },
    ],
  };
  it("Rs 1,00,000 due, 20,000 + 30,000 paid leaves 50,000", () => {
    expect(paidOf(year)).toBe(50000);
    expect(remainingOf(year)).toBe(50000);
  });
  it("removal needs the exact amount retyped", () => {
    expect(removalConfirmed("20,000", 20000)).toBe(true);
    expect(removalConfirmed("2000", 20000)).toBe(false);
  });
  it("rejects zero, negative and decimal amounts", () => {
    expect([parseAmount("0"), parseAmount("-5"), parseAmount("10.5")]).toEqual([null, null, null]);
  });
});

import { fastingFor, isTaakRaat } from "./fasting";
import { canSee } from "./masail";
import { parseCoords } from "./prayerTimes";

describe("Fasting days", () => {
  it("Eid-ul-Fitr and 10-13 Zul-Hijjah are haram", () => {
    expect(fastingFor({ day: 1, month: 10, year: 1448 }, 2)[0]!.kind).toBe("haram");
    expect(fastingFor({ day: 13, month: 12, year: 1448 }, 2)[0]!.kind).toBe("haram");
  });
  it("Monday outside Ramadan is Sunnah", () => {
    expect(fastingFor({ day: 5, month: 3, year: 1448 }, 1).some(f => f.kind === "sunnah")).toBe(true);
  });
  it("odd nights: 20 Ramadan after Maghrib is the 21st night", () => {
    expect(isTaakRaat({ day: 20, month: 9, year: 1448 }, true)).toBe(21);
    expect(isTaakRaat({ day: 20, month: 9, year: 1448 }, false)).toBeNull();
  });
});

describe("Masail audience", () => {
  it("kids never see teen or adult rulings; teen-only hidden from adults", () => {
    expect(canSee("teen", "kid")).toBe(false);
    expect(canSee("adult", "teen")).toBe(false);
    expect(canSee("teenOnly", "men")).toBe(false);
    expect(canSee("teenOnly", "teen")).toBe(true);
  });
});

describe("Zakat reset", () => {
  it("a reset year is no longer shown", () => {
    const y = { id: "a", label: "2026", due: 1000, startDate: "2026-01-01", payments: [], closed: true, resetAt: "2026-11-02" };
    expect(currentYear([y])).toBeNull();
  });
});

describe("Coordinates", () => {
  it("reads plain numbers and Maps links", () => {
    expect(parseCoords("24.86071, 67.00113")).toEqual({ lat: 24.86071, lng: 67.00113 });
    expect(parseCoords("https://maps.google.com/@31.5204,74.3587,15z")).toEqual({ lat: 31.5204, lng: 74.3587 });
  });
});

const T = { maghrib: 17 * 60 + 30, isha: 19 * 60, fajr: 5 * 60 };
describe("Tahajjud planner", () => {
  it("normal sleeper 23:00–06:30 wakes inside the last third, before Fajr", () => {
    const p = planTahajjud(DEFAULT_SLEEP, T);
    if (!p.ok) throw new Error("no plan");
    // night 17:30→05:00 = 690 min, last third from 01:10
    expect(p.lastThirdStart).toBe(70);
    expect(p.alarm).toBeGreaterThanOrEqual(70);
    expect(p.alarm + 5 + 10 + 15).toBeLessThanOrEqual(300);
  });
  it("split sleeper wakes after first sleep", () => {
    const p = planTahajjud({ ...DEFAULT_SLEEP, blocks: [{ start: 21 * 60, end: 23 * 60 }, { start: 5 * 60 + 30, end: 9 * 60 }] }, T);
    expect(p.ok && p.note).toBe("after_first_sleep");
  });
  it("day sleeper (night shift) gets no night plan", () => {
    const p = planTahajjud({ ...DEFAULT_SLEEP, blocks: [{ start: 9 * 60, end: 16 * 60 }] }, T);
    expect(p.ok).toBe(false);
  });
});
describe("Ishraq / Chasht", () => {
  it("adds a 20-minute margin after sunrise and before zawal", () => {
    const w = naflWindows({ sunrise: 6 * 60 + 30, dhuhr: 12 * 60 + 10 });
    expect(w.ishraq.start).toBe(6 * 60 + 50);
    expect(w.chasht.end).toBe(11 * 60 + 50);
  });
});
describe("Add-ons and suggestions", () => {
  it("optional modules are off by default, reflections on", () => {
    expect(addonOn({}, "tahajjud")).toBe(false);
    expect(addonOn({}, "ikhlas")).toBe(true);
  });
  it("suggests the sick module from Roman Urdu, never auto-enables", () => {
    expect(suggestFrom("ammi bemar hain", {}).map((s) => s.addon)).toContain("sick");
    expect(suggestFrom("ammi bemar hain", { sick: true }).length).toBe(0);
  });
  it("old backups gain empty add-on data without losing edits", () => {
    const n = normalize({ practices: [{ id: "x", practice_name: "Mine", practice_type: "Sunnah", weight: 1, is_default: false }] });
    expect(n.addons).toEqual({});
    expect(n.practices[0]!.practice_name).toBe("Mine");
  });
});

import { readFileSync, existsSync } from "node:fs";
import { topicVisible } from "./bahar";

describe("Bahar-e-Shariat coverage", () => {
  const idx = JSON.parse(readFileSync("public/bahar-data/index.json", "utf8"));
  const src = JSON.parse(readFileSync("src/lib/naik-amaal/bahar-coverage.json", "utf8")) as Record<string, [string, number]>;
  it("has 14 sections, 142 topics, 20 situations", () => {
    expect(idx.sections.length).toBe(14); expect(idx.topics.length).toBe(142); expect(idx.situations.length).toBe(20);
  });
  it("every one of the 14,424 units sits in a topic file with unchanged text length", () => {
    const seen = new Set<string>();
    for (const t of idx.topics) {
      expect(existsSync(`public/bahar-data/topics/${t.id}.json`)).toBe(true);
      const d = JSON.parse(readFileSync(`public/bahar-data/topics/${t.id}.json`, "utf8"));
      for (const u of d.units) { seen.add(u.id); expect(u.text.length).toBe(src[u.id]![1]); }
    }
    expect(seen.size).toBe(14424);
    expect(Object.keys(src).length).toBe(14424);
  });
  it("every topic is in a section", () => {
    const inSec = new Set(idx.sections.flatMap((s: { topic_ids: string[] }) => s.topic_ids));
    for (const t of idx.topics) expect(inSec.has(t.id)).toBe(true);
  });
});

describe("Bahar-e-Shariat audience filter", () => {
  it("kids don't see Hayz or Nikah Mahr; teens see Hayz only if women... teen sees roza", () => {
    expect(topicVisible({ audience: "female", life_stages: ["teen", "adult"] }, "kid")).toBe(false);
    expect(topicVisible({ audience: "all", life_stages: ["adult"] }, "teen")).toBe(false);
    expect(topicVisible({ audience: "all", life_stages: ["teen", "adult"] }, "teen")).toBe(true);
  });
  it("men don't see women-only topics unless they opt in; women see them", () => {
    const hayz = { audience: "female" as const, life_stages: ["teen", "adult"] };
    expect(topicVisible(hayz, "men")).toBe(false);
    expect(topicVisible(hayz, "men", true)).toBe(true);
    expect(topicVisible(hayz, "women")).toBe(true);
    expect(topicVisible({ audience: "male", life_stages: ["adult"] }, "women")).toBe(false);
  });
  it("adults see elder topics like Janazah", () => {
    expect(topicVisible({ audience: "all", life_stages: ["adult", "elder"] }, "men")).toBe(true);
  });
});

import { readdirSync } from "node:fs";
import { extractUnit } from "./baharExtract";
describe("Bahar short view never changes the book", () => {
  const dir = "public/bahar-data/topics";
  const units = readdirSync(dir).flatMap((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")).units as { kind: string; text: string }[]);
  it("covers all 14,424 entries letter-for-letter", () => {
    expect(units.length).toBe(14424);
    for (const u of units) {
      const x = extractUnit(u.kind, u.text);
      expect(x.segs.map((s) => u.text.slice(s.s, s.e)).join("")).toBe(u.text);
      for (let i = 1; i < x.segs.length; i++) expect(x.segs[i]?.s).toBe(x.segs[i - 1]?.e);
    }
  });
  it("Prophet's words come only from the quote marks", () => {
    const t = "حدیث ۱: امام بخاری نے ادب مفرد میں ابوہریرہ رضی اللہ تعالی عنہ سے روایت کی حضور فرماتے ہیں : ’’باہم ہدیہ کرو‘‘ (6) ";
    const x = extractUnit("hadith", t);
    expect(x.segs.filter((s) => s.role === "words").map((s) => t.slice(s.s, s.e))).toEqual(["’’باہم ہدیہ کرو‘‘"]);
    expect(x.books).toContain("Adab-ul-Mufrad");
  });
});

import { termsIn, verdictOf } from "./baharExtract";
import { planFor, stageOf } from "./baharStages";
describe("Bahar easy view round 2", () => {
  it("keeps the question asked to Huzoor ﷺ and his answer", () => {
    const t = "حدیث ۱۴: بیہقی نے ابن عمر رضی اللہ تعالی عنہما سے روایت کی کہ رسول اﷲ نے فرمایا: دلوں میں زنگ لگ جاتی ہے۔ عرض کی یارسول اﷲ! اس کی جلا کس چیز سے ہوگی فرمایا: ’’کثرت سے موت کو یادکرنے سے۔‘‘ (3)";
    const x = extractUnit("hadith", t);
    const get = (r: string) => x.segs.filter((s) => s.role === r).map((s) => t.slice(s.s, s.e).trim());
    expect(get("ask")[0]).toBe("عرض کی یارسول اﷲ! اس کی جلا کس چیز سے ہوگی");
    expect(get("words")).toContain("’’کثرت سے موت کو یادکرنے سے۔‘‘");
    expect(get("words")[0]).toBe("دلوں میں زنگ لگ جاتی ہے۔");
    expect(x.shape).toBe("qa");
  });
  it("verdict chip uses the book's own word, whole words only", () => {
    expect(verdictOf("ایسا کرنا ناجائز ہے")).toBe("ناجائز");
    expect(verdictOf("آدمی نے قدم رکھا")).toBeNull();
  });
  it("hard words never match inside another word", () => {
    expect(termsIn("یہ حدیث ہے").map((g) => g.w)).not.toContain("حد");
    expect(termsIn("میقات سے احرام باندھے").map((g) => g.w)).toEqual(expect.arrayContaining(["میقات", "احرام"]));
  });
  it("Hajj steps: Arafat goes to 9th, Rami of Jamrat-ul-Aqabah to 10th", () => {
    const p = planFor("hajj")!;
    expect(stageOf(p, "نویں تاریخ عرفات میں وقوف کرے")).toBe("d9");
    expect(stageOf(p, "دسویں کو جمرۂ عقبہ کی رمی کرے")).toBe("d10");
    expect(stageOf(p, "آدمی نے قدم رکھا")).toBeNull();
  });
});

import { GUIDES, slicePiece, masailStages, masailUnits, hadithGroups } from "./baharGuides";
describe("Bahar three-part chapter guides", () => {
  const idx = JSON.parse(readFileSync("public/bahar-data/index.json", "utf8"));
  it("every guide piece points at real book text and every stage start exists", () => {
    for (const [id, g] of Object.entries(GUIDES)) {
      const m = new Map(JSON.parse(readFileSync(`public/bahar-data/topics/${id}.json`, "utf8")).units.map((u: { id: string }) => [u.id, u]));
      for (const s of g.steps) for (const p of s.pieces) { const u = m.get(p.id) as { text: string } | undefined; expect(u, p.id).toBeTruthy(); expect(slicePiece(u!.text, p), `${p.id} ${p.from ?? ""}`).not.toBeNull(); }
      for (const s of g.stages) expect(m.has(s.start), s.start).toBe(true);
      const order = masailUnits([...m.values()] as never).map((u) => u.id);
      const pos = g.stages.map((s) => order.indexOf(s.start));
      pos.forEach((p, i) => { expect(p, `${id} ${g.stages[i]!.start} not a ruling`).toBeGreaterThanOrEqual(0); if (i) expect(p, `${id} stage order`).toBeGreaterThan(pos[i - 1]!); });
    }
  });
  it("in all 142 chapters every ruling sits in exactly one Masail stage and every hadith in the Ahadith tab", () => {
    for (const t of idx.topics) {
      const units = JSON.parse(readFileSync(`public/bahar-data/topics/${t.id}.json`, "utf8")).units;
      const placed = masailStages(t.id, t.section, units, false).flatMap((g) => g.units.map((u) => u.id));
      expect(new Set(placed).size).toBe(placed.length);
      expect(placed.sort()).toEqual(masailUnits(units).map((u: { id: string }) => u.id).sort());
      const h = hadithGroups(units, false, t.id).flatMap((g) => g.units.map((u) => u.id));
      expect(new Set(h).size).toBe(h.length);
      expect(h.length).toBe(units.filter((u: { kind: string }) => u.kind === "hadith").length);
    }
  });
  it("every one of the 142 chapters now has a hand-made guide", async () => {
    const idx = JSON.parse(require("fs").readFileSync("public/bahar-data/index.json", "utf8"));
    const missing = idx.topics.map((t: { id: string }) => t.id).filter((id: string) => !GUIDES[id]);
    expect(missing).toEqual([]);
  });
  it("Marriage, business & law: all 49 chapters guided; Qurbani has a full step guide", () => {
    const ids = ["nikah","nikah_mahr","nikah_slaves_turns","spouse_rights","wedding_customs","slave_nikah","talaq","talaq_rest","impotence","iddat_nafaqa","custody","kasb","trade_basics","trade_options","trade_invalid","trade_iqala_murabaha","trade_rights_claims","trade_salam_istisna","riba","qard","kafalat_hawala","shirkat","shirkat_fasida","mudarabat","wadiat_ariyat","hiba","ijara","ijara_cancel_wala","wakalat","wakalat_more","ghasb","shufa_taqsim","muzaraat","agri","rahn","rahn_more","lost_found","waqf","zibah_qurbani","qaza_court","shahadat","dawa_iqrar_sulh","qasam","mannat","hudood","qisas","diyat","siyar","freeing_slaves"];
    expect(ids.length).toBe(49);
    for (const id of ids) expect(GUIDES[id]?.steps.length, id).toBeGreaterThan(0);
    expect(GUIDES["zibah_qurbani"]!.steps.length).toBeGreaterThanOrEqual(12);
  });
  it("Character & children: all 22 chapters have hand-made guides", () => {
    for (const id of ["jhoot","zaban_ghibat","hasad_zulm_gussa","family_ties","character_haya","friends","nazar_satr","adab_daily","adab_buying_quran","lahw","halal_haram_living","competition","amr_bil_maruf","ilm","riya","safar_adab","naming","aqiqa","khatna","grooming_child_rites","bulugh","ikrah_hajr"]) expect(GUIDES[id]?.steps.length, id).toBeGreaterThan(2);
  });
  it("Hajj: all 4 chapters guided; Arafat ahadith sit with Mina & Arafat, Madinah ahadith in their own group", () => {
    for (const id of ["hajj_core", "hajj_kinds", "hajj_violations", "hajj_misc"]) expect(GUIDES[id]?.steps.length).toBeGreaterThan(3);
    const core = JSON.parse(readFileSync("public/bahar-data/topics/hajj_core.json", "utf8")).units;
    const arafat = hadithGroups(core, false, "hajj_core").find((g) => g.label === "Mina & Arafat")!;
    expect(arafat.units.map((u) => u.id)).toContain("u04014");
    const misc = JSON.parse(readFileSync("public/bahar-data/topics/hajj_misc.json", "utf8")).units;
    const mad = hadithGroups(misc, false, "hajj_misc").find((g) => g.id === "tail")!;
    expect(mad.units.map((u) => u.id)).toContain("u04445");
  });
  it("Wudu guide opens with the book's 4 Faraiz passage", () => {
    const u = JSON.parse(readFileSync("public/bahar-data/topics/wudu.json", "utf8")).units.find((x: { id: string }) => x.id === "u00230");
    const r = slicePiece(u.text, GUIDES["wudu"]!.steps[1]!.pieces[0]!)!;
    expect(u.text.slice(r.s, r.e)).toContain("وضو میں چار فرض ہیں");
  });
});

import { buildPalette as _bp, contrastRatio as _cr, hexToOklch as _h2o, oklchToHex as _o2h } from "./palette";
describe("custom theme palette", () => {
  const parse = (v: string | undefined) => v!.match(/[\d.]+/g)!.map(Number) as [number, number, number];
  it("keeps text readable (>=4.5:1) for every hue, tone, harmony and mode", () => {
    for (const mode of ["light", "dark"] as const)
      for (let hue = 0; hue < 360; hue += 15)
        for (const tone of [0, 0.5, 1])
          for (const chroma of [0.05, 0.18, 0.3])
            for (const harmony of ["calm", "bold", "balanced", "soft"] as const) {
              const v = _bp({ hue, chroma, tone, harmony }, mode).vars;
              expect(_cr(parse(v["--foreground"]), parse(v["--background"]))).toBeGreaterThanOrEqual(4.5);
              expect(_cr(parse(v["--primary-foreground"]), parse(v["--primary"]))).toBeGreaterThanOrEqual(4.5);
              expect(_cr(parse(v["--muted-foreground"]), parse(v["--background"]))).toBeGreaterThanOrEqual(4.5);
            }
  });
  it("round-trips hex colours", () => {
    const o = _h2o("#1e90ff")!;
    expect(_o2h(o.L, o.C, o.H)).toBe("#1e90ff");
  });
});

import { fatwaLayers, matchScore, normUr, groupFatawa } from "./fatawa";
describe("Fatawa-e-Razaviyyah integration", () => {
  const cov = JSON.parse(readFileSync("src/lib/naik-amaal/fatawa-coverage.json", "utf8")) as Record<string, string>;
  it("places all 6,063 records exactly once", () => {
    expect(Object.keys(cov).length).toBe(6063);
  });
  it("every topic file uses a real Bahar topic and keeps text verbatim slices", () => {
    const idx = JSON.parse(readFileSync("public/bahar-data/index.json", "utf8"));
    const ids = new Set(idx.topics.map((t: { id: string }) => t.id));
    for (const f of readdirSync("public/fatawa-data/topics")) {
      const tid = f.replace(/\.json$/, "");
      expect(ids.has(tid)).toBe(true);
      const d = JSON.parse(readFileSync(`public/fatawa-data/topics/${f}`, "utf8"));
      for (const it of d.items) {
        expect(cov[it.id]).toBe(`topic:${tid}`);
        const { q, a } = fatwaLayers(it.t);
        if (q) expect(q[0] <= q[1] && q[1] <= it.t.length).toBe(true);
        if (a && q) expect(a[0] > q[1] && a[1] <= it.t.length).toBe(true);
      }
      const g = groupFatawa(d);
      expect(g.main.reduce((n, x) => n + x.items.length, 0) + g.low.length).toBe(d.items.length);
    }
  });
  it("splits a question from its answer opening", () => {
    const t = "مسئلہ ۱ : از لاہور\nکیا فرماتے ہیں علمائے دین؟\nالجواب : ہوجائے گی۔ باقی تفصیل";
    const { q, a } = fatwaLayers(t);
    expect(t.slice(q![0], q![1]).trim()).toBe("کیا فرماتے ہیں علمائے دین؟");
    expect(t.slice(a![0], a![1])).toBe("ہوجائے گی۔");
  });
  it("search ignores diacritics and letter variants", () => {
    expect(normUr("روزَہ")).toBe(normUr("روزه"));
    expect(matchScore("روزه افطار", "روزَہ کا افطار")).toBeGreaterThan(0);
    expect(matchScore("زکات", "روزہ")).toBe(0);
  });
});

import { computeTimes, horizonDip } from "./sunCalc";
import { currentSegment, localTimings, nowIn, timesSane, tzOffset, type PrayerCache } from "./prayerTimes";
import { sampleGrid } from "./elevation";
describe("Hanafi prayer times (offline)", () => {
  const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  it("Karachi 11 Nov 2026 matches AlAdhan Karachi/Hanafi within 1 min", () => {
    const t = computeTimes({ y: 2026, m: 11, d: 11 }, 24.8607, 67.0011, 5, 0);
    const ref = { Fajr: 327, Dhuhr: 736, Asr: 971, Isha: 1145 }; // 05:27 12:16 16:11 19:05
    for (const [k, v] of Object.entries(ref)) expect(Math.abs(t[k as "Fajr"] - v)).toBeLessThanOrEqual(1);
  });
  it("height makes Maghrib later and Sunrise earlier", () => {
    const flat = computeTimes({ y: 2026, m: 11, d: 11 }, 33.9, 73.39, 5, 0), high = computeTimes({ y: 2026, m: 11, d: 11 }, 33.9, 73.39, 5, 2168);
    expect(high.Maghrib).toBeGreaterThan(flat.Maghrib); expect(high.Sunrise).toBeLessThan(flat.Sunrise);
    expect(horizonDip(0)).toBeCloseTo(0.833);
  });
  it("precautions: Zuhr +5 and Sehri 3 min before raw Fajr", () => {
    const loc = { lat: 24.8607, lng: 67.0011, label: "K", tz: "Asia/Karachi" };
    const d = new Date(2026, 10, 11), on = localTimings(loc, d, {}), off = localTimings(loc, d, { ihtiyat: false });
    expect(hm(on.raw.Dhuhr + 5)).toBe(on.timings.Dhuhr.replace(/^0/, ""));
    expect(off.timings.Dhuhr).not.toBe(on.timings.Dhuhr);
    expect(on.sehri < off.timings.Fajr).toBe(true);
  });
  it("hours bar segment: after Isha counts to tomorrow's Fajr", () => {
    const c = { timings: { Fajr: "05:00", Sunrise: "06:30", Dhuhr: "12:00", Asr: "15:30", Maghrib: "17:30", Isha: "19:00" }, adjust: {} } as unknown as PrayerCache;
    const s = currentSegment(c, 20 * 60);
    expect([s.from, s.to, s.end - s.now]).toEqual(["Isha", "Fajr", 540]);
    const z = currentSegment(c, 13 * 60);
    expect([z.from, z.to, z.end - z.now]).toEqual(["Dhuhr", "Asr", 150]);
  });
  // Reference: Karachi University method, Hanafi Asr (AlAdhan method=1 school=1), no height, no precautions.
  const REF: [string, number, number, string, string, Record<string, string>][] = [["Karachi", 24.8607, 67.0011, "Asia/Karachi", "17-11-2026", {"Fajr": "05:30", "Sunrise": "06:50", "Dhuhr": "12:17", "Asr": "16:08", "Maghrib": "17:44", "Isha": "19:03"}], ["Karachi", 24.8607, 67.0011, "Asia/Karachi", "21-06-2026", {"Fajr": "04:14", "Sunrise": "05:43", "Dhuhr": "12:34", "Asr": "17:16", "Maghrib": "19:24", "Isha": "20:53"}], ["Karachi", 24.8607, 67.0011, "Asia/Karachi", "21-12-2026", {"Fajr": "05:51", "Sunrise": "07:12", "Dhuhr": "12:30", "Asr": "16:12", "Maghrib": "17:48", "Isha": "19:09"}], ["Karachi", 24.8607, 67.0011, "Asia/Karachi", "01-03-2026", {"Fajr": "05:39", "Sunrise": "06:55", "Dhuhr": "12:44", "Asr": "16:55", "Maghrib": "18:34", "Isha": "19:50"}], ["Lahore", 31.5204, 74.3587, "Asia/Karachi", "17-11-2026", {"Fajr": "05:08", "Sunrise": "06:32", "Dhuhr": "11:47", "Asr": "15:26", "Maghrib": "17:03", "Isha": "18:27"}], ["Lahore", 31.5204, 74.3587, "Asia/Karachi", "21-06-2026", {"Fajr": "03:19", "Sunrise": "04:58", "Dhuhr": "12:04", "Asr": "17:01", "Maghrib": "19:11", "Isha": "20:50"}], ["Lahore", 31.5204, 74.3587, "Asia/Karachi", "21-12-2026", {"Fajr": "05:31", "Sunrise": "06:58", "Dhuhr": "12:01", "Asr": "15:26", "Maghrib": "17:03", "Isha": "18:30"}], ["Lahore", 31.5204, 74.3587, "Asia/Karachi", "01-03-2026", {"Fajr": "05:09", "Sunrise": "06:30", "Dhuhr": "12:15", "Asr": "16:20", "Maghrib": "18:00", "Isha": "19:21"}], ["Islamabad", 33.6844, 73.0479, "Asia/Karachi", "17-11-2026", {"Fajr": "05:15", "Sunrise": "06:41", "Dhuhr": "11:53", "Asr": "15:27", "Maghrib": "17:04", "Isha": "18:30"}], ["Islamabad", 33.6844, 73.0479, "Asia/Karachi", "21-06-2026", {"Fajr": "03:14", "Sunrise": "04:58", "Dhuhr": "12:10", "Asr": "17:10", "Maghrib": "19:21", "Isha": "21:05"}], ["Islamabad", 33.6844, 73.0479, "Asia/Karachi", "21-12-2026", {"Fajr": "05:39", "Sunrise": "07:08", "Dhuhr": "12:06", "Asr": "15:25", "Maghrib": "17:03", "Isha": "18:33"}], ["Islamabad", 33.6844, 73.0479, "Asia/Karachi", "01-03-2026", {"Fajr": "05:14", "Sunrise": "06:37", "Dhuhr": "12:20", "Asr": "16:23", "Maghrib": "18:04", "Isha": "19:27"}], ["Peshawar", 34.0151, 71.5249, "Asia/Karachi", "17-11-2026", {"Fajr": "05:21", "Sunrise": "06:48", "Dhuhr": "11:59", "Asr": "15:32", "Maghrib": "17:09", "Isha": "18:36"}], ["Peshawar", 34.0151, 71.5249, "Asia/Karachi", "21-06-2026", {"Fajr": "03:18", "Sunrise": "05:03", "Dhuhr": "12:16", "Asr": "17:17", "Maghrib": "19:28", "Isha": "21:13"}], ["Peshawar", 34.0151, 71.5249, "Asia/Karachi", "21-12-2026", {"Fajr": "05:46", "Sunrise": "07:15", "Dhuhr": "12:12", "Asr": "15:30", "Maghrib": "17:09", "Isha": "18:38"}], ["Peshawar", 34.0151, 71.5249, "Asia/Karachi", "01-03-2026", {"Fajr": "05:20", "Sunrise": "06:43", "Dhuhr": "12:26", "Asr": "16:29", "Maghrib": "18:10", "Isha": "19:33"}], ["Quetta", 30.1798, 66.975, "Asia/Karachi", "17-11-2026", {"Fajr": "05:36", "Sunrise": "06:59", "Dhuhr": "12:17", "Asr": "15:58", "Maghrib": "17:35", "Isha": "18:58"}], ["Quetta", 30.1798, 66.975, "Asia/Karachi", "21-06-2026", {"Fajr": "03:54", "Sunrise": "05:31", "Dhuhr": "12:34", "Asr": "17:27", "Maghrib": "19:37", "Isha": "21:14"}], ["Quetta", 30.1798, 66.975, "Asia/Karachi", "21-12-2026", {"Fajr": "05:58", "Sunrise": "07:24", "Dhuhr": "12:30", "Asr": "15:59", "Maghrib": "17:36", "Isha": "19:02"}], ["Quetta", 30.1798, 66.975, "Asia/Karachi", "01-03-2026", {"Fajr": "05:39", "Sunrise": "06:58", "Dhuhr": "12:44", "Asr": "16:51", "Maghrib": "18:31", "Isha": "19:51"}], ["Makkah", 21.4225, 39.8262, "Asia/Riyadh", "17-11-2026", {"Fajr": "05:16", "Sunrise": "06:33", "Dhuhr": "12:06", "Asr": "16:03", "Maghrib": "17:38", "Isha": "18:55"}], ["Makkah", 21.4225, 39.8262, "Asia/Riyadh", "21-06-2026", {"Fajr": "04:14", "Sunrise": "05:39", "Dhuhr": "12:22", "Asr": "17:01", "Maghrib": "19:06", "Isha": "20:31"}], ["Makkah", 21.4225, 39.8262, "Asia/Riyadh", "21-12-2026", {"Fajr": "05:34", "Sunrise": "06:54", "Dhuhr": "12:19", "Asr": "16:08", "Maghrib": "17:44", "Isha": "19:03"}], ["Makkah", 21.4225, 39.8262, "Asia/Riyadh", "01-03-2026", {"Fajr": "05:27", "Sunrise": "06:41", "Dhuhr": "12:33", "Asr": "16:46", "Maghrib": "18:25", "Isha": "19:39"}], ["London", 51.5074, -0.1278, "Europe/London", "17-11-2026", {"Fajr": "05:24", "Sunrise": "07:22", "Dhuhr": "11:45", "Asr": "14:22", "Maghrib": "16:08", "Isha": "18:06"}], ["London", 51.5074, -0.1278, "Europe/London", "21-12-2026", {"Fajr": "05:59", "Sunrise": "08:04", "Dhuhr": "11:59", "Asr": "14:07", "Maghrib": "15:53", "Isha": "17:58"}], ["London", 51.5074, -0.1278, "Europe/London", "01-03-2026", {"Fajr": "04:55", "Sunrise": "06:46", "Dhuhr": "12:13", "Asr": "15:47", "Maghrib": "17:41", "Isha": "19:32"}], ["Toronto", 43.6532, -79.3832, "America/Toronto", "17-11-2026", {"Fajr": "05:34", "Sunrise": "07:14", "Dhuhr": "12:03", "Asr": "15:08", "Maghrib": "16:50", "Isha": "18:30"}], ["Toronto", 43.6532, -79.3832, "America/Toronto", "21-06-2026", {"Fajr": "03:13", "Sunrise": "05:36", "Dhuhr": "13:19", "Asr": "18:40", "Maghrib": "21:03", "Isha": "23:26"}], ["Toronto", 43.6532, -79.3832, "America/Toronto", "21-12-2026", {"Fajr": "06:04", "Sunrise": "07:48", "Dhuhr": "12:16", "Asr": "15:01", "Maghrib": "16:44", "Isha": "18:28"}], ["Toronto", 43.6532, -79.3832, "America/Toronto", "01-03-2026", {"Fajr": "05:19", "Sunrise": "06:54", "Dhuhr": "12:30", "Asr": "16:20", "Maghrib": "18:06", "Isha": "19:42"}]];
  it.each(REF)("%s on %s within 2 min of the Hanafi reference", (_n, lat, lng, tz, d, ref) => {
    const [dd, mm, yy] = d.split("-").map(Number) as [number, number, number];
    const t = computeTimes({ y: yy, m: mm, d: dd }, lat, lng, tzOffset(tz, new Date(Date.UTC(yy, mm - 1, dd, 12))), 0);
    for (const [k, v] of Object.entries(ref)) { const [h, m] = v.split(":").map(Number); expect(Math.abs(t[k as "Fajr"] - (h! * 60 + m!))).toBeLessThanOrEqual(2); }
  });
  it("Pakistani summer Fajr is not clamped by the 1/7-night rule (Lahore 21 Jun = 03:19)", () => {
    const t = computeTimes({ y: 2026, m: 6, d: 21 }, 31.5204, 74.3587, 5, 0);
    expect(t.highLat).toBe(false); expect(Math.abs(t.Fajr - 199)).toBeLessThanOrEqual(2);
  });
  it("uses the city's clock, not the phone's: 01:19 UTC is 06:19 in Karachi, Fajr still running", () => {
    const at = new Date("2026-11-17T01:19:00Z");
    expect(nowIn("Asia/Karachi", at).mins).toBe(6 * 60 + 19);
    const r = localTimings({ lat: 24.8607, lng: 67.0011, tz: "Asia/Karachi", label: "K" }, at, {});
    expect(r.ok).toBe(true); expect(r.timings.Fajr).toBe("05:32"); expect(r.timings.Sunrise).toBe("06:48");
  });
  it("sanity guard rejects out-of-order or shifted times", () => {
    const good = { Fajr: 332, Sunrise: 408, Dhuhr: 742, Asr: 970, Maghrib: 1067, Isha: 1145 };
    expect(timesSane(good, 67, 5)).toBe(true);
    expect(timesSane({ ...good, Dhuhr: good.Dhuhr + 180 }, 67, 5)).toBe(false);
    expect(timesSane({ ...good, Asr: 300 }, 67, 5)).toBe(false);
  });
  it("height grid lookup interpolates", () => {
    expect(sampleGrid([0, 100, 0, 100], { lat0: 1, lng0: 0, step: 1, rows: 2, cols: 2 }, 0.5, 0.5)).toBe(50);
  });
});

import { readFileSync as _rf, readdirSync as _rd } from "node:fs";
import { createHash } from "node:crypto";
import { cleanEasy, easyVisible, confirmedPairs, treeEasy, type EasyTopic } from "./easyNamaz";
describe("Easy Namaz books beside Bahar/Fatawa", () => {
  const dir = "public/easy-data/topics";
  const files = _rd(dir).map((f) => [f.replace(".json", ""), JSON.parse(_rf(`${dir}/${f}`, "utf8")) as EasyTopic] as const);
  const all = files.flatMap(([, d]) => d.items);
  it("places every one of the 15,321 pieces (batches 1-4, merged fatawa included) exactly once, always inside an existing Bahar chapter", () => {
    const ids = all.flatMap((i) => [i.u, ...(i.m ?? [])]);
    expect(ids.length).toBe(15321);
    expect(new Set(ids).size).toBe(15321);
    expect(ids.filter((u) => /^(MKF|FZK|HLK|HUQ|ISH|RZA)/.test(u)).length).toBeGreaterThan(0);
    const bahar = new Set(_rd("public/bahar-data/topics").map((f) => f.replace(".json", "")));
    for (const [t] of files) expect(bahar.has(t)).toBe(true);
  });
  it("retains all four Batch 4 books and the original text and page metadata for every piece", () => {
    const b4 = all.filter((i) => ["D", "P", "W", "G"].includes(i.b));
    expect(b4).toHaveLength(3128);
    expect(b4.filter((i) => i.b === "D")).toHaveLength(1525);
    expect(b4.filter((i) => i.b === "P")).toHaveLength(916);
    expect(b4.filter((i) => i.b === "W")).toHaveLength(428);
    expect(b4.filter((i) => i.b === "G")).toHaveLength(259);
    const audit = JSON.parse(_rf("public/easy-data/batch4-audit.json", "utf8"));
    for (const i of b4) {
      expect(createHash("sha256").update(i.t).digest("hex")).toBe(audit.source[i.u].sha256);
      expect(i.ref?.pdf).toEqual(audit.source[i.u].pdf);
      expect(i.ref?.printed).toBe(audit.source[i.u].printed);
      expect(i.m).toBeUndefined();
    }
  });
  it("places Batch 4 funeral, pilgrimage, inheritance and sin material in matching existing chapters", () => {
    const where = (c: string) => new Set(files.filter(([, d]) => d.items.some((i) => i.c === c)).map(([t]) => t));
    expect([...where("mayyit_ghusl")]).toEqual(["janaza"]);
    expect([...where("mayyit_isal_sawab")]).toEqual(["graves_isal"]);
    expect([...where("mayyit_iddat")]).toEqual(["iddat_nafaqa"]);
    expect([...where("hajj_dam_jinayat")]).toEqual(["hajj_violations"]);
    expect([...where("hajj_madina_ziyarat")]).toEqual(["hajj_misc"]);
    expect([...where("wirasat_calculation")]).toEqual(["inheritance"]);
    expect([...where("gunah_kufr_shirk_deen")]).toEqual(["iman_kufr"]);
  });
  it("keeps damaged inheritance charts behind review, and records all known missing Batch 4 pages", () => {
    const charts = all.filter((i) => i.qc === "chart");
    expect(charts.length).toBeGreaterThan(0);
    for (const i of charts) { expect(i.b).toBe("W"); expect(i.lc).toBe(1); }
    const idx = JSON.parse(_rf("public/easy-data/index.json", "utf8"));
    expect(idx.failed.mayyit_pdf_pages).toEqual([156, 274, 356]);
    expect(idx.failed.rafiq_ul_haramain_pdf_pages).toEqual([73]);
  });
  it("batch 3 books fold into existing chapters: Zakat, Roza, Nikah", () => {
    const where = (b: string) => new Set(files.filter(([, d]) => d.items.some((i) => i.b === b)).map(([t]) => t));
    expect(where("Z").has("zakat")).toBe(true);
    expect(where("R").has("roza")).toBe(true);
    expect(where("S").has("nikah")).toBe(true);
  });
  it("batch 3 question/answer splits start the answer at the book's own al-Jawab", () => {
    for (const i of all) if ("ZMSHRL".includes(i.b) && i.q) expect(i.t.replace(/[\s\u064B-\u065F\u0670\u06D6-\u06ED]/g, "").startsWith("الجواب")).toBe(true);
  });
  it("Kufriya Kalmaat sits in the Iman & Kufr chapter; Pir-Murid in Wilayat", () => {
    const tp = (c: (x: string) => boolean) => new Set(files.filter(([, d]) => d.items.some((i) => c(i.c))).map(([t]) => t));
    expect([...tp((c) => c.startsWith("kufr_"))]).toEqual(["iman_kufr"]);
    expect([...tp((c) => c === "mamolat_bayat_pir")]).toEqual(["wilayat"]);
  });
  it("no reading group holds more than 30 pieces", () => {
    for (const [, d] of files) {
      const walk = (n: ReturnType<typeof treeEasy>) => { expect(n.items.length).toBeLessThanOrEqual(30); n.kids.forEach(walk); };
      walk(treeEasy(d.items.filter((i) => !i.lc), null));
      walk(treeEasy(d.items.filter((i) => i.lc), null));
    }
  });
  it("Kalimat-e-Kufr and Mamolat pieces hidden from children", () => {
    expect(easyVisible({ a: "teen" }, "kid")).toBe(false);
    expect(easyVisible({ a: "teen" }, "teen")).toBe(true);
  });
  it("every Bahar partner id exists in its chapter", () => {
    const cache = new Map<string, Set<string>>();
    for (const i of all) for (const p of i.pr) if (p.s === "b") {
      if (!cache.has(p.tp!)) cache.set(p.tp!, new Set(JSON.parse(_rf(`public/bahar-data/topics/${p.tp}.json`, "utf8")).units.map((u: { id: string }) => u.id)));
      expect(cache.get(p.tp!)!.has(p.id)).toBe(true);
    }
  });
  it("cleanup only removes spaces and {} markers — no letter changes", () => {
    const strip = (s: string) => s.replace(/[\s{}()\d]/g, "");
    for (const i of all) expect(strip(cleanEasy(i.t))).toBe(strip(i.t));
  });
  it("weak matches are never shown as confirmed", () => {
    for (const i of all) expect(confirmedPairs(i).some((p) => p.st === "weak")).toBe(false);
  });
  it("women-only pieces hidden for men; husband pieces for married adults only", () => {
    expect(easyVisible({ g: "f" }, "men")).toBe(false);
    expect(easyVisible({ g: "f" }, "women")).toBe(true);
    expect(easyVisible({ g: "f" }, "teen")).toBe(true);
    expect(easyVisible({ g: "h" }, "men")).toBe(true);
    expect(easyVisible({ g: "h" }, "teen")).toBe(false);
    expect(easyVisible({ g: "h" }, "kid")).toBe(false);
    const g = files.find(([t]) => t === "ghusl")![1];
    expect((g.crossItems ?? []).length).toBeGreaterThan(0);
    expect((g.crossItems ?? []).every((i) => i.g === "h")).toBe(true);
  });
});

import { holdDone, reflectionLines, PHRASE_COUNT, tipForSin } from "./closing";
describe("Close the day", () => {
  const base = { prayersDone: 0, missed: 0, jamaat: 0, sins: [] as string[], deedsDone: 0, deedsTotal: 5 };
  it("hold needs 0.6 s", () => { expect(holdDone(599)).toBe(false); expect(holdDone(600)).toBe(true); });
  it("has at least 30 phrases", () => expect(PHRASE_COUNT).toBeGreaterThanOrEqual(30));
  it("exempt day gets one exempt line", () => expect(reflectionLines({ ...base, exempt: true, sins: ["Backbiting"] }, "2026-01-01")).toHaveLength(1));
  it("gheebat gets a gheebat tip", () => {
    const l = reflectionLines({ ...base, prayersDone: 5, sins: ["Backbiting or tale-bearing"] }, "2026-01-02");
    expect(tipForSin("Backbiting or tale-bearing")).toContainEqual(l[1]);
  });
  it("stable for the same day", () => expect(reflectionLines(base, "2026-03-03")).toEqual(reflectionLines(base, "2026-03-03")));
});

import { chunk, hiddenBaharIds, miratStages, type MiratTopic } from "./mirat";
describe("Mirat-ul-Manajih volumes 1–8", () => {
  const mi = JSON.parse(readFileSync("public/mirat-data/index.json", "utf8"));
  const bIds = new Set(JSON.parse(readFileSync("public/bahar-data/index.json", "utf8")).topics.map((t: { id: string }) => t.id));
  it("places all 6076 units (vol 1–8) exactly once, inside existing Bahar chapters", () => {
    const seen = new Set<string>();
    for (const tp of Object.keys(mi.topics)) {
      expect(bIds.has(tp)).toBe(true);
      const d = JSON.parse(readFileSync(`public/mirat-data/topics/${tp}.json`, "utf8")) as MiratTopic;
      for (const it of d.items) { expect(seen.has(it.u)).toBe(false); seen.add(it.u); expect(it.e).toBeLessThanOrEqual(it.t.length); }
    }
    expect(seen.size).toBe(6076);
  });
  it("places Volume 4's 658 units under existing subjects with Hajj in ritual order", () => {
    const topics = Object.keys(mi.topics).map((tp) => JSON.parse(readFileSync(`public/mirat-data/topics/${tp}.json`, "utf8")) as MiratTopic);
    expect(topics.flatMap((t) => t.items).filter((x) => x.u.startsWith("MSH4-")).length).toBe(658);
    const read = (tp: string) => JSON.parse(readFileSync(`public/mirat-data/topics/${tp}.json`, "utf8")) as MiratTopic;
    expect(read("post_salah_dhikr").items.filter((x) => x.u.startsWith("MSH4-")).length).toBe(119);
    expect(read("inheritance").items.length).toBe(28);
    expect(read("wasiyyat").items.length).toBe(11);
    expect(miratStages(read("hajj_core"), false).map((x) => x.label)).toEqual(["Pillars & virtues of Hajj", "Ihram & Talbiyah", "The Farewell Pilgrimage", "Entering Makkah & Tawaf", "Standing at Arafah", "Muzdalifah", "Stoning the Jamarat", "Shaving the head", "Sermons, Tawaf & farewell Tawaf"]);
    expect(mi.volumes).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(mi.failed.every((x: unknown) => typeof x === "number")).toBe(true);
  });
  it("retains every Volume 4 Urdu text completely, without cutting preceding context", () => {
    const audit = JSON.parse(readFileSync(".lovable/accuracy/mirat-volume4-source.json", "utf8")) as { hashes: Record<string, string> };
    const records = Object.keys(mi.topics).flatMap((tp) => (JSON.parse(readFileSync(`public/mirat-data/topics/${tp}.json`, "utf8")) as MiratTopic).items).filter((x) => x.v === 4);
    expect(Object.keys(audit.hashes).length).toBe(658);
    expect(records.length).toBe(658);
    for (const record of records) expect(sourceHash("sha256").update(record.t).digest("hex"), record.u).toBe(audit.hashes[record.u]);
  });
  it("Volume 6 dress and Salam go into existing chapters in book stage order", () => {
    const h = JSON.parse(readFileSync("public/mirat-data/topics/halal_haram_living.json", "utf8")) as MiratTopic;
    expect(miratStages(h, false).map((x) => x.label).slice(0, 3)).toEqual(["Foods & eating etiquette", "Hospitality", "Drinks"]);
    const a = JSON.parse(readFileSync("public/mirat-data/topics/adab_daily.json", "utf8")) as MiratTopic;
    expect(a.items.filter((x) => x.c === "adab_salam").length).toBe(38);
  });
  it("Wudu starts with virtues and puts what breaks Wudu after the method", () => {
    const d = JSON.parse(readFileSync("public/mirat-data/topics/wudu.json", "utf8")) as MiratTopic;
    const s = miratStages(d, false).map((x) => x.label);
    expect(s[0]).toBe("Virtues of purity & Wudu");
    expect(s.indexOf("What breaks Wudu")).toBeGreaterThan(s.indexOf("How to do Wudu & its Sunnahs"));
  });
  it("Janazah runs sick visit → near death → Ghusl → Janazah prayer → burial", () => {
    const h = JSON.parse(readFileSync("public/mirat-data/topics/aqaid_hashr.json", "utf8")) as MiratTopic;
    expect(miratStages(h, false).map((x) => x.label).slice(0, 3)).toEqual(["Trials (Fitan)", "The great battles", "Signs of the Hour"]);
    const d = JSON.parse(readFileSync("public/mirat-data/topics/janaza.json", "utf8")) as MiratTopic;
    expect(miratStages(d, false).map((x) => x.label)).toEqual(["Visiting the sick", "Near death", "Ghusl & kafan", "Namaz-e-Janazah", "Burial"]);
  });
  it("fasting runs virtues → moon/Sehri → breakers → excuses → Qaza → voluntary fasts", () => {
    const d = JSON.parse(readFileSync("public/mirat-data/topics/roza.json", "utf8")) as MiratTopic;
    expect(miratStages(d, false).map((x) => x.label)).toEqual(["Virtues of fasting", "Moon sighting & Sehri", "Keeping the fast pure & what breaks it", "Traveller, excuses & Fidya", "Qaza of fasts", "Voluntary fasts"]);
  });
  it("Vol 8 Seerah sits in Prophethood in book-lifecycle order, Manaqib in Imamat", () => {
    const d = JSON.parse(readFileSync("public/mirat-data/topics/aqaid_nubuwwat.json", "utf8")) as MiratTopic;
    expect(miratStages(d, false).map((x) => x.label)).toEqual(["Excellences of the Prophet", "Names & attributes of the Prophet", "Character & Shama'il", "Bi'that & revelation", "Signs of prophethood", "Mi'raj", "Miracles", "Beginning of creation & the Prophets"]);
    const im = JSON.parse(readFileSync("public/mirat-data/topics/imamat.json", "utf8")) as MiratTopic;
    expect(im.items.length).toBe(309);
    expect(im.items.every((x) => (x as unknown as { v: number }).v === 8)).toBe(true);
  });
  it("Vol 5 Nikah starts with virtues, Hudood ends with Ta'zir, Siyar starts with virtues of jihad", () => {
    const l = (t: string) => miratStages(JSON.parse(readFileSync(`public/mirat-data/topics/${t}.json`, "utf8")) as MiratTopic, false).map((x) => x.label);
    expect(l("nikah")[0]).toBe("Virtues of marriage");
    expect(l("hudood").at(-1)).toBe("Ta'zir");
    expect(l("siyar")[0]).toBe("Virtues of jihad");
  });
  it("Zakat runs virtues → nisab → who may receive", () => {
    const d = JSON.parse(readFileSync("public/mirat-data/topics/zakat.json", "utf8")) as MiratTopic;
    expect(miratStages(d, false).map((x) => x.label)).toEqual(["Virtues & duty of Zakat", "Nisab & on what Zakat is due", "Who may receive Zakat"]);
  });
  it("only hadith-only Bahar units can be hidden, and restoring shows them all", () => {
    const d: MiratTopic = { stages: {}, items: [], hidden: { a: "x", b: "y" } };
    const units = [{ id: "a", kind: "hadith" }, { id: "b", kind: "masla" }];
    expect([...hiddenBaharIds(d, units, false)]).toEqual(["a"]);
    expect(hiddenBaharIds(d, units, true).size).toBe(0);
  });
  it("splits long stages into parts of 30", () => { expect(chunk(Array.from({ length: 61 }), 30).map((p) => p.length)).toEqual([30, 30, 1]); });
});

import { FONTS as __FONTS, DEFAULT_FONTS as __DF, pickFont as __pick } from "./fonts";
describe("font choices", () => {
  it("every default exists and unknown ids fall back", () => {
    for (const l of ["ur", "ar", "en"] as const) {
      expect(__FONTS[l].some(f => f.id === __DF[l])).toBe(true);
      expect(__pick(l, "nope").id).toBe(__DF[l]);
    }
    expect(__pick("ur").id).toBe("naskh");
  });
});

import { addRepeat as __addR, repeatCount as __rc, setRepeat as __setR, setKeepDays as __keep, pruneExpired as __prune, stepScroll as __step, clampKeepDays as __clampK } from "./rukuRepeat";
describe("Ruku repeat counter", () => {
  const q0 = { nextRuku: 1, khatams: 0, readings: [] };
  const D = 86_400_000;
  it("counts up and is kept 1 day by default", () => {
    let q = __addR(q0, 5, 0); q = __addR(q, 5, 1000);
    expect(__rc(q, 5, 1000)).toBe(2);
    expect(__rc(q, 5, 1000 + D)).toBe(0);
  });
  it("3-day keep survives 2 days, not 3", () => {
    const q = __addR(__keep(q0, 3), 7, 0);
    expect(__rc(q, 7, 2 * D)).toBe(1);
    expect(__rc(q, 7, 3 * D)).toBe(0);
  });
  it("custom days clamp to 1–30 and count never below 0", () => {
    expect(__clampK(0)).toBe(1); expect(__clampK(90)).toBe(30);
    expect(__rc(__setR(q0, 3, -4, 0), 3, 0)).toBe(0);
  });
  it("prune removes only expired entries", () => {
    let q = __addR(q0, 1, 0); q = __addR(q, 2, D - 10);
    const p = __prune(q, D + 5);
    expect(Object.keys(p.repeats ?? {})).toEqual(["2"]);
  });
  it("scroll step moves 40% and keeps marker at old edge", () => {
    expect(__step(1000, 0, 5000, 1)).toEqual({ target: 400, marker: 1000 });
    expect(__step(1000, 200, 5000, -1)).toEqual({ target: 0, marker: 200 });
    expect(__step(1000, 4900, 5000, 1).target).toBe(5000);
  });
});
