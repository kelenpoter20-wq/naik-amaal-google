"""One-off: split Namaz Ke Ahkam + Islami Behno Ki Namaz (easy modern Urdu) into public/easy-data/,
keyed by the 142 Bahar-e-Shariat topic ids, with pairs resolved to Bahar unit ids / Fatawa record ids.
Text is kept as given except mechanical PDF-spacing fixes in clean() (mirrored + tested in easyNamaz.ts)."""
import json, os, re, glob, collections as C
SRC = "/mnt/user-uploads"
OUT = "public/easy-data"
d = json.load(open(f"{SRC}/urdu_rulings_sorted_with_big_book_pairs.json"))
pm = json.load(open(f"{SRC}/pairing_map_for_next_ai.json"))
units = d["units"]
cats = {c["id"]: c for c in d["category_tree"]}

# ---- Bahar units by page, Fatawa record -> topic
bahar_page = C.defaultdict(list)  # (jild,page) -> [(id, topic, text)]
for f in glob.glob("public/bahar-data/topics/*.json"):
    t = json.load(open(f))
    for u in t["units"]:
        for p in range(u["p0"], u["p1"] + 1):
            bahar_page[(u["jild"], p)].append((u["id"], t["id"], u["text"]))
fatwa_topic = {}
for f in glob.glob("public/fatawa-data/topics/*.json"):
    tid = os.path.basename(f)[:-5]
    for it in json.load(open(f))["items"]:
        fatwa_topic[it["id"]] = tid

def words(s):
    return set(re.sub(r"[\u064B-\u065F\u0670]", "", s or "").split())

CAT_TOPIC = {
    "tahara": "tahara_book_intro", "tahara_book_intro": "tahara_book_intro", "istinja": "istinja",
    "najasat_purification": "najasat", "water_rules": "water_rules", "tayammum": "tayammum",
    "haiz_nifas_istihaza": "hayz", "salah": "salah_overview", "salah_overview": "salah_overview", "salah_times": "salah_overview",
    "cond_waqt": "salah_overview", "azan_iqamat": "azan", "salah_mufsidat": "salah_breakers", "salah_makruhat": "salah_makruhat",
    "salah_sahw": "sajda_sahw", "salah_jamaat": "jamaat", "salah_nawafil": "sunan_nawafil", "salah_qaza": "qaza_salah",
    "salah_janazah": "janaza", "salah_women": "salah_method", "salah_recitation": "salah_method",
}
for c in cats:
    if c.startswith("wudu"): CAT_TOPIC[c] = "wudu"
    if c.startswith("ghusl"): CAT_TOPIC[c] = "ghusl"
    if c.startswith("cond_") and c != "cond_waqt" or c == "salah_conditions": CAT_TOPIC[c] = "salah_conditions"
    if c in ("salah_method", "salah_faraid", "salah_wajibat", "salah_sunan", "salah_mustahabbat", "salah_step_by_step"): CAT_TOPIC[c] = "salah_method"

def topic_for(x, pairs):
    c, t = x["category"], x["text"]
    if c == "haiz_nifas_istihaza" and "استحاض" in t and "حیض" not in t: return "istihaza"
    if c == "salah_special": return "traveller_salah" if re.search(r"مسافر|سفر|قصر", t) else "sick_salah"
    if c == "salah_friday_eid": return "eidain" if "عید" in t else "jumuah"
    if c in CAT_TOPIC: return CAT_TOPIC[c]
    for p in pairs:  # other_uncategorised: follow its confident big-book partner
        if p["st"] in ("strong", "partial") and p.get("tp"): return p["tp"]
    return "salah_overview"

HUSBAND = re.compile(r"شوہر|خاوند|جماع|صحبت|ہمبستر|وطی|بیوی")
FEMALE_CATS = {"haiz_nifas_istihaza", "salah_women"}
WOMEN_TOPICS = {"hayz", "istihaza"}

def resolve(x, pm_entry):
    out, seen = [], set()
    exc = {p["doc_id"]: p.get("excerpt", "") for p in x["pairs"]}
    for p in (pm_entry or {}).get("place_beside", []):
        st = {"cited_only": "cited"}.get(p["strength"], p["strength"])
        if p["source"] == "fatawa":
            if p["doc_id"] in seen: continue
            seen.add(p["doc_id"]); out.append({"s": "f", "id": p["doc_id"], "tp": fatwa_topic.get(p["doc_id"]), "st": st})
            continue
        m = re.match(r"j(\d+)-p(\d+)", p["doc_id"])
        if not m: continue
        cand = bahar_page.get((int(m[1]), int(m[2])), [])
        if not cand: continue
        w = words(exc.get(p["doc_id"], ""))
        best = max(cand, key=lambda c: len(w & words(c[2]))) if w else cand[0]
        if best[0] in seen: continue
        seen.add(best[0]); out.append({"s": "b", "id": best[0], "tp": best[1], "st": st, "pg": p["doc_id"]})
    return out

pmap = {e["ruling_uid"]: e for e in pm["pairs"]}
# ---- Batch 2: Farz Uloom Sikhiye (F), Kufriya Kalmaat (K), Bunyadi Aqaid (A)
d2 = json.load(open(f"{SRC}/batch2_urdu_rulings_sorted_with_big_book_pairs.json"))
pm2 = json.load(open(f"{SRC}/batch2_pairing_map_for_next_ai.json"))
pmap.update({e["ruling_uid"]: e for e in pm2["pairs"]})
for c in d2["category_tree"]: cats.setdefault(c["id"], c)
B2CODE = {"Farz": "F", "Kufriya": "K", "Bunyadi": "A"}
for x in d2["units"]:
    x["_b"] = B2CODE[x["book"].split()[0]]
    x["page"] = x["printed_page"] or x["pdf_page"]; x["page_end"] = x["printed_page"] or x["pdf_page_end"]
    x["_pdf"] = x["printed_page"] is None
    x["kind"] = "ruling" if x.get("question") else "x"
units = units + d2["units"]

def ns(t): return re.sub(r"[\u064B-\u065F\u0670\s]", "", t or "")
def kw(t, rules, default):
    for rx, tp in rules:
        if re.search(rx, t): return tp
    return default
def pair_or(pairs, default):
    for p in pairs:
        if p["st"] in ("strong", "partial") and p.get("tp"): return p["tp"]
    return default

# ---- Batch 3: Zakat (Z), Mukhtasar Fatawa (M), Islami Shadi (S), Huqooq (H), Roza o I'tikaf (R), Halal Kamai (L)
d3 = json.load(open(f"{SRC}/batch3_urdu_rulings_sorted_with_big_book_pairs.json"))
pm3 = json.load(open(f"{SRC}/batch3_pairing_map_for_next_ai.json"))
pmap.update({e["ruling_uid"]: e for e in pm3["pairs"]})
for c in d3["category_tree"]: cats.setdefault(c["id"], c)
B3CODE = {"Fatawa Ahle Sunnat: Ahkam-e-Zakat": "Z", "Mukhtasar Fatawa Ahle Sunnat": "M", "Islami Shadi": "S",
          "Huqooq Ke Mutaliq Aham Maloomat": "H", "Fatawa Ahle Sunnat: Ahkam-e-Roza o Itikaf": "R", "Halal Tariqay Se Kamane Ke Madani Phool": "L"}
NEWF = re.compile(r"فتو\S{0,3}\d+|کیافرماتےہیں|مجلسافتاء|دارالافتاء")
MARKS = r"[\s\u064B-\u065F\u0670\u06D6-\u06ED]*"
JAWAB = re.compile(MARKS.join("الجواب"))
def unum(u): return int(re.sub(r"\D", "", u))
b3 = sorted(d3["units"], key=lambda x: (x["book"], unum(x["uid"])))
merged, n_in = [], 0
for x in b3:
    n_in += 1
    prev = merged[-1] if merged else None
    if prev and prev["book"] == x["book"] and prev["category"] == x["category"] and unum(x["uid"]) == unum(prev["_last"]) + 1 \
       and not NEWF.search(ns(x["text"][:250])) and len(prev["text"]) + len(x["text"]) < 6000:
        prev["text"] += "\n" + x["text"]; prev["_m"].append(x["uid"]); prev["_last"] = x["uid"]
        prev["pdf_page_end"] = x["pdf_page_end"]; prev["pairs"] = prev["pairs"] + x["pairs"]
        if x.get("printed_page"): prev["_pp_end"] = x["printed_page"]
        continue
    y = dict(x); y["_m"] = []; y["_last"] = x["uid"]; merged.append(y)
for x in merged:
    x["_b"] = B3CODE[x["book"]]; pp = x.get("printed_page")
    x["page"] = pp or x["pdf_page"]; x["page_end"] = (x.get("_pp_end") or pp) if pp else x["pdf_page_end"]
    x["_pdf"] = pp is None; x["kind"] = "ruling"; x["_b3"] = 1
    m = JAWAB.search(x["text"])
    if m and m.start() > 30:
        x["question"] = x["text"][:m.start()]; x["text"] = x["text"][m.start():]
        assert x["question"] + x["text"] == x["question"] + x["text"]
assert n_in == 4782 and sum(1 + len(x["_m"]) for x in merged) == 4782
units = units + merged

