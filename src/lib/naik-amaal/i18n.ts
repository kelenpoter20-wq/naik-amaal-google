import { useSyncExternalStore } from "react";
import { getLang, subscribe } from "./store";

export type Lang = "en" | "ur";

type Entry = { en: string; ur: string };

/**
 * Urdish = Roman Urdu. Everyday Pakistani speech written in English letters,
 * keeping the tech words people already say in English (app, backup, PIN).
 */
export const DICT: Record<string, Entry> = {
  // App chrome
  app_name: { en: "Naik Amaal", ur: "Naik Amaal" },
  tab_today: { en: "Today", ur: "Aaj" },
  tab_calendar: { en: "Calendar", ur: "Calendar" },
  tab_badges: { en: "Badges", ur: "Inaamat" },
  tab_extra: { en: "Extra Ibadat", ur: "Nafil Amaal" },
  tab_settings: { en: "Settings", ur: "Settings" },
  today_subtitle: { en: "Today's spiritual ledger", ur: "Aaj ka amaal-nama" },
  loading_day: { en: "Loading your day…", ur: "Aap ka din khul raha hai…" },

  // Day view
  back_to_today: { en: "Back to today", ur: "Aaj par wapas" },
  prev_day: { en: "Previous day", ur: "Pichla din" },
  next_day: { en: "Next day", ur: "Agla din" },
  today_word: { en: "Today", ur: "Aaj" },
  day_streak: { en: "day streak", ur: "din ka silsila" },
  salah_percent: { en: "Salah", ur: "Namaz" },
  week_target: { en: "This week's target", ur: "Is hafte ka hadaf" },
  future_day: {
    en: "This day hasn't arrived yet. You can only record deeds up to today.",
    ur: "Yeh din abhi aaya hi nahin. Aap sirf aaj tak ke amaal likh sakte hain.",
  },
  sealed_title: { en: "This day is sealed", ur: "Yeh din band (seal) ho chuka hai" },
  editing_sealed: { en: "Editing a sealed day", ur: "Band din mein tabdeeli" },
  edited_since: { en: " · edited since", ur: " · baad mein tabdeel kiya" },
  logged_word: { en: "Logged", ur: "Darj kiya" },
  done: { en: "Done", ur: "Ho gaya" },
  edit_this_day: { en: "Edit this day", ur: "Is din ko tabdeel karein" },
  faraz_salah: { en: "Faraz Salah", ur: "Faraz Namaz" },
  faraz_hint: {
    en: "Record how each prayer was performed. A missed Faraz is added to your Qaza automatically.",
    ur: "Har namaz kaise ada hui, woh likhein. Chhooti hui Faraz khud Qaza mein jama ho jati hai.",
  },
  exempted_note: {
    en: "This day is marked exempted — Salah tracking is paused.",
    ur: "Yeh din maazoor (exempt) hai — namaz ka hisaab rok diya gaya hai.",
  },
  jumuah_note: {
    en: "It's Jumu'ah — read Surah Al-Kahf and send abundant Durood today.",
    ur: "Aaj Jumu'ah hai — Surah Al-Kahf parhein aur kasrat se Durood bhejein.",
  },
  good_deeds: { en: "Good deeds", ur: "Naik amaal" },
  bad_deeds: { en: "Sins committed today", ur: "Aaj ke gunah" },
  manage: { en: "Manage", ur: "Tarteeb" },
  weight: { en: "Weight", ur: "Wazan" },
  enable: { en: "Enable", ur: "Chalu karein" },
  disable: { en: "Disable", ur: "Band karein" },
  add_own_practice: { en: "Add your own deed", ur: "Apna amal shamil karein" },
  add: { en: "Add", ur: "Shamil" },
  sins_hint: {
    en: "Private to your phone. Honest admission opens the door to tawbah.",
    ur: "Sirf aap ke phone par. Sach maan lena tawbah ka darwaza kholta hai.",
  },
  points_short: { en: "points", ur: "points" },
  add_trigger: { en: "Add trigger", ur: "Sabab likhein" },
  trigger: { en: "Trigger", ur: "Sabab" },
  istighfar_made: { en: "Istighfar made", ur: "Istighfar kar liya" },
  istighfar_btn: { en: "Astaghfirullah — I seek forgiveness", ur: "Astaghfirullah — main maafi maangta hoon" },
  trigger_hint: {
    en: "Naming the trigger is how the pattern gets broken.",
    ur: "Sabab pehchan lena hi is aadat ko torne ka pehla qadam hai.",
  },
  close: { en: "Close", ur: "Band karein" },
  reflection: { en: "Reflection", ur: "Muhasaba" },
  reflection_ph: {
    en: "What did you learn about your nafs today?",
    ur: "Aaj apne nafs ke baare mein kya seekha?",
  },
  mark_exempt: { en: "Mark day exempted", ur: "Din ko maazoor likhein" },
  remove_exempt: { en: "Remove exemption", ur: "Maazoori hatayein" },
  log_this_day: { en: "Log this day", ur: "Yeh din darj karein" },
  save_changes_day: { en: "Save changes to this day", ur: "Is din ki tabdeeliyan mehfooz karein" },
  seal_the_day: { en: "Seal the day", ur: "Din band karein" },
  save_and_seal: { en: "Save & seal", ur: "Mehfooz karke band karein" },
  keep_editing: { en: "Keep editing", ur: "Abhi likhta rahoon" },
  review_before_seal: {
    en: "Review the full record before sealing it.",
    ur: "Band karne se pehle poora hisaab dekh lein.",
  },
  amaal_score: { en: "Amaal score", ur: "Amaal score" },
  in_jamaat: { en: "In Jama'at", ur: "Jama'at ke saath" },
  practices_word: { en: "Good deeds", ur: "Naik amaal" },
  sins_admitted: { en: "Sins admitted", ur: "Gunah maane" },
  qaza_fulfilled: { en: "Qaza fulfilled", ur: "Qaza ada ki" },
  written: { en: "Written", ur: "Likha hua" },
  empty: { en: "Empty", ur: "Khaali" },
  seal_note: {
    en: "Sealing keeps this day read-only. You can reopen it later — the change is marked as an edit.",
    ur: "Band karne ke baad din sirf parhne ke liye reh jata hai. Baad mein khol sakte hain — tabdeeli darj ho jayegi.",
  },
  unlock_edit: { en: "Unlock for editing", ur: "Tabdeeli ke liye kholein" },
  edit_sealed_q: { en: "Edit a sealed day?", ur: "Band din ko tabdeel karein?" },
  edit_sealed_desc: {
    en: "Changes will be recorded as an edit so your record stays honest.",
    ur: "Tabdeeli darj ho jayegi taake aap ka record sacha rahe.",
  },
  all_faraz_done: { en: "All five Faraz complete", ur: "Paanchon Faraz mukammal" },
  continue: { en: "Continue", ur: "Aage barhein" },
  auto_qaza_added: {
    en: "Missed Faraz are added to your Qaza automatically.",
    ur: "Qaza hui namazein khud-ba-khud Qaza list mein chali jati hain.",
  },

  // Qaza
  qaza_tracker: { en: "Qaza tracker", ur: "Qaza namaz ka hisaab" },
  qaza_hint: {
    en: "Missed prayers still owed. Every change asks for confirmation and is written to a history log.",
    ur: "Woh namazein jo abhi baaqi hain. Har tabdeeli par tasdeeq maangi jati hai aur history mein likhi jati hai.",
  },
  still_owed: { en: "Still owed", ur: "Baaqi" },
  fulfilled: { en: "Fulfilled", ur: "Ada ki" },
  per_week: { en: "Per week", ur: "Har hafte" },
  add_missed: { en: "Add missed", ur: "Qaza shamil karein" },
  mark_fulfilled: { en: "Mark fulfilled", ur: "Ada shuda likhein" },
  review_change: { en: "Review change", ur: "Tabdeeli dekhein" },
  history: { en: "History", ur: "History" },
  hide_history: { en: "Hide history", ur: "History chupayein" },
  back: { en: "Back", ur: "Wapas" },
  cancel: { en: "Cancel", ur: "Raddi" },

  // Settings
  settings_title: { en: "Settings", ur: "Settings" },
  settings_sub: { en: "Your data stays on this device", ur: "Aap ka data isi phone mein rehta hai" },
  language: { en: "Language", ur: "Zabaan" },
  language_hint: {
    en: "Switch instantly between English and Roman Urdu.",
    ur: "English aur Roman Urdu ke darmiyan foran badlein.",
  },
  profiles: { en: "Profiles", ur: "Profiles" },
  profiles_hint: {
    en: "Everyone in the home can keep their own record on this one phone.",
    ur: "Ghar ke sab log isi ek phone par apna alag hisaab rakh sakte hain.",
  },
  active: { en: "Active", ur: "Chalu" },
  switch_to: { en: "Switch", ur: "Badlein" },
  add_profile: { en: "Add profile", ur: "Nayi profile" },
  profile_name: { en: "Name", ur: "Naam" },
  rename: { en: "Rename", ur: "Naam badlein" },
  delete: { en: "Delete", ur: "Mitayein" },
  preset: { en: "Amaal list", ur: "Amaal ki list" },
  protect_pin: { en: "Protect my data with a PIN", ur: "PIN se apna data mehfooz karein" },
  pin_hint: {
    en: "Optional. Without a PIN the app opens straight to Today — no lock at all.",
    ur: "Marzi ki baat hai. PIN ke baghair app seedha Aaj par khulta hai — koi lock nahin.",
  },
  set_pin: { en: "Set a PIN", ur: "PIN lagayein" },
  change_pin: { en: "Change PIN", ur: "PIN badlein" },
  remove_pin: { en: "Remove PIN", ur: "PIN hatayein" },
  ask_on_open: { en: "Ask for my PIN every time the app opens", ur: "Har baar app khulne par PIN maangein" },
  enter_pin: { en: "Enter PIN", ur: "PIN likhein" },
  wrong_pin: { en: "Wrong PIN. Try again.", ur: "PIN ghalat hai. Dobara koshish karein." },
  choose_profile: { en: "Who is this?", ur: "Yeh kaun hai?" },
  unlock: { en: "Unlock", ur: "Kholein" },
  catalogue: { en: "Edit the lists", ur: "Listein tarteeb dein" },
  catalogue_hint: {
    en: "Rename anything that feels wrong to see on screen, remove what doesn't apply, and add your own.",
    ur: "Jo alfaaz theek na lagen unhein badal dein, jo lagoo na hon hata dein, aur apne shamil karein.",
  },
  reset_list: { en: "Reset to default list", ur: "Asli list wapas layein" },
  backup: { en: "Backup", ur: "Backup" },
  export_backup: { en: "Export backup", ur: "Backup nikalein" },
  import_backup: { en: "Import backup", ur: "Backup wapas layein" },
  danger_zone: { en: "Danger zone", ur: "Khatre ka hissa" },
  reset_all: { en: "Reset all data", ur: "Sara data mitayein" },

  // Calendar / badges
  calendar_title: { en: "Prayer Calendar", ur: "Namaz Calendar" },
  calendar_sub: { en: "Your month at a glance", ur: "Poora mahina ek nazar mein" },
  badges_title: { en: "Progress & Badges", ur: "Taraqqi aur Inaamat" },
  badges_sub: { en: "How far you've come", ur: "Aap kitna aage aaye" },

  // Aliases used across the day view
  points: { en: "points", ur: "points" },
  sins_title: { en: "Sins committed today", ur: "Aaj ke gunah" },
  save_changes: { en: "Save changes", ur: "Tabdeeliyan mehfooz karein" },
  review_record: { en: "Review the full record for", ur: "Poora hisaab dekh lein —" },
  sealing_note: {
    en: "Sealing keeps this day read-only. You can reopen it later — the change is marked as an edit.",
    ur: "Band karne ke baad din sirf parhne ke liye reh jata hai. Baad mein khol sakte hain — tabdeeli darj ho jayegi.",
  },
  missed_faraz_recorded: {
    en: "missed Faraz recorded — automatic",
    ur: "Faraz qaza huye — khud-ba-khud",
  },
};


export function translate(lang: Lang, key: string): string {
  const entry = DICT[key];
  if (!entry) return key;
  return lang === "ur" ? entry.ur : entry.en;
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => "en" as Lang);
}

export function useT(): { t: (key: string) => string; lang: Lang } {
  const lang = useLang();
  return { t: (key: string) => translate(lang, key), lang };
}

/** Display name for a practice / sin, honouring the chosen language. */
export function localName(item: { name_ur?: string }, fallback: string, lang: Lang): string {
  return lang === "ur" && item.name_ur ? item.name_ur : fallback;
}
