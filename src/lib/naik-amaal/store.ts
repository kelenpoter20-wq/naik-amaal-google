import { useCallback, useEffect, useState } from "react";
import type {
  DailyEntry,
  Practice,
  PracticeLog,
  PrayerRow,
  QazaEvent,
  QazaRow,
  SinDef,
  SinRow,
  WeeklyReview,
} from "./domain";
import { PRESETS, presetConfig, type Preset, type PresetConfig } from "./profiles";
import type { AdaabDef, AdaabLog, QuizAttempt, Theme } from "./extra";
import type { ZakatYear } from "./zakat";
import type { AddonId } from "./addons";
import type { SleepProfile } from "./tahajjud";

export type MuhasabaEntry = { date: string; ikhlas?: string | undefined; parents?: string[]; parentsNote?: string; learned?: boolean; learnedNote?: string; mulk?: boolean; rumours?: string[]; help?: string[]; sadaqah?: boolean; tahajjud?: boolean; ishraq?: boolean; chasht?: boolean; istighfar?: boolean; kalimah?: boolean; isal?: boolean; extras?: string[] };
export type TawbahNote = { date: string; sin_name: string; cause?: string; plan?: string; right?: string; done?: boolean };
export type CarePerson = { id: string; name: string; kind: "sick" | "deceased"; since: string; note?: string };

export type RozaLog = { date: string; status: "kept" | "missed"; reason?: "travel" | "illness" | "haiz" | "nifas" | "other"; qazaDone?: boolean };
export type RamadanLog = { date: string; id: string };

export type Lang = "en" | "ur";

export type AppSettings = {
  onboarded?: boolean;
  last_export?: string;
  defaultsVersion?: number;
  selectedTheme?: Theme;
  unlockedThemes?: Theme[];
  /** Self-made themes; `activeCustomTheme` overrides selectedTheme when set. */
  customThemes?: import("./palette").CustomTheme[];
  activeCustomTheme?: string | undefined;
  /** Liquid-glass strength 0..1 for preset themes. */
  glass?: number;
  /** Gentle vibrations on touch; off unless the user turns them on. */
  haptics?: boolean;
  /** Motion: follow the phone, or always reduced. */
  motion?: "auto" | "reduced";
  /** Chosen font id per script (see fonts.ts). */
  fonts?: Partial<Record<"ur" | "ar" | "en", string>>;
  duroodTarget?: number;
  /** Moon-sighting shift for the Hijri date (Pakistan is often −1). */
  hijriOffset?: number;
  /** Moon-sighting answers per Hijri month ("year-month" → seen/not). */
  moonAnswers?: Record<string, "seen" | "not">;
  /** Safety margin around estimated prayer boundaries. */
  prayerMargin?: "normal" | "careful";
  /** Light/dark: follow prayer times, or fixed. */
  mode?: "auto" | "light" | "dark";
  /** Items the user hid (Adaab, Ramadan checklist). History is kept. */
  hiddenItems?: string[];
  customAdaab?: AdaabDef[];
  ramadanPreview?: boolean;
};

/** One person's whole record. */
export type StoreShape = {
  preset: Preset;
  prayers: PrayerRow[];
  daily_entries: DailyEntry[];
  practice_logs: PracticeLog[];
  practices: Practice[];
  sin_defs: SinDef[];
  sins_avoided: SinRow[];
  qaza_tracker: QazaRow[];
  qaza_events: QazaEvent[];
  weekly_reviews: WeeklyReview[];
  adaab_logs: AdaabLog[];
  quiz_attempts: QuizAttempt[];
  /** Quran: next Ruku to read (1-based global), finished Khatams, and per-day Ruku numbers read. */
  quran: QuranState;
  zakat: ZakatYear[];
  roza: RozaLog[];
  /** Zakat worksheet, Zakat date (Hijri) and tags; optional so older records stay valid. */
  zakat_plus?: { worksheet?: import("./zakatPlus").Worksheet; hawl?: { day: number; month: number }; ushrOn?: boolean };
  roza_extra?: import("./roza").RozaExtra;
  ramadan_logs: RamadanLog[];
  addons: Partial<Record<AddonId, boolean>>;
  muhasaba: MuhasabaEntry[];
  tawbah: TawbahNote[];
  sleep_profile: SleepProfile | null;
  care_people: CarePerson[];
  dismissed_suggestions: string[];
  settings: AppSettings;
};

export type QuranReading = { date: string; ruku: number; at: string };
export type QuranState = { nextRuku: number; khatams: number; readings: QuranReading[]; repeats?: Record<string, { count: number; updatedAt: number }>; keepDays?: number; textSize?: number; repeatOn?: boolean; scrollOn?: boolean; pillPos?: { x: number; y: number } };

export type Profile = {
  id: string;
  name: string;
  preset: Preset;
  pinHash?: string | null;
  /** Ask for the PIN each time the app opens. Off by default. */
  lockOnOpen?: boolean;
  created_at: string;
  data: StoreShape;
};

export type RootShape = {
  version: 5;
  lang: Lang;
  activeProfileId: string;
  profiles: Profile[];
};

