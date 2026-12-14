/** Run with bun scripts/audit-book-quality.ts after every book import. Originals are never rewritten. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { qualityReasons } from "../src/lib/naik-amaal/textQuality";

const sources = ["easy", "bahar", "fatawa", "mirat"] as const;
const manifest: Record<string, Record<string, string[]>> = {};
const audit: { source: string; id: string; paths: string[]; reasons: string[]; sha256: string }[] = [];
const counts: Record<string, { total: number; hidden: number }> = {};
for (const source of sources) {
  const records = new Map<string, { item: any; paths: string[] }>();
  const base = `public/${source}-data`;
  for (const folder of source === "fatawa" ? ["topics", "rasail", "front"] : ["topics"]) {
    for (const name of readdirSync(`${base}/${folder}`)) {
      if (!name.endsWith(".json")) continue;
      const path = `${base}/${folder}/${name}`;
      const d = JSON.parse(readFileSync(path, "utf8"));
      for (const item of (Array.isArray(d) ? d : d.items ?? d.units ?? d.parts ?? [])) {
        const id = item.u ?? item.id;
        const previous = records.get(id);
        if (previous) previous.paths.push(path); else records.set(id, { item, paths: [path] });
      }
    }
  }
  manifest[source] = {};
  for (const [id, { item, paths }] of records) {
    const t = item.t ?? item.text;
    const reasons = qualityReasons({ ...item, t }, source);
    // Explicit answer markers don't validate an inferred cross-page merge.
    if (reasons.length) {
      manifest[source][id] = reasons;
      audit.push({ source, id, paths, reasons, sha256: createHash("sha256").update(t).digest("hex") });
    }
  }
  counts[source] = { total: records.size, hidden: Object.keys(manifest[source]).length };
}
writeFileSync("src/lib/naik-amaal/book-quarantine.json", JSON.stringify(manifest));
mkdirSync(".lovable/accuracy", { recursive: true });
writeFileSync(".lovable/accuracy/book-review.json", JSON.stringify({ counts, records: audit }, null, 2));
console.log(JSON.stringify(counts, null, 2));