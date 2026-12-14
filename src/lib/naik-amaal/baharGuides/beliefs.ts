// Batch 9 — Beliefs, inheritance & reference pages. Labels are app notes; pieces are exact whole book units.
import type { Guide, Piece } from "../baharGuides";

const S = (n: number) => `u${String(n).padStart(5, "0")}`;
const U = (...nums: number[]): Piece[] => nums.map((n) => ({ id: S(n) }));
const g = (kind: Guide["kind"], steps: [string, string, number[]][], stages: [string, string, number][]): Guide => ({
  kind,
  steps: steps.map(([en, ru, ids]) => ({ en, ru, pieces: U(...ids) })),
  stages: stages.map(([en, ru, n]) => ({ en, ru, start: S(n) })),
});

export const BELIEF_GUIDES: Record<string, Guide> = {
  aqaid_allah: g("belief", [["Beliefs about Allah's Being & attributes", "Allah ki zaat o sifaat", [2]], ["Allah is One, without partner", "Allah ek hai, koi shareek nahin", [3]], ["Qaza & Qadar: don't dig too deep", "Qaza o qadar: ziyada khauz na karo", [27]]], [["Allah", "Allah", 2]]),
  aqaid_nubuwwat: g("belief", [["Beliefs about Prophethood", "Nubuwwat ke aqaid", [34]], ["What a Nabi is", "Nabi kise kehte", [35]]], [["Prophethood", "Nubuwwat", 34]]),
  aqaid_angels: g("belief", [["Angels: bodies of Noor", "Farishte: noori ajsaam", [86]], ["They only do Allah's command", "Sirf hukm-e-Ilahi par chalte", [87]]], [["Angels", "Malaika", 86]]),
  aqaid_jinn: g("belief", [["Jinn: made from fire", "Jinn: aag se", [94]]], [["Jinn", "Jinn", 94]]),
  aqaid_barzakh: g("belief", [["Barzakh: between this world & the next", "Barzakh: duniya aur aakhirat ke darmiyan", [97]], ["Each life has a fixed term", "Har umar muqarrar", [98]]], [["Barzakh", "Barzakh", 97]]),
  aqaid_hashr: g("belief", [["The Hereafter & resurrection", "Ma'ad o hashr", [109]], ["Signs of Qiyamah (Dajjal, Imam Mahdi, smoke)", "Qiyamat ki nishaniyan", [110, 111, 112]], ["Qiyamah will surely come", "Qiyamat zaroor aayegi", [113]]], [["Hereafter", "Hashr", 109]]),
  aqaid_jannat: g("belief", [["Jannah: what it is", "Jannat kya hai", [130]], ["The lowest dweller of Jannah", "Sab se kam darje ka jannati", [134]]], [["Jannah", "Jannat", 130]]),
  aqaid_dozakh: g("belief", [["Dozakh: what it is", "Dozakh kya hai", [135]], ["Its depth", "Us ki gehraai", [136]]], [["Dozakh", "Dozakh", 135]]),
  iman_kufr: g("belief", [["Iman: sincere belief in the heart", "Iman: dil se tasdeeq", [138, 139]], ["Forced to say Kufr", "Kufr par majboor kiya gaya", [141]], ["No Taqleed in core beliefs", "Usool-e-aqaid mein taqleed nahin", [144]]], [["Iman & Kufr", "Iman o kufr", 138]]),
  imamat: g("belief", [["Imamat: two kinds", "Imamat: do qismen", [163, 164]], ["The Khulafa after the Prophet ﷺ", "Nabi ﷺ ke baad khulafa", [168]]], [["Imamat", "Imamat", 163]]),
  wilayat: g("belief", [["Wilayat: a special nearness", "Wilayat: khaas qurb", [189]], ["It is a gift, not earned by effort alone", "Wahbi hai", [190]], ["Ranks of the Awliya", "Auliya ke maraatib", [192]]], [["Wilayat", "Wilayat", 189]]),
  inheritance: g("act", [
    ["Preface to the Inheritance part", "Kitab-ul-miraas ka pesh-lafz", [14219]],
    ["Inheritance: the Quran's shares", "Wirasat: Quran ke hisse", [14220]],
    ["Order: burial costs, debts, Wasiyyat, then heirs", "Tarteeb: kafan dafan, qarz, wasiyat, phir waris", [14239, 14240]],
    ["What blocks inheritance", "Mahroom karne wale asbaab", [14243, 14244]],
    ["Fixed shares (Ashab-ul-Furooz)", "Muqarrar hisse", [14256]],
    ["Father, grandfather, husband, wife", "Baap, dada, shohar, biwi", [14262, 14266, 14274, 14276]],
    ["Daughters, granddaughters, sisters, mother", "Betiyan, potiyan, behnen, maa", [14278, 14281, 14286, 14298]],
    ["Asabah (residuaries) & Hajb (exclusion)", "Asaba aur hajb", [14308, 14318]],
    ["How to divide the estate", "Tarka taqseem ka tareeqa", [14347, 14348]],
    ["Pregnancy, missing person, accidents", "Hamal, gumshuda, haadsa", [14398, 14412, 14423]],
  ], [["Shares & order", "Hisse aur tarteeb", 14219], ["Calculation", "Hisaab", 14324], ["Special cases", "Khaas surten", 14395]]),
  wasiyyat: g("act", [
    ["Wasiyyat: Quran & Sunnah", "Wasiyat: Quran o sunnat", [13668, 13677]],
    ["Mustahab when one owes Allah's rights", "Huqooqullah baqi hon to mustahab", [13678]],
    ["Taking back a Wasiyyat", "Wasiyat se ruju'", [13719, 13720]],
    ["Up to one third", "Ek tihaai tak", [13778, 13779]],
    ["Which Wasiyyat comes first", "Kaun si pehle", [13842, 13843]],
    ["Wasiyyat for relatives & neighbours", "Rishtedar aur padosi", [13853, 13854]],
    ["The Wasi (executor) & his powers", "Wasi aur ikhtiyaraat", [13987, 13988]],
  ], [["Wasiyyat", "Wasiyat", 13668], ["Taking back", "Ruju'", 13719], ["Words", "Alfaaz", 13733], ["One third", "Suls", 13778], ["Valid when", "Kab mo'tabar", 13829], ["Order", "Taqdeem", 13842], ["Relatives", "Aqaarib", 13853], ["Usufruct", "Manfa'at", 13888], ["The Wasi", "Wasi", 13987], ["Witnesses", "Shahadat", 14114]]),
  wasiyyat_intro: g("rules", [["Introduction to the Wasiyyat part", "Muqaddama", [13664]]], [["Introduction", "Muqaddama", 13664]]),
  taqriz: g("rules", [["Ala Hazrat's endorsement of the book", "Ala Hazrat ki taqreez", [992, 2106]], ["About Sadr-ush-Shariah", "Sadr-ush-Shariah ka tazkira", [13648]]], [["Endorsements & biographies", "Taqreezaat", 992]]),
  fiqh_essays: g("rules", [["What Fiqh is", "Fiqh kya hai", [14150]], ["Virtue of Fiqh", "Fiqh ki fazilat", [14152]], ["Adab of giving Fatwa", "Fatwa ke adab", [14174]]], [["Essays on Fiqh", "Fiqh ke mazameen", 14138]]),
  tahara_book_intro: g("rules", [["Taharah is a condition for Salah", "Namaz ke liye taharat shart", [207]], ["Levels of rulings: Farz, Wajib, Sunnat...", "Ahkaam ke darje: farz, wajib, sunnat...", [208]]], [["Introduction to Taharah", "Kitab-ut-taharah", 207]]),
  front_matter: g("rules", [["Front matter", "Ibtidaai safhaat", [1]]], [["Front matter", "Ibtidaai safhaat", 1]]),
};
