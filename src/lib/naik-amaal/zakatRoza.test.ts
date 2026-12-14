import { describe, expect, it } from "vitest";
import { TOLA_G, daysUntilHijri, emptyWorksheet, fitrTotal, toTola, worksheetTotals } from "./zakatPlus";
import { emptyRozaExtra, fastForbidden, kaffarahRun, qazaSummary } from "./roza";

describe("zakat worksheet", () => {
  it("52.5 tola silver is 612.36 g", () => { expect(+(52.5 * TOLA_G).toFixed(2)).toBe(612.36); expect(toTola(612.36, "gram")).toBeCloseTo(52.5, 3); });
  it("2.5% of net wealth above silver nisab", () => {
    const t = worksheetTotals({ ...emptyWorksheet(), silverRate: "2000", cash: "500000", debts: "100000" });
    expect(t.nisab).toBe(105000); expect(t.net).toBe(400000); expect(t.due).toBe(10000);
  });
  it("below nisab owes nothing", () => { expect(worksheetTotals({ ...emptyWorksheet(), silverRate: "2000", cash: "100000" }).due).toBe(0); });
  it("gold alone uses 7.5 tola", () => {
    expect(worksheetTotals({ ...emptyWorksheet(), goldQty: "7", goldRate: "300000" }).due).toBe(0);
    expect(worksheetTotals({ ...emptyWorksheet(), goldQty: "8", goldRate: "300000" }).due).toBe(60000);
  });
  it("gold plus cash switches to silver nisab", () => {
    const t = worksheetTotals({ ...emptyWorksheet(), goldQty: "2", goldRate: "300000", cash: "10000", silverRate: "2000" });
    expect(t.above).toBe(true); expect(t.due).toBe(15250);
  });
  it("asks for silver rate when cash exists", () => { expect(worksheetTotals({ ...emptyWorksheet(), cash: "900000" }).needsSilverRate).toBe(true); });
  it("finds next Hijri anniversary", () => {
    expect(daysUntilHijri({ day: 5, month: 3 }, i => ({ day: 1 + i, month: 3 }))).toBe(4);
  });
  it("fitr = people × rate", () => { expect(fitrTotal(5, 300)).toBe(1500); });
});

describe("roza ledger", () => {
  it("every missed fast is owed, plus old count", () => {
    const s = qazaSummary([{ date: "2026-03-01", status: "missed", reason: "haiz" }, { date: "2026-03-02", status: "missed", qazaDone: true }, { date: "2026-03-03", status: "kept" }], { ...emptyRozaExtra(), oldOwed: 10, oldDone: 3 });
    expect(s.total).toBe(8); expect(s.byYear["2026"]).toEqual({ owed: 2, done: 1 });
  });
  it("kaffarah run resets after a gap", () => {
    const days = Array.from({ length: 10 }, (_, i) => `2026-01-${String(i + 1).padStart(2, "0")}`).concat("2026-01-12", "2026-01-13");
    expect(kaffarahRun(days)).toMatchObject({ run: 2, left: 58, broken: true });
  });
  it("Eid and Tashreeq are forbidden", () => { expect(fastForbidden({ day: 1, month: 10 })).toBe(true); expect(fastForbidden({ day: 13, month: 12 })).toBe(true); expect(fastForbidden({ day: 9, month: 12 })).toBe(false); });
});

import { fastWindow } from "./prayerEstimate";
describe("sehri / iftar bands", () => {
  const c = { loc: { label: "Karachi", tz: "Asia/Karachi" }, timings: { Fajr: "05:30", Sunrise: "06:45", Dhuhr: "12:30", Asr: "16:30", Maghrib: "18:00", Isha: "19:20" }, adjust: {}, sehri: "05:30" } as never;
  it("sehri ends early by the Fajr margin", () => { expect(fastWindow(c, 5 * 60)).toEqual({ phase: "sehri", band: "u20" }); expect(fastWindow(c, 5 * 60 + 20).phase).toBe("fasting"); });
  it("iftar is treated as starting late", () => { expect(fastWindow(c, 18 * 60 + 5).phase).toBe("fasting"); expect(fastWindow(c, 18 * 60 + 11).phase).toBe("open"); });
});
