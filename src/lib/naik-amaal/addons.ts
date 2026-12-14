import type { LocalText } from "./extra";

/** Every optional or reflective module in one registry. `defaultOn` = shown without asking. */
export type AddonId =
  | "ikhlas" | "parents" | "learning" | "mulk" | "helping" | "rumours" | "closing"
  | "tahajjud" | "sadaqah" | "sick" | "janazah" | "ishraq" | "itikaf"
  | "nafil_roza" | "awwabin" | "salat_tasbih" | "salat_hajat" | "durood_zikr" | "qurbani" | "hajj_umrah";

/** Add-ons that show a simple "done today" tile (stored in MuhasabaEntry.extras). */
export const SIMPLE_ADDONS: AddonId[] = ["nafil_roza", "awwabin", "salat_tasbih", "salat_hajat", "durood_zikr", "qurbani", "hajj_umrah"];

export type Source = { book: string; ref?: string; verified: boolean };
export type Guide = {
  title: LocalText;
  meaning: LocalText;
  significance?: LocalText;
  hadith?: { text: LocalText; source: Source }[];
  method?: LocalText[];
  rulings?: LocalText[];
  mistakes?: LocalText[];
  doList?: LocalText[];
  avoid?: LocalText[];
  pakistan?: LocalText[];
  sources: Source[];
};

export const ADDONS: { id: AddonId; defaultOn: boolean; title: LocalText; hint: LocalText }[] = [
  { id: "ikhlas", defaultOn: true, title: { en: "Intention check (Ikhlas)", ur: "Niyyat ka jaiza (Ikhlas)" }, hint: { en: "Were today's deeds for Allah?", ur: "Kya aaj ke aamal Allah ke liye thay?" } },
  { id: "parents", defaultOn: true, title: { en: "Treatment of parents", ur: "Walidain se sulook" }, hint: { en: "Six quick questions", ur: "Chhe chhotay sawal" } },
  { id: "learning", defaultOn: true, title: { en: "Learned about Deen", ur: "Deen seekha" }, hint: { en: "Even one masala counts", ur: "Ek masala bhi kaafi hai" } },
  { id: "mulk", defaultOn: true, title: { en: "Surah Al-Mulk", ur: "Surah Al-Mulk" }, hint: { en: "Opens straight in the reader", ur: "Seedha reader mein khulti hai" } },
  { id: "helping", defaultOn: true, title: { en: "Helping others do good", ur: "Doosron ko naiki mein madad" }, hint: { en: "Teaching, encouraging, making it easy", ur: "Sikhana, targheeb, aasani paida karna" } },
  { id: "rumours", defaultOn: true, title: { en: "Not spreading rumours", ur: "Afwah na phelana" }, hint: { en: "Verify before you forward", ur: "Forward se pehle tehqeeq" } },
  { id: "closing", defaultOn: true, title: { en: "End-of-day Tawbah & Isal-e-Sawab", ur: "Din ke aakhir mein Tauba aur Isal-e-Sawab" }, hint: { en: "Istighfar, Kalimah, dua for the Ummah", ur: "Istighfar, Kalima, Ummat ke liye dua" } },
  { id: "tahajjud", defaultOn: false, title: { en: "Tahajjud planner", ur: "Tahajjud planner" }, hint: { en: "Alarm built around your real sleep", ur: "Aap ki asal neend ke hisaab se alarm" } },
  { id: "sadaqah", defaultOn: false, title: { en: "Sadaqah & generosity", ur: "Sadaqah aur sakhawat" }, hint: { en: "A free or cheap idea daily", ur: "Roz ek muft ya sasta tareeqa" } },
  { id: "sick", defaultOn: false, title: { en: "Visiting the sick", ur: "Bemar ki iyadat" }, hint: { en: "For a family member who is unwell", ur: "Ghar mein koi bemar ho to" } },
  { id: "janazah", defaultOn: false, title: { en: "Janazah & Isal-e-Sawab", ur: "Janazah aur Isal-e-Sawab" }, hint: { en: "Funerals, condolence, remembering the deceased", ur: "Janazah, taziyat, marhoomeen ki yaad" } },
  { id: "ishraq", defaultOn: false, title: { en: "Ishraq & Chasht", ur: "Ishraq aur Chasht" }, hint: { en: "Live time windows from your sunrise", ur: "Aap ke tulu-e-aftab se waqt" } },
  { id: "itikaf", defaultOn: false, title: { en: "I'tikaf guide", ur: "Aitikaf guide" }, hint: { en: "Full Hanafi guide", ur: "Mukammal Hanafi rehnumai" } },
  { id: "nafil_roza", defaultOn: false, title: { en: "Nafil fasting", ur: "Nafil roza" }, hint: { en: "Mondays, Thursdays, Ayyam-e-Beez…", ur: "Peer, Jumeraat, Ayyam-e-Beez…" } },
  { id: "awwabin", defaultOn: false, title: { en: "Awwabin (after Maghrib)", ur: "Awwabin (Maghrib ke baad)" }, hint: { en: "6 rak'at nafl", ur: "6 rakat nafl" } },
  { id: "salat_tasbih", defaultOn: false, title: { en: "Salat-ut-Tasbeeh", ur: "Salat-ut-Tasbeeh" }, hint: { en: "Weekly, monthly or once in life", ur: "Hafta, mahina ya umr mein ek baar" } },
  { id: "salat_hajat", defaultOn: false, title: { en: "Salat-ul-Hajat / Istikhara / Tawbah", ur: "Salat-ul-Hajat / Istikhara / Tauba" }, hint: { en: "When you need it", ur: "Jab zaroorat ho" } },
  { id: "durood_zikr", defaultOn: false, title: { en: "Durood & post-Salah zikr", ur: "Durood aur namaz ke baad zikr" }, hint: { en: "Tasbeeh-e-Fatima, Ayat-ul-Kursi", ur: "Tasbeeh-e-Fatima, Ayat-ul-Kursi" } },
  { id: "qurbani", defaultOn: false, title: { en: "Qurbani & Aqiqah", ur: "Qurbani aur Aqeeqa" }, hint: { en: "Around Eid-ul-Adha", ur: "Eid-ul-Azha ke dinon mein" } },
  { id: "hajj_umrah", defaultOn: false, title: { en: "Hajj & Umrah", ur: "Hajj aur Umrah" }, hint: { en: "For those planning to go", ur: "Jaane ka irada ho to" } },
];

