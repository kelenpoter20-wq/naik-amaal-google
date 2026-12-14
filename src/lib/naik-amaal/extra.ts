import type { Lang, StoreShape } from "./store";
import type { Practice, SinDef } from "./domain";

export type LocalText = { en: string; ur: string };
export const text = (item: LocalText, lang: Lang) => item[lang];

export const ICONS = ["sparkles", "book", "heart", "hands", "sun", "moon", "home", "people", "speech", "eye", "anger", "phone", "smoke", "water", "shirt", "bed", "work", "clock", "shield", "leaf", "star"] as const;
export const iconFor = (item: Practice | SinDef): string => item.icon || ICON_BY_ID[item.id] || "sparkles";
export const ICON_BY_ID: Record<string, string> = {
  "sin-backbiting": "speech", "sin-eyes": "eye", "sin-anger": "anger", "sin-time": "phone", "sin-smoking": "smoke",
  "sin-haram-income": "work", "sin-riba": "work", "sin-jamaat": "people", "sin-lying": "speech", "sin-tongue": "speech",
  "sin-israf": "water", "sin-fajr": "moon", "sin-cheating": "book", "sin-company": "people", "sin-promise": "heart",
  "quran-daily": "book", "quran-meaning": "book", "quran-surah-mulk": "book", "sunnah-durood": "heart",
  "adhkar-morning": "sun", "hijab": "shield", "akhlaq-parents": "people", "akhlaq-sadqa": "hands",
  "home-service": "home", "study": "book", "sleep-early": "bed", "kid-wudu": "water",
};

export const TRIGGERS: Record<string, LocalText[]> = {
  "sin-backbiting": [
    { en: "Just venting", ur: "Dil halka karna" }, { en: "Fitting in", ur: "Doston mein ghulna" },
    { en: "Jealousy", ur: "Hasad" }, { en: "Bored in a gathering", ur: "Mehfil mein bore" },
  ],
  "sin-jamaat": [
    { en: "Overslept", ur: "Neend aa gayi" }, { en: "Work / shop", ur: "Kaam / dukan" },
    { en: "TV / sports", ur: "TV / khel" }, { en: "Laziness", ur: "Susti" },
  ],
  "sin-lying": [
    { en: "Fear of trouble", ur: "Daant ka darr" }, { en: "Exaggerating", ur: "Barha charha kar" },
    { en: "Business excuse", ur: "Karobar ka bahana" }, { en: "Joking", ur: "Mazaaq mein" },
  ],
  "sin-tongue": [
    { en: "Fear of trouble", ur: "Daant ka darr" }, { en: "Exaggerating", ur: "Barha charha kar" },
    { en: "Anger", ur: "Ghussa" }, { en: "Joking", ur: "Mazaaq mein" },
  ],
  "sin-eyes": [{ en: "Phone / screen", ur: "Phone / screen" }, { en: "Market", ur: "Bazaar" }, { en: "Idle time", ur: "Fursat" }],
  "sin-anger": [{ en: "Road / traffic", ur: "Sarak / traffic" }, { en: "Work pressure", ur: "Kaam ka dabao" }, { en: "Tiredness", ur: "Thakan" }],
  "sin-time": [{ en: "Boredom", ur: "Bore ho gaya" }, { en: "Notifications", ur: "Notifications" }, { en: "Friends", ur: "Dost" }],
  "kid-lie": [{ en: "Afraid of trouble", ur: "Daant ka darr" }, { en: "Wanted to play", ur: "Khelna tha" }],
  "kid-fight": [{ en: "Sharing was hard", ur: "Baantna mushkil tha" }, { en: "I felt upset", ur: "Dil udaas tha" }],
};

export const defaultTriggers = (item: SinDef): LocalText[] => item.triggers?.length ? item.triggers : TRIGGERS[item.id] ?? [
  { en: "Tiredness", ur: "Thakan" }, { en: "Boredom", ur: "Bore ho gaya" },
  { en: "Company", ur: "Sohbat" }, { en: "Habit", ur: "Aadat" },
];

