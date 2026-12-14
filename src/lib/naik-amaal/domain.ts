export const PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export const QAZA_PRAYER_NAMES = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Witr"] as const;

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const DAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/** How a Faraz prayer was performed. Quality, not just a checkbox. */
export type PrayerQuality = "jamaat" | "on_time" | "late" | "missed";

export const PRAYER_QUALITY: {
  id: PrayerQuality;
  label: string;
  short: string;
  points: number;
  hint: string;
}[] = [
  { id: "jamaat", label: "In Jama'at", short: "Jama'at", points: 10, hint: "Prayed in congregation" },
  { id: "on_time", label: "On time, alone", short: "On time", points: 9, hint: "Prayed alone within its time" },
  { id: "late", label: "Prayed late", short: "Late", points: 6, hint: "Prayed after its time began to run out" },
  { id: "missed", label: "Missed", short: "Missed", points: 0, hint: "Not prayed — add it to Qaza" },
];

export function qualityPoints(q: PrayerQuality): number {
  return PRAYER_QUALITY.find((x) => x.id === q)?.points ?? 0;
}

export function qualityMeta(q: PrayerQuality) {
  return PRAYER_QUALITY.find((x) => x.id === q) ?? PRAYER_QUALITY[3]!;
}

export type Practice = {
  id: string;
  practice_name: string;
  /** Roman-Urdu label shown when the app language is Urdish. */
  name_ur?: string;
  practice_type: string;
  weight: number;
  is_default: boolean;
  disabled?: boolean;
  icon?: string;
  lessonId?: string;
};


export const DEFAULT_PRACTICES: Practice[] = [
  { id: "sunnah-miswak", practice_name: "Used Miswak during Wudu", practice_type: "Sunnah", weight: 3, is_default: true },
  { id: "sunnah-azaan", practice_name: "Replied to the Azaan", practice_type: "Sunnah", weight: 2, is_default: true },
  { id: "sunnah-salam", practice_name: "Said Salam first to Muslims", practice_type: "Sunnah", weight: 2, is_default: true },
  { id: "sunnah-eating", practice_name: "Ate with Bismillah & right hand", practice_type: "Sunnah", weight: 2, is_default: true },
  { id: "quran-surah-mulk", practice_name: "Recited Surah Al-Mulk at night", practice_type: "Quranic", weight: 4, is_default: true },
  { id: "sunnah-durood", practice_name: "Recited Durood Shareef (313 times)", practice_type: "Wazifa", weight: 3, is_default: true },
];

export type SinDef = { id: string; sin_name: string; name_ur?: string; penalty: number; icon?: string; lessonId?: string; triggers?: { en: string; ur: string }[] };

/** Manually admitted sins. Missing a Faraz is derived from prayer quality instead. */
export const DEFAULT_SINS: SinDef[] = [
  { id: "sin-backbiting", sin_name: "Backbiting or tale-bearing", penalty: 4 },
  { id: "sin-eyes", sin_name: "Looked at non-Mahram or inappropriate content", penalty: 5 },
  { id: "sin-tongue", sin_name: "Used foul language or lied", penalty: 4 },
  { id: "sin-time", sin_name: "Wasted time on useless entertainment", penalty: 3 },
  { id: "sin-israf", sin_name: "Wasted food or water", penalty: 3 },
  { id: "sin-anger", sin_name: "Broke a promise or hurt someone's heart", penalty: 4 },
];

/** Legacy sin kept for scoring old records that still contain it. */
export const LEGACY_SINS: SinDef[] = [
  { id: "sin-jamaat", sin_name: "Missed Jama'at without excuse", penalty: 5 },
];

export const MISSED_FARAZ_PENALTY = 5;

export const SIN_TRIGGERS = [
  "Phone / social media",
  "Idle time",
  "Bad company",
  "Tiredness",
  "Anger",
  "Hunger or greed",
  "Other",
] as const;