# ---- Batch 4: retain each supplied piece independently (no guessed continuation merges).
d4 = json.load(open(f"{SRC}/batch4_urdu_rulings_sorted_with_big_book_pairs.json"))
pm4 = json.load(open(f"{SRC}/batch4_pairing_map_for_next_ai.json"))
pmap.update({e["ruling_uid"]: e for e in pm4["pairs"]})
for c in d4["category_tree"]: cats.setdefault(c["id"], c)
B4CODE = {"Mayyit Ke Ahkaam": "D", "Rafiq-ul-Haramain": "P", "Usool-e-Wirasat": "W", "Zahiri Gunahon Ki Malomat": "G"}
for original in d4["units"]:
    x = dict(original)
    x["_b"] = B4CODE[x["book"]]; x["_b4"] = 1
    x["page"] = x["printed_page"] or x["pdf_page"]
    # A printed start page does not establish a printed end page.
    x["page_end"] = x["page"] if x["printed_page"] else x["pdf_page_end"]
    x["_pdf"] = x["printed_page"] is None; x["kind"] = "ruling"
    units.append(x)

def topic_b4(c, t, heading, pr):
    txt = ns((heading or "") + " " + t[:500])
    if c == "mayyit_wasiyyat":
        return kw(txt, [(r"میراث|وراثت|ورثا|وارث", "inheritance")], "wasiyyat")
    if c == "mayyit_iddat": return "iddat_nafaqa"
    if c == "mayyit_isal_sawab": return "graves_isal"
    if c.startswith("mayyit_"): return "janaza"
    if c.startswith("wirasat_"):
        return "wasiyyat" if re.search(r"وصیت", ns(heading)) and not re.search(r"میراث|وراثت", ns(heading)) else "inheritance"
    m = {"hajj_dam_jinayat": "hajj_violations", "hajj_madina_ziyarat": "hajj_misc", "hajj_travel_tips": "safar_adab",
         "gunah_kufr_shirk_deen": "iman_kufr", "gunah_nazar_pardah": "nazar_satr", "gunah_zulm_huquq": "hasad_zulm_gussa"}
    if c in m: return m[c]
    if c.startswith("hajj_"):
        return kw(ns(heading), [(r"حجبدل|حجبَدَل|حج.*بدل", "hajj_misc"), (r"قران|تمتع|افراد", "hajj_kinds")], "hajj_core")
    if c == "gunah_zaban": return kw(txt, [(r"جھوٹ", "jhoot")], "zaban_ghibat")
    if c == "gunah_haram_mal": return kw(txt, [(r"سود|ربا", "riba"), (r"غصب|چوری|رشوت", "ghasb")], "kasb")
    if c == "gunah_tark_ibadat": return kw(txt, [(r"زکو|زکا", "zakat"), (r"روزہ|روزے", "roza"), (r"نماز", "salah_overview")], "adab_daily")
    if c == "gunah_misc": return pair_or(pr, kw(txt, [(r"کفر|شرک|بدمذہب", "iman_kufr"), (r"قرآن|قران", "adab_buying_quran"), (r"والدین|ماںباپ", "family_ties"), (r"جھوٹ", "jhoot")], "hasad_zulm_gussa"))
    raise ValueError(f"Unmapped Batch 4 category: {c}")

def topic_b3(c, t, pr):
    if c.startswith("zakat_"): return kw(ns(t), [(r"صدقہفطر|صدقۂفطر|فطرہ|فطرانہ", "sadaqa_fitr")], "zakat")
    m = {"sawm_niyyat_sehri_iftar": "suhoor_iftar", "sawm_mufsidat_kaffara": "roza", "sawm_makruhat_mubahat": "roza_makruhat",
         "sawm_fidya_uzr": "roza", "itikaf": "itikaf", "huquq_allah": "adab_daily", "huquq_nabi": "aqaid_nubuwwat",
         "huquq_walidain": "family_ties", "huquq_zaujain": "spouse_rights", "huquq_aulad": "family_ties",
         "huquq_rishtedar_padosi": "family_ties", "huquq_muslim_general": "friends", "shadi_rishta": "nikah",
         "shadi_mehr_jahez": "nikah_mahr", "shadi_walima_rasmen": "wedding_customs", "shadi_spouse_rights": "spouse_rights"}
    if c in m: return m[c]
    if c == "sawm_misc": return kw(ns(t), [(r"منت|نذر", "roza_mannat"), (r"تراویح", "taraweeh")], "roza")
    if c == "halal_earning": return kw(ns(t), [(r"سود|ربا", "riba")], "kasb")
    if c == "huquq_misc": return pair_or(pr, "family_ties")
    if c == "shadi_misc": return pair_or(pr, "nikah")
    if c in ("fatawa_misc", "other_uncategorised"):
        return pair_or(pr, kw(ns(t), [(r"زکوٰۃ|زکاۃ|زکوۃ", "zakat"), (r"روزہ|روزے", "roza"), (r"نکاح", "nikah"), (r"طلاق", "talaq"),
            (r"وضو", "wudu"), (r"غسل", "ghusl"), (r"نماز", "salah_overview"), (r"مسجد", "masjid_rules"), (r"قربانی", "zibah_qurbani"),
            (r"خریدوفروخت|بیچ|کاروبار", "trade_basics"), (r"میت|قبر|جنازہ", "janaza")], "adab_daily"))
    return None
