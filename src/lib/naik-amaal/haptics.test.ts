import { describe, expect, it } from "vitest";
import { hapticPattern, shouldBuzz, hapticsEnabled } from "./haptics";
import { EMPTY_STORE } from "./store";

describe("haptics", () => {
  it("is off by default", () => {
    expect(hapticsEnabled()).toBe(false);
    expect(EMPTY_STORE.settings.haptics).toBeUndefined();
    expect(shouldBuzz(false, "confirm", 1000, 0)).toBe(false);
  });
  it("keeps every pulse at 30 ms or less", () => {
    for (const k of ["tick", "confirm", "warn"] as const) {
      const p = hapticPattern(k);
      const pulses = Array.isArray(p) ? p.filter((_, i) => i % 2 === 0) : [p];
      for (const ms of pulses) expect(ms).toBeLessThanOrEqual(30);
    }
  });
  it("merges ticks closer than 35 ms but never blocks a confirm", () => {
    expect(shouldBuzz(true, "tick", 1020, 1000)).toBe(false);
    expect(shouldBuzz(true, "tick", 1040, 1000)).toBe(true);
    expect(shouldBuzz(true, "confirm", 1001, 1000)).toBe(true);
  });
});
