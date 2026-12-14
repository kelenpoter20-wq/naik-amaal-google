// Batch 8 — Oaths, vows & law. Labels are app notes; pieces are exact whole book units.
import type { Guide, Piece } from "../baharGuides";

const S = (n: number) => `u${String(n).padStart(5, "0")}`;
const U = (...nums: number[]): Piece[] => nums.map((n) => ({ id: S(n) }));
const g = (kind: Guide["kind"], steps: [string, string, number[]][], stages: [string, string, number][]): Guide => ({
  kind,
  steps: steps.map(([en, ru, ids]) => ({ en, ru, pieces: U(...ids) })),
  stages: stages.map(([en, ru, n]) => ({ en, ru, start: S(n) })),
});

export const LAW_GUIDES: Record<string, Guide> = {
  qasam: g("act", [
    ["Don't make Allah's name a shield", "Allah ke naam ko dhaal na banao", [5807]],
    ["3 kinds: Ghamoos, Laghw, Mun'aqidah", "3 qismen: ghamoos, laghw, mun'aqida", [5820, 5821]],
    ["Some oaths must be kept, some broken", "Kuch qasmen poori, kuch todni zaroori", [5822, 5823]],
    ["Words that make an oath", "Kin alfaaz se qasam", [5827, 5828, 5829]],
    ["Oath by other than Allah is no oath", "Ghair-e-Khuda ki qasam qasam nahin", [5832, 5833]],
    ["Making Haram on oneself counts as oath", "Apne upar haram karna qasam hai", [5830]],
    ["Kaffarah: free a slave, feed or clothe 10 poor", "Kaffara: 10 miskeen khana ya kapra", [5843, 5844, 5846]],
    ["If unable: 3 days of fasting", "Na ho sake to 3 roze", [5845, 5850]],
  ], [["Kinds & words", "Qismen aur alfaaz", 5807], ["Kaffarah", "Kaffara", 5843], ["Food & drink oaths", "Khane peene ki qasam", 5983], ["Speaking oaths", "Kalaam ki qasam", 6027], ["Freeing", "Azaad karna", 6057], ["Contracts", "Uqood", 6066], ["Salah & fasting oaths", "Namaz roze ki qasam", 6094], ["Clothing oaths", "Libaas ki qasam", 6103], ["Hitting & killing", "Maarna", 6113], ["Debt deadlines", "Qarz ki muddat", 6119]]),
  mannat: g("act", [
    ["Spending & vowing: Allah knows", "Kharch aur mannat: Allah jaanta", [5878]],
    ["2 kinds: conditional & unconditional", "2 surten: shart wali, baghair shart", [5890, 5892]],
    ["Vow conditioned on a sin", "Gunah ki shart par mannat", [5891]],
    ["Unspecified vow", "Ghair mu'ayyan mannat", [5893, 5894]],
    ["Vows of Salah: Rak'ats & Wudu", "Namaz ki mannat", [5896, 5897, 5898]],
    ["Vows of charity: day, person, amount", "Sadqe ki mannat", [5899, 5900, 5902]],
    ["Wrong vows: Ta'ziyah, lamps on graves, piercing", "Ghalat mannaten", [5907, 5908, 5909]],
  ], [["Mannat", "Mannat", 5878], ["Wording in oaths & vows", "Alfaaz", 5911]]),
  qaza_court: g("rules", [
    ["Judging: the Quran's command", "Qaza ka hukm", [8242]],
    ["Who may be Qazi", "Qazi kaun", [8270]],
    ["Giving Fatwa", "Fatwa dena", [8330]],
    ["Tahkeem (arbitration)", "Tahkeem", [8349, 8350]],
  ], [["Judging", "Qaza", 8242], ["Fatwa", "Fatwa", 8330], ["Arbitration", "Tahkeem", 8349], ["Misc", "Mutafarriq", 8372]]),
  shahadat: g("rules", [
    ["Witnessing: never hide testimony", "Gawahi: na chhupao", [8403, 8418]],
    ["Whose testimony is not accepted", "Kis ki gawahi qubool nahin", [8464]],
    ["Retracting testimony", "Gawahi se ruju'", [8579, 8580]],
  ], [["Witnessing", "Shahadat", 8403], ["Disagreement", "Ikhtilaf", 8528], ["Witness on witness", "Shahadat ala shahadat", 8560], ["Retracting", "Ruju'", 8579]]),
  dawa_iqrar_sulh: g("rules", [
    ["Claims: the claimant & defendant", "Da'wa: mudda'i aur mudda'a alaih", [8795]],
    ["The oath is by Allah only", "Qasam sirf Allah ki", [8859]],
    ["Iqrar (admission)", "Iqrar", [9023, 9024]],
    ["Admission of a dying man", "Mareez ka iqrar", [9179, 9180]],
    ["Sulh (settlement)", "Sulh", [9251, 9260]],
  ], [["Claims", "Da'wa", 8795], ["Both swear", "Tahaluf", 8880], ["Defence", "Daf'", 8915], ["Two claimants", "Do mudda'i", 8938], ["Iqrar", "Iqrar", 9023], ["Istithna", "Istisna", 9105], ["Dying man's Iqrar", "Mareez", 9179], ["Sulh", "Sulh", 9251], ["Sulh in debts", "Dain mein sulh", 9296], ["Takharuj", "Takharuj", 9319]]),
  hudood: g("rules", [
    ["Hudood: the Quran's command", "Hudood ka hukm", [6130]],
    ["Doubt removes the Hadd", "Shubhe se hadd saaqit", [6197]],
    ["Drinking alcohol", "Sharaab peena", [6224, 6246]],
    ["Qazf (false accusation of Zina)", "Qazf", [6265, 6268]],
    ["Ta'zeer (discretionary punishment)", "Ta'zeer", [6302, 6306]],
    ["Theft", "Chori", [6338]],
    ["Highway robbery", "Rahzani", [6381, 6382]],
  ], [["Hudood", "Hudood", 6130], ["Alcohol", "Sharaab", 6224], ["Qazf", "Qazf", 6265], ["Ta'zeer", "Ta'zeer", 6302], ["Theft", "Chori", 6338], ["Robbery", "Rahzani", 6381]]),
  qisas: g("rules", [
    ["Jinayat: the Quran's command", "Jinayat ka hukm", [12808]],
    ["5 kinds of unjust killing", "Qatl ki 5 surten", [12833]],
    ["Qisas in deliberate killing", "Qatl-e-amd mein qisas", [12846]],
    ["Qisas for limbs", "A'za mein qisas", [12888, 12889]],
  ], [["Jinayat", "Jinayat", 12808], ["Limbs", "Atraaf", 12888], ["Jinayat (revised)", "Jinayat (jadeed)", 12897], ["Where Qisas applies", "Kahaan qisas", 12936], ["Limbs (revised)", "Atraaf", 12978], ["Wounds", "Zakhm", 12984]]),
  diyat: g("rules", [
    ["Wounds to face & head", "Chehre aur sar ke zakhm", [13275]],
    ["Harm involving children", "Bachon se mut'alliq", [13323]],
    ["Falling walls & road accidents", "Deewar girna, raaste ke haadse", [13357, 13423]],
    ["Harm by animals", "Jaanwaron se nuqsaan", [13495]],
    ["Qasamah", "Qasama", [13571]],
    ["Aqilah", "Aqila", [13646]],
  ], [["Diyat", "Diyat", 13203], ["Head & face wounds", "Shijaaj", 13275], ["Children", "Bachche", 13323], ["Walls", "Deewar", 13357], ["Roads", "Raasta", 13423], ["Animals", "Jaanwar", 13495]]),
  siyar: g("rules", [
    ["Jihad: the Quran's command", "Jihad ka hukm", [6387, 6393]],
    ["Ghanimah", "Ghaneemat", [6417]],
    ["Ushr & Kharaj", "Ushr aur kharaj", [6484]],
    ["Murtad (apostasy)", "Murtad", [6505, 6508]],
  ], [["Siyar", "Siyar", 6387], ["Ghanimah", "Ghaneemat", 6417], ["Capture by Kuffar", "Isteela", 6461], ["Musta'min", "Musta'min", 6469], ["Ushr & Kharaj", "Ushr kharaj", 6484], ["Jizyah", "Jizya", 6485], ["Murtad", "Murtad", 6505]]),
  freeing_slaves: g("rules", [["Freeing slaves", "Azaad karna", [5754, 5760]], ["Mudabbar", "Mudabbar", [5783]]], [["Freeing", "Itq", 5754]]),
};
