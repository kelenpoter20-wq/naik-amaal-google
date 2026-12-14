/**
 * Offline Quran data loader.
 * Put this file in src/lib/quranOffline.ts and put quran-data/ in public/.
 * Data is packaged with the app build; no server or first-launch download is required.
 */
export type OfflineTranslation = { typeId: number; language: string; text: string; enabled: boolean };
export type OfflineTafseer = { id: number; number: number; text: string; visible: boolean };
export type OfflineAyah = {
  id: number; number: number; groupId: number; arabic: string; arabicSearch: string;
  translations: OfflineTranslation[]; tafseerSiratUlJinan: OfflineTafseer[];
  sajdaShafai: number | null; sajdaHanafi: number | null; ruku: number | null;
  page: number | null; paraId: number | null; visible: boolean;
};
export type OfflineSurah = {
  id: number; nameArabic: string; nameRoman: string; ayahCountDeclared: number;
  rukuCount: number; place: string; paraStartId: number; ayahs: OfflineAyah[];
};
type Chunk = { schemaVersion: number; translations: Record<string, string>; tafseer: Record<string, string>; surahs: OfflineSurah[] };
type Manifest = { schemaVersion: number; files: { path: string; bytes: number; surahIds: number[] }[] };

const base = `${import.meta.env.BASE_URL}quran-data/`;
let manifestPromise: Promise<Manifest> | undefined;
const chunkPromises = new Map<string, Promise<Chunk>>();
const surahChunkPath = new Map<number, string>();

async function getManifest(): Promise<Manifest> {
  if (!manifestPromise) {
    manifestPromise = fetch(`${base}manifest.json`).then(async r => {
      if (!r.ok) throw new Error(`Offline Quran manifest failed: ${r.status}`);
      const m = await r.json() as Manifest;
      for (const f of m.files) for (const id of f.surahIds) surahChunkPath.set(id, f.path);
      return m;
    });
  }
  return manifestPromise;
}

async function getChunk(path: string): Promise<Chunk> {
  let promise = chunkPromises.get(path);
  if (!promise) {
    promise = fetch(`${base}${path}`).then(async r => {
      if (!r.ok) throw new Error(`Offline Quran data failed (${path}): ${r.status}`);
      return await r.json() as Chunk;
    });
    chunkPromises.set(path, promise);
  }
  return promise;
}

export async function getOfflineSurah(surahId: number): Promise<OfflineSurah | undefined> {
  await getManifest();
  const path = surahChunkPath.get(surahId);
  if (!path) return undefined;
  const chunk = await getChunk(path);
  return chunk.surahs.find(s => s.id === surahId);
}

export async function getOfflineAyah(surahId: number, ayahNumber: number): Promise<OfflineAyah | undefined> {
  const surah = await getOfflineSurah(surahId);
  return surah?.ayahs.find(a => a.number === ayahNumber);
}

export async function getOfflineSurahList(): Promise<Pick<OfflineSurah, 'id' | 'nameArabic' | 'nameRoman' | 'ayahCountDeclared' | 'place'>[]> {
  await getManifest();
  const all: OfflineSurah[] = [];
  const m = await getManifest();
  for (const f of m.files) {
    const chunk = await getChunk(f.path);
    all.push(...chunk.surahs);
  }
  return all.sort((a, b) => a.id - b.id).map(({ id, nameArabic, nameRoman, ayahCountDeclared, place }) =>
    ({ id, nameArabic, nameRoman, ayahCountDeclared, place }));
}

export async function searchOfflineQuran(query: string, limit = 100): Promise<{ surahId: number; surahName: string; ayah: OfflineAyah }[]> {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  const m = await getManifest();
  const found: { surahId: number; surahName: string; ayah: OfflineAyah }[] = [];
  for (const f of m.files) {
    const chunk = await getChunk(f.path);
    for (const s of chunk.surahs) {
      for (const a of s.ayahs) {
        if (!a.visible) continue;
        const text = [a.arabic, a.arabicSearch, ...a.translations.filter(t => t.enabled).map(t => t.text)].join(' ').toLocaleLowerCase();
        if (text.includes(q)) {
          found.push({ surahId: s.id, surahName: s.nameRoman, ayah: a });
          if (found.length >= limit) return found;
        }
      }
    }
  }
  return found;
}

export const OFFLINE_TRANSLATION_TYPES = {
  1: 'Kanz-ul-Iman (Urdu)',
  2: 'Kanz-ul-Irfan (Urdu)',
  3: 'Kanz-ul-Iman (English)',
  8: 'Kanz-ul-Irfan (English)',
} as const;
export const OFFLINE_TAFSEER_TYPE = 3 as const; // Sirat-ul-Jinan, Urdu
