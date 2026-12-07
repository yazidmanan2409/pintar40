# ARD3-SWEEP · which figures can combine more than one test definition

Read-only, from the code on main 18e238b9 (latest definition of each calculator; M0111 = 20270111100000, M0130 = 20270130110000, M0923 = 20260923110000, M0123 = 20270123100000). No test has been run: every row is a code reading and stays a hypothesis until a test settles it (CLAUDE.md). Two rows were spot-checked by hand: calc_class_chapter_mastery (M0111:620-655) and calc_class_comprehension (583-617) group by plp_release_id / pool across it and have no definition key, no ad-hoc predicate.

Cell = the person's latest POST_TEST result per (person, chapter = plp_release_id); nothing in the chapter calculators keys or filters on assessment_definition_id.

| # | Figure | Where | Cell / what is combined | Class |
|---|---|---|---|---|
| 1 | class.chapter_mastery (chapter row) | M0111:620-655 | mean per chapter | **YES (O1)** |
| 2 | class.comprehension (Pemahaman) | M0111:583-617 | one mean over every chapter's cells | **YES (O1)** |
| 3 | class.net_gain (Kenaikan) | M0111:924-965 | mean(post-pre) over (person, chapter) pairs; pre and post are different definitions by construction, so the rule is one pre and one post definition per chapter | **YES (O1)** |
| 4 | kenaikan_awal_akhir (before → after) | M0111:1160-1221 | same pairs as 3 | YES, follows 3 |
| 5 | institution.net_gain | M0111:972-1019 | same pairing, school | YES, same family, school level. **BUILT** (Sharon's review of 8e48ef37): the same pairs and the same helper net_gain_cell_mixed, per chapter across the school's classes |
| 6 | institution.cohort_comparison | M0111:809-883 | mean per cohort, pooled over every chapter and class | YES, different cell (cohort) |
| 7 | class.readiness_distribution (bands) | M0111:1025-1072 | counts learners by band of their latest POST in the class, any chapter, any test | YES, different cell (class) |
| 8 | sebaran_murid_kelas (dots) | M0111:1225-1283 | same reading as 7 | YES, follows 7 |
| 9 | murid_perlu_penguatan (named list) | M0111:1285-1372 | per-learner list by the same band | UNSURE (a list, not a mean; a test settles it) |
| 10 | institution.safety_gate_pass_rate | M0111:890-915 | passed sittings / sittings, school-wide, over all POST sittings | YES, different cell (school); also counts sittings, not learners |
| 11 | class.misconceptions | M0111:1124-1151 over view M0123:293-340 | learners per misconception code over every response in the class, no mode or definition filter | YES (mixes definitions), different cell, not built. **Non-official sittings: SETTLED by test ARD3-M01: NOT counted** (one answer given a misconception; counted while OFFICIAL, not once only its evidence class is PREVIEW). The mechanism that excludes it is not identified; the view itself has no evidence filter |
| 12-14 | item correctness, distractor uptake, position effect | M0923:451-485 over view M0123:258-281 | per item, pooled over every sitting that presented it | YES only if one item can sit in two definitions (not verified); no minimum seen |
| 15 | class.topic_mastery | M0130:50-123 | per (class, objective) | ALREADY WITHHELD (AR-D2) |
| 16 | institution.competency_outcomes | M0130:125-216 | per (school, objective) | ALREADY WITHHELD (AR-D2) |
| 17-20 | learner_result; class and institution participants; verified_credentials | M0111:1458-1481; M0923:280-291, 412-422, 439-449 | one learner's sittings; counts of people or certificates | NO |
| 21-25 | tujuan_belum_tercapai; teacher_question_evidence (**settled NO**: its sittings are those of ONE assignment, and a sitting is created from its assignment's definition, M0111:140-243; a second creation path was not searched for); kesiapan_kelas_per_mapel; generate_report; kenaikan_rencana/hasil/tetapkan | M0123 and others | per-learner list; one assignment (one definition); counts people; no maths; promotion of people | NO (not read line by line: management_learner_detail, professional_learning_record, evaluation_hub, judged per-learner) |
| T1 | Uji Cepat class average | src/lib/hasil-ujicepat.ts:87 via pengajar.ts:1752-1784 | one assignment, so one definition | NO |
| T2 | KomposisiMurid «n of m chapters» | KomposisiMurid.tsx:27-28 | one learner | NO |
| T3 | topic counts and sorted lows | KomposisiKelas.tsx, KomposisiSekolah.tsx | rows of 15 and 16 | ALREADY WITHHELD (inherits) |
| T4 | band totals (totalSiap, dinilai) | bukti/page.tsx:107, KomposisiKelas.tsx:165 | sums of 7 | YES, follows 7 |
| T5 | Chapter, cohort, Kenaikan, Pemahaman displays | NilaiLaporan.tsx, KomposisiSekolah.tsx, bukti/page.tsx | show calculator output unchanged | follow 1-6 |

## For Bob (owner decides; nothing here is added to AR-D3 silently)
1. **O1 is rows 1-3** (the brief named 2 and 3; the per-chapter row, 1, is the same fault and the same cell, so I read it as inside O1). Rows 4-5 follow 3 and are the same chapter cell.
2. **Beyond O1, YES:** 6 (cohort), 7-8 and T4 (readiness bands), 10 (Soal wajib), 11 (misconceptions); 12-14 and 9 are unconfirmed.
3. **Rule gaps the owner should know:** (a) the AR-D2 guard counts definition ids, not versions; a cell with one id and two recorded versions is shown. (b) Net gain cannot use «one definition per cell»: it needs one pre and one post definition. (c) Rows 2 and 6 pool across chapters, so «one definition» would withhold every multi-chapter class; they need a rule of their own (withhold when any contributing chapter cell is mixed). (d) Ad-hoc is excluded by predicate only in 15-16; elsewhere only by mode.
4. **Not verified:** whether staging holds any chapter with more than one POST_TEST definition (AR-D2 found none for objectives); whether item and misconception views include non-official sittings; whether the item figures have a minimum.

## Bob's rulings (17:46-17:54Z) and what is built
- Predicate: a chapter is mixed when more than one definition stands behind that one chapter's figure for the class. Class-level Pemahaman and Kenaikan (and the before→after line) are withheld when any chapter behind them is mixed. Built: rows 1-3, with row 4 following through its own gate (checked, not changed), the grid Kenaikan row and the chapter row.
- **OPEN QUESTION FOR THE OWNER (not built):** withholding Pemahaman or the cohort figure for every class that averages DIFFERENT chapters, each on its own single test, would change what «Pemahaman» means for nearly every multi-chapter class: a new calculation rule.
- **OPEN QUESTION FOR THE OWNER (not built):** counting recorded versions, not only definition ids, as mixed (gap a).
- Not built, awaiting Sharon's bounds check: rows 5 (institution.net_gain) and 10 (institution.safety_gate_pass_rate). Not built, recorded for the owner: 6-9, 11-14.
