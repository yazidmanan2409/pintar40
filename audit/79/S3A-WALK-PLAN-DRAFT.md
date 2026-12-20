# S3a walk plan, DRAFT (Z-UX, 21 Dec): Mengajar and the teacher chrome

Source: Pete's spec `docs/post-4.1/S3A-SPEC.md` @ claude/s3a-spec 2a0f306b7 (§1 rows 1-10, §3 tests, §4 what I walk), working agreement of 19 Dec (spec lists every page, figure, key, state; fixes at the shared authority; red-first with proof; DB-up suite before freeze; pre-freeze checkpoint then one freeze; direct messages). Baseline = main at S3a's base (150fe59c today; fixed at the checkpoint). Remote head stated at start and end of every walk; one verdict «S3a-rN @ sha».

## 0 · Two walks
1. **Pre-freeze checkpoint (Second Eye's local candidate):** the same checklist, run on a checkout of the candidate sha he gives me (local build, branch not needed); findings fed back before the freeze; not a verdict.
2. **The frozen head:** once, in full, against the owner's line (only a breach of the owner's rule or the spec blocks; the rest is LATER).

## 1 · Readers (spec §0, row 8-10, S3A-U10), each ID and EN, both routes (`/mengajar/<class>` and `/mengajar/<class>/bukti`)
| Reader | Must get |
|---|---|
| (i) the class's educator (Mengajar context) | 200, figures as today |
| (ii) a leader of the same school with NO educator grant (Mengelola context) | 307 to the context chooser; body = title only, no figure/count/cause; byte-identical to a nonexistent class id apart from the typed id |
| (iii) a holder of both roles | Mengajar context: 200 with the educator view; Mengelola context: 307 to the Mengajar chooser, never a silent switch, no data drawn |
Also the leader's side (spec §4): the class report through `dari=pimpinan` draws the phrase alone, no headline, no tally block, no participants or roster figure; same for every shared component S3a changes (KomposisiKelas band outline appears on both sides, adds no figure).

## 2 · Class states for the teacher (fixtures I write; synthetic) — headline sentence per state (Daisy keys `mengajar.kelas.kepala.*`), ID and EN, counts at 1, 5, 25
none assigned · scheduled («dijadwalkan») · open, nobody submitted · open, some · open, all · closed (with and without a scheduled close) · more than one open (the «Asesmen lain yang sedang dibuka: k» line) · class with 0 students (the guard sentence) · professional-learning class (NO headline, never a «mengumpulkan» claim). Each: one headline directly under the title and BEFORE MenungguAnda / PemilihKelas; setup facts under it; one plain paragraph, no role or live region; the bar aria-hidden; no row of boxes.

## 3 · Checks per page at 1280 / 390 / 320, ID and EN
Pages: class page, bukti (words only), siapkan, uji-cepat, ulang, soal, murid, siapa, langkah, umpan-balik (dark by D-6: walked as absent) .
- C1 exactly ONE primary action by the rule (Bukti when an assignment is open/closed with submissions; Siapkan otherwise and for PD classes); every other former button is a quiet row-link with the same destination and the same condition (ringkasan only non-PD; PD record only PD; umpan-balik only while open); «Langkah berikutnya» is not a button label.
- C2 lists of destinations are BarisTautan (chevron equal on every row, 44 px, whole row), sections are Bagian (heading level by position, lettered badge read «Bagian A»); reading order = visual order.
- C3 educator guard still the door on every touched page; no figure for a refused reader.
- C4 lowest band: the class distribution's lowest span carries the 2 px ink outline (measured), on the class page AND on the leader's class report; every number still in the legend; bar aria-hidden.
- C5 words: bukti intro and tour step say the phrase and the own-class progress line only (no cause, no count); retired keys gone; no certifying-result detail on any teacher result page (ruling 74, O-7).
- C6 scheduling unchanged: for the fixture assignment in each of ACTIVE (ordinary), ACTIVE (PD), scheduled, ended, withdrawn the hooks and links match the base capture (data-akhiri-buka, data-jadwal-buka, data-materi-berakhir…), the same accepted and refused results for a typed schedule (including the «sampai» field refusal and typed values coming back), same dates in the school's zone; a repeated submission makes no second change.
- C7 accessibility: keyboard order, focus rings whole (incl. inset rings in row-links), 44 px, forced colours, reduced motion, no horizontal overflow, print per page (visible or not), no review-annotation markers (catatan*, .tag «Baru»).
- C8 before/after: for every state the same figures as the base (S3a adds none); base capture on main at the S3a base with the same world.

## 4 · What I need from the build
1. The candidate sha and how to build it (branch or patch), for the pre-freeze walk.
2. Stable hooks on the new blocks: `data-kepala` (headline), `data-aksi-utama` and `data-aksi-tenang` (primary and quiet links), `data-pita` kept, so I count without reading words.
3. The S3A-U05 table (file, call, reader, verdict) in the PR, and the S3A-U10 render captures.
4. A list of the journeys that read the teacher pages (grep of `audit/*.mjs`, `audit/staging/*.mjs`).

## 5 · Fixtures (mine; `audit/dunia/fiksasi/s3a-*.sql`)
Teacher with classes in each state of §2 (and a PD class); a leader without the grant in the same school; a holder of both roles; a class with 0 students. Names synthetic. I check first what the base world already holds (smp.guru8a, the K1/DS classes).

## 6 · Out (named so nobody walks them)
R11 (session-strip truncation), R12 (suggestion/«Lewati»), learner and certificate pages (S3b), everything else (S4).

## 7 · Amendments after Second Eye's answer (21 Dec 22:19Z; spec head 21fbf1690)
- **Twelve routes, not ten:** the Mengajar index (home), the class page, bukti, langkah, murid/[orang], siapa, siapkan, soal, uji-cepat, **uji-cepat/hasil**, ulang, umpan-balik. Every check of §3 runs on all twelve; the three-reader check (S3A-U05) runs on all twelve, ID and EN.
- **S3A-U11 (certifying result pages):** on a certifying (POST_TEST) fixture every result page (murid/[orang], uji-cepat/hasil, siapa, bukti, soal and ulang where they show a result) shows counts only, no per-question or per-objective verdict (ruling 74, O-7); I read the pages, not only the tests. Needs a POST_TEST fixture with submissions.
- Hooks promised: `data-kepala`, `data-aksi-utama`, `data-aksi-tenang`, `data-pita` kept, `data-tally`. U05/U10 tables go in the PR body, shown red on main first. Journeys that read the teacher pages are listed by Second Eye (selftests a1-layar, arc-c2, arc-c5b-r5de, arc-l166, b5a, b6c, experience; audit b5-ujung, b6-cetak, b8-jalan, c12, e1-navigasi, e4b1-siapkan, e4d-penerima, e7-laporan, journey, l134-layar, laporan-jalan, rb-ujung, siap-jalan, studio-ujung; audit/staging golden-*): I read the classification in the PR.
- Reader fixture (Second Eye's stack): school «Sekolah Sintetis Siklus», siklus-guru (EDUCATOR on the cycle class), siklus-kaprodi (head of department, no educator grant); both roles = an EDUCATOR role_assignment for the kaprodi on that class (app.seed_intent=synthetic); a leader in Mengelola asking /mengajar/<id> gets 307 to /?untuk=MENGAJAR&alasan=lain&lanjut=<route>. DST case: a throwaway school in a zone with DST (Indonesian zones have none).
- **Candidate:** a fresh branch from main (name and sha at the pre-freeze checkpoint) with the build recipe (siap.sh, supabase db reset, synthetic env, npm run build, start on 3999).
