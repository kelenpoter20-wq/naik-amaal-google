import type { Practice, PrayerQuality, SinDef } from "./domain";

export type Preset = "men" | "women" | "teen" | "kid";

export type QualityOption = {
  id: PrayerQuality;
  label: string;
  labelUr: string;
  short: string;
  shortUr: string;
  points: number;
  hint: string;
};

export type PresetConfig = {
  id: Preset;
  label: string;
  labelUr: string;
  blurb: string;
  /** Points-based muhasaba, or a gentler star mode for young children. */
  scoring: "points" | "stars";
  /** Penalty applied for each missed Faraz. 0 = no guilt framing. */
  missedFarazPenalty: number;
  quality: QualityOption[];
  practices: Practice[];
  sins: SinDef[];
};

function p(
  id: string,
  practice_name: string,
  name_ur: string,
  practice_type: string,
  weight: number,
): Practice {
  return { id, practice_name, name_ur, practice_type, weight, is_default: true };
}

function s(id: string, sin_name: string, name_ur: string, penalty: number): SinDef {
  return { id, sin_name, name_ur, penalty };
}

const JAMAAT_QUALITY: QualityOption[] = [
  {
    id: "jamaat",
    label: "In Jama'at",
    labelUr: "Jama'at ke saath",
    short: "Jama'at",
    shortUr: "Jama'at",
    points: 10,
    hint: "Prayed in congregation",
  },
  {
    id: "on_time",
    label: "On time, alone",
    labelUr: "Waqt par, akele",
    short: "On time",
    shortUr: "Waqt par",
    points: 9,
    hint: "Prayed alone within its time",
  },
  {
    id: "late",
    label: "Prayed late",
    labelUr: "Der se parhi",
    short: "Late",
    shortUr: "Der se",
    points: 6,
    hint: "Prayed as its time was running out",
  },
  {
    id: "missed",
    label: "Missed",
    labelUr: "Qaza ho gayi",
    short: "Missed",
    shortUr: "Qaza",
    points: 0,
    hint: "Not prayed — this is added to your Qaza",
  },
];

const HOME_QUALITY: QualityOption[] = [
  {
    id: "jamaat",
    label: "At awwal waqt",
    labelUr: "Awwal waqt par",
    short: "Awwal waqt",
    shortUr: "Awwal waqt",
    points: 10,
    hint: "Prayed at the very beginning of its time",
  },
  {
    id: "on_time",
    label: "Within its time",
    labelUr: "Waqt ke andar",
    short: "On time",
    shortUr: "Waqt par",
    points: 9,
    hint: "Prayed within the prayer's time",
  },
  {
    id: "late",
    label: "Prayed late",
    labelUr: "Der se parhi",
    short: "Late",
    shortUr: "Der se",
    points: 6,
    hint: "Prayed as its time was running out",
  },
  {
    id: "missed",
    label: "Missed",
    labelUr: "Qaza ho gayi",
    short: "Missed",
    shortUr: "Qaza",
    points: 0,
    hint: "Not prayed — this is added to your Qaza",
  },
];

const KID_QUALITY: QualityOption[] = [
  {
    id: "jamaat",
    label: "With family",
    labelUr: "Ghar walon ke saath",
    short: "Together",
    shortUr: "Saath",
    points: 10,
    hint: "Prayed together with Ammi, Abbu or at the masjid",
  },
  {
    id: "on_time",
    label: "Prayed it",
    labelUr: "Parh li",
    short: "Prayed",
    shortUr: "Parh li",
    points: 9,
    hint: "Prayed on my own",
  },
  {
    id: "late",
    label: "Prayed late",
    labelUr: "Der se parhi",
    short: "Late",
    shortUr: "Der se",
    points: 7,
    hint: "Remembered later and prayed",
  },
  {
    id: "missed",
    label: "Forgot",
    labelUr: "Bhool gaya",
    short: "Forgot",
    shortUr: "Bhool",
    points: 0,
    hint: "Try again tomorrow, in sha Allah",
  },
];

