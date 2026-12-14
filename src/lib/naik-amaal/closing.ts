/** Close-the-day helpers: hold length and the short, data-aware reflection line.
 *  Lines are app encouragement, never quotations. */
export const HOLD_MS = 600;
export const holdDone = (heldMs: number) => heldMs >= HOLD_MS;

export type DaySummary = {
  exempt?: boolean; prayersDone: number; missed: number; jamaat: number; fajrJamaat?: boolean;
  sins: string[]; repented?: boolean; deedsDone: number; deedsTotal: number;
  mulk?: boolean; parents?: boolean; ikhlasAllah?: boolean; quran?: boolean;
};
type L = { en: string; ur: string };
const P = (en: string, ur: string): L => ({ en, ur });

const SIN_TIPS: [RegExp, L[]][] = [
  [/backbit|gheebat|tale/i, [P("Next time a name comes up, say something good — or stay quiet.", "Agli baar kisi ka zikr ho to achhi baat karein — ya khamosh rahein."), P("Make dua for the person you spoke about; it softens the tongue.", "Jis ki baat ki, us ke liye dua karein — zabaan narm hoti hai.")]],
  [/gaze|non-mahram|look|eyes|inappropriate/i, [P("Lower the gaze at the first glance; the second is the trap.", "Pehli nazar par hi nigaah jhuka lein — doosri nazar jaal hai."), P("Keep the phone out of the bedroom tonight.", "Aaj raat phone kamre se bahar rakhein.")]],
  [/anger|temper|hurt|promise/i, [P("When anger rises: sit down, stay silent, make wudu.", "Ghussa aaye to baith jayein, chup rahein, wudu kar lein."), P("Say sorry to the one you hurt — it lightens both hearts.", "Jis ka dil dukha, us se maafi maang lein — dono ka dil halka hoga.")]],
  [/lie|lied|foul|truth/i, [P("Pause one breath before answering — truth fits in that breath.", "Jawab se pehle ek saans rukein — sach usi mein aata hai."), P("Fix one untrue thing you said today, if you can.", "Aaj ki koi ghalat baat ho sake to durust kar dein.")]],
  [/time|phone|reels|entertain|screen/i, [P("Set a 20-minute limit and put the phone face-down after.", "20 minute ki had rakhein, phir phone ulta rakh dein."), P("Swap one scroll session for one page of Quran.", "Ek scroll session ki jagah Quran ka ek safha.")]],
  [/jama|salah|delay|prayer/i, [P("Leave for the masjid at the Azan, not at the Iqamah.", "Iqamat par nahi, Azan par hi nikal jayein."), P("Set tomorrow's alarm ten minutes earlier.", "Kal ka alarm das minute pehle lagayein.")]],
  [/smok|paan|naswar/i, [P("Skip just the next one — one at a time is how it ends.", "Bas agla wala chhor dein — aise hi aadat khatam hoti hai.")]],
  [/food|water|israf|waste/i, [P("Take half portions first; go back if still hungry.", "Pehle aadha lein; bhook ho to dobara le lein.")]],
  [/parent|uff|disrespect/i, [P("Kiss their hand tomorrow and ask what they need.", "Kal un ka haath choom kar poochein kya chahiye.")]],
];
const GENERIC_TIP = [P("Name what pulled you in — knowing the trigger is half the cure.", "Jis cheez ne kheencha, us ka naam lein — sabab jaan lena aadha ilaaj hai."), P("One small change tomorrow beats a big promise tonight.", "Aaj raat ka bara waada nahi, kal ki ek chhoti tabdeeli.")];