# Every piece goes into an existing Bahar chapter; book themes become sub-categories there (never own sections).
def topic_b2(c, t, pr):
    if c.startswith("kufr_"): return "iman_kufr"
    if c == "mamolat_bayat_pir" or c == "mamolat_tawassul": return "wilayat"
    if c in ("mamolat_fatiha_isal", "mamolat_ziyarat_urs"): return "graves_isal"
    if c in ("mamolat_milad", "mamolat_naat_salam"): return "aqaid_nubuwwat"
    if c == "mamolat_misc": return kw(ns(t), [(r"قبر|مزار|عرس|فاتح|ایصال|ختم", "graves_isal"), (r"ولی|اولیا|پیر|مرید|بیعت|وسیل|غوث", "wilayat")], "aqaid_nubuwwat")
    if c == "muntakhab_ayaat": return kw(ns(t), [(r"جمع|خطب", "jumuah"), (r"علم", "ilm"), (r"نماز|مسجد", "salah_overview")], "adab_buying_quran")
    m = {"aqaid_allah": "aqaid_allah", "aqaid_taqdeer": "aqaid_allah", "aqaid_risalat": "aqaid_nubuwwat", "aqaid_malaika_kutub": "aqaid_angels",
         "aqaid_iman_kufr": "iman_kufr", "ibadat_hajj_umrah": "hajj_core", "muamalat_nikah": "nikah", "muamalat_huquq": "family_ties",
         "munjiyat_misc": "character_haya"}
    if c in m: return m[c]
    if c == "aqaid_akhirat": return kw(t, [(r"قبر|برزخ", "aqaid_barzakh"), (r"جنت", "aqaid_jannat"), (r"جہنم|دوزخ", "aqaid_dozakh")], "aqaid_hashr")
    if c == "aqaid_sahaba_awliya": return kw(t, [(r"ولی|اولیا|اولیاء|ولایت", "wilayat")], "imamat")
    if c == "aqaid_misc": return pair_or(pr, "iman_kufr")
    if c == "ibadat_zakat": return kw(t, [(r"فطر", "sadaqa_fitr")], "zakat")
    if c == "ibadat_sawm": return kw(t, [(r"اعتکاف", "itikaf"), (r"سحری|افطار", "suhoor_iftar")], "roza")
    if c == "ibadat_qurbani": return kw(t, [(r"عقیق", "aqiqa")], "zibah_qurbani")
    if c == "ibadat_quran_dua_zikr": return "adab_buying_quran"
    if c == "ibadat_misc": return pair_or(pr, "adab_daily")
    if c == "muamalat_business": return kw(t, [(r"سود|ربا|رِبا", "riba"), (r"قرض", "qard"), (r"کرای|اجار|ملازم|اجیر", "ijara")], "trade_basics")
    if c == "muamalat_talaq": return kw(t, [(r"عدت|عِدّت", "iddat_nafaqa"), (r"خلع|خُلع", "talaq_rest")], "talaq")
    if c == "muamalat_wirasat": return kw(t, [(r"وصیت", "wasiyyat")], "inheritance")
    if c == "muamalat_misc": return pair_or(pr, "kasb")
    if c == "muhlikat_misc": return kw(t, [(r"ریا|دکھاو", "riya"), (r"غیبت|چغل|بہتان|گالی", "zaban_ghibat"), (r"جھوٹ", "jhoot")], "hasad_zulm_gussa")
    return None
