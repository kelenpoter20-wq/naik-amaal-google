# Roadmap

## Reading continuity
- [x] Add per-profile, on-device resume anchors at chapter/tab/nested-group level; distinguish sustained reading from isolated lookups
- [x] Track visible text dwell and coverage, with small shared read indicators and separately remembered Tafseer openings
- [x] Add section-only reset/disable controls, exclusive sibling expansion, and scroll-direction chapter tabs
- [x] Test reading rules and verify restoration, lookup protection, collapse, and Tafseer persistence on phone and desktop

## Accuracy repair
- [x] Sweep independently built lesson sheets, fasting/Zakat summaries, treatises, Adaab reward notes, recommendations and Quran typography; remove unverified claims from these views, withhold partial treatises as a whole, retain tracking data
- [ ] Restore legacy lesson/guide/Adaab/fasting/Zakat summaries and duas only with exact approved source slices; automated review is not scholarly verification (original source mapping required)
- [x] Audit all book records without altering original text; quarantine damaged, incomplete, or uncertain entries
- [x] Separate Q/A only at explicit source markers; never infer joins across pages
- [x] Apply quarantine to readers, guides, cross-links, search and saved results
- [x] Add offline Urdu/Arabic fonts and verify source-safe rendering on phone and desktop
- [x] Run accuracy regression tests (82 passing) and preserve unresolved source repairs for the final pass
- [ ] Restore withheld entries only after checking original book pages and complete context; current automated register flags 6,703 easy-book cards, 181 Bahar units, 2,249 Fatawa records and 369 Mirat units (original PDFs / qualified source review required; automated checks do not certify remaining text)

- [x] Redesign Today: compact prayer rows, clear times, useful icons, and wide-screen layout
- [x] Verify Today logging, saved records, Quran navigation, and mobile/light/dark layouts

- [x] Extend on-device data and migrate icons, triggers, Adaab, lessons, quiz, themes
- [x] Add fast logging icons, prayer swipes, and specific trigger chips
- [x] Refresh profile defaults without overwriting existing profiles
- [x] Add Deep Dive lessons and Daily Adaab within Good Deeds
- [x] Add interactive 3D Tree of Iman with accessible fallback
- [x] Add Daily Seerah Quest, unlocks, and theme selection
- [x] Verify scoring, migrations, profiles, language, gestures, 3D, and mobile/desktop UI
- [x] Auto Pakistan defaults, smart Durood undo/hold/reset, editable Adaab
- [x] Prayer times, Hijri date, Ramadan tab, Zakat tracker
- [x] New score circle, brighter colours, day/night mode
- [x] Zakat reset (3 confirmations, logged), change total, rulings with references
- [x] Roza rulings by age, fasting calendar, odd-night alert, moon button, Sehri/Iftar duas, I'tikaf
- [x] Exact GPS / coordinates for prayer times; remove Salik/target; new score tiles; quiz answer review
- [x] Muhasaba: Ikhlas, parents, learning, Surah Mulk, helping others, rumours
- [x] Instant Tawbah sheet, closing card (Istighfar, Kalimah, Isal-e-Sawab)
- [x] Settings → Add-ons: Tahajjud planner, Sadaqah, sick, Janazah, Ishraq/Chasht, I'tikaf guide
- [x] Guides with sources on every module; monthly reading library; smart suggestions
- [x] Bahar How-to guides batch 1: Taharah (Wudu, Ghusl, Tayammum, Masah, Istinja, Water, Najasat, Haiz, Istihaza)
- [x] Bahar How-to guides batch 2: Salah (29)
- [x] Batch 3: Janazah, Zakat, Roza & I'tikaf
- [x] Batch 4: Hajj & Umrah
- [x] Batch 5: Nikah/Family, Children
- [x] Batch 6: Business & Finance
- [x] Batch 7: Law/Oaths, Inheritance, Character
- [x] Batch 8: Beliefs & Reference (Key points)

## Batch 3 leftovers (final pass)
- [ ] Missing PDF pages: Zakat p.144, Mukhtasar Fatawa p.93, Huqooq p.92
- [ ] Review low-confidence placements (<0.5) and 460 weak matches
- [ ] Fatawa without "الجواب" marker (Q/A not split); check merged-fatwa boundaries

## Batch 4
- [x] Integrate all four books (3,128 pieces) into existing chapters with small thematic reading groups and source links
- [x] Verify exact text via source hashes, complete coverage (15,321 pieces), bounded groups, and page provenance; 69 tests pass
- [x] Check mobile/desktop groups, opening a Mayyit source card, and per-profile reading progress after reload; no browser errors
- [ ] Final source review: missing Mayyit PDF pages 156/274/356 and Rafiq PDF page 73 (original pages needed)
- [ ] Final source review: 49 damaged inheritance-chart pieces, broad PDF page ranges, 378 review pieces, and 515 pieces with weak matches (original PDFs and knowledgeable review needed)
- [ ] Resolve 643 source links to 169 Fatawa ids absent from topic records; front matter/treatise mapping requires a dedicated source pass
- [ ] Review supplied heading/category drift and continuation fragments, especially Rafiq-ul-Haramain (original PDFs needed; no guessed joins in Batch 4)