export type AdaabDef = { id: string; group: "water" | "dress" | "sleep"; label: LocalText; source?: string; disabled?: boolean };
export const DEFAULT_ADAAB: AdaabDef[] = [
  { id: "water-sit", group: "water", label: { en: "Sat down to drink", ur: "Baith kar piya" }, source: "Sahih Muslim 2024" },
  { id: "water-right", group: "water", label: { en: "Used the right hand", ur: "Daayein haath se piya" }, source: "Sahih Muslim 2020" },
  { id: "water-three", group: "water", label: { en: "Drank in three breaths", ur: "Teen saanson mein piya" }, source: "Sahih Muslim 2028" },
  { id: "water-bismillah", group: "water", label: { en: "Bismillah before, Alhamdulillah after", ur: "Pehle Bismillah, baad mein Alhamdulillah" }, source: "Tirmidhi 1885" },
  { id: "dress-right", group: "dress", label: { en: "Started with the right side when putting on", ur: "Pehente waqt daayein se shuru kiya" }, source: "Tirmidhi 1766" },
  { id: "dress-left", group: "dress", label: { en: "Started with the left side when taking off", ur: "Utaarte waqt baayein se shuru kiya" }, source: "Sahih Muslim 2097" },
  { id: "dress-sit", group: "dress", label: { en: "Sat down to put on shalwar / pajama", ur: "Shalwar / pajama baith kar pehna" }, source: "Bahar-e-Shariat, Hissa 16" },
  { id: "sleep-wudu", group: "sleep", label: { en: "Made wudu before bed", ur: "Sone se pehle wudu kiya" }, source: "Sahih al-Bukhari 247" },
  { id: "sleep-dust", group: "sleep", label: { en: "Dusted the bed three times", ur: "Bistar teen baar jhaara" }, source: "Sahih al-Bukhari 6320" },
  { id: "sleep-right", group: "sleep", label: { en: "Lay on the right side", ur: "Daayein karwat par leta" }, source: "Sahih al-Bukhari 247" },
  { id: "sleep-dua", group: "sleep", label: { en: "Read the sleeping dua", ur: "Sone ki dua parhi" }, source: "Sahih al-Bukhari 6324" },
  { id: "sleep-quls", group: "sleep", label: { en: "Recited the 3 Quls and blew over the body", ur: "Teeno Qul parh kar jism par dam kiya" }, source: "Sahih al-Bukhari 5017" },
];

/** Short fazilat line shown on each Adaab group card. */
export const ADAAB_GROUP_FAZILAT: Record<AdaabDef["group"], { text: LocalText; source: string }> = {
  water: { text: { en: "The Prophet ﷺ drank in three breaths and said it is more satisfying and healthier.", ur: "Nabi ﷺ teen saanson mein peete aur farmaya: yeh zyada sairaab karne wala aur sehat ke liye behtar hai." }, source: "Sahih Muslim 2028" },
  dress: { text: { en: "The Prophet ﷺ loved starting with the right in everything. Adab from our elders: sit down to put on the shalwar/pajama, standing to wear it is disliked and elders warn it can bring illness.", ur: "Nabi ﷺ har kaam daayein se shuru karna pasand farmate. Buzurgon ka adab: shalwar/pajama baith kar pehnein, khare ho kar pehenna napasand hai aur buzurg is se beemari ka khatra batate hain." }, source: "Sahih al-Bukhari 168 · Bahar-e-Shariat" },
  sleep: { text: { en: "Sleep in wudu on your right side and read the dua; if you die that night, you die upon the fitrah.", ur: "Wudu kar ke daayein karwat par soein aur dua parhein; agar us raat wafat ho to fitrat par hogi." }, source: "Sahih al-Bukhari 247" },
};