SUBS = {
 "hajj_prep_conditions": [("Obligation & permission", r"فرض|اجازت"), ("Hajj-e-Badal", r"بدل"), ("Intention & preparation", r"نیت|اخلاص|تیار")],
 "hajj_ihram_miqat": [("Miqat & entering Ihram", r"میقات|نیت|احرامباندھ"), ("Talbiyah", r"تلبی|لبیک"), ("Clothing", r"کپڑ|لباس|سلے"), ("Forbidden acts in Ihram", r"حرام|ممنوع|خوشبو|بال|ناخن")],
 "hajj_umrah_method": [("Women's pilgrimage questions", r"حائض|حیض|نفاس|عورت"), ("Tawaf", r"طواف|چکر"), ("Sa'i", r"سعی|صفا|مروہ"), ("Halq & Taqsir", r"حلق|تقصیر|بال"), ("Zamzam", r"زمزم"), ("Umrah", r"عمرہ")],
 "hajj_days": [("Mina & days of Hajj", r"منی|ایام"), ("Arafat", r"عرفات|عرفہ"), ("Muzdalifah", r"مزدلف"), ("Rami", r"رمی|کنکری|جمر"), ("Qurbani & Hady", r"قربانی|ہدی"), ("Tawaf-e-Ziyarat", r"طواف|زیارت")],
 "mayyit_ghusl": [("Who washes the deceased", r"عورت|شوہر|بیوی|بچ|غسلدینےوال"), ("Method of washing", r"طریق|نہلا|پانی|صابن"), ("Special circumstances", r"شہید|زخم|جل|خون")],
 "mayyit_namaz_janazah": [("Leading & joining the prayer", r"امام|مقتدی|مسبوق|تکبیررہ"), ("Method & duas", r"طریق|دعا|تکبیر"), ("Funeral procession", r"ساتھ|جنازہاٹھ|لےجان"), ("Who is prayed for", r"کافر|مسلم|بچ|شہید")],
 "mayyit_dafn_qabr": [("Method of burial", r"دفن|لحد"), ("Duas after burial", r"دعا|تلقین"), ("Grave opening & moving remains", r"کھل|منتقل|ہڈی"), ("Graves & cemetery", r"قبر|قبرستان")],
 "wirasat_basics": [("Estate, debts & burial expenses", r"ترکہ|قرض|تجہیز|تکفین"), ("Conditions & impediments", r"شرائط|موانع|قتل|اختلاف"), ("Heirs", r"وارث|ورثا"), ("Virtues & terminology", r"فضیلت|احادیث|معنی|تعریف")],
 "wirasat_calculation": [("Awl", r"عول"), ("Radd", r"رد"), ("Tashih & denominators", r"تصحیح|مخرج|اصل مسئلہ"), ("Munasakhah", r"مناسخ"), ("Examples & exercises", r"مثال|مشق|سوال")],
 "gunah_zaban": [("Lying & false oaths", r"جھوٹ|قسم"), ("Backbiting & slander", r"غیبت|بہتان|چغل"), ("Abuse & hurtful names", r"گالی|برےنام|لعنت")],
 "gunah_haram_mal": [("Riba", r"سود|ربا"), ("Theft, bribes & cheating", r"چوری|رشوت|دھوکا"), ("Extravagance", r"اسراف"), ("Haram wealth", r"حرام")],
 "kufr_allah": [("Allah's knowledge, power & will", r"علم|قدرت|چاہ|مرضی"), ("Complaining about fate & justice", r"ظلم|انصاف|تقدیر|قسمت|نصیب"), ("Giving Allah a place or body", r"مکان|آسمان|اوپر|ہاتھ"), ("Careless oaths & 'Allah knows'", r"قسم|جانتاہے|گواہ")],
 "kufr_anbiya_sahaba": [("About the Prophets ﷺ", r"نبی|رسول|حضور|سرکار|مصطف|انبیا"), ("About the Sahabah", r"صحاب|صدیق|فاروق|عثمان"), ("About the Ahl-e-Bayt", r"اہلبیت|فاطم|حسین|حسن"), ("About angels", r"فرشت|جبری|ملک"), ("About Awliya", r"ولی|اولیا|غوث"), ("About scholars", r"علما|عالم|مولوی|مفتی")],
 "kufr_quran_deen": [("Calling someone kafir", r"کافرکہ|کافرکہنا|کوکافر"), ("Calling haram halal", r"حرام|حلال"), ("About the Hereafter", r"جنت|دوزخ|جہنم|قیامت|آخرت"), ("About Hadith & Sunnah", r"حدیث|سنت"), ("About Shariah & its rulings", r"شریعت|شرع|فتو"), ("Kufriya books, printing & spreading", r"کمپوز|چھپا|کتاب|پڑھنا|سننا"), ("About the Quran", r"قرآن|قران|آیت|سورت|سورہ"), ("About Islam & Muslims", r"اسلام|مسلمان|دین")],
 "kufr_ibadat_mockery": [("Mocking Salah", r"نماز"), ("Mocking fasting", r"روز"), ("Mocking Hajj & Masjid", r"حج|مسجد|کعب"), ("Mocking Azan", r"اذان"), ("Mocking beard, Imamah & Parda", r"داڑھی|عمام|پرد|برقع"), ("Mocking scholars & knowledge", r"علم|عالم|مولوی|علما")],
 "aqaid_risalat": [("Khatm-e-Nubuwwat", r"خاتم|ختمنبوت|آخریނبی|آخرینبی"), ("Knowledge of the unseen (Ilm-e-Ghaib)", r"غیب"), ("Noor & Bashar", r"نور|بشر"), ("Hazir o Nazir", r"حاضر|ناظر"), ("Miracles (Mu'jizat)", r"معجز"), ("Intercession (Shafa'at)", r"شفاعت"), ("Me'raj", r"معراج"), ("Respect for the Prophet ﷺ", r"ادب|تعظیم|گستاخ|توہین")],
 "aqaid_sahaba_awliya": [("Ahl-e-Bayt", r"اہلبیت|فاطم|حسین|حسن"), ("Khilafat", r"خلاف|خلیف"), ("Sahabah", r"صحاب|صدیق|فاروق|عثمان|معاوی"), ("Awliya & Karamat", r"ولی|اولیا|کرامت|غوث")],
 "aqaid_iman_kufr": [("Deviant sects", r"فرق|وہاب|دیوبند|قادیان|مرزا|رافض|شیع|بدمذہب"), ("Nifaq", r"نفاق|منافق"), ("Kufr & Shirk", r"کفر|شرک|مشرک|کافر"), ("Iman", r"ایمان")],
 "mamolat_bayat_pir": [("Conditions of a true Pir (Jami-ush-Sharait)", r"شرائط|شرطیں|جامع|کامل"), ("Fake & misguided Pirs, common mistakes", r"جعلی|بےعمل|بےنماز|فاسق|ڈھونگ|غلط|ناجائز"), ("Bai'at & being a Murid", r"بیعت|مرید"), ("Silsilah", r"سلسل")],
 "mamolat_milad": [("Proof from Quran & Hadith", r"آیت|حدیث|قرآن"), ("Celebrating & lights", r"جلوس|چراغ|جھنڈ|خوشی|سجاو"), ("Common objections", r"بدعت|اعتراض|ناجائز")],
 "mamolat_misc": [("Proof from Ahadith", r"حدیث|احادیث"), ("Seeing & hearing from afar", r"دورسے|سننے"), ("Ya Rasool Allah & calling for help", r"یارسول|ندا|پکار|مدد")],
 "muhlikat_misc": [("Gheebat", r"غیبت"), ("Chughli", r"چغل"), ("Buhtan (slander)", r"بہتان|تہمت"), ("Lying", r"جھوٹ"), ("Hasad (envy)", r"حسد"), ("Pride (Takabbur)", r"تکبر|غرور|متکبر"), ("Showing off (Riya)", r"ریا|دکھاو"), ("Anger", r"غصہ|غضب"), ("Abuse & cursing", r"گالی|لعنت|فحش"), ("Bad suspicion", r"بدگمان"), ("Oppression", r"ظلم"), ("Mudahanat", r"مداہن"), ("Love of wealth & world", r"دنیا|مال|بخل|حرص")],
 "munjiyat_misc": [("Ikhlas & Niyyat", r"اخلاص|نیت"), ("Tawbah", r"توب"), ("Sabr", r"صبر"), ("Shukr", r"شکر"), ("Tawakkul", r"توکل"), ("Fear & hope", r"خوف|امید|رجا"), ("Humility", r"عاجز|تواضع|انکسار"), ("Zuhd", r"زہد|دنیا"), ("Love for Allah & His Prophet ﷺ", r"محبت")],
 "muamalat_business": [("Riba (interest)", r"سود|ربا"), ("Loans", r"قرض"), ("Rent, wages & employment", r"کرای|اجار|ملازم|اجیر|تنخواہ|مزدور"), ("Defects & cheating", r"عیب|دھوک|ملاوٹ|ناپ|تول"), ("Waqf", r"وقف"), ("Partnership", r"شرکت|شریک"), ("Credit & instalments", r"قسط|ادھار"), ("Gifts", r"ہبہ|تحف")],
 "ibadat_hajj_umrah": [("Ihram & Talbiyah", r"احرام|تلبی|لبیک"), ("Tawaf", r"طواف"), ("Sa'i", r"سعی|صفا|مروہ"), ("Umrah", r"عمر"), ("Days of Hajj (Mina, Arafat, Muzdalifah, Rami)", r"منی|عرفات|عرفہ|مزدلف|رمی"), ("Madinah & Ziyarat", r"مدین|روض|زیارت"), ("Violations & Dam", r"دم|جنای|کفار")],
 "salah_jamaat": [("Imamat (who may lead)", r"امام"), ("Masbuq & Lahiq", r"مسبوق|لاحق"), ("Rows (Saff)", r"صف"), ("Following the Imam", r"اقتد|مقتدی")],
 "salah_nawafil": [("Tahajjud", r"تہجد"), ("Ishraq, Chasht & Awwabin", r"اشراق|چاشت|اوابین"), ("Tarawih", r"تراویح"), ("Sunnat-e-Mu'akkadah", r"سنتمؤکد|سنتموکد|فجرکیسنت"), ("Salat-ut-Tasbih & special Nawafil", r"تسبیح|استخار|حاجت|توبہ")],
 "salah_step_by_step": [("Qiyam & Takbir", r"قیام|تکبیر"), ("Ruku", r"رکوع"), ("Sajdah", r"سجد"), ("Qa'dah & Salam", r"قعد|تشہد|سلام|التحیات")],
 "salah_janazah": [("Ghusl & Kafan", r"غسل|کفن"), ("Method of Janazah Salah", r"تکبیر|دعا|نیت"), ("Burial", r"دفن|قبر"), ("Who leads & who is prayed for", r"ولی|امام|بچ")],
 "shadi_walima_rasmen": [("Music, dhol & dance", r"گان|موسیق|ڈھول|ناچ|رقص|میوزک"), ("Photos & videos", r"تصویر|فوٹو|ویڈیو|مووی"), ("Mehndi, Mayun & customs", r"مہندی|مایوں|رسم|رسوم|سہرا"), ("Walima", r"ولیمہ"), ("Mixing & Parda", r"پردہ|بےپردگی|اختلاط")],
 "shadi_spouse_rights": [("Husband's duties", r"شوہرپر|نفقہ|خرچ"), ("Wife's duties", r"بیوی پر|بیویپر|اطاعت"), ("Disputes & reconciliation", r"جھگڑ|ناراض|صلح"), ("Intimacy", r"جماع|صحبت|ہمبستر")],
 "aqaid_akhirat": [("Grave & Barzakh", r"قبر|برزخ"), ("Signs of Qiyamah", r"علامات|دجال|مہدی|عیسی"), ("Hashr, Mizan & Sirat", r"حشر|میزان|پلصراط|صراط|حساب"), ("Jannah", r"جنت"), ("Jahannam", r"جہنم|دوزخ")],
}
SUBN = {}
def sid(c, k): return f"{c}~{k}"
def subgroup(items):
    """Split big categories into small readable sub-groups (keyword, then book-order parts)."""
    byc = C.defaultdict(list)
    for it in items: byc[it["c"]].append(it)
    for c, its in byc.items():
        anc, x = [], c
        while x and x in cats: anc.insert(0, x); x = cats[x].get("parent")
        for it in its: it["gp"] = list(anc)
        rest = its
        if len(its) > 25 and c in SUBS:
            rest = []
            for it in its:
                txt = ns(it.get("q") or it["t"][:500])
                if re.search(r"تقریظ|پیشلفظ|عرضناشر|عرضمرتب|فہرست", ns(it["t"][:300])): it["gp"].append(sid(c, "i")); SUBN[sid(c, "i")] = "Introduction"; continue
                for k, (lab, rx) in enumerate(SUBS[c]):
                    if re.search(rx, txt): it["gp"].append(sid(c, k)); SUBN[sid(c, k)] = lab; break
                else: rest.append(it)
            if rest and len(rest) < len(its): SUBN[sid(c, "o")] = "Other"; [it["gp"].append(sid(c, "o")) for it in rest]
        # any leaf still too long -> book-order parts of 20
        leaves = C.defaultdict(list)
        for it in its: leaves[it["gp"][-1]].append(it)
        for leaf, li in leaves.items():
            if len(li) <= 30: continue
            for n in range(0, len(li), 20):
                part = li[n:n + 20]; g = f"{leaf}~p{n // 20 + 1}"
                head = " ".join(re.sub(r"[\u064B-\u065F\u0670]", "", (part[0].get("q") or part[0]["t"])).split()[:7])
                SUBN[g] = f"{n // 20 + 1}. {head}…"
                for it in part: it["gp"].append(g)
