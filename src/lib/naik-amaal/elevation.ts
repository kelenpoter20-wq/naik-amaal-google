/** Height (metres) for a point: built-in grids first (Pakistan 0.1°, world 1°), exact Open-Meteo value when online. */
type Grid = { lat0: number; lng0: number; step: number; rows: number; cols: number; file: string };
const PK: Grid = { lat0: 37.95, lng0: 60.05, step: 0.1, rows: 150, cols: 180, file: "/elevation/pk.bin" };
const WORLD: Grid = { lat0: 89.5, lng0: -179.5, step: 1, rows: 180, cols: 360, file: "/elevation/world.bin" };
const loaded = new Map<string, Int16Array>();

async function load(g: Grid) {
  if (!loaded.has(g.file)) {
    const res = await fetch(g.file);
    if (!res.ok) throw new Error("no grid");
    loaded.set(g.file, new Int16Array(await res.arrayBuffer()));
  }
  return loaded.get(g.file)!;
}

/** Bilinear lookup inside a north-first row-major grid; null if outside. Exported for tests. */
export function sampleGrid(data: ArrayLike<number>, g: Omit<Grid, "file">, lat: number, lng: number): number | null {
  const r = (g.lat0 - lat) / g.step, c = (lng - g.lng0) / g.step;
  if (r < 0 || c < 0 || r > g.rows - 1 || c > g.cols - 1) return null;
  const r0 = Math.floor(r), c0 = Math.floor(c), r1 = Math.min(r0 + 1, g.rows - 1), c1 = Math.min(c0 + 1, g.cols - 1);
  const fr = r - r0, fc = c - c0, at = (y: number, x: number) => Math.max(0, data[y * g.cols + x] ?? 0);
  return Math.round(at(r0, c0) * (1 - fr) * (1 - fc) + at(r0, c1) * (1 - fr) * fc + at(r1, c0) * fr * (1 - fc) + at(r1, c1) * fr * fc);
}

export async function offlineElevation(lat: number, lng: number): Promise<number | null> {
  try { const v = sampleGrid(await load(PK), PK, lat, lng); if (v !== null) return v; } catch { /* fall through */ }
  try { return sampleGrid(await load(WORLD), WORLD, lat, lng); } catch { return null; }
}

export async function onlineElevation(lat: number, lng: number): Promise<number | null> {
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`);
    const j = (await r.json()) as { elevation?: number[] };
    const v = j.elevation?.[0];
    return typeof v === "number" ? Math.max(0, Math.round(v)) : null;
  } catch { return null; }
}
