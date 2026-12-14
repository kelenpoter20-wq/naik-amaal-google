"""One-off: Mirat-ul-Manajih (Sharh Mishkat) Vol 1 -> public/mirat-data/.
Text is never edited: each shown text is an exact suffix of urdu_full_text (scrambled Arabic matn prefix
dropped), split at one offset into translation | sharh. Usage: python3 scripts/build-mirat-data.py <sorted.json>"""
import json, re, sys, os, collections
SRCS = sys.argv[1:] or [f"/mnt/user-uploads/hadith_vol{v}_FINAL_sorted_with_redundancy_flags.json" for v in range(1, 9)]
OUT = "public/mirat-data"
# category -> (bahar topic, stage order, stage en, stage roman-ur). Stage order follows the act's lifecycle:
# virtues -> when required -> conditions -> method/sunnahs -> what breaks it -> excuses -> warnings.
MAP = {
 "tahara_book_intro": ("wudu", 0, "Virtues of purity & Wudu", "Taharat o wuzu ke fazail"),
 "wudu_sunan": ("wudu", 2, "How to do Wudu & its Sunnahs", "Wuzu ka tareeqa aur sunnatein"),
 "wudu_miswak": ("wudu", 3, "Miswak", "Miswak"),
 "wudu_invalidators": ("wudu", 4, "What breaks Wudu", "Kin cheezon se wuzu toot-ta hai"),
 "wudu_mash_khuffain": ("masah_khuff", 0, "Masah on leather socks", "Mozon par masah"),
 "istinja": ("istinja", 0, "Istinja & toilet etiquette", "Istinja aur bait-ul-khala ke adaab"),
 "najasat_purification": ("najasat", 0, "Impurities & cleaning them", "Najasat aur paak karna"),
 "water_rules": ("water_rules", 0, "Water rulings", "Pani ke ahkam"),
 "ghusl_when_obligatory": ("ghusl", 1, "When Ghusl becomes Fard", "Ghusl kab farz hota hai"),
 "ghusl_sunan_mustahab": ("ghusl", 2, "Sunnah & recommended Ghusl", "Sunnat o mustahab ghusl"),
 "ghusl_misc": ("ghusl", 3, "Method & other matters", "Tareeqa aur deegar masail"),
 "tayammum": ("tayammum", 0, "Tayammum", "Tayammum"),
 "haiz_nifas_istihaza": ("hayz", 0, "Haiz, Nifas & Istihaza", "Haiz, nifas, istihaza"),
 "salah_overview": ("salah_overview", 0, "Importance & virtues of Salah", "Namaz ki ahmiyat o fazilat"),
 "salah_times": ("salah_overview", 1, "Prayer times", "Namaz ke auqaat"),
 "azan_iqamat": ("azan", 0, "Azan & Iqamat", "Azan o iqamat"),
 "salah_conditions": ("salah_conditions", 0, "Conditions of Salah", "Namaz ki sharait"),
 "cond_satr": ("salah_conditions", 1, "Covering (Satr) & clothing", "Satr aur libas"),
 "salah_masajid": ("masjid_rules", 0, "Masjids & places of prayer", "Masajid aur namaz ki jagah"),
 "hadith_kitab_iman": ("iman_kufr", 0, "What Iman & Islam are", "Iman o Islam kya hai"),
 "aqaid_iman_kufr": ("iman_kufr", 1, "Iman, Kufr & Nifaq", "Iman, kufr aur nifaq"),
 "aqaid_itisam_sunnah": ("iman_kufr", 2, "Holding firm to the Quran & Sunnah", "Kitab o sunnat ko mazboot pakadna"),
 "aqaid_taqdeer": ("aqaid_allah", 0, "Taqdeer (Destiny)", "Taqdeer"),
 "aqaid_akhirat": ("aqaid_barzakh", 0, "Grave & Hereafter", "Qabr aur aakhirat"),
 "ilm_deen": ("ilm", 0, "Seeking religious knowledge", "Ilm-e-deen"),
 "muhlikat_misc": ("hasad_zulm_gussa", 0, "Major sins (Kabair)", "Kabeera gunah"),
 # Volume 2
 "salah_times": ("salah_overview", 2, "Forbidden times", "Mamnu auqaat"),
 "salah_step_by_step": ("salah_method", 0, "How the Prophet prayed", "Namaz ka tareeqa"),
 "salah_recitation": ("salah_method", 1, "Recitation in Salah", "Namaz mein qirat"),
 "salah_ruku": ("salah_method", 2, "Ruku", "Ruku"),
 "salah_sajdah": ("salah_method", 3, "Sajdah", "Sajdah"),
 "salah_tashahhud": ("salah_method", 4, "Tashahhud", "Tashahhud"),
 "salah_dua_tashahhud": ("salah_method", 5, "Dua in Tashahhud", "Tashahhud mein dua"),
 "salah_durood": ("durood", 0, "Durood Shareef", "Durood shareef"),
 "salah_after_dhikr": ("post_salah_dhikr", 0, "Dhikr after Salah", "Namaz ke baad zikr"),
 "salah_mufsidat": ("salah_breakers", 0, "What is not allowed in Salah", "Namaz mein kya jaiz nahi"),
 "salah_sutra": ("salah_makruhat", 0, "Sutra", "Sutra"),
 "salah_sahw": ("sajda_sahw", 0, "Sajda-e-Sahw", "Sajda-e-sahw"),
 "salah_jamaat": ("jamaat", 0, "Jamaat & Imamat", "Jamaat aur imamat"),
 "salah_nawafil": ("sunan_nawafil", 0, "Sunnahs & Nawafil", "Sunnatein aur nawafil"),
 "salah_friday_eid": ("jumuah", 0, "Jumuah", "Jumuah"),
 "salah_occasional": ("eclipse_istisqa_khauf", 0, "Eclipse, rain & wind", "Grahan, barish, hawa"),
 "salah_special": ("traveller_salah", 0, "Traveller's Salah", "Musafir ki namaz"),
 "mayyit_marid_ayadat": ("janaza", 0, "Visiting the sick", "Bimar ki ayadat"),
 "mayyit_ihtizar": ("janaza", 1, "Near death", "Naza ka waqt"),
 "mayyit_ghusl": ("janaza", 2, "Ghusl & kafan", "Ghusl o kafan"),
 "mayyit_namaz_janazah": ("janaza", 3, "Namaz-e-Janazah", "Namaz-e-janaza"),
 "mayyit_dafn_qabr": ("janaza", 4, "Burial", "Dafn"),
 "mayyit_taziyat": ("graves_isal", 0, "Condolence & mourning", "Taziyat"),
 "mamolat_ziyarat_urs": ("graves_isal", 1, "Visiting graves", "Ziyarat-e-quboor"),
 "ibadat_qurbani": ("zibah_qurbani", 0, "Qurbani", "Qurbani"),
 # Volume 3
 "ibadat_zakat": ("zakat", 0, "Virtues & duty of Zakat", "Zakat ki fazilat o farziyat"),
 "hadith_misc": ("zakat", 0, "Virtues & duty of Zakat", "Zakat ki fazilat o farziyat"),
 None: ("zakat", 0, "Virtues & duty of Zakat", "Zakat ki fazilat o farziyat"),
 "zakat_nisab_wajib": ("zakat", 1, "Nisab & on what Zakat is due", "Nisab aur kis maal par zakat"),
 "zakat_masarif": ("zakat", 2, "Who may receive Zakat", "Zakat kis ko di jaye"),
 "zakat_sadaqa_fitr": ("sadaqa_fitr", 0, "Sadaqa-e-Fitr", "Sadqa-e-fitr"),
 "zakat_begging": ("begging_rules", 0, "Asking & begging", "Sawal karna"),
 "sadaqah_virtue": ("sadaqa_nafl", 0, "Virtues of Sadaqah", "Sadqe ki fazilat"),
 "sadaqah_best": ("sadaqa_nafl", 1, "The best Sadaqah", "Afzal sadqa"),
 "sadaqah_generosity": ("sadaqa_nafl", 2, "Generosity & miserliness", "Sakhawat o bukhl"),
 "sadaqah_no_return": ("sadaqa_nafl", 3, "Not taking back Sadaqah", "Sadqa wapas na lena"),
 "sadaqah_wife_from_husband": ("sadaqa_nafl", 4, "Wife giving from husband's wealth", "Biwi ka shohar ke maal se sadqa"),
 "sawm_fazail": ("roza", 0, "Virtues of fasting", "Roze ki fazilat"),
 "sawm_moon_sighting": ("roza", 1, "Moon sighting & Sehri", "Chand dekhna aur sehri"),
 "sawm_purity_breaks": ("roza", 2, "Keeping the fast pure & what breaks it", "Roza paak rakhna, kya torta hai"),
 "sawm_fidya_uzr": ("roza", 3, "Traveller, excuses & Fidya", "Musafir, uzr aur fidya"),
 "sawm_qaza": ("roza", 4, "Qaza of fasts", "Rozon ki qaza"),
 "sawm_nafl": ("roza", 5, "Voluntary fasts", "Nafli roze"),
 "sawm_laylat_ul_qadr": ("itikaf", 0, "Laylat-ul-Qadr", "Shab-e-qadr"),
 "itikaf": ("itikaf", 1, "I'tikaf", "Etikaf"),
 "quran_fazail": ("quran_reading", 0, "Virtues of the Quran", "Quran ke fazail"),
 "quran_tilawat": ("quran_reading", 1, "Reciting the Quran", "Tilawat ke adaab"),
 "dhikr_allah_taqarrub": ("post_salah_dhikr", 1, "Remembering Allah", "Zikrullah"),
 "dhikr_tasbih": ("post_salah_dhikr", 2, "Tasbeeh", "Tasbeehaat"),
 "dua_general": ("post_salah_dhikr", 3, "Dua", "Dua"),
 "dua_asma_ul_husna": ("aqaid_allah", 1, "Beautiful Names of Allah", "Asma-ul-husna"),
 "tawba_istighfar": ("salat_tawba", 0, "Tawbah & Istighfar", "Tauba o istighfar"),
 # Volume 4
 "dua_sabah_masa_nawm": ("post_salah_dhikr", 4, "Morning, evening & sleep supplications", "Subah, sham aur sone ki duaein"),
 "dua_awqat": ("post_salah_dhikr", 5, "Supplications for specific times", "Khas auqaat ki duaein"),
 "dua_istiadhah": ("post_salah_dhikr", 6, "Seeking refuge", "Panah mangna"),
 "dua_jami": ("post_salah_dhikr", 7, "Comprehensive supplications", "Jami duaein"),
 "hajj_manasik_arkan": ("hajj_core", 0, "Pillars & virtues of Hajj", "Hajj ke arkan o fazail"),
 "hajj_ihram_talbiyah": ("hajj_core", 1, "Ihram & Talbiyah", "Ihram aur talbiya"),
 "hajj_hijjat_wada": ("hajj_core", 2, "The Farewell Pilgrimage", "Hajjat-ul-wada"),
 "hajj_makkah_tawaf": ("hajj_core", 3, "Entering Makkah & Tawaf", "Makkah mein dakhila aur tawaf"),
 "hajj_arafah": ("hajj_core", 4, "Standing at Arafah", "Arafat mein wuqoof"),
 "hajj_muzdalifah": ("hajj_core", 5, "Muzdalifah", "Muzdalifa"),
 "hajj_ramy_jamarat": ("hajj_core", 6, "Stoning the Jamarat", "Rami-e-jamarat"),
 "hajj_hady": ("hajj_misc", 0, "Hady (sacrificial animal)", "Hady"),
 "hajj_halq": ("hajj_core", 7, "Shaving the head", "Halq"),
 "hajj_khutba_nahr": ("hajj_core", 8, "Sermons, Tawaf & farewell Tawaf", "Khutbat aur tawaf-e-wada"),
 "hajj_muharram_prohibitions": ("hajj_violations", 0, "What the Muhrim must avoid", "Muhrim kin cheezon se bache"),
 "hajj_sayd_muhrim": ("hajj_violations", 1, "Hunting while in Ihram", "Ihram mein shikar"),
 "hajj_ihsar_fawt": ("hajj_misc", 1, "Being prevented & missing Hajj", "Ihsar aur hajj faut hona"),
 "hajj_haram_makkah": ("hajj_misc", 2, "Sanctuary of Makkah", "Haram-e-Makkah"),
 "hajj_haram_madinah": ("hajj_misc", 3, "Sanctuary of Madinah", "Haram-e-Madina"),
 "buyu_kasb_halal": ("kasb", 0, "Earning a lawful livelihood", "Halal kamai"),
 "buyu_musahala": ("trade_basics", 0, "Leniency in dealings", "Muamlaat mein narmi"),
 "buyu_khiyar": ("trade_options", 0, "Option to cancel a sale", "Khiyar-e-bai"),
 "buyu_riba": ("riba", 0, "Riba", "Sood"),
 "buyu_manhi_anha": ("trade_invalid", 0, "Forbidden transactions", "Mamnu tijaratein"),
 "buyu_salam_rahn": ("trade_salam_istisna", 0, "Salam & pledge", "Salam aur rahn"),
 "buyu_ihtikar": ("trade_invalid", 1, "Hoarding", "Zakhira andozi"),
 "buyu_iflas_inzar": ("qard", 0, "Insolvency & granting respite", "Iflaas aur mohlat dena"),
 "buyu_sharika_wakala": ("shirkat", 0, "Partnership & agency", "Shirkat aur wakalat"),
 "buyu_ghasb_ariyah": ("ghasb", 0, "Usurpation & lending items", "Ghasb aur ariyat"),
 "buyu_shufah": ("shufa_taqsim", 0, "Pre-emption", "Shufa"),
 "buyu_musaqat_muzaraah": ("muzaraat", 0, "Musaqat & sharecropping", "Musaqat aur muzaraat"),
 "buyu_ijarah": ("ijara", 0, "Hiring & rent", "Ijara"),
 "buyu_ihya_mawat": ("agri", 0, "Reviving land & water rights", "Ihya-e-mawat aur pani ke huqooq"),
 "buyu_atayah": ("hiba", 0, "Gifts & donations", "Atiyat aur hiba"),
 "buyu_luqtah": ("lost_found", 0, "Lost property", "Luqta"),
 "farail_mirath": ("inheritance", 0, "Shares of inheritance", "Miras ke hisse"),
 "wasaya_wills": ("wasiyyat", 0, "Wills & bequests", "Wasiyyat"),
 # Volume 5
 "nikah_fazail": ("nikah", 0, "Virtues of marriage", "Nikah ki fazilat"),
 "nikah_wali_istidhan": ("nikah", 1, "Guardian & the bride's consent", "Wali aur ijazat"),
 "nikah_muharramat": ("nikah", 2, "Women one may not marry", "Muharramat"),
 "nikah_sadaq": ("nikah_mahr", 0, "Mahr", "Mahr"),
 "nikah_qasm": ("nikah_slaves_turns", 0, "Fair turns between wives", "Biwiyon mein baari"),
 "nikah_khula_talaq": ("talaq", 0, "Khula & Talaq", "Khula aur talaq"),
 "nikah_mutallaqa_thalatha": ("talaq", 1, "The thrice-divorced woman", "Teen talaq wali"),
 "nikah_lian": ("talaq_rest", 0, "Li'an", "Li'an"),
 "nikah_iddat": ("iddat_nafaqa", 0, "Iddat", "Iddat"),
 "nikah_istibra": ("iddat_nafaqa", 1, "Istibra", "Istibra"),
 "nikah_nafaqat": ("iddat_nafaqa", 2, "Maintenance (nafaqa)", "Nafaqa"),
 "nikah_hadanat": ("iddat_nafaqa", 3, "Custody of children", "Hizanat"),
 "nikah_nazar_makhtuba": ("nazar_satr", 20, "Seeing the woman one will marry", "Mangeter ko dekhna"),
 "nikah_mubasharah": ("nazar_satr", 21, "Intimacy etiquette", "Mubashrat ke adaab"),
 "nikah_walima": ("adab_daily", 20, "Walima & invitations", "Walima aur dawat"),
 "itq_intro": ("freeing_slaves", 0, "Virtue of freeing slaves", "Azad karne ki fazilat"),
 "itq_mushtarak": ("freeing_slaves", 1, "Shared slave, freeing in illness", "Mushtarak ghulam"),
 "aiman_oaths": ("qasam", 0, "Oaths", "Qasmein"),
 "nudhur_vows": ("mannat", 0, "Vows", "Mannatein"),
 "qisas_intro": ("qisas", 0, "Qisas", "Qisas"),
 "qisas_la_yudman": ("qisas", 1, "What is not compensated", "Jis ka taawaan nahin"),
 "diyat": ("diyat", 0, "Blood-money", "Diyat"),
 "qasamah": ("diyat", 1, "Qasamah", "Qasama"),
 "qatl_ridda_fasad": ("hudood", 0, "Apostasy & spreading corruption", "Irtidad aur fasad"),
 "hudud_intro": ("hudood", 1, "Hudud: zina and general", "Hudood"),
 "hudud_sariqa": ("hudood", 2, "Theft", "Chori"),
 "hudud_shafaah": ("hudood", 3, "Interceding in Hudud", "Hadd mein sifarish"),
 "hudud_khamr": ("hudood", 4, "Penalty for drinking", "Sharab ki hadd"),
 "hudud_khamr_waeed": ("hudood", 5, "Warning against wine", "Sharab par waeed"),
 "hudud_la_yudda": ("hudood", 6, "Those not prayed over / cursed", "Jin par dua nahin"),
 "hudud_taazir": ("hudood", 7, "Ta'zir", "Ta'zeer"),
 "imarah_intro": ("qaza_court", 0, "Rulers & leadership", "Imarat"),
 "imarah_taysir": ("qaza_court", 1, "Making things easy", "Aasani karna"),
 "imarah_rizq_hadaya": ("qaza_court", 2, "Officials' pay & gifts", "Ummal ki tankhwah aur hadiye"),
 "qaza_faislay": ("qaza_court", 3, "Judging", "Faisle"),
 "aqdiya_shahadat": ("shahadat", 0, "Testimony & judgments", "Gawahi"),
 "jihad_intro": ("siyar", 0, "Virtues of jihad", "Jihad ki fazilat"),
 "jihad_iddad": ("siyar", 1, "Preparing (horses, archery)", "Tayyari"),
 "jihad_safar_adab": ("siyar", 2, "Travel etiquette", "Safar ke adaab"),
 "jihad_kitab_kuffar": ("siyar", 3, "Letters & calling to Islam", "Kuffar ko dawat"),
 "jihad_qatl": ("siyar", 4, "Fighting", "Qitaal"),
 "jihad_asra": ("siyar", 5, "Prisoners", "Qaidi"),
 "jihad_aman": ("siyar", 6, "Safe-conduct (aman)", "Amaan"),
 "jihad_ghanaim": ("siyar", 7, "War booty", "Maal-e-ghanimat"),
 "jihad_jizya": ("siyar", 8, "Jizya", "Jizya"),
 "jihad_sulh": ("siyar", 9, "Treaties", "Sulh"),
 "jihad_ikhraj_yahud": ("siyar", 10, "Expelling from the Hijaz", "Hijaz se ikhraj"),
 "jihad_fay": ("siyar", 11, "Fay", "Fay"),
 "sayd_animals": ("agri", 20, "Hunting & animals", "Shikar aur janwar"),
 # Volume 8
 "fazail_nabi": ("aqaid_nubuwwat", 0, "Excellences of the Prophet", "Huzoor ke fazail"),
 "asma_sifat_nabi": ("aqaid_nubuwwat", 1, "Names & attributes of the Prophet", "Huzoor ke asma o sifaat"),
 "akhlaq_shamail": ("aqaid_nubuwwat", 2, "Character & Shama'il", "Akhlaq o shamail"),
 "mabath_wahy": ("aqaid_nubuwwat", 3, "Bi'that & revelation", "Baisat aur wahi"),
 "alamat_nubuwwah": ("aqaid_nubuwwat", 4, "Signs of prophethood", "Nubuwwat ki alamaat"),
 "miraj": ("aqaid_nubuwwat", 5, "Mi'raj", "Meraj"),
 "mujizat": ("aqaid_nubuwwat", 6, "Miracles", "Mojizaat"),
 "karamat": ("wilayat", 0, "Karamat of the Awliya", "Karamaat"),
 "manaqib_sahaba_general": ("imamat", 0, "The Companions generally", "Sahaba ki fazilat"),
 "manaqib_abu_bakr": ("imamat", 1, "Abu Bakr Siddiq", "Hazrat Abu Bakr"),
 "manaqib_umar": ("imamat", 2, "Umar Farooq", "Hazrat Umar"),
 "manaqib_three": ("imamat", 3, "Abu Bakr & Umar together", "Shaikhain"),
 "manaqib_uthman": ("imamat", 4, "Uthman Ghani", "Hazrat Usman"),
 "manaqib_ali": ("imamat", 5, "Ali al-Murtada", "Hazrat Ali"),
 "manaqib_asharah": ("imamat", 6, "The Ten promised Paradise", "Ashra mubashshara"),
 "manaqib_ahl_bayt": ("imamat", 7, "Ahl-e-Bayt", "Ahl-e-bait"),
 "manaqib_azwaj": ("imamat", 8, "The Prophet's wives", "Azwaj-e-mutahharat"),
 "manaqib_quraysh": ("imamat", 9, "Quraysh & the tribes", "Quraish aur qabail"),
 "manaqib_yemen_sham_uways": ("imamat", 10, "Yemen, Sham & Uways Qarani", "Yemen, Shaam, Uwais Qarni"),
 "manaqib_jami": ("imamat", 11, "Merits of many Companions", "Mutaddid sahaba ke manaqib"),
 "manaqib_thawab_ummah": ("imamat", 12, "Reward of this Ummah", "Is ummat ka sawab"),
  # Volume 7 (Riqaq -> character chapters; Fitan -> beliefs about the Hour, Paradise, Hell)
 "riqaq_riya_sumah": ("riya", 0, "Showing off & Sum'ah", "Riya aur sum'a"),
 "riqaq_intro": ("character_haya", 0, "Softening the heart – opening", "Narmi-e-dil – ibtida"),
 "riqaq_fuqara": ("character_haya", 1, "Softening the heart – virtue of the poor", "Narmi-e-dil – fuqara ki fazilat"),
 "riqaq_amal_hirs": ("character_haya", 2, "Softening the heart – hope & greed", "Narmi-e-dil – umeed aur hirs"),
 "riqaq_mal_umr_taat": ("character_haya", 3, "Softening the heart – wealth & life for obedience", "Narmi-e-dil – maal o umr itaat mein"),
 "riqaq_tawakkul_sabr": ("character_haya", 4, "Softening the heart – Tawakkul & patience", "Narmi-e-dil – tawakkul aur sabr"),
 "riqaq_buka_khawf": ("character_haya", 5, "Softening the heart – weeping & fear of Allah", "Narmi-e-dil – rona aur khauf-e-Ilahi"),
 "riqaq_taghayyur_nas": ("character_haya", 6, "Softening the heart – the changing of people", "Narmi-e-dil – logon ka badal jana"),
 "fitan_intro": ("aqaid_hashr", 0, "Trials (Fitan)", "Fitne"),
 "fitan_malahim": ("aqaid_hashr", 1, "The great battles", "Malahim"),
 "fitan_ashrat_sa_ah": ("aqaid_hashr", 2, "Signs of the Hour", "Qiyamat ki nishaniyan"),
 "fitan_dajjal": ("aqaid_hashr", 3, "Dajjal", "Dajjal"),
 "fitan_ibn_sayyad": ("aqaid_hashr", 4, "Ibn Sayyad", "Ibn-e-Sayyad"),
 "fitan_nuzul_isa": ("aqaid_hashr", 5, "Descent of Isa", "Nuzool-e-Isa"),
 "fitan_qurb_sa_ah": ("aqaid_hashr", 6, "Nearness of the Hour", "Qiyamat ka qareeb hona"),
 "fitan_shirar_nas": ("aqaid_hashr", 7, "The Hour on the worst of people", "Qiyamat shareer logon par"),
 "fitan_nafkh_sur": ("aqaid_hashr", 8, "The Trumpet", "Soor phoonkna"),
 "fitan_hashr": ("aqaid_hashr", 9, "Hashr", "Hashr"),
 "fitan_hisab_mizan": ("aqaid_hashr", 10, "Reckoning & the Scale", "Hisab aur meezan"),
 "fitan_hawd_shafaah": ("aqaid_hashr", 11, "The Pond & intercession", "Hauz aur shafa'at"),
 "fitan_khalq_jannah_nar": ("aqaid_jannat", 0, "Creation of Paradise & Hell", "Jannat o dozakh ki paidaish"),
 "fitan_jannah": ("aqaid_jannat", 1, "Paradise & its people", "Jannat aur ahl-e-jannat"),
 "fitan_ruyat_allah": ("aqaid_jannat", 2, "Seeing Allah", "Deedar-e-Ilahi"),
 "fitan_nar": ("aqaid_dozakh", 0, "Hell & its people", "Jahannam aur ahl-e-jahannam"),
 "fitan_bad_khalq": ("aqaid_nubuwwat", 7, "Beginning of creation & the Prophets", "Ibtida-e-makhlooq aur anbiya"),
  # Volume 6 (Aqiqah, At'ima, Libas, Tibb, Adab)
 "aqiqah": ("aqiqa", 0, "Aqiqah", "Aqeeqa"),
 "atima_intro": ("halal_haram_living", 0, "Foods & eating etiquette", "Khane aur khane ke adaab"),
 "atima_ziyafa": ("halal_haram_living", 1, "Hospitality", "Mehmani"),
 "atima_ashribah": ("halal_haram_living", 2, "Drinks", "Mashroobaat"),
 "atima_naqi_anbidhah": ("halal_haram_living", 3, "Naqi' & Nabidh", "Naqee aur nabeez"),
 "atima_taghtiya_awani": ("halal_haram_living", 4, "Covering vessels", "Bartan dhaanpna"),
 "libas_intro": ("halal_haram_living", 5, "Dress", "Libas"),
 "libas_khatam": ("halal_haram_living", 6, "Rings", "Angoothi"),
 "libas_nial": ("halal_haram_living", 7, "Footwear", "Joote"),
 "libas_tarajjul": ("halal_haram_living", 8, "Hair, combing & adornment", "Baal, kanghi aur zeenat"),
 "libas_tasawir": ("halal_haram_living", 9, "Pictures & images", "Tasweerein"),
 "tibb_intro": ("halal_haram_living", 10, "Medicine & Ruqyah", "Ilaaj aur dam"),
 "tibb_fal_tiyara": ("iman_kufr", 10, "Omens (Fal & Tiyarah)", "Faal aur bad-shuguni"),
 "tibb_kahanah": ("iman_kufr", 11, "Soothsaying (Kahanah)", "Kahanat"),
 "adab_salam": ("adab_daily", 30, "Salam", "Salam"),
 "adab_istidhan": ("adab_daily", 31, "Asking permission to enter", "Ijazat lena"),
 "adab_musafaha": ("adab_daily", 32, "Handshake & embrace", "Musafaha o muanaqa"),
 "adab_qiyam": ("adab_daily", 33, "Standing for others", "Kisi ke liye khade hona"),
 "adab_julus_nawm_mashi": ("adab_daily", 34, "Sitting, sleeping & walking", "Baithna, sona aur chalna"),
 "adab_utas_tathauub": ("adab_daily", 35, "Sneezing & yawning", "Chheenk aur jamaai"),
 "adab_dahk": ("adab_daily", 36, "Laughter", "Hansna"),
 "adab_asami": ("adab_daily", 37, "Names", "Naam rakhna"),
 "adab_bayan_shiir": ("lahw", 0, "Eloquence & poetry", "Bayan aur sher"),
 "adab_mizah": ("lahw", 1, "Joking", "Mazaah"),
 "adab_hifz_lisan": ("zaban_ghibat", 0, "Guarding the tongue", "Zaban ki hifazat"),
 "adab_wada": ("jhoot", 0, "Promises", "Wada"),
 "adab_mufakhara": ("hasad_zulm_gussa", 30, "Boasting & tribalism", "Fakhr aur asabiyat"),
 "adab_ghadab_kibr": ("hasad_zulm_gussa", 31, "Anger & pride", "Gussa aur takabbur"),
 "adab_zulm": ("hasad_zulm_gussa", 32, "Oppression", "Zulm"),
 "adab_birr_silah": ("family_ties", 0, "Parents & ties of kinship", "Walidain aur sila-rehmi"),
 "adab_shafaqah": ("family_ties", 1, "Compassion & mercy to creation", "Makhlooq par shafqat"),
 "adab_hubb_fillah": ("character_haya", 30, "Love for Allah's sake", "Allah ke liye mohabbat"),
 "adab_hadhar_tani": ("character_haya", 31, "Caution & deliberation", "Ehtiyat aur tahammul"),
 "adab_rifq_haya": ("character_haya", 32, "Gentleness, modesty & good character", "Narmi, haya aur husn-e-akhlaq"),
 "adab_amr_bil_maruf": ("amr_bil_maruf", 0, "Enjoining good", "Neki ka hukm"),
}
# Bab-title routing where one supplied category spans several Bahar chapters.
ROUTE = {
 ("salah_nawafil", "وتر"): ("witr", 0, "Witr", "Witr"), ("salah_nawafil", "قنوت"): ("witr", 1, "Qunoot", "Qunoot"),
 ("salah_nawafil", "رمضان"): ("taraweeh", 0, "Qiyam in Ramadan", "Ramzan mein qiyam"),
 ("salah_nawafil", "تسبیح"): ("salat_tasbih", 0, "Salat-ut-Tasbih", "Salat-ut-tasbeeh"),
 ("salah_nawafil", "سنتوں"): ("sunan_nawafil", 0, "Virtues of Sunnahs", "Sunnaton ki fazilat"),
 ("salah_nawafil", "رات"): ("sunan_nawafil", 1, "Tahajjud & night prayer", "Tahajjud"),
 ("salah_nawafil", "چاشت"): ("sunan_nawafil", 2, "Chasht", "Chasht"),
 ("salah_friday_eid", "عید"): ("eidain", 0, "Eid prayer", "Namaz-e-eid"),
 ("salah_special", "خوف"): ("eclipse_istisqa_khauf", 1, "Prayer in fear", "Namaz-e-khauf"),
}
def place(u):
    for (c, k), v in ROUTE.items():
        if u.get("category") == c and k in (u.get("bab_title_ur") or ""): return v
    return MAP[u.get("category")]