export function addonOn(map: Partial<Record<AddonId, boolean>> | undefined, id: AddonId): boolean {
  const v = map?.[id];
  return v === undefined ? ADDONS.find((a) => a.id === id)!.defaultOn : v;
}

/* ---------- Quick-choice data ---------- */

export const IKHLAS_CHOICES: { id: string; label: LocalText; tone: "good" | "mid" | "warn" }[] = [
  { id: "allah", tone: "good", label: { en: "Mostly for Allah", ur: "Zyada tar Allah ke liye" } },
  { id: "corrected", tone: "good", label: { en: "Noticed show-off, corrected my niyyah", ur: "Dikhawa mehsoos hua, niyyat durust ki" } },
  { id: "mixed", tone: "mid", label: { en: "Mixed — reward and people's praise", ur: "Mili-juli — sawab bhi, logon ki tareef bhi" } },
  { id: "people", tone: "warn", label: { en: "Mainly for people / worldly gain", ur: "Zyada logon ya duniya ke liye" } },
];

export const PARENT_CHECKS: { id: string; label: LocalText }[] = [
  { id: "obeyed", label: { en: "Obeyed them where obedience is due", ur: "Jaiz baat mein un ki baat maani" } },
  { id: "respect", label: { en: "Spoke softly and respectfully", ur: "Narmi aur adab se baat ki" } },
  { id: "helped", label: { en: "Helped them with something", ur: "Kisi kaam mein madad ki" } },
  { id: "patient", label: { en: "Stayed patient, no irritation", ur: "Sabr kiya, jhunjhlahat nahin" } },
  { id: "no_argue", label: { en: "Didn't argue or say “uff”", ur: "Behas nahin ki, “uff” nahin kaha" } },
  { id: "eased", label: { en: "Made their day easier / made dua for them", ur: "Un ka din aasan kiya / un ke liye dua ki" } },
];

export const HELP_CHIPS: { id: string; kind: "teach" | "encourage" | "practical"; label: LocalText }[] = [
  { id: "teach-salah", kind: "teach", label: { en: "Taught salah correctly", ur: "Namaz durust sikhayi" } },
  { id: "teach-quran", kind: "teach", label: { en: "Helped someone learn Quran", ur: "Quran parhne mein madad" } },
  { id: "teach-masala", kind: "teach", label: { en: "Explained a religious duty", ur: "Koi farz/masala samjhaya" } },
  { id: "enc-salah", kind: "encourage", label: { en: "Encouraged someone to pray", ur: "Namaz ki targheeb di" } },
  { id: "enc-sin", kind: "encourage", label: { en: "Gently helped someone leave a sin", ur: "Narmi se gunah chhorne ka kaha" } },
  { id: "enc-fast", kind: "encourage", label: { en: "Encouraged someone to fast", ur: "Roze ki targheeb di" } },
  { id: "pr-sehri-wake", kind: "practical", label: { en: "Woke family for Sehri / Fajr", ur: "Ghar walon ko Sehri/Fajr ke liye uthaya" } },
  { id: "pr-sehri-food", kind: "practical", label: { en: "Prepared good Sehri / Iftar", ur: "Achhi Sehri/Iftar tayyar ki" } },
  { id: "pr-ease", kind: "practical", label: { en: "Made a good deed easier for someone", ur: "Kisi ke liye naiki aasan ki" } },
];