export type PrayerRow = {
  date: string;
  prayer_name: string;
  is_completed: boolean;
  quality?: PrayerQuality;
};
export type DailyEntry = {
  date: string;
  reflection?: string;
  is_locked?: boolean;
  is_exempted?: boolean;
  score?: number;
  logged_at?: string;
  edited_at?: string;
  score_snapshot?: number;
  barakah_snapshot?: number;
};
export type PracticeLog = { date: string; practice_id: string; is_completed: boolean };
export type SinRow = { date: string; sin_name: string; trigger?: string; istighfar?: boolean };
export type QazaRow = { prayer_name: string; count: number };
export type QazaEvent = {
  id: string;
  date: string;
  prayer_name: string;
  delta: number;
  created_at: string;
  note?: string;
};
export type WeeklyReview = { week_start: string; intention: string; created_at: string };

export function getTodayStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return `${y}-${m < 10 ? "0" + m : m}-${day < 10 ? "0" + day : day}`;
}

export function parseDate(dateStr: string): Date {
  const parts = dateStr.split("-");
  const y = parseInt(parts[0] ?? "1970", 10);
  const m = parseInt(parts[1] ?? "1", 10);
  const d = parseInt(parts[2] ?? "1", 10);
  return new Date(y, m - 1, d);
}

export function shiftDays(dateStr: string, delta: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + delta);
  return getTodayStr(d);
}