URDU = re.compile(r"(?:^|\s)(روایت ہے|روایت|فرماتے|فرمایا|حضرت)")
BOOKS = "مسلم|بخاری|ترمذی|ابوداؤد|ابو داؤد|نسائی|ابن ماجہ|احمد|دارمی|مالک|بیہقی|شرح السنہ|مشکوۃ|طبرانی|حاکم|دارقطنی|مصابیح"
SRC_TAG = re.compile(r"[\(\)][^\(\)\n]{0,40}(?:" + BOOKS + r")[^\(\)\n]{0,40}[\(\)]\s*۔?")
def split(t, preserve=False):
    m = URDU.search(t)
    s = m.start(1) if m and not preserve else 0
    shown = t[s:]
    # translation ends at first source tag like "(مسلم)" / "(بخاری)" or first full stop.
    # translation ends at the first Urdu source tag "(مسلم)" / ")بخاری(" ...; otherwise no split (all shown as one).
    mm = SRC_TAG.search(shown[:4000])
    e = mm.end() if mm else len(shown)
    return s, shown, min(e, len(shown))
def heading(tr):
    w = tr.split()
    for k in ("فرمایا", "فرماتے", "فرماتی"):
        if k in w[:30]:
            i = w.index(k) + 1
            # skip "رسول اللہ صلی اللہ علیہ وسلم نے کہ"
            j = next((x + 1 for x in range(i, min(i + 12, len(w))) if w[x] in ("کہ", "نے")), i)
            while j < len(w) and w[j] in ("نے", "کہ"): j += 1
            rest = w[j:j + 16]
            if len(rest) >= 4: return " ".join(rest) + ("…" if len(w) > j + 16 else "")
    return " ".join(w[:16]) + ("…" if len(w) > 16 else "")
