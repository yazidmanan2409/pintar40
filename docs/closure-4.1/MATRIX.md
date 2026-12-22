# PINTAR 4.1 · requirements matrix (closure directive, section A)

**Owner of this record:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **In progress.** Units are reconciled from the original approvals first, then looked for in the specification, the code and the evidence.

**Status words:** VERIFIED PASS · FAIL · UNVERIFIED · EXCEPTION PROPOSED · EXCEPTION ACCEPTED · NOT APPLICABLE. Every row starts UNVERIFIED. «Code read» is a reading of main `35fac7b16` (`src` as at `b6a7f2a90`), not an observation, so it never makes a row pass or fail on its own.
**Finding:** *omitted* (no specification row, not built, no owner decision) · *narrowed* · *moved* (an owner or recorded decision, named) · *—*.

Short names: PoR = `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`; FR = `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md`; spec = the unit's specification.

## S2b · Pendataan, Pimpinan, Dekan (PR #133, head `66bb8022`)

Spec: `docs/post-4.1/S2B-SPEC.md` at `1cc37ec03` (branch `claude/s2b-spec`), written by Pete. Tests: `selftest/s2b-blok.test.ts`, `selftest/s2b-rute.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S2b-01 | Empty sections on Pimpinan and the school summary shrink to the heading and one line; no figure, threshold or withheld reason moves (R-3) | AR-79 plan §0a R-3; PoR 9 Dec 22:20Z (S2b); 17 Dec 02:50Z «R-3 is in S2b» | No | No | the S2b walk kept the «figures do not move» test only | UNVERIFIED | **omitted** |
| S2b-02 | The method sentences move into a «Cara membaca» disclosure (R-3) | Daisy's design reflection R-3, approved as written (owner, 26 Nov) | No | No: the topic grid and «Per kelas» still open with them (`KisiTopik.tsx`, `pimpinan/page.tsx` 273) | none | UNVERIFIED | **omitted** |
| S2b-03 | A basis under each shown figure: instrument, how many, when counted | Design Rules v1 block 04 (owner, 17 Dec); FR §4.3 S2b (F5) | No | In part: source and count told on the figures, not when | design table T1 | UNVERIFIED | **omitted** |
| S2b-04 | The phrase «Belum dapat disimpulkan.» for insufficient evidence on these pages | Owner 17 Dec 07:00Z, 07:06Z | Yes (rows 2, 3) | Yes for withheld rows and blocks | S2B-U02, U04 | UNVERIFIED | — |
| S2b-05 | A withheld row prints no learner count; no count below the minimum on a leader's page | Owner 17 Dec 07:52Z, 07:55Z (1) | Yes (2) | Yes | S2B-U02, U03 | UNVERIFIED | — |
| S2b-06 | Leader class views: no class count; nobody and too few look the same | Owner 17 Dec 07:52Z, 07:55Z | Yes (4) | Yes | S2B-U05, walk `66bb8022` | UNVERIFIED | — |
| S2b-07 | One neutral sentence for a withheld block; the moved-learner and class sentences replaced, on the school summary too; no counts of objectives | Owner 17 Dec 07:55Z (2) | Yes (3) | Yes | S2B-U04, U05b, U08 | UNVERIFIED | — |
| S2b-08 | The objectives list is not cut at eight | Owner 17 Dec 07:52Z | Yes (1) | Yes | S2B-U01 | UNVERIFIED | — |
| S2b-09 | One section primitive on Pendataan, Pimpinan, Dekan | FR §4.3 S2b (F3), R4 | Yes (5) | Yes on the four pages the spec names | S2B-U06 | UNVERIFIED | narrowed: Pimpinan's sub-pages and the intake job page left to S4 (see S4) |
| S2b-10 | Row links on lists of destinations | FR R5 | Yes (6) | Yes | S2B walk | UNVERIFIED | — |
| S2b-11 | «Kesiapan bukti» neutral, its note once | FR R6; PoR 17 Dec 07:09Z | Yes (7) | Yes | S2B-U07 | UNVERIFIED | — |
| S2b-12 | A wrong class id gives one answer | Design Rules build note | Yes (9) | Yes | S2B-J01 | UNVERIFIED | — |
| S2b-13 | The permission catalogue and the governing rules made consistent: a documented precedence rule, with tests | Owner 17 Dec 07:52Z; PoR 08:17Z | Behaviour only; reconciling the catalogue put after 4.1 | Behaviour yes | S2B-U05, U09; **no document stating the rule found** | UNVERIFIED | narrowed: the written rule |
| S2b-14 | A refusal on the key report keeps what the person typed, said where the form is | AR-F authority; PoR 14 Dec 18:54Z (a page a later unit rewrites converts there) | No | No: the note is lost on a refusal (`laporan-kunci-aksi.ts`, both Pimpinan and Mengajar) | none; not in S4's list | UNVERIFIED | **omitted** |
| S2b-15 | The same, for «Catat keputusan», the school code field and `/aktivasi/orang` | as S2b-14; L-88b | No | No | walked by Z-UX | UNVERIFIED | moved to S4 (Chief Architect 22 Dec 05:07Z; L-88b owner 22 Dec) |
| S2b-16 | A refused same-name choice and «Nama ini benar» say so | as S2b-14 | No | No: the answer is not read; the code relies on the list showing what is true | none | UNVERIFIED | **narrowed**, no decision by the owner or coordinator found |
| S2b-17 | A decision refusal says the same thing whatever the cause, held by a test, and walked for another school's decision | Sharon F3, binding (PoR 17 Dec 02:50Z, 04:25Z) | No | Yes by reading (`pimpinan/actions.ts`, one answer) | **the named test and walk not found** | UNVERIFIED | evidence missing |
| S2b-18 | L-97, L-98, L-138 on these pages | AR-79 plan AR-G | — | — | ledger reconciliation | EXCEPTION ACCEPTED (L-97, L-138, owner 22 Dec); UNVERIFIED (L-98, in S4) | moved |
| S2b-19 | L-17 («topik») and L-88b on these pages | AR-79 plan | — | — | ledger reconciliation | UNVERIFIED | moved to S4 (owner 22 Dec) |
| S2b-20 | No design-review annotations in production; existing functions and navigation kept; both languages, desktop, mobile, accessibility | Design Rules v1 conditions 1 to 5 | Yes (§3, §4) | — | S2B-K01, walk `66bb8022` | UNVERIFIED | — |

**One further item on S2b is held back** until Sharon has read it.

## S3a · Mengajar and the teacher chrome (PR #140, head `4cf698d1`)

Spec: `docs/post-4.1/S3A-SPEC.md` at `865b5eba3`, written by Pete. Tests: `selftest/s3a-*.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S3a-01 | The class page opens with one headline sentence about the state of the class, setup facts under it | FR R1; PoR 17 Dec 06:00Z and placement entry | Yes (1) | Yes | S3A-U01, walk `ea255814` | UNVERIFIED | — |
| S3a-02 | One primary action and quiet links; «Langkah berikutnya» is not a button label | FR R1 | Yes (2) | Yes | S3A-U03, walk | UNVERIFIED | — |
| S3a-03 | Participation drawn as block 02: one dot per learner, a bar above 12 on a phone | FR R1, §4.3 S3a (F7); block 02 | As «a sentence and at most one bar» | Sentence and one bar | S3A-U02 | EXCEPTION PROPOSED (design table T2) | **narrowed**, no owner decision found |
| S3a-04 | A basis under each shown figure: instrument, how many, when counted | Block 04; FR §4.3 S3a (F5) | Block named as governing; no row | In part: not «when» | design table T1 | UNVERIFIED | **omitted** |
| S3a-05 | «Belum dapat disimpulkan.» for insufficient evidence on every teacher surface, the class report included | Owner 17 Dec 07:06Z; PoR 07:09Z (report keys in D2, the intro and tour in S3a) | The intro and the tour only (7) | No: the withheld figure card and the held class report use older wording | Z-UX saw it on `/edukator/ringkasan` | UNVERIFIED | **omitted** (table T3) |
| S3a-06 | A refusal on a teacher's form keeps what was typed, said where the form is | AR-F authority; PoR 14 Dec 18:54Z (a page a later unit rewrites converts there) | UbahJadwal only (L-120) | No: ending an assignment or a sitting, and the other roster acts with a typed reason, lose the reason on a refusal | none; not in S4's list | UNVERIFIED | **omitted** |
| S3a-07 | The scheduling rules captured before the rewrite and unchanged after | PoR (S3a scheduling) | Yes (6) | Yes | S3A-U07, walk C6 | UNVERIFIED | — |
| S3a-08 | The lowest band reads at 3 : 1 on every drawing | FR R9 | Yes (4) | Yes | S3A-U08 | UNVERIFIED | — |
| S3a-09 | The context switcher shows the full role and school | FR R11 («later, with S3a's chrome if cheap») | Yes (5): left, named | No | — | NOT APPLICABLE (placed later by the approved document) | — |
| S3a-10 | Sections through the one primitive; lists through the row link | FR R4, R5; §4.3 | Yes (3), the bukti page words only | Partly: bukti, soal, ulang keep older sections | S3A-U04 | UNVERIFIED | narrowed: left to the S4 sweep (see S4) |
| S3a-11 | `/pengembangan/[simpul]` walked with head of department and Dekan | PoR 17 Dec 02:55Z; route list (S3a) | No | page unchanged | **no walk or test record found** | UNVERIFIED | evidence missing |
| S3a-12 | Words: L-17, L-19, L-22, L-24, L-145 on these pages; L-120 | AR-79 plan AR-G, AR-F | — | — | ledger reconciliation | UNVERIFIED | L-17, L-19, L-22, L-24 moved to S4 (owner 22 Dec) |
| S3a-13 | No leader reads a teacher-only figure or count; the educator guard stays the door | S2b rulings carried | Yes (8 to 10) | Yes | S3A-U06, route tests, walk | UNVERIFIED | — |
| S3a-14 | 320 px checks on the teacher chrome, both languages | PoR 9 Dec 22:20Z | Yes (§4) | — | walk `ea255814`, `daedc2f3`, `4cf698d1` | UNVERIFIED | — |

## S3b · Learner and certificate pages (PR #148, head `89a42771`)

Spec: `docs/post-4.1/S3B-SPEC.md` at `9c52a1840`, written by Pete. Tests: `selftest/s3b-*.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S3b-01 | The «Belum lulus» result has no amber box | Owner 17 Dec 07:20Z («the amber box goes»); the live cases shown to the owner; the warm colour means only «di bawah target» | No | **No**: the box is still drawn in the warm colour (`HasilBersertifikasi.tsx` 78; `belajar/[tugas]/hasil/page.tsx` 266) | none | UNVERIFIED | **omitted** |
| S3b-02 | Each pass condition carries its state in words, never a tick or colour alone | Owner 17 Dec 07:20Z; block 05 | Yes (1) | Yes | S3B-U01, U03; walk `381459fb` | UNVERIFIED | — |
| S3b-03 | The two conditions drawn the same way wherever a learner's result is explained | FR §4.3 S3b (F8); block 05 | Learner pages | Learner pages; teacher pages say it in words | S3B-U01 | UNVERIFIED | narrowed: teacher pages (design table: complies by words) |
| S3b-04 | Order: result, how many unmet, conditions, count sentence, what to do | Block 05 (owner, 17 Dec) | Partly (1) | On a certifying result the counts follow what to read again (ruling 74b) | design table T6 | EXCEPTION PROPOSED | narrowed |
| S3b-05 | The learner's result reads as one total: the sentence and at most one bar, no boxes | Owner 17 Dec 07:55Z (3) | Yes (2) | Yes | S3B-U04 | UNVERIFIED | — |
| S3b-06 | Primary-school learners read «kamu»; «Anda» stays where ruled | K1 decision; FR R3 | Yes (3, 4) | Yes | S3B-U08, walk | UNVERIFIED | — |
| S3b-07 | On the certificate page the confirmed line comes first, one fact per line (O-1) | AR-79 plan AR-G, carried from AR-A | Yes (8) | **No**: one fact per line, but «confirmed» is drawn after the two figures (`sertifikat/page.tsx` 253 to 305) | no test names O-1 | UNVERIFIED | **omitted** in the build |
| S3b-08 | Each row of the learner's certificate list shows its number (O-2) | AR-79 plan AR-G | Put «LATER» by Sharon | No | — | EXCEPTION PROPOSED | **deferred** on a reviewer's ruling, no owner decision found |
| S3b-09 | O-3, the unlabelled new number, left unless O-2 is taken | AR-79 plan | Yes (8) | Yes | — | NOT APPLICABLE | — |
| S3b-10 | The two certificate forms on the shared form wrapper, a refusal keeping the typed reason | PoR (certificate forms moved to S3b); AR-F | Yes (9) | Yes | S3B-U07, re-walk `d08ea53a` | UNVERIFIED | — |
| S3b-11 | Lists through the row link, sections through the one primitive | FR R4, R5; §4.3 | Yes (5) | Yes on the pages listed | S3B-U06 | UNVERIFIED | — |
| S3b-12 | A professional-learning participant is addressed as one | Daisy PD-1 (21 Dec), placed in S3b | Yes | Yes | S3B-U12 | UNVERIFIED | — |
| S3b-13 | Certifying sittings disclose counts only, never which question | Ruling 74; block 05 «Never» | Yes | Yes | S3B-U02, U11 | UNVERIFIED | — |
| S3b-14 | The same learner traced through home, test, results and certificate | PoR (S3b learner experience) | Partly | — | journeys and walk | UNVERIFIED | to be established on the candidate |
| S3b-15 | L-34, L-49, L-65, L-146 on these pages | AR-79 plan AR-G | — | — | ledger reconciliation | UNVERIFIED (L-34, L-49, L-65); EXCEPTION ACCEPTED (L-146, owner 22 Dec) | moved to S4 (owner 22 Dec) |

## S4 · Everything left (not built)

Spec: `docs/coordination/reviews/sharon/S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`), written by Sharon; the list was closed by the owner on 22 Dec. Every row is UNVERIFIED until built.

| # | Requirement as approved | Authority | In spec | Status | Finding |
|---|---|---|---|---|---|
| S4-01 | The shared section and row link on every page left (Konfigurasi, the Pendataan lists, error pages and the rest) | FR §4.3 S4 («the primitives on whatever remains», R4 and R5 sweeps); PoR 9 Dec («everything left») | `/akun` only (A1) and one style fix (L-153) | UNVERIFIED | **omitted**: aktivasi, konfigurasi sections, the intake job page, Pimpinan's sub-pages, the teacher's evidence, questions and re-read pages, two Studio lists |
| S4-02 | L-31 and the report form keeping what was typed | PoR 9 Dec; AR-F | Yes (A2, A3, E) | UNVERIFIED | — |
| S4-03 | The account page's six sections; the evaluator page in both languages; the held chapter page; the refusal sentence | Spec A1, A4, B, C | Yes | UNVERIFIED | — |
| S4-04 | «Catat keputusan», `/aktivasi/orang` and the school code keep what was typed | AR-F; L-88b | Yes (E2) | UNVERIFIED | — |
| S4-05 | The 13 approved ledger fixes and the error page sentence | Owner 22 Dec | Yes (G) | UNVERIFIED | — |
| S4-06 | «Capaian Pembelajaran» / «Learning Outcomes», rows named as learning objectives | Owner and Dr Gladys, 22 Dec | Yes (G) | UNVERIFIED | — |
| S4-07 | The noun under a management figure (L-98); no line under the competency list | Owner 22 Dec | Yes (I2) | UNVERIFIED | — |
| S4-08 | The role card at all widths (L-153); the Siapkan overlap | Owner 22 Dec | Yes (I1, F) | UNVERIFIED | — |
| S4-09 | The two maintenance lines for a person with no sitting under way | The S4 list as first proposed | Struck: needs a database change | EXCEPTION PROPOSED | struck by the reviewer and Chief Architect to «after 4.1»; no owner decision found |
| S4-10 | L-15, L-32 (link), L-72, L-85, L-146; L-97, L-138, L-05, L-73, L-95, L-137, L-139 | Owner 22 Dec | — | EXCEPTION ACCEPTED | — |

The list is closed: anything this matrix finds reaches S4 only through the owner.

## The other units (scope from the 14 Dec approval, the 9 Dec restructure and the design approval)

First pass: the unit's approved scope against its tests and merge record. The audit findings each unit carried are traced row by row in the next section.

| Unit | Approved scope | Evidence found | Status | Finding |
|---|---|---|---|---|
| P1 | Learner answers readable only by those entitled, with the role matrix | P1-D01 to D05 | UNVERIFIED | the review's owner residual belongs to section D (Sharon) |
| W1 | One fill helper with its static ban; the lookup check and the fixed Konfigurasi text; a whole-table words check | ARC-K01, W1 tests; PR #82 | UNVERIFIED | — |
| F1 | Eight randomisation proofs; the shared form-error line with one form | RAND-F1 to F4C, RAND-GOLD, POS, SEED; F1-B01 to B05 | UNVERIFIED | a release step (run RAND-GOLD before a database major upgrade) is in the readiness register |
| H1 | Shared layout parts; pill classes once; every colour has a text twin | H1 walk `f81e98c3`, H1-PILL-TEKS | UNVERIFIED | ten layout findings «did not reproduce» (see below) |
| K1 | «kamu» for primary-school learners with its guard; «gurumu» | K1 guard and words records | UNVERIFIED | — |
| M1 | Sign-in and recovery screens, L-76 and L-78 words | M1-F01 to F04; PR #89 | UNVERIFIED | — |
| S1 | Studio | S1 tests; PR #93 | UNVERIFIED | — |
| CI-T3 | The mail sink pulled from the pinned mirror | PR #95 | UNVERIFIED | — |
| L1 | No log carries the database or sign-in service message | app-wide static test; PR #94 | UNVERIFIED | — |
| S2a | Konfigurasi: refusal at the form, typed text kept, page in the reader's language | S2A tests; PR #105 | UNVERIFIED | the transfer request does not restore its typed reason (a named limit in the knowledge base): narrowed, no owner decision found |
| L2 | The engine's thrown database message closed | PR #107; L1-N01 allow-list empty | UNVERIFIED | — |
| Guard unit | Test floors, strict CI, static preflight, identifier and log rules | PR #109 | UNVERIFIED | two runners are not in CI; the workflow request to the owner is open |
| D1 | Tokens listed once, row link, section, guarantee harness, annotation scan | PR #116; D1B, D1P | UNVERIFIED | — |
| D2 | One decision card with three kinds; the admin's waiting rows; the grid and report words for the one phrase | PR #120; D2-U01 to U07 | UNVERIFIED | **omitted**: the class report's held sentence was not changed to the one phrase (see S3a-05) |
| Unit 19 | Who may start a sitting, refused by the database | U19-K00 to K04; PR #127 | UNVERIFIED | — |

## Still to reconcile

The corrections added since (the «Mulai» unit, the pre-run check, the ended-session unit), the owner rulings (A04), and the audit findings (A05).
