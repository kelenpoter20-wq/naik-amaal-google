import { describe, expect, it } from "vitest";
import { bandFor, barSegments, estimate, toneFor } from "./prayerEstimate";
import { moonPrompt, regionMoonOffset } from "./hijri";
import type { PrayerCache } from "./prayerTimes";

const c: PrayerCache = { loc: { label: "Karachi, Pakistan", tz: "Asia/Karachi" }, date: "x", adjust: {},
  timings: { Fajr: "05:00", Sunrise: "06:20", Dhuhr: "12:30", Asr: "16:00", Maghrib: "18:00", Isha: "19:20" } };
const m = (h: number, mm = 0) => h * 60 + mm;

describe("safe prayer estimates", () => {
  it("Sehri/Isha countdown is over 12 min before calculated Fajr", () => {
    expect(estimate(c, m(4, 47)).phase).toBe("steady");
    expect(estimate(c, m(4, 48)).phase).toBe("around");
  });
  it("Fajr is not shown as running until 10 min after its calculated start", () => {
    expect(estimate(c, m(5, 9)).current).toBeNull();
    expect(estimate(c, m(5, 10)).current).toBe("Fajr");
  });
  it("Fajr ends 12 min before sunrise; Asr 10 min before Maghrib", () => {
    expect(estimate(c, m(6, 8)).phase).toBe("around");
    expect(estimate(c, m(17, 49)).ends).toBe("Asr");
    expect(estimate(c, m(17, 50)).phase).toBe("around");
  });
  it("Iftar never reads as started before Maghrib + 10", () => {
    expect(estimate(c, m(18, 9)).current).toBeNull();
    expect(estimate(c, m(18, 10)).current).toBe("Maghrib");
  });
  it("extra careful widens the margin", () => {
    expect(estimate(c, m(4, 44), "careful").phase).toBe("around");
  });
  it("bands round down", () => {
    expect(bandFor(180)).toBe("3h+"); expect(bandFor(179)).toBe("2-3h");
    expect(bandFor(37)).toBe("30m"); expect(bandFor(19)).toBe("u20"); expect(bandFor(7)).toBe("soon");
  });
  it("one bold bar per hour plus a small one for the half", () => {
    expect(barSegments(120, 120).map(b => b.size)).toEqual(["hour", "hour"]);
    expect(barSegments(150, 150).map(b => b.size)).toEqual(["hour", "hour", "half"]);
    expect(barSegments(570, 570).filter(b => b.size === "hour").length).toBe(9);
  });
  it("2h stretch with 1.5h left: first bar half empty", () => {
    expect(barSegments(120, 90).map(b => b.fill)).toEqual([0.5, 1]);
    expect(barSegments(120, 0).map(b => b.fill)).toEqual([0, 0]);
  });
  it("green, then yellow under 30 min, red under 10", () => {
    expect(toneFor(31)).toBe("calm"); expect(toneFor(30)).toBe("close"); expect(toneFor(10)).toBe("urgent");
  });
});

describe("moon date", () => {
  it("Pakistan defaults to −1, others 0", () => {
    expect(regionMoonOffset("Asia/Karachi")).toBe(-1);
    expect(regionMoonOffset("Europe/London")).toBe(0);
  });
  it("asks only on the 29th evening, once", () => {
    const h = { day: 29, month: 8, year: 1448 };
    expect(moonPrompt(h, true, {})).toBe(true);
    expect(moonPrompt(h, false, {})).toBe(false);
    expect(moonPrompt({ ...h, day: 28 }, true, {})).toBe(false);
    expect(moonPrompt(h, true, { "1448-8": "not" })).toBe(false);
  });
});