def grams(s, n=5):
    s = re.sub(r"[\u064B-\u065F\u0670\s\W]", "", s)
    return {s[i:i + n] for i in range(max(0, len(s) - n + 1))}
DS = [json.load(open(f)) for f in SRCS]
units = [u for d in DS for u in d["units"]]
assert len({u["uid"] for u in units}) == len(units)
topics = collections.defaultdict(list)
for u in units:
    tp, so, sen, sur = place(u)
    # Vol 4's JSON already separates arabic_matn_raw; a narration-word search can cut valid Urdu context.
    s, shown, e = split(u["urdu_full_text"], preserve=int(u.get("volume", 1)) == 4)
    assert u["urdu_full_text"][s:] == shown
    tr = shown[:e]
    ref = u.get("reference") or {}
    it = {"u": u["uid"], "v": int(u.get("volume", 1)), "n": u["mishkat_hadith_no"], "o": int(u["book_order"]), "c": u["category"], "st": so,
          "t": shown, "e": e, "h": heading(tr), "pg": str(ref.get("pdf_page", "")), "kb": u.get("kitab_ur"),
          "bab": u.get("bab_title_ur"), "fs": u.get("fasl"), "rf": u["redundancy_flag"],
          "pb": [{"s": p["source"][0], "id": p["doc_id"], "w": p.get("where", ""), "x": p.get("strength", "")} for p in u.get("place_beside") or []],
          "al": [str(a) for a in (u.get("also_in_earlier_batches") or [])]}
    if u.get("number_inferred"): it["inf"] = 1
    # Opening: scrambled Quranic Arabic; 2511: starts with a visibly broken word/omitted context.
    # Keep both intact but withheld; no speculative restoration of the missing wording.
    if u["uid"] in ("MSH4-0001", "MSH4-0122"): it["qc"] = "fragmented-script"
    if u["category"] == "haiz_nifas_istihaza": it["g"] = "h"
    topics[tp].append(it)