export function daysBetween(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return "";
  const d = parseDate(dateStr);
  return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function getDayName(dateStr: string): string {
  if (!dateStr) return "";
  return DAY_NAMES[parseDate(dateStr).getDay()] ?? "";
}

export function isFriday(dateStr: string): boolean {
  return parseDate(dateStr).getDay() === 5;
}

/** Effective quality for a stored prayer row (migrates old is_completed data). */
export function rowQuality(row: PrayerRow | undefined): PrayerQuality | null {
  if (!row) return null;
  if (row.quality) return row.quality;
  return row.is_completed ? "on_time" : "missed";
}

export type ScoreResult = {
  total: number;
  prayersPercent: number;
  prayersDone: number;
  jamaatCount: number;
  missedFaraz: number;
  practicesPercent: number;
  completedPracticeWeight: number;
  totalPracticeWeight: number;
  sinsPenalty: number;
  qazaBonus: number;
  breakdown: { prayers: number; practices: number; sins: number; qaza: number };
};

export const MAX_QAZA_BONUS = 5;

/** Everything the scorer needs from the active profile's preset + edited lists. */
export type ScoreConfig = {
  quality: { id: PrayerQuality; points: number }[];
  missedFarazPenalty: number;
  sins: SinDef[];
};

export const DEFAULT_SCORE_CONFIG: ScoreConfig = {
  quality: PRAYER_QUALITY,
  missedFarazPenalty: MISSED_FARAZ_PENALTY,
  sins: DEFAULT_SINS,
};

export function sinPenalty(sinName: string, defs: SinDef[] = DEFAULT_SINS): number {
  return (
    defs.find((s) => s.sin_name === sinName)?.penalty ??
    DEFAULT_SINS.find((s) => s.sin_name === sinName)?.penalty ??
    LEGACY_SINS.find((s) => s.sin_name === sinName)?.penalty ??
    0
  );
}

export function calculateScore(
  prayersData: PrayerRow[],
  practiceLogsData: PracticeLog[],
  sinsData: SinRow[],
  allPractices: Practice[],
  qazaFulfilledToday = 0,
  config: ScoreConfig = DEFAULT_SCORE_CONFIG,
): ScoreResult {
  const pointsFor = (q: PrayerQuality) =>
    config.quality.find((x) => x.id === q)?.points ?? qualityPoints(q);

  let prayersPoints = 0;
  let prayersDone = 0;
  let jamaatCount = 0;
  let recorded = 0;

  PRAYER_NAMES.forEach((name) => {
    const row = (prayersData || []).find((p) => p.prayer_name === name);
    const q = rowQuality(row);
    if (!q) return;
    recorded++;
    prayersPoints += pointsFor(q);
    if (q !== "missed") prayersDone++;
    if (q === "jamaat") jamaatCount++;
  });

  const missedFaraz = recorded > 0 ? recorded - prayersDone : 0;
  const prayersPercent = Math.round((prayersPoints / 50) * 100);
  const prayersScore = prayersPoints;

  let totalPracticeWeight = 0;
  let completedPracticeWeight = 0;
  (allPractices || []).forEach((practice) => {
    if (practice.disabled) return;
    const log = (practiceLogsData || []).find((l) => l.practice_id === practice.id);
    const weight = practice.weight || 1;
    totalPracticeWeight += weight;
    if (log && log.is_completed) completedPracticeWeight += weight;
  });
  const practicesPercent =
    totalPracticeWeight > 0 ? Math.round((completedPracticeWeight / totalPracticeWeight) * 100) : 0;
  const practicesScore =
    totalPracticeWeight > 0 ? Math.min((completedPracticeWeight / totalPracticeWeight) * 25, 25) : 0;

  let totalSinPenalty = 0;
  (sinsData || []).forEach((sin) => {
    totalSinPenalty += sinPenalty(sin.sin_name, config.sins);
  });
  totalSinPenalty += missedFaraz * config.missedFarazPenalty;
  const sinsScore = Math.max(25 - totalSinPenalty, 0);


  const qazaBonus = Math.min(qazaFulfilledToday, MAX_QAZA_BONUS);

  return {
    total: Math.min(100, Math.round(prayersScore + practicesScore + sinsScore + qazaBonus)),
    prayersPercent,
    prayersDone,
    jamaatCount,
    missedFaraz,
    practicesPercent,
    completedPracticeWeight,
    totalPracticeWeight,
    sinsPenalty: totalSinPenalty,
    qazaBonus,
    breakdown: {
      prayers: Math.round(prayersScore),
      practices: Math.round(practicesScore),
      sins: Math.round(sinsScore),
      qaza: qazaBonus,
    },
  };
}

export type ScoreTone = "high" | "mid" | "low";

export function getScoreTone(score: number): ScoreTone {
  if (score >= 80) return "high";
  if (score >= 50) return "mid";
  return "low";
}

export const TONE_CLASS: Record<ScoreTone, { text: string; bg: string; stroke: string }> = {
  high: { text: "text-primary", bg: "bg-primary/15", stroke: "stroke-primary" },
  mid: { text: "text-warning", bg: "bg-warning/15", stroke: "stroke-warning" },
  low: { text: "text-muted-foreground", bg: "bg-muted", stroke: "stroke-muted-foreground" },
};

export type Rank = { title: string; badge: string; tone: ScoreTone | "elite" };

export function getSpiritualRank(score: number, streak: number): Rank {
  if (streak >= 14 && score >= 85) return { title: "Nur-Bearer", badge: "👑", tone: "elite" };
  if (streak >= 7 && score >= 75) return { title: "Mutaqqi Master", badge: "⭐️", tone: "high" };
  if (score >= 60) return { title: "Mujahid of Salah", badge: "🛡️", tone: "mid" };
  return { title: "Keep going", badge: "🌱", tone: "low" };
}

/** Short daily reminder tied to the weakest current category. */
export const REMINDERS: Record<"salah" | "practices" | "taqwa" | "balanced", string[]> = {
  salah: [
    "\u201cThe first matter the servant will be brought to account for on the Day of Judgement is the prayer.\u201d — Tirmidhi",
    "Pray as though it is your farewell prayer. — Ibn Majah",
  ],
  practices: [
    "\u201cThe most beloved deeds to Allah are those done consistently, even if small.\u201d — Bukhari & Muslim",
    "A little kept up outlasts a lot abandoned.",
  ],
  taqwa: [
    "\u201cFear Allah wherever you are, follow a bad deed with a good deed and it will erase it.\u201d — Tirmidhi",
    "\u201cEvery son of Adam sins, and the best of those who sin are those who repent.\u201d — Tirmidhi",
  ],
  balanced: [
    "\u201cTake advantage of five before five: your youth before your old age...\u201d — Al-Hakim",
    "Muhasaba: hold yourself to account before you are held to account. — Umar ibn al-Khattab",
  ],
};
