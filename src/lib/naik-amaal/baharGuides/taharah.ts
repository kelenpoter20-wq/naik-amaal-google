// Batch 1b — Taharah (rest). Labels are app notes; pieces are exact book units/slices.
import type { Guide, Piece } from "../baharGuides";

const P = (id: string, from?: string, until?: string): Piece => ({ id, ...(from ? { from } : {}), ...(until ? { until } : {}) });

const MASAH_KHUFF: Guide = {
  kind: "act",
  steps: [
    { en: "Who can't do Masah (Ghusl due)", ru: "Kaun masah nahin kar sakta (ghusl farz ho)", pieces: [P("u00658")] },
    { en: "Conditions: which socks qualify", ru: "Sharaait: kaun se moze", pieces: [P("u00659"), P("u00660"), P("u00686")] },
    { en: "Must be worn after full Wudu", ru: "Poore wuzu ke baad pehne hon", pieces: [P("u00661"), P("u00663"), P("u00664")] },
    { en: "How long: resident 1 day, traveller 3 days", ru: "Muddat: muqeem 1 din, musafir 3 din", pieces: [P("u00668"), P("u00669")] },
    { en: "Method", ru: "Tareeqa", pieces: [P("u00673", "مسح کا طریقہ:")] },
    { en: "The 2 Faraiz & Sunnat of Masah", ru: "Masah ke 2 farz aur sunnat", pieces: [P("u00675"), P("u00678"), P("u00683")] },
    { en: "Torn socks — when Masah stops counting", ru: "Phata moza — kab masah nahin", pieces: [P("u00670"), P("u00671"), P("u00672")] },
    { en: "What ends Masah", ru: "Masah kin cheezon se jata hai", pieces: [P("u00687"), P("u00688"), P("u00690"), P("u00692")] },
    { en: "Bandage / plaster (Jabeera)", ru: "Patti / plaster par masah", pieces: [P("u00694"), P("u00695"), P("u00696")] },
  ],
  stages: [
    { en: "Conditions for Masah", ru: "Masah ki sharaait", start: "u00658" },
    { en: "Duration", ru: "Muddat", start: "u00668" },
    { en: "Torn socks", ru: "Phate moze", start: "u00670" },
    { en: "Method, Faraiz & Sunnat", ru: "Tareeqa, farz, sunnat", start: "u00673" },
    { en: "What ends Masah", ru: "Masah torne wali cheezen", start: "u00687" },
    { en: "Bandages & wounds", ru: "Patti aur zakhm", start: "u00694" },
  ],
};

const ISTINJA: Guide = {
  kind: "act",
  steps: [
    { en: "Entering: the Dua & manners", ru: "Jaate waqt dua aur aadab", pieces: [P("u00958")] },
    { en: "Never face or turn back to the Qibla", ru: "Qibla ki taraf munh ya peeth na ho", pieces: [P("u00959"), P("u00960"), P("u00961")] },
    { en: "Places & ways that are forbidden / Makruh", ru: "Mana aur makrooh jagahen aur tareeqe", pieces: [P("u00962"), P("u00963"), P("u00964"), P("u00965"), P("u00966")] },
    { en: "Cleaning with Dheela (stones / clods)", ru: "Dheele se istinja", pieces: [P("u00967"), P("u00969"), P("u00970"), P("u00971")] },
    { en: "What must NOT be used (paper, bone, food…)", ru: "Kin cheezon se mana (kaghaz, haddi, khana…)", pieces: [P("u00973"), P("u00974")] },
    { en: "Use the left hand", ru: "Baayan haath", pieces: [P("u00975"), P("u00976")] },
    { en: "After urine: making sure no drop remains", ru: "Peshab ke baad qatra na reh jaye", pieces: [P("u00981")] },
    { en: "Washing with water: the Mustahab way", ru: "Paani se istinja: mustahab tareeqa", pieces: [P("u00982"), P("u00983"), P("u00984"), P("u00985"), P("u00987")] },
  ],
  stages: [
    { en: "Manners in the toilet", ru: "Bait-ul-khala ke aadab", start: "u00958" },
    { en: "Istinja with Dheela", ru: "Dheele se istinja", start: "u00967" },
    { en: "Hand & Mustahab method", ru: "Haath aur mustahab tareeqa", start: "u00975" },
    { en: "Washing with water", ru: "Paani se dhona", start: "u00982" },
  ],
};

const WATER: Guide = {
  kind: "rules",
  steps: [
    { en: "Which water is valid for Wudu/Ghusl", ru: "Kis paani se wuzu/ghusl jaiz", pieces: [P("u00442"), P("u00443"), P("u00445")] },
    { en: "Flowing water", ru: "Behta paani", pieces: [P("u00446"), P("u00448"), P("u00449")] },
    { en: "Big tank (10×10) vs small", ru: "Bara hauz (deh dar deh) aur chhota", pieces: [P("u00451"), P("u00453"), P("u00454")] },
    { en: "Used water (Musta'mal)", ru: "Musta'mal paani", pieces: [P("u00462"), P("u00463"), P("u00465")] },
    { en: "When impurity changes taste/smell/colour", ru: "Najasat se maza/bu/rang badal jaye", pieces: [P("u00472")] },
    { en: "Wells: what makes them impure & how much to draw", ru: "Kuwan: kab napak aur kitne dol", pieces: [P("u00473"), P("u00478"), P("u00479"), P("u00483"), P("u00484")] },
    { en: "Leftover water (Jhoota)", ru: "Jhoota paani", pieces: [P("u00515"), P("u00519")] },
  ],
  stages: [
    { en: "Kinds of water", ru: "Paani ki qismen", start: "u00442" },
    { en: "Big & small tanks", ru: "Bare aur chhote hauz", start: "u00451" },
    { en: "Used & mixed water", ru: "Musta'mal aur mila paani", start: "u00462" },
    { en: "Wells", ru: "Kuwen", start: "u00473" },
    { en: "Leftovers (Jhoota)", ru: "Jhoota", start: "u00515" },
  ],
};