topics = C.defaultdict(list); links = C.defaultdict(list); search = []
for x in units:
    pr = resolve(x, pmap.get(x["uid"]))
    tp = (x.get("_b4") and topic_b4(x["category"], x["text"], x.get("topic_heading"), pr)) or (x.get("_b3") and topic_b3(x["category"], x["text"], pr)) or (x.get("_b") and topic_b2(x["category"], x["text"], pr)) or topic_for(x, pr)
    if not os.path.isfile(f"public/bahar-data/topics/{tp}.json"): raise ValueError(f"Unknown chapter {tp}: {x['uid']}")
    g = None
    if x["category"] in FEMALE_CATS or tp in WOMEN_TOPICS or (x["category"] == "cond_satr" and x["book"].startswith("Islami")) or (x.get("_b") and x["category"] == "muamalat_nikah" and re.search(r"حیض|نفاس", x["text"])):
        g = "h" if HUSBAND.search(x["text"]) else "f"
    it = {"u": x["uid"], "b": x.get("_b") or ("I" if x["book"].startswith("Islami") else "N"), "p": x["page"], "p1": x.get("page_end") or x["page"],
          "ch": x.get("chapter") or "", "t": x["text"], "k": "r" if x["kind"] == "ruling" else "x", "c": x["category"],
          "s": x["sort_index"], "pr": pr}
    if x["category_confidence"] < 0.5: it["lc"] = 1
    if x.get("_b4"):
        it["ref"] = {"pdf": [x["pdf_page"], x["pdf_page_end"]], "printed": x["printed_page"]}
        if x.get("topic_heading"): it["h"] = x["topic_heading"]
        # Keep damaged share tables accessible but never present them as usable calculations.
        if x["_b"] == "W" and len(re.findall(r"[0-9۰-۹]+", x["text"])) >= 6 and re.search(r"[×÷=⅙⅓½]|اصل مسئلہ|اصلمسئلہ", x["text"]):
            it["qc"] = "chart"; it["lc"] = 1
        if x["category"].startswith("hajj_") and re.search(r"حائض|حیض|نفاس", ns(x.get("topic_heading"))): g = "h" if HUSBAND.search(x["text"]) else "f"
    if x.get("_pdf"): it["pdf"] = 1
    if x.get("_m"): it["m"] = x["_m"]
    if x.get("_b3") and x.get("topic_heading") and not re.search(r"بسم|ب ْس", x["topic_heading"]): it["h"] = x["topic_heading"]
    if x.get("question"): it["q"] = x["question"]; it["qa"] = x.get("qa_id") or x["uid"]
    if g: it["g"] = g
    if x["category"].startswith(("kufr_", "mamolat_")): it["a"] = "teen"
    if x.get("also_in"): it["al"] = [[a["book"].startswith("Islami") and "I" or "N", a["page"]] for a in x["also_in"]]
    topics[tp].append(it)
    for p in pr:
        if p["st"] != "weak": links[p["id"]].append([x["uid"], tp])
    search.append([x["uid"], tp, x["text"][:260], g or ""])