export const PRESETS: Record<Preset, PresetConfig> = {
  men: {
    id: "men",
    label: "Mard (Men)",
    labelUr: "Mard",
    blurb: "Jama'at, Jumu'ah, halal earning, gaze and temper.",
    scoring: "points",
    missedFarazPenalty: 5,
    quality: JAMAAT_QUALITY,
    practices: [
      p("work-halal-rizq", "Provided halal rizq for my family", "Ghar walon ke liye halal rizq kamaya", "Akhlaq", 4),
      p("work-sabr", "Showed sabr under pressure at work", "Kaam ke dabao mein sabr kiya", "Akhlaq", 3),
      p("home-chores", "Helped with household chores", "Ghar ke kaam mein madad ki", "Sunnah", 3),
      p("sunnah-miswak", "Used Miswak during Wudu", "Wudu mein miswak ki", "Sunnah", 3),
      p("sunnah-azaan", "Replied to the Azaan", "Azaan ka jawab diya", "Sunnah", 2),
      p("sunnah-salam", "Said Salam first", "Pehle salam kiya", "Sunnah", 2),
      p("sunnah-eating", "Ate with Bismillah & right hand", "Bismillah parh kar seedhe haath se khaya", "Sunnah", 2),
      p("quran-daily", "Recited Quran today", "Aaj Quran ki tilawat ki", "Quranic", 4),
      p("quran-surah-mulk", "Recited Surah Al-Mulk at night", "Raat ko Surah Al-Mulk parhi", "Quranic", 4),
      p("sunnah-durood", "Recited Durood Shareef", "Durood Shareef parha", "Wazifa", 3),
      p("adhkar-morning", "Morning & evening adhkar", "Subah-o-shaam ke azkaar", "Wazifa", 3),
      p("sunnah-tahajjud", "Prayed Tahajjud / Ishraq", "Tahajjud / Ishraq parhi", "Nafl", 4),
      p("akhlaq-parents", "Served or called my parents", "Walidain ki khidmat ya baat ki", "Akhlaq", 4),
      p("akhlaq-sadqa", "Gave sadqa, even a little", "Thora sa hi sadqa diya", "Akhlaq", 3),
      p("akhlaq-honesty", "Stayed honest in work & dealings", "Kaam aur len-den mein diyanat rakhi", "Akhlaq", 4),
    ],
    sins: [
      s("sin-jamaat", "Missed Jama'at without a reason", "Bila uzr jama'at chhor di", 4),
      s("sin-backbiting", "Gheebat or tale-bearing", "Gheebat ya chughli ki", 4),
      s("sin-eyes", "Did not guard my gaze", "Nazar ki hifazat nahin ki", 5),
      s("sin-tongue", "Lied or used foul language", "Jhoot ya gandi zabaan", 4),
      s("sin-anger", "Lost my temper or hurt someone", "Ghussa kiya ya kisi ka dil dukhaya", 4),
      s("sin-time", "Wasted hours on phone or reels", "Phone aur reels par ghante zaya kiye", 3),
      s("sin-riba", "Riba or unethical business dealing", "Sood ya najaiz karobari mamla", 5),
      s("sin-smoking", "Smoking, paan or other intoxicants", "Cigarette, paan ya nasha", 3),
      s("sin-israf", "Wasted food, water or money", "Khana, pani ya paisa zaya kiya", 3),
      s("sin-promise", "Broke a promise or a trust", "Wada ya amanat tori", 4),
    ],
  },

  women: {
    id: "women",
    label: "Khawateen (Women)",
    labelUr: "Khawateen",
    blurb: "Namaz at awwal waqt at home, family ties, speech and modesty.",
    scoring: "points",
    missedFarazPenalty: 5,
    quality: HOME_QUALITY,
    practices: [
      p("salah-awwal", "Planned for Salah at awwal waqt", "Awwal waqt namaz ka intizam kiya", "Salah", 4),
      p("family-sabr", "Showed sabr with children or in-laws", "Bachon ya susral ke saath sabr kiya", "Akhlaq", 3),
      p("adhkar-morning", "Morning & evening adhkar", "Subah-o-shaam ke azkaar", "Wazifa", 3),
      p("quran-daily", "Recited Quran today", "Aaj Quran ki tilawat ki", "Quranic", 4),
      p("quran-surah-mulk", "Recited Surah Al-Mulk at night", "Raat ko Surah Al-Mulk parhi", "Quranic", 3),
      p("sunnah-durood", "Recited Durood Shareef", "Durood Shareef parha", "Wazifa", 3),
      p("home-quran-kids", "Taught Quran or dua to the children", "Bachon ko Quran ya dua sikhai", "Akhlaq", 4),
      p("home-service", "Served the home with a good heart", "Khushi se ghar ka kaam kiya", "Akhlaq", 4),
      p("akhlaq-speech", "Spoke softly, avoided harshness at home", "Narmi se baat ki, sakhti se bachi", "Akhlaq", 4),
      p("akhlaq-parents", "Kept ties — called parents or relatives", "Walidain ki khidmat ya baat ki", "Akhlaq", 3),
      p("hijab", "Observed hijab & modesty outside", "Bahar hijab aur parda kiya", "Sunnah", 4),
      p("akhlaq-sadqa", "Gave sadqa, even a little", "Thora sa hi sadqa diya", "Akhlaq", 3),
      p("dua-family", "Made dua for my family", "Apne ghar walon ke liye dua ki", "Wazifa", 2),
      p("sunnah-eating", "Ate with Bismillah & right hand", "Bismillah parh kar seedhe haath se khaya", "Sunnah", 2),
    ],
    sins: [
      s("sin-salah-delay", "Delayed Salah for household work", "Ghar ke kaam ki wajah se namaz der ki", 4),
      s("sin-ungrateful", "Spoke ungratefully to my spouse", "Shohar se nashukri ki baat ki", 4),
      s("sin-backbiting", "Gheebat on a call or in a gathering", "Gheebat ya chughli ki", 4),
      s("sin-jealousy", "Jealousy or comparing myself to others", "Hasad ya doosron se moqabla", 4),
      s("sin-tongue", "Harsh words or shouting at home", "Jhoot ya gandi zabaan", 4),
      s("sin-time", "Hours lost to dramas or reels", "Phone aur reels par ghante zaya kiye", 3),
      s("sin-eyes", "Watched something I shouldn't have", "Nazar ki hifazat nahin ki", 4),
      s("sin-qata-rehmi", "Cut off or ignored a relative", "Rishtedar se qata-talluqi", 4),
      s("sin-israf", "Wasted food, water or money", "Khana, pani ya paisa zaya kiya", 3),
      s("sin-promise", "Broke a promise or hurt someone's heart", "Wada ya amanat tori", 4),
    ],
  },

  teen: {
    id: "teen",
    label: "Teen (13–17)",
    labelUr: "Teen",
    blurb: "Fajr, studies as ibadah, phone habits and good company.",
    scoring: "points",
    missedFarazPenalty: 4,
    quality: JAMAAT_QUALITY,
    practices: [
      p("teen-fajr", "Prayed Fajr on time", "Fajr waqt par parhi", "Salah", 4),
      p("teen-teacher", "Respected my teachers", "Ustad ka ehtiram kiya", "Akhlaq", 3),
      p("teen-gaze", "Lowered my gaze", "Nazar neeche rakhi", "Akhlaq", 3),
      p("quran-meaning", "Read Quran with meaning", "Quran tarjume ke saath parha", "Quranic", 4),
      p("adhkar-morning", "Morning & evening adhkar", "Subah-o-shaam ke azkaar", "Wazifa", 3),
      p("sunnah-durood", "Recited Durood Shareef", "Durood Shareef parha", "Wazifa", 2),
      p("study", "Studied properly — with niyyah", "Niyyat ke saath theek se parhai ki", "Akhlaq", 4),
      p("akhlaq-parents", "Obeyed and helped Ammi & Abbu", "Walidain ki khidmat ya baat ki", "Akhlaq", 4),
      p("akhlaq-truth", "Told the truth even when it was hard", "Mushkil mein bhi sach bola", "Akhlaq", 4),
      p("health-activity", "Physical activity or sport", "Warzish ya khel", "Akhlaq", 2),
      p("sleep-early", "Slept early so Fajr is easy", "Jaldi soya taake Fajr asaan ho", "Sunnah", 3),
      p("sunnah-salam", "Said Salam first", "Pehle salam kiya", "Sunnah", 2),
      p("no-phone-hour", "Stayed off the phone for an hour", "Ek ghanta phone se door raha", "Akhlaq", 3),
    ],
    sins: [
      s("sin-parents-uff", "Said 'uff' or disrespected my parents", "Walidain ko uff kaha ya badtameezi ki", 4),
      s("sin-fajr", "Slept through Fajr out of laziness", "Susti mein Fajr qaza ki", 4),
      s("sin-eyes", "Watched inappropriate content", "Nazar ki hifazat nahin ki", 5),
      s("sin-time", "Endless reels or gaming", "Phone aur reels par ghante zaya kiye", 3),
      s("sin-lying", "Lied to parents or teachers", "Walidain ya ustad se jhoot bola", 4),
      s("sin-company", "Bad company or bad talk", "Buri sohbat ya buri baatein", 4),
      s("sin-anger", "Anger or abusive language", "Ghussa kiya ya kisi ka dil dukhaya", 3),
      s("sin-cheating", "Cheated in studies or exams", "Parhai ya imtihan mein naqal", 4),
      s("sin-backbiting", "Gheebat about friends", "Gheebat ya chughli ki", 3),
    ],
  },

  kid: {
    id: "kid",
    label: "Bachay (7–12)",
    labelUr: "Bachay",
    blurb: "Namaz habit, manners and Quran — stars, never penalties.",
    scoring: "stars",
    missedFarazPenalty: 0,
    quality: KID_QUALITY,
    practices: [
      p("kid-alhamdulillah", "Said Alhamdulillah after eating", "Khane ke baad Alhamdulillah kaha", "Sunnah", 2),
      p("kid-tidy", "Kept my clothes or room clean", "Kapray ya kamra saaf rakha", "Akhlaq", 3),
      p("kid-smile", "Smiled and spoke kindly", "Muskuraya aur pyar se bola", "Akhlaq", 2),
      p("kid-wudu", "Made wudu properly", "Acha wudu kiya", "Sunnah", 3),
      p("kid-kalima", "Practised the Kalima", "Kalima yaad kiya", "Quranic", 3),
      p("kid-quran", "Read a little Quran / Qaida", "Thora Quran / Qaida parha", "Quranic", 4),
      p("kid-bismillah", "Said Bismillah before eating", "Khane se pehle Bismillah kaha", "Sunnah", 2),
      p("kid-salam", "Said Salam", "Salam kiya", "Sunnah", 2),
      p("kid-parents", "Listened to Ammi & Abbu", "Ammi Abbu ki baat maani", "Akhlaq", 4),
      p("kid-truth", "Told the truth", "Sach bola", "Akhlaq", 4),
      p("kid-share", "Shared with someone", "Kisi ke saath cheez baanti", "Akhlaq", 3),
      p("kid-sorry", "Said sorry when I was wrong", "Ghalti par sorry kaha", "Akhlaq", 3),
      p("kid-miswak", "Brushed my teeth / used miswak", "Daant saaf kiye / miswak ki", "Sunnah", 2),
      p("kid-dua-sleep", "Read the dua before sleeping", "Sone ki dua parhi", "Wazifa", 3),
      p("kid-help", "Helped at home", "Ghar ke kaam mein madad ki", "Akhlaq", 3),
    ],
    sins: [
      s("kid-fight", "Fought with my brother or sister", "Bhai behen se larai ki", 2),
      s("kid-lie", "Told a lie", "Jhoot bola", 2),
      s("kid-rude", "Was rude to elders", "Baron se badtameezi ki", 2),
      s("kid-screen", "Too much screen time", "Bohat zyada screen dekhi", 2),
      s("kid-waste-food", "Wasted my food", "Khana zaya kiya", 2),
      s("kid-quran-skip", "Skipped Quran / Nazira class", "Quran / Nazira class chhor di", 2),
    ],
  },
};

export const PRESET_LIST = [PRESETS.men, PRESETS.women, PRESETS.teen, PRESETS.kid];

export function presetConfig(preset: Preset | undefined): PresetConfig {
  return PRESETS[preset ?? "men"] ?? PRESETS.men;
}