const NAJASAT: Guide = {
  kind: "rules",
  steps: [
    { en: "Heavy (Ghaliza) impurity: how much is excused", ru: "Najasat-e-ghaliza: kitni maaf", pieces: [P("u00816"), P("u00817")] },
    { en: "Light (Khafifa) impurity", ru: "Najasat-e-khafifa", pieces: [P("u00819")] },
    { en: "Which things are impure", ru: "Kaun si cheezen napak", pieces: [P("u00821"), P("u00825"), P("u00827"), P("u00831")] },
    { en: "Everyday doubts: splashes, wet ground, flies", ru: "Rozmarra shak: chheente, geeli zameen, makhiyan", pieces: [P("u00839"), P("u00851"), P("u00859"), P("u00861")] },
    { en: "How to wash: three times & wring", ru: "Dhone ka tareeqa: teen baar aur nichorna", pieces: [P("u00879"), P("u00883"), P("u00889")] },
    { en: "Other ways things become pure (rubbing, drying)", ru: "Pak hone ke aur tareeqe (malna, sookhna)", pieces: [P("u00903"), P("u00909"), P("u00911"), P("u00923")] },
  ],
  stages: [
    { en: "Ghaliza & Khafifa", ru: "Ghaliza aur khafifa", start: "u00816" },
    { en: "Which things are impure", ru: "Napak cheezen", start: "u00821" },
    { en: "Daily cases & doubts", ru: "Rozmarra masail", start: "u00839" },
    { en: "Things that become pure by change", ru: "Badal kar pak hone wali cheezen", start: "u00872" },
    { en: "Washing", ru: "Dhona", start: "u00879" },
    { en: "Rubbing, drying & other ways", ru: "Malna, sookhna, digar tareeqe", start: "u00903" },
  ],
};

const HAYZ: Guide = {
  kind: "rules",
  steps: [
    { en: "What Haiz is", ru: "Haiz kya hai", pieces: [P("u00709")] },
    { en: "Minimum & maximum days", ru: "Kam se kam aur ziyada muddat", pieces: [P("u00710"), P("u00712"), P("u00714")] },
    { en: "Nifas (after childbirth)", ru: "Nifas (wiladat ke baad)", pieces: [P("u00735"), P("u00736")] },
    { en: "What is not allowed: Quran, Masjid", ru: "Kya mana: Quran, masjid", pieces: [P("u00747"), P("u00748"), P("u00750"), P("u00754"), P("u00756")] },
    { en: "Salah & Roza in this state", ru: "Is haalat mein namaz aur roza", pieces: [P("u00760"), P("u00762")] },
    { en: "When it stops: Ghusl & prayer", ru: "Band hone par ghusl aur namaz", pieces: [P("u00766"), P("u00768"), P("u00770")] },
    { en: "Husband & wife", ru: "Miyan biwi", pieces: [P("u00776"), P("u00778"), P("u00782"), P("u00784")] },
  ],
  stages: [
    { en: "Haiz: definition & duration", ru: "Haiz: tareef aur muddat", start: "u00709" },
    { en: "Nifas", ru: "Nifas", start: "u00735" },
    { en: "Rules during Haiz & Nifas", ru: "Haiz o nifas ke ahkaam", start: "u00747" },
  ],
};

const ISTIHAZA: Guide = {
  kind: "rules",
  steps: [
    { en: "Salah & Roza are not excused", ru: "Namaz aur roza maaf nahin", pieces: [P("u00792")] },
    { en: "Who counts as Ma'zoor (excused)", ru: "Ma'zoor kaun", pieces: [P("u00794"), P("u00796")] },
    { en: "Wudu of the Ma'zoor", ru: "Ma'zoor ka wuzu", pieces: [P("u00798"), P("u00800"), P("u00802")] },
    { en: "Clothes of the Ma'zoor", ru: "Ma'zoor ke kapre", pieces: [P("u00806")] },
  ],
  stages: [
    { en: "Istihaza & the Ma'zoor", ru: "Istihaza aur ma'zoor", start: "u00792" },
    { en: "Wudu & clothes of the Ma'zoor", ru: "Ma'zoor ka wuzu aur kapre", start: "u00798" },
  ],
};

export const TAHARAH_GUIDES: Record<string, Guide> = {
  masah_khuff: MASAH_KHUFF, istinja: ISTINJA, water_rules: WATER, najasat: NAJASAT, hayz: HAYZ, istihaza: ISTIHAZA,
};