STAGE = {tp: {} for tp in topics}
for c, (tp, so, en, ur) in list(MAP.items()) + list(ROUTE.items()):
    if tp in STAGE: STAGE[tp].setdefault(so, [en, ur])
hidden_total, out_index = 0, {}
os.makedirs(f"{OUT}/topics", exist_ok=True)
for tp, items in topics.items():
    items.sort(key=lambda x: (x["st"], x["v"], x["o"]))
    # Hide a Bahar unit only if it is kind=="hadith" (no ruling inside) and ≥70% of its text is in this sharh unit.
    hidden = {}
    try:
        bu = [x for x in json.load(open(f"public/bahar-data/topics/{tp}.json"))["units"] if x["kind"] == "hadith"]
    except FileNotFoundError: bu = []
    G = [(it, grams(it["t"][:it["e"] + 600])) for it in items]
    for b in bu:
        bg = grams(b["text"])
        if len(bg) < 40: continue
        best = max(((len(bg & g) / len(bg), it["u"]) for it, g in G), default=(0, None))
        if best[0] >= 0.7: hidden[b["id"]] = best[1]
    hidden_total += len(hidden)
    json.dump({"stages": STAGE[tp], "items": items, "hidden": hidden}, open(f"{OUT}/topics/{tp}.json", "w"), ensure_ascii=False, separators=(",", ":"))
    out_index[tp] = len(items)
def failed(m):
    f = m.get("pdf_pages_with_failed_generation") or []
    return f if isinstance(f, list) else [x for v in f.values() if isinstance(v, list) for x in v]
json.dump({"total": len(units), "topics": out_index, "missing": [n for d in DS for n in d["meta"].get("missing_hadith_numbers", [])],
           "failed": [x for d in DS for x in failed(d["meta"])], "volumes": sorted({int(u.get("volume", 1)) for u in units})},
          open(f"{OUT}/index.json", "w"), ensure_ascii=False)
json.dump([[it["u"], tp, it["h"], it["t"][:it["e"]][:300]] for tp, items in topics.items() for it in items],
          open(f"{OUT}/search.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(units), out_index, "hidden", hidden_total)
