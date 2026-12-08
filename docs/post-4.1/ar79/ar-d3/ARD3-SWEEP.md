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

## TRIAGE for the owner (18:21Z): DEFECT, LATENT or NOT A DEFECT, for the six beyond-O1 findings
Read-only, by code and the local database (no fix, no batch). **Sharon confirms each class.** Test ids are the ones that exist; «none» means no test was written.

**Premise, settled by reading the code (one function re-read by hand: release_cycle_definition):** under today's rules a chapter's POST_TEST sittings stand on ONE definition. `assign_release` is the only writer of POST_TEST assignments and takes `release_cycle_definition(release,'POST_TEST')`: the release owner's non-ad-hoc APPROVED definition, `order by (course_id is null), version desc, created_at desc limit 1`, so every class and every later assignment of that release gets the same one. The set of definitions cannot change once the course is sealed (`enforce_taught_content_immutable` refuses a new non-ad-hoc definition after FROZEN/PUBLISHED/SUPERSEDED; `save_assessment_definition` refuses a new rule or version unless the course is INGESTED, 20261209100000), and a release can be assigned only when PUBLISHED. A session's definition is its assignment's (`enforce_session_release_is_its_course`, 20261022100000). `launch_quick_assessment` writes mode QUICK on an ad-hoc definition only. A key correction builds a NEW release, so old and new definitions sit in different cells. The seeded database has no release with sittings on more than one definition. **Not settled:** data written before these guards (staging or production; the query `select plp_release_id from assessment_sessions where mode='POST_TEST' group by 1 having count(distinct assessment_definition_id) > 1` has not been run there), platform-admin or service_role writes, and a rolled-back fixture that assigns one release twice and asserts both rows carry the same definition (cheap, not written). **So O1 itself, as built in AR-D3, guards a case no product path reaches today (a LATENT rule, in the owner's terms, with the data question open); the two-test cell exists only in a world built by direct insert.**

| # | Finding | Class | Evidence | Test |
|---|---|---|---|---|
| 1 | institution.cohort_comparison | **LATENT** | mean over (person, release) cells with no definition count and no ad-hoc predicate (M0111:809-883); a mixed cell is unreachable (premise). Pemahaman withholds a mixed cell and this does not, so the same fault would pass here silently; averaging different chapters is its approved meaning (M0111:803-808, hle.ts:3776) | none; cheap fixture: AR-D3's world with a mixed chapter and 5+ learners per cohort |
| 2 | class.readiness_distribution, sebaran_murid_kelas, page band totals | **NOT A DEFECT** | counts learners by the band of each learner's own latest POST_TEST in the class (M0111:1025-1072); approved meaning «menurut Uji Penguasaan terakhir mereka» (hle.ts:3760), «dari bab mana pun» (3997); a second definition changes no count | none needed |
| 3 | institution.safety_gate_pass_rate | **NOT A DEFECT** | the unit is the sitting and the approved label says so (M0111:890-915, hle.ts:3774); retakes count as separate sittings by D12 | none needed |
| 4 | class.misconceptions | **NOT A DEFECT** on the definitions question | unit is learners per misconception code, an item-level property (view 20270123100000:293-340); **non-official sittings: SETTLED, not counted** | ARD3-M01 (PREVIEW). See the open question below about PRE_TEST and QUICK answers |
| 5 | item correctness, distractor uptake, position effect | **NOT A DEFECT** on the definitions question | unit is the item, so pooling across definitions is what an item statistic is (M0923:451-485; views 20270123100000:258-300) | none needed |
| 6 | murid_perlu_penguatan | **NOT A DEFECT** | same reading as the bands, naming the lowest band's learners (M0111:1285-1372) | none needed |

**Raised by the reading, not classified (owner's eye; not definitions questions):**
- class.misconceptions pools every mode (PRE_TEST, POST_TEST, QUICK) and release: a coded wrong answer given before teaching or in an Uji Cepat counts a learner as «recurring» although the Uji Penguasaan may have fixed it. Walked, exists today; the approved text does not say whether pre-test answers belong.
- Item correctness counts responses, not students (`count(*)`), against the label «Bagian murid yang menjawab soal ini dengan benar»; a retake counts again.
- Position effect gives a min/max range over every paper the item sat in, while the label says «dalam lembar soal» (singular).
- Cohort comparison (and Pemahaman) weight learners by their number of chapters: `avg` over (person, release) cells while `learners` counts persons.
- After a key correction the class report lists the old and new release as two rows with the same title, and the cohort mean counts a learner who sat both twice.
- The calculators outside AR-D2 and AR-D3 carry no `is_ad_hoc` predicate; only the mode filter keeps ad-hoc definitions out.
