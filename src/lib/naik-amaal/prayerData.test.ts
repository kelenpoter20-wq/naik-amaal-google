import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { rankRows } from "./cityDb";

const j = (p: string) => JSON.parse(readFileSync(`public/${p}`, "utf8"));
const meta = j("prayer-data/meta.json");
const find = (name: string, cc: string) => { const r = (j(`prayer-data/s/${name.slice(0, 2).toLowerCase()}.json`) as [string, string, number, number, number, number][]).find(x => x[0] === name && x[1] === cc)!; return { alt: r[4], tz: meta.zones[r[5]] }; };

describe("Dawat-e-Islami city data", () => {
  it("imports every searchable city", () => expect(meta.count).toBe(173310));
  it("Karachi keeps its height and zone", () => expect(find("Karachi", "PK")).toEqual({ alt: 38, tz: "Asia/Karachi" }));
  it("Quetta is high ground in Karachi time", () => { const q = find("Quetta", "PK"); expect(q.tz).toBe("Asia/Karachi"); expect(q.alt).toBeGreaterThan(1500); });
  it("London uses its own zone", () => expect(find("London", "GB").tz).toBe("Europe/London"));
  it("search puts the exact Pakistani name first", () => {
    const rows = j("prayer-data/s/la.json");
    expect(rankRows(rows, "lahore")[0]?.[1]).toBe("PK");
  });
  it("every spiritual cure appears once per language", () => {
    for (const l of ["ur", "en", "ar", "hi", "bn", "gu"]) { const c = j(`roohani-data/${l}.json`); expect(c.length).toBe(42); expect(new Set(c.map((x: { no: number }) => x.no)).size).toBe(42); }
  });
  it("the 15 recitations the original app shows are present", () => expect(j("roohani-data/namaz-recitations.json").length).toBe(15));
});