export const EMPTY_STORE: StoreShape = {
  preset: "men",
  prayers: [],
  daily_entries: [],
  practice_logs: [],
  practices: [],
  sin_defs: [],
  sins_avoided: [],
  qaza_tracker: [],
  qaza_events: [],
  weekly_reviews: [],
  adaab_logs: [],
  quiz_attempts: [],
  quran: { nextRuku: 1, khatams: 0, readings: [] },
  zakat: [],
  roza: [],
  ramadan_logs: [],
  addons: {},
  muhasaba: [],
  tawbah: [],
  sleep_profile: null,
  care_people: [],
  dismissed_suggestions: [],
  settings: { defaultsVersion: 2, selectedTheme: "forest", unlockedThemes: ["forest"] },
};

const STORAGE_KEY = "naik-amaal:v5";
const LEGACY_KEYS = ["naik-amaal:v4", "naik-amaal:v3", "naik-amaal:v2"];

export function newId(prefix = "p"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function blankProfileData(preset: Preset): StoreShape {
  const cfg = PRESETS[preset];
  return {
    ...EMPTY_STORE,
    preset,
    practices: cfg.practices.map((p) => ({ ...p })),
    sin_defs: cfg.sins.map((s) => ({ ...s })),
  };
}

export function makeProfile(name: string, preset: Preset): Profile {
  return {
    id: newId(),
    name: name.trim() || "Me",
    preset,
    pinHash: null,
    lockOnOpen: false,
    created_at: new Date().toISOString(),
    data: blankProfileData(preset),
  };
}

function defaultRoot(): RootShape {
  const profile: Profile = {
    id: "profile-1",
    name: "Me",
    preset: "men",
    pinHash: null,
    lockOnOpen: false,
    created_at: "1970-01-01T00:00:00.000Z",
    data: blankProfileData("men"),
  };
  return { version: 5, lang: "en", activeProfileId: profile.id, profiles: [profile] };
}

export const EMPTY_ROOT: RootShape = defaultRoot();

let root: RootShape = EMPTY_ROOT;
let hydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function readRoot(): RootShape {
  return root;
}

export function getLang(): Lang {
  return root.lang;
}

/** Fill in collections added after a backup/older version was written. */
export function normalize(partial: Partial<StoreShape>): StoreShape {
  const merged = { ...EMPTY_STORE, ...partial };
  const preset: Preset = merged.preset ?? "men";
  const cfg = PRESETS[preset];
  return {
    ...merged,
    preset,
    practices: withDefaults(merged.practices, cfg.practices, merged.settings?.defaultsVersion),
    sin_defs: withDefaults(merged.sin_defs, cfg.sins, merged.settings?.defaultsVersion),
    prayers: (merged.prayers || []).map((p) => ({
      ...p,
      quality: p.quality ?? (p.is_completed ? "on_time" : "missed"),
    })),
    adaab_logs: merged.adaab_logs || [],
    quiz_attempts: merged.quiz_attempts || [],
    quran: { ...EMPTY_STORE.quran, ...(merged.quran || {}) },
    zakat: merged.zakat || [],
    roza: merged.roza || [],
    ramadan_logs: merged.ramadan_logs || [],
    addons: merged.addons || {},
    muhasaba: merged.muhasaba || [],
    tawbah: merged.tawbah || [],
    sleep_profile: merged.sleep_profile ?? null,
    care_people: merged.care_people || [],
    dismissed_suggestions: merged.dismissed_suggestions || [],
    settings: { ...EMPTY_STORE.settings, ...(merged.settings || {}), defaultsVersion: 2 },
  };
}

/**
 * Pakistan defaults are applied silently: an empty list gets the preset; an
 * older list keeps every edit and only gains the new default items once.
 */
function withDefaults<T extends { id: string }>(list: T[] | undefined, defaults: T[], version = 1): T[] {
  if (!list?.length) return defaults.map((x) => ({ ...x }));
  if (version >= 2) return list.map((x) => ({ ...x }));
  const have = new Set(list.map((x) => x.id));
  return list.map((x) => ({ ...x })).concat(defaults.filter((d) => !have.has(d.id)).map((x) => ({ ...x })));
}

function normalizeRoot(partial: Partial<RootShape>): RootShape {
  const profiles = (partial.profiles?.length ? partial.profiles : defaultRoot().profiles).map(
    (p) => ({
      ...p,
      id: p.id || newId(),
      name: p.name || "Me",
      preset: p.preset ?? "men",
      pinHash: p.pinHash ?? null,
      lockOnOpen: p.lockOnOpen === true,
      created_at: p.created_at || new Date().toISOString(),
      data: normalize({ ...p.data, preset: p.preset ?? p.data?.preset ?? "men" }),
    }),
  );
  const activeProfileId = profiles.some((p) => p.id === partial.activeProfileId)
    ? partial.activeProfileId!
    : profiles[0]!.id;
  return { version: 5, lang: partial.lang === "ur" ? "ur" : "en", activeProfileId, profiles };
}

export function hydrateFromStorage(): RootShape {
  if (typeof window === "undefined") return EMPTY_ROOT;
  if (hydrated) return root;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      root = normalizeRoot(JSON.parse(raw) as Partial<RootShape>);
    } else {
      const legacyRaw = LEGACY_KEYS.map((k) => window.localStorage.getItem(k)).find(Boolean);
      if (legacyRaw) {
        const legacy = normalize(JSON.parse(legacyRaw) as Partial<StoreShape>);
        const base = defaultRoot();
        base.profiles[0]!.data = legacy;
        root = base;
      } else {
        root = defaultRoot();
      }
    }
  } catch {
    root = defaultRoot();
  }
  hydrated = true;
  return root;
}

