/** Offline Dawat-e-Islami city list (public/prayer-data, built by scripts/build-prayer-data.py): name, position, height, zone. */
import type { City } from "./cities";
type Row = [string, string, number, number, number, number];
type Meta = { count: number; zones: string[]; countries: Record<string, string> };
let meta: Promise<Meta> | null = null;
const files = new Map<string, Promise<Row[]>>();
const bundles = new Map<string, Promise<Record<string, Row[]>>>();
const getMeta = () => (meta ??= fetch("/prayer-data/meta.json").then(r => r.json() as Promise<Meta>));
const get = (p: string) => { if (!files.has(p)) files.set(p, fetch(p).then(r => (r.ok ? (r.json() as Promise<Row[]>) : [])).catch(() => [])); return files.get(p)!; };
const getBundle = (p: string) => { if (!bundles.has(p)) bundles.set(p, fetch(p).then(r => (r.ok ? (r.json() as Promise<Record<string, Row[]>>) : {})).catch(() => ({}))); return bundles.get(p)!; };
const getSearchShard = (k: string): Promise<Row[]> =>
  getBundle(k <= "gf" ? "/prayer-data/s-0-g.json" : k < "p" ? "/prayer-data/s-g-o.json" : "/prayer-data/s-p-z.json").then(b => b[k] ?? []);
const getTileShard = (r: number, c: number): Promise<Row[]> =>
  getBundle(r < 11 ? "/prayer-data/t-0.json" : "/prayer-data/t-1.json").then(b => b[`${r}_${c}`] ?? []);

export const normName = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, "");
const toCity = (r: Row, m: Meta): City => ({ name: r[0], country: m.countries[r[1]] ?? r[1], lat: r[2], lng: r[3], tz: m.zones[r[5]] ?? "UTC", alt: r[4] });

/** Pure ranking: exact name, then name start, then word start; Pakistan first, then shorter names. Exported for tests. */
export function rankRows(rows: Row[], q: string): Row[] {
  const t = normName(q).trim(); if (t.length < 2) return [];
  const score = (r: Row) => { const n = normName(r[0]); return n === t ? 0 : n.startsWith(t) ? 1 : n.split(" ").some(w => w.startsWith(t.split(" ")[0]!)) && n.includes(t) ? 2 : 9; };
  return rows.map(r => [score(r), r] as const).filter(([s]) => s < 9)
    .sort((a, b) => a[0] - b[0] || (a[1][1] === "PK" ? 0 : 1) - (b[1][1] === "PK" ? 0 : 1) || a[1][0].length - b[1][0].length).map(x => x[1]);
}

export async function searchCities(q: string, limit = 12): Promise<City[]> {
  const t = normName(q).trim(); if (t.length < 2) return [];
  const [m, rows] = await Promise.all([getMeta(), getSearchShard(t.slice(0, 2))]);
  return rankRows(rows, t).slice(0, limit).map(r => toCity(r, m));
}

const km = (a: number, b: number, c: number, d: number) => { const R = Math.PI / 180, x = Math.sin((c - a) * R / 2) ** 2 + Math.cos(a * R) * Math.cos(c * R) * Math.sin((d - b) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
/** Nearest listed city (searches this 10° tile and neighbours). */
export async function nearestCity(lat: number, lng: number): Promise<(City & { km: number }) | null> {
  const r0 = Math.floor((lat + 90) / 10), c0 = Math.floor((lng + 180) / 10), m = await getMeta();
  const lists = await Promise.all([-1, 0, 1].flatMap(dr => [-1, 0, 1].map(dc => getTileShard(r0 + dr, (c0 + dc + 36) % 36))));
  let best: Row | null = null, bd = Infinity;
  for (const r of lists.flat()) { const d = km(lat, lng, r[2], r[3]); if (d < bd) { bd = d; best = r; } }
  return best ? { ...toCity(best, m), km: Math.round(bd * 10) / 10 } : null;
}
