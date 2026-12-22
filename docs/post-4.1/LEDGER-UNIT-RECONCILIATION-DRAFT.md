# Ledger rows assigned to units P1 to S3b: closing evidence

Pete, 22 Dec 2026, main 49201880c. A reconciliation, not a re-audit. Code was read only where no evidence was named; a code reading is a hypothesis until the page is walked.
Assignment sources: the AR-79 plan (AR-F, AR-G, AR-H rows, carried into units W1 to S3b by the 9 Dec restructure), the AR-F finding table (e61e360d), Daisy's single words record (branch lane-daisy-fgh-prep ac043f4e, docs/coordination/ux/completion-4.1/ARG-KATA.md).
Outside this table: rows closed by AR-A to AR-E before P1; L-31 (assigned to S4); rows assigned to no unit.

Counts: CLOSED 38, S4 13, EXCEPTION, owner 22 Dec 5, NO EVIDENCE NAMED 11 (of 67 lines)

| Row | Unit | Status | Closing evidence, or what is there now |
|---|---|---|---|
| L-77 | M1 | CLOSED | M1-F01..F04 (selftest/m1-form, m1-pintu); M1 #89 e9df266c |
| L-88 a | S2a | CLOSED | S2A-S01 and the database test (selftest/s2a-struktur); S2a #105 05773d26 |
| L-88 b | S2b | S4 | code: the school code field keeps the browser's own pattern check (src/app/pendataan/page.tsx:131-134) |
| L-88 c | M1 | CLOSED | as L-77; M1 #89 e9df266c |
| L-84 | S1 | CLOSED | S1-A01 (selftest/s1-terima); S1 #93 1dbd4144 |
| L-90 | S2a | CLOSED | S2A-S01; S2a #105 05773d26 |
| L-91 | S2a | CLOSED | Option A ruled (Sharon, S2A-STEP0-REVIEW-90cf0f9e; bulk entry judged a feature, plan of record l.35); S2A-S01; S2a #105 05773d26 |
| L-120 | S3a | CLOSED | F1-B01..B05 (selftest/f1-bentuk); F1 #84 81eaafd8; page S3a #140 00929be1 |
| L-125 | S1 | CLOSED | S1-R01 (selftest/s1-hak), F1-B04; S1 #93 1dbd4144 |
| L-130 | S2a | CLOSED | S2A-B05 (selftest/s2a-pulih); S2a #105 05773d26 |
| L-150 | S2a | CLOSED | S2A-B05; S2a #105 05773d26 |
| L-15 | K1 | EXCEPTION, owner 22 Dec | code: tur.sd.6.isi still promises «yang sudah dikuasai»; the tour is dormant |
| L-17 | S2b, S3a | S4 | code: 23 keys still «topik», 2 «bidang kompetensi», «Penguasaan per bagian» (words written in ARG-KATA §2.1). The heading «Penguasaan per bagian» becomes «Capaian Pembelajaran» instead (owner, 22 Dec, UX-41) |
| L-18 | S2a | S4 | code: config.ketuntasan.arti says «pelajaran» for the unit with the pass mark (decided: «bab») |
| L-19 | W1, S3a | S4 | part: «Demonstrasi» held by ARC-K01 (W1 #82 1c3d6829); EN «Assessment» still stands for «Tes» (jenis.mode.TEST) |
| L-20 | W1 | CLOSED | ARC-K01, rule academic-year (selftest/kata-terlarang.json); W1 #82 1c3d6829 |
| L-21 | W1 | CLOSED | ARC-K01, rule learner-en; W1 #82 1c3d6829 |
| L-22 | W1, S3a | S4 | part: «percobaan» held by ARC-K01 (W1 #82 1c3d6829); «sesi» still used for a sitting (mengajar.murid1.dikoreksi, .dihitung_ulang) |
| L-23 | W1 | CLOSED | ARC-K01, rule peserta-di-halaman-pimpinan; W1 #82 1c3d6829 |
| L-24 | S1 to S3a | S4 | code: EN «educator» in 13 keys, «institution» in 4; ID «pendidik» in 2 (only the teacher-tour wording is deferred, 21 Dec) |
| L-25 | W1 | S4 | part: card, email and class-card words held by ARC-K01 (W1 #82 1c3d6829); one EN key still says «class teacher» |
| L-32 | AR-G (no pass named) | EXCEPTION, owner 22 Dec | code: the error page shows the reference but no «Laporkan masalah» link; it also tells a learner «pengelola sekolah Anda» (docs/coordination/reviews/sharon/LEDGER-RECON-PUSH-OK.md, a6654d397). Its learner sentence is fixed in S4 |
| L-34 | S3b | S4 | code: /belajar/[tugas]/lanjut joins subject and title itself (l.166), so the subject repeats; other pages use namaBab. Not a words change: needs its own test |
| L-49 | S3b | S4 | code: «dipelajari lagi» (siklus.target.lihat_ulang, hasilbelajar.buka_arti) beside «baca lagi» |
| L-65 | S3b | S4 | code: sync.offline still «Sedang luring» |
| L-72 | S1 | EXCEPTION, owner 22 Dec | code: the key-correction page gives old and new key as letters only (the choices are listed above them) |
| L-73 | S1 | NO EVIDENCE NAMED | a wording judgement («step 2 is wordy») |
| L-85 | S1 | EXCEPTION, owner 22 Dec | ruled by Sharon 22 Dec: not shown in 4.1 (needs a new database read and grant; the refusal already says enough); post-4.1 the school's remaining figure and one's own may be shown to someone who may draft (docs/coordination/reviews/sharon/LEDGER-RECON-PUSH-OK.md, a6654d397) |
| L-89 | W1 | CLOSED | ARC-K01, rules academic-year and tahun-ajaran-pendek; W1 #82 1c3d6829 |
| L-92 | S2a | S4 | code: config.empty «Belum ada.» on Sistem & Konfigurasi (konfigurasi/page.tsx:1897, 1901) |
| L-93 | S2a | S4 | code: config.laporan.tanpa_kelas still says «di atas» |
| L-95 | S2a | NO EVIDENCE NAMED | the year-end screen was not re-walked |
| L-97 | S2b | NO EVIDENCE NAMED | class rows now read the phrase alone (S2B-U10, selftest/s2b-blok); the grid legend still reads «Tanda — berarti data belum cukup», and whether a figure withheld for privacy shows «—» there is not established. Sharon, by code reading: nothing false is left, the legend is only on the class topic grid where «—» means below the minimum or no figure; a walk confirms (docs/coordination/reviews/sharon/LEDGER-RECON-PUSH-OK.md, a6654d397) |
| L-98 | S2b | NO EVIDENCE NAMED | the «dari 10» line was not found by reading |
| L-100 | S2a | S4 | code: maintenance «Batalkan» opens a confirmation whose other button is «Batal» |
| L-135 | W1 | CLOSED | W1-L01/L02 (selftest/arc-lokal); W1 #82 1c3d6829 |
| L-136 | W1 | CLOSED | W1-L01/L02; W1 #82 1c3d6829 |
| L-137 | S2a | NO EVIDENCE NAMED | with L-95 |
| L-138 | S2b | NO EVIDENCE NAMED | letters are given by position on each page; the two pages not compared |
| L-140 | W1 | CLOSED | W1-L01/L02; W1 #82 1c3d6829 |
| L-145 | S3a | NO EVIDENCE NAMED | both «handed in» and «submitted» are still in use on teacher screens; the one page not identified |
| L-146 | S2a, S3b | EXCEPTION, owner 22 Dec | code: both phrases unchanged (Daisy graded it optional) |
| L-158 | K1 | CLOSED | K1 tests (selftest/k1-*); Sharon K1-r5-FINAL-460b0f89; K1 #88 710b5148 |
| L-01 | H1 | CLOSED | H1-L01; H1 #86 86acf88b |
| L-02 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-03 | H1 | NO EVIDENCE NAMED | signed-out pages not reproduced; staff page titles at 320 never measured |
| L-04 | H1 | CLOSED | H1-L04; H1 #86 86acf88b |
| L-05 | H1 | NO EVIDENCE NAMED | one breadcrumb page not reproduced; the others never measured |
| L-06 | H1 | CLOSED | H1-L06; H1 #86 86acf88b |
| L-07 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-09 | H1 | CLOSED | answered as a question, no code (H1-BUILD-RECORD) |
| L-10 | H1 | CLOSED | answered as a question, no code (H1-BUILD-RECORD) |
| L-39 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-40 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-41 | H1 | CLOSED | H1-K03; Sharon 15 Dec 05:30Z; H1 #86 86acf88b |
| L-42 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-50 | H1 | CLOSED | H1-L50; H1 #86 86acf88b |
| L-51 | H1 | CLOSED | H1-L51; H1 #86 86acf88b |
| L-52 | H1 | CLOSED | Z-UX corrected their measure: not reproduced (45df0ee5) |
| L-53 | H1 | CLOSED | H1-K03; H1 #86 86acf88b |
| L-87 | H1 | CLOSED | H1-L87; H1 #86 86acf88b |
| L-110 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-111 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-139 | H1 | NO EVIDENCE NAMED | empty lists and unnamed regions not reproduced; «inconsistent regions» on the Dekan's pages not measured |
| L-153 | H1 | NO EVIDENCE NAMED | not reproduced on two pages; the walker noted the page meant may be another |
| L-159 | H1 | CLOSED | not reproduced at the H1 before-walk (claude/audit-79-world 401612fe, FINDINGS-ON-MAIN.md) |
| L-76 | M1 | CLOSED | closed in AR-B (plan); E3b check (selftest/e3b-db), selftest/arb-masuk |
