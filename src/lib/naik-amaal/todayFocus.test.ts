import { describe, expect, it } from "vitest";
import { monthReadingOpen, qazaOwed } from "./todayFocus";
describe("today focus", () => {
  it("Qaza stays open when any prayer is owed", () => {
    expect(qazaOwed({ qaza_tracker: [{ count: 0 }, { count: 3 }] })).toBe(3);
    expect(qazaOwed({ qaza_tracker: [{ count: 0 }] })).toBe(0);
    expect(qazaOwed({ qaza_tracker: [{ count: -2 }] })).toBe(0);
  });
  it("month reading opens only on the first 3 days", () => {
    expect(monthReadingOpen(1)).toBe(true);
    expect(monthReadingOpen(3)).toBe(true);
    expect(monthReadingOpen(4)).toBe(false);
  });
});