const LINES = {
  exempt: [P("A day of rest is still counted with Allah — keep your dhikr alive.", "Uzr ka din bhi Allah ke haan shumaar hai — zikr jaari rakhein."), P("Durood and istighfar need no wudu — fill the day with them.", "Durood aur istighfar ke liye wudu shart nahi — din in se bhar dein."), P("Rest well; return to Salah gently when the excuse ends.", "Aaraam karein; uzr khatam ho to narmi se namaz par lautein.")],
  perfectFajr: [P("All five, and Fajr with Jama'at — guard that light tomorrow too.", "Paanchon namazein aur Fajr ba-Jama'at — kal bhi yeh noor sambhaalein."), P("A full day of Salah that started at Fajr. Alhamdulillah.", "Fajr se shuru hone wala mukammal din. Alhamdulillah.")],
  allFive: [P("All five prayers today. Alhamdulillah — keep the chain unbroken.", "Aaj paanchon namazein. Alhamdulillah — silsila na tootay."), P("Five for five. Try one more in Jama'at tomorrow.", "Paanch mein se paanch. Kal ek aur Jama'at ke saath."), P("Your Salah held the day together. Thank Allah for it.", "Namaz ne din ko sambhale rakha. Allah ka shukr karein.")],
  jamaat: [P("Every step to the masjid was written today. Keep walking.", "Masjid ki taraf har qadam likha gaya. Chalte rahein.")],
  cleanDeeds: [P("A clean day with good deeds — that is rare. Thank Allah.", "Gunah se paak aur naikiyon wala din — yeh naimat hai. Shukr karein."), P("No slips logged and deeds done. Ask Allah to accept them.", "Koi lughzish nahi aur naikiyan bhi. Qubooliyat ki dua karein.")],
  repented: [P("You slipped and turned back the same day — that is the way.", "Lughzish hui aur usi din tauba — yahi raasta hai."), P("Tauba done. Now close the door that let it in.", "Tauba ho gayi. Ab woh darwaza band karein jahan se aaya.")],
  missed: [P("A prayer was missed — make its Qaza soon, before sleep if you can.", "Ek namaz reh gayi — jald Qaza karein, ho sake to sone se pehle."), P("Missing hurts; that feeling is Imaan. Pray the Qaza and plan tomorrow.", "Reh jane ka dukh Imaan hai. Qaza parhein aur kal ki tayyari karein.")],
  missedQuran: [P("Salah slipped, but you held on to good deeds — build on that.", "Namaz reh gayi magar naiki thaame rakhi — isi par aage barhein.")],
  mulk: [P("Surah Al-Mulk read tonight — a guard for the grave.", "Aaj Surah Al-Mulk parhi — qabr ki hifazat.")],
  parents: [P("You served your parents today. Their dua is your shade.", "Aaj walidain ki khidmat ki. Un ki dua aap ka saaya hai.")],
  ikhlas: [P("Your deeds were mostly for Allah — guard that sincerity.", "Aamal zyada tar Allah ke liye thay — yeh ikhlas sambhaalein.")],
  someDeeds: [P("Some good done today. Pick one more to add tomorrow.", "Aaj kuch naiki hui. Kal ek aur jor dein."), P("Small deeds done daily outweigh big ones done once.", "Roz ki chhoti naiki kabhi-kabhi ki bari se behtar.")],
  quiet: [P("A quiet day. Tomorrow, begin with Fajr and one page of Quran.", "Khamosh din. Kal Fajr aur Quran ke ek safhe se shuru karein."), P("Every new day is a new door. Knock tomorrow at Fajr.", "Har din naya darwaza hai. Kal Fajr par dastak dein."), P("Allah loves the one who returns. Start small tomorrow.", "Allah lautne wale ko pasand karta hai. Kal chhota sa aaghaz.")],
} satisfies Record<string, L[]>;

const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const pick = (arr: L[], seed: string) => arr[hash(seed) % arr.length]!;

export function tipForSin(sin: string): L[] {
  return SIN_TIPS.find(([re]) => re.test(sin))?.[1] ?? GENERIC_TIP;
}

/** Up to two lines: praise first, then one short tip for a logged sin. Stable per date. */
export function reflectionLines(d: DaySummary, date: string): L[] {
  if (d.exempt) return [pick(LINES.exempt, date)];
  let praise: L[];
  if (d.prayersDone >= 5 && d.missed === 0 && d.fajrJamaat) praise = LINES.perfectFajr;
  else if (d.prayersDone >= 5 && d.missed === 0) praise = d.sins.length === 0 && d.deedsDone > 0 ? LINES.cleanDeeds : LINES.allFive;
  else if (d.missed > 0) praise = d.deedsDone > 0 || d.quran ? LINES.missedQuran : LINES.missed;
  else if (d.mulk) praise = LINES.mulk;
  else if (d.parents) praise = LINES.parents;
  else if (d.ikhlasAllah) praise = LINES.ikhlas;
  else if (d.jamaat > 0) praise = LINES.jamaat;
  else if (d.deedsDone > 0) praise = LINES.someDeeds;
  else praise = LINES.quiet;
  const out = [pick(praise, date)];
  if (d.sins.length) {
    const sin = d.sins[hash(date) % d.sins.length]!;
    out.push(d.repented ? pick(LINES.repented, date + sin) : pick(tipForSin(sin), date + sin));
  }
  return out;
}

export const PHRASE_COUNT = Object.values(LINES).reduce((n, a) => n + a.length, 0) + SIN_TIPS.reduce((n, [, a]) => n + a.length, 0) + GENERIC_TIP.length;
