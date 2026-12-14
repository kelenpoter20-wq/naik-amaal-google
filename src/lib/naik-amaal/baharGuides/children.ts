// Batch 5 — Children. Labels are app notes; pieces are exact whole book units.
import type { Guide, Piece } from "../baharGuides";

const S = (n: number) => `u${String(n).padStart(5, "0")}`;
const U = (...nums: number[]): Piece[] => nums.map((n) => ({ id: S(n) }));
const g = (kind: Guide["kind"], steps: [string, string, number[]][], stages: [string, string, number][]): Guide => ({
  kind,
  steps: steps.map(([en, ru, ids]) => ({ en, ru, pieces: U(...ids) })),
  stages: stages.map(([en, ru, n]) => ({ en, ru, start: S(n) })),
});

export const CHILDREN_GUIDES: Record<string, Guide> = {
  aqiqa: g("act", [
    ["About Aqiqa", "Aqeeqa ka bayan", [10952]],
    ["Customs at birth (Chhatti)", "Paidaish par rasmen (chhatti)", [10962]],
    ["Give a good name", "Achha naam rakhen", [10963, 10965]],
    ["Day 7 is best; else any time", "Saatwan din behtar; warna jab bhi", [10967]],
    ["Animals: 2 goats for a boy, 1 for a girl", "Ladke ke 2, ladki ki 1 bakri", [10968, 10969, 10975]],
    ["Shave the head; saffron", "Sar mundwana; za'faran", [10970]],
    ["Animal conditions as in Qurbani; the dua", "Qurbani jaisi sharaait; dua", [10971, 10977]],
    ["The meat: parents may eat; bones; skin", "Gosht: waldain kha sakte; haddi; khaal", [10972, 10974, 10976]],
  ], [["Aqiqa & naming", "Aqeeqa aur naam", 10952]]),
  naming: g("rules", [
    ["Don't mock or call by bad names", "Mazaq aur bure laqab nahin", [12173]],
    ["Most beloved: Abdullah, Abdur-Rahman", "Sab se pyaare: Abdullah, Abdurrahman", [12195]],
    ["Names of Allah as names", "Allah ke naamon wale naam", [12197, 12208]],
    ["Stillborn / died after birth", "Murda paida / paidaish ke baad faut", [12199, 12200]],
    ["Kunyah for children", "Bachon ki kunyat", [12201, 12202]],
    ["Change bad names; self-praising names", "Bure naam badlo; khud-sitaai wale", [12203, 12205]],
    ["Abdul Mustafa, Ghulam ..., ... Bakhsh", "Abdul Mustafa, Ghulam..., ...Bakhsh", [12204, 12206, 12207]],
    ["Names to avoid (Taha-Yasin, 'Nabi')", "Bachne wale naam", [12209, 12210]],
  ], [["Naming", "Naam rakhna", 12173]]),
  khatna: g("act", [
    ["Khatna is Sunnah and a sign of Islam", "Khatna sunnat aur shiaar-e-Islam", [12125]],
    ["Age: 7 to 12", "Umar: 7 se 12", [12126]],
    ["Incomplete, born circumcised, re-growth", "Adhoori, paidaishi, dobara barhna", [12127, 12128, 12131]],
    ["Elderly convert", "Boorha nau-muslim", [12130]],
    ["Whose duty: the father", "Kis ka kaam: baap", [12132]],
    ["Ear piercing for girls", "Ladkiyon ke kaan chhidwana", [12133]],
  ], [["Khatna", "Khatna", 12125]]),
  grooming_child_rites: g("act", [
    ["Haircut & nails", "Baal aur nakhun", [12072]],
    ["Cutting nails: order & Friday", "Nakhun: tarteeb aur Juma", [12093, 12095, 12096, 12098]],
    ["Pubic & underarm hair: the 40-day limit", "Zer-e-naaf, baghal", [12099, 12100]],
    ["Not in Janabat", "Janabat mein nahin", [12103]],
    ["Moustache trimmed; beard one fist", "Moonchh kam; daadhi ek musht", [12106, 12108, 12110]],
    ["Hair styles for men and women", "Mard aur aurat ke baal", [12111, 12112, 12119]],
    ["Bury hair & nails", "Baal nakhun dafan", [12120, 12121]],
    ["Hair extensions, piercing, Mehndi, Surmah", "Chuti, chhedna, mehndi, surma", [12164, 12165, 12166, 12168]],
    ["Pictures of living things in the house", "Ghar mein jaandaar ki tasveer", [12169]],
    ["Khizab (dye)", "Khizaab", [12172]],
  ], [["Hair & nails", "Baal aur nakhun", 12072], ["Adornment", "Zeenat", 12164]]),
  bulugh: g("rules", [
    ["Signs of puberty for a boy", "Ladke ka baligh hona", [10269]],
    ["Signs of puberty for a girl", "Ladki ka baligh hona", [10270]],
    ["Minimum age & claiming puberty", "Kam se kam umar", [10271, 10273]],
    ["After puberty all adult rulings apply", "Bulugh ke baad tamaam ahkaam", [10272]],
  ], [["Bulugh", "Bulugh", 10269]]),
  ikrah_hajr: g("rules", [
    ["What Ikrah (coercion) means", "Ikrah ka matlab", [10202, 10203, 10204]],
    ["Two kinds & conditions", "Do qismen aur sharaait", [10205, 10206]],
    ["Forced to drink, eat Haram or say Kufr", "Haram khane ya kufr par majboor", [10217, 10218, 10219]],
    ["Fasting under coercion", "Roze mein majboori", [10220, 10221]],
    ["Never allowed: killing, Zina", "Kabhi jaiz nahin: qatl, zina", [10224, 10227]],
    ["Forced Nikah, Talaq", "Majboori mein nikah, talaq", [10231]],
    ["Hajr: who is restricted (child, insane)", "Hajr: kis par pabandi", [10253, 10254, 10255, 10257]],
    ["Giving orphans their wealth at adulthood", "Baligh hone par maal dena", [10264]],
    ["Ma'zoon: a child permitted to trade", "Ma'zoon bachcha", [10274, 10275, 10278]],
  ], [["Ikrah", "Ikrah", 10202], ["Hajr", "Hajr", 10253], ["Ma'zoon", "Ma'zoon", 10274]]),
};