export const RUMOUR_CHECKS: { id: string; label: LocalText }[] = [
  { id: "verified", label: { en: "Verified before forwarding", ur: "Forward se pehle tehqeeq ki" } },
  { id: "not_forwarded", label: { en: "Didn't forward something harmful or doubtful", ur: "Nuqsan-deh ya mashkook cheez forward nahin ki" } },
  { id: "private", label: { en: "Corrected a mistake privately, kindly", ur: "Ghalti akele mein narmi se batayi" } },
  { id: "silent", label: { en: "Stayed silent where I didn't know", ur: "Jahan ilm nahin tha, khamosh raha" } },
];

export const SADAQAH_IDEAS: LocalText[] = [
  { en: "Offer water to whoever is near you.", ur: "Paas baithe kisi ko paani pilayein." },
  { en: "Share what you're already eating with family or a colleague.", ur: "Jo khud kha rahe hain us mein se ghar walon ya saathi ko dein." },
  { en: "Give your seat to an elder or a woman on the bus/wagon.", ur: "Bus/wagon mein buzurg ya khatoon ko seat dein." },
  { en: "Make space for someone in the masjid saff or a gathering.", ur: "Masjid ki saff ya mehfil mein kisi ke liye jagah banayein." },
  { en: "Help an elderly neighbour with groceries or a bill.", ur: "Buzurg parosi ka sauda ya bill la dein." },
  { en: "Smile and greet first — this too is sadaqah.", ur: "Muskura kar pehle salam karein — yeh bhi sadaqah hai." },
  { en: "Remove a brick, peel or stone from the road.", ur: "Raaste se eent, chhilka ya pathar hata dein." },
  { en: "Give a little to someone you know is genuinely in need.", ur: "Kisi haqeeqi zaroorat-mand ko thora sa dein." },
  { en: "Help a struggling classmate or colleague with their task.", ur: "Pareshan class-fellow ya saathi ka kaam karwa dein." },
  { en: "Offer an extra egg, fruit or roti to the house helper.", ur: "Ghar ke mulazim ko ek anda, phal ya roti zyada dein." },
];

/* ---------- Guides (one per module and deed) ---------- */

const BS = (part: string): Source => ({ book: "Bahar-e-Shariat", ref: part, verified: true });
const book = (b: string, ref?: string, verified = true): Source => ({ book: b, ...(ref ? { ref } : {}), verified });