export type AdaabLog = { date: string; id: string; done: boolean; count?: number };
export const barakahOn = (store: StoreShape, date: string) => {
  const completed = (store.adaab_logs ?? []).filter(x => x.date === date && x.done && x.id !== "durood").length;
  const durood = store.adaab_logs?.find(x => x.date === date && x.id === "durood")?.count ?? 0;
  return completed + Math.min(10, Math.floor(durood / 10));
};

export type Lesson = { id: string; title: LocalText; meaning: LocalText; next: LocalText; references: { label: string; url: string; quote: LocalText; grade?: string }[] };
export const LESSONS: Record<string, Lesson> = {
  gheebat: {
    id: "gheebat", title: { en: "Gheebat · Backbiting", ur: "Gheebat · Peeth peechhe baat" },
    meaning: { en: "Saying about someone what they would dislike, even if it is true.", ur: "Kisi ke baare mein woh kehna jo use bura lage, chahe baat sach ho." },
    next: { en: "Change the subject gently. If you hurt someone, make amends where safe.", ur: "Narmi se baat badal dein. Kisi ka dil dukhaya ho to munasib tareeqe se sulah karein." },
    references: [
      { label: "Qur'an 49:12", url: "https://quran.com/49/12", quote: { en: "Do not spy or backbite one another.", ur: "Ek doosre ki taak-jhaank aur gheebat na karo." } },
      { label: "Sahih Muslim 2589", url: "https://sunnah.com/muslim:2589", quote: { en: "Backbiting is mentioning your brother in a way he dislikes.", ur: "Gheebat apne bhai ka aise zikr karna hai jo use napasand ho." } },
    ],
  },
  jamaat: {
    id: "jamaat", title: { en: "Prayer in congregation", ur: "Jama'at ke saath namaz" },
    meaning: { en: "For those who attend congregation, build the habit of planning your day around Salah.", ur: "Jin ke liye jama'at hai, apna din namaz ke waqt ke gird rakhein." },
    next: { en: "Set your plan before the next prayer; a missed prayer still belongs in Qaza.", ur: "Agli namaz se pehle mansuba banayein; qaza namaz alag se ada karni hoti hai." },
    references: [{ label: "Sahih al-Bukhari 645", url: "https://sunnah.com/bukhari:645", quote: { en: "Prayer in congregation is twenty-seven times superior to prayer offered alone.", ur: "Jama'at ki namaz akele namaz se sattaiis darje afzal hai." } }],
  },
  truth: {
    id: "truth", title: { en: "Speaking the truth", ur: "Sach bolna" },
    meaning: { en: "Honesty builds trust, even when telling the truth feels difficult.", ur: "Sachai se aitbaar banta hai, jab sach kehna mushkil bhi lage." },
    next: { en: "Pause before speaking; correct an exaggeration when you notice it.", ur: "Bolne se pehle thehrein; barha charha kar kaha ho to durust karein." },
    references: [
      { label: "Sahih Muslim 2607", url: "https://sunnah.com/muslim:2607a", quote: { en: "Truthfulness leads to righteousness.", ur: "Sachai neki ki taraf le jati hai." } },
      { label: "Sunan Abi Dawud 4990 · Hasan", url: "https://sunnah.com/abudawud:4990", grade: "Hasan", quote: { en: "A warning against lying to make people laugh.", ur: "Logon ko hansane ke liye jhoot bolne se tanbeeh." } },
    ],
  },
};
export const lessonFor = (item: Practice | SinDef) => item.lessonId || ({ "sin-backbiting": "gheebat", "sin-jamaat": "jamaat", "sin-tongue": "truth", "sin-lying": "truth", "kid-lie": "truth", "akhlaq-truth": "truth", "kid-truth": "truth" } as Record<string, string>)[item.id];

