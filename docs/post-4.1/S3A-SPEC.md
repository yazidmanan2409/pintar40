# S3a: Mengajar and the teacher chrome on the design blocks (specification)

Status: DRAFT for the builder's read and amendment, 18 Dec 2026, against main `c55a937a8`. Author: Pete. It states what S3a builds, what it does not, the first step (the leader-surface check), the tests (red first), what Z-UX walks and what Daisy checks. Where the code was not read to the line, the row says «TO VERIFY (builder)». The design record that governs: `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` (S3a row of §4.3; R1, R9, R11), `blok/` (blocks 01, 02, 04), `blok/ADOPTION-PLAN.md` (the five conditions), and the plan-of-record entry on S3a scheduling («capture the current scheduling rules before rewriting the page»).

## 0. The first step: the leader-surface check, by call (owner's process change, 18 Dec)

Before the first line of S3a is built, the builder runs S2B-U12's method over S3a's pages: enumerate BY CALL and BY IMPORT every shared component the S3a pages draw, and list every leader-facing page that draws the same component. A shared component changed for the teacher changes the leader's page too. The result is attached to the PR as a table (file, call, reader, verdict), and any hit is fixed in the one authority, not on the page.

What I read on main (the builder confirms or corrects):
- The S3a pages (`src/app/mengajar/**`, nine routes) are educator pages: they draw `persona="educator"` and refuse any other reader with `HalamanPenolakan`. TO VERIFY: that a leader (head of department, Dekan) can never be served one of these pages (the database decides; the layout only guards the working context).
- Shared components S3a will touch that leader pages ALSO draw (by import): `src/components/bukti` (index: `PasanganBukti` only on `mengajar/[kelas]/bukti`; `NilaiLaporan`, `KartuKetiadaan`, `BelumDapat`, `PopulasiKelas` on Pimpinan, its branch pages, the school summary and the class report), `src/components/menunggu/MenungguAnda` (Pimpinan draws it with `persona="staff"`), `src/components/umpanbalik/HasilKelas` (also `/pimpinan/[simpul]/umpan-balik/[siklus]`), `src/components/BarisHasil`, `src/components/koleksi/*`.
- The route out: `/mengajar/[kelas]` links to `/edukator/ringkasan?kelas=…&dari=kelas`, the class report that S2b made reader-aware (a leader through `dari=pimpinan` gets the phrase alone). TO VERIFY: that `dari=kelas` is the educator's own class by the same reader switch and that no new link from S3a carries a leader into an educator-only draw.
- **The builder's day-one check on main `c55a937a8` (Second Eye, relayed by Bob): four hits, all in `src/app/mengajar/[kelas]/bukti/page.tsx`** (~lines 106 and 186: the withheld keys `keliru_tertahan` and `bagian_tertahan` with counts; ~lines 243 and 250: `PopulasiKelas` with no persona gate), none elsewhere in `mengajar`, the teacher chrome or its components. Not a breach today: the page's door is the educator guard (`ajar.kelas`), so these are the educator's own class figures. They become requirements (rows 8 to 10 below).
- Rule S3a must not break: on any leader-facing surface a withheld figure is the phrase alone; the class participants figure and the roster headcount are never drawn on a leader's class view (S2b). A participation block built for the teacher (block 02) is educator-only by the reader switch, not by the page it sits on.

## 1. Scope (in)