export const GUIDES: Partial<Record<AddonId, Guide>> = {
  ikhlas: {
    title: { en: "Ikhlas — sincere intention", ur: "Ikhlas — khalis niyyat" },
    meaning: { en: "Doing a deed to please Allah and for His reward. Wanting a worldly benefit that the deed naturally brings (e.g. health from fasting) does not cancel it; doing it to be praised (riya) destroys its reward.", ur: "Amal sirf Allah ki raza aur sawab ke liye karna. Kisi amal ka duniyawi faida saath ho (jaise roze se sehat) to amal batil nahin; logon ki tareef ke liye karna (riyakari) sawab zaya kar deta hai." },
    hadith: [
      { text: { en: "“Actions are only by intentions, and each person gets what he intended.”", ur: "“Aamal ka daromadar niyyaton par hai, aur har shakhs ke liye wahi hai jis ki us ne niyyat ki.”" }, source: book("Sahih al-Bukhari", "1") },
      { text: { en: "The first judged on the Day of Judgement include a martyr, a scholar and a generous man who did it to be called brave, learned and generous.", ur: "Qayamat mein sab se pehle jin ka faisla hoga un mein woh shaheed, aalim aur sakhi hain jinhon ne logon mein naam ke liye kiya." }, source: book("Sahih Muslim", "1905") },
    ],
    method: [
      { en: "Before a deed, pause one second: “For You, Ya Allah.”", ur: "Amal se pehle ek second rukein: “Ya Allah, Tere liye.”" },
      { en: "If show-off creeps in midway, correct the intention and continue — don't abandon the deed.", ur: "Darmiyan mein dikhawa aaye to niyyat durust kar ke jari rakhein — amal na chhorein." },
      { en: "Make several good intentions for one act (e.g. going to the masjid: Jama'at, meeting Muslims, i'tikaf niyyah).", ur: "Ek amal mein kai achhi niyyatein karein (jaise masjid jana: jama'at, Muslimon se mulaqat, aitikaf ki niyyat)." },
    ],
    mistakes: [
      { en: "Leaving a good deed out of fear of riya — Shaitan's trick. Do it and correct the niyyah.", ur: "Riya ke dar se naiki chhor dena — shaitani chaal hai. Amal karein, niyyat durust karein." },
      { en: "Thinking any worldly benefit makes a deed worthless.", ur: "Yeh samajhna ke har duniyawi faida amal ko zaya kar deta hai." },
    ],
    sources: [book("Faizan-e-Sunnat"), book("Dawat-e-Islami booklet on Riyakari", undefined, false)],
  },
  parents: {
    title: { en: "Serving parents", ur: "Walidain ki khidmat" },
    meaning: { en: "Allah joined thanks to parents with thanks to Himself. Obedience in everything permissible is wajib; obeying them in a sin is not allowed — but even then speak gently.", ur: "Allah ne apne shukr ke saath walidain ka shukr jora. Har jaiz kaam mein itaat wajib hai; gunah mein itaat jaiz nahin — magar tab bhi narmi se baat karein." },
    hadith: [
      { text: { en: "“Do not say to them ‘uff’, nor rebuke them, and speak to them a noble word.”", ur: "“Unhein ‘uff’ tak na kaho aur na jhirko, aur un se izzat ki baat kaho.”" }, source: book("Quran 17:23–24", "Kanzul Iman") },
      { text: { en: "Asked who most deserves good company, he ﷺ said: your mother (three times), then your father.", ur: "Pucha gaya sab se zyada husn-e-sulook ka haqdar kaun — farmaya: teri maa (teen baar), phir tera baap." }, source: book("Sahih al-Bukhari", "5971") },
      { text: { en: "“May he be humbled… whose parents reach old age with him and he does not enter Paradise.”", ur: "“Us ki naak khaak-aalood ho… jis ne walidain ko burhape mein paya aur Jannat mein na gaya.”" }, source: book("Sahih Muslim", "2551") },
    ],
    doList: [
      { en: "Stand when they enter, don't walk ahead of them, don't call them by name.", ur: "Woh aayein to khare ho jayein, un se aage na chalein, naam le kar na bulayein." },
      { en: "Ask “Can I get you anything?” before they ask.", ur: "Un ke kehne se pehle poochhein “Kuch la doon?”" },
      { en: "Daily dua: Rabbir-hamhuma kama rabbayani saghira.", ur: "Roz dua: Rabbir-hamhuma kama rabbayani saghira." },
    ],
    avoid: [
      { en: "Raising voice, rolling eyes, phone while they talk.", ur: "Awaz unchi karna, aankhein ghumana, un ki baat ke waqt phone." },
    ],
    sources: [BS("Part 16 — Huqooq-e-Walidain"), book("Fatawa Razawiyyah", "Vol. 24 (Huqooq-ul-Walidain)", false)],
  },
  learning: {
    title: { en: "Learning the Deen", ur: "Deen ka ilm" },
    meaning: { en: "Learning the rulings you need right now (wudu, salah, your trade, your fast) is fard-e-ain. Everything beyond is great reward.", ur: "Jo masail abhi aap par lagu hain (wudu, namaz, apna karobar, roza) un ka seekhna fard-e-ain hai. Is se zyada bara sawab hai." },
    hadith: [
      { text: { en: "“Seeking knowledge is an obligation on every Muslim.”", ur: "“Ilm talab karna har Muslim par farz hai.”" }, source: book("Sunan Ibn Majah", "224") },
      { text: { en: "“Whoever takes a path seeking knowledge, Allah makes easy for him a path to Paradise.”", ur: "“Jo ilm ki talash mein raasta chale, Allah us ke liye Jannat ka raasta aasan kar deta hai.”" }, source: book("Sahih Muslim", "2699") },
    ],
    method: [
      { en: "10 minutes of a Dawat-e-Islami booklet, a Madani Muzakra clip, or one masala from Bahar-e-Shariat.", ur: "10 minute Dawat-e-Islami risala, Madani Muzakra clip, ya Bahar-e-Shariat ka ek masala." },
      { en: "Ask your question at Dar-ul-Ifta Ahl-e-Sunnat rather than social media.", ur: "Sawal social media ke bajaye Dar-ul-Ifta Ahl-e-Sunnat se poochhein." },
    ],
    sources: [book("Faizan-e-Sunnat"), BS("Part 1")],
  },
  mulk: {
    title: { en: "Surah Al-Mulk", ur: "Surah Al-Mulk" },
    meaning: { en: "Surah 67, thirty ayahs. Reciting it nightly is a Sunnah practice; it is commonly read after Isha.", ur: "Surah 67, tees ayaat. Har raat parhna Sunnat amal hai; aam taur par Isha ke baad parhi jati hai." },
    hadith: [
      { text: { en: "“There is a surah of thirty ayahs that interceded for a man until he was forgiven: Tabarakalladhi biyadihil-mulk.”", ur: "“Quran mein tees ayaton ki ek surat hai jis ne ek shakhs ki shafa'at ki yahan tak ke woh bakhsh diya gaya: Tabarakallazi biyadihil-mulk.”" }, source: book("Jami' at-Tirmidhi", "2891 (Hasan)") },
      { text: { en: "The Prophet ﷺ would not sleep until he recited Alif-Lam-Mim Tanzil (as-Sajdah) and Tabarak (al-Mulk).", ur: "Nabi ﷺ us waqt tak na sote jab tak Alif-Lam-Mim Tanzil (Sajdah) aur Tabarak (Mulk) na parh lete." }, source: book("Jami' at-Tirmidhi", "2892") },
    ],
    sources: [book("Sirat-ul-Jinan", "Surah Al-Mulk introduction")],
  },
  helping: {
    title: { en: "Helping others do good", ur: "Naiki mein madad" },
    meaning: { en: "Teaching, encouraging and making good deeds easier all earn the reward of the deed itself, without reducing the doer's reward.", ur: "Sikhana, targheeb dena aur naiki aasan karna — sab mein karne wale jitna sawab milta hai, aur us ka sawab kam nahin hota." },
    hadith: [
      { text: { en: "“Whoever guides to good has a reward like the one who does it.”", ur: "“Jo bhalai ki taraf rehnumai kare, us ke liye karne wale jitna sawab hai.”" }, source: book("Sahih Muslim", "1893") },
      { text: { en: "“Whoever gives iftar to a fasting person has a reward like his, without lessening his reward.”", ur: "“Jo kisi rozedar ka roza iftar karaye, use rozedar jitna sawab milega, aur rozedar ke sawab mein kami na hogi.”" }, source: book("Jami' at-Tirmidhi", "807") },
      { text: { en: "“Take Sehri, for in Sehri there is blessing.”", ur: "“Sehri khao, ke Sehri mein barkat hai.”" }, source: book("Sahih al-Bukhari", "1923") },
    ],
    mistakes: [
      { en: "Correcting in public in a way that humiliates — advise in private and gently.", ur: "Sab ke saamne zaleel kar ke tokna — akele mein narmi se samjhayein." },
    ],
    sources: [book("Faizan-e-Sunnat", "Nekiyon ki dawat")],
  },
  rumours: {
    title: { en: "Verify before you spread", ur: "Phelane se pehle tehqeeq" },
    meaning: { en: "Forwarding unverified news — especially fake hadith or ‘forward to 10 people’ messages — can be lying and spreading harm.", ur: "Bina tehqeeq khabar forward karna — khaas kar jaali hadees ya ‘10 logon ko bhejein’ wale paighaam — jhoot aur nuqsan phelana ho sakta hai." },
    hadith: [
      { text: { en: "“O believers, if a sinful person brings you news, verify it.”", ur: "“Aye imaan walo! Agar koi fasiq tumhare paas koi khabar laaye to tehqeeq kar lo.”" }, source: book("Quran 49:6", "Kanzul Iman") },
      { text: { en: "“It is enough of a lie for a person to narrate everything he hears.”", ur: "“Aadmi ke jhoota hone ke liye yahi kaafi hai ke jo sune aage bayan kar de.”" }, source: book("Sahih Muslim", "Muqaddimah 5") },
      { text: { en: "“Whoever believes in Allah and the Last Day should speak good or stay silent.”", ur: "“Jo Allah aur Aakhirat par imaan rakhta hai woh bhalai ki baat kahe ya khamosh rahe.”" }, source: book("Sahih al-Bukhari", "6018") },
    ],
    pakistan: [
      { en: "WhatsApp family groups: ask “source?” politely before forwarding a hadith.", ur: "WhatsApp family groups: hadees forward karne se pehle narmi se “hawala?” poochhein." },
    ],
    sources: [book("Faizan-e-Sunnat", "Ghibat ki Tabah-kariyan")],
  },
  closing: {
    title: { en: "Tawbah, renewing iman and Isal-e-Sawab", ur: "Tauba, tajdeed-e-imaan aur Isal-e-Sawab" },
    meaning: { en: "Sincere tawbah: regret, stop the sin now, resolve not to return, and restore any right owed to a person. Reciting the Kalimah daily with understanding is a beautiful renewal of faith; it does not mean you have done kufr.", ur: "Sachi tauba: sharmindagi, gunah abhi chhorna, dobara na karne ka iraada, aur kisi bande ka haq ho to ada karna. Roz samajh kar Kalima parhna imaan ki khoobsurat tajdeed hai; is ka matlab yeh nahin ke aap ne kufr kiya." },
    hadith: [
      { text: { en: "“The one who repents from sin is like one who has no sin.”", ur: "“Gunah se tauba karne wala aisa hai jaise us ne gunah kiya hi nahin.”" }, source: book("Sunan Ibn Majah", "4250") },
      { text: { en: "“Our Lord, forgive us and our brothers who preceded us in faith.”", ur: "“Aye hamare Rabb! Hamein bakhsh de aur hamare un bhaiyon ko jo hum se pehle imaan laaye.”" }, source: book("Quran 59:10", "Kanzul Iman") },
      { text: { en: "When a person dies, his deeds end except three: ongoing charity, beneficial knowledge, or a righteous child who prays for him.", ur: "Insan mar jaye to amal khatam, siwaye teen ke: sadaqa-e-jariya, nafa-mand ilm, ya naik aulad jo us ke liye dua kare." }, source: book("Sahih Muslim", "1631") },
    ],
    rulings: [
      { en: "If you fear you said a word of kufr, don't decide it yourself — ask Dar-ul-Ifta Ahl-e-Sunnat. Tajdeed-e-iman (and nikah where needed) is done on a scholar's guidance.", ur: "Agar dar hai ke koi kalima-e-kufr nikla, khud faisla na karein — Dar-ul-Ifta Ahl-e-Sunnat se poochhein. Tajdeed-e-imaan (aur zaroorat ho to nikah) aalim ki rehnumai se hoti hai." },
      { en: "Isal-e-Sawab (sending the reward of Quran, dhikr, sadaqah to the deceased) is permissible and beneficial per Ahl-e-Sunnat.", ur: "Isal-e-Sawab (Quran, zikr, sadaqah ka sawab marhoom ko pohanchana) Ahl-e-Sunnat ke nazdeek jaiz aur mufeed hai." },
    ],
    sources: [book("Kufriya Kalimaat ke Baare mein Sawal Jawab (Dawat-e-Islami)"), book("Fatawa Razawiyyah", "Isal-e-Sawab", false), BS("Part 16 (Tauba)")],
  },
  tahajjud: {
    title: { en: "Tahajjud", ur: "Tahajjud" },
    meaning: { en: "Nafl prayer at night after Isha and after having slept; its time lasts until Subh Sadiq (Fajr begins). Minimum two rak'at; the Prophet ﷺ usually prayed up to eight.", ur: "Isha ke baad so kar uthne par raat ki nafl namaz; is ka waqt Subh Sadiq (Fajr shuru) tak hai. Kam az kam do rak'at; Nabi ﷺ aksar aath tak parhte." },
    hadith: [
      { text: { en: "“The best prayer after the obligatory prayers is the night prayer.”", ur: "“Farz ke baad sab se afzal namaz raat ki namaz hai.”" }, source: book("Sahih Muslim", "1163") },
      { text: { en: "Our Lord descends in the last third of every night: “Who is calling Me that I may answer?”", ur: "Hamara Rabb har raat ke aakhri tihai mein (apni shan ke laiq) farmata hai: “Hai koi mujh se dua karne wala ke main qubool karoon?”" }, source: book("Sahih al-Bukhari", "1145") },
    ],
    method: [
      { en: "Sleep after Isha (even briefly), wake, make wudu, pray 2–8 rak'at in pairs.", ur: "Isha ke baad (thora sa bhi) soyein, uthein, wudu karein, do do kar ke 2–8 rak'at." },
      { en: "If you fear not waking, pray Witr after Isha; if you do wake, pray Tahajjud without repeating Witr.", ur: "Na uthne ka dar ho to Witr Isha ke saath parh lein; uth jayein to Tahajjud parhein, Witr dobara nahin." },
    ],
    pakistan: [
      { en: "School/office: sleep by 10:30, alarm 40–60 min before Fajr — you gain Tahajjud and wake for Fajr together.", ur: "School/office: 10:30 tak soyein, Fajr se 40–60 minute pehle alarm — Tahajjud aur Fajr dono." },
      { en: "Night shift: pray after a nap that ends before Fajr; don't steal sleep you need for driving or work.", ur: "Raat ki shift: Fajr se pehle khatam hone wali neend ke baad parhein; gaari chalane ya kaam ke liye zaroori neend na cheenein." },
      { en: "Health first: Allah loves a small deed done consistently over a big one that breaks you.", ur: "Sehat pehle: Allah ko thora amal jo hamesha ho, bare amal se zyada pasand hai jo thaka de." },
    ],
    sources: [BS("Part 4 — Nawafil (Salat-ul-Lail)")],
  },
  ishraq: {
    title: { en: "Ishraq & Chasht", ur: "Ishraq aur Chasht" },
    meaning: { en: "Ishraq: 2+ rak'at after the sun has fully risen and the makruh time has passed. Chasht (Duha): from then until before zawal; best around a quarter of the day. 2 to 12 rak'at.", ur: "Ishraq: suraj poori tarah nikalne aur makruh waqt guzarne ke baad 2+ rak'at. Chasht: us waqt se zawal se pehle tak; behtar chauthai din. 2 se 12 rak'at." },
    hadith: [
      { text: { en: "Whoever prays Fajr in congregation, sits remembering Allah until sunrise, then prays two rak'at, has a reward like a complete Hajj and Umrah.", ur: "Jo Fajr jama'at se parhe, tulu-e-aftab tak zikr mein baitha rahe, phir do rak'at parhe, use poore Hajj aur Umrah jaisa sawab." }, source: book("Jami' at-Tirmidhi", "586 (Hasan)") },
      { text: { en: "Charity is due on every joint each morning — two rak'at of Duha suffice for it.", ur: "Har subah har jor par sadaqah hai — Chasht ki do rak'at is ke liye kaafi hain." }, source: book("Sahih Muslim", "720") },
    ],
    rulings: [
      { en: "No salah while the sun is rising or at zawal. The app adds a 20-minute safety margin to both — a precaution, not a ruling.", ur: "Tulu-e-aftab aur zawal ke waqt koi namaz nahin. App dono par 20 minute ehtiyat rakhti hai — ehtiyat hai, hukm nahin." },
    ],
    mistakes: [{ en: "Praying the moment the sunrise time shows.", ur: "Tulu ka waqt dekhte hi namaz shuru kar dena." }],
    sources: [BS("Part 4 — Auqaat-e-Makruha, Nawafil")],
  },
  sadaqah: {
    title: { en: "Sadaqah — everyday generosity", ur: "Sadaqah — roz ki sakhawat" },
    meaning: { en: "Sadaqah isn't only money. Smiling, removing harm, water, food you already have — all count. Give from what's convenient; never give rides to strangers or take risks.", ur: "Sadaqah sirf paisa nahin. Muskurana, takleef-deh cheez hatana, paani, jo khana pehle se hai — sab sadaqah. Aasani se dein; ajnabi ko lift ya khatra na lein." },
    hadith: [
      { text: { en: "“Your smile in the face of your brother is charity.”", ur: "“Apne bhai ke saamne muskurana sadaqah hai.”" }, source: book("Jami' at-Tirmidhi", "1956") },
      { text: { en: "“Protect yourselves from the Fire even with half a date.”", ur: "“Aag se bacho, chahe khajoor ke tukre se.”" }, source: book("Sahih al-Bukhari", "1417") },
    ],
    avoid: [
      { en: "Giving to show off, or reminding people of your favour (it destroys reward — Quran 2:264).", ur: "Dikhawe ke liye dena, ya ehsan jatana (sawab zaya — Quran 2:264)." },
      { en: "Rides for unknown people, giving where you can't judge safety.", ur: "Ajnabi ko lift, ya jahan hifazat ka andaza na ho." },
    ],
    sources: [book("Faizan-e-Sunnat")],
  },
  sick: {
    title: { en: "Visiting the sick", ur: "Bemar ki iyadat" },
    meaning: { en: "A Sunnah with great reward. Keep it brief unless the patient wants company, speak hope, help practically, make dua.", ur: "Bare sawab wali Sunnat. Mareez chahe to zyada baithein, warna mukhtasar; umeed ki baat, amli madad, dua." },
    hadith: [
      { text: { en: "“Whoever visits the sick remains in the harvest of Paradise until he returns.”", ur: "“Jo bemar ki iyadat kare woh wapas aane tak Jannat ke baagh mein rehta hai.”" }, source: book("Sahih Muslim", "2568") },
      { text: { en: "Dua: “La ba'sa, tahurun in sha Allah” — no harm, a purification if Allah wills.", ur: "Dua: “La ba'sa, tahurun in sha Allah” — koi harj nahin, in sha Allah paaki ka sabab." }, source: book("Sahih al-Bukhari", "5662") },
      { text: { en: "Seven times: “As'alullahal-'Azim, Rabbal-'Arshil-'Azim, an yashfiyak.”", ur: "Saat baar: “As'alullahal-'Azim, Rabbal-'Arshil-'Azim, an yashfiyak.”" }, source: book("Sunan Abi Dawud", "3106") },
    ],
    avoid: [
      { en: "Asking about prognosis, cost, or telling stories of others who died of it.", ur: "Bimari ke anjaam, kharche ya doosron ki maut ke qissay." },
      { en: "Long visits, loud voices, phone videos of the patient.", ur: "Lambi baithak, unchi awaz, mareez ki video." },
    ],
    pakistan: [{ en: "Long illness: rotate family duties; a daily call or carrying a meal counts.", ur: "Lambi bimari: ghar walon mein bari bandh lein; roz ka phone ya khana pohanchana bhi iyadat hai." }],
    sources: [BS("Part 4 — Iyadat-e-Mareez")],
  },
  janazah: {
    title: { en: "Janazah, condolence & Isal-e-Sawab", ur: "Janazah, taziyat aur Isal-e-Sawab" },
    meaning: { en: "Janazah prayer is fard-e-kifayah. Condolence is Sunnah (best within three days). Isal-e-Sawab through Quran, dhikr, food and sadaqah is permissible. Fixed days (soyem, chaliswan) are permissible good customs, not obligations — never take a loan or burden heirs for them.", ur: "Namaz-e-janazah fard-e-kifayah hai. Taziyat Sunnat (behtar teen din mein). Quran, zikr, khana, sadaqah se Isal-e-Sawab jaiz. Soyem, chaliswan jaise din jaiz achhi rasm hain, farz nahin — in ke liye qarz ya waarison par bojh na daalein." },
    hadith: [
      { text: { en: "Whoever attends the funeral until the prayer gets one qirat; until burial, two qirats — each like a mountain.", ur: "Jo namaz tak janaze mein shareek ho use ek qirat, dafan tak do qirat — har qirat pahar jitna." }, source: book("Sahih al-Bukhari", "1325") },
    ],
    rulings: [
      { en: "Food of Isal-e-Sawab from an estate with minor heirs must not be paid from their share.", ur: "Na-baligh waarison ke hisse se Isal-e-Sawab ka khana nahin diya ja sakta." },
      { en: "Wailing and tearing clothes are forbidden; tears and grief are not.", ur: "Bain karna, kapre phaarna mana; aansu aur ghum mana nahin." },
    ],
    sources: [BS("Part 4 — Janaiz"), book("Fatawa Razawiyyah", "Vol. 9 (Janaiz)", false)],
  },
  itikaf: {
    title: { en: "I'tikaf — complete guide", ur: "Aitikaf — mukammal rehnumai" },
    meaning: { en: "Staying in a masjid (for women: the fixed prayer place at home) with the intention of i'tikaf. Types: Wajib (by vow), Sunnat-e-Mu'akkadah 'alal-kifayah (last ten nights of Ramadan), Nafl (any time, even a few minutes — make the niyyah on entering any masjid).", ur: "Masjid mein (khawateen: ghar mein namaz ki muqarrar jagah) aitikaf ki niyyat se thehrna. Aqsam: Wajib (mannat), Sunnat-e-Muakkadah alal-kifayah (Ramadan ka aakhri ashra), Nafl (kabhi bhi, chand minute bhi — har masjid mein dakhil hote niyyat)." },
    rulings: [
      { en: "Sunnah i'tikaf: enter before sunset on the 20th of Ramadan; it ends when the Eid moon is sighted (or 30 complete). Fasting is a condition.", ur: "Sunnat aitikaf: 20 Ramadan ko ghuroob-e-aftab se pehle dakhil hon; Eid ka chaand nazar aane (ya 30 poore) par khatam. Roza shart hai." },
      { en: "If no one in a locality sits for it, all its people are blameworthy; if one does, the duty is met for all.", ur: "Mohalle mein koi na baithe to sab qabil-e-malamat; ek baith jaye to sab ki taraf se ada." },
      { en: "Allowed to leave: natural needs (toilet, obligatory ghusl, wudu if not possible inside), Jumu'ah if this masjid has none, food only if no one can bring it. Return immediately.", ur: "Bahar jana jaiz: tabi'i hajat (bait-ul-khala, farz ghusl, andar wudu mumkin na ho), Jumu'ah agar yahan na hoti ho, khana sirf jab koi la na sake. Foran wapas." },
      { en: "Breaks it: leaving without such need even for a moment, marital intimacy, breaking the fast. A broken Sunnah i'tikaf needs one day's qaza with a fast.", ur: "Toot jata hai: bila zaroorat ek lamhe ke liye bhi nikalna, mubashrat, roza torna. Tootay Sunnat aitikaf ki ek din ki qaza roze ke saath." },
      { en: "Prohibited (sinful but doesn't break): trading goods inside the masjid, quarrelling. Disliked: idle talk, complete silence as worship.", ur: "Mana (gunah magar tootta nahin): masjid mein maal ka len-den, jhagra. Makruh: fuzool baatein, chup ko ibadat samajhna." },
      { en: "Women: in their home's masjid-e-bayt with husband's permission; leaving that spot without need breaks it. Haiz/nifas ends it.", ur: "Khawateen: shohar ki ijazat se ghar ki masjid-e-bayt mein; bila zaroorat wahan se hatna toorta hai. Haiz/nifas se khatam." },
    ],
    mistakes: [
      { en: "Going out for visitors, phone calls or to fetch food when someone could bring it.", ur: "Milne walon, phone ya khana lene bahar jana jab koi la sakta ho." },
      { en: "Turning the masjid into a social hall — keep it for Quran, dhikr, Durood, ilm.", ur: "Masjid ko baithak bana dena — Quran, zikr, Durood, ilm mein waqt guzarein." },
    ],
    sources: [BS("Part 5 — Aitikaf"), book("Faizan-e-Sunnat", "Faizan-e-Ramadan — Aitikaf"), book("Fatawa Razawiyyah", "Aitikaf", false)],
  },
};

export const LIBRARY_URL = "https://www.dawateislami.net/bookslibrary";