export type QuizQuestion = { id: string; prompt: LocalText; options: LocalText[]; answer: number; detail: LocalText; source: string; minAge: "kid" | "teen" };
export const QUESTIONS: QuizQuestion[] = [
  { id: "cave", prompt: { en: "Which cave did the Prophet ﷺ receive the first revelation in?", ur: "Pehli wahi kis ghaar mein aayi?" }, options: [{ en: "Hira", ur: "Hira" }, { en: "Thawr", ur: "Thawr" }, { en: "Uhud", ur: "Uhud" }], answer: 0, detail: { en: "The first revelation came in the Cave of Hira.", ur: "Pehli wahi Ghaar-e-Hira mein aayi." }, source: "Sahih al-Bukhari 3", minAge: "kid" },
  { id: "mother", prompt: { en: "What was the Prophet's ﷺ mother's name?", ur: "Nabi ﷺ ki walida ka naam kya tha?" }, options: [{ en: "Aminah", ur: "Aminah" }, { en: "Khadijah", ur: "Khadijah" }, { en: "Fatimah", ur: "Fatimah" }], answer: 0, detail: { en: "His mother was Aminah bint Wahb.", ur: "Un ki walida Aminah bint Wahb thin." }, source: "Ibn Hisham, Sirah 1:156", minAge: "kid" },
  { id: "hijrah", prompt: { en: "To which city was the Hijrah?", ur: "Hijrat kis shehr ko hui?" }, options: [{ en: "Madinah", ur: "Madinah" }, { en: "Ta'if", ur: "Ta'if" }, { en: "Jerusalem", ur: "Quds" }], answer: 0, detail: { en: "The Prophet ﷺ migrated from Makkah to Madinah.", ur: "Nabi ﷺ Makkah se Madinah hijrat kar gaye." }, source: "Qur'an 9:40", minAge: "kid" },
  { id: "ikhlas", prompt: { en: "Which surah begins 'Qul huwa Allahu ahad'?", ur: "'Qul huwa Allahu ahad' kis surah mein hai?" }, options: [{ en: "Al-Ikhlas", ur: "Al-Ikhlas" }, { en: "Al-Falaq", ur: "Al-Falaq" }, { en: "An-Nas", ur: "An-Nas" }], answer: 0, detail: { en: "Surah Al-Ikhlas speaks of Allah's oneness.", ur: "Surah Al-Ikhlas Allah ki wahdaniyat batati hai." }, source: "Qur'an 112:1", minAge: "kid" },
  { id: "arrahman", prompt: { en: "What does Ar-Rahman mean?", ur: "Ar-Rahman ka kya matlab hai?" }, options: [{ en: "The Most Merciful", ur: "Bohat Meherban" }, { en: "The Creator", ur: "Paida karne wala" }, { en: "The All-Knowing", ur: "Sab janne wala" }], answer: 0, detail: { en: "Ar-Rahman is one of Allah's beautiful names.", ur: "Ar-Rahman Allah ke khoobsurat naamon mein se hai." }, source: "Qur'an 1:1", minAge: "kid" },
  { id: "qibla", prompt: { en: "Towards what do Muslims face in Salah?", ur: "Namaz mein kis taraf rukh karte hain?" }, options: [{ en: "Ka'bah", ur: "Ka'bah" }, { en: "Mount Uhud", ur: "Jabal-e-Uhud" }, { en: "Cave Hira", ur: "Ghaar-e-Hira" }], answer: 0, detail: { en: "The qiblah is towards the Sacred Mosque in Makkah.", ur: "Qiblah Makkah ki Masjid al-Haram ki taraf hai." }, source: "Qur'an 2:144", minAge: "kid" },
  { id: "yunus", prompt: { en: "Which prophet was in the belly of a great fish?", ur: "Kaun se nabi machhli ke pait mein rahe?" }, options: [{ en: "Yunus", ur: "Yunus" }, { en: "Yusuf", ur: "Yusuf" }, { en: "Musa", ur: "Musa" }], answer: 0, detail: { en: "The Quran recounts the story of Prophet Yunus.", ur: "Quran mein Nabi Yunus ka waqia aata hai." }, source: "Qur'an 21:87", minAge: "kid" },
  { id: "night", prompt: { en: "Which surah mentions the Night of Decree?", ur: "Laylatul Qadr ka zikr kis surah mein hai?" }, options: [{ en: "Al-Qadr", ur: "Al-Qadr" }, { en: "Al-Asr", ur: "Al-Asr" }, { en: "Al-Kawthar", ur: "Al-Kawthar" }], answer: 0, detail: { en: "Surah Al-Qadr names that night.", ur: "Surah Al-Qadr mein is raat ka zikr hai." }, source: "Qur'an 97:1", minAge: "kid" },
  { id: "musa", prompt: { en: "To whom did Allah speak at the burning bush?", ur: "Jalti jhari ke paas kis nabi se baat hui?" }, options: [{ en: "Musa", ur: "Musa" }, { en: "Isa", ur: "Isa" }, { en: "Ibrahim", ur: "Ibrahim" }], answer: 0, detail: { en: "Prophet Musa was called near the sacred valley.", ur: "Nabi Musa ko muqaddas waadi ke qareeb pukara gaya." }, source: "Qur'an 20:11–14", minAge: "kid" },
  { id: "companions", prompt: { en: "Who accompanied the Prophet ﷺ during the Hijrah?", ur: "Hijrat mein Nabi ﷺ ke saath kaun thay?" }, options: [{ en: "Abu Bakr", ur: "Abu Bakr" }, { en: "Umar", ur: "Umar" }, { en: "Bilal", ur: "Bilal" }], answer: 0, detail: { en: "Abu Bakr was with him in the cave.", ur: "Abu Bakr ghaar mein un ke saath thay." }, source: "Qur'an 9:40", minAge: "kid" },
];
export function dailyQuestions(date: string): QuizQuestion[] {
  const offset = [...date].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 0) >>> 0;
  return Array.from({ length: 5 }, (_, i) => {
    const question = QUESTIONS[(offset + i * 3) % QUESTIONS.length];
    return question ?? QUESTIONS[0] as QuizQuestion;
  });
}
export type QuizAttempt = { date: string; answers: number[]; correct: number; completedAt: string };
export const THEMES = ["forest", "dawn", "midnight"] as const;
export type Theme = typeof THEMES[number];
export type Fazilat = { text: LocalText; source: string; grade: string };
export const DUROOD_FAZILAT: Fazilat[] = [
  { text: { en: "Whoever sends one Durood on me, Allah sends ten blessings on him, removes ten sins from him and raises him ten ranks.", ur: "Jo mujh par ek Durood parhe, Allah us par das rehmatein bhejta hai, us ke das gunah mitata hai aur das darajaat buland karta hai." }, source: "Sunan an-Nasa'i 1297", grade: "Sahih" },
  { text: { en: "Whoever sends one Durood on me, Allah sends ten blessings on him.", ur: "Jo mujh par ek baar Durood bheje, Allah us par das rehmatein nazil farmata hai." }, source: "Sahih Muslim 408", grade: "Sahih" },
  { text: { en: "The closest of people to me on the Day of Judgement are those who sent the most Durood on me.", ur: "Qayamat ke din mere sab se qareeb woh hoga jo mujh par sab se zyada Durood bhejta tha." }, source: "Jami' at-Tirmidhi 484", grade: "Hasan" },
  { text: { en: "\"Shall I make all my dua Durood for you?\" He (ﷺ) said: \"Then your worries will be taken care of and your sins forgiven.\"", ur: "\"Kya main apni saari dua aap par Durood bana doon?\" Aap (ﷺ) ne farmaya: \"Tab tumhari fikrein door hongi aur gunah maaf honge.\"" }, source: "Jami' at-Tirmidhi 2457", grade: "Hasan" },
];
export const DUROOD_MILESTONES = [10, 100, 313, 1000];
