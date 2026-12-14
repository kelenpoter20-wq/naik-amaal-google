import { RUKUS, SURAHS, JUZ_STARTS } from "./quran-meta";
import type { QuranState } from "./store";

export const TOTAL_RUKUS = RUKUS.length;

export type RukuInfo = {
  ruku: number;
  surah: number;
  surahName: string;
  surahArabic: string;
  startAyah: number;
  endAyah: number;
  /** Ruku number inside its Surah (1-based). */
  rukuInSurah: number;
  para: number;
};

function paraOf(surah: number, ayah: number): number {
  let p = 1;
  JUZ_STARTS.forEach(([s, a], i) => {
    if (s < surah || (s === surah && a <= ayah)) p = i + 1;
  });
  return p;
}

export function rukuInfo(ruku: number): RukuInfo {
  const n = Math.min(TOTAL_RUKUS, Math.max(1, ruku));
  const [s, a, , e] = RUKUS[n - 1]!;
  const meta = SURAHS[s - 1]!;
  const rukuInSurah = RUKUS.slice(0, n).filter((r) => r[0] === s).length;
  return { ruku: n, surah: s, surahName: meta[0], surahArabic: meta[1], startAyah: a, endAyah: e, rukuInSurah, para: paraOf(s, a) };
}

export function readingsOn(q: QuranState, date: string) {
  return q.readings.filter((r) => r.date === date).map((r) => r.ruku);
}

/** Mark the current Ruku as read on `date` and move the bookmark forward (wraps to 1 after a Khatam). */
export function completeRuku(q: QuranState, date: string): QuranState {
  const ruku = q.nextRuku;
  const finished = ruku >= TOTAL_RUKUS;
  return {
    nextRuku: finished ? 1 : ruku + 1,
    khatams: q.khatams + (finished ? 1 : 0),
    readings: q.readings.concat({ date, ruku, at: new Date().toISOString() }),
  };
}

let cache: Promise<string[][]> | null = null;
/** Full Indo-Pak Arabic text, loaded once from the app's own files. */
export function loadQuranText(): Promise<string[][]> {
  if (!cache) cache = fetch("/quran/indopak.json").then((r) => {
    if (!r.ok) throw new Error("Quran text failed to load");
    return r.json();
  });
  return cache;
}

let paraIndex: number[][] | null = null;
/** Global Ruku numbers that begin inside each Para (index 0 = Para 1). */
export function rukusInPara(para: number): number[] {
  if (!paraIndex) {
    paraIndex = Array.from({ length: 30 }, () => []);
    RUKUS.forEach(([s, a], i) => paraIndex![paraOf(s, a) - 1]!.push(i + 1));
  }
  return paraIndex[Math.min(30, Math.max(1, para)) - 1] ?? [];
}

/** Move the bookmark only — never logs a reading. */
export function setBookmark(q: QuranState, ruku: number): QuranState {
  return { ...q, nextRuku: Math.min(TOTAL_RUKUS, Math.max(1, Math.round(ruku))) };
}
