// Batch 7 — Business, money & Qurbani. Labels are app notes; pieces are exact whole book units.
import type { Guide, Piece } from "../baharGuides";

const S = (n: number) => `u${String(n).padStart(5, "0")}`;
const U = (...nums: number[]): Piece[] => nums.map((n) => ({ id: S(n) }));
const g = (kind: Guide["kind"], steps: [string, string, number[]][], stages: [string, string, number][]): Guide => ({
  kind,
  steps: steps.map(([en, ru, ids]) => ({ en, ru, pieces: U(...ids) })),
  stages: stages.map(([en, ru, n]) => ({ en, ru, start: S(n) })),
});

export const BUSINESS_GUIDES: Record<string, Guide> = {
  kasb: g("rules", [["Earning enough for family is Farz", "Ahl-o-ayaal ke liye kamaana farz", [12228]], ["Earning more to help the poor", "Zyada kamaana faqeeron ke liye", [12229]]], [["Earning", "Kasb", 12228]]),
  trade_basics: g("rules", [["Trade: its place in Islam", "Tijarat ki ahmiyat", [7162]], ["Conditions of a valid sale", "Bai' ki sharaait", [7183]]], [["Buying & selling", "Khareed o farokht", 7162]]),
  trade_options: g("rules", [
    ["Khiyar-e-Shart (option by condition)", "Khiyar-e-shart", [7303]],
    ["Buying unseen: Khiyar-e-Ru'yat", "Baghair dekhe: khiyar-e-ru'yat", [7366, 7367]],
    ["Defects must be disclosed: Khiyar-e-Aib", "Aib batana wajib: khiyar-e-aib", [7418]],
  ], [["Option by condition", "Khiyar-e-shart", 7303], ["Option on seeing", "Khiyar-e-ru'yat", 7366], ["Option for defect", "Khiyar-e-aib", 7418]]),
  trade_invalid: g("rules", [
    ["Void & Fasid sales", "Baatil aur faasid bai'", [7520]],
    ["Makruh sales: after Jumu'ah Azan", "Makrooh bai': Juma ki azaan ke baad", [7614, 7630]],
    ["Selling another's property (Fuzuli)", "Fuzooli ki bai'", [7643, 7644]],
  ], [["Invalid sales", "Faasid bai'", 7520], ["Makruh sales", "Makrooh bai'", 7614], ["Fuzuli", "Fuzooli", 7643]]),
  trade_iqala_murabaha: g("rules", [
    ["Iqala: cancelling a deal on request", "Iqala: sauda wapas", [7683, 7684]],
    ["Murabaha: cost + stated profit", "Murabaha: laagat + munafa", [7708, 7709]],
    ["Reselling before taking possession", "Qabze se pehle bechna", [7742, 7743]],
  ], [["Iqala", "Iqala", 7683], ["Murabaha", "Murabaha", 7708], ["Using goods & price", "Tasarruf", 7742]]),
  qard: g("rules", [["Loans: what can be lent", "Qarz: kya diya ja sakta", [7777]]], [["Qard", "Qarz", 7777]]),
  riba: g("rules", [
    ["Riba: Allah's war", "Sood: Allah ki jang", [7822]],
    ["Same kind by weight/measure: equal & hand to hand", "Ek jins: barabar, haath ke haath", [7833, 7834]],
    ["Benefit from a debtor is Riba", "Qarzdaar se nafa sood", [7864]],
  ], [["Riba", "Sood", 7822]]),
  trade_rights_claims: g("rules", [["What a sale includes", "Bai' mein kya shamil", [7868]], ["Istihqaq: when the item was someone else's", "Istihqaq: cheez kisi aur ki nikli", [7878, 7879]]], [["Included rights", "Huqooq", 7868], ["Istihqaq", "Istihqaq", 7878]]),
  trade_salam_istisna: g("rules", [
    ["Bai'-e-Salam (advance payment)", "Bai'-e-salam", [7918]],
    ["Istisna' (made to order)", "Istisna'", [7967, 7968]],
    ["Bai'-e-Sarf (currency exchange)", "Bai'-e-sarf", [8010]],
  ], [["Salam", "Salam", 7918], ["Istisna'", "Istisna'", 7967], ["Sarf", "Sarf", 8010]]),
  shirkat: g("rules", [["Kinds of partnership", "Shirkat ki qismen", [6655]]], [["Partnership", "Shirkat", 6655]]),
  shirkat_fasida: g("rules", [["Invalid partnerships", "Faasid shirkat", [6732]], ["A partner's limits", "Shareek ke ikhtiyaraat", [6750]]], [["Invalid partnership", "Faasid shirkat", 6732]]),
  mudarabat: g("rules", [["Mudarabah: money from one, work from the other", "Muzarabat: maal ek ka, kaam doosre ka", [9422]], ["Its conditions", "Sharaait", [9423]]], [["Mudarabah", "Muzarabat", 9422]]),
  wadiat_ariyat: g("rules", [
    ["Amanat (deposit)", "Amanat", [9527, 9528]],
    ["Ariyat (lending for use)", "Aariyat", [9630, 9631]],
  ], [["Amanat", "Wadiat", 9527], ["Ariyat", "Aariyat", 9630]]),
  hiba: g("rules", [
    ["Gifts: virtues & definition", "Hiba: fazail aur tareef", [9673, 9689]],
    ["Taking a gift back is very bad", "Hiba wapas lena bura", [9744, 9745]],
  ], [["Hiba", "Hiba", 9673], ["Taking back", "Ruju'", 9744]]),
  ijara: g("rules", [
    ["Ijarah (hiring & renting)", "Ijara", [9834, 9840]],
    ["Renting shops & houses", "Dukaan, makaan kiraye par", [9891]],
    ["Hiring a wet nurse", "Daaya ka ijara", [9949, 9950]],
    ["Invalid Ijarah", "Faasid ijara", [9975]],
    ["Liability of workers", "Ajeer ki zimmedari", [10035, 10036]],
    ["Servants & employing minors", "Naukar, naabaligh", [10085, 10086]],
  ], [["Ijarah", "Ijara", 9834], ["Wet nurse", "Daaya", 9949], ["Liability", "Zamaan", 10035], ["Disputes", "Ikhtilaf", 10078]]),
  ijara_cancel_wala: g("rules", [["Cancelling Ijarah", "Ijara fasakh", [10112, 10113]], ["Wala", "Wala", [10189, 10194]]], [["Cancelling", "Fasakh", 10112], ["Wala", "Wala", 10189]]),
  kafalat_hawala: g("rules", [["Kafalah (guarantee)", "Kafalat", [8060, 8061]], ["Hawalah (transfer of debt)", "Hawala", [8202, 8203]]], [["Kafalah", "Kafalat", 8060], ["Hawalah", "Hawala", 8202]]),
  wakalat: g("rules", [["Wakalah (agency)", "Wakalat", [8600, 8601]]], [["Agency", "Wakalat", 8600]]),
  wakalat_more: g("rules", [
    ["Agent for buying & selling", "Khareed o farokht ka wakeel", [8634, 8635]],
    ["Agent for a case / collection", "Muqadme ka wakeel", [8723, 8724]],
    ["Removing an agent", "Wakeel ko ma'zool karna", [8765, 8766]],
  ], [["Buying & selling", "Khareed o farokht", 8634], ["Case & collection", "Khusoomat", 8723], ["Removal", "Azl", 8765]]),
  ghasb: g("rules", [["Ghasb (seizing): the Quran's warning", "Ghasb: Quran ki tanbeeh", [10287]], ["Damage: when liable", "Nuqsaan: kab zamaan", [10355, 10356]]], [["Ghasb", "Ghasb", 10287], ["Damage", "Itlaaf", 10355]]),
  shufa_taqsim: g("rules", [
    ["Shuf'a (pre-emption): who can claim", "Shuf'a: kaun", [10415, 10426]],
    ["Claiming Shuf'a", "Talab-e-shuf'a", [10450, 10451]],
    ["When Shuf'a is void", "Shuf'a kab baatil", [10518, 10519]],
    ["Dividing shared property", "Taqseem", [10545, 10546]],
  ], [["Shuf'a", "Shuf'a", 10415], ["Claim", "Talab", 10450], ["Where it applies", "Kahaan", 10510], ["Voiding", "Butlaan", 10518], ["Division", "Taqseem", 10545]]),
  muzaraat: g("rules", [["Muzara'at (share-cropping)", "Muzara'at", [10655, 10661]], ["Musaqat (orchards)", "Musaqat", [10717, 10718]]], [["Muzara'at", "Muzara'at", 10655], ["Musaqat", "Musaqat", 10717]]),
  agri: g("rules", [
    ["Tahari (best guess)", "Taharri", [12451, 12452]],
    ["Water rights", "Paani ke huqooq", [12479]],
    ["Khamr is Haram", "Sharaab haram", [12501]],
    ["Hunting", "Shikaar", [12519, 12535]],
  ], [["Tahari", "Taharri", 12451], ["Hunting", "Shikaar", 12519]]),
  rahn: g("rules", [["Rahn (pledge)", "Rahn", [12605, 12612]], ["Costs of the pledged item", "Marhoon ke akhrajaat", [12659, 12660]]], [["Rahn", "Rahn", 12605], ["Costs", "Masaarif", 12659]]),
  rahn_more: g("rules", [
    ["What may be pledged", "Kya rahn rakh sakte", [12665, 12666]],
    ["Using the pledged item", "Marhoon mein tasarruf", [12746, 12747]],
  ], [["What may be pledged", "Kya", 12665], ["Several parties", "Kai log", 12715], ["Using", "Tasarruf", 12746], ["Damage", "Jinayat", 12775]]),
  lost_found: g("rules", [
    ["A found child (Laqeet)", "Laqeet", [6562]],
    ["Found property (Luqtah): announce it", "Luqta: elaan karo", [6588]],
    ["The missing person (Mafqood)", "Mafqood", [6639, 6640]],
  ], [["Found child", "Laqeet", 6562], ["Found property", "Luqta", 6588], ["Missing person", "Mafqood", 6639]]),
  waqf: g("rules", [
    ["Waqf cannot be undone or inherited", "Waqf na toota na wirasat", [6779]],
    ["Using Waqf income", "Waqf ki aamdani", [6849]],
    ["Making a Masjid", "Masjid banana", [6917]],
    ["Graveyards", "Qabristan", [6956, 6957]],
    ["The Mutawalli", "Mutawalli", [7010]],
  ], [["Waqf", "Waqf", 6779], ["Graveyards", "Qabristan", 6956], ["Conditions & Mutawalli", "Sharaait", 6978], ["Renting Waqf", "Ijara", 7070], ["Claims", "Da'wa", 7100]]),
  zibah_qurbani: g("act", [
    ["Zabh: cutting the veins with Bismillah", "Zibah: Bismillah se ragen kaatna", [10741, 10754]],
    ["Halal & Haram animals", "Halal aur haram jaanwar", [10794, 10812]],
    ["Qurbani: what it is", "Qurbani kya hai", [10832]],
    ["Who it is Wajib on (Nisab, resident, adult)", "Kis par wajib (nisab, muqeem, baligh)", [10854, 10856, 10860, 10866]],
    ["The 3 days: 10th dawn to 12th sunset; 10th best", "3 din: 10 ki subah se 12 ke ghuroob tak", [10875, 10876, 10877]],
    ["In a city: only after Eid Namaz", "Shehar mein: Eid ki namaz ke baad", [10879, 10882]],
    ["Missed the days: give its value", "Din guzar gaye: qeemat sadqa", [10888, 10889]],
    ["Animals: camel, cow/buffalo, goat/sheep", "Jaanwar: oont, gaaye/bhains, bakri/bhed", [10894, 10895]],
    ["Ages: camel 5, cow 2, goat 1 year", "Umar: oont 5, gaaye 2, bakri 1 saal", [10896]],
    ["Defects that invalidate", "Aib jin se qurbani na ho", [10898, 10899, 10900]],
    ["Sharing a cow: 7 shares, all for Qurbat", "Gaaye mein 7 hisse, sab ki niyyat qurbat", [10873, 10874, 10907, 10909]],
    ["Slaughter: sharp knife, a Muslim slaughters", "Zibah: tez chhuri, Musalman zibah kare", [10912, 10913]],
    ["Meat: eat, give, a third to the poor", "Gosht: khao, do, teesra hissa faqeer", [10914, 10916]],
    ["Skin: use or give; never as the butcher's wage", "Khaal: istemal ya sadqa; qasaai ki ujrat nahin", [10918, 10920, 10923]],
  ], [["Zabh", "Zibah", 10741], ["Halal & Haram animals", "Halal haram jaanwar", 10794], ["Who & when", "Kis par, kab", 10832], ["The animal, meat & skin", "Jaanwar, gosht, khaal", 10893]]),
};
