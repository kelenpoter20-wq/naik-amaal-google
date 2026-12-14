import { describe, expect, it } from "vitest";
import { activeSeconds, consecutivePassages, dwellNeeded, emptyReading, passageComplete, readingKey, resetScope, saveEvidence } from "./reading";

describe("offline reading continuity", () => {
  const section = "zakat/sharh", scope = "zakat/sharh/part-4";
  const start = () => saveEvidence(emptyReading(), section, scope, { item: "mirat:5", fraction: 0.3, complete: false }, false);
  it("remembers the fifth hadith inside the fourth group", () => {
    expect(start().anchors[scope]).toEqual({ item: "mirat:5", fraction: 0.3 });
    expect(start().threads[section]).toBe(scope);
  });
  it("reading one ruling in group ten does not steal the fifth-hadith resume point", () => {
    const state = saveEvidence(start(), section, "zakat/sharh/part-10", { item: "mirat:80", fraction: 0.7, complete: true }, false);
    expect(state.threads[section]).toBe(scope);
    expect(state.anchors[scope]?.item).toBe("mirat:5");
    expect(state.read['mirat:80']).toBe(true);
  });
  it("an isolated distant lookup inside the same group also preserves the thread", () => {
    expect(saveEvidence(start(), section, scope, { item: "mirat:9", fraction: 0, complete: true }, false).anchors[scope]?.item).toBe("mirat:5");
  });
  it("consecutive sustained reading can establish a new thread", () => {
    const state = saveEvidence(start(), section, "zakat/sharh/part-10", { item: "mirat:81", fraction: 0.2, complete: false }, true);
    expect(state.threads[section]).toBe("zakat/sharh/part-10");
    expect(state.anchors['zakat/sharh/part-10']?.item).toBe("mirat:81");
  });
  it("requires adjacent passages, not two arbitrary lookups", () => {
    expect(consecutivePassages(["1", "2", "3"], "1", "2")).toBe(true);
    expect(consecutivePassages(["1", "2", "3"], "1", "3")).toBe(false);
    expect(consecutivePassages(["1", "2"], null, "1")).toBe(false);
  });
  it("reset removes only the smallest section, keeping read history and other anchors", () => {
    const state = { ...start(), anchors: { ...start().anchors, "zakat/fatawa/a": { item: "fatawa:1", fraction: 0.5 } }, read: { "mirat:5": true } };
    const reset = resetScope(state, scope);
    expect(reset.anchors[scope]).toBeUndefined();
    expect(reset.anchors['zakat/fatawa/a']?.item).toBe("fatawa:1");
    expect(reset.read['mirat:5']).toBe(true);
  });
  it("disabled auto-resume still permits completion marks", () => {
    const state = saveEvidence(resetScope(start(), scope, true), section, scope, { item: "mirat:6", fraction: 0.4, complete: true }, true);
    expect(state.anchors[scope]).toBeUndefined();
    expect(state.read['mirat:6']).toBe(true);
  });
  it("supports very fast readers without treating a fly-by as reading", () => {
    expect(dwellNeeded(180)).toBe(4);
    expect(dwellNeeded(20)).toBe(1.5);
    expect(passageComplete(180, [{ characters: 180, seconds: 0.5 }])).toBe(false);
    expect(passageComplete(180, [{ characters: 180, seconds: 4 }])).toBe(true);
  });
  it("requires the whole text, not just the top or the last paragraph", () => {
    expect(passageComplete(360, [{ characters: 180, seconds: 4 }])).toBe(false);
    expect(passageComplete(360, [{ characters: 180, seconds: 4 }, { characters: 180, seconds: 0 }])).toBe(false);
    expect(passageComplete(360, [{ characters: 180, seconds: 4 }, { characters: 180, seconds: 4 }])).toBe(true);
  });
  it("does not count background time or fast scrolling", () => {
    expect(activeSeconds(40, false, true)).toBe(0);
    expect(activeSeconds(1, true, false)).toBe(0);
    expect(activeSeconds(40, true, true)).toBe(1);
  });
  it("isolates profiles and keeps Tafseer openings separate from read marks", () => {
    expect(readingKey("one")).not.toBe(readingKey("two"));
    const state = { ...start(), tafseer: { "2:5": true, "2:6": true } };
    expect(resetScope(state, scope).tafseer).toEqual({ "2:5": true, "2:6": true });
    expect(state.read['quran:2:5']).toBeUndefined();
  });
});
import { spendCredit as spend } from "./reading";
describe("screen time is shared in reading order", () => {
  const ticks = (n: number, chunks: { characters: number; seconds: number }[]) => { for (let i = 0; i < n; i++) spend(chunks, 1).forEach((s, j) => { chunks[j]!.seconds = s; }); return chunks; };
  it("a 900-letter passage is not read after 4 seconds", () => {
    const c = ticks(4, Array.from({ length: 5 }, () => ({ characters: 180, seconds: 0 })));
    expect(passageComplete(900, c)).toBe(false);
  });
  it("a 900-letter passage is read after 20 seconds", () => {
    const c = ticks(20, Array.from({ length: 5 }, () => ({ characters: 180, seconds: 0 })));
    expect(passageComplete(900, c)).toBe(true);
  });
  it("two passages on one screen are read one after the other", () => {
    const c = ticks(5, [{ characters: 180, seconds: 0 }, { characters: 180, seconds: 0 }]);
    expect(passageComplete(180, [c[0]!])).toBe(true);
    expect(passageComplete(180, [c[1]!])).toBe(false);
  });
});