| # | Change | Where (main c55a937a8) |
|---|---|---|
| 1 | **R1: the teacher's class page opens with one headline sentence about the state of the class** (for example «2 dari 3 murid belum mengumpulkan; ditutup Selasa»), drawn from the existing readings, with the educator's own participation as block 02 (the tally sentence and at most one decorative bar; `aria-hidden`, no role). The setup facts (subject, student count, lesson count) move under it. Words are Daisy's; no new reading and no new data. | `src/app/mengajar/[kelas]/page.tsx` (the `pin-facts` list and the heading block) |
| 2 | **R1: one primary action and quiet links.** The buttons today are six to eight (`Siapkan`, `Uji cepat`, `Bukti`, `Ringkasan Kelas`, `Langkah`, `Umpan balik`, the professional-learning record). One primary (the next thing the teacher can do, chosen by the existing state) and the rest as quiet row-links (D1's primitive), same destinations, same conditions (class kind, flags). «Langkah berikutnya» stops being a button label. | same page; `src/app/mengajar/[kelas]/langkah/page.tsx` for the label |
| 3 | **Row-links and sections** on the S3a pages: lists of destinations use `BarisTautan`; sections use `Bagian`. | `src/app/mengajar/**`; `data-lk`-style hooks kept as in S2b if tests read them |
| 4 | **R9: the lowest-band fill** on the class distribution: the ring and hatch carry the 3 : 1 contrast on every drawing of it; if only the fill carries it, darken the fill (an existing teal) or outline it. | the class distribution drawing: TO VERIFY (builder) where it is drawn (`src/components/bukti`, the class report) |
| 5 | **R11 (if cheap): the context switcher** shows the full role and school, wrapping instead of truncating. If it is not cheap, it is LATER and the PR says so. | `PemilihKelas` / the chrome: TO VERIFY (builder) |
| 6 | **Scheduling (plan of record):** capture the CURRENT scheduling rules of the class page (date and time handling, refusals, repeat submissions, L-120 tied to a concrete before-and-after case) in a test BEFORE the page is rewritten, so the rewrite is proved not to change them. | `UbahJadwal`, `AturPengerjaan`, `AkhiriPenugasan` (`src/components/mengajar/`), their actions in `src/app/mengajar/*.ts` |
| 7 | **Teacher-side words that the one phrase touches** (Daisy: `mengajar.bukti.intro`, tour `tur.pg.6.isi`): they say the phrase (and the teacher's own-class progress line), not the retired wording. | the bukti page, the tour |
| 8 | **The educator guard stays the door of every page S3a touches** (`ajar.kelas` and the refusal page for any other reader); no page loses it when moved onto `Bagian`, `BarisTautan` or `NilaiLaporan`. | `src/app/mengajar/**` |
| 9 | **If the bukti page moves onto `Bagian` or `NilaiLaporan`, its withheld lines and `PopulasiKelas` stay educator-only by a persona gate, never ungated in a shared component** (the four hits above). | `src/app/mengajar/[kelas]/bukti/page.tsx`, the shared components it draws |
| 10 | **A person who holds both roles** (a leader who is also the class's educator) gets the EDUCATOR view of the class on S3a pages (ruling); a leader with no educator grant gets the refusal and no figure or cause. | the same reader switch as S2b |

## 2. Out of S3a (named so nobody builds them)

R12 (the evidence-derived suggestion and «Lewati»: new data about a teacher's decisions, 4.5); the learner and certificate pages (S3b); everything left (S4); the working-dot chevron shift, the three review-marker keys, «Perpindahan», the calculation date (post-4.1); any change to the calculator, a migration, a grant or a word that is not named above. S3a changes no authority: every act is still the database's to decide.

## 3. Tests (red first)

| ID | Level | Asserts | Plant (turns it red) |
|---|---|---|---|
| S3A-U01 | unit | The class headline sentence is built from the existing readings for each state (nobody has submitted, some, all, closed, none assigned), ID and EN, count forms right at 1, 5 and 25 | a state that draws a count the reading does not hold; a hard-coded string |
| S3A-U02 | component | Block 02 on the teacher's page: the tally sentence first, at most one decorative bar (`aria-hidden`, no role), no row of boxes | a role on the bar; a box row |
| S3A-U03 | component | Exactly one primary action; the quiet links keep every destination and every condition of today's buttons (class kind, flags) | a lost destination; two primaries |
| S3A-U04 | static | S3a pages draw lists of destinations through `BarisTautan` and sections through `Bagian`; no hand-built list or section | one planted on each |
| S3A-U05 | by call (the check of section 0) | Every leader-facing caller of a shared component S3a changes still draws the phrase alone for a withheld figure, and no teacher-only participation or roster figure; the sweep enumerates by call and by import | a leader page that draws the teacher's participation block; a count beside a withheld figure |
| S3A-U06 | component | The educator's own-class progress line and the headline appear for the educator and NOT for a leader reader of the same class report (reader switch; stricter form when unsure) | the block drawn for a leader |
| S3A-U10 | render, the bukti page | The page rendered as (i) the class's educator (the figures and the participation as today), (ii) a leader of the same school with no educator grant (the refusal; no figure, no cause, no count), (iii) a person holding both (the EDUCATOR view); each ID and EN | `PopulasiKelas` or a withheld count drawn without the persona gate; the guard removed; the both-roles case giving the leader view |
| S3A-U07 | unit | The scheduling rules captured BEFORE the rewrite (the cases of section 1 row 6) hold unchanged after it: the same inputs give the same accepted and refused results, the same dates in the school's zone, a repeated submission does not make a second change | a rewrite that changes one rule |
| S3A-U08 | static | The lowest-band mark carries the 3 : 1 contrast without the fill (ring or hatch present on every drawing) | a drawing with the fill alone |
| S3A-U09 | unit (keys) | Daisy's keys exist in ID and EN; retired keys are gone from the dictionary and the source; the teacher words (row 7) say the phrase | a missing EN key; a retired key put back |
| S3A-K01 | scan | The review-annotation scan (D1) stays green over the changed pages in source and built output | a «CATATAN» string on a page |

Journeys: every journey that reads the teacher pages by their old words or structure is swept in the same change (the lesson of D2 and S2b): the builder lists them in the PR from a grep of `audit/*.mjs` and `audit/staging/*.mjs`, and the walk reads them. Route tests of a streamed page resolve the page before comparing (the S2b helper).

## 4. What Z-UX walks

The class page, the bukti page, the siapkan, uji-cepat, ulang, soal, murid, siapa, langkah and umpan-balik pages at 1280, 390 and 320 in ID and EN, for a teacher with: a class nobody has submitted to, some, all, a closed assignment, a professional-learning class, and no assignment. The headline sentence; the one primary and the quiet links in reading order; chevrons on one line; the tally block; focus rings whole; 44 px targets; no horizontal overflow; reduced motion; print per page (visible or not). And the leader's side: the class report through `dari=pimpinan` still draws the phrase alone with no teacher block.

## 5. What Daisy checks

The headline sentences for every state in both languages (and the read-aloud form), the tally and attempt lines of block 02, the quiet-link labels, `mengajar.bukti.intro`, `tur.pg.6.isi`, the context-switcher label, plural forms at 1, 5 and 25.

## 6. Sharon's conditions carried

Never lines of block 02 and the S2b rulings: a count only where the reader is authorised for the same group and period; nothing here adds a figure the teacher did not already hold; no certifying-result detail (ruling 74, O-7: counts only, no per-question or per-objective verdict on a certifying sitting) on any teacher page that shows a result. One fix at the one authority, swept over every caller, and every journey that reads these pages swept in the same change. The build is read on its own frozen head, with CI and journeys on that exact sha.

## 7. Open points for the builder's read

(a) Which readings give the headline sentence for each state (no new data)? (b) Can a leader ever be served a `/mengajar/**` page (section 0)? (c) Where is the class distribution drawn and does the ring carry the contrast today (row 4)? (d) Is R11 cheap (row 5)? (e) The inventory of scheduling rules for row 6: list them from the code first, then pick the before-and-after cases.
