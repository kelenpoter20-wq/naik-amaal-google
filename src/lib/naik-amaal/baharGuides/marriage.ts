// Batch 6 — Marriage & family. Labels are app notes; pieces are exact whole book units.
import type { Guide, Piece } from "../baharGuides";

const S = (n: number) => `u${String(n).padStart(5, "0")}`;
const U = (...nums: number[]): Piece[] => nums.map((n) => ({ id: S(n) }));
const g = (kind: Guide["kind"], steps: [string, string, number[]][], stages: [string, string, number][], hadithByStage = false): Guide => ({
  kind,
  steps: steps.map(([en, ru, ids]) => ({ en, ru, pieces: U(...ids) })),
  stages: stages.map(([en, ru, n]) => ({ en, ru, start: S(n) })),
  ...(hadithByStage ? { hadithByStage: true } : {}),
});

export const MARRIAGE_GUIDES: Record<string, Guide> = {
  nikah: g("act", [
    ["Nikah: the Quran's command", "Nikah: Quran ka hukm", [4453]],
    ["When Nikah is Sunnat, Wajib or Farz", "Nikah kab sunnat, wajib, farz", [4471, 4472, 4473, 4474]],
    ["Mustahab things: openly, in the Masjid, on Friday", "Mustahab: elaan, masjid, Juma", [4476]],
    ["Choosing a spouse: Deen & character", "Rishta chunna: deen aur akhlaq", [4477, 4478]],
    ["Ijab & Qubool — the exact words", "Ijab o qubool — alfaaz", [4479, 4480, 4486]],
    ["Proposal (Mangni) is not Nikah", "Mangni nikah nahin", [4491, 4492]],
    ["Witnesses: who counts", "Gawah: kaun mo'tabar", [4515, 4519]],
    ["Who can never be married (Muharramat)", "Kin se nikah haram (muharramat)", [4534, 4539, 4543]],
    ["Hurmat-e-Musaharat (in-law prohibition)", "Hurmat-e-musaharat", [4551, 4555, 4559]],
    ["Not two sisters together; max four wives", "Do behnen saath nahin; chaar se zyada nahin", [4567, 4607]],
    ["Milk relations (Raza'at): 2 years", "Doodh ka rishta: 2 saal", [4615, 4616, 4631]],
    ["The Wali (guardian) — order of guardians", "Wali — tarteeb", [4648, 4649, 4651]],
    ["An adult woman's consent is required", "Baligha ki raza zaroori", [4679, 4683]],
    ["Kufu (compatibility): the 6 things", "Kufu: 6 cheezen", [4704, 4705, 4721]],
  ], [
    ["What Nikah is & its words", "Nikah aur alfaaz", 4453],
    ["Prohibited women", "Muharramat", 4534],
    ["Milk relations", "Raza'at", 4615],
    ["The Wali", "Wali", 4648],
    ["Kufu", "Kufu", 4704],
  ], true),
  nikah_mahr: g("rules", [
    ["Agent (Wakeel) for Nikah", "Nikah ka wakeel", [4728, 4729, 4744]],
    ["Mahr: the Quran's command", "Mahr: Quran ka hukm", [4757]],
    ["Minimum Mahr: 10 Dirham", "Kam se kam mahr: 10 dirham", [4763, 4765]],
    ["Divorce before Khalwat: half the Mahr", "Khalwat se pehle talaq: aadha mahr", [4773, 4785]],
    ["The wife may forgive Mahr", "Biwi mahr maaf kar sakti", [4777]],
    ["Mahr-e-Misl (family standard)", "Mahr-e-misl", [4789]],
    ["Deferred Mahr & the Nikah-nama", "Mahr-e-mo'ajjal, kabin-nama", [4809, 4813]],
    ["Gifts, Eidi & Jahez: whose property", "Tohfe, eidi, jahez: kis ki milk", [4817, 4821, 4825]],
  ], [["Agency in Nikah", "Wakalat", 4728], ["Mahr", "Mahr", 4757]]),
  nikah_slaves_turns: g("rules", [
    ["Justice between wives: the command", "Biwiyon mein insaaf", [4899]],
    ["Rights in intimacy & turns", "Huqooq aur baari", [4904, 4907]],
    ["Illness & travel", "Beemari aur safar", [4911, 4915]],
    ["Separate homes for co-wives", "Alag makaan", [4919]],
  ], [["Turns between wives", "Baari", 4899]]),
  spouse_rights: g("rules", [["Rights of husband & wife", "Miyan biwi ke huqooq", [4924]]], [["Rights of spouses", "Huqooq-uz-zaujain", 4924]]),
  wedding_customs: g("rules", [
    ["Wedding customs: what the book says", "Shaadi ki rasmen", [4942]],
    ["Women's singing & loud gatherings", "Auraton ka gaana, shor", [4943]],
    ["Immodest gatherings with family", "Be-hayaai ki mehfil", [4944]],
  ], [["Wedding customs", "Shaadi ki rasmen", 4942]]),
  talaq: g("rules", [
    ["Talaq: allowed but disliked without reason", "Talaq: be-wajah mamnoo", [4945, 4954]],
    ["The Sunnah way of giving Talaq", "Talaq ka sunnat tareeqa", [4957]],
    ["Even in jest it happens", "Mazaq mein bhi ho jati", [4961]],
    ["Written Talaq", "Likhi hui talaq", [4973, 4977]],
    ["Clear words (Sarih)", "Sareeh alfaaz", [4980, 4981]],
    ["Three at once to a non-consummated wife", "Ghair madkhula ko teen", [5026]],
    ["Kinayah (indirect) words need intention", "Kinaya alfaaz mein niyyat", [5044, 5045, 5047]],
    ["Giving her the choice (Tafweez)", "Ikhtiyar dena (tafweez)", [5071, 5087]],
    ["Conditional Talaq (Ta'leeq)", "Shart par talaq", [5131, 5132]],
  ], [["Talaq & clear words", "Talaq aur sareeh", 4945], ["Kinayah & Tafweez", "Kinaya aur tafweez", 5044], ["Conditional Talaq", "Ta'leeq", 5131]], true),
  talaq_rest: g("rules", [
    ["Saying 'In sha Allah' with Talaq", "Talaq ke saath In sha Allah", [5170, 5171, 5174]],
    ["Talaq by a terminally ill man", "Mareez ki talaq", [5191]],
    ["Ruju' (taking back) after Raj'i Talaq", "Ruju' — talaq-e-raj'i ke baad", [5222, 5224, 5231, 5239]],
    ["After three Talaqs: Halalah", "Teen talaq ke baad: halala", [5263]],
    ["Ila (oath to stay away)", "Ila", [5285, 5286]],
    ["Khula: the wife gives up for separation", "Khula", [5340, 5342, 5344]],
    ["Zihar & its Kaffarah", "Zihar aur kaffara", [5401, 5402, 5423, 5425, 5441]],
    ["Li'an (accusation between spouses)", "Li'an", [5459, 5465]],
  ], [["Istithna", "Istisna", 5170], ["Ill man's Talaq", "Mareez", 5191], ["Ruju'", "Ruju'", 5222], ["Ila", "Ila", 5285], ["Khula", "Khula", 5340], ["Zihar", "Zihar", 5401], ["Kaffarah", "Kaffara", 5423], ["Li'an", "Li'an", 5459]], true),
  impotence: g("rules", [
    ["Who is 'Innin'", "Innin kaun", [5498, 5499]],
    ["One-year wait & the Qazi's separation", "Ek saal ki muhlat, qazi ki tafreeq", [5502, 5514]],
  ], [["Impotence", "Innin", 5498]]),
  iddat_nafaqa: g("rules", [
    ["Iddat: what it is", "Iddat kya hai", [5522, 5525]],
    ["Iddat after Talaq: 3 periods", "Talaq ki iddat: 3 haiz", [5528, 5532]],
    ["Pregnant: until birth; widow: 4 months 10 days", "Haamila: wiladat tak; bewa: 4 maah 10 din", [5548]],
    ["Sog (mourning): leaving adornment", "Sog: zeenat chhorna", [5560, 5567, 5570, 5574]],
    ["Staying in the house during Iddat", "Iddat mein ghar mein rehna", [5582, 5590]],
    ["Nafaqa: food, clothing, home", "Nafaqa: khana, kapra, makaan", [5634, 5642, 5643]],
    ["Her medicine; separate living space", "Ilaj; alag rehaish", [5675, 5699]],
    ["Supporting parents & relatives", "Waldain aur rishtedaron ka nafaqa", [5723, 5727, 5735]],
    ["Feeding one's animals", "Jaanwaron ko chaara", [5751]],
  ], [["Iddat", "Iddat", 5522], ["Sog", "Sog", 5560], ["Nafaqa", "Nafaqa", 5634]], true),
  custody: g("rules", [
    ["Lineage: the child belongs to the bed", "Nasab: bachcha bistar wale ka", [5592, 5593]],
    ["Custody: the mother first", "Parwarish: pehle maa", [5611, 5613, 5617]],
    ["Ages: boy till 7, then father", "Umar: ladka 7 tak", [5625]],
  ], [["Lineage", "Nasab", 5592], ["Custody", "Hizanat", 5611]]),
  slave_nikah: g("rules", [
    ["Nikah of slaves (classical)", "Laundi ghulam ka nikah", [4832, 4836]],
    ["Nikah of non-Muslims & on accepting Islam", "Kuffar ka nikah, Islam laane par", [4872, 4887]],
  ], [["Slaves' Nikah", "Ghulamon ka nikah", 4832], ["Non-Muslims' Nikah", "Kuffar ka nikah", 4872]]),
};