export function writeRoot(next: RootShape) {
  root = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* quota or private mode — keep in memory */
    }
  }
  notify();
}

export function updateRoot(fn: (draft: RootShape) => RootShape) {
  writeRoot(fn(readRoot()));
}

export function setLang(lang: Lang) {
  updateRoot((r) => ({ ...r, lang }));
}

export function activeProfile(r: RootShape = root): Profile {
  return r.profiles.find((p) => p.id === r.activeProfileId) ?? r.profiles[0]!;
}

export function setActiveProfile(id: string) {
  updateRoot((r) => (r.profiles.some((p) => p.id === id) ? { ...r, activeProfileId: id } : r));
}

export function addProfile(name: string, preset: Preset): Profile {
  const profile = makeProfile(name, preset);
  updateRoot((r) => ({ ...r, profiles: r.profiles.concat(profile), activeProfileId: profile.id }));
  return profile;
}

export function patchProfile(id: string, patch: Partial<Omit<Profile, "data">>) {
  updateRoot((r) => ({
    ...r,
    profiles: r.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
  }));
}

export function deleteProfile(id: string) {
  updateRoot((r) => {
    if (r.profiles.length <= 1) return r;
    const profiles = r.profiles.filter((p) => p.id !== id);
    return {
      ...r,
      profiles,
      activeProfileId: r.activeProfileId === id ? profiles[0]!.id : r.activeProfileId,
    };
  });
}

/** Swap a profile's amaal list to another preset without losing logged history. */
export function applyPreset(id: string, preset: Preset) {
  updateRoot((r) => ({
    ...r,
    profiles: r.profiles.map((p) =>
      p.id === id
        ? {
            ...p,
            preset,
            data: {
              ...p.data,
              preset,
              practices: PRESETS[preset].practices.map((x) => ({ ...x })),
              sin_defs: PRESETS[preset].sins.map((x) => ({ ...x })),
            },
          }
        : p,
    ),
  }));
}

export function writeActiveData(next: StoreShape) {
  updateRoot((r) => ({
    ...r,
    profiles: r.profiles.map((p) => (p.id === r.activeProfileId ? { ...p, data: next } : p)),
  }));
}

export function replaceStore(next: Partial<StoreShape>) {
  writeActiveData(normalize(next));
}

/* ---------- PIN handling ---------- */

const unlocked = new Set<string>();

export async function hashPin(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(`naik-amaal:${pin}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyPin(profile: Profile, pin: string): Promise<boolean> {
  if (!profile.pinHash) return true;
  return (await hashPin(pin)) === profile.pinHash;
}

export function markUnlocked(id: string) {
  unlocked.add(id);
  notify();
}

export function isUnlocked(id: string): boolean {
  return unlocked.has(id);
}

export function lockAll() {
  unlocked.clear();
  notify();
}

/* ---------- Hooks ---------- */

export function useRoot() {
  const [snapshot, setSnapshot] = useState<RootShape>(EMPTY_ROOT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSnapshot(hydrateFromStorage());
    setReady(true);
    const listener = () => setSnapshot({ ...readRoot() });
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return { root: snapshot, ready };
}

/**
 * Offline-first store hook scoped to the active profile.
 * Returns `ready: false` during SSR and first paint so markup stays hydration-safe.
 */
export function useStore(): {
  data: StoreShape;
  ready: boolean;
  profile: Profile;
  config: PresetConfig;
  lang: Lang;
  update: (fn: (draft: StoreShape) => StoreShape) => void;
  reset: () => void;
} {
  const { root: snapshot, ready } = useRoot();
  const profile = activeProfile(snapshot);

  const update = useCallback((fn: (draft: StoreShape) => StoreShape) => {
    const current = readRoot();
    const target = activeProfile(current);
    writeRoot({
      ...current,
      profiles: current.profiles.map((p) => (p.id === target.id ? { ...p, data: fn(p.data) } : p)),
    });
  }, []);

  const reset = useCallback(() => {
    const current = readRoot();
    const target = activeProfile(current);
    writeRoot({
      ...current,
      profiles: current.profiles.map((p) =>
        p.id === target.id ? { ...p, data: blankProfileData(p.preset) } : p,
      ),
    });
  }, []);

  return {
    data: profile.data,
    ready,
    profile,
    config: presetConfig(profile.preset),
    lang: snapshot.lang,
    update,
    reset,
  };
}