# husband-relevant Haiz pieces are also listed (not moved) in Ghusl so married men can find them
os.makedirs(f"{OUT}/topics", exist_ok=True)
for f in glob.glob(f"{OUT}/topics/*.json"): os.remove(f)
SEE = {"character_haya": [["wilayat", "Pir & Murid, Bai'at"], ["iman_kufr", "Kalimat-e-Kufr"]], "riya": [["character_haya", "Muhlikat & Munjiyat"]], "graves_isal": [["wilayat", "Awliya & Tawassul"]], "wilayat": [["graves_isal", "Fatiha, Isal-e-Sawab & Urs"]]}
order = {c: cats[c]["order"] for c in cats}
idx = {"failed": {**d2["meta"]["pdf_pages_with_failed_generation"], **{k: v for k, v in d3["meta"]["pdf_pages_with_failed_generation"].items() if k != "note"}, **{k: v for k, v in d4["meta"]["pdf_pages_with_failed_generation"].items() if k != "note"}}, "total": len(units) + sum(len(x.get("_m", [])) for x in units), "topics": {}, "cats": {c: {"n": cats[c]["name"], "o": cats[c]["order"]} for c in cats}}
for tp, items in topics.items():
    items.sort(key=lambda i: (order.get(i["c"], 999), i["b"], i["s"]))
    subgroup(items)
    cross = [i["u"] for t2 in WOMEN_TOPICS for i in topics.get(t2, []) if i.get("g") == "h"] if tp == "ghusl" else []
    json.dump({"items": items, "cross": cross, **({"see": SEE[tp]} if tp in SEE else {})}, open(f"{OUT}/topics/{tp}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    idx["topics"][tp] = len(items)
if "ghusl" not in topics: raise SystemExit("ghusl missing")
# cross items need their bodies inside ghusl file
g = json.load(open(f"{OUT}/topics/ghusl.json"))
g["crossItems"] = [i for t2 in WOMEN_TOPICS for i in topics.get(t2, []) if i.get("g") == "h"]
json.dump(g, open(f"{OUT}/topics/ghusl.json", "w"), ensure_ascii=False, separators=(",", ":"))
for k, v in SUBN.items(): idx["cats"][k] = {"n": v, "o": 0}
for c in idx["cats"].values(): c["n"] = re.sub(r"^(Kufr|Mamolat|Aqaid|Wudu|Ghusl|Salah|Mu'amalat|Muhlikat|Munjiyat|Ibadat|Condition) – ", "", c["n"])
json.dump(idx, open(f"{OUT}/index.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(links, open(f"{OUT}/links.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump(search, open(f"{OUT}/search.json", "w"), ensure_ascii=False, separators=(",", ":"))
import hashlib
b4items = {it["u"]: (tp, it) for tp, its in topics.items() for it in its if it["b"] in B4CODE.values()}
assert len(b4items) == 3128
audit = {"batch": 4, "total": 3128, "books": dict(C.Counter(x["book"] for x in d4["units"])),
         "missing": d4["meta"]["pdf_pages_with_failed_generation"], "limits": d4["meta"]["known_limits"],
         "uncertain": [u for u, (_, it) in b4items.items() if it.get("lc")],
         "charts": [u for u, (_, it) in b4items.items() if it.get("qc")],
         "weak": [u for u, (_, it) in b4items.items() if any(p["st"] == "weak" for p in it["pr"])],
         "unresolved": [[u, p["id"]] for u, (_, it) in b4items.items() for p in it["pr"] if not p.get("tp")],
         "source": {x["uid"]: {"sha256": hashlib.sha256(x["text"].encode()).hexdigest(), "pdf": [x["pdf_page"], x["pdf_page_end"]], "printed": x["printed_page"]} for x in d4["units"]}}
json.dump(audit, open(f"{OUT}/batch4-audit.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("Batch 4", {k: len(audit[k]) for k in ["uncertain", "charts", "weak", "unresolved"]})
print({k: v for k, v in idx["topics"].items()}, sum(idx["topics"].values()), "links", len(links), "husband", len(g["crossItems"]))
print(C.Counter(i.get("g") for its in topics.values() for i in its))
