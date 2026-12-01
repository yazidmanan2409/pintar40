# AR-C build record (ar79/ar-c)

Scope: AUDIT-79-AR79-PLAN.md «AR-C» (Bob's brief 22:01Z). Each row is built red first, with local evidence (lint, tsc,
static, the db sweep and the app tests), callers walked, and the proxy read. Records are struck through, never deleted.
Times are UTC; a run's result is quoted with the time it was read.

| Row | What | Red | Fix | Evidence | Sharon | Daisy |
|---|---|---|---|---|---|---|
| 0 | pre-commit eslint gate after sensitive-scan (SEC-G03) | caae6f21 | 3e48e03a | lint 0 errors, tsc, static 1041/0 | MET | n/a |
| 1 | C-1: one rule for the result in force (ARC-C101, ARC-C102); migration 319 `20270128160000_one_rule_for_the_result_in_force.sql`, ~~sha256 `ac58f7606894047baec7e80dbf5131f71b87e172ab03d200a8070d1179a71ea8`~~ (amended in place for row 2 by Sharon's ruling (a), 00:55Z; the new sha is recorded when it is committed), DDL and grants only, writes no data | 12877557 | 22c936de | lint 0 errors, tsc; sweep 1409/0 (F38-W07 PASS) and app 234/1 (F22-K06, app-only, known) on 22c936de; static 1046/0 on the merge 93026b31 (read 00:33Z) | MET at 93026b31 (00:38Z; sha recomputed; the 00:20Z staging redraft stands) | n/a |
| 6 | one verdict word per bersertifikasi; L-14 «semua» only when every finished chapter is decided (ARC-K01, ARC-K02) | 974ea005, d9b5ff44 | a97fe30c; captures e424ba02 | static 1043/0, sweep 1407/0, app 234/1, job B 82 + BD11 (S21d PASS) | MET at e424ba02 (23:45Z) | verdict 6109798e: one wording fix, below |
| 2 | C-1's consumers (§3a): every my_cycle_state consumer reads pre/post_in_force; the result page and «Apa berikutnya» answer while a retake is open (L-54) (ARC-C201) | 0533717f | d0155dd0 | static (direct) PASS | | |
| 2 | §5, the approved retake on the result and «Apa berikutnya» (L-56, L-57) (ARC-C202) | 49abdeef | 4737f118 | red then green, shown directly | | |
| 2 | §3's numbered sentence: Sharon's ruling (a) (00:55Z): 319 amended in place, my_cycle_state's ninth column post_percobaan_ke; Daisy's «Row 2» (ece87871): hasil.ulang_berjalan_ringkas where there are no ordinals (ARC-C101/C102 restated, ARC-C203) | df22258a; 63f29709 (ARC-C103, §4 read) | 8423df8c (app); 958a559e (319 amended: post_percobaan_ke and berlaku_murid_kelas, sha256 `292bad4a7acbe2598a763ab0b93f0fab9a9f1581e0fd7f48725f4790f36fd645`, writes no data) | ARC-C203 red then green directly; ARC-C101/C102/C103 red on the old 319, green after a reset on 958a559e | 319 at 292bad4a MEETS the design on (a) and (b) (01:29Z); ARC-C102 widened to protect the choice (her ask) | |
| 6a | Daisy 6109798e: «Apa berikutnya» says `siklus.target.lanjut_belum` («Bab ini sudah selesai dikerjakan.» / «This chapter is finished.») for both kinds; `lanjut_belum_lulus` retired | c0e352bb | 17b535f0 | lint 0 errors, tsc, static 1046/0 (read 00:45Z); app 233/2 (F22-K06 known; C1W-J02 «tuple concurrently updated», caused by my concurrent targeted run, re-run pending); job B on d0155dd0 running | | |

| 2 | §4 page side, the teacher's attempts grouped by berlaku_murid_kelas (L-43, L-55, L-134) (ARC-C204) | bd791f89 | 63e5993c | ARC-C201–C204, Z-K01-02/03, DAISY-04, ARC-K01/K02, ARC-C101–C103 green on aca6cae3 (01:58Z) | MET on code (02:05Z); the words are Daisy's | |
| 2 | five source pins restated to the sitting in force (POLISH3-HASIL-01, B5B-HASIL-K01, D78-A01, D78-B01, DAISY-40-SERTIFIKAT-01): the sweep on 958a559e found them (1408/5, static 1045/5); same checks, in-force sitting | — | 2d45ee35 | the five PASS | RESTATEMENTS, not regressions (02:05Z): each moves a result read to the in-force sitting, C-1 exactly | |
| 2 | ARC-C102 widened (Sharon 01:29Z): no caller picks a sitting of its own; a planted LIMIT 1 in berlaku_murid_kelas caught | — | aca6cae3 | PASS | MET (02:05Z); 319's sha recomputed at 234e5c3c: 292bad4a…, the staging redraft stands | |

L-66 (Sharon 02:11Z: the chapter's certificate page shows the CERTIFICATE HELD; ~~her acceptance of DAISY-40's restatement to post_in_force~~ struck by her). Red 49dd261d: ARC-C205 and DAISY-40 restated to held first (static, red), ARC-C206 (app, four cases). Finding (02:31Z, to Sharon): ARC-C206 PASSES on the existing code in all four cases (an AR-A fallback already opens the held certificate when the in-force sitting has none; the test corrected in d240a3e0), and held first would change issuance of a later passing attempt's certificate. ~~Ruling awaited; no fix applied.~~ Sharon ruled (i) (02:35Z; her «held first» struck): the sitting in force decides only issuance (V-6a), the certificate held opens whenever it has none (lama()). No page change. ARC-C205 and DAISY-40 restated to (i) with a fallback plant; ARC-C206 gains (e), a later official pass issued and shown. All PASS. b5fc3cc3 accepted.
Full run on b2076dea (read 03:05:41Z): lint 0 errors, tsc; static 1052/0; sweep 1415/0; app 235/1 (F22-K06, known); C1W-J02 alone PASS. Sharon: L-66 (i) MET at b2076dea, row 2 MET on her side (02:51Z).

| Row | What | Red | Fix | Evidence | Sharon | Daisy |
|---|---|---|---|---|---|---|
| 2 | Daisy's captures verdict (13fd3347) fixes 1, 3, 4: no ulang_boleh/disetujui while a retake is open; the fold's chevron on its line; no empty track on a certifying Hasil Belajar row (ARC-C207) | 138f7bff | fa7c7fa5 | ARC-C201–C204, C207, ARC-K02, Z-K01-02 PASS | | |
| 2 | Daisy's fix 2 on Sharon's ruling (a) (02:56Z): 319 amended in place, berlaku_murid_kelas returns bersertifikasi, ~~sha256 `292bad4a…`~~ now `ebdc2adccba6acb8def82088fd86d77eabd8528b3f51443aa645da4d792ee528`, writes no data (ARC-C103 restated; ARC-C102's plant restated to the new shape, 653e340f) | 95149f3b | dfd568cb | ARC-C103 red on the old 319, ARC-C101–C103 PASS after a reset (03:06Z); shape read in the terminal | sent 03:11Z | |
| 2 | Daisy's fix 2 page (ARC-KATA «Row 2 fix 2», 0761b26e): verdict word first through mengajar.baris.putusan by the sitting's bersertifikasi; the gate reason on its own line; _arti alone for an unreadable gate; «di bawah target» gone from the teacher's row (ARC-C208 static, ARC-C209 app); Z-K01-02, M3-K01 restated to the new words | 26d661ba | 47e29fd1; 9c28b0d6 | ARC-C208 red then green; ARC-C209: finding on the running app, an all-overridden in-force record drew the no-evidence card (learner.result below_minimum, have 0), fixed in 9c28b0d6 for exactly that case; ARC-C209, C206 PASS | sent 03:11Z | questions sent 03:12Z (di_bawah_target elsewhere; unknown purpose; non-certifying unreadable gate) |

Full run on 9ec74b7c (read 03:42:26Z): static 1051/3 and sweep 1414/3 (F06-S04, UX1-S3-KATA-01, D78-E01: fixed in 891dbc38 and ebb42649); app 236/1 (F22-K06: Bob's T-F22-K06 row, the owner's addition, to fix before ready-for-settle); C1W-J02 PASS.

| Row | What | Red | Fix | Evidence | Sharon | Daisy |
|---|---|---|---|---|---|---|
| 2 | Sharon's C-RW1 (03:15Z): «Tidak dapat dihitung» only from the database's L-134 signal (daftar_pengerjaan, per sesi_id); no row and no signal reads Daisy's mengajar.baris.tanpa_hasil_resmi (be887731) | 2c2a9f00 | ebb42649 | ARC-C204 red then green; ARC-C209's PREVIEW plant red on 9ec74b7c's page code («Tidak dapat dihitung»), green on 86e1aa8d | MET (03:50Z); noted limit accepted: an EARLIER overridden attempt reads «Tidak ada hasil resmi» (the signal names only the latest sitting per assignment), under-claiming but true | |
| 2 | Daisy's three answers (5ed9f64f): the kind unknown shows the figure only (mengajar.baris.angka); the «Minta membaca lagi» list word first by berlaku_murid_kelas's bersertifikasi; the reports' objective cells keep «di bawah target» | 2c2a9f00 | ebb42649 | ARC-C208 | restatements accepted (03:50Z) | |
| 2 | Daisy's recapture verdict (7569a010) R2-A (the disclosure one row, its nowrap winning the cascade, no turn under reduced motion, the record one full-width column) and R2-C («Lulus · 6 dari 6 soal») | 26da9453 | ebb42649 | ARC-C210 | | |
| 2 | R2-B: Sharon ruled (03:33Z) tujuan_belum_tercapai already reads counted sittings only (official_sessions); ARC-C211: attempt 1 alone 2 objectives, attempt 2 overridden 2, planted (counted) 0. ~~Daisy's tujuan_arti_dari («Dari Kesempatan ke-{n}»)~~ retired by her for (b), no shape change: mengajar.murid1.tujuan_arti_dihitung when the latest does not count, tujuan_tidak_dihitung with no list when none counts (4bd478dc) | 5a4447d7 (ARC-C212) | b733aadd, dae070be | ARC-C211 PASS; ARC-C212 red then green; B5C-MURID-K01 restated | R2-B MET (03:50Z) | |
| 2 | Restated to Daisy's words or shape, same checks: D2R-H08, D2R-C06, D2R-C08, LAPORAN-MURID-01, M3-K01, D78-E01, UX1-S3-KATA-01 (accepted 03:50Z); B5C-MURID-K01 (after) | — | ebb42649, dae070be | PASS | accepted, B5C to confirm | |
| 6 | kata-terlarang ~~v3 (dcc9d6e8)~~ v3.1 (be887731), verbatim: the three outcomes apart; Daisy's plant refused by tiga-hasil-satu-teks and belum-lulus-pasti | 9fa76e81 | 37ee1188, 3b84ab30 | ARC-K01, 20 rules, 13 enforced, 0 hits | | |

Disclosure fix b5fc3cc3 (UX2-PRIMITIF-01, R-PROSES-01, found by the full run on 234e5c3c).

Full run on 234e5c3c (read 02:22Z): lint 0 errors, tsc; static 1048/2 and sweep 1411/2 (the two disclosure tests, fixed in b5fc3cc3); app 234/1 (F22-K06); C1W-J02 PASS.

Open: captures at 1280, 390 and 320; the full run on 234e5c3c.

Evidence on 958a559e (read 01:51Z): lint 0 errors, tsc; static 1045/5 and sweep 1408/5 (the five pins above, restated in 2d45ee35); app 234/1 (F22-K06 known); C1W-J02 alone PASS (its earlier «tuple concurrently updated» was my concurrent run). Job B on d0155dd0: 82 + BD11 (S21d PASS).

Merges of main, with no rebase:
- 93026b31: main at 9f85c1cf (#38, #39: scripts/api, scripts/guard/rules.mjs, selftest). The only conflict was in selftest/manifest.json; both sides were kept (1541 ids, none duplicated).

Open for row 2: ~~§4, the teacher's attempts (L-43, L-55), waits on Sharon's ruling on how the teacher's list knows the in-force sitting;~~ §4 ruled (b) by Sharon (01:02Z): berlaku_murid_kelas in 319; page side ARC-C204 red bd791f89, fix 0455eccb; the home's and the chapter panel's approved retake follow the step derivation (row 3, C-2); L-66's overridden-sitting tests; captures at 1280, 390 and 320.

~~Next: row 2 (result in force and retake screens: L-54, L-56, L-57, L-43, L-55; the 11 consumers red first; the open-retake static plant; L-66 overridden-sitting tests; captures at 1280, 390 and 320, which also carry row 6's L-14 line and teacher gate cell). Then row 4 (L-63, L-47, L-118, L-119, L-121), rows 3 and 5, and row 7 (journeys A and B in full).~~

Row 2 closed (04:41Z): Daisy PASS on words and screens at 74cf1858 (code d0c927c1; ARC-KATA «Row 2 PASS», ux-1/daisy-experience ca3d9bd2); Sharon MET on C-RW1, R2-B and every restatement. One AR-H polish item, not blocking and not built here: at 390 the figure column is narrower than the card allows, so «Lulus ·» breaks (Daisy suggests min-width: max-content on it, or stacking it under the chapter name below 480px).

T-F22-K06 (Sharon MET): F22-K06 stays visible as a test-reliability issue, never an accepted exception (the owner, via Bob 03:20Z); targeted run 21/0, F22-K06 PASS.

Row 4 (L-63, L-47, L-118, L-119, L-121): Q1 ruled (a) by Sharon (04:29Z): the learner's read says when the teacher ended the sitting. Red 89c6e3c5 (ARC-C401); migration 320 `20270128170000_the_learner_is_told_when_it_ended.sql` in 5044e494 (pengerjaan_saya gains berakhir_pada = closure_at; never closure_by_person_id or closure_reason; DDL and grants only, writes no data), sha256 `8dc5b022c45e24ef5f9eb40a310f3a71c3c6c92cb21ba68b644c5d0da74a42c4` (to Sharon 04:38Z). §9 time left: red d4b0b47b, fix f5c0a3d5 (ARC-C402, format.sisa rounded down; Daisy 1c53d5a3, her plant corrected 04:36Z: 24 h gives «24 jam» / «24 h», no singular «day»). Q2 (berbatas_waktu, closes_at) awaits Sharon.