## Mirat-ul-Manajih (8 volumes) — final review items
- [ ] Vol 1: 24 missing hadith numbers (8, 43, 50, 118, 153, 194, 214, 298, 303–305, 313, 324, 372, 377, 414, 473, 636, 642, 709–711, 716, 726); failed PDF pages 230, 317
- [ ] Vol 1: 306 units without a clear translation/sharh split (shown as one block); 44 inferred hadith numbers
- [ ] Vol 1: 138 "possible overlap" units to review; no Bahar hadith hidden yet (no ≥70% text match — different translations)
- [ ] Vol 1: Kabair (major sins) placed under hasad_zulm_gussa; Taqdeer under aqaid_allah — confirm
- [x] Vol 2: 977 units placed in 21 existing chapters (Namaz method, Jamaat, Nawafil/Witr/Taraweeh, Jumuah/Eid, Janazah, graves, Qurbani)
- [ ] Vol 2: missing hadith 790–821, 1029–1030, 1168–1170, 1218, 1263, 1287, 1309, 1314–1315, 1474, 1710 (original book needed)
- [ ] Vol 2: 247 units withheld by quality audit; 190 possible overlaps + 50 partial to review; 34 also in earlier batches; Sutra placed under salah_makruhat, condolence under graves_isal — confirm
- [x] All eight Mirat volumes uploaded and integrated into existing Bahar chapters; deferred cross-book review can now start (original pages and source-supported verification still required).

## Polish pass (Nov 2026)
- [x] Walkthrough of all main pages on phone: no page errors, no sideways overflow
- [x] Pop-ups close with phone Back / Escape; page behind no longer scrolls
- [x] Small round buttons get a larger invisible tap area
- [x] Remember last tab / scroll position per chapter and source reader
- [ ] Saved-confirmations and empty-state hints audit
- [ ] Settings grouping/search
- [ ] Faster reopening of book chapters

- Mirat Vol 3 final review: 20 missing hadith numbers, 119 possible / 26 partial overlaps, quality-withheld units.

- Final review (Mirat Vol 8): 17 missing hadith numbers, 3 sequence-filled numbers, 96 possible overlaps, 6 repeats of earlier batches — check against source.
- Final review (Mirat Vol 5): 20 missing hadith numbers (3347, 3348, 3469, 3480, 3483, 3678, 3706, 3712, 3779, 3780, 3860, 3954, 3955, 3968, 4002, 4007, 4024, 4031, 4035, 4050), 3 sequence-filled, garbled Bab heading at 3303 (filed under previous chapter), 176 possible overlaps, 23 repeats of earlier batches, 336 units held back by the quality check — check against source.

## Zakat & Roza rebuild
- [x] Wealth worksheet, Zakat date, Fitr, book links, past years
- [x] Sehri/Iftar bands, Ramadan calendar, Qaza ledger, Kaffarah/Fidya, Nafl, Taraweeh, rulings by moment
- [ ] Zakat-date reminder and Qaza roza count on Today
- [ ] Ushr (optional) tracker
- [ ] Advance-Zakat carry into next year

## Mirat Vol 7 final review (deferred)
- 30 Mishkat numbers with no unit: 5160, 5198, 5201, 5209, 5220, 5221, 5222, 5225, 5229, 5230, 5246, 5251, 5366, 5376, 5382, 5387, 5401, 5402, 5543, 5558, 5608, 5611, 5623, 5651, 5663, 5688, 5700, 5709, 5711, 5730; 1 number filled by sequence.
- Garbled heading at 5371 filed under previous chapter.
- 73 possible overlaps to check; 12 repeats from batches 1–4; 8 duplicate + 8 partial pairing-map matches carried in data, display beside source not confirmed.
- Riqaq (non-Riya) placed under Gentleness & good manners as "Softening the heart" stages (Bahar has no Zuhd chapter).

## Final review – Mirat Vol 6 (Mishkat 4149–5154, 954 units)
- 53 hadith numbers merged into the unit before them (uploader's list); 5155–5156 in neither Vol 6 nor Vol 7.
- Garbled Bab headings near 4261, 5090, 5129 filed under previous chapter.
- Arabic lines left inside some Urdu text (e.g. 4151).
- 196 possible overlaps to check; 35 partial matches carried as place-beside (display not confirmed); 2 repeats from batches 1–4.
- Quality audit withheld 172 units. Tibb (medicine) placed in Permitted & forbidden in daily life; omens/soothsaying in Iman & Kufr (no Bahar medicine chapter).

## Mirat Volume 4 import
- [x] Integrate 658 units, preserve all full uploaded JSON Urdu with a 658-record hash audit, run quality audit and placement tests, verify phone reading.
- Source for this volume is the supplied sorted JSON; no separate Urdu markdown was uploaded.
- Final source review: 42 numbers have no independent unit (2383, 2394, 2429, 2430, 2431, 2506–2510, 2517, 2545, 2573, 2599, 2612, 2631–2633, 2646–2648, 2727, 2740, 2788, 2810, 2814–2815, 2818–2819, 2822–2823, 2845, 2876, 2927–2928, 2945, 3004, 3009, 3033, 3038–3039, 3057); uploader says their text is in neighbours, not independently confirmed. PDF index 64 (viewer page 65) has failed content.
- Final source review: 102 possible overlaps, 16 partial matches, 2 repeats from earlier batches; mixed Salam/Rahn, partnership/agency and Ghasb/Ariyat groups retained together pending exact source-supported subdivisions; first unit includes introductory explanation with damaged Arabic, and Mishkat 2511 starts with a broken word/omitted context (both explicitly withheld).
- Quality audit withholds 273 Volume 4 units; no older Bahar entries hidden. Phone walkthrough opened Hajj, forbidden transactions and morning/evening/sleep Dua passages, with Volume 4 source labels and no sideways overflow or page errors. Pairing references are retained in source disclosures; reverse placement beside Bahar/Fatawa entries remains unverified for the deferred cross-book review.
