# PINTAR 4.1 · requirements matrix (closure directive, section A)

**Owner of this record:** Pete. **Directive:** `docs/closure-4.1/DIRECTIVE.md` (branch `claude/quirky-meitner-a04smj` at `591bc3e6d`). **In progress.** Units are reconciled from the original approvals first, then looked for in the specification, the code and the evidence.

**Status words:** VERIFIED PASS · FAIL · UNVERIFIED · EXCEPTION PROPOSED · EXCEPTION ACCEPTED · NOT APPLICABLE. Every row starts UNVERIFIED. «Code read» is a reading of main `35fac7b16` (`src` as at `b6a7f2a90`), not an observation, so it never makes a row pass or fail on its own.
**Finding:** *omitted* (no specification row, not built, no owner decision) · *narrowed* · *moved* (an owner or recorded decision, named) · *—*.

Short names: PoR = `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`; FR = `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md`; spec = the unit's specification.

## S2b · Pendataan, Pimpinan, Dekan (PR #133, head `66bb8022`)

Spec: `docs/post-4.1/S2B-SPEC.md` at `1cc37ec03` (branch `claude/s2b-spec`), written by Pete. Tests: `selftest/s2b-blok.test.ts`, `selftest/s2b-rute.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S2b-01 | Empty sections on Pimpinan and the school summary shrink to the heading and one line; no figure, threshold or withheld reason moves (R-3) | AR-79 plan §0a R-3; PoR 9 Dec 22:20Z (S2b); 17 Dec 02:50Z «R-3 is in S2b» | No | ~~Two readings, to be decided on Z-UX’s screens: not built (this record, code read); mostly met on `/pimpinan` (Sharon: the class section keeps its method line with no classes; school summary not checked)~~ **Seen** (Z-UX): on the head of department’s Pimpinan page an empty section is its heading and one line, under the page’s opening paragraph; the withheld school summary shows the phrase without a reason in most sections **Correction, from the /pimpinan walk:** section C (a grid with no row) keeps two method paragraphs (`tujuh/README.md`, `claude/audit-79-world` at `82b0d0cbf`). | ~~the «figures do not move» comparison was planned for the S2b walk; no recorded result found; the build passed without it~~ the before-and-after comparison was NOT RUN and the S2b PASS did not include it (Z-UX): to be done on the final version against S2b’s base | ~~UNVERIFIED~~ FAIL (section C seen on main `b6a7f2a9`) | ~~R-3 seen built on Pimpinan; evidence missing for «figures do not move»~~ **not built in section C** (seen); built in sections A and B; evidence missing for «figures do not move» |
| S2b-02 | The method sentences move into a «Cara membaca» disclosure | Daisy’s design reflection R-3 | No | No | — | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/design/ux-elevate/blok/04-dasar-dan-batas.md:52`, «only the method paragraph of an EMPTY section may go; the method text of a populated section stays»; approved by the owner on 17 Dec · read: Pete (23 Dec), Bob second (23 Dec) | superseded by later approved texts: AR-79 plan §2, AR-G («the non-empty ones keep their method text») and Design Rules v1, block 04 «Never» item 9 (only an empty section’s method text goes). Ruled by the Chief Architect, 22 Dec · (~~owner~~ a document, `blok/04-dasar-dan-batas.md:52`, 17 Dec, Design Rules Version 1, block 04 item 9: «only the method paragraph of an EMPTY section may go; the method text of a populated section stays») |
| S2b-03 | A basis under each shown figure: instrument, how many, when counted (the same fault as C-03) | Design Rules v1 block 04 (owner, 17 Dec); FR §4.3 S2b (F5) | No | In part: source and count told on the figures, not when | design table T1 | ~~UNVERIFIED~~ FAIL | **omitted** |
| S2b-04 | The phrase «Belum dapat disimpulkan.» for insufficient evidence on these pages | Owner 17 Dec 07:00Z, 07:06Z | Yes (rows 2, 3) | Yes for withheld rows and blocks | S2B-U02, U04 | UNVERIFIED | — |
| S2b-05 | A withheld row prints no learner count; no count below the minimum on a leader's page | Owner 17 Dec 07:52Z, 07:55Z (1) | Yes (2) | Yes | S2B-U02, U03 | UNVERIFIED | — |
| S2b-06 | Leader class views: no class count; nobody and too few look the same | Owner 17 Dec 07:52Z, 07:55Z | Yes (4) | Yes | S2B-U05, walk `66bb8022` | UNVERIFIED | — |
| S2b-07 | One neutral sentence for a withheld block; the moved-learner and class sentences replaced, on the school summary too; no counts of objectives | Owner 17 Dec 07:55Z (2) | Yes (3) | Yes | S2B-U04, U05b, U08 | UNVERIFIED | — |
| S2b-08 | The objectives list is not cut at eight | Owner 17 Dec 07:52Z | Yes (1) | Yes | S2B-U01 | UNVERIFIED | — |
| S2b-09 | One section primitive on Pendataan, Pimpinan, Dekan | FR §4.3 S2b (F3), R4 | Yes (5) | Yes on the four pages the spec names | S2B-U06 | ~~UNVERIFIED~~ FAIL | narrowed: Pimpinan's sub-pages and the intake job page left to S4 (see S4) |
| S2b-10 | Row links on lists of destinations | FR R5 | Yes (6) | Yes | S2B walk | UNVERIFIED | — |
| S2b-11 | «Kesiapan bukti» neutral, its note once | FR R6; PoR 17 Dec 07:09Z | Yes (7) | Yes | S2B-U07 | UNVERIFIED | — |
| S2b-12 | A wrong class id gives one answer | Design Rules build note | Yes (9) | Yes | S2B-J01 | UNVERIFIED | — |
| S2b-13 | The permission catalogue and the governing rules made consistent: a documented precedence rule, with tests | Owner 17 Dec 07:52Z; PoR 08:17Z | Behaviour only; reconciling the catalogue put after 4.1 | Behaviour yes | S2B-U05, U09; **no document stating the rule found** | ~~UNVERIFIED~~ FAIL | narrowed: the written rule |
| S2b-14 | A refusal on the key report keeps what the person typed, said where the form is | AR-F authority; PoR 14 Dec 18:54Z (a page a later unit rewrites converts there) | No | No: the note is lost on a refusal (`laporan-kunci-aksi.ts`, both Pimpinan and Mengajar) | none; not in S4's list ; seen: `audit/79/tangkapan/b6a7f2a9/matriks/` (`claude/audit-79-world` at `9ca0b2821`) | ~~UNVERIFIED~~ FAIL (seen on main `b6a7f2a9`) | **omitted** |
| S2b-15 | The same, for «Catat keputusan», the school code field and `/aktivasi/orang` | as S2b-14; L-88b | No | No | walked by Z-UX | ~~UNVERIFIED~~ FAIL | moved to S4 (Chief Architect 22 Dec 05:07Z; L-88b owner 22 Dec) |
| S2b-16 | A refused same-name choice and «Nama ini benar» say so | as S2b-14 | No | No: the answer is not read; the code relies on the list showing what is true | none | ~~UNVERIFIED~~ FAIL | **narrowed**, no decision by the owner or coordinator found. Also a finding of Sharon’s review: one item, not two |
| S2b-17 | A decision refusal says the same thing whatever the cause, held by a test, and walked for another school's decision | Sharon F3, binding (PoR 17 Dec 02:50Z, 04:25Z) | No | Yes by reading (`pimpinan/actions.ts`, one answer) | **the named test and walk not found** | ~~UNVERIFIED~~ FAIL | evidence missing · 23 Dec: asks a walk as well as the test C-08 names |
| S2b-18 | L-97, L-98, L-138 on these pages | AR-79 plan AR-G | — | — | ledger reconciliation | ~~EXCEPTION ACCEPTED (L-97, L-138, owner 22 Dec); UNVERIFIED (L-98, in S4)~~ FAIL (L-98, approved for S4, not on main; L-97 and L-138 deferred by the owner) · owner, 22 Dec: «Approve both additions to S4 and defer the other seven.» («L-97 — English privacy wording: Defer, preserving the shared privacy protection», «L-138 — inconsistent section lettering: Defer») | moved |
| S2b-19 | L-17 («topik») and L-88b on these pages | AR-79 plan | — | — | ledger reconciliation | ~~UNVERIFIED~~ FAIL | moved to S4 (owner 22 Dec) |
| S2b-20 | No design-review annotations in production; existing functions and navigation kept; both languages, desktop, mobile, accessibility | Design Rules v1 conditions 1 to 5 | Yes (§3, §4) | — | S2B-K01, walk `66bb8022` | UNVERIFIED | — |
| S2b-21 | A refused leader decision returns the submitted identifier in the address without checking its shape. Low: the sender’s own address only. Fix: accept only an identifier’s shape (the same fault as C-66) | Sharon, step-0 notes (`S2B-STEP0-PREP-62911280.md`) | No | No | confirmed by Z-UX’s walk of 17 Dec at `62911280`; unchanged in the code at `35fac7b16`; not re-walked since | ~~UNVERIFIED~~ FAIL | **not built**, no owner decision (C-66) |
| S2b-22 | A refused school code is returned in the address as typed. Low. Fix proposed with S2b-21 | Sharon, the same step-0 notes; wanted in the same small fix | No | No (code read at `35fac7b16`) | confirmed by walk at `62911280`; not re-walked since | ~~UNVERIFIED~~ FAIL | not in the S4 rows: the S4 specification says the code in the address is kept on purpose (C-1) and is not changed; the two instructions differ (C-67) · 23 Dec: two instructions differ; the reviewer decides which holds (C-67 records the form the reviewer agreed on 22 Dec) |

~~One further item on S2b is held in the restricted record.~~ Entered as S2b-21.

**Independent verdict, S2b and S3a (Sharon), word for word** (`docs/coordination/reviews/sharon/CLOSURE-A-S2B-S3A-AND-AR-E.md`, branch `claude/gracious-lamport-0m1qjr` at `fe185a010`; code readings on main `35fac7b1`, nothing walked, so no row is passed):

My list was sent to the Chief Architect before I opened the matrix (read at 75c076921); this is that list with the comparison.

| Promise | Finding | Whose reading |
|---|---|---|
| Block 04, the basis line (which assessment, how many, when), S2b and S3a | in the approved plan for both units, in neither specification, not built in full; no owner deferral found | both |
| R-3, empty sections shrink (S2b) | left out of the specification; the before-and-after test I asked for was never built. **My miss:** I passed the specification and the build without it | both |
| A written precedence rule between the permission catalogue and the leader-page rules (S2b) | not found. **My miss:** it was my own ruling | matrix; agreed |
| One identical answer for a refused leader decision, held by a test and walked (S2b) | the behaviour reads right; the test I asked for was not found. **My miss:** I passed the build without it | matrix; agreed |
| Participation dots, block 02 (S3a) | narrowed by the specification to a sentence and one bar | matrix; agreed |
| L-88b (S2b) | not done in S2b; moved to S4 by the owner | both |
| L-120 (S3a) | the form was fixed in F1; S3a does not close it by name | both |
| R11, the full role and school in the switcher (S3a) | not built. I do not agree with «not applicable»: it was placed in S3a on 17 December; name it to the owner | differ |
| «Cara membaca» for method text (S2b) | resolved by the Chief Architect: only an empty section's method text goes | settled |
| Items in the matrix not checked by me | S2b-14, S3a-05, S3a-06, S3a-11 | matrix |

## S3a · Mengajar and the teacher chrome (PR #140, head `4cf698d1`)

Spec: `docs/post-4.1/S3A-SPEC.md` at `865b5eba3`, written by Pete. Tests: `selftest/s3a-*.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S3a-01 | The class page opens with one headline sentence about the state of the class, setup facts under it | FR R1; PoR 17 Dec 06:00Z and placement entry | Yes (1) | Yes | S3A-U01, walk `ea255814` | UNVERIFIED | — |
| S3a-02 | One primary action and quiet links; «Langkah berikutnya» is not a button label | FR R1 | Yes (2) | Yes | S3A-U03, walk | UNVERIFIED | — |
| S3a-03 | Participation drawn as block 02: one dot per learner, a bar above 12 on a phone | FR R1, §4.3 S3a (F7); block 02 | As «a sentence and at most one bar» | Sentence and one bar | S3A-U02 | ~~EXCEPTION PROPOSED (design table T2)~~ EXCEPTION ACCEPTED (owner, 22 Dec; C-09) | ~~**narrowed**, no owner decision found~~ narrowed; accepted by the owner, 22 Dec: «Accept the remaining recommendations as stated.» (C-09) |
| S3a-04 | A basis under each shown figure: instrument, how many, when counted (the same fault as C-03) | Block 04; FR §4.3 S3a (F5) | Block named as governing; no row | In part: not «when» | design table T1 | ~~UNVERIFIED~~ FAIL | **omitted** |
| S3a-05 | «Belum dapat disimpulkan.» for insufficient evidence on every teacher surface, the class report included | Owner 17 Dec 07:06Z; PoR 07:09Z (report keys in D2, the intro and tour in S3a) | The intro and the tour only (7) | No: the withheld figure card and the held class report use older wording | Z-UX saw it on `/edukator/ringkasan` ; seen: `audit/79/tangkapan/b6a7f2a9/matriks/` (`claude/audit-79-world` at `9ca0b2821`) | ~~UNVERIFIED~~ FAIL (seen on main `b6a7f2a9`) | **omitted** (table T3) |
| S3a-06 | A refusal on a teacher's form keeps what was typed, said where the form is | AR-F authority; PoR 14 Dec 18:54Z (a page a later unit rewrites converts there) | UbahJadwal only (L-120) | UbahJadwal only: its test is F1’s (`selftest/f1-bentuk.test.ts`). No: ending an assignment or a sitting, and the other roster acts with a typed reason, lose the reason on a refusal | none for those acts; not in S4’s list ; seen: `audit/79/tangkapan/b6a7f2a9/matriks/` (`claude/audit-79-world` at `9ca0b2821`) | ~~UNVERIFIED~~ FAIL (seen on main `b6a7f2a9`) | **omitted** |
| S3a-06b | L-120: «Ubah jadwal»’s required reason is answered by PINTAR’s own line; S3a closes it after rewriting the page, tied to a before-and-after case | PoR (S3a: L-120); ledger L-120 | — | The form was converted in F1 | `selftest/f1-bentuk.test.ts`; **S3a neither names nor closes it** | UNVERIFIED | to verify on the final version |
| S3a-07 | The scheduling rules captured before the rewrite and unchanged after | PoR (S3a scheduling) | Yes (6) | Yes | S3A-U07, walk C6 | UNVERIFIED | — |
| S3a-08 | The lowest band reads at 3 : 1 on every drawing | FR R9 | Yes (4) | Yes | S3A-U08 | UNVERIFIED | — |
| S3a-09 | The context switcher shows the full role and school | FR R11: «**Later**, with S3a’s chrome if it is cheap»; FR §4.3 lists R11 under S3a; placed in S3a by the Chief Architect, 17 Dec | Yes (5): left, named | No | — | ~~EXCEPTION PROPOSED NOT APPLICABLE EXCEPTION PROPOSED EXCEPTION ACCEPTED (owner, 22 Dec, on condition; C-22)~~ ~~UNVERIFIED (the owner’s acceptance has a condition not yet looked at) →~~ ~~UNVERIFIED~~ EXCEPTION ACCEPTED ~~(condition seen met for two schools; again on the final version)~~ (condition seen met for two schools and for two roles in one school; again on the final version) (owner, 22 Dec: «provided users can distinguish their roles and institutions») | one plain line ~~to the owner~~; a conditional promise («if it is cheap», listed under S3a, placed there on 17 Dec) that nobody decided, and it was not built (C-22); accepted by the ~~owner~~ a document, `04-FINAL-RECOMMENDATIONS.md:95`, 22 Dec: «provided users can distinguish their roles and institutions» (C-22) |
| S3a-10 | Sections through the one primitive; lists through the row link | FR R4, R5; §4.3 | Yes (3), the bukti page words only | Partly: bukti, soal, ulang keep older sections | S3A-U04 | ~~UNVERIFIED~~ FAIL | narrowed: left to the S4 sweep (see S4) |
| S3a-11 | `/pengembangan/[simpul]` walked with head of department and Dekan | PoR 17 Dec 02:55Z; route list (S3a) | No | page unchanged | **no walk or test record found** ; looked at: head of department and Dekan, no fault (`tujuh/README.md`, `claude/audit-79-world` at `82b0d0cbf`) | UNVERIFIED | evidence missing |
| S3a-12 | Words: L-17, L-19, L-22, L-24, L-145 on these pages (L-120: S3a-06b) | AR-79 plan AR-G, AR-F | — | — | ledger reconciliation | ~~UNVERIFIED~~ FAIL | L-17, L-19, L-22, L-24 moved to S4 (owner 22 Dec) |
| S3a-13 | No leader reads a teacher-only figure or count; the educator guard stays the door | S2b rulings carried | Yes (8 to 10) | Yes | S3A-U06, route tests, walk | UNVERIFIED | — |
| S3a-14 | 320 px checks on the teacher chrome, both languages | PoR 9 Dec 22:20Z | Yes (§4) | — | Z-UX walk `ea255814`, `daedc2f3`, `4cf698d1`; the 320 px result to be cited from the walk record, else not shown | UNVERIFIED | — |

## S3b · Learner and certificate pages (PR #148, head `89a42771`)

Spec: `docs/post-4.1/S3B-SPEC.md` at `9c52a1840`, written by Pete. Tests: `selftest/s3b-*.test.ts`.

| # | Requirement as approved | Authority | In spec | Built (code read) | Evidence | Status | Finding |
|---|---|---|---|---|---|---|---|
| S3b-01 | The «Belum lulus» result has no amber box | Owner 17 Dec 07:20Z (~~«the amber box goes»~~ «For the learner result, dropping the alarm-amber box makes sense. Give each pass condition an explicit text status so the learner can tell what they’ve met and what still needs work without relying on ticks or colour alone.»); the live cases shown ~~to the owner~~; the warm colour means only «di bawah target» | No | **No**: the box is still drawn in the warm colour (`HasilBersertifikasi.tsx` 78; `belajar/[tugas]/hasil/page.tsx` 266) | none ; seen: `audit/79/tangkapan/b6a7f2a9/matriks/` (`claude/audit-79-world` at `9ca0b2821`) | ~~UNVERIFIED~~ FAIL (seen on main `b6a7f2a9`) | **omitted** |
| S3b-02 | Each pass condition carries its state in words, never a tick or colour alone | Owner 17 Dec 07:20Z; block 05 | Yes (1) | Yes | S3B-U01, U03; walk `381459fb` | UNVERIFIED | — |
| S3b-03 | The two conditions drawn the same way wherever a learner's result is explained | FR §4.3 S3b (F8); block 05 | Learner pages | Learner pages; teacher pages say it in words | S3B-U01 | UNVERIFIED | narrowed: teacher pages (design table: complies by words) |
| S3b-04 | Order: result, how many unmet, conditions, count sentence, what to do | Block 05 (owner, 17 Dec) | Partly (1) | On a certifying result the counts follow what to read again (ruling 74b) | design table T6 | ~~EXCEPTION PROPOSED~~ ~~UNVERIFIED~~ FAIL | narrowed; not accepted by the owner, 22 Dec: correct in 4.1 (C-12) |
| S3b-05 | The learner's result reads as one total: the sentence and at most one bar, no boxes | Owner 17 Dec 07:55Z (3) | Yes (2) | Yes | S3B-U04 | UNVERIFIED | — |
| S3b-06 | Primary-school learners read «kamu»; «Anda» stays where ruled | K1 decision; FR R3 | Yes (3, 4) | Yes | S3B-U08, walk | UNVERIFIED | — |
| S3b-07 | On the certificate page the confirmed line comes first, one fact per line (O-1) | AR-79 plan AR-G, carried from AR-A | Yes (8) | **No**: one fact per line, but «confirmed» is drawn after the two figures (`sertifikat/page.tsx` 253 to 305) | no test names O-1 ; seen: `audit/79/tangkapan/b6a7f2a9/matriks/` (`claude/audit-79-world` at `9ca0b2821`) | ~~UNVERIFIED~~ FAIL (seen on main `b6a7f2a9`) | **omitted** in the build |
| S3b-08 | Each row of the learner's certificate list shows its number (O-2) | AR-79 plan AR-G | Put «LATER» by Sharon | No | — | ~~EXCEPTION PROPOSED~~ EXCEPTION ACCEPTED (owner, 22 Dec; C-11) | **deferred** on a reviewer's ruling, no owner decision found; the reviewer supports an exception (reported by the Chief Architect); accepted by the owner, 22 Dec: «Accept the remaining recommendations as stated.» (C-11) |
| S3b-09 | O-3, the unlabelled new number, left unless O-2 is taken | AR-79 plan | Yes (8) | Yes | — | ~~NOT APPLICABLE~~ ~~UNVERIFIED~~ NOT APPLICABLE | — · Left by its own words: the AR-79 plan, AR-G, reads «leave the unlabelled new number unless O-2 is taken», and O-2 was not taken (owner, 22 Dec: «Accept the remaining recommendations as stated.», C-11). The owner sent O-1 to O-3 to AR-G (ruling 112, 30 Nov). |
| S3b-10 | The two certificate forms on the shared form wrapper, a refusal keeping the typed reason | PoR (certificate forms moved to S3b); AR-F | Yes (9) | Yes | S3B-U07, re-walk `d08ea53a` | UNVERIFIED | — |
| S3b-11 | Lists through the row link, sections through the one primitive | FR R4, R5; §4.3 | Yes (5) | Yes on the pages listed | S3B-U06 | UNVERIFIED | — |
| S3b-12 | A professional-learning participant is addressed as one | Daisy PD-1 (21 Dec), placed in S3b | Yes | Yes | S3B-U12 | UNVERIFIED | — |
| S3b-13 | Certifying sittings disclose counts only, never which question | Ruling 74; block 05 «Never» | Yes | Yes | S3B-U02, U11 | UNVERIFIED | — |
| S3b-14 | The same learner traced through home, test, results and certificate | PoR (S3b learner experience) | Partly | — | journeys and walk | UNVERIFIED | to be established on the candidate |
| S3b-15 | L-34, L-49, L-65, L-146 on these pages | AR-79 plan AR-G | — | — | ledger reconciliation | ~~UNVERIFIED (L-34, L-49, L-65); EXCEPTION ACCEPTED (L-146, owner 22 Dec) · L-146~~ FAIL (L-34, L-49, L-65, approved for S4, not on main) · deferred by the owner: L-146, owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» | moved to S4 (owner 22 Dec) |

## S4 · Everything left (not built)

Spec: `docs/coordination/reviews/sharon/S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`), written by Sharon; the list was closed by the owner on 22 Dec. Every row is UNVERIFIED until built.

| # | Requirement as approved | Authority | In spec | Status | Finding |
|---|---|---|---|---|---|
| S4-01 | The shared section and row link on every page left (Konfigurasi, the Pendataan lists, error pages and the rest) | FR §4.3 S4 («the primitives on whatever remains», R4 and R5 sweeps); PoR 9 Dec («everything left») | `/akun` only (A1) and one style fix (L-153) | ~~UNVERIFIED~~ FAIL | **omitted**: aktivasi, konfigurasi sections, the intake job page, Pimpinan's sub-pages, the teacher's evidence, questions and re-read pages, two Studio lists |
| S4-02 | L-31 and the report form keeping what was typed | PoR 9 Dec; AR-F | Yes (A2, A3, E) | ~~UNVERIFIED~~ FAIL | — |
| S4-03 | The account page's six sections; the evaluator page in both languages; the held chapter page; the refusal sentence. The owner’s condition of 22 Dec on the sixth section: «provided its functionality and security behaviour remain unchanged» (22 Dec) | Spec A1, A4, B, C | Yes | ~~UNVERIFIED~~ FAIL | — |
| S4-04 | «Catat keputusan», `/aktivasi/orang` and the school code keep what was typed | AR-F; L-88b | Yes (E2) | ~~UNVERIFIED~~ FAIL | — |
| S4-05 | The 13 approved ledger fixes and the error page sentence. The owner’s condition of 22 Dec: «Apply terminology according to the audience and institutional context, not through indiscriminate replacement.» (22 Dec) | Owner 22 Dec | Yes (G) | ~~UNVERIFIED~~ FAIL | — |
| S4-06 | «Capaian Pembelajaran» / «Learning Outcomes», rows named as learning objectives | Owner and Dr Gladys, 22 Dec | Yes (G) | ~~UNVERIFIED~~ FAIL | — |
| S4-07 | The noun under a management figure (L-98); no line under the competency list. The owner’s condition of 22 Dec on L-98: «confirming the denominator and appropriate terminology» (22 Dec) | Owner 22 Dec | Yes (I2) | ~~UNVERIFIED~~ FAIL | — |
| S4-08 | The role card at all widths (L-153); the Siapkan overlap. Seen: Z-UX’s E19 capture at 1280 (`dc37f3999`) | Owner 22 Dec | Yes (I1, F) | ~~UNVERIFIED~~ FAIL | — |
| S4-09 | The two maintenance lines for a person with no sitting under way | The S4 list as first proposed | Struck: needs a database change | ~~EXCEPTION PROPOSED~~ ~~UNVERIFIED~~ FAIL | struck by the reviewer and Chief Architect to «after 4.1»; not accepted by the owner, 22 Dec: correct in 4.1 (C-16) |
| S4-10 | L-15, L-32 (link), L-72, L-85, L-146; L-97, L-138, L-05, L-73, L-95, L-137, L-139 | Owner 22 Dec | — | EXCEPTION ACCEPTED · L-15, L-32 (link), L-72, L-85, L-146: owner, 22 Dec: «The five remaining items move to after 4.1 as accepted exceptions.» L-97, L-138, L-05, L-73, L-95, L-137, L-139: owner, 22 Dec: «Approve both additions to S4 and defer the other seven.» | — |

The list is closed: anything this matrix finds reaches S4 only through the owner.

## The other units (scope from the 14 Dec approval, the 9 Dec restructure and the design approval)

First pass: the unit's approved scope against its tests and merge record. Item by item since 22 Dec: «The ten units, item by item». The audit findings each unit carried are traced row by row in the next section.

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
| Guard unit | Test floors, strict CI, static preflight, identifier and log rules | PR #109 | UNVERIFIED | ~~two runners are not in CI; the workflow request to the owner is open~~ only the `selftest:db` row count is held locally (UN-21); the workflow change is approved and open as #159 |
| D1 | Tokens listed once, row link, section, guarantee harness, annotation scan | PR #116; D1B, D1P | UNVERIFIED | — |
| D2 | One decision card with three kinds; the admin's waiting rows; the grid and report words for the one phrase | PR #120; D2-U01 to U07 | UNVERIFIED | **omitted**: the class report's held sentence was not changed to the one phrase (see S3a-05) |
| Unit 19 | Who may start a sitting, refused by the database | U19-K00 to K04; PR #127 | UNVERIFIED | — |

## D1, D2, S2a, H1, W1 in detail

| # | Requirement as approved | Authority | Evidence | Status | Finding |
|---|---|---|---|---|---|
| D1-01 | Tokens listed once; row link and section parts; their first guarantee tests; no review annotations in production | FR F0 to F3; owner 17 Dec | D1-T02, D1-B01 to B05, D1-A | UNVERIFIED | the annotation scan does not key three marker kinds (a named limit); nothing is known to show |
| D2-01 | «Menunggu Anda» as the decision card; the admin's waiting rows in it | FR R8 | D2-U01 to U07; walk | UNVERIFIED | — |
| D2-02 | One component for the card's three kinds | FR R8 («the card's other kinds later») | — | ~~NOT APPLICABLE~~ ~~UNVERIFIED~~ ~~NOT APPLICABLE (placed later by the approved document)~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md:92`, «the card's other kinds later»; approved by the owner on 17 Dec · read: Pete (23 Dec), Bob second (23 Dec) · (~~owner~~ a document, `04-FINAL-RECOMMENDATIONS.md:92`, two pieces joined, 17 Dec, Design Rules Version 1 with FR R8: «In 4.1, with S2a/S2b for the admin; the card’s other kinds later») | the D2 specification and the knowledge base say three kinds were built; only «Menunggu Anda» is the component. **The knowledge base is wrong** (J01) |
| D2-03 | The grid's words follow the one phrase | PoR 17 Dec 07:09Z | — | EXCEPTION ACCEPTED (L-97, owner 22 Dec) · L-97, owner, 22 Dec: «Approve both additions to S4 and defer the other seven.» («L-97 — English privacy wording: Defer, preserving the shared privacy protection») | — |
| D2-04 | The class report's held sentence follows the one phrase (the same fault as C-04) | PoR 17 Dec 07:09Z | Z-UX saw it on screen | ~~UNVERIFIED~~ FAIL | **omitted** (C-04) |
| S2a-01 | A refusal stays at the form and typed text comes back | AR-F; S2a scope | S2A-S01, B05 | ~~UNVERIFIED~~ FAIL | narrowed for the school-transfer request (C-20) |
| H1-01 | Ten layout findings (L-02, 03, 07, 39, 40, 42, 52, 110, 111, 159) | AR-H | H1 walk: «did not reproduce» | UNVERIFIED | not shown fixed; one of the same group (L-153) reproduced later |
| H1-02 | L-06 (refusal announced twice), L-41 at 1280 | AR-H | not measured | UNVERIFIED | evidence missing (C-50) |
| H1-03 | The tour notice at 320 and 1280, the doubled held-row sentence, the landing of a link at 321 to 389 px | PoR AR-D carries (7 Dec) | none found | ~~UNVERIFIED~~ FAIL (two of three seen) | carried to «AR-H», then named in no unit after the 9 Dec restructure (C-51) |
| W1-01 | Every word on a page from the dictionary, in the reader's language | AR-G; W1 | `arc-lokal.test.ts` keeps two named exceptions | ~~UNVERIFIED~~ FAIL | narrowed: the lesson's fraction drawing is described in Indonesian only (C-21); the evaluator page is in S4 |

## The ten units, item by item (22 Dec)

For the units that had one row each. The consolidated plan of 14 December was given to the owner privately and is not in the repository, so each unit’s items are taken from the approvals in the plan of record and from its step map; **a difference between those and the plan cannot be seen from here**. Three of the ten already had item rows: W1 (`W-`), K1 (US-10 and the K1 row) and L1 (GV-14). A walk on a unit’s own version is named, and is not a verdict on the final one. One description is out of date: the manifest says `L1-N01` keeps one exception, and the test now asserts none (code read).

| Id | Requirement as approved | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| UN-01 | P1: a direct read of a learner’s answers returns rows only to the roles the approved matrix names, for school and for professional-learning sittings | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 14 Dec, the owner’s approval (decisions 1 to 8) | PRESENT as tests `P1-D01`, `P1-D02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-02 | P1: the exceptional read of answers is allowed only on the approved grounds, with a reason | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 14 Dec, the owner’s approval | PRESENT as test `P1-D03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-03 | P1: one read rule on each of the two tables, with planted faults | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 14 Dec, the owner’s approval | PRESENT as tests `P1-D04`, `P1-D05` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-04 | F1: eight randomisation proofs, each able to fail | `docs/post-4.1/f1/F1-STEP0-DECISIONS.md` §2 (branch `ar79/f1-records`) | PRESENT as tests `RAND-F1`, `RAND-F2`, `RAND-F3`, `RAND-F4A`, `RAND-F4C`, `RAND-GOLD`, `RAND-POS`, `RAND-SEED` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UN-05 | F1: a refused form returns what was typed, never a secret, and its line is announced by the field | `docs/post-4.1/f1/F1-STEP0-DECISIONS.md` §2 (branch `ar79/f1-records`), decisions F-1 to F-3 | PRESENT as tests `F1-B01`, `F1-B02`, `F1-B04` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UN-06 | F1: the one converted form shows no browser bubble, keeps «required», holds no second copy of a rule and moves focus once | `docs/post-4.1/f1/F1-STEP0-DECISIONS.md` §2 (branch `ar79/f1-records`) | PRESENT as test `F1-B03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Z-UX |
| UN-07 | F1: each of the nine findings is closed by its unit by name | `docs/post-4.1/f1/F1-FINDING-TABLE.md` (branch `ar79/f1-records`) | each has its line in `LEDGER-TABLE.md`; no verdict here | UNVERIFIED | Pete |
| UN-08 | M1: the reopening form says which field is wrong, by the field, with no browser bubble and the typed words kept | `docs/post-4.1/m1/M1-STEP0-MAP.md` §3, §5 (branch `ar79/m1-records`); accepted by the reviewer, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 02:58Z | PRESENT as tests `M1-F01`, `M1-F03`, `M1-F04` (statement in `selftest/manifest.json`; body not read); walked by Z-UX on `4c65424c`, not on the final version | UNVERIFIED | Z-UX |
| UN-09 | M1: nothing typed appears in an address, a header, a cookie or the answer’s page | `docs/post-4.1/m1/M1-STEP0-MAP.md` §3, §5 (branch `ar79/m1-records`); accepted by the reviewer, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 02:58Z | PRESENT as test `M1-F02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-10 | M1: the other sign-in and recovery texts stay as they were, and the PIN steps say nothing about whether an ID exists | `docs/post-4.1/m1/M1-STEP0-MAP.md` §3, §5 (branch `ar79/m1-records`); accepted by the reviewer, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 02:58Z | PRESENT as tests `M1-D01`, `M1-L01`, `M1-L02`, `M1-L03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-11 | S1: accepting a drafted question gives one announced line | `docs/post-4.1/s1/S1-STEP0-MAP.md` (branch `ar79/s1-records`); build authorised, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 05:03Z | PRESENT as test `S1-A01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UN-12 | S1: a refused Studio form keeps what was typed; the rights tick is cleared only after the personal-data refusal | `docs/post-4.1/s1/S1-STEP0-MAP.md` (branch `ar79/s1-records`); build authorised, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 05:03Z | PRESENT as tests `S1-R01`, `S1-F01`, `S1-F03`, `S1-T01`, `S1-T02`, `S1-I01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UN-13 | S1: nothing typed appears in an address, a response or a log | `docs/post-4.1/s1/S1-STEP0-MAP.md` (branch `ar79/s1-records`); build authorised, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 05:03Z | PRESENT as tests `S1-C01`, `S1-N01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-14 | S1: Studio reads in the reader’s language | `docs/post-4.1/s1/S1-STEP0-MAP.md` (branch `ar79/s1-records`); build authorised, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 05:03Z | PRESENT as test `S1-L01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Daisy |
| UN-15 | S1: one author journey, both languages: accept a drafted question, one announcement, then correct and send again a refused form | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 04:35Z, the owner’s direction | walked: Z-UX PASS on `bff1dcf4` and `fd1260d2` (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 11:22Z, 12:55Z), not on the final version | UNVERIFIED | Z-UX |
| UN-16 | S1: the refusal of a release move with a blank reason is seen on screen (S1’s named gap, carried to S2a) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 11:22Z and 12:55Z | NOT ESTABLISHED: no record of that walk found in the plan of record | UNVERIFIED | Z-UX |
| UN-17 | CI-T3: the mail sink is pulled from the pinned mirror in both workflows | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 17 Dec 21:05Z (owner approved) | PRESENT `.github/workflows/ci.yml:2185`, `.github/workflows/audit-journeys.yml:124`, `:351` | UNVERIFIED | Second Eye |
| UN-18 | L2: the engine passes no database message onward; readers use the code; the known refusal words are kept | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 17 Dec 23:25Z (owner) | PRESENT as tests `L2-M01`, `L2-M03`, `L2-M04` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-19 | L2: the two ids taken from an address are checked before any call | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 17 Dec 23:25Z (owner) | PRESENT as tests `L2-M02`, `L2-M03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-20 | Guard unit: the local pre-run check mirrors CI step for step and has a static-only mode | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec (~~owner; «guard unit»~~ owner, 16 Dec: «Verification guard: appropriate after S2a, provided it also addresses the silent loss of required tests.») | PRESENT as tests `GU-P01`, `GU-S01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UN-21 | Guard unit: a required test cannot be lost without notice, in every test runner | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 16 Dec 13:47Z onwards (owner) | PRESENT as tests `GU-T01`, `GU-T02`, `GU-T03` (statement in `selftest/manifest.json`; body not read). ~~**In part:** `ci.yml` runs neither `npm run plants` nor `selftest:db`, so a loss there is noticed only when somebody runs them (code read). The bounded workflow change is approved (owner, 22 Dec; D-01) and is not on `main` (#159, open)~~ **Corrected (the Chief Architect, 22 Dec; read again on main):** `ci.yml` runs the planted faults gate by gate (`node scripts/dev/plants.mjs run --gate=…`, 23 gates, the same 23 as `selftest/plants/plants.json`), and `GU-T02` holds the plant and red-case counts. **In part:** `ci.yml` has no `selftest:db` step, so that row count is held only by a local run (`scripts/dev/selftest-db.mjs:42`). Whether CI’s full manifest covers the same nine suites: NOT ESTABLISHED (Second Eye to confirm). The bounded workflow change is approved (owner, 22 Dec; D-01), is #159, open, and is not on `main` | UNVERIFIED | Second Eye |
| UN-22 | Guard unit: a platform identifier in a file is refused by the scan | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 17 Dec (the scan rule goes into the guard unit) | PRESENT as test `GU-I01` (statement in `selftest/manifest.json`; body not read); `scripts/guard/rules.mjs:40` | UNVERIFIED | Sharon |
| UN-23 | Guard unit: no log call passes a caught error object | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` 17 Dec | PRESENT as test `GU-L01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |
| UN-24 | Unit 19: a sitting starts only for a learner whose membership and enrolment are active and who is not suspended; a refusal writes nothing and names nothing | `docs/knowledge-base/HANDOVER.md:45, 52` (approved by the owner, 17 Dec) | PRESENT as tests `U19-K00`, `U19-K01`, `U19-K02`, `U19-K03`, `U19-K04` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Sharon |

## Agreed words of 7 December not found on main (from Daisy’s comparison)

Ten keys Daisy could not trace, traced by what each is for. Code read, nothing walked. Word sheets: `ARF1-KATA.md`, `ARE3-KATA.md`, `ARE2-KATA.md`, `ARE3A-S2-DAISY.md` (branch `lane-daisy-fgh-prep`).

| Ref | Keys | What it was for | On main | Disposition | Correction |
|---|---|---|---|---|---|
| W-01 | `form.galat.kosong`, `.rentang` | the line by a field, naming the field, for an empty or out-of-range entry | the line by the field is built (F1), with a sentence per refusal code instead of these two shared ones | UNVERIFIED | — (wording differs; to see on screen) |
| W-02 | `form.galat.ringkasan.satu`, `.banyak` | on submit, how many fields need attention, and that what was typed is kept | not built: the shared form returns one refusal at a time, so there is no summary line | ~~EXCEPTION ACCEPTED (one error at a time; owner, 22 Dec: «One error at a time is acceptable; misleading or unexplained refusal behaviour requires verification against existing approvals.»);~~ UNVERIFIED (the second half: that no refusal is misleading or unexplained) · the first half accepted by the owner, 22 Dec: «One error at a time is acceptable; misleading or unexplained refusal behaviour requires verification against existing approvals.» | C-52 |
| W-03 | `kemampuan.alasan.label` | a «Why not yet» label before the cause beside a disabled action (no correction row carries it) | label not built; the cause line is drawn | ~~UNVERIFIED~~ FAIL | — (label only) |
| W-04 | `kemampuan.memeriksa` | while the check is still running | does not arise: the check runs before the page is drawn · 23 Dec, second reader (Daisy), by reading: agrees; the may-do reads run before the page is drawn. | ~~NOT APPLICABLE~~ UNVERIFIED | — |
| W-05 | `kemampuan.gagal` | the check itself failed (the same fault as C-53) | not built: the button is drawn as usual and the press decides (a comment in the page says so) | ~~UNVERIFIED~~ FAIL | C-53 |
| W-06 | `kemampuan.berubah` | an enabled button refused because things changed since the page loaded (the same fault as C-102) | not built: the refusal gives the cause, not that things changed | ~~UNVERIFIED~~ FAIL | C-53 |
| W-07 | `studio.konten.kode.content_pending_draft` | the two validation marks refuse while an AI draft awaits a decision (the same fault as C-38) | not built: only «Ajukan» is held (the E2a test says so) | ~~EXCEPTION PROPOSED~~ ~~UNVERIFIED (C-38, now approved to be built)~~ FAIL | C-38 (L-143, one item) |
| W-08 | `studio.paket.pindah.tujuan_tertutup` | a greyed move-target date says it is not available (the same fault as C-54) | suffix not built. On 8 Dec the state could not arise; a third code, `RELEASE_MOVE_TARGET_UNAVAILABLE`, now greys a date and has no cause line on either move screen. Whether a user can reach it is not walked | ~~UNVERIFIED~~ FAIL | C-54 |

**The design check (22 Dec)** is judged finding by finding in [DESIGN-CHECK.md](DESIGN-CHECK.md): 25 breaches of Version 1, 11 already covered, 6 not breaches, 2 new for the owner. Each breach is a correction to be seen on the final version:

| Id | Breach of Version 1 (line · page) | Status |
|---|---|---|
| DC-04 | A1 · 34 (EN): The footer names «Lihat per soal»; the link reads «See question by question» | ~~UNVERIFIED~~ FAIL |
| DC-05 | A3 · most pages: Footer links are 22 px high | ~~UNVERIFIED~~ FAIL |
| DC-06 | A3 · 31, 32, 45: Names in tables and unit links are 21 px high | ~~UNVERIFIED~~ FAIL |
| DC-07 | A3 · many pages: Small component controls: the back link (35 to 37 wide), the context chooser (36), Studio text links (24), the «Riwayat» disclosures (20 to 24), «Kirim ke Admin sekolah» (21), «Atur» (32 wide) | ~~UNVERIFIED~~ FAIL |
| DC-08 | A3 · 26, 34, 42, 64: Text links on their own line are 18 to 24 px high («Hasil lengkap …», «Lihat nama murid», «Di PINTAR: … › «Lihat bukti» …», «Ringkasan sekolah · …», «Batal») | ~~UNVERIFIED~~ FAIL |
| DC-09 | A5 · 7, 63 at 390: «Langsung ke isi» leaves the heading under the header | ~~UNVERIFIED~~ FAIL |
| DC-10 | A6 · 7: The card on Akun saya has ~~text of 6.9 to 11.9 px~~ letters that are 12 px at 390 and not smaller there (corrected facts, 22 Dec). It is **live text**, sized as a share of the card's width, not a picture. The same facts as text beneath are built now; with the owner: only the exception for the card’s own letters. **Exception accepted** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.»), standing only if DC10-1 passes; «the previously approved legibility, usability and accessibility conditions remain in force» | EXCEPTION ACCEPTED |
| DC-11 | A6 · 43, 44: Lines of 11.2 px (the readiness lines; the grid's column notes) | ~~UNVERIFIED~~ FAIL |
| DC-12 | A12 · 26, 54, 60 (EN): «1 chapters», «1 lessons», «1 minutes», «1 questions» | ~~UNVERIFIED~~ FAIL |
| DC-13 | A8 forced colours · every page with ID/EN; 16, 17, 32, 39: The chosen language, tab, filter or duration cannot be told; finished steps look unfinished | ~~UNVERIFIED~~ FAIL |
| DC-14 | A8 print · 34: Every bar disappears | ~~UNVERIFIED~~ FAIL |
| DC-15 | A8 print · 43: The dots' track and band lines disappear | ~~UNVERIFIED~~ FAIL |
| DC-16 | C2 · 43: The warm colour marks the «Perlu penguatan» band; with every other warm use in the reports that does not mark a figure below a target (the learner’s «pelajari lagi», «baca lagi», «Belum lulus» row; the class’s «soal wajib belum tepat») | ~~UNVERIFIED~~ FAIL |
| DC-17 | C4 · 31: The class facts stand above the primary button and quiet links | ~~UNVERIFIED~~ FAIL |
| DC-18 | C6 · 44 (and L-111's heading): Section C's letter is a filled square beside its heading; the others are a ring above | ~~UNVERIFIED~~ FAIL |
| DC-19 | C7 · 52: Studio package rows lead somewhere and have no chevron | ~~UNVERIFIED~~ FAIL |
| DC-28 | A4 · 45, 46: A row reached by keyboard shows only part of its ring; the list cuts the rest | ~~UNVERIFIED~~ FAIL |
| DC-29 | A4 · 52, 53, 55, 57, 59 to 62 at 390: A Studio tab reached by keyboard stays partly outside the strip, cut and faded | ~~UNVERIFIED~~ FAIL |
| DC-31 | A7 · 19: In the Pemetaan Awal, which question of how many is drawn by dots; the words are for a screen reader only | ~~UNVERIFIED~~ FAIL |
| DC-32 | A11 · 31, 32, 52, 64, 74: The «✓» of a status mark ~~is announced~~ is read into the browser’s accessibility tree (no screen reader run, ZU-05) | ~~UNVERIFIED~~ FAIL |
| DC-33 | A11 · back links on most pages; 23, 36: The arrows of «← …», «Buka →» and «Apa berikutnya →» ~~are announced~~ are in the accessibility tree (ZU-05). The typed arrows stand in 52 places (corrected fact, 22 Dec). Put to the owner as a proposed exception for 4.1; an open breach until answered. **Exception accepted** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.»), standing only if DC33-1 passes; «the previously approved legibility, usability and accessibility conditions remain in force» | EXCEPTION ACCEPTED |
| DC-34 | C10 · 16, 17: A step not yet reached is a ring of about 1.6 : 1 on its card | ~~UNVERIFIED~~ FAIL |
| DC-35 | B3 · 17: The card is called «Langkah Anda sekarang» | ~~UNVERIFIED~~ FAIL |
| DC-37 | B9 · 42 as a head of department reads it: The class headcount stands: «5 murid di kelas ini · 5 sudah mengerjakan … · 0 belum mengerjakan» | ~~UNVERIFIED~~ FAIL |
| DC-40 | B14 · 46: The leader’s list of learner names does not say «bukan peringkat» | ~~UNVERIFIED~~ FAIL |
| DC-25 | note · 42: a doubled full stop in the class headline. Not a line of Version 1; correct in 4.1 (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.») | ~~UNVERIFIED~~ FAIL |
| DC-27 | «Koreksi data orang» at 1280: «Koreksi», the page’s one act, lies beyond the table’s edge. Not a line of Version 1; correct in 4.1 (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.») | ~~UNVERIFIED~~ FAIL |
| DC10-1 | Condition of the DC-10 exception: every fact on the ID card can be read in normal text beneath it, on a phone. Shown by the walker on the final version | UNVERIFIED |
| DC33-1 | Condition of the DC-33 exception (4.1 only): the links with typed arrows can be read, reached and used, with the keyboard and by their accessible name. Shown by the walker on the final version | UNVERIFIED |

### The design check’s other rows: carried by another row, or judged not a breach (`DESIGN-CHECK.md`)

| Id | Finding | Covered by | Status |
|---|---|---|---|
| DC-01 | The role card's text lies over itself at 1280 and 768 | S4-08 | NOT APPLICABLE |
| DC-02 | The held «Pengukuran» row's text lies over itself | S4-08 | NOT APPLICABLE |
| DC-03 | Row parts run together, on screen and ~~read aloud~~ in the accessibility tree (ZU-05) | C-72 | NOT APPLICABLE |
| DC-20 | A bar, not one dot per learner, at 1280 | C-09 | NOT APPLICABLE |
| DC-21 | Five step dots with no names (judged not a breach of Version 1) | — | ~~NOT APPLICABLE~~ UNVERIFIED |
| DC-22 | The class grid is cut at the right at 1280 (judged not a breach of Version 1) | — | ~~NOT APPLICABLE~~ UNVERIFIED |
| DC-23 | Section C's heading sits flush against the box above; the footer was said to be out of line | DC-18 | NOT APPLICABLE |
| DC-24 | Leave for after 4.1 | L-159 | NOT APPLICABLE |
| DC-26 | «Akun saya» and «Laporan saya» say «Anda» to a primary-school pupil (judged not a breach of Version 1) · 23 Dec, second reader (Daisy), by reading of `main` `7ced3343c`, not seen on screen: agrees; pages shared with adults keep «Anda» (the 30 Nov «kamu» decision). | — | ~~NOT APPLICABLE~~ UNVERIFIED |
| DC-30 | Which steps are done is told by the dots alone (judged not a breach of Version 1) | — | ~~NOT APPLICABLE~~ UNVERIFIED |
| DC-36 | The «Pemahaman» and «Kenaikan» cards give the reason without «Belum dapat disimpulkan.» | C-04 | NOT APPLICABLE |
| DC-38 | «Belum dapat disimpulkan.» is repeated under heading after heading (judged not a breach of Version 1) · 23 Dec, second reader (Daisy), by reading, not seen on screen: agrees; each repeat is a different measure’s state. | — | ~~NOT APPLICABLE~~ UNVERIFIED |
| DC-39 | Figures carry no date or time of counting | C-03 | NOT APPLICABLE |
| DC-41 | The count sentence comes after the reading suggestion and the retake line | C-12 | NOT APPLICABLE |
| DC-42 | The column «Target» reads «tercapai», «tercapai → belum tercapai» | C-56 | NOT APPLICABLE |
| DC-43 | The same small links (back link 21 px on 13; footer 22 px) | DC-05, DC-07 | NOT APPLICABLE |
| DC-44 | The sentence saying where the tour went is mostly off the left edge | C-51 | NOT APPLICABLE |

## Professional learning: added rows

| # | Requirement | Status | Finding |
|---|---|---|---|
| PL-01 | Sittings without an end date; in S4, unit B (Chief Architect, 23 Dec) | UNVERIFIED | the facts are with Sharon and not yet entered; one numbering with C-57. The seven-day deadline is decided (owner, 22 Dec; under C-57): «Apply the narrow seven-day deadline for 4.1.» Only the attempt after the one «Tidak dihitung» |

## Corrections: one id each, and what a person misses today

The same ids are used in the design table (`docs/post-4.1/DESIGN-V1-TABLE-DRAFT.md`, its T rows). «Read» = from code, not observed.

| Id | What a person misses today | Rows | Design table | Kind | Owner, 22 Dec (as relayed) | Status |
|---|---|---|---|---|---|---|
| C-01 | A learner who did not pass still sees the result in a warning-coloured box. **Seen** (Z-UX): on /hasil in both languages and widths, and on /lanjut with no try left; none on /lanjut with a try left. | S3b-01 | T8 | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-02 | A head of department early in the year reads the method text of empty sections before reaching any fact. ~~The walk does not confirm it on Pimpinan (heading and one line seen).~~ **Seen in part** (Z-UX): on the head of department’s /pimpinan, A and B are one line; C has two method paragraphs round a grid with no row; D a method paragraph over rows all withheld. The school summary’s empty sections are one line. **Confirmed for section C** (`tujuh/c02-kadep-pimpinan.png`, read by Pete and the Chief Architect): a method paragraph, a grid with four classes and no topic row, and a paragraph on a target that does not exist. Section D explains rows that are there: no fault. | S2b-01 | — | ~~omitted~~ not built, section C | ~~correct in 4.1 where the screen confirms it~~ correct in 4.1, section C | ~~UNVERIFIED~~ FAIL |
| C-03 | On most pages with figures, the reader cannot tell when a figure was counted. | S2b-03, S3a-04 | T1 | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-04 | A teacher reads two other sentences for «not enough evidence», not the approved one. **Seen** (Z-UX): the page explains one phrase and the teacher’s cards use others. | S3a-05, D2-04 | T3 | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-05 | When an action is refused, the person has to type the reason or note again. **Seen** (Z-UX): ending an assignment or a sitting says why and empties the reason box; a refused key report lands on the home page, the note is gone and nothing says it was not sent. | S2b-14, S3a-06 | — | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-06 | An administrator whose same-name choice or «Nama ini benar» is refused is told nothing. | S2b-16 | — | narrowed | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-07 | Nothing on screen: the rule that governs what a leader may see is not written down. Writing it closes this; no owner decision. Written in the knowledge-base draft; closes when it is on main. No decision needed (Chief Architect). | S2b-13 | — | document | not named in the answer | ~~UNVERIFIED~~ FAIL |
| C-08 | Nothing on screen: the test that should hold a refused decision to one wording was never built (the reviewer confirms). Verification, not a feature (Chief Architect): the missing test goes to Second Eye. UNVERIFIED until done. | S2b-17 | — | evidence missing | not named in the answer | ~~UNVERIFIED~~ FAIL |
| C-09 | A teacher sees one bar, not one dot per learner. | S3a-03 | T2 | exception proposed | exception accepted (line 18 of the list, not among the amended lines; owner, 22 Dec: «Approve the consolidated recommendations subject to the following amendments» and «Accept the remaining recommendations as stated.») | ~~UNVERIFIED~~ EXCEPTION ACCEPTED |
| C-10 | On a recalculated certificate the learner reads two figures before being told it is still valid. **Seen** (Z-UX capture, read by Pete): two result figures come before «Sertifikat ini berlaku». | S3b-07 | — | omitted in the build | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-11 | Two certificates of one chapter differ only by their label in the learner's list. | S3b-08 | — | deferred, needs the owner | exception accepted (line 19 of the list, not among the amended lines; owner, 22 Dec: «Approve the consolidated recommendations subject to the following amendments» and «Accept the remaining recommendations as stated.») | ~~UNVERIFIED~~ EXCEPTION ACCEPTED |
| C-12 | On a certificate test the score count comes after «what to read again». | S3b-04 | T6 | exception proposed | correct in 4.1 (the exception was not accepted) | ~~UNVERIFIED~~ FAIL |
| C-13 | A teacher reads the pass conditions in a sentence, not as the two rows. | S3b-03 | — | narrowed | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-14 | Pages not yet converted have sections and list rows that look different from the rest. | S4-01, S2b-09, S3a-10 | — | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-15 | Two Studio lists have no arrow showing a row can be opened. | S4-01 | T4 | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-16 | During an emergency stop, a person with no assessment under way reads lines about one. | S4-09 | — | exception proposed | correct in 4.1 (the exception was not accepted) | ~~UNVERIFIED~~ FAIL |
| C-17 | Nothing known: the professional-learning record was not checked for heads of department or Dekan. **Looked at, no fault found** (Z-UX): the class’s own head of department and a Dekan see the record; another department’s head is refused. | S3a-11 | — | ~~evidence missing~~ looked at, no fault found | not named in the answer | UNVERIFIED |
| C-18 | A teacher can read «1 of 0 students have sat». Seen on `/edukator/ringkasan`, by the class’s own teacher, class 8R in the local synthetic world, Indonesian and English, main `b6a7f2a9`. Walk note: the one learner who sat in 8R is no longer a member of the class, so the two numbers count different populations (Z-UX, database read). **Seen; a fault** (Z-UX): «Baru 1 dari 0 murid», because the one learner who sat has left 8R. A class a learner leaves reads so. | — (found on screen) | T7 | a fault | first establish whether the calculation is wrong, before correcting the presentation | ~~UNVERIFIED~~ FAIL |
| C-19 | Possibly a paragraph of explanation before the teacher's evidence (to judge on screen). **Seen** (Z-UX): /mengajar/[kelas]/bukti opens with the explaining paragraph before the first fact. | — | T5 | to judge | correct in 4.1 where the screen confirms it | ~~UNVERIFIED~~ FAIL |
| C-20 | A refused school-transfer request loses the typed reason. | S2a-01 | — | narrowed | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-21 | An English screen-reader user hears the lesson's fraction drawing described in Indonesian. | W1-01 | — | narrowed | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-22 | A person with two roles may see their role and school cut off in the switcher. Looked in part (Z-UX): the school name is whole; the signed-in name is cut at 1280; the switcher shows the place, not a role title. **UNVERIFIED** until a person with two roles, in one school and in two, has been looked at: the owner’s acceptance has that condition. **Walked, condition met** on `b6a7f2a90` at 320 and 390, both languages (`tambahan/README.md`, `claude/audit-79-world` at `6870a8540`): each choice carries the role and the whole school name; only the person’s own name is cut. ~~Walked with two roles in **two** schools; two roles in one school is not in this walk.~~ **Since walked** (Z-UX, `claude/audit-79-world` at `8e4a83d7b`, `c22-pengalih/README.md`; 1280 and 320, Indonesian): two roles in one school, and two schools whose names differ in the last word, are each told apart; only the person’s own name is cut. Two leading roles in one school (head of department, dean) share one entry, and «Lingkup» inside names the school and department. The exception stands as accepted; to be looked at again on the final version. | S3a-09 | — | ~~exception proposed~~ ~~for the owner: placed «Later» by the approval~~ exception proposed | exception accepted (owner, 22 Dec: «provided users can distinguish their roles and institutions») (to be seen on screen) | EXCEPTION ACCEPTED |
| C-50 | Possibly a refusal read out twice, and «Keluar» styled differently on a wide screen; neither was measured. **Not reproduced** (Z-UX) on three refusals; the original screen is unknown; «Keluar» on a wide screen is still unmeasured. | H1-02 | — | evidence missing | correct in 4.1 where the screen confirms it | UNVERIFIED |
| C-51 | Possibly a clipped tour notice, a sentence shown twice on a held row, or a link landing under the header on some phones; no record of a fix. **Seen** (Z-UX): the tour notice runs off the left edge at 1280; one held row says the sentence twice. The link landing is **not reproduced** at six widths. The tour sheet at 320 covers half the page and can be skipped: to be judged under the grammar. The tour notice off the left edge is also ledger finding L-110, listed as closed. **Seen again and confirmed on screen** (walk, `celah-tip/` on `claude/audit-79-world` at `2523dff0e`): the tip shown after the first tour closes is 39% on screen for a teacher at 1280 and 1440 and 19% at 1024; whole on a phone and for a pupil. It breaks A2 of Version 1. One place: `src/components/tur/TipSetelahTutup.tsx`, which sets the box from the right edge of «Bantuan», wrong where «Bantuan» is at the bottom left; size S | H1-03 | — | evidence missing | correct in 4.1 where the screen confirms it | ~~UNVERIFIED~~ FAIL |
| C-52 | A person with two wrong fields is told one at a time, and no line says the typing was kept. | W-02 | — | omitted | accepted: one error at a time (owner, 22 Dec: «One error at a time is acceptable; misleading or unexplained refusal behaviour requires verification against existing approvals.») | EXCEPTION ACCEPTED |
| C-53 | A button that cannot say in advance whether it will work, or that is refused because things changed, gives no word about that. | W-05, W-06 | — | omitted | ~~not yet decided: «verify compliance with existing refusal-message requirements»~~ a check, not a build: «misleading or unexplained refusal behaviour requires verification against existing approvals» (owner, as relayed, 22 Dec). ~~The words owner is checking; no decision is owed until then~~ **Answered:** the refusal messages were read (the words owner; as relayed); the two places without the approved sentence are C-102; cards, e-mail correction and intake were not read | UNVERIFIED |
| C-54 | A greyed date in a release move may give no reason. (the same fault as W-08, shown by reading) | W-08 | — | omitted, to confirm on screen | correct in 4.1 where the screen confirms it | ~~UNVERIFIED~~ FAIL |
| C-55 | English says «Educators’» where the retired word was replaced by school or teacher. Two strings. | F15 (2); L-24, which the owner moved to S4 | — | omitted until S4 is seen | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-56 | A participant’s result reads «Tercapai», a retired word. The Uji Penguasaan certifies (read from the mode policy), so the words are «Lulus» / «Belum lulus». The same retired word is also in the Studio’s correction preview (L-74). | F15 (3) | — | omitted | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-57 | ~~Held until the reviewer has read it.~~ A professional-learning participant who loses the session during a Mastery Check cannot be permitted to continue through the product. **In the reviewer’s words** (22 Dec; code reading, nothing tested): «In professional learning, a participant who is shut out mid-assessment can’t get back in. With a time limit or closing date they are scored on what was saved and use an attempt; without one it stays open and unscored. Where only one attempt is allowed they get no second try, and no extra attempt can be requested in professional learning.» | F18 row 1 (reviewer’s words) | — | ~~held~~ wording finding | ~~own unit,~~ approved; in S4, unit B (Chief Architect, 23 Dec) (professional learning, with PL-01): «preserve historical evidence and existing assessment governance». **Deadline** (owner, 22 Dec, about 13:20Z, word for word): «Approve seven days as the professional-learning assessment deadline for 4.1. After 4.1, both the completion deadline and reassessment waiting period should become configurable by authorised school administrators, with defaults of seven and fourteen days respectively. Record this in the roadmap. Do not expand the current implementation scope.» What it settles for this unit: once the one «Tidak dihitung» is used, the next sitting closes seven days after its start, or on the assignment’s own date if that is earlier. **How far the seven days reach** (owner, 22 Dec): «Apply the narrow seven-day deadline for 4.1.» Only the attempt after the one «Tidak dihitung». **Nothing answered by the closing date** (owner, 22 Dec, word for word): «Agreed, score it as today when time runs out»: the attempt is used and scored as any ending by time, with no new state. Not built or observed | ~~UNVERIFIED~~ FAIL |
| C-58 | ~~Held until the reviewer has read it.~~ The revocation confirmation says a new certificate can be issued; for that result it cannot. **Seen** (Z-UX): the table’s confirmation says it; the review card’s does not (C-71). | F18 row 2 (reviewer’s words) | — | ~~held~~ wording finding | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-59 | ~~Held until the reviewer has read it.~~ A Studio setting for working offline is saved and has no effect. (confirmed by reading) | F18 row 3 (reviewer’s words) | — | ~~held~~ wording finding | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-60 | ~~Held until the reviewer has read it.~~ A line promises reopening with a PIN; not every account can. | F18 row 4 (reviewer’s words) | — | wording finding | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-61 | ~~Held until the reviewer has read it.~~ A line says e-mails are sent; they are attempted after the reply, and an owner with no e-mail gets none. And: A line says two e-mails are sent; they are attempted after the reply. (orang.email.ok.aktif, read by the reviewer) | F18 row 5 (reviewer’s words) | — | wording finding | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-62 | ~~Held until the reviewer has read it.~~ The reopening line offers more than the request queue accepts. | F18 row 7 (reviewer’s words) | — | wording finding | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-63 | A result of 2 in 3 reads «67%» beside a 67% target marked not reached (non-certifying result page and the extra-attempt queue; rated Low by the reviewer). | reviewer’s item | — | to confirm on screen | first establish whether the calculation is wrong, before correcting the presentation; approved, to be built in S4 (Chief Architect, 22 Dec; OW-01 is this item) | ~~UNVERIFIED~~ FAIL |
| C-64 | No written rule says whether an assignment ended during a sitting uses up an attempt. **The rule** (owner, 22 Dec): an authorised termination uses no attempt, distinguished from ordinary expiry and voluntary submission. UNVERIFIED until each ending has a test or a walk: found for time running out (A1-S03), «Dinilai» (A1-S02) and «Tidak dihitung» (A1-S02, A1-S04); none identified for the learner’s own hand-in, an ended or withdrawn assignment, a class moved up or kept back, or a transfer or departure. | reviewer’s item | — | for the owner: no rule | ruled: an authorised termination does not consume an attempt, unlike ordinary expiry and voluntary submission | UNVERIFIED |
| C-65 | In every class, a sitting that ran out of time is shown to the teacher as handed in («Sudah mengumpulkan», «Yang mengumpulkan: n dari m», the pupil page, the professional record). Words only. **Seen** (Z-UX, second witness): a school sitting that ran out is counted under «Sudah mengumpulkan» for the teacher and in the learner’s own record. The learner’s side of the same ending: RQ-09 | reviewer’s item (known-answer sets P05, P07) | — | to confirm on screen | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-66 | A refused leader decision returns the submitted identifier in the address unchecked. Low. | S2b-21 | — | not built | ~~not named in the answer~~ correct in 4.1 (~~owner~~ approved line 14, our own text: approved line 14, «two unchecked values in the page address») | ~~UNVERIFIED~~ FAIL |
| C-67 | A refused school code comes back in the address as typed. Low. **Form agreed by the reviewer, 22 Dec** (for a dated line in the S4 specification, beside the old sentence): a typed school code is kept after a refusal when it is up to three letters or digits, the field’s own limit; anything else is not sent back. | S2b-22 | — | for a decision: the S4 specification keeps it | ~~correct in 4.1~~ correct in 4.1 (~~owner~~ approved line 14, our own text: approved line 14, «two unchecked values in the page address»); ~~form with the reviewer~~ form agreed: the «work kept» ruling holds | ~~UNVERIFIED~~ FAIL |
| C-68 | A participant is told to ask a guru, who does not exist for them. | cycle.pemetaan.belum_ada_peserta, cycle.penguasaan.belum_ada_peserta, hasilbelajar.berikutnya_baca_lagi_peserta, hasilbelajar.berikutnya_ulang_peserta | — | owner, 22 Dec: correct in 4.1 | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-69 | The leader’s withheld class report and school summary open by saying the notes below explain the reasons one by one; most sections below give none. **Seen** (Z-UX). | walk of 22 Dec | — | a fault | ~~with the owner~~ correct in 4.1 (owner, 22 Dec, about 12:07Z) | ~~UNVERIFIED~~ FAIL |
| C-70 | The class report sends the Dekan to «Lihat bukti», which refuses the Dekan. **Seen** (Z-UX). | walk of 22 Dec | — | a fault | ~~with the owner~~ correct in 4.1 (owner, 22 Dec, about 12:07Z) | ~~UNVERIFIED~~ FAIL |
| C-71 | Revoking from the review card warns only that the certificate will be called revoked, not that it cannot be undone, as the table does. **Seen** (Z-UX). | walk of 22 Dec | — | a fault | ~~with the owner~~ correct in 4.1 (owner, 22 Dec, about 12:07Z) | ~~UNVERIFIED~~ FAIL |
| C-72 | ~~On /mengajar at 1280 the running rows are run together («8Adibuka», «20272/6 mengumpulkanLihat murid»). **Seen** (Z-UX, in passing).~~ On /mengajar the class rows and the running rows are run together («8P (dunia)IPA5 muridSiapkan materi berikutnya untuk kelas ini», «8Adibuka», «20272/6 mengumpulkan»), on screen and in the row’s accessible name. **Seen** (Z-UX, `c22-pengalih/` on `claude/audit-79-world` at `8e4a83d7b`; capture read by me). **Design Grammar verdict, 22 Dec: a genuine breach.** Version 1, shared guarantee 10 (`blok/README.md`): «A figure is read with its unit, then its label» and «A line that belongs to a row is the next thing read after that row». The order holds, but «IPA5» and «20272/6» cannot be read as a figure with its unit and label: the figure is joined to what stands before it. The one-line checklist (A10) as written would not catch this, since it names order and tooltips only; the verdict rests on the guarantee’s own words. **The approved drawing:** Version 1 does not draw this row. R5 names one row link (chevron, whole row, 44 px, focus ring) and says nothing about lines inside it; the concept boards are proposals. The product drew it as title over meta lines until S3a. **Regression** since S3a (`2a5f29a4a`), which moved these rows to the shared row link: the old stacking styles are tied to the old row and no longer apply, so the class name’s weight and the meta colour went too. **Same cause** (code read, not walked): the class page’s «Siap» rows, the choosable rows on «Siapkan», probably the job list on «Pendataan». One correction in the shared row link, then each caller looked at: title over meta lines at 1280 and 320, parts kept apart in the accessible name. | walk of 22 Dec | — | a fault (breach of Version 1) | ~~sweep finding: corrected if a genuine breach of the grammar~~ to the owner in the one list after the sweep | ~~UNVERIFIED~~ FAIL |
| C-73 | The class figure on recurring misunderstandings counts every saved answer: a choice the learner changed before finishing, a late answer kept but not counted, and a sitting ended as not counted. A learner who corrected themselves is still in it. **MATERIAL, FAIL by reading; not walked.** Seen by teachers in the class report and class figures. A database change. | reviewer’s item (`CLOSURE-B-FIGURES-READ.md`, `839c874bb`) | — | a fault | for the owner, on the database sheet | ~~UNVERIFIED~~ FAIL |
| C-74 | A receiving administrator’s transfer row shows «— →»: the sending school is named only while the request is new. (re-read) | L-38 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 for an accepted transfer (Chief Architect, 22 Dec); the remainder needs a database change: ~~with the owner~~ approved (owner, 22 Dec): «Approve the tenth database change for development and testing only, subject to Sharon’s privacy conditions.» ~~Conditions to come~~ Conditions given (see the tenth database change): the receiving school’s own request does not show the sending school’s name before that school has agreed, and the row says so in words; rows DB-10 | ~~UNVERIFIED~~ FAIL |
| C-75 | «Masuk sebagai» still cuts the signed-in name with «…» (also seen on 22 Dec). (re-read) | L-40 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-76 | One school year reads «2026/27» in one place and «2026/2027» in another. (re-read) | L-89 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-77 | On their own staff page (reached by its address) the last administrator is offered «Lepaskan» and told another administrator does it. (helper’s reading) | L-152 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-78 | A refused upload can be announced twice to a screen reader. (helper’s reading) | L-06 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-79 | ~~«Every finished chapter» can be said while a finished chapter is uncounted or has no official result (the row 5b choice of AR-C may mean this). (re-read)~~ Ruled: a chapter the record does not count is shown with its own word and is left out of the summary sentence’s counts (below).; in S4: proof owed on the final version (Chief Architect, 23 Dec) | L-14 | — | ~~omitted, listed as closed~~ built as ruled | ~~new: for the list~~ **not an omission: allowed by ruling; not for the list** | UNVERIFIED |
| C-80 | The English activity log says «Section», «Grade», «Class created». (re-read) | L-20 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-81 | The teacher’s list numbers only open attempts; a handed-in or ended retake says «extra attempt» with no number. (re-read) | L-43 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-82 | ~~A «not yet» result that does not certify still shows «Sudah kuat» cards beside it. (re-read)~~ Ruled: «Sudah kuat» is dropped only beside a result that certifies (below).; in S4: proof owed on the final version (Chief Architect, 23 Dec) | L-59 | — | ~~omitted, listed as closed~~ built as ruled | ~~new: for the list~~ **not an omission: allowed by ruling; not for the list** | UNVERIFIED |
| C-83 | The locked-screen and device pages still have no side panel like the other sign-in pages. (helper’s reading) | L-115 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-84 | The integrity list shows a quick test’s stored title and time beside the school’s time. (helper’s reading) | L-121 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-85 | Assessment rules show the full form at a school with no package, with no link to make one. (helper’s reading) | L-132 | — | omitted, listed as closed | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-86 | After a key correction the class page shows «Siap» for a release of a chapter the class already holds; Siapkan then refuses it. (re-read) | AR-E button 9 (B-02) | — | not built | ~~new: for the list~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-87 | Several plain forms still use the browser’s bubble instead of PINTAR’s own line. (re-read in four) | AR-F (B-04) | — | narrowed by a reviewer’s note; no owner decision found | ~~new: for the list~~ four forms in S4; thirty: ~~EXCEPTION PROPOSED, with the owner (Chief Architect, 22 Dec)~~ accepted as a documented exception on a condition (owner, 22 Dec): «Accept the thirty browser-native validation forms as a documented exception, provided their functionality and accessibility are verified.» Condition not yet met: C87-1 and C87-2 in the verification sheet | ~~EXCEPTION PROPOSED~~ ~~UNVERIFIED~~ FAIL |
| C-88 | Two places say nothing after a failed read; a failed read is to be said as a failure (the ruling behind K-03). One: the receiving school’s library page leaves a class’s move block off. The other: held, with the reviewer. | C-53 check | — | does not comply | ~~with the owner~~ correct in 4.1 (approved finding, recorded closed and not built; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-89 | Failed reads, as a class: a read that fails is said as a failure, never as nothing, none or done. Correct for four material kinds, held with the reviewer ~~(the four are not yet named in this record)~~. **The rule:** K-03, approved with the 22 Z corrections (~~owner~~ a document, ruling 78, line of the rulings file): «a failed read is said as a failure, and «no assessment yet» as its own state, never as «no objectives below target»» (`docs/completion-4.1/batches/z/Z-BUILD-PLAN.md`, Z-K03-01; the finding is `batches/sapu/SAPU-VERIFIED.md`, K-03). And block 01: «the one empty line only after a successful empty read» (`docs/design/ux-elevate/blok/01-kartu-keputusan.md`). One place added (Chief Architect, 22 Dec): `src/lib/pengajar.ts:853`, a failed read drawn as an empty one; the builder has that work | K-03; block 01; C-88 | — | does not comply where found | correct in 4.1 (Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-90 | A learner who finishes with nothing answered («Selesaikan pemetaan», or «Kumpulkan» in the Uji Penguasaan) is told an answer has not been saved on the server and to check the connection. That is not true: nothing was answered and the connection is fine, and every further press says the same. Finishing works once one answer is chosen. **Seen** on a primary-school pupil (walk of `b6a7f2a90`, `celah-murid-sd/` on `claude/audit-79-world` at `49a407045`); the walker’s reading of the cause: the database refuses because the sitting never began. Not checked for other learners | walk of 22 Dec | — | a message that is not true | ~~with the Chief Architect and the owner; not yet decided~~ **correct in 4.1** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.») | ~~UNVERIFIED~~ FAIL |
| C-91 | The admin reading another person’s problem report sees that person’s answers under «Apa yang Anda lakukan?» and «Apa yang Anda harapkan terjadi?», questions put to the reporter. The report can still be handled. Seen on a preparation run (E18, `audit/79/tangkapan/b6a7f2a9/e/` on `claude/audit-79-world` at `9941ea091`), not a verdict | `src/app/konfigurasi/page.tsx`, «Laporan masalah» | — | words | ~~FOUND, not approved (S4 is closed): to the owner with the others~~ **correct in 4.1** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.») | ~~UNVERIFIED~~ FAIL |
| C-92 | The same view shows the reported page as a raw address with an identifier, where the reporter reads its place («Mengajar»). It breaks D-140(c) (owner, 9 Oct: no raw id or path on a screen); the guard for that review finding (`D140-SAJI-01`) reads the reporter’s two pages, not this one. The report can still be handled. Seen on a preparation run (E18, `audit/79/tangkapan/b6a7f2a9/e/` on `claude/audit-79-world` at `9941ea091`), not a verdict | `src/app/konfigurasi/page.tsx`, «Laporan masalah»: the page in words through `kataHalaman`, as the reporter’s pages do | — | a fault (D-140(c)) | ~~FOUND, not approved (S4 is closed): to the owner with the others~~ **correct in 4.1** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.»); with `D140-SAJI-01` reading the admin’s view | ~~UNVERIFIED~~ FAIL |
| C-93 | A chapter permitted from the PINTAR library reads «Diterbitkan sekolah {tanggal}» to the teacher, on the class page and on «Siapkan», beside «Materi PINTAR»; the school has published nothing. The teacher’s home also says «Materi yang diterbitkan sekolah belum disediakan» of the same chapter. Seen on a preparation run (E04, `audit/79/tangkapan/b6a7f2a9/e/` on `claude/audit-79-world` at `eaf92490f`), not a verdict | `mengajar.siap.diterbitkan` (`src/app/mengajar/[kelas]/page.tsx`, `siapkan/page.tsx` twice); `mengajar.layak.kelas_baru` | — | words that are not true | ~~FOUND, not approved~~ **correct in 4.1** (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.»); with the neighbouring sentences and the Uji Cepat hint | ~~UNVERIFIED~~ FAIL |
| C-94 | A school can set a rule that asks for more questions than its chapter has, publish the chapter, and then give it to no class. «Siapkan» lists the old rule and the new one. A rule changed on screen is lost, ~~without a word,~~ (upload screens not read for a warning, ZU-10) when the author uploads a corrected workbook. Seen on a preparation run (E07, `audit/79/tangkapan/b6a7f2a9/e/E07/record.md` on `claude/audit-79-world` at `f49bd6642`), not a verdict **The walker’s evidence, 22 Dec** (Chromium at 1280, `main` `b6a7f2a90`, not the present head; `audit/79/tangkapan/b6a7f2a9/e/E07/layar-peringatan/` on `claude/audit-79-world` at `b4e505293`): no warning found at submit, approval, publication or upload. Before publication the school administrator reads «Siap. Paket ini siap diterbitkan» and «Setelah terbit, guru dapat menyediakannya untuk kelas mereka», both untrue for such a chapter. After publication the walker saw no way out on the page other than the corrected workbook; «Kunci jawaban keliru?» was seen and not followed. | E07 | — | blocks the journey | ~~**FOUND, not approved**: to the owner separately~~ **approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed): four parts, extends database change nine; stays FAIL until built and proven | ~~UNVERIFIED~~ FAIL (the Chief Architect, 22 Dec, on that evidence); ~~the correction is with the owner~~ |
| C-95 | A teacher cannot see that a sitting was continued on another session or device, when, or who allowed it. The plan gives the words: «Dilanjutkan di perangkat lain pukul {jam} · diizinkan oleh {guru}» (`THE-PLAN.md:1381`). The recovery is kept in the audit trail only. No decision that dropped or replaced the line was found (THE PLAN, the A3 page and words, the A3 plan, searched) **Exception accepted** (owner, 22 Dec, ~~after 22:22Z~~ 22:23Z, to question 10: «Approve all 14 recommendations subject to the following conditions.»), after 4.1. The question put (22 Dec 22:22Z): «May these two wait until after 4.1? I recommend: yes. Showing a teacher that a learner has continued on another device. Resuming in one step after an account is restored.» This row is its first item. None of the conditions concerns question 10, not a pass and not green. Until then: a teacher does not see that a sitting was continued on another session or device, when, or who allowed it | SR-11, TP-31 | — | omitted | ~~to the owner as an approved requirement not built (Chief Architect, 22 Dec)~~ **after 4.1** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ EXCEPTION ACCEPTED |
| C-96 | The three legends of the leader’s grid end «data belum cukup» where «belum dapat disimpulkan» was approved on 17 Dec (`laporan.kisi.kunci`, `.tanpa_target`, `.kunci_sebagian`; `src/lib/hle.ts:3941`, `:3966`, `:3971`, drawn at `src/components/laporan/KisiTopik.tsx:105`) | the words owner’s check, part (b) | — | approved words not carried over | correct in 4.1 (approved words not carried over; Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-97 | ~~A wording approved for retirement is still read to screen-reader users: `mengajar.murid1.di_bawah_target` (`KisiTopik.tsx:87`, `KomposisiKelas.tsx:360`, `:432`)~~ **Not a finding** (Chief Architect, 22 Dec): the retirement was withdrawn by its own author. The words owner: keep the key in `KisiTopik.tsx` and `KomposisiKelas.tsx` for objective cells, and replace it only in `mengajar/[kelas]/ulang/page.tsx` (`docs/coordination/ux/completion-4.1/ARC-KATA.md:246-249` on `lane-daisy`); that page no longer has it on main · 23 Dec, second reader (Daisy), by reading: agrees it is closed, not on the whole basis: `KomposisiKelas.tsx:432` is a chapter row and rests on the owner’s A6 of 9 Nov. | the words owner’s check, part (b) | — | ~~approved retirement not carried out~~ | ~~**not sorted** (the words owner left it for sorting); Chief Architect~~ closed as not a finding | ~~NOT APPLICABLE~~ UNVERIFIED |
| C-98 | A person who types the address of a lesson preview they may not open reads that the package is empty, not a refusal (`src/app/studio/pratinjau/[pelajaran]/page.tsx:76` draws `studio.paket.kosong`). Reached by a typed address only. The existing refusal line was approved for this on 16 Dec (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4640`) and not carried out | PoR-20 | — | approved correction not carried out | S4, the second builder’s second package (Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-99 | At a school outside Jakarta’s zone, five places show a time or date on Jakarta’s clock, because the date helper is called without the school’s zone: `src/app/belajar/hasil/page.tsx:52`, `src/components/keamanan/PemulihanPin.tsx:59` and `src/app/konfigurasi/catatan-masuk/page.tsx:135` (these three say «WIB»); `src/app/aktivasi/page.tsx:78` and `src/components/akun/MeninggalkanPintar.tsx:41` (a date only, which can be one day off near midnight). Read by Bob, not seen drawn | SR-05 | — | approved requirement not met | ~~waiting for the owner; the Chief Architect recommends S4~~ **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed)~~; UNVERIFIED until built and proven~~ | ~~UNVERIFIED~~ FAIL |
| C-100 | The start page of an Uji Penguasaan does not say how many attempts there are. Z-UX saw no attempt count there (`b6a7f2a90`, E11; preparation, as relayed by the Chief Architect); by reading, `src/components/siklus/OrientasiAsesmen.tsx` draws the number of questions and the closing time, and no attempt line. Nearest source found: `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:241` counts «attempts» among «the conditions the learner is shown before starting», inside a check that words agree, not as a build line. **One item with the pass mark and «some questions must be right»: what a learner is told before an Uji Penguasaan.** No approved line asks for it on that page, and the learner is refused with a named reason when no attempt is left | — | — | ~~source is a words check, not a build line; to decide~~ | ~~with the Chief Architect~~ after 4.1, the Chief Architect, 22 Dec, the owner informed; the reviewer grades it SHOULD, not MATERIAL (as relayed, 23 Dec) | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ FAIL |
| C-101 | A leader’s page for one learner gives each result without its chapter or date (preparation walk E13 step 7, `claude/audit-79-world` at `0ceb0ff8b`, shows the chapter missing; the date as the Chief Architect relayed it) | — | — | seen in a preparation walk | after 4.1: not material (the reviewer, as relayed, 22 Dec); graded SHOULD | ~~NOT APPLICABLE~~ FAIL |
| C-102 | In two places a press refused because things changed since the page loaded does not say so: the approved sentence `kemampuan.berubah` was never built. Cards, e-mail correction and intake were not read | W-06, C-53 | — | approved words not built | with the owner | ~~UNVERIFIED~~ FAIL |
| C-103 | A transfer’s states after a school has accepted it: proof incomplete; under review | — | — | the reviewer’s walk of 22 Dec and reading of `main` `7ced3343c` on 23 Dec | — | ~~UNVERIFIED~~ FAIL |
| C-104 | The school report’s certificate count takes replaced, prepared and under-review certificates as valid, and prepared ones as ever issued. Source: metrik.kredensial.arti and laporan.sekolah.dasar_sertifikat promise certificates that are valid and publicly checkable. Shown wrong by the reviewer’s walk on synthetic data, 22 Dec (five certificates give 4 valid; 1 is right). **Mandatory closure correction** · 23 Dec: the reviewer read and walked the database part on a commit not yet on any branch I can read: it holds. The reviewer did not look at the report screens or print, the other restated tests, the full suite, or other places that list or count certificates. Fails until merged and walked. | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | FAIL |
| C-105 | a further correction, held; approved 22 Dec, mandatory for closure | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-106 | sentences the owner approved for correction, 22 Dec; seven more, approved 23 Dec | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-107 | On a computer, for staff, «Bantuan» stands at the foot of the left column and its panel opened downwards, so part of the help lay below the window and could not be read. Pupils, whose button is top right, were not affected. Correction: the panel opens towards the middle of the window (the Chief Architect, 22 Dec; pictures before and after are the builder’s, not in this repository) | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-108 | In the Studio’s new-question form, on a draft package that has Pemetaan Awal and Uji Penguasaan questions, «Kegunaan» offers «Latihan», «—», «—» (walker’s look, `main` `b6a7f2a90`, `audit/79/tangkapan/b6a7f2a9/lihat/README.md` on `claude/audit-79-world`) | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-109 | On the leaders’ page, with a class chosen, the school’s figures stand among the class’s, with two unmarked «Kenaikan» lines (walker’s look, `main` `b6a7f2a90`, `audit/79/tangkapan/b6a7f2a9/lihat/README.md` on `claude/audit-79-world`) | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-110 | On the reading map the text tells the reader to start with the top card (`map.intro`, `src/app/belajar/[tugas]/peta/page.tsx:72`), but the button opens the first unread lesson (`peta/page.tsx:53`, `:84-88`), which can be another one. Two instructions, two places. Correction, page only: text and button name the same lesson (the Chief Architect, 22 Dec; shown on `main` `7ced3343c` by reading, not walked) | — | — | a fault | **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed) | ~~UNVERIFIED~~ FAIL |
| C-111 | In the question list of an Uji Penguasaan a flagged question shows only by colour and weight, and the button’s accessible name says answered or not and leaves the flag out (`src/app/belajar/_components/ItemPlayer.tsx:787-788`). A number both answered and flagged is the attention colour on the primary fill, about 1.3:1 where 4.5:1 is required (`src/app/experience.css:1128-1132`): computed from the tokens, not seen, until the walker has looked. By reading `main` `7ced3343c`, confirmed by the Chief Architect in the code | — | — | a fault | correction of a genuine breach, which the owner has approved in general (the Chief Architect, 22 Dec); with the builder | FAIL |
| C-112 | «Lihat per soal»: a learner who sat twice is counted twice and can be named for help the valid result does not call for. Seen on `main` on the reviewer’s run | — | — | a fault | **Approved for correction** (owner, 23 Dec 00:57Z, for development and testing only): «Apply the previously approved rules on authoritative results, comparability and learner weighting. No duplicate learner contributions or misleading identification of learning difficulties.» | FAIL |
| C-113 | a further correction, held; approved 23 Dec | — | — | a fault | — | ~~UNVERIFIED~~ FAIL |
| C-114 | A chapter ended and given again in the same school year asks for a Pemetaan Awal already done. Seen on `main` on the reviewer’s walk · and a Pemetaan Awal required because the content changed counts against the limit | — | — | a fault | **Approved for correction** (owner, 23 Dec 00:57Z, for development and testing only): «Sharon must confirm the precise educational rule before implementation. Reuse the completed Pemetaan Awal where the previous result remains applicable, without bypassing a legitimately required new assessment.» | FAIL |
| C-115 | held item, assessment continuity | DB-1-B, DB-1-M, DB-1-U, DB-1-C | — | a fault | — | FAIL |
| C-116 | one status label on the account security page, wording | — | — | — | — | FAIL |
| C-117 | the assessment page during a stop: one approved line not met; under review | — | — | — | — | FAIL |
| C-118 | The activity record calls an upload of lesson material «Data pendataan diterapkan» (student intake). The words owner’s reading of `main` `7ced3343c`; the replacement words are not approved | — | — | words | — | FAIL |
| C-119 | The activity record calls a prepared upload of lesson material «Data pendataan disiapkan» (student intake). The words owner’s reading of `main` `7ced3343c`; the replacement words are not approved | — | — | words | — | FAIL |
| C-120 | The activity record reads «Kasus pimpinan diteruskan» also when a case is taken on or decided. The words owner’s reading of `main` `7ced3343c`; the replacement words are not approved | — | — | words | — | FAIL |
| C-121 | the form that ends an assignment: one count, wording; under review | — | — | words | — | FAIL |
| C-122 | After closing one’s own account the person lands on a blank page. Walk E19 (`claude/audit-79-world` `dc37f3999`). `selftest/b5.test.ts:319` demanded the faulty address, so an existing test is no evidence here. Affected, verification safeguards: test `AKUN-K01` demanded the address that answers with the blank page, so a passing test held the fault in place | — | — | a fault | — | FAIL |
| C-123 | When a session is ended while an assessment is open, the page says it is offline. On `main` this is wider than suspension: closure and «sign out everywhere» reach the same words. Needs a test that suspends a pupil, red on `main` (the Chief Architect, 23 Dec; the public words are the reviewer’s) | — | — | — | — | FAIL |
| C-124 | Admin’s staff page, current-role card at 1280: two columns print over each other. It may be the fault of DC-01 (S4-08) **One fault, one place:** the same as DC-01, carried by S4-08 (the Chief Architect, 23 Dec) | — | — | a fault | — | FAIL |
| C-125 | A professional-learning participant who has used every attempt has no way to ask for another (the reviewer’s cleared words; by reading) | — | — | a fault | — | FAIL |
| C-126 | A wrong key in an older edition of an assessment may not be correctable (the reviewer’s cleared words; by reading) | — | — | a fault | — | FAIL |
| C-127 | A learner who moved up or finished cannot open the full result; goes with CP-04 (the reviewer’s cleared words; by reading) | — | — | a fault | — | FAIL |
| C-128 | There is no privacy notice yet. The Chief Architect recommends: before the first real school. Not in D-07 | — | — | a fault | — | FAIL |
| C-129 | Screen sentences the words owner marked IMPRECISE, carried as one row: `docs/coordination/ux/completion-4.1/alat/kalimat-1027.md` at `142ce611d` (lane-daisy) | — | — | a fault | — | FAIL |

C-23 to C-43 are in «Audit 79 findings» below; C-44 in «Owner decisions from 1 December».

### C-74 to C-87 · rulings checked, weight, and what a correction needs (22 Dec, main `35fac7b16`; code read, not walked)

**The three checked for a ruling.**
- **C-79 (L-14): allowed.** Daisy, row 5b: a chapter that is not counted «is left out of the summary sentence’s counts», naming «Semua bab yang selesai …» (`ARC-KATA.md`, «Row 5b, Hasil Belajar», on `ux-1/daisy-experience`; also `docs/post-4.1/ar79/ar-c/ARC-BUILD.md`, row 5b). The required part is built: an undecided chapter is counted and said beside (`arc-kata` ARC-K02). No test found for the left-out chapter.
- **C-82 (L-59): allowed.** Sharon C-5 and row 5 pre-review: the drop is for a certifying result only; beside a result that does not certify «Sudah kuat» stays, and the two provenance eyebrows tell the lines apart (`ARC-BUILD.md`, «Row 5»; held by ARC-C503). Sharon left whether it still reads as a contradiction to Daisy on captures. Daisy agreed the design; the captures asked for were certifying cases, and no verdict on a captured non-certifying one was found.
- **C-74 (L-38): lost, not withheld on purpose.** Sharon’s two conditions (one helper; the receiving school is never told why the source closed) are about the reason, not the name, and both were built (E5). The database’s own incoming-transfer read already gives the receiving school the sender’s name. The finding itself, naming the source school, was listed under AR-E and not built; no ruling found that drops it. The E5 line tells the receiver to ask «admin sekolah asal», on a row that shows «—» for that school.

**Weight and correction** (weight: what it could do to the person). «Helper» marks a reading not re-read by me.

| Row | Weight | Needs | Note | Status |
|---|---|---|---|---|
| C-74 | could mislead a decision | code, database | code alone for an accepted transfer (the name is already read); finished transfers, and requests the receiving school made, need the database | ~~UNVERIFIED~~ FAIL |
| C-75 | looks wrong | code | style; the name is cut (seen 22 Dec) | ~~UNVERIFIED~~ FAIL |
| C-76 | looks wrong | code | the short form «2027/28» is ruled for the promotion and structure pages; other places draw the stored name | ~~UNVERIFIED~~ FAIL |
| C-77 | could block someone | code | an existing line says «satu-satunya admin yang aktif»; helper | ~~UNVERIFIED~~ FAIL |
| C-78 | looks wrong | code | heard, not seen; helper | ~~UNVERIFIED~~ FAIL |
| ~~C-79~~ | — | — | allowed by ruling | — |
| C-80 | looks wrong | words | | ~~UNVERIFIED~~ FAIL |
| C-81 | could mislead a decision | code | the attempt number is in the same read; open rows and the learner’s record page show it | ~~UNVERIFIED~~ FAIL |
| ~~C-82~~ | — | — | allowed by ruling | — |
| C-83 | looks wrong | code | helper | ~~UNVERIFIED~~ FAIL |
| C-84 | could mislead a decision | code | the list draws the stored title, which holds a Jakarta time; other lists draw it through the school-time helper | ~~UNVERIFIED~~ FAIL |
| C-85 | could block someone | words, code | the browser bubble is gone; the full form and no link remain; helper | ~~UNVERIFIED~~ FAIL |
| C-86 | could block someone | code | Siapkan already asks the database; the class page and waiting card do not ask the same | ~~UNVERIFIED~~ FAIL |
| C-87 | looks wrong | code; words where a form has no line of its own (not checked form by form) | each action must refuse the value itself before the bubble is taken away | ~~EXCEPTION PROPOSED~~ ~~UNVERIFIED~~ FAIL |

**C87-2 · keyboard walk, as found** (walk of `b6a7f2a90`, `borang/` on `claude/audit-79-world` at `ecf531826`; Chromium, keyboard only). Of the thirty: 23 bubble rows pass every part; 3 cannot be sent wrong (07, 08, 17); in 4 (03, 13, 27, 29) a text field left empty gets the focus, its label and the message, but is not marked invalid to assistive technology (the browser’s own behaviour). The message follows the browser’s language, not PINTAR’s. No screen reader was run. UNVERIFIED until it is seen on the final version and C87-1 is done.

**C-87 · the forms** (second scan of `src` on main, each form without `noValidate` whose own fields the browser checks; 34 in all). Outside S4, 30:
- `konfigurasi/page.tsx`:881 (a search box), 1153, 2052; `konfigurasi/sertifikat/page.tsx`:193; `konfigurasi/staf/page.tsx`:152, 216
- `mengajar/[kelas]/soal/page.tsx`:162; `pimpinan/[simpul]/soal/page.tsx`:158
- `components/aktivasi/FormKoreksiEmail.tsx`:44, `KartuJadiEmail.tsx`:105 (S4: left as they are, «note only»)
- `components/akun/MeninggalkanPintar.tsx`:51 (a required tick box; S4: it stays)
- `components/email-uji/FormEmailUji.tsx`:53, `RiwayatEmail.tsx`:36 (the test e-mail tool)
- `components/keamanan/AkunPlatform.tsx`:89, 101, 131
- `components/kenaikan/DaftarKeputusan.tsx`:54, `KenaikanKelas.tsx`:94, 281
- `components/mengajar/AkhiriPenugasan.tsx`:34; `AturPengerjaan.tsx`:89, 121, 147, 158, 172, 185
- `components/studio/DrafAi.tsx`:137, `LangkahTerbit.tsx`:230, 385, `SoalKerja.tsx`:307

In S4, 4: `pendataan/page.tsx`:130 (L-88b: the bubble goes); `lapor/page.tsx`:64 (S4 keeps the browser check for an empty field, by the reviewer’s ruling); `aktivasi/orang/page.tsx`:146, 155 (S4 keeps the typed values; the bubble is «note only»). Not counted: the school picker on `studio/unggah` (pre-selected, so it cannot fire while a school exists).


## The other 131 ledger findings, re-read (22 Dec)

~~All 131 stand as UNVERIFIED; re-reading in progress.~~ Two read-only helpers read the code for every row, then named the test or capture that **holds** each fixed one; ~~Pete read each cited test’s assertions (not every test in full)~~ Pete saw at most four assertion messages of each cited test, cut at 220 characters, and read a few tests further (PT-01); and overturned eight. **Nothing was run or walked, and no fix was undone to see its test fail: «held» is a reading.**

| Outcome | Count |
|---|---|
| Held by a test or capture | ~~64~~ 65 (L-59, ARC-C503) |
| Right by reading, nothing holds it: UNVERIFIED | ~~9~~ 10 (L-14: the chapter left out of the count) |
| The product does not do it | ~~15~~ 13 (L-14 and L-59 are built as ruled, above) |
| Cannot be told by reading: UNVERIFIED | 7 |
| Not claimed closed (accepted exception, the last unit S4, placed in 4.5, ruled or withdrawn) | ~~36~~ 37 (by id in `LEDGER-TABLE.md`; PT-10) |
| **Total** | ~~**131**~~ **132** |

**Right by reading, nothing holds it**

| Finding | Why nothing holds it | Status |
|---|---|---|
| L-07 | the capture cited predates the build; look at «Laporkan masalah» at 320 | UNVERIFIED |
| L-39 | the test holds the shared row, not that the Konfigurasi menu keeps using it | UNVERIFIED |
| L-47 | the test holds the words and the formatter, not that the home passes them | UNVERIFIED |
| L-53 | the border is held, the «ID / EN» half is not | UNVERIFIED |
| L-130 | nothing asserts the shared form’s own setting that stops the browser’s bubble | UNVERIFIED |
| L-135 | the cited test says it does not check hard-coded words | UNVERIFIED |
| L-136 | as L-135 | UNVERIFIED |
| L-140 | as L-135 | UNVERIFIED |
| L-150 | as L-130 | UNVERIFIED |

**Cannot be told by reading: the look that would tell**

| Finding | Look at | Status |
|---|---|---|
| L-03 | long staff and learner page titles at 320 px | UNVERIFIED |
| L-08 | three empty states and the Studio package page | UNVERIFIED |
| L-11 | the integrity count with notes waiting in another department | UNVERIFIED |
| L-12 | a class page holding an untitled assignment | UNVERIFIED |
| L-52 | the step dots on a phone: their names are hidden by design in the style sheet | UNVERIFIED |
| L-111 | the leader grid’s footer at 1280 | UNVERIFIED |
| L-159 | tour step 5 at 320: whether text is under the pinned buttons | ~~UNVERIFIED~~ EXCEPTION ACCEPTED: after 4.1 (owner, 22 Dec: «Approved: correct the six findings, accept the two exceptions subject to legibility and usability, and defer the small-phone tour card until after 4.1.») |

**The product does not do it:** ~~C-74 to C-85 above (L-38, L-40, L-89, L-152, L-06, L-14, L-20, L-43, L-59, L-115, L-121, L-132)~~ C-74 to C-78, C-80, C-81 and C-83 to C-85 above (L-38, L-40, L-89, L-152, L-06, L-20, L-43, L-115, L-121, L-132); L-33 and L-74 are in C-56; L-110 is in C-51.

**Held, with the holding test** (`selftest/<file>.test.ts:line`): L-01 h1-tautan:51 H1-L01; L-02 arb-masuk:237 L115-S01; L-04 h1-posisi:80 H1-L04; L-16 ara:132 ARA-A01; L-21 arc-kata:94 ARC-K01; L-23 arc-kata:94 ARC-K01; L-31 d2r:462 D2R-L01; L-37 z-ux:194 Z-K04-01; L-41 h1-keluar:32 H1-K03; L-42 capture 49201880 s4led-ledger 05; L-44 ara:117 ARA-A01; L-45 ard-menunggu-app:205 ARD-A04; L-46 arc-c3:188 ARC-C302; L-48 arc-kata:190 ARC-K02; L-50 h1-hasil:31 H1-L50; L-51 h1-posisi:106 H1-L51; L-54 arc-c2:82 ARC-C201; L-55 arc-c2:246 ARC-C204; L-56 arc-c3:174 ARC-C302; L-57 arc-c2:151 ARC-C202; L-58 ard-menunggu-app:213 ARD-A04; L-61 arc-kata:190 ARC-K02; L-63 arc-c4:194 ARC-C404; L-64 arc-c3:181 ARC-C302; L-66 ara:453 ARA-A01; L-67 ci1:149 CI1-S02; L-68 ara:48 ARA-K01; L-69 ard-menunggu-app:217 ARD-A04; L-70 ara:54 ARA-K01; L-71 e7-app:53 E7-A01; L-76 arb-masuk:105 L76-S01; L-77 m1-form:68 M1-F01; L-78 ci2:791 CI2-Z01; L-82 ara:43 ARA-K01; L-83 ard-menunggu-app:280 ARD-A07 (source); L-84 s1-terima:31 S1-A01; L-86 ara:87 ARA-A01; L-87 h1-posisi:57 H1-L87; L-90 s2a-struktur:32 S2A-S01; L-99 arb-l99:25 L99-S01; L-103 ara:149 ARA-A01; L-105 ci1b:205 CI1B-A01; L-106 ara:316 ARA-A01; L-108 ara:87 ARA-A01; L-109 ara:87 ARA-A01; L-112 arb:57 ARB-L112-S01; L-113 arb-masuk:293 L113-A01; L-114 arb:57 ARB-L112-S01 (source); L-116 arb-masuk:242 L116-S01; L-117 arb-masuk:176 L117-S01 (source); L-118 arc-c4:258 ARC-C407; L-119 arc-c4:227 ARC-C406; L-120 f1-bentuk:189 F1-B02; L-125 s1-hak:37 S1-R01; L-126 arb-l126:147 L126-D01; L-127 arb-l127:183 L127-D02; L-131 arb-l142-layar:142 L142-S04 (source); L-134 arb-l134-layar:36 L134-S01; L-142 arb-l142:129 L142-S01 (source); L-147 arb-masuk:69 L147-S01; L-151 arb-l151:158 L151-D03; L-154 arb-l155-layar:91 L155-S04 (source); L-155 arb-l155:157 L155-D02; L-160 arb-masuk:271 L160-S01 (source).

One further thing seen on the way, not checked: the learner home’s «ready for the Mastery Check» list may not leave out a chapter already handed in or ended.

## Audit 79 findings with nothing showing they were closed

28 findings had no test, walk record or pull-request text naming them. Each was checked against main `35fac7b16` **by a read-only helper**; «checked by me» marks the ones Pete re-read. All are code readings. The batch holding most of them (AR-E) is recorded as complete («17/17», 14 Dec) with 25 findings listed to it; the rows below were not closed by those units.

**Cause (the Chief Architect’s own error, named as such, 22 Dec).** The execution plan of 7 Dec (`AUDIT-79-AR79-PLAN.md` section 2a, lines 222 to 229) gave E2, E5, E6 and E7 their findings by number, but E4a to E4c only «of the 9 buttons and the related L-items». The units were finished and counted (17 of 17) and nobody checked the 25 findings against them. A number alone did not hold either: L-143 was given to E2 by number and is still open. **Proposed safeguard:** a unit or batch cannot be recorded complete while a finding listed to it has no closing evidence by id, checked by a script over the ledger, not by a sentence. **Authority for all of them:** the owner’s approval of 7 Dec 19:10Z (plan of record) and ruling 99.

| Id | Finding | What a person misses today | Checked by me | Note | First seen (journey record, branch `lane-daisy-fgh-prep`) | Approved to leave 4.1 | Reviewer’s grade (Sharon) | Owner, 22 Dec (as relayed) | Status |
|---|---|---|---|---|---|---|---|---|---|
| C-23 | L-13 | A teacher is told a schedule cannot be changed, not why. |  | | sweep item S-06 (ledger; `SAPU-VERIFIED.md`); no journey capture found | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-24 | L-36, L-156 | The last platform administrator sees no «Lepaskan» and no reason why. | yes | | L-36: J12 step 6 (ledger); L-156: `AUDIT-79-TEMUAN-J12.md` line 89 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-25 | L-60 | A teacher reading one learner’s record cannot ask for a retake there. |  | | `AUDIT-79-TEMUAN-J3.md` line 32 | ~~nothing found~~ EXCEPTION ACCEPTED (owner, 22 Dec) | CONVENIENCE | exception accepted (first finding under line 25; owner, 22 Dec: «Correct the four findings under line 25 and accept the first as an exception.») | ~~UNVERIFIED~~ EXCEPTION ACCEPTED |
| C-26 | L-79 | A teacher is offered «Sediakan» for material with no pass mark and is refused on pressing it. By reading: the database’s readiness rule (`assign_readiness`) does not include the pass mark, which is refused only at the press; and the class page’s «Siap» mark does not ask the rule at all. To Second Eye with both halves (Chief Architect, 22 Dec). | yes | | `AUDIT-79-TEMUAN-J5.md` line 25 | nothing found | SHOULD | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-27 | L-81 | Uji Cepat from «Langkah» ends on an explanation with no link onward. |  | partly fixed | `AUDIT-79-TEMUAN-J5.md` line 32 | ~~nothing found~~ owner, 22 Dec: correct in 4.1 | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-28 | L-94 | ~~The year-end promotion review does not mention an open transfer, and promoting strands it. By the reviewer’s reading, moving a class up keeps the enrolment; a transfer fails only where the enrolment ends, and is then refused by name. The J9 walk record (line 15) says the request can never be carried out after the promotion: to be walked again.~~ The year-end promotion review does not name a learner with an open transfer, and promoting makes that request impossible to carry out. The row in the list carries the tag «sedang pindah» and the bulk action leaves such learners out (by code); the final review says nothing. Read at `35fac7b16` by the Chief Architect: a move up or a repeat ends the old enrolment, and a transfer whose source enrolment is closed is refused. **Seen in part** (`tambahan/README.md`, `claude/audit-79-world` at `6870a8540`): the decision step names the learner with the open transfer and leaves them undecided; with «Naik ke 8A» chosen for them the last review neither names them nor mentions the transfer («4 naik ke 8A»). Nothing was confirmed: **what then happens to the transfer rests on the code reading and the reviewer’s grade, not on a walk.** |  | | `AUDIT-79-TEMUAN-J9.md` line 15 | nothing found | ~~SHOULD~~ MATERIAL | correct in 4.1: «ensure promotion cannot silently invalidate an outstanding school transfer.» | ~~UNVERIFIED~~ FAIL |
| C-29 | L-96 | «Waiting for the other party» does not name the school. |  | | `AUDIT-79-TEMUAN-J9.md` line 22 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-30 | L-101 | «Mulai sekarang» starts maintenance early with no confirmation. **SEEN, FAIL** (Z-UX, main `b6a7f2a9`): Enter in the reason field of the form opened by «Batalkan» starts maintenance at once, as school and platform admin, in both languages, for a school window and a platform-wide one; a learner sitting keeps answering and saving. Evidence: `claude/audit-79-world` at `a93a9b08c`, `audit/79/tangkapan/b6a7f2a9/c30-enter/`. **Owner decision, 22 Dec, word for word: «Correct all three».** The question was whether the three further acts that Enter sends without their question are corrected together with this one: withdrawing a published release, ending a school’s package permission, withdrawing an announcement. So four acts, one shared correction, **CORRECT NOW with S4, no migration** (acceptance rows A-05 to A-08). | yes | | `AUDIT-79-TEMUAN-J12.md` line 31 | nothing found | MATERIAL | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-31 | L-102 | When the required-question condition cannot be read, the result page gives no decision and no reason. |  | partly fixed | `AUDIT-79-TEMUAN-J3.md` line 49 | nothing found | SHOULD | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-32 | L-122 | A result link with a part missing says permission is refused. |  | | `AUDIT-79-TEMUAN-J5.md` line 68 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-33 | L-123 | During an emergency stop a teacher reads the learner’s instructions (near C-16). | yes | | `AUDIT-79-TEMUAN-J5.md` line 69 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-34 | L-128 | Intake errors give row numbers that are off by one, no names, and no way to start again. **Seen** (Z-UX, `c34-baris/README.md`, `7b3754f47`): file rows 4 and 7 read «Baris 2 dan 5»; the number skips the heading and blank lines; no name is shown. |  | | `AUDIT-79-TEMUAN-J8.md` line 67 | nothing found | MATERIAL | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-35 | L-129 | A learner is offered a staff role, then told it is not your authority. |  | | `AUDIT-79-TEMUAN-J8.md` line 68 | ~~nothing found~~ owner, 22 Dec: correct in 4.1 | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-36 | L-133 | The last administrator’s refusal begins «This request was not filed». |  | | `AUDIT-79-TEMUAN-J8.md` line 72 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-37 | L-141 | «Minta membaca lagi» ticks every lesson in advance. | yes | | `AUDIT-79-TEMUAN-J5.md` line 106 | nothing found | SHOULD | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-38 | L-143 | A draft nobody accepted can still be marked as checked; it is held only at submission. | yes | ~~narrowed by the reviewer’s ruling of 9 Dec; no owner decision found~~ ~~EXCEPTION PROPOSED: the reviewer narrowed an approved binding and did not take it to the owner, and says so; the owner’s to decide~~ approved to be built (own unit) | `AUDIT-79-TEMUAN-J6.md` line 94 | nothing found | SHOULD | ~~own unit,~~ approved; in S4, unit B (Chief Architect, 23 Dec) | ~~UNVERIFIED~~ FAIL |
| C-39 | L-144 | A keyboard or screen-reader user cannot reach the held «Ajukan» button. | yes | | `AUDIT-79-TEMUAN-J6.md` line 123 | nothing found | SHOULD | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-40 | L-145 | One English page says both «handed in» and «submitted». | yes | my ledger reconciliation had this as closed; it was wrong | `AUDIT-79-TEMUAN-J5.md` line 131 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-41 | L-148 | A staff unit is offered as a class place, then refused with the learner’s sentence. |  | | `AUDIT-79-TEMUAN-J8.md` line 127 (local reproduction) | ~~nothing found~~ owner, 22 Dec: correct in 4.1 | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-42 | L-157 | The button says «Lepaskan», the result says «Peran dicabut». | yes | | `AUDIT-79-TEMUAN-J12.md` line 90 | nothing found | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| C-43 | L-158 | A learner whose school level cannot be worked out gets the adult tour, and one primary-school line of the tour never shows. |  | partly fixed | `AUDIT-79-TEMUAN-J1.md` line 32 | ~~nothing found~~ owner, 22 Dec: correct in 4.1 | CONVENIENCE | correct in 4.1 | ~~UNVERIFIED~~ FAIL |

**Found closed by the reading:** L-75 (withdrawn, the neutral line), L-104, L-107, L-124 (test E2A). **Questions, not defects:** L-09, L-10 (an H1 build record not on main; the answer is not written out).

**Reviewer’s grades for C-23 to C-43 (Sharon), word for word** (same record, code readings, nothing walked):

**Material (safety of a sitting, or the learner's record)**
| Row | Why |
|---|---|
| C-30 (L-101) | «Mulai sekarang» asks no confirmation, and by code reading it is the form's first button, so the Enter key in the reason field would start it. Needs a walk of the keyboard path *(Since seen by Z-UX: SEEN, FAIL; no longer «by reading».)* |
| C-34 (L-128) | row numbers off by one and no names: a correction can be made to the wrong person |

**Should be fixed (approved as significant, or an acceptance condition), not an integrity fault**
C-26 (the database refuses), ~~C-28 (by reading, moving a class up keeps the enrolment; a transfer fails only where the enrolment ends, and is then refused by name),~~ (C-28 moved to Material, below), C-31 (no false statement, only no reason), C-37 (educational: it asks for every lesson to be read again), C-38 (below), C-39 (accessibility is an acceptance condition). *(C-28: the Chief Architect finds the walk record right and this sentence’s reason wrong; the reviewer is asked to correct it and confirm the grade. It is not a verdict until then.)*

**The reviewer’s correction, word for word** (same record, `d7998157e`): C-28 (L-94), Material: «the class promotion ends the old enrolment and opens a new one, so an open transfer of a learner moved up (or kept back) can no longer be carried out; the last review before confirming neither names them nor says so. Nothing is lost and a new request recovers it; a tag on the row and «Naikkan semua» leaving them out lower the chance». «**Correction, 22 December.** My C-28 reading was wrong: I read `period_rollover`, which the screen no longer uses. The screen calls `kenaikan_tetapkan`, which ends the enrolment for both «naik» and «tinggal». The Chief Architect read it and the J9 walk showed it. C-28’s grade rises from «should» to **material**.»

**Convenience**
C-23, C-24, C-25, C-27, C-29, C-32, C-33, C-35, C-36, C-40, C-41, C-42, C-43. In C-24 and C-35 the protection itself holds.

**C-38 (L-143), and the reviewer’s own part:** The approved binding said a review mark with an undecided AI draft is refused. I accepted, in the E2a rulings (record E2A-FIXTURES-AND-RULINGS-0d6dc4e4), that only submission is held. **I narrowed an approved binding and did not take it to the owner.** By reading, nothing unaccepted can be submitted, approved or published. It needs the owner: accept as an exception, or a small database change. For the ~~owner~~ our line 17, put as a question:: «A package can be marked as checked while an AI draft is still undecided; it cannot be submitted, approved or published that way.»

## Owner decisions from 1 December, outside the design and the four units

Traced by a read-only helper against main `35fac7b16`; code readings, no test run. Decisions found built with a test are not repeated here. One further privacy item is held in the restricted record.

| Id | Decision or item | What a person misses today | Class | Status |
|---|---|---|---|---|
| C-44 | A failure message promises a reference code (carried item 19) | On the two question pages the message says to send the code below, and no code is shown. | narrowed, no owner decision found — owner, 22 Dec: correct in 4.1 | ~~UNVERIFIED~~ FAIL |
| D-01 | Silent loss of tests covered across all runners | Nothing on screen; two floors need a workflow change the owner has not made. | narrowed, ~~open with the owner~~ approved (owner, 22 Dec): «Approve the bounded workflow change. Demonstrate that it detects a missing required test before accepting it.» The demonstration, reviewed by Sharon, is not yet made. By reading, one count is local only, the `selftest:db` rows (UN-21); which second floor the description means: NOT ESTABLISHED | ~~UNVERIFIED~~ FAIL |
| D-02 | Question counts exclude sittings still open | Nothing known; built, no test shows the exclusion. | evidence missing | UNVERIFIED |
| D-03 | Walk evidence gates (stale head, served commit, migrations) | Nothing on screen; built on the audit branch only, not on main. | evidence missing | UNVERIFIED |
| D-04 | One definition in two versions is still averaged (~~put to the owner 7 Dec~~ recorded on 7 Dec as an open question ~~for the owner~~; `ARD3-SWEEP.md` line 40: «counting recorded versions, not only definition ids, as mixed (gap a).»; no record found that it was asked) | A class figure may pool two versions of one test. | ~~awaiting an owner decision; none found with the owner — ~~owner~~ our own question, not an answer,: «requires established comparability. Seek Dr Gladys’s educational guidance.»~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer | ~~UNVERIFIED~~ FAIL |
| D-05 | The owner question recorded in the learner-answer review (P1) | Held by the reviewer (section D). | awaiting an owner decision; no answer found in the plan of record or the owner rulings (read 22 Dec); the Chief Architect puts it to the owner | UNVERIFIED |
| D-06 | A finding accepted provisionally, to be reassessed at closure (E6, F-3) | — | due at closure | UNVERIFIED |
| D-07 | Operating policies and a safeguarding contact (16 Dec, 1 Dec) | Nothing before a real school; they bind at activation. | production prerequisite, not in the 4.1 build | UNVERIFIED |

## Owner rulings 1 to 117 (`docs/completion-4.1/OWNER-RULINGS-4.1.md`)

124 rulings, sorted by a read-only helper: 49 require something of the product or its verification, 60 are process or one-off, 13 are placed after 4.1, 2 superseded. Code readings, no test run; most tests were judged by their description. Below are the 49 that are **not** built with a test; the helper found the rest built with a named test. Owner rulings recorded from 1 December are in the section above.

| Id | Ruling | What a person misses today | Class | Status |
|---|---|---|---|---|
| C-45 | 16a: a sixth whole journey (suspend, sign-in, reinstate, close, delete, never re-attach) | Nothing on screen; the legs are tested one by one, the journey was never walked whole. Verification, not a feature (Chief Architect): the sixth journey is walked in one piece on the final version (Z-UX) and carried by a test where the legs have one. UNVERIFIED. | omitted — owner, 22 Dec: not named in the answer | UNVERIFIED |
| C-46 | 40: a school chooses its AI from the qualified options, with price, before activation | A school cannot choose; no provider has been qualified yet. | not built, needs the owner — owner, 22 Dec: deferred | ~~UNVERIFIED~~ FAIL |
| C-47 | 38, 39: AI as a paid add-on activated per school | Nobody can activate it on a screen; only directly in the database. | narrowed (arguable), needs the owner — owner, 22 Dec: deferred | ~~UNVERIFIED~~ FAIL |
| C-48 | 41: own-AI import with sample prompts, the outside AI recorded, a warning about learner data | An author is shown no prompts and no warning inside PINTAR, and the outside AI is not recorded. | narrowed, needs the owner — owner, 22 Dec: deferred; the warning about learner data is built now | ~~UNVERIFIED~~ FAIL |
| C-49 | 74b: with enough evidence name what to learn; with thin evidence advise revisiting | Every section gets the same advice wording. The specification accepts this because no threshold is approved. | narrowed — owner, 22 Dec: exception accepted: «Do not invent educational thresholds» | ~~UNVERIFIED~~ EXCEPTION ACCEPTED |
| D-08 | 26: the phone drawer overflow | — | built, no test | UNVERIFIED |
| D-09 | 27 (one clause), 78 (S-01): the confirmation names affected explanations; editing one field keeps the others | — | built, no test | UNVERIFIED |
| D-10 | 99: rectify all confirmed audit findings in scope | See «Audit 79 findings» above: several are not closed. | not met by the reading | ~~UNVERIFIED~~ FAIL |

## The owner’s answers of 22 December (second answer, about 10:14Z, as relayed by the Chief Architect)

- **EXCEPTION ACCEPTED:** C-25; the two school-wide forms `laporan.metrik.belum_ada_bukti.sekolah` and `ketiadaan.jumlah.murid.sekolah`.
- **Correct in 4.1:** C-27, C-35, C-41, C-43; the four participant forms (C-68). The ruling of 21 Dec stands for what is purely terminology.
- **Rulings, word for word:** «ensure that any displayed ratio uses a consistent population and relevant reporting period.» · «display the score with sufficient precision to explain the correct verdict.» · «distinguish assessment-version comparability, learner counting and metric definitions. A figure labelled as a share of students must measure students, not answers.» · «Bring the six previously uncommunicated educational questions together for review. We will consult Dr Gladys where educational judgement is required.»
- **D-04 and D-11 to D-16:** with the owner. The six were marked for the owner’s eye on 7 Dec and never brought; the Chief Architect names that as the Chief Architect’s own.

| Id | What the figure does today (read, `ARD3-SWEEP.md`, closing list) | Status |
|---|---|---|
| D-11 | Misconceptions are counted across every mode and release, so a wrong answer given before teaching can count a learner as «recurring». | ~~with the owner~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer · ~~UNVERIFIED~~ FAIL |
| D-12 | Item correctness counts answers, not students, under a label that says share of students; a retake counts again. | ~~with the owner~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer · ~~UNVERIFIED~~ FAIL |
| D-13 | Position effect gives a range over every paper the item sat in, under a label that says one paper. | ~~with the owner~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer · ~~UNVERIFIED~~ FAIL |
| D-14 | Cohort comparison and «Pemahaman» weight a learner by their number of chapters. | ~~with the owner~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer · ~~UNVERIFIED~~ FAIL |
| D-15 | After a key correction the class report shows the old and new release as two rows with one title, and the cohort mean counts a learner who sat both twice. | ~~with the owner~~ CORRECT IN 4.1 (owner, 22 Dec); form with the reviewer · ~~UNVERIFIED~~ FAIL |
| D-16 | Calculators outside the two guarded batches do not exclude ad-hoc definitions; only the mode filter does. | ~~with the owner — not named by the three decisions or the scope line; asked~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED~~ NOT APPLICABLE as a requirement: no approved rule asks it (ADR-0011 asks nothing of the calculators; the plan of record flags it for the owner, not as a defect); graded Low by the reviewer; listed for after 4.1 · (owner, 22 Dec: «Continue as planned, keep S4 closed to non-material items»); graded Low |

## The owner’s decisions on the 33 lines (22 Dec, about 10:12Z, as relayed by the Chief Architect)

Entered by id in the corrections table above. **Approval to correct is not a pass:** every row stays UNVERIFIED or FAIL until it is seen on the final version. Where the second answer (about 10:14Z) speaks of the same id, the later governs.

**One known limit is not accepted and is to be corrected before closure; details with the reviewer.**

- **Averages over chapters:** only where accurately defined and without unsupported mastery conclusions.
- **Pass marks:** never rounded up; the approved rule on the actual score, shown precisely enough to explain the verdict.
- **After a revocation:** no new attempt for now, pending educational policy; revocation of a certificate is not the invalidation of the achievement.
- **C-46, C-47, C-48 deferred:** «Record each deferred capability explicitly and do not represent unimplemented functionality as available.»
- **Sweep findings:** corrected without asking only where they are genuine breaches of Design Grammar Version 1.
- **The owner’s closing words of 22 Dec:** «Complete the 74-page check and the outstanding requirements reconciliation. No unapproved additions, and no relaxation of the closure verification directive. Consolidate corrections wherever practical. Submit evidence rather than assurances.»

~~Two~~ Three of these rulings had no row of their own, so nothing counted them (added 22 Dec, on reading the answers against the rows):

| Id | Ruling, as relayed | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| OW-01 | Pass marks are never rounded up; the approved rule applies to the actual score, shown precisely enough to explain the verdict | the owner’s decisions on the 33 lines, 22 Dec | NOT ESTABLISHED until built: approved, to be built in S4; the item is C-63 | ~~UNVERIFIED~~ FAIL | — |
| OW-02 | After a revocation there is no new attempt for now, pending educational policy; revoking a certificate is not invalidating the achievement | the owner’s decisions on the 33 lines, 22 Dec | PRESENT by reading: `lulus_berlaku` (`supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql:39-51`) looks at the result in force, not at the certificate, so withdrawing a certificate leaves the pass standing and opens no attempt. Whether withdrawing can also set the result aside was not traced by the Chief Architect; by my reading `revoke_certificate` (`20261111100000_an_operational_change_says_what_it_was.sql:354`) writes the certificate’s status and an audit row and nothing on the result. The corrections that also withdraw a certificate: not traced. No test names this case | UNVERIFIED | Bob |
| OW-03 | «One known limit is not accepted and is to be corrected before closure» | the owner, 22 Dec | proof incomplete; under review | ~~UNVERIFIED~~ FAIL | Sharon |
| OW-04 | Ruling 46 stays for a corrected chapter version; the page must say so | owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed; in S4 | NOT ESTABLISHED: the page’s line was not read for this row; the counting across versions is RU-08 | UNVERIFIED | — |
| OW-05 | An extended closing date does not reach a learner already inside a Pemetaan Awal that had one; the form must say so; the behaviour is after 4.1 | owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed; in S4 | proof incomplete; under review | UNVERIFIED | — |
| OW-06 | «preserve the approved thresholds and maintenance rules»: 50% and 80%, safety first; a school administrator may start planned maintenance at once | owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed; in S4 | NOT ESTABLISHED: the thresholds were not read for this row; the start at once is SR-31 | UNVERIFIED | — |
| OW-07 | New requirement: «For a previously passing learner whose result becomes failing after recalculation, establish an authorised resolution path under the existing additional-attempt policy. Do not introduce unrestricted retakes.» | owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed; in S4 | proof incomplete; under review | UNVERIFIED | Sharon is establishing it |

## C-53 against the existing refusal rules (owner’s line 24; code read, nothing walked)

| Rule | Where it is | Failed check (W-05) | Refused because things changed (W-06) |
|---|---|---|---|
| A refusal at press time is shown by name, with the cause that applies (C-12, DAISY-18) | AR-79 plan AR-E | met: the press decides and names the cause | met: the cause is named |
| A button follows the real rule; the state and the press-time refusal agree | Design Rules v1 working draft; AR-E journey assertion | **can disagree:** with a failed read the button is drawn open and may then be refused | met after the press |
| A disabled button has its reason beside it, or stays enabled and explains on press | the shared component’s rule (`AlasanNonaktif`) | met: it stays enabled and explains | met |
| Say what happened, then what changed, then one next step | Design Rules v1 working draft, «Recovery» | — | met on the move button (the one line read); other buttons not checked |
| A refusal never clears what was typed | AR-79 plan AR-F | not checked here | not checked here |

**Finding:** by reading, C-53 lacks the two agreed words of 7 Dec (`kemampuan.gagal`, `kemampuan.berubah`); no approved rule found requires them. The one gap against a rule is the failed read, where the button and the press can disagree. Checked on the move button only. Related: C-54, a greyed move target with no reason, would break the disabled-button rule if a user can reach it.

## The owner’s three educational decisions (22 Dec 2026): the authority for D-04 and D-11 to D-15

Decided by the owner on 22 December 2026, endorsed by Dr Gladys. The owner’s words of 22 Dec on that: «Record all three educational decisions as endorsed by Dr Gladys.» and «Preserve their exact meaning in the knowledge base and future roadmap.»

1. «Assessment versions may be combined only when their results are established as comparable, including recalculation against the same corrected answer key where applicable. Each learner contributes only the authoritative result permitted by the existing assessment rules. Preserve historical evidence. Where comparability cannot be established, display results separately or withhold the combined average.»
2. «Misunderstandings identified before teaching and difficulties observed after teaching must remain distinguishable. Do not combine them into a single recurring-misunderstanding figure that obscures learning progress. Incorrect answers indicate possible misunderstandings, not automatic proof of them.»
3. «For a learner-based class average, every learner carries equal weight. A completed-chapter-based average is a different metric and must be labelled accordingly. Neither may be represented as overall mastery without sufficient and comparable evidence.»

The owner’s instruction of 22 Dec on scope, recorded apart from the three: «Correct misleading metric definitions, duplicate learner counting and inaccurate labels within 4.1. Do not introduce the richer comparative analytics intended for 4.5. Sharon should establish the smallest sound corrections and escalate any required database changes before implementation.»

## The owner’s answers to 14 questions (22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed by the Chief Architect)

Development and testing only: «Staging and production remain separately governed.» «Questions 13 and 14 are mandatory closure corrections.»

The answer, to all 14: «Approve all 14 recommendations subject to the following conditions.» The questions’ final form went out at 22:22Z and the answer was given at 22:23Z (the Chief Architect, from the owner’s message).

Where each answer is held:

- Approved as corrections in S4: C-94 (with DB-9-C), C-99, C-104 to C-110, AD1-26, TP-32.
- Rules confirmed: OW-04, OW-05, OW-06. No retake after a pass: PoR-02; the new requirement: OW-07.
- Not accepted: CP-04, which stays FAIL with its condition.
- Exceptions that stay accepted, facts corrected: DC-10 and DC-33; DC10-1 and DC33-1 must still pass.
- After 4.1: C-95 (TP-31, SR-11) and AD1-14, exceptions accepted on question 10, not green; and the behaviour in OW-05. Each is in the after-4.1 list.
- Two lists to settle later: under «Before the first real school».

## Descriptions that say more than the figure does (read against the three decisions; code read, not walked)

| Where | It says | The figure does | Row |
|---|---|---|---|
| `metrik.item_benar.arti` — **The reviewer: no page shows this figure with a number;** a unit’s own report asks by unit, not by question. | the share of students who answered correctly | counts answers; a retake counts again (each changed choice counts again) | D-12 |
| `metrik.posisi.arti` — **The reviewer: no page shows this figure with a number;** a unit’s own report asks by unit, not by question. | where the item sits in the paper | ranges over every paper it sat in | D-13 |
| `metrik.pemahaman.arti`, `metrik.perbandingan_kohort.arti` | the class’s, or each cohort’s, average mastery | weights a learner by their number of chapters; after a key correction a learner can count twice in the cohort figure | D-14, D-15 |
| `metrik.miskonsepsi.arti` | patterns of mistaken answers shared by many students | mixes answers given before teaching, after it and in quick checks | D-11 |
| `docs/knowledge-base/D-functional.md` line 52 | school figures never pool across tests; a mixed-test cell never combines | holds by test definition, not by recorded version | D-04 |

## The nine database changes approved for building and testing (owner, 22 Dec)

«Owner, 22 Dec 2026: nine database changes and the Chief Architect's four recommendations approved for building and testing only. Staging and production each need separate explicit approval. Conditions: "exhausting the one «Tidak dihitung» allowance must not recreate an indefinitely unresolved assessment. Sharon must establish an authorised resolution path without permitting abuse or introducing unrestricted additional attempts." "The approved 14-day reassessment policy remains post-4.1." "Preserve historical evidence. Verify migration compatibility and recovery procedures, including preservation of records created after the migration." "All changes remain subject to the comprehensive closure directive and independent verification." Two further conditions, on two of the nine, are held in the private record until the corrections are verified and the reviewer has cleared them; they bind the build and its verification now.»

| Id | Item | Evidence needed | Verdict | Status |
|---|---|---|---|---|
| DB-1-B | held item, assessment continuity | behaviour | Sharon | ~~UNVERIFIED~~ FAIL |
| DB-1-M | held item, assessment continuity | the migration on existing records | Sharon | UNVERIFIED |
| DB-1-U | held item, assessment continuity | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-1-C | held item, assessment continuity | both held conditions demonstrated | Sharon | ~~UNVERIFIED~~ FAIL |
| DB-2-B | C-57 with PL-01 | behaviour | Sharon | UNVERIFIED |
| DB-2-M | C-57 with PL-01 | the migration on existing records | Sharon | UNVERIFIED |
| DB-2-U | C-57 with PL-01 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-3-B | C-38 | behaviour | Sharon | UNVERIFIED |
| DB-3-M | C-38 | the migration on existing records | Sharon | UNVERIFIED |
| DB-3-U | C-38 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-4-B | C-28 | behaviour | Sharon | UNVERIFIED |
| DB-4-M | C-28 | the migration on existing records | Sharon | UNVERIFIED |
| DB-4-U | C-28 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-5-B | C-16 | behaviour | Sharon | UNVERIFIED |
| DB-5-M | C-16 | the migration on existing records | Sharon | UNVERIFIED |
| DB-5-U | C-16 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-6-B | C-23 | behaviour | Sharon | UNVERIFIED |
| DB-6-M | C-23 | the migration on existing records | Sharon | UNVERIFIED |
| DB-6-U | C-23 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-7-B | D-04, D-11 to D-15 | behaviour | Sharon | UNVERIFIED |
| DB-7-M | D-04, D-11 to D-15 | the migration on existing records | Sharon | UNVERIFIED |
| DB-7-U | D-04, D-11 to D-15 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-8-B | C-26 | behaviour | Sharon | UNVERIFIED |
| DB-8-M | C-26 | the migration on existing records | Sharon | UNVERIFIED |
| DB-8-U | C-26 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-9-B | T-01 | behaviour: publishing (held with the reviewer) | Sharon | UNVERIFIED |
| DB-9-M | T-01 | the migration on existing records | Sharon | UNVERIFIED |
| DB-9-U | T-01 | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-9-C | T-01, extended by C-94 | the four parts of C-94 demonstrated | Sharon | UNVERIFIED |

## The tenth database change (owner, 22 Dec)

«Approve the tenth database change for development and testing only, subject to Sharon’s privacy conditions.» ~~The conditions are to come.~~ **Conditions given** (22 Dec, reviewer, C1 to C8, `f7e6a48ee`), narrower than the approval: on the receiving school’s own request the sending school’s name is not shown before that school has agreed; the row says so in words. The acceptance test is C8. «Staging and production remain separately governed.»

| Id | Item | Evidence needed | Verdict | Status |
|---|---|---|---|---|
| DB-10-B | C-74, the remainder | behaviour | Sharon | UNVERIFIED |
| DB-10-M | C-74, the remainder | the migration on existing records | Sharon | UNVERIFIED |
| DB-10-U | C-74, the remainder | the undo with records made after the migration present | Sharon | UNVERIFIED |
| DB-10-C | C-74, the remainder | the privacy conditions C1 to C8 demonstrated; the acceptance test is C8 | Sharon | UNVERIFIED |

## Acceptance rows owed on the final version

| Ref | To be walked | Status |
|---|---|---|
| A-01 | C-30: handing in during a maintenance window | UNVERIFIED |
| A-02 | C-30: a learner starting during a school window | UNVERIFIED |
| A-03 | S2b-01: the before-and-after comparison, against S2b’s base | UNVERIFIED |
| A-04 | C-28: the promotion confirmed with a learner whose transfer is open, and the transfer then tried | UNVERIFIED |
| A-05 | C-30, starting maintenance: Enter in the reason field changes nothing, and the confirmed act still works (Z-UX, Chromium and Firefox) | UNVERIFIED |
| A-06 | C-30, withdrawing a published release: Enter in the reason field changes nothing, and the confirmed act still works (Z-UX, Chromium and Firefox) | UNVERIFIED |
| A-07 | C-30, ending a school’s package permission: Enter in the reason field changes nothing, and the confirmed act still works (Z-UX, Chromium and Firefox) | UNVERIFIED |
| A-08 | C-30, withdrawing an announcement: Enter in the reason field changes nothing, and the confirmed act still works (Z-UX, Chromium and Firefox) | UNVERIFIED |

**The other buttons drawn from a «may do / why not» read** (code read at `35fac7b16`, none pressed):

| Button | The read | If the read fails | Cause named at the press |
|---|---|---|---|
| «Pindahkan», Studio package | `release_move_readiness` | drawn open | yes, by code |
| «Pindahkan», receiving school’s library page | `release_move_options` | **the class’s move block is not drawn, and nothing is said** | no press is possible |
| «Sediakan», Siapkan | `assign_readiness` (no pass mark in it) | drawn open | yes, the pass mark included |
| «Laksanakan», transfer | `transfer_actions` | drawn open | yes for its own codes |
| «Mulai» Uji Cepat | the school’s pass-mark check | drawn open | yes |
| A second place | held: with the reviewer | held | held |
| «Terima», transfer | none | — | yes |

**Who agreed the two words of 7 Dec:** Daisy, as words owner (`ARE3-KATA.md`; the plan of record has Daisy supply a unit’s keys before its build). The owner approved the execution plan that day; **no record found that the owner saw or agreed the words.** By reading, then, nothing the owner agreed is omitted.

**As it goes to the owner** (Chief Architect, 22 Dec): the buttons that explain on the press comply, and the two agreed words of 7 Dec are no omission of the owner’s; the two places that say nothing after a failed read do not comply (C-88).

## Deferred AI capabilities (C-46 to C-48), one by one (owner, 22 Dec)

| # | Capability (ruling) | State | Does a screen or document present it as available? (code read, main `35fac7b16`) |
|---|---|---|---|
| 1 | A school chooses its AI from qualified options, with price, before activation (40) | deferred | no screen found |
| 2 | A paid add-on activated per school, with allowance and validity (38, 39) | deferred: database only | no activation or purchase screen. Four refusal lines speak of a school’s allowance or activation; `galat.ai_hak_berakhir` says the school’s administrator can ask an Admin PINTAR, who has no screen for it |
| 3 | Sample prompts inside PINTAR (41) | deferred | not in the product; the teacher guide `docs/onboarding/PANDUAN-AI-SENDIRI.md` holds them and no page links to it |
| 4 | The outside AI used is recorded (41) | deferred | no screen found |
| 5 | A warning about learner data for outside AI (41) | **to be built now** | only in the guide; the product’s own AI form and reviewer notes carry their own warnings |

The AI draft button shows only where a provider option is marked qualified and the school is entitled; none is qualified. Not checked: the public website draft and handbook material outside main. `galat.ai_hak_berakhir` says the administrator can ask, which is true, and the button that leads there is hidden today: no change (Chief Architect). Whoever builds activation reads this line.


## The acceptance criteria of the batches AR-A to AR-H, checked one by one (22 Dec)

A read-only helper read every requirement and journey assertion of `AUDIT-79-AR79-PLAN.md` against main `35fac7b16` and its tests; Pete re-read the rows marked «re-read». Code readings; nothing run or walked. For some rows called tested the helper read a sample of the assertions, not all: those are not counted as held until sampled.

**Not built as approved**

| Ref | Batch | What a person meets | Where it already is | Status |
|---|---|---|---|---|
| B-01 | AR-E, button 1 | «Sediakan» stays live with no pass mark and is refused on the press | C-26 | ~~UNVERIFIED~~ FAIL |
| B-02 | AR-E, button 9 | After a key correction the class page shows «Siap» (and the waiting card) for a release of a chapter the class already holds; Siapkan then refuses it | **new** (re-read: `menungguKelas` and the class page drop only the same release) | ~~UNVERIFIED~~ FAIL |
| B-03 | AR-E, B8 | A review mark goes through with an AI draft undecided | C-38 | ~~UNVERIFIED~~ FAIL |
| B-04 | AR-F | Several plain forms still use the browser’s bubble instead of PINTAR’s announced line (re-read: `konfigurasi/sertifikat`, `konfigurasi/staf`, `AkunPlatform`, `LangkahTerbit`; ~~about twenty by a script scan~~ 34 by a second scan, listed under C-87 above) | **new**: noted by the reviewer as «note only» in the S4 specification; no owner decision found. Some of the forms are in S4 | ~~UNVERIFIED~~ FAIL |
| B-05 | AR-F | A refused «Laporkan masalah» loses what was typed | S4 row A2 (approved, not built) | ~~UNVERIFIED~~ FAIL |
| B-06 | AR-G, O-1 | The confirmed line is drawn last | C-10 | ~~UNVERIFIED~~ FAIL |
| B-07 | AR-G, O-2 | No certificate number on the list rows | C-11 (exception accepted) (exception accepted: owner, 22 Dec: «Accept the remaining recommendations as stated.», C-11’s words) | ~~UNVERIFIED~~ ~~FAIL~~ EXCEPTION ACCEPTED |

**Approved, built or not, with no test that holds it (UNVERIFIED; the missing tests are verification work)**

| Ref | Requirement | Status |
|---|---|---|
| T-01 | Publishing re-runs the content check and refuses an open error: the approved high test covers approval and sealing only (re-read) (database item 9); in S4, unit B (Chief Architect, 23 Dec) | UNVERIFIED |
| T-02 | A draft added after the mark makes it stale | UNVERIFIED |
| T-03 | The PIN is never in the address, history or storage, or sent twice (only a walk script, not in CI) | UNVERIFIED |
| T-04 | A lapsed role keeps e-mail sign-in | UNVERIFIED |
| T-05 | English «session» for a sitting is kept out (a reading check, not automated) | UNVERIFIED |
| T-06 | No hard-coded visible text | UNVERIFIED |
| T-07 | Empty sections shrink with no figure or reason moving (also A-03) | UNVERIFIED |
| T-08 | The three chrome fixes K-1, K-2 and K-4 (not reproduced, so no code and no guard) | UNVERIFIED |
| T-09 | The field’s error line survives a scroll | UNVERIFIED |
| T-10 | ~~Every rule a screen enforces is also enforced by its database function (no sweep assertion)~~ Not testable as worded; replaced by a list, by reading (Chief Architect, 22 Dec): «Screen rules that guard an act», below | UNVERIFIED |

**Cannot be told by reading:** pages reading a sitting’s outcome through one function; a true cause on every refusal, app-wide; «sesi» and «pengerjaan» both naming a sitting in Indonesian; the learner’s bar at 320 px; the screen-reader and three-width passes (walk records are off main).

## The record keeper’s own claims that were wider than their evidence (22 Dec)

Looked for in what was written and read; no new run.

| Id | What was said | What the evidence shows | What is missing | Status |
|---|---|---|---|---|
| PT-01 | «Pete read each cited test’s assertions» (the 65 «held» findings) | a script printed at most four assertion messages per test, cut at 220 characters; 51 of the 56 tests it headed have more than four; a few were read further | the assertions themselves, test by test | UNVERIFIED |
| PT-02 | Design check: «I read the captures» | most were read; card and link sizes come from measurement data; no capture was read for DC-27 or DC-44, nor the `celah-tip`, E04, E07 and E18 captures | those captures read | UNVERIFIED |
| PT-03 | DC-10, to the ~~owner~~ our own wording:: the card’s letters are «a picture of the printed card», and it «cannot reach 12 px» | the letters are live text (the row says so); «cannot reach» is inferred from scaling, not tried | ~~a trial at phone width~~ the exception was given on this wording. Tried 22 Dec (the card’s own component, styles and fonts in the account page’s column, outside the running app; two synthetic holders): with every line at 12 px or more the card holds at 390; at 375 the instruction on the back starts to overprint the address, by 11 px at 320; at 330 and 320 the ID under the QR code is cut; at 320 a long name with two schools runs off the front | UNVERIFIED |
| PT-04 | DC-33: «about 44 files (57 lines)» | a pattern count; the lines were not read one by one | ~~the lines read~~ the exception was given on this count. All 57 lines read 22 Dec: 5 are a value «→» a value, not links; **52 link places in 42 files**: 48 «← …» back links and 4 forward («Apa berikutnya →» twice on the result page, «Buka →» on each row of Langkah berikutnya, the newer-revision link in Studio). A page shows one back link. Outside the 57: the sign-in screens’ two arrows are already hidden from screen readers; 11 word strings carry «→» in running text, not as links | UNVERIFIED |
| PT-05 | Design check: none of the links measured sits inside a paragraph | the code was read for some of the links | ~~the rest read~~ Read 22 Dec. **The sentence was too wide and is narrowed** (DESIGN-CHECK). The walk’s script marks a small link that has words beside it in its own element, and marked none of 2,296 link readings (both languages, four widths). In the code 56 of 293 written links are inside a paragraph element; among the small ones the walk measured, the names link on a class’s evidence page and the question actions in Studio are so, each beside other links or alone, with no words round them. No inline exemption is relied on. Not read by a second person | UNVERIFIED |
| PT-06 | C-92: D140-SAJI-01 reads the reporter’s pages, not the administrator’s | the manifest’s description of the test | ~~the test body~~ Read 22 Dec, at `7ced3343`: for the reported page it runs `kataHalaman` and reads the reporter’s two pages; it reads Konfigurasi’s page only for its buttons, and that page still prints the address (`src/app/konfigurasi/page.tsx`, `l.halaman`). C-92 stands. Not read by a second person | UNVERIFIED |
| PT-07 | Retrospective: the subjects of all 625 commits read | 24 of the lines were cut at 170 characters | ~~those 24 subjects in full~~ Read 22 Dec: the command run again gave 625 subjects, and every line over 145 characters (the 24 among them) was read in full. No row added. One wording correction on the website draft (`76f894018`, 30 Nov, not on `main`) was seen and is not counted as a mistake that reached anyone. Not read by a second person | UNVERIFIED |
| PT-08 | Retrospective row 71: the runner watch red for use in 34 runs, for waste in 5 | 3 of the 39 logs read; the split is inferred from dates and the 2 Dec directive | ~~the other 36 logs~~ All 39 logs read 22 Dec, and **the claim was wrong**: 29 runs were over the reference (2 Oct to 1 Dec), 23 named waste (6 Oct to 16 Dec), 14 of them both, and 1 failed on an error of the service it asks. Row 71 is corrected. Not read by a second person | UNVERIFIED |
| PT-09 | Retrospective row 18: lesson VERIFIED | a planted fault is recorded for `S3B-U12`; no record found that `S3A-U13` was seen to fail | ~~that record, or the lesson holds for `S3B-U12`’s page only~~ A record was found 22 Dec: the builder’s commit message `6568e2489` says `S3A-U13` was red on `ea255814` first. The reviewer has not seen it fail, so row 18 stays OUTSTANDING | UNVERIFIED |
| PT-10 | The re-reading of 22 Dec: «not claimed closed» 36, of 131 findings | no list stood behind the count; by id the group is 37 and the findings re-read are 132. Seven findings the reviewer’s point F led to had no line under their own number | which one the count missed | UNVERIFIED |
| PT-11 | SC-05: the overlapping-stops case NOT ESTABLISHED | `A2A-C711` credits two overlapping stops as their union | the test file searched, not only the manifest’s statements as I did | UNVERIFIED (corrected 22 Dec) |
| PT-12 | UN-21: `ci.yml` runs neither the planted faults nor `selftest:db` | it runs the planted faults gate by gate; only `selftest:db` is missing | the workflow searched for the script the plants run through, not the `npm` name | UNVERIFIED (corrected 22 Dec) |

## Requirements found by reading the approved sources line by line (from 22 Dec)

Read by Pete against main `7ced3343c`. «Present» is a reading of the cited lines, not an observation, so every row is UNVERIFIED. Where a row says it rests on the file’s own comment, the comment says what the file was written to do; whether the statements do it has not been read. Deferrals and governance lines that ask nothing of 4.1 are not entered.

### Owner decisions of 11 November (all 93 lines)

Not entered: §4 (deferred to 4.2), §5 (authority and boundaries), line 31, line 33, line 41.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| OD-01 | One complete walkthrough, no partial acceptance (O41-7 keeps the rest of O41-5) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:11` | ~~NOT ESTABLISHED: owed on the final version~~ superseded by ruling 71 (`OWNER-RULINGS-4.1.md:130`): the 4.1 walkthrough is no longer the acceptance point; the walkthrough follows 5.0 (~~owner~~ ruling 71 as recorded, 23 Nov (line 130 of the rulings file): «its observed walkthrough is no longer the acceptance point»). Belongs to section L of the directive | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/completion-4.1/OWNER-RULINGS-4.1.md:130`, «its observed walkthrough is no longer the acceptance point»; approved by the owner on 23 Nov · read: Pete (23 Dec), Bob second (23 Dec) | — |
| OD-02 | Single-writer protection for a sitting (O41-9) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:13` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A3-C02`, `A3-P02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121220000_a_sitting_has_one_writer.sql:6-17` | UNVERIFIED | — |
| OD-03 | Assessment continuity and controlled recovery (O41-9) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:13` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `A3-P01`, `A3-P04` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:4-9`, `src/app/belajar/actions.ts:234` | UNVERIFIED | — |
| OD-04 | A person authors and edits questions in the app (O41-10) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:14` | PRESENT `src/app/studio/soal-actions.ts:48`, `:76`, `:96` | UNVERIFIED | — |
| OD-05 | Stable question identity and revision lineage (O41-10) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:14` | PRESENT `src/app/studio/actions.ts:299`; `src/app/studio/paket/[course]/page.tsx:260` (history); stability of identity across revisions NOT ESTABLISHED. Leader for what is not established: Second Eye (R1, verification sheet) | UNVERIFIED | — |
| OD-06 | Review of AI-drafted questions in the same workbench (O41-10) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:14` | PRESENT `src/app/studio/soal-actions.ts:119` | UNVERIFIED | — |
| OD-07 | Withdrawing a release stops new sittings (O41-11) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:15` | PRESENT `src/app/studio/actions.ts:262`; `supabase/migrations/20270121220000_a_sitting_has_one_writer.sql:303-315` | UNVERIFIED | — |
| OD-08 | A wrong key is corrected by the content’s owner with an independent second person’s confirmation (O41-11, O41-18) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:15, 27` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `C1W-S05` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270115110000_a_wrong_key_is_corrected_by_two_people_and_kept_on_the_record.sql:7-12`; `src/app/studio/soal-actions.ts:159`, `:179`, `:193` | UNVERIFIED | — |
| OD-09 | Original answers, original scoring, corrected decisions and the authorisation history are kept (O41-11) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:15` | PRESENT, same migration `:537-565` (a new result beside the old) | UNVERIFIED | — |
| OD-10 | Affected mastery decisions and certificates are addressed, never silently rewritten (O41-11, O41-19) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:15, 28` | PRESENT `src/app/studio/soal-actions.ts:215`; `src/app/konfigurasi/sertifikat/page.tsx:103` | UNVERIFIED | — |
| OD-11 | Affected schools are notified of a platform content correction (O41-18) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:27` | PRESENT `src/app/konfigurasi/page.tsx:688`; that every affected school is told NOT ESTABLISHED. Leader for what is not established: Second Eye (R3, verification sheet) | UNVERIFIED | — |
| OD-12 | Verification never presents a disputed certificate as unquestionably valid (O41-19) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:28` | PRESENT `src/app/verifikasi/[token]/page.tsx:132` | UNVERIFIED | — |
| OD-13 | No new assumption that obstructs one person holding roles at two schools (O41-12) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:16` | NOT ESTABLISHED. Leader for what is not established: Second Eye (R3, verification sheet) | UNVERIFIED | — |
| OD-14 | Accountability events in their own store, kept 12 months with a controlled purge; the audit trail stays append-only (O41-13) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:17` | PRESENT `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:376-396`; daily job `supabase/migrations/20270116110000_every_scheduled_job_is_declared_once_installed_by_one_installer_and_checked.sql:32` | UNVERIFIED | — |
| OD-15 | The AI provider evaluation, within US$25, begun early (O41-14) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:18, 32` | NOT ESTABLISHED by this reading; the record of the evaluation is in a source not yet read | UNVERIFIED | Bob |
| OD-16 | Another attempt at Uji Penguasaan: the teacher asks with a reason; an independent authorised approval grants it (O41-16). Within the attempt limit no approval is needed since L-166 (PoR-01) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:25` | PRESENT `src/app/mengajar/pengerjaan-aksi.ts:72`; `src/app/konfigurasi/kesempatan/actions.ts:30`; never the requester `supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql:319-320` | UNVERIFIED | — |
| OD-17 | A suspended learner’s sitting is held with its answers and time; the teacher resumes or closes it; never silently, never with more time (O41-17) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:26` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `A1-S04` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270114100000_a_sitting_is_managed_where_it_was_given.sql:29-34`, `:660`; `src/app/mengajar/pengerjaan-aksi.ts:80`, `:88` | UNVERIFIED | — |
| OD-18 | An abandoned sitting ends at its effective deadline, is scored on the recorded answers and uses one attempt; originals and the closure reason are kept (O41-20) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:91` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A1-S03`, `A1-S09` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270114100000_a_sitting_is_managed_where_it_was_given.sql:18-25`, `:325`; scheduled `supabase/migrations/20270114110000_an_abandoned_sitting_is_closed_on_a_schedule.sql:6-9`; that pauses and extensions are respected NOT ESTABLISHED. Leader for what is not established: Second Eye (R1, verification sheet) | UNVERIFIED | — |
| OD-19 | A sitting without a deadline has a set closing rule, with no invented expiry (O41-20) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:91` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A1-S03` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270114100000_a_sitting_is_managed_where_it_was_given.sql:22-25` | UNVERIFIED | — |
| OD-20 | The learner is told it ended because its deadline passed, not because it was handed in (O41-20) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:91` | PRESENT for its own deadline `src/lib/pengerjaan-kontrak.ts:260`; for a sitting closed by the assessment’s window this function says nothing: NOT ESTABLISHED. Leader for what is not established: Z-UX (R2, verification sheet) | UNVERIFIED | — |
| OD-21 | The teacher is told the same (O41-20) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:91` | ABSENT: a timed-out sitting reads as handed in (C-65). C-65 is approved and in S4 (Chief Architect, 22 Dec). The learner’s side of the same ending: RQ-09 | ~~UNVERIFIED~~ FAIL | — |
| OD-22 | After a correction the corrected result is current and marked corrected, to learner and teacher; the sealed one is preserved (O41-21) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:92` | PRESENT `src/app/belajar/[tugas]/hasil/page.tsx:204-208`; `src/app/mengajar/[kelas]/soal/page.tsx:138` | UNVERIFIED | — |
| OD-23 | A further authorised correction may recalculate again, from the original answers, in one unbroken chain with one current result (O41-22) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:93` | PRESENT `supabase/migrations/20270115110000_a_wrong_key_is_corrected_by_two_people_and_kept_on_the_record.sql:537-565`; that concurrent corrections cannot make two current results NOT ESTABLISHED by this reading. Leader for what is not established: Second Eye (R5, verification sheet) | UNVERIFIED | — |
| OD-24 | Sitting control, pause and emergency controls (lane A) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:37` | PRESENT `src/app/mengajar/pengerjaan-aksi.ts:51-88`; `src/app/konfigurasi/page.tsx:630-631` | UNVERIFIED | — |
| OD-25 | The last administrator cannot be locked out (lane B) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:38` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B0-S01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270113170000_the_last_administrator_is_never_removed.sql:6-17` | UNVERIFIED | — |
| OD-26 | A printed report can be identified (lane B, C6) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:38` | PRESENT for the print record `src/app/api/_akuntabilitas/catat.ts:181`; what each printed report itself carries NOT ESTABLISHED. Leader for what is not established: Z-UX (R2, verification sheet) | UNVERIFIED | — |
| OD-27 | Misconception annotations (lane C) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:39` | PRESENT `src/components/studio/SoalKerja.tsx:174-177` | UNVERIFIED | — |
| OD-28 | AI-assisted question drafting, after its foundations (lane C) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:39` | PRESENT `src/app/api/draf-ai/route.ts:47` | UNVERIFIED | — |
| OD-29 | Each batch’s completion page is written first, as operations and states, and reviewed before code (O41-15 rule 1) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:45` | PRESENT as pages in `docs/completion-4.1/batches/`; that each came first and was reviewed NOT ESTABLISHED. For the retrospective, not the GO/NO-GO decision (Chief Architect) | UNVERIFIED | — |
| OD-30 | The engineer runs the rendered check before review: 1280, 390, 320; keyboard only; every disclosure; the reviewer’s path (rule 2) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:46` | NOT ESTABLISHED. For the retrospective, not the GO/NO-GO decision (Chief Architect) | UNVERIFIED | — |
| OD-31 | A ruling arriving mid-batch goes to the next batch unless it blocks; one review, one correction pass; verification per batch (rules 3 to 5) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:47, 48, 49` | NOT ESTABLISHED. For the retrospective, not the GO/NO-GO decision (Chief Architect) | UNVERIFIED | — |
| OD-32 | A demonstrated failure of security, authorisation, evidence integrity or an essential journey is resolved before closure (O41-15) | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:51` | NOT ESTABLISHED: the open FAIL rows of this matrix are to be judged against it. Belongs to section L of the directive | UNVERIFIED | Bob |
| OD-33 | Each closed, verified batch is promoted to staging through the protected process | `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:53` | NOT ESTABLISHED. Owner: the Chief Architect | UNVERIFIED | — |

### Scope register (all 256 lines)

Not entered: §4 to §6 (superseded by `EXECUTION-PLAN.md`, line 6), WhatsApp sign-in (moved to 4.5), the not-4.1 candidates, the merge and invitation boundaries, the status log.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| SR-01 | One walkthrough with Dr Gladys and the team covers all of C1 to C8, AI drafting and cross-device recovery included, after internal verification; no partial acceptance (O41-5; its date superseded by O41-7) | `docs/completion-4.1/SCOPE-REGISTER.md:25-31, 130` | ~~NOT ESTABLISHED: owed on the final version~~ superseded by ruling 71 (`OWNER-RULINGS-4.1.md:130`): the 4.1 walkthrough is no longer the acceptance point; the walkthrough follows 5.0 (~~owner~~ ruling 71 as recorded, 23 Nov (line 130 of the rulings file): «its observed walkthrough is no longer the acceptance point») | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/completion-4.1/OWNER-RULINGS-4.1.md:130`, «its observed walkthrough is no longer the acceptance point»; approved by the owner on 23 Nov · read: Pete (23 Dec), Bob second (23 Dec) | — |
| SR-02 | The 4.0 foundation stays a precondition: the System Integrity Gate, the Reporting Quality Gate and its human NVDA/TalkBack check | `docs/completion-4.1/SCOPE-REGISTER.md:46-47` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-03 | No capability advances on an implementation report: verified, independently verified, then accepted by an educator in a recorded session. **Changed since:** the acceptance session is no longer 4.1’s point of acceptance; the walkthrough follows 5.0 (ruling 71) | `docs/completion-4.1/SCOPE-REGISTER.md:33-41` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-04 | Each capability is planned, reviewed by Sharon and Daisy before building, and answers which screens, states, reuse and wording | `docs/completion-4.1/SCOPE-REGISTER.md:51-65` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-05 | Each school’s time zone is stored, set and audited, and every school-facing time uses it (the same fault as C-99) | `docs/completion-4.1/SCOPE-REGISTER.md:68-69` | PRESENT `supabase/migrations/20270112195000_a_school_keeps_its_own_clock.sql:26-28`, set and audited `:50`, `:63`; screens fall back to WIB where a school has none; ~~that no school-facing time is still fixed to WIB NOT ESTABLISHED~~ not met in five places, see C-99 | ~~UNVERIFIED~~ FAIL | Bob |
| SR-06 | AI provenance is shown to educators and reviewers; learners get approved questions with no AI label, and the provenance is hidden in the API and database too | `docs/completion-4.1/SCOPE-REGISTER.md:70-71` | PRESENT `src/app/studio/paket/[course]/page.tsx:230` (read for the package); no learner page reads it; ~~that the API refuses a learner NOT ESTABLISHED~~ 23 Dec: the statement of `C3W-C32` says each AI function a signed-in session may run refuses a learner and the AI tables have no grant (body not read) | UNVERIFIED | Bob |
| SR-07 | Only «Cetak laporan» issues an audit-linked reference; a browser print carries none and claims none | `docs/completion-4.1/SCOPE-REGISTER.md:72-73, 119` | PRESENT `src/components/laporan/AksiLaporan.tsx:14-19`, `:28-34` | UNVERIFIED | — |
| SR-08 | Low-stakes sittings: the learner recovers after signing in again; Uji Penguasaan recovery needs the teacher (C1, O41-3) | `docs/completion-4.1/SCOPE-REGISTER.md:79, 128` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `A3-P01`, `A3-P04` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:4-9`; `src/app/belajar/actions.ts:234` | UNVERIFIED | — |
| SR-09 | One writer at every boundary that changes an attempt, service-role operations included; stale writes are rejected; accepted evidence is kept (O41-3) | `docs/completion-4.1/SCOPE-REGISTER.md:128` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A3-E01`, `A3-P02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121220000_a_sitting_has_one_writer.sql:6-22`; every boundary, service-role included, NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-10 | The learner sees where they left off | `docs/completion-4.1/SCOPE-REGISTER.md:114` | PRESENT `src/app/belajar/_components/LanjutkanDiSini.tsx:6`; that the place is restored NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SR-11 | The teacher sees who recovered a sitting, and when | `docs/completion-4.1/SCOPE-REGISTER.md:114` | ABSENT on teacher screens: the teacher’s list returns the learner’s request and the permission only `supabase/migrations/20270121250000_a_recovery_is_shown.sql:7-9`; the recovery is in the audit trail `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:132`. Entered as C-95 **The reviewer, by reading, 22 Dec:** approved view, not built; not material for the integrity of a result (permission by a teacher, single use, one writing device, a reconnect observation for those who review integrity). Building needs a small new read. ~~With the owner.~~ **After 4.1** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed). **Exception accepted** (owner, 22 Dec, ~~after 22:22Z~~ 22:23Z, to question 10: «Approve all 14 recommendations subject to the following conditions.»), after 4.1. The question put (22 Dec 22:22Z): «May these two wait until after 4.1? I recommend: yes. Showing a teacher that a learner has continued on another device. Resuming in one step after an account is restored.» This row is its first item. None of the conditions concerns question 10, not a pass and not green. Until then: the teacher does not see who recovered a sitting, or when | ~~UNVERIFIED~~ EXCEPTION ACCEPTED | — |
| SR-12 | An attempt that cannot be reconciled stays as it is, never submitted automatically | `docs/completion-4.1/SCOPE-REGISTER.md:114` | NOT ESTABLISHED | UNVERIFIED | Bob |
| SR-13 | A handoff cause is recorded in the working context (D-125) | `docs/completion-4.1/SCOPE-REGISTER.md:79` | NOT ESTABLISHED | UNVERIFIED | Pete |
| SR-14 | Authorised reviewers add attributed annotations to sealed content; the original, sealed scores and reports do not change (C2) | `docs/completion-4.1/SCOPE-REGISTER.md:80, 115` | PRESENT `supabase/migrations/20270121110000_a_reviewer_notes_what_a_wrong_option_reveals.sql:22`; `src/app/studio/soal-actions.ts:246` | UNVERIFIED | — |
| SR-15 | An annotation is shown where misconceptions are shown, marked as one, with author and date; a change is a new annotation | `docs/completion-4.1/SCOPE-REGISTER.md:115` | PRESENT `src/components/studio/CatatanPeninjau.tsx:66-68`; used at `src/app/mengajar/[kelas]/soal/page.tsx:187`, `src/app/studio/paket/[course]/page.tsx:599`; every place misconceptions are shown NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SR-16 | Educators give or choose source material, the AI drafts, educators review and approve before publication, through the normal safeguards (C3) | `docs/completion-4.1/SCOPE-REGISTER.md:81, 126` | PRESENT `src/app/api/draf-ai/route.ts:47`; `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:90-101`; `src/app/studio/soal-actions.ts:119` | UNVERIFIED | — |
| SR-17 | Provenance is kept: model, source material, educator, prompt version; a failed or empty generation creates nothing | `docs/completion-4.1/SCOPE-REGISTER.md:81, 116` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:57`, `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:244`; written with the drafts at once `supabase/migrations/20270122140000_the_generated_drafts_are_written_and_the_attempt_settled_at_once.sql:139`; that an empty result creates nothing NOT ESTABLISHED | UNVERIFIED | Pete |
| SR-18 | A revised question stays linked to its original; past sittings keep the version they were shown; a taught item is never edited (C4) | `docs/completion-4.1/SCOPE-REGISTER.md:82, 117` | PRESENT `src/app/studio/actions.ts:299`; `src/app/studio/paket/[course]/page.tsx:389-397`; the database’s refusal of an edit of taught content NOT ESTABLISHED by this reading | UNVERIFIED | Pete |
| SR-19 | Reports are per version and claim no comparability between revisions | `docs/completion-4.1/SCOPE-REGISTER.md:82, 117` | ABSENT in part: cohort figures still average across versions (D-04, D-15) | ~~UNVERIFIED~~ FAIL | — |
| SR-20 | Significant events are logged with actor, time, action, scope and outcome: sign-in and failure, logout, print and export requests, warranted sensitive access, important admin and integrity actions (C5) | `docs/completion-4.1/SCOPE-REGISTER.md:83` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `B1-A01`, `B1-S01` (statement in `selftest/manifest.json`; body not read). The migration: for sign-in, sign-out and print `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:7-12`; no data export exists in 4.1 to record (school export deferred), only a template download `src/components/unggah/PanelUnggah.tsx:115`; the list of admin and integrity actions NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-21 | The record is append-only, read only by authorised administrators; no click, page-view or behaviour monitoring | `docs/completion-4.1/SCOPE-REGISTER.md:83, 118` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B1-K01`, `B1-L01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:14-18` | UNVERIFIED | — |
| SR-22 | A failed sign-in keeps only time, outcome, identifier hash, method and coarse origin, never a password or code, for 12 months (O41-4) | `docs/completion-4.1/SCOPE-REGISTER.md:129` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B1-S01`, `B1-K02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:7-13`, `:376-396` | UNVERIFIED | — |
| SR-23 | Every printed report has a quiet footer: printer’s name, date and time in the right zone, a unique reference linked to its record, page n of m; readable in monochrome (C6) | `docs/completion-4.1/SCOPE-REGISTER.md:84, 119` | PRESENT `src/components/laporan/AksiLaporan.tsx:34`; `src/app/experience.css:4014`; `/pimpinan` draws a print head (`src/app/pimpinan/page.tsx:142`) and offers no «Cetak laporan», so its print carries no reference: whether that is a report under this rule NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SR-24 | Certificates keep their QR verification and get no second footer | `docs/completion-4.1/SCOPE-REGISTER.md:84` | PRESENT `src/components/sertifikat/AksiCetak.tsx:67`; the printed certificate NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SR-25 | A school admin plans a pause for one class or the whole school: start, end, a reason from the list (Other with a short explanation), their identity kept (C7) | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT `src/app/konfigurasi/actions.ts:703`; `supabase/migrations/20270120190000_a_planned_window_gives_its_reason.sql:67-85` | UNVERIFIED | — |
| SR-26 | Warnings at 60, 30 and 15 minutes; a person arriving inside the warning sees the time left | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT `src/components/pemeliharaan/PengingatPemeliharaan.tsx:19`; `src/lib/pemeliharaan-kontrak.ts:4` | UNVERIFIED | — |
| SR-27 | Pause and resume at the planned times; the admin can extend or resume early | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT `src/app/konfigurasi/actions.ts:758`, `:774` | UNVERIFIED | — |
| SR-28 | A sitting already running finishes normally; no automatic pause, extension, submission or new scoring | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT `supabase/migrations/20261120100000_maintenance_is_announced_and_drains.sql:131-140` | UNVERIFIED | — |
| SR-29 | New affected work is refused at the operation itself, and each significant event is audited | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT `supabase/migrations/20270120120000_one_start_rule_for_the_trigger_and_the_screen.sql:27-59`; audit of each event NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-30 | A sitting cannot start when it cannot finish before the window | `docs/completion-4.1/SCOPE-REGISTER.md:85, 120` | ~~ABSENT as written: a start is refused only in the last 15 minutes before a window; the file gives the reason, no duration per assessment (R-C, a plan not yet read) `supabase/migrations/20270120120000_one_start_rule_for_the_trigger_and_the_screen.sql:6-10`; the owner’s approval of the change NOT ESTABLISHED~~ Corrected on reading THE PLAN: §5.3 D4 (`THE-PLAN.md:683-686`, owner approved) applies only to a sitting with a duration and keeps the T−15 rule for the rest; PINTAR has no duration per assessment, so the branch was removed (`supabase/migrations/20270120120000_one_start_rule_for_the_trigger_and_the_screen.sql:4-10`). ~~PRESENT as the plan has it~~ Superseded by decision: no assessment has a duration and a start is refused only inside T−15, endorsed by the owner on 16 Nov 2026 (`docs/completion-4.1/batches/A2B-COMPLETION.md:6`, `:63`; in full `docs/completion-4.1/PLAN-A2B-C2W.md:286`, §R-C) · (~~owner~~ a sentence of the approved plan, `THE-PLAN.md:685`,, 11 Nov, THE PLAN §5.3 D4: «a sitting with no duration is refused only inside T−15 as today») | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/completion-4.1/THE-PLAN.md:685`, «a sitting with no duration is refused only inside T−15»; approved by the owner on 16 Nov · read: Pete (23 Dec), Bob second (23 Dec) | — |
| SR-31 | School admins have no immediate pause | `docs/completion-4.1/SCOPE-REGISTER.md:85` | A school admin may leave the start empty and the planned pause begins at once (`src/lib/hle.ts:5819`; `supabase/migrations/20270120190000_a_planned_window_gives_its_reason.sql:67`); running sittings still finish. THE PLAN repeats the rule (`THE-PLAN.md:640`, `:1105-1106`) and nothing in it allows a start at once; whether a planned window starting now is the «immediate pause» meant is for the reviewer The Chief Architect’s reading, 22 Dec, that it is built as ruled: D-094(a) gives a school admin «start now» for planned maintenance (`docs/coordination/DECISIONS.md:102`), which the 9 Nov ruling preserves; what they do not have is the emergency pause that holds running sittings (`THE-PLAN.md:640`). Goes to the owner as one line to confirm | UNVERIFIED | — |
| SR-32 | The 4.0 maintenance system is reused; no second system | `docs/completion-4.1/SCOPE-REGISTER.md:85` | PRESENT: the newer planned form writes the same windows `supabase/migrations/20270120190000_a_planned_window_gives_its_reason.sql:83` | UNVERIFIED | — |
| SR-33 | A PINTAR admin pauses at once, for a class, school or platform, with a reason, explicit confirmation, notice and audit; only a PINTAR admin lifts it (C8) | `docs/completion-4.1/SCOPE-REGISTER.md:86, 120` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `M148-D02`, `A2A-C718` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20261120100000_maintenance_is_announced_and_drains.sql:123-128`, `:435-452`; class scope `supabase/migrations/20270119120000_an_emergency_stop_can_cover_one_class.sql`; the immediate notice NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SR-34 | Containment first: answers and attempt state kept; nothing silently submitted, scored, failed or discarded; governed recovery | `docs/completion-4.1/SCOPE-REGISTER.md:86` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `M148-D02`, `A2A-C702` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270119130000_a_stopped_class_sittings_are_held_with_their_time.sql`, `supabase/migrations/20270119140000_a_stopped_class_sitting_is_not_ended_scored_or_retimed.sql` (file names and headers only): lines NOT ESTABLISHED | UNVERIFIED | Sharon |
| SR-35 | One design grammar, vocabulary and behaviour; the same educational rules and shared facts from one definition; accessible and responsive on desktop, mobile and print (X) | `docs/completion-4.1/SCOPE-REGISTER.md:87` | NOT ESTABLISHED as a whole; known breaches are in the design check and D-04 | UNVERIFIED | Z-UX |
| SR-36 | One permission boundary across screens, API, database, background work and exports (X) | `docs/completion-4.1/SCOPE-REGISTER.md:87` | NOT ESTABLISHED (see T-10) | UNVERIFIED | Sharon |
| SR-37 | Job positions, position history, acting appointments, future-dated role starts | `docs/completion-4.1/SCOPE-REGISTER.md:89-93, 4-5` | superseded: deferred to 4.2 (~~owner~~ a record of the decision, 11 Nov, O41-8 (lines 12 to 13 of the decisions record of 11 Nov): «Deferred to 4.2.»); 4.2 has since been absorbed into 4.5 (ruling 72) | ~~NOT APPLICABLE~~ ~~UNVERIFIED (the words it was closed on are not the owner’s; the Chief Architect, 23 Dec)~~ NOT APPLICABLE · approved document: `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md:12`, «Deferred to 4.2.»; approved by the owner on 11 Nov · read: Pete (23 Dec), Bob second (23 Dec) | — |
| SR-38 | The provider comparison: three providers, at most US$25, about 30 drafts each on the same material, judged by educators, Sharon and Daisy; terms confirmed first; no learner data; nothing selected before the owner reviews (O41-1). **Changed since:** two candidates, Google excluded (ruling 43) | `docs/completion-4.1/SCOPE-REGISTER.md:126` | NOT ESTABLISHED (see OD-15) | UNVERIFIED | Bob |
| SR-39 | The two-starts race against an attempt limit is proven by a deterministic test and corrected before C1 | `docs/completion-4.1/SCOPE-REGISTER.md:128` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `F37-R01` (statement in `selftest/manifest.json`; body not read). The migration: `selftest/run.ts:863-933`; `supabase/migrations/20270112120000_one_start_at_a_time.sql` | UNVERIFIED | — |

### THE PLAN, Addendum 1 (all 457 lines)

Not entered: how execution was to be run (§2, §5, the pre-flight rulings of 13 November, §6), and what is carried to later versions.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| AD1-01 | F-1: after a key correction every derived view marks answers by the key in force | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:60` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `F13-K01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270117100000_every_view_of_a_corrected_answer_marks_it_by_the_key_in_force.sql:1-30` | UNVERIFIED | — |
| AD1-02 | L-1: a suspended or closed account’s sign-in says nothing about its state; a recovery grant cannot set a password on a locked account | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:61` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `AUTH-A03`, `CI2-K01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270126100000_a_locked_account_reads_as_any_wrong_password.sql`, `supabase/migrations/20270117110000_a_locked_account_is_given_no_password_by_a_grant_or_an_activation.sql` (file names only) | UNVERIFIED | — |
| AD1-03 | S-1: the open phone drawer is not wider than the screen | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:62` | see D-08 | UNVERIFIED | — |
| AD1-04 | L1-F2: a person suspended before having an account is not given an unlocked one; L1-R2: no password permit survives a lock | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:63, 67` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `L1F2-S01`, `L1R2-R01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270117160000_a_suspension_covers_the_accounts_made_after_it.sql:1-10` | UNVERIFIED | — |
| AD1-05 | L1-F4: an anonymised person cannot be re-attached; a certificate newly earned is recorded, not issued | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:64` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `L1F4-K04` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270117130000_an_anonymised_person_is_given_nothing_new.sql:1-14`; the certificate half NOT ESTABLISHED | UNVERIFIED | Sharon |
| AD1-06 | F1-R1b: a key correction leaves no stale explanation on the corrected revision | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:65` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `F13-K16` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270117140000_a_key_correction_withdraws_the_explanations_it_makes_stale.sql:1-10` | UNVERIFIED | — |
| AD1-07 | Before Z: «PIN reset required» is said at reinstatement (L1-R1); a corrected item in Question Health reads «kunci diperbaiki» (F1-R2); the record reader says when events went unrecorded (B1-R4) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:67-68, 81` | PRESENT `src/components/keamanan/AkunPlatform.tsx:45-57`; `src/app/mengajar/[kelas]/soal/page.tsx:138`; `src/app/konfigurasi/catatan-masuk/page.tsx:113` | UNVERIFIED | — |
| AD1-08 | Before Z: B1-R1, R2, R3 and R5 | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:67` | NOT ESTABLISHED (their page not read) | UNVERIFIED | Sharon |
| AD1-09 | A record keeps a snapshot of the schools; a school admin reads only their own school; a learner’s own print belongs to the schools whose evidence is on it | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:78, 80` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B1-S05`, `B2-P01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270116120000_a_school_reads_only_its_own_school_of_a_sign_in_record.sql`, `supabase/migrations/20270117150000_a_printed_report_is_owned_by_the_schools_whose_evidence_it_shows.sql` (file names only) | UNVERIFIED | — |
| AD1-10 | Personal-data deletion clears only the network origin and identifier hash of that person’s records | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:79` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B1-S02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:14-18` | UNVERIFIED | — |
| AD1-11 | The browser’s default print line names no person and marks the device’s clock | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:80` | PRESENT `src/components/laporan/AksiLaporan.tsx:18-19`, `:28-31` | UNVERIFIED | — |
| AD1-12 | One enumeration of everything that writes a sitting, class scope and place guard included, held by a test | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:83, 264` | ~~NOT ESTABLISHED (the test not located)~~ PRESENT as test A2A-C702 `selftest/a2a-c-darurat.test.ts`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| AD1-13 | A reviewer note written before a key correction is shown as such, in a term distinct from the missing-misconception marker | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:84` | PRESENT `src/components/studio/CatatanPeninjau.tsx:23`; `src/lib/hle.ts:3738` | UNVERIFIED | — |
| AD1-14 | The teacher’s resume of a suspension-held Uji Penguasaan sitting carries the recovery authorisation: one act | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:85` | ABSENT by reading: the resume only lifts the hold and restores the time `supabase/migrations/20270114100000_a_sitting_is_managed_where_it_was_given.sql:720-739`, and no later migration adds a permission; the line was put «for review on A3’s page» (not read) **The reviewer, by reading, 22 Dec:** no decision was ever made; nobody raised it on A3’s page. No integrity risk; the learner can lose minutes of a timed sitting between the two acts. ~~With the owner.~~ **After 4.1**, in the roadmap, as resuming in one step after reinstatement (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed; the match to this row confirmed by the Chief Architect). **Exception accepted** (owner, 22 Dec, ~~after 22:22Z~~ 22:23Z, to question 10: «Approve all 14 recommendations subject to the following conditions.»), after 4.1. The question put (22 Dec 22:22Z): «May these two wait until after 4.1? I recommend: yes. Showing a teacher that a learner has continued on another device. Resuming in one step after an account is restored.» This row is its second item. None of the conditions concerns question 10, not a pass and not green. Until then: resuming after reinstatement takes two acts, the resume and then the permission to recover, and the learner can lose minutes of a timed sitting between them | ~~UNVERIFIED~~ EXCEPTION ACCEPTED | — |
| AD1-15 | A sixth whole journey, an account’s life; journey 3 gains a sitting on the corrected revision and the rewriting of withdrawn explanations | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:86` | see C-45; journey 3’s additions NOT ESTABLISHED | UNVERIFIED | Z-UX |
| AD1-16 | Every path that ends an emergency goes through the fenced lift | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:106-110` | ~~PRESENT (on the file’s own comment; the statements not read)~~ **Described, not read** (the migration’s own comment): `supabase/migrations/20270119150000_the_closer_commits_in_small_batches_under_the_fence.sql:146`; the test over every writer of an emergency’s end NOT ESTABLISHED | UNVERIFIED | Sharon |
| AD1-17 | Six hosted behaviours are proven on staging before the class-scoped stop is built (scheduler, locks, locked accounts, auth writes, restore, headers) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:128-135` | NOT ESTABLISHED (the checkpoint record not read) | UNVERIFIED | Sharon |
| AD1-18 | A planned window at class or school scope governs that place’s work only: other classes and other schools are unaffected; a platform window and every emergency stay person-level (R-1) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:169-180, 227-230` | PRESENT `supabase/migrations/20270120110000_a_planned_window_refuses_its_place_s_work.sql:1-22` | UNVERIFIED | — |
| AD1-19 | During such a window: assigning, schedule changes, extend and resume, teacher endings, ending an assignment, lesson progress and new sittings are refused; departure, transfer, a key correction’s move and certificate acts are not | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:262-264` | PRESENT `supabase/migrations/20270120110000_a_planned_window_refuses_its_place_s_work.sql:10-22` | UNVERIFIED | — |
| AD1-20 | Only people with work in that place are told, naming the class; nobody is sent to the pause page for it | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:267` | ~~PRESENT (in part on the file’s own comment; those statements not read)~~ **Described, not read** (the migration’s own comment): `supabase/migrations/20270120110000_a_planned_window_refuses_its_place_s_work.sql:18-19`; `src/lib/hle.ts:5752` | UNVERIFIED | — |
| AD1-21 | «Catatan peninjau»; «belum dikaitkan dengan pemahaman keliru»; «anotasi» on no screen (R-2) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:291-295` | PRESENT `src/lib/hle.ts:3738`; no «anotasi» or «annotation» in `hle.ts` | UNVERIFIED | — |
| AD1-22 | No learner personal information reaches a provider: one server-side builder from content tables only (R-3) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:303, 318-321` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `R3-07` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:6-9` | UNVERIFIED | — |
| AD1-23 | The excerpt is checked before sending against learner names, PINTAR IDs and obvious identifiers; a match blocks and says why | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:322-324` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `R3-02`, `R3-03` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:10-15`; names are those of learners the educator can see, narrower than «the school’s own»: its acceptance NOT ESTABLISHED **The reviewer, by reading, 22 Dec:** «the reviewer’s own rule (C3W-R3-DESIGN, 13 Nov, NAME class and R3-05), so that a refusal discloses no one’s existence; narrower than the owner’s text and not taken to the owner; with the owner now, before any real provider». **The send is blocked, but the educator is no longer told why** (the Chief Architect, 23 Dec; lost in `d852cdb69`, 16 Dec). Affected: a correction (L-125) broke an approved line beside it | ~~UNVERIFIED~~ FAIL | — |
| AD1-24 | A refused request is recorded without the excerpt | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:311` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `C3W-R34` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:18-19` | UNVERIFIED | — |
| AD1-25 | Provider-side records carry no person identifier | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:327-328` | NOT ESTABLISHED (the request builder not read) | UNVERIFIED | — |
| AD1-26 | The educator’s rights confirmation also states that the material holds no learner’s personal information | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:312-313` | ABSENT: the box states rights only (`src/components/studio/DrafAi.tsx:176`, `src/lib/hle.ts:8591`); the paste field separately says not to paste (`src/lib/hle.ts:8588`) **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed); UNVERIFIED until built and proven | ~~UNVERIFIED~~ FAIL | — |
| AD1-27 | R-3 is held by tests that fail when the check is removed | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:314, 329-331` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `R3-01` to `R3-07` (statement in `selftest/manifest.json`; body not read). The migration: as named tests R3-01 to R3-07 `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:4`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| AD1-28 | An entitlement record set by the operator, a platform-wide ceiling, each attempt’s cost reserved and counted (rulings 38, 39) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:353-365` | PRESENT as tables `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:53-80`; the behaviour NOT ESTABLISHED; see C-46, C-47 | UNVERIFIED | Sharon |
| AD1-29 | Entitlement is checked only at the generation request: an ended one leaves drafts, questions, results and certificates usable | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:356-357` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| AD1-30 | No product change for own-AI import; sample prompts and instructions ready before Z; the workbook import is not made harder (ruling 41) | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:392-397` | see C-48 | UNVERIFIED | — |

### THE PLAN (all 1,967 lines)

Not entered: the baseline and code tables (§1, the «existing architecture» parts), what is outside 4.1, and requirements already held by a row above (OD, SR, AD1).

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| TP-01 | Before every CI dispatch: impact list, the whole suite, every planted-defect gate and the inline red cases locally, test isolation, one fix per cause, a written note | `docs/completion-4.1/THE-PLAN.md:278-333` | NOT ESTABLISHED batch by batch; the local red-case runner is kept `scripts/dev/redcase-local.mjs` | UNVERIFIED | Second Eye |
| TP-02 | The accountability reader: filters by kind, person and date; a print reference can be searched; no export, no delete | `docs/completion-4.1/THE-PLAN.md:434-442` | PRESENT `src/app/konfigurasi/catatan-masuk/page.tsx:67-68`, `:145-166` | UNVERIFIED | — |
| TP-03 | A purged or unknown reference has its own empty line; an unresolved identifier reads «pengenal tidak dikenal» | `docs/completion-4.1/THE-PLAN.md:445-448` | PRESENT `src/lib/hle.ts:3658`, `src/lib/hle.ts:3659` | UNVERIFIED | — |
| TP-04 | The purge writes one audit row per run that deleted anything: how many, oldest, newest | `docs/completion-4.1/THE-PLAN.md:416-417` | PRESENT `supabase/migrations/20270116100000_a_sign_in_a_sign_out_and_a_print_are_kept_on_the_record_for_twelve_months.sql:410-411` | UNVERIFIED | — |
| TP-05 | A failed record write never blocks a sign-in or sign-out; one attempt writes one row, a retried request not two | `docs/completion-4.1/THE-PLAN.md:404-407` | PRESENT in part `src/app/api/_akuntabilitas/catat.ts:124-130`; one row per retried request NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-06 | The store is never a metric source, held by a test | `docs/completion-4.1/THE-PLAN.md:431, 480` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-07 | A scheduled job missing from the database is reported, and a native restore has a step to reinstall it (F-8) | `docs/completion-4.1/THE-PLAN.md:454-457, 1881` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `B1-R01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270116110000_every_scheduled_job_is_declared_once_installed_by_one_installer_and_checked.sql`; the runbook step NOT ESTABLISHED | UNVERIFIED | Second Eye |
| TP-08 | An official print carries «CTK-XXXX-XXXX», unique and found by the reader | `docs/completion-4.1/THE-PLAN.md:522-525` | PRESENT `src/lib/akuntabilitas-kontrak.ts:53-60` | UNVERIFIED | — |
| TP-09 | If the request cannot be recorded nothing prints, and the line says so; an empty report offers no «Cetak laporan» | `docs/completion-4.1/THE-PLAN.md:536-537, 561-564` | PRESENT `src/lib/hle.ts:3894`; `src/components/laporan/AksiLaporan.tsx:88-95`; `src/app/edukator/ringkasan/page.tsx:149` | UNVERIFIED | — |
| TP-10 | The server checks that the person may read the report they ask to print | `docs/completion-4.1/THE-PLAN.md:576-577` | PRESENT `src/app/laporan/cetak/actions.ts:31`, `:78` | UNVERIFIED | — |
| TP-11 | A window can be for named classes of one school; a school admin only for their own; the collision check counts a class window against its school’s | `docs/completion-4.1/THE-PLAN.md:667-670` | PRESENT for the scope (SR-25); the collision check for classes NOT ESTABLISHED | UNVERIFIED | Second Eye |
| TP-12 | Extending or ending a window early is audited with before and after and a reason | `docs/completion-4.1/THE-PLAN.md:679-681` | PRESENT that `maintenance.extended` and `maintenance.ended_now` are written; before, after and reason NOT ESTABLISHED | UNVERIFIED | Second Eye |
| TP-13 | During a stop each act that would end, score, resume, extend or re-time a protected sitting is refused or skipped, held complete by a test | `docs/completion-4.1/THE-PLAN.md:746-766` | PRESENT as test A2A-C702 `selftest/a2a-c-darurat.test.ts`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-14 | Each such refusal, the stop, the end of marking and the lift are audited | `docs/completion-4.1/THE-PLAN.md:877-879` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A2A-C720`, `A2A-C716`, `M148-D02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270119250000_an_o1_refusal_is_recorded_afterwards.sql:1-2`; `src/lib/henti-catat.ts:14` | UNVERIFIED | — |
| TP-15 | An enrolment can end during a stop: audited, nothing scored, the sitting preserved until the lift | `docs/completion-4.1/THE-PLAN.md:767-776` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-16 | The year-end promotion is refused for a learner with a protected sitting, saying so | `docs/completion-4.1/THE-PLAN.md:777-780, 970` | PRESENT `src/lib/hle.ts:6598` | UNVERIFIED | — |
| TP-17 | A protected sitting’s deadline moves by exactly the protected interval, across overlapping and successive stops; suspension holds are kept | `docs/completion-4.1/THE-PLAN.md:782-847` | ~~NOT ESTABLISHED by this reading (SR-34)~~ PRESENT as tests `A2A-C711` (overlapping stops), `A2A-C717` B5 (successive) and B6 (a suspension hold kept); bodies read, not run by me (SC-05) | UNVERIFIED | Sharon |
| TP-18 | The closer does not select protected sittings and commits in small batches | `docs/completion-4.1/THE-PLAN.md:849-864` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A2A-C705` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270119150000_the_closer_commits_in_small_batches_under_the_fence.sql` | UNVERIFIED | — |
| TP-19 | A stop takes effect within 5 seconds at the 95th percentile; a 50,000-sitting scale test and a smaller one in CI | `docs/completion-4.1/THE-PLAN.md:1096-1104` | PRESENT as `selftest/a2a-skala.ts:34`; its result on the candidate and the CI variant NOT ESTABLISHED | UNVERIFIED | Second Eye |
| TP-20 | Sharon’s nine emergency scenarios are required evidence, green on the candidate | `docs/completion-4.1/THE-PLAN.md:1019-1051` | NOT ESTABLISHED **Test by test:** SC-01 to SC-09. | UNVERIFIED | Sharon |
| TP-21 | Warnings in the school’s zone, named (WIB, WITA, WIT); banner T−60 and T−30 closable, T−15 not; minutes refresh in place | `docs/completion-4.1/THE-PLAN.md:885-888, 925-927` | PRESENT that no banner formats with a fixed zone (`jamWib` gone from it); the closable states NOT ESTABLISHED | UNVERIFIED | Z-UX |
| TP-22 | The stop wordings during, after and on reopening, the five refusals and the teacher’s list are Daisy’s exact sentences | `docs/completion-4.1/THE-PLAN.md:943-977` | PRESENT `src/lib/hle.ts:5794`, `src/lib/hle.ts:5800`, `src/lib/hle.ts:5811`, `src/lib/hle.ts:4584`, `src/lib/hle.ts:8396`, `src/lib/hle.ts:5873`, `src/lib/hle.ts:4923` (each found by its opening words) | UNVERIFIED | — |
| TP-23 | The emergency form says what will be stopped, keeps the phrase «HENTIKAN SEKARANG»; only an Admin PINTAR lifts, a school admin is told so; «Admin platform» nowhere | `docs/completion-4.1/THE-PLAN.md:935-941` | PRESENT `src/lib/hle.ts:5861`, `src/lib/hle.ts:5856`, `src/lib/hle.ts:5866`; no «Admin platform» in `hle.ts` | UNVERIFIED | — |
| TP-24 | The emergency form’s reasons are the planned list plus «Masalah keamanan» and «Masalah integritas data» | `docs/completion-4.1/THE-PLAN.md:936-938` | Not built, and deferred by record (A2B-R1: `PLAN-A3-C3W-Z.md:185`, `STATUS-2026-11-16.md:48`, `:83`); the owner to be told. The form takes free text only (`src/app/konfigurasi/page.tsx:1821`); neither phrase is in `hle.ts` | ~~UNVERIFIED~~ FAIL | — |
| TP-25 | A reviewer note is kept against one revision and shown for every revision in the chain, saying which | `docs/completion-4.1/THE-PLAN.md:1165-1168` | PRESENT `src/components/studio/CatatanPeninjau.tsx:23`, `:68` | UNVERIFIED | — |
| TP-26 | A note is written by a reviewer of that content, never edited, replaced by a new one, never a metric source | `docs/completion-4.1/THE-PLAN.md:1170-1179` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `C2W-B2` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121110000_a_reviewer_notes_what_a_wrong_option_reveals.sql:10-18`; the gate `:177-185`; test `selftest/c2w-catatan.test.ts:195` | UNVERIFIED | — |
| TP-27 | Notes never print and no learner can read one | `docs/completion-4.1/THE-PLAN.md:1179, 1199-1201` | PRESENT for print `src/components/studio/CatatanPeninjau.tsx:77`; learner reading refused NOT ESTABLISHED **Learner reading refused:** test `C2W-B2` states a learner reads no note (statement in `selftest/manifest.json`; body not read). | UNVERIFIED | Sharon |
| TP-28 | A teacher’s permission to continue is single use, lasts 10 minutes, is enforced in the database and recorded as a RECONNECT observation | `docs/completion-4.1/THE-PLAN.md:1323-1329` | PRESENT `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:137`, `:166` | UNVERIFIED | — |
| TP-29 | Every answer records the generation it was acknowledged under; the latest generation, then sequence, counts; the finish check counts earlier devices’ answers | `docs/completion-4.1/THE-PLAN.md:1331-1339` | PRESENT that the migration asserts the ordering `supabase/migrations/20270121220000_a_sitting_has_one_writer.sql:404-405`; the finish rule NOT ESTABLISHED **Finish rule:** test `A3-P17` (statement in `selftest/manifest.json`; body not read). | UNVERIFIED | Sharon |
| TP-30 | The teacher’s row says a learner asks to continue, and the teacher can allow it | `docs/completion-4.1/THE-PLAN.md:1380` | PRESENT `src/lib/hle.ts:4630`; `src/lib/pengerjaan-tampil.ts:93`; in the neutral wording (O-4) | UNVERIFIED | — |
| TP-31 | Afterwards the learner’s record says when the sitting was continued and who allowed it | `docs/completion-4.1/THE-PLAN.md:1381` | ABSENT: no such line in `hle.ts`; see SR-11 and C-95 **The reviewer, by reading, 22 Dec:** approved view, not built; not material for the integrity of a result (permission by a teacher, single use, one writing device, a reconnect observation for those who review integrity). Building needs a small new read. ~~With the owner.~~ **After 4.1** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed). **Exception accepted** (owner, 22 Dec, ~~after 22:22Z~~ 22:23Z, to question 10: «Approve all 14 recommendations subject to the following conditions.»), after 4.1. The question put (22 Dec 22:22Z): «May these two wait until after 4.1? I recommend: yes. Showing a teacher that a learner has continued on another device. Resuming in one step after an account is restored.» This row is its first item. None of the conditions concerns question 10, not a pass and not green. Until then: the learner’s record does not say when the sitting was continued or who allowed it | ~~UNVERIFIED~~ EXCEPTION ACCEPTED | — |
| TP-32 | Where the device differs, the learner is shown where they were, when it was last saved, how many are answered, and that the other device stops saving | `docs/completion-4.1/THE-PLAN.md:1377, 1393-1399` | ABSENT: the screen asks «Lanjutkan di sini?» with none of these (`src/app/belajar/_components/LanjutkanDiSini.tsx:85-95`); its comment says the app cannot tell whether the device differs (`:6`); that this was accepted NOT ESTABLISHED **Words:** Daisy’s neutral form O-4, «no sentence says perangkat lain» (`A3-LAYAR-CHANGE-NOTE.md:49`); the rest of the row is with Daisy (Chief Architect, 22 Dec). **Approved for correction in S4** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed); UNVERIFIED until built and proven | ~~UNVERIFIED~~ FAIL | — |
| TP-33 | The recovery red cases are written first, and the three recovery journeys run | `docs/completion-4.1/THE-PLAN.md:1407-1409, 1447-1448` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| TP-34 | A generated draft is accepted, edited or deleted by an educator, and the database refuses submission while one is not | `docs/completion-4.1/THE-PLAN.md:1512-1516` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `C3W-T02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270122130000_a_generated_draft_is_kept_or_removed_before_it_is_submitted.sql:15`; `src/lib/hle.ts:3543` | UNVERIFIED | — |
| TP-35 | The author chooses how hard the drafts are: Mudah, Sedang or Sulit | `docs/completion-4.1/THE-PLAN.md:1586-1587` | ABSENT: the form has lesson, source, objectives, number and the rights box; no difficulty (`src/components/studio/DrafAi.tsx:125-182`) The builder said this openly to Daisy (`c3w-1-HANDOFF.md`, «For Daisy»); no decision found. AI drafting is not active; to the owner with TP-36 and TP-38 (Chief Architect). | ~~UNVERIFIED~~ FAIL | — |
| TP-36 | Source: this lesson’s text, another lesson of the package, or pasted text | `docs/completion-4.1/THE-PLAN.md:1500-1502, 1586` | PRESENT for a chosen lesson or pasted text `src/components/studio/DrafAi.tsx:148-149`; **another lesson of the package as the source: ABSENT** («is not built», `c3w-1-HANDOFF.md`, «For Daisy»); no decision found | ~~UNVERIFIED~~ FAIL | — |
| TP-37 | The reviewer sees how many of the questions were drafted with AI, and each card’s provenance | `docs/completion-4.1/THE-PLAN.md:1581` | PRESENT `src/app/studio/paket/[course]/page.tsx:404`, `:576` | UNVERIFIED | — |
| TP-38 | The provenance line stays readable in Bank Soal and «Riwayat soal» | `docs/completion-4.1/THE-PLAN.md:1582` | ABSENT: the provenance card is drawn on the package page only; `src/app/studio/bank/` does not read it No decision found. | ~~UNVERIFIED~~ FAIL | — |
| TP-39 | Limits per school and per educator, refused until set (as amended by ruling 39) | `docs/completion-4.1/THE-PLAN.md:1540-1543` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `C3W-C34`, `C3W-C35` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:69-85`; see AD1-28 | UNVERIFIED | — |
| TP-40 | The provider sits behind one server-only module; a repeated submit does not call it again | `docs/completion-4.1/THE-PLAN.md:1545-1547, 1560-1562` | ~~PRESENT for the repeated submit on the file’s own comment `supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:17`; the module NOT ESTABLISHED~~ ~~PRESENT (in part on the file’s own comment; those statements not read)~~ PRESENT as test `C3W-L01` (the same key makes no second attempt), `C3W-C38` (statement in `selftest/manifest.json`; body not read). The migration:: one module, `src/lib/ai/`, called from the staff drafting route only (`src/app/api/draf-ai/route.ts:4-6`); the repeated-submit half on the file’s own comment (`supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:17`) | UNVERIFIED | — |
| TP-41 | One supervised generation on staging with the real provider, its keys checked by an educator. **Open:** needs a qualified provider, and choosing one is deferred (owner, 22 Dec; C-46 to C-48); ~~whether it still binds 4.1 is not stated~~ proposed to the ~~owner~~ our own question, one list for one list «before AI drafting is switched on», with TP-35, TP-36, TP-38, CD-03 to CD-05 and the name check; open until the answer (Chief Architect, 22 Dec) | `docs/completion-4.1/THE-PLAN.md:1624, 1641-1642` | NOT ESTABLISHED | UNVERIFIED | Bob |
| TP-42 | The provider evaluation reports licensing and data handling, cost per accepted draft and rate limits. **Open:** the report on a provider, while choosing one is deferred (owner, 22 Dec; C-46 to C-48); ~~whether it still binds 4.1 is not stated~~ proposed to the ~~owner~~ our own question, one list for one list «before AI drafting is switched on», with TP-35, TP-36, TP-38, CD-03 to CD-05 and the name check; open until the answer (Chief Architect, 22 Dec) | `docs/completion-4.1/THE-PLAN.md:1668-1680` | NOT ESTABLISHED (see OD-15) | UNVERIFIED | Bob |
| TP-43 | Every database refusal code has a sentence in both languages, held by a test | `docs/completion-4.1/THE-PLAN.md:1740-1743` | NOT ESTABLISHED | UNVERIFIED | Daisy |
| TP-44 | A two-connection race on one draft edit, and a test of the platform admin deciding a professional-learning certificate review (F-3, F-4) | `docs/completion-4.1/THE-PLAN.md:1876-1877` | PRESENT as tests `selftest/c2w-f4.test.ts:2`, C2W-F3D in `selftest/manifest.json:7130`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-45 | Register: affected schools’ notice by email as well (F-5), focus on «Pindahkan penugasan» (F-6), the second listing after a revision (F-7) | `docs/completion-4.1/THE-PLAN.md:1878-1880` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| TP-46 | One candidate: register triaged, journeys extended, the full verification, Sharon and Daisy once each on that commit, the three 4.0 rendered checks, staging promotion with its checks | `docs/completion-4.1/THE-PLAN.md:1686-1697` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Second Eye |
| TP-47 | A fresh database equals the migrated staging database; a restore yields every scheduled job | `docs/completion-4.1/THE-PLAN.md:1897-1902` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Second Eye |
| TP-48 | Each educational statement of §8.2 is proven by a named test or journey on the candidate | `docs/completion-4.1/THE-PLAN.md:1904-1915` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| TP-49 | Sharon’s pass on the candidate: one permission boundary, the writer enumeration, the lock-order lint, no secret or behaviour trail, provenance and notes unreachable by learners, audit append-only | `docs/completion-4.1/THE-PLAN.md:1917-1922` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Sharon |
| TP-50 | Daisy’s pass on the candidate: every new screen at three widths, keyboard only; one vocabulary; school time; printed footer in monochrome; the human NVDA and TalkBack check | `docs/completion-4.1/THE-PLAN.md:1924-1928` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Daisy |
| TP-51 | Five integrated journeys run in one sitting on the candidate with no engineer’s help. **Changed since:** six journeys (ruling 16a; ZR-22) | `docs/completion-4.1/THE-PLAN.md:1930-1940` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Z-UX |
| TP-52 | The register of non-blocking findings is stated, with nothing an educator would meet as a defect in the five journeys. **Changed since:** six journeys (ruling 16a) | `docs/completion-4.1/THE-PLAN.md:1942-1945` | NOT ESTABLISHED | UNVERIFIED | Pete |
| TP-53 | Every act writes one audit row: who, when, what, the reason, before and after | `docs/completion-4.1/THE-PLAN.md:261` | NOT ESTABLISHED across all acts (`audit_write` is the one writer by THE PLAN §1.2) | UNVERIFIED | Second Eye |
| TP-54 | Every client-callable function has its registry row; grants and revokes are restated when it is replaced | `docs/completion-4.1/THE-PLAN.md:259-260` | NOT ESTABLISHED: a lint named `platform_schema_lint` exists; its rules were not read | UNVERIFIED | Sharon |
| TP-55 | All copy in one table, Indonesian and English; no raw server text on a screen | `docs/completion-4.1/THE-PLAN.md:264-266` | PRESENT in part: see W1-01 (two named exceptions) and C-92; platform-wide NOT ESTABLISHED | ~~UNVERIFIED~~ FAIL | Daisy |
| TP-56 | One general installer for every job; a restore checks every job it declares; no job is added outside it | `docs/completion-4.1/THE-PLAN.md:1726-1730` | PRESENT `supabase/migrations/20270116110000_every_scheduled_job_is_declared_once_installed_by_one_installer_and_checked.sql` (its name; statements not read); test `B1-R01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| TP-57 | One lock order, published as a lint | `docs/completion-4.1/THE-PLAN.md:1716-1724` | PRESENT as test `A2A-L01` with its declared exceptions (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| TP-58 | Checkpoint after A2: an emergency during an extended sitting, lifted, keeps the extension and the time | `docs/completion-4.1/THE-PLAN.md:1755` | NOT ESTABLISHED: `A2A-C707` runs extension acts after a lift, not in this order (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| TP-59 | Checkpoint after C2w: a key correction on an annotated question keeps its notes and changes none | `docs/completion-4.1/THE-PLAN.md:1756` | PRESENT as test `C2W-B4` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| TP-60 | Checkpoint after A3: recovery during an extension, after an emergency lift, and of a sitting whose assignment a correction moved | `docs/completion-4.1/THE-PLAN.md:1757` | NOT ESTABLISHED: no such test found by a search of `selftest/a3*.ts`. PoR-10 (a correction moves only assignments nobody has started) may leave the third case empty: the Chief Architect’s call | UNVERIFIED | — |
| TP-61 | Checkpoint after C3w: a generated, published question goes through sitting, report, key correction and note like any other | `docs/completion-4.1/THE-PLAN.md:1758` | PRESENT as test `C3W-C310` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| TP-62 | No batch backfills or rewrites evidence; added rows sit beside sealed content | `docs/completion-4.1/THE-PLAN.md:1761-1762` | NOT ESTABLISHED: every migration was not read for this | UNVERIFIED | Second Eye |
| TP-63 | A new audit action is named `domain.verb` and has words in the audit screen’s word file | `docs/completion-4.1/THE-PLAN.md:1713` | NOT ESTABLISHED for every action; the file is `src/lib/jejak-audit.ts` | UNVERIFIED | Second Eye |

#### Sharon’s nine emergency scenarios, test by test (TP-20)

All nine are required for A2’s acceptance (THE PLAN §5.3 H). The reviewer’s result on A2a’s last change (`A2A-CHANGE-C-RESULT-c04c088e.md`, 15 Nov) passes the code and lists no test beside each scenario. For every SC row not established, the test is Second Eye’s and the verdict Sharon’s.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| SC-01 | Scenario 1, the fence: decider, stop and marking interleaved in two sessions before, during and after the stop’s lock; removing the fence turns it red | `docs/completion-4.1/THE-PLAN.md:1023-1051` | **In part:** `A2A-F01` (who takes the fence), `A2A-C702` (every writer takes it), `A2A-K01` (the order stop, change, marking) (statement in `selftest/manifest.json`; body not read). The two-session interleave with the fence removed: NOT ESTABLISHED, no test found Searched again 23 Dec: none found. | UNVERIFIED | Sharon |
| SC-02 | Scenario 2: under a class stop, a head of department and the school admin are refused end, extend, resume, close and window change; the same acts succeed on an unaffected class | `docs/completion-4.1/THE-PLAN.md:1023-1051` | **NOT ESTABLISHED:** no test found that has this. `A2A-C720` and `A2A-C706` show refusals to a teacher and the school admin and of rescheduling (statement in `selftest/manifest.json`; body not read) Searched again 23 Dec: none found. | UNVERIFIED | Sharon |
| SC-03 | Scenario 3, late sync after the lift | `docs/completion-4.1/THE-PLAN.md:1023-1051` | PRESENT as test `A2A-C717`, B3 (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| SC-04 | Scenario 4, a window-timed sitting whose closing time passes during the stop | `docs/completion-4.1/THE-PLAN.md:1023-1051` | PRESENT as test `A2A-C717`, B4 (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| SC-05 | Scenario 5, a second stop before release; overlapping stops count from the earlier start | `docs/completion-4.1/THE-PLAN.md:1023-1051` | ~~PRESENT in part as test `A2A-C717`, B5 (the second stop); the overlapping case NOT ESTABLISHED (statement in `selftest/manifest.json`; body not read)~~ PRESENT as tests `A2A-C717`, B5 (the second stop), and `A2A-C711` (two overlapping stops credited as their union, once), `selftest/a2a-c-darurat.test.ts` (found by the reviewer; bodies read; not run by me). C711’s plants aim at the watermark, the marked sitting and the batch, none at the union itself. For the verification round: the reviewer judges whether the exact figure asserted is enough | UNVERIFIED | Sharon |
| SC-06 | Scenario 6, suspension during a stop | `docs/completion-4.1/THE-PLAN.md:1023-1051` | PRESENT as test `A2A-C717`, B6 (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| SC-07 | Scenario 7, a hand-in and an answer already past the gate when the stop commits are both kept | `docs/completion-4.1/THE-PLAN.md:1023-1051` | **NOT ESTABLISHED:** no test found by the manifest’s statements or a search of `selftest/` Searched again 23 Dec: none found. | UNVERIFIED | Sharon |
| SC-08 | Scenario 8, 50,000 affected sittings and one unaffected: ended on the first run, skipped count reported, fence wait and hook time measured | `docs/completion-4.1/THE-PLAN.md:1023-1051` | PRESENT as `selftest/a2a-skala.ts` with `.github/workflows/a2a-scale.yml`, and `A2A-C705` (statement in `selftest/manifest.json`; body not read); the hook’s cost is measured as the pending-credit read (`a2a-skala.ts:159-161`); a result on the final version NOT ESTABLISHED | UNVERIFIED | Sharon |
| SC-09 | Scenario 9, marking interrupted then lifted equals a clean run; stopping or lifting twice writes no second audit row | `docs/completion-4.1/THE-PLAN.md:1023-1051` | PRESENT as tests `A2A-K01`, `A2A-C716` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |

#### The six «Acceptance criteria» lists

Criteria no row carried:

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| AC-01 | Every sign-in path writes one event per attempt; none stores a secret | `docs/completion-4.1/THE-PLAN.md:486` | PRESENT as tests `B1-A01`, `B1-S01`, `B1-K01` (statement in `selftest/manifest.json`; body not read); a test that no column can take a secret NOT ESTABLISHED | UNVERIFIED | Sharon |
| AC-02 | Twelve months’ retention is proven by the aged-row test, and the purge is audited | `docs/completion-4.1/THE-PLAN.md:487` | PRESENT as test `B1-S03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AC-03 | The record’s readers are bounded exactly as the audit log’s are | `docs/completion-4.1/THE-PLAN.md:488` | PRESENT in part as tests `B1-S01`, `B1-L01` (statement in `selftest/manifest.json`; body not read); no statement says «exactly as the audit log» | UNVERIFIED | — |
| AC-04 | No existing identity or recovery test was restated except the four restore tests, each with a note | `docs/completion-4.1/THE-PLAN.md:489` | NOT ESTABLISHED: a claim about history, not checked | UNVERIFIED | Sharon |
| AC-05 | Class scope and emergency stop demonstrated at class, school and platform scope | `docs/completion-4.1/THE-PLAN.md:1116` | NOT ESTABLISHED: a demonstration owed on the final version | UNVERIFIED | Z-UX |
| AC-06 | Planned maintenance changes no sitting’s conditions | `docs/completion-4.1/THE-PLAN.md:1117` | PRESENT as test `M148-D01` for a running sitting that drains and is handed in (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AC-07 | Every time shown is in the reader’s school zone (the same fault as C-84) | `docs/completion-4.1/THE-PLAN.md:1119` | PRESENT in part `src/lib/zona-sekolah.ts:9`; **not met in one place already listed (C-84)**; a sweep of every time shown NOT ESTABLISHED | ~~UNVERIFIED~~ FAIL | Z-UX |
| AC-08 | Adding a note changes no existing score, result or report figure, proven by a before-and-after test | `docs/completion-4.1/THE-PLAN.md:1226` | PRESENT as test `C2W-B1` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AC-09 | Two devices can never both write, proven by the concurrency set | `docs/completion-4.1/THE-PLAN.md:1452` | A3-2 written in part; the missing cases under review | UNVERIFIED | — |
| AC-10 | The enumeration test shows no unguarded writer | `docs/completion-4.1/THE-PLAN.md:1454` | PRESENT as test `A3-E01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AC-11 | Provenance is kept for every generated question and no learner can read it, at the API or the database | `docs/completion-4.1/THE-PLAN.md:1647` | PRESENT as test `C3W-C32` for the reading (statement in `selftest/manifest.json`; body not read); «kept for every generated question» NOT ESTABLISHED by a named test | UNVERIFIED | Sharon |
| AC-12 | A failed generation creates nothing | `docs/completion-4.1/THE-PLAN.md:1648` | PRESENT by reading: drafts are written only after a good answer (`src/lib/ai/jalur.ts:182`; failures go to `ai_gagal`, `:175-177`); a test that asserts nothing was created NOT ESTABLISHED | UNVERIFIED | Second Eye |

Every criterion, and the row that carries it:

| Criterion (list · number) | Line | Carried by |
|---|---|---|
| §5.1 · 1 | 486 | AC-01 |
| §5.1 · 2 | 487 | AC-02, TP-04 |
| §5.1 · 3 | 488 | AC-03 |
| §5.1 · 4 | 489 | AC-04 |
| §5.1 · 5 | 490 | TP-46 (suite, CI, journeys); Sharon’s result review: the batch’s record, NOT ESTABLISHED here |
| §5.2 · 1 | 596 | TP-08, TP-02 |
| §5.2 · 2 | 597 | TP-09 |
| §5.2 · 3 | 598 | TP-50, TP-46 |
| §5.3 · 1 | 1116 | AC-05, TP-11 |
| §5.3 · 2 | 1117-1118 | AC-06, TP-13, TP-17, SC-01 to SC-09 |
| §5.3 · 3 | 1119 | AC-07, TP-21 |
| §5.3 · 4 | 1120 | TP-46; the two result reviews: NOT ESTABLISHED here |
| §5.4 · 1 | 1226 | AC-08 |
| §5.4 · 2 | 1227 | TP-26 |
| §5.4 · 3 | 1228 | TP-27, TP-46 |
| §5.5 · 1 | 1451 | TP-33 |
| §5.5 · 2 | 1452 | AC-09 |
| §5.5 · 3 | 1453 | TP-29 |
| §5.5 · 4 | 1454 | AC-10 |
| §5.5 · 5 | 1455 | TP-46; the two result reviews: NOT ESTABLISHED here |
| §5.6 · 1 | 1646 | TP-34 |
| §5.6 · 2 | 1647 | AC-11, TP-49 |
| §5.6 · 3 | 1648 | AC-12 |
| §5.6 · 4 | 1649 | TP-39 (tests `C3W-C34`, `C3W-C35`, statements read) |
| §5.6 · 5 | 1650 | TP-46; the two result reviews: NOT ESTABLISHED here |

#### Every numbered section of THE PLAN

| Section | Rows, or why it holds no requirement |
|---|---|
| §1.1 | none: the state of the platform on 11 Nov |
| §1.2 | none: a description of code already built |
| §1.3 | none: what each batch needs from an earlier one |
| §2 | the batches’ requirements are in §5; «Not in 4.1» is an exclusion list; print requests only, no export event: OD-14, TP-08 |
| §3 | none: order of work |
| §4 | TP-53, TP-54, TP-55; the test and review rules (4.5 to 4.9): TP-46, process |
| §4.1 | TP-01 |
| §5.1 | TP-02 to TP-07; AC-01 to AC-04 |
| §5.2 | TP-08 to TP-10; TP-02 |
| §5.3 | TP-11 to TP-24; SC-01 to SC-09; AC-05 to AC-07 |
| §5.4 | TP-25 to TP-27; AC-08 |
| §5.5 | TP-28 to TP-33; AC-09, AC-10 |
| §5.6 | TP-34 to TP-41; AC-11, AC-12 |
| §5.7 | TP-42 |
| §5.8 | TP-46 |
| §6.1 | TP-63; the rest describes which batch adds which column |
| §6.2 | TP-57 |
| §6.3 | TP-56, TP-07 |
| §6.4 | none for 4.1’s product: migration order, and what a promotion of AI drafting would need (TP-41) |
| §6.5 | TP-43 |
| §6.6 | TP-58 to TP-61; after B1: TP-56; after B2: TP-08 |
| §6.7 | TP-62 |
| §7.1, §7.2 | none new: settled questions, carried by the OD rows and by §5 |
| §7.3 | the rulings, built through §5: D-1 TP-13, TP-17; O1 TP-15; M-1 TP-16; D-2 TP-28; D-3 TP-28; D-4 TP-08; D-5 AD1-26; D-6 TP-39; D-7, D-8, M-2 TP-42; M-3 an exclusion |
| §7.4 | none: no contradiction open |
| §7.5 | none new: observations (N-7: TP-21; N-11: TP-45) |
| §7.6 | who reviews what; the result passes are TP-49, TP-50 |
| §7.7 | F-1 AD1-01; F-3, F-4 TP-44; F-5 to F-7 TP-45; F-8 TP-07; F-2 no work in 4.1 |
| §8.1 to §8.6 | TP-47 to TP-52 |

### Execution plan (all 82 lines)

Not entered: the sequence and effort, and how a batch runs (held by OD-29 to OD-33 and TP rows).

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| EP-01 | Each school and the platform keep their last administrator; an expiring role warns and can be renewed (B0) | `docs/completion-4.1/EXECUTION-PLAN.md:27` | PRESENT `src/app/konfigurasi/page.tsx:483`; `src/app/konfigurasi/actions.ts:302`; see OD-25 | UNVERIFIED | — |
| EP-02 | The non-blocking findings carried from 4.0, A1 and C1w are taken with their batch or deferred to a named phase | `docs/completion-4.1/EXECUTION-PLAN.md:61-76` | NOT ESTABLISHED here; the readiness tracker records their triage (ZR rows) | UNVERIFIED | Pete |
| EP-03 | Three 4.0 rendered checks are performed before the next human acceptance: a night-issued certificate’s date, the integrity count line, «Materi tanpa judul». ~~**Open:** ruling 71 moved the next human acceptance to after 5.0; whether these checks still bind 4.1 is not stated~~ **They bind 4.1** (Chief Architect, 22 Dec): the owner’s acceptance of 4.1 is a human acceptance; the walker does the three looks on the final version. ZR-07 is the same item | `docs/completion-4.1/EXECUTION-PLAN.md:78-82` | NOT ESTABLISHED | UNVERIFIED | Z-UX |

### System integrity at every batch (all 113 lines)

These ask for evidence about how each batch was done; none of them is a feature.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| SI-01 | Each batch’s completion page carries the cross-module inventory: every interface, how checked, evidence, limitation | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:35-45` | NOT ESTABLISHED: the batch pages are not yet read Read 23 Dec: of the batch completion pages dated 11 Nov or later, `A3`, `A2B` and `C2W` have no cross-module inventory section and `A2A` has only a planned one. One reader; not agreed. 23 Dec: the Chief Architect read it too. The `A1`, `B0` and `C1W` pages were last written 10 Nov 21:33Z, before the rule was recorded (11 Nov 21:09Z), and it did not bind them. The row closes only when the missing evidence has been run. | ~~UNVERIFIED~~ FAIL | Pete |
| SI-02 | Each new read or write has an allowed and a refused case per role, one cross-school denial, and a person at two schools where a person is involved | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:23` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SI-03 | Every screen, report, export or job showing a result, misconception, remediation or certificate reads the evidence in force through one accessor | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:24` | NOT ESTABLISHED as a whole; PRESENT for the result summary `supabase/migrations/20270128160000_one_rule_for_the_result_in_force.sql:29-37` | UNVERIFIED | Sharon |
| SI-04 | Each batch’s journey from §8.5 ran on the candidate, by the roles who would do it | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:26, 110-112` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| SI-05 | The listed lifecycle transitions are each tested or given a reason they do not apply | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:47-51` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SI-06 | Each consequential action states its next state: kind, work in progress, history, people, reversal, permission and audit | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:54-64` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| SI-07 | Both reviewers’ verdicts name the same commit | `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md:112` | NOT ESTABLISHED | UNVERIFIED | Sharon |

### Readiness tracker: the items it approves for 4.1 (all 169 lines)

Not entered: items it sends to 4.2 or 4.5 or to the rationalisation work. It closes against `closure/Z-READINESS-CLOSURE-TABLE.md`, not yet read.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| ZR-01 | A Studio refusal draws one main region, not two (X-1) | `docs/completion-4.1/Z-READINESS.md:29` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| ZR-02 | The six sub-pages of a learner’s chapter check that the chapter is the learner’s own (X-2) | `docs/completion-4.1/Z-READINESS.md:30` | ~~NOT ESTABLISHED: three answer «not found» and two redirect on the chapter’s state; ownership of the id not traced~~ traced by reading, not walked: all six pages (the reviewer, as relayed by the Chief Architect, 22 Dec) | UNVERIFIED | Sharon |
| ZR-03 | An unknown and a forbidden correction id get one answer (X-3) | `docs/completion-4.1/Z-READINESS.md:31` | PRESENT `src/app/studio/tinjau/kunci/[koreksi]/page.tsx:53` | UNVERIFIED | — |
| ZR-04 | Every Konfigurasi sub-page shows the index’s navigation with the current page marked; an unknown staff person gets the neutral refusal (X-4, N-9) | `docs/completion-4.1/Z-READINESS.md:32` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| ZR-05 | «Siapa» stacks its rows below 640 px and does not overflow at phone width (R-11) | `docs/completion-4.1/Z-READINESS.md:33` | PRESENT in that the page uses the shared collection `src/app/mengajar/[kelas]/siapa/page.tsx:10`; rendered NOT ESTABLISHED | UNVERIFIED | Z-UX |
| ZR-06 | Two wording strings, N-1 and N-2 | `docs/completion-4.1/Z-READINESS.md:34` | NOT ESTABLISHED | UNVERIFIED | Daisy |
| ZR-07 | The three 4.0 rendered checks are done before the walkthrough (R-13). ~~**Open:** ruling 71 moved the walkthrough to after 5.0; whether these checks still bind 4.1 is not stated~~ The same three looks as EP-03, which carries them (Chief Architect, 22 Dec) | `docs/completion-4.1/Z-READINESS.md:35, 165-167` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| ZR-08 | Readers of a multi-answer response read every option chosen (D-1, seven readers) | `docs/completion-4.1/Z-READINESS.md:38` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `Z-D1-02` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270123100000_a_multi_answer_response_is_read_as_every_option_chosen.sql` | UNVERIFIED | — |
| ZR-09 | The pass mark has a floor of 1 to 100 (K-07) | `docs/completion-4.1/Z-READINESS.md:39-42` | PRESENT `supabase/migrations/20270123120000_a_pass_mark_has_a_floor.sql:19` | UNVERIFIED | — |
| ZR-10 | One verdict for one fact across every consumer (K-01, K-05); «Sudah kuat» (K-02); a test that saving keeps every other setting (S-01) | `docs/completion-4.1/Z-READINESS.md:39-46` | PRESENT for S-01 as test Z-S01 `selftest/manifest.json:7305`; the one verdict NOT ESTABLISHED (see C-82 for «Sudah kuat») | UNVERIFIED | Z-UX |
| ZR-11 | Sign-in identifiers: the reopening form asks for email or username; a PINTAR ID matches however typed; the sign-in field suits both (R-27) | `docs/completion-4.1/Z-READINESS.md:47-58` | PRESENT `src/lib/hle.ts:7546`; `supabase/migrations/20270123160000_a_reopening_request_finds_the_pintar_id_however_it_was_typed.sql:9`; `src/components/masuk/LayarMasuk.tsx:411` | UNVERIFIED | — |
| ZR-12 | Submit feedback and no double submit, a 44 px context chooser, four «Simpan» labels (R-26) | `docs/completion-4.1/Z-READINESS.md:60` | ~~PRESENT for the chooser’s size on the file’s own comment~~ PRESENT for the chooser’s size, the rule read (a 44 px hit area) `src/app/experience.css:3648-3660`; the rest NOT ESTABLISHED | UNVERIFIED | Z-UX |
| ZR-13 | A transfer whose source enrolment closed is refused by name, never with a raw database error (R-24) | `docs/completion-4.1/Z-READINESS.md:62` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `Z-V5-01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270123150000_a_transfer_whose_source_enrolment_closed_is_refused_by_name.sql:4` | UNVERIFIED | — |
| ZR-14 | The after-promotion script checks suspension on every request (R-25) | `docs/completion-4.1/Z-READINESS.md:61` | PRESENT as `scripts/release/after-promotion/v6-pre-request.sql` (the file’s presence) | UNVERIFIED | — |
| ZR-15 | The result summary shows the latest finished Uji Penguasaan whatever later sitting is begun or ended (R-22) | `docs/completion-4.1/Z-READINESS.md:64` | PRESENT `supabase/migrations/20270128160000_one_rule_for_the_result_in_force.sql:29-37` | UNVERIFIED | — |
| ZR-16 | A certifying sitting offers no help, and a certifying result shows counts only (R-21) | `docs/completion-4.1/Z-READINESS.md:65` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT for no help as test `D2R-D01` (statement in the manifest); that the result shows counts only is **described, not read**: `supabase/migrations/20270124100000_a_certifying_sitting_offers_no_help_and_discloses_counts_only.sql` | UNVERIFIED | — |
| ZR-17 | Recovery screens: waiting is not drawn as an error; the title reads «Uji Penguasaan · {bab}» (R-20) | `docs/completion-4.1/Z-READINESS.md:66` | PRESENT `src/app/belajar/_components/LanjutkanDiSini.tsx:111-114`; `PermukaanAsesmen.tsx:120` | UNVERIFIED | — |
| ZR-18 | The anonymous feedback round is hidden until reviewed; nothing deleted (R-17) | `docs/completion-4.1/Z-READINESS.md:68` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `Z-D6-01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270123140000_the_anonymous_feedback_round_is_dark.sql:1-8` | UNVERIFIED | — |
| ZR-19 | Certificate conditions before the first real certificate (R-18, a batch after Z) | `docs/completion-4.1/Z-READINESS.md:69` | NOT ESTABLISHED: its specification is not yet read Read 23 Dec: the batch after Z is D2-R (`D2-CERTIFICATE-CONDITIONS-SPEC.md` §6); its migration `20270124100000` and `D2R-*` tests are on `main` (bodies not read). | UNVERIFIED | Sharon |
| ZR-20 | A departed learner can neither start, resume, answer nor submit by address (R-1) | `docs/completion-4.1/Z-READINESS.md:132, 150-155` | PRESENT as test `selftest/ciwaste.test.ts:272`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| ZR-21 | The external-AI guide and prompts are ready for the walkthrough | `docs/completion-4.1/Z-READINESS.md:75` | PRESENT `docs/onboarding/PANDUAN-AI-SENDIRI.md` (the file’s presence; its content not read) | UNVERIFIED | — |
| ZR-22 | Six integrated journeys on the candidate | `docs/completion-4.1/Z-READINESS.md:76` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Z-UX |

### Owner rulings 1 to 117 (all 315 lines)

Read by Pete line by line; the earlier section below was sorted by a helper. Entered here: what asks something of the product and no row above holds. Rulings on how work was run, one-off authorisations and later-milestone rulings are not entered.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| RU-01 | No invitation or activation message while a person is suspended or closed, and nothing in the answer reveals it (ruling 20) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:57` | NOT ESTABLISHED | UNVERIFIED | Sharon |
| RU-02 | The two-connection race test for an anonymised person passes before acceptance (ruling 23) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:60` | PRESENT as `selftest/l1f4-balapan.test.ts`; its result on the candidate NOT ESTABLISHED | UNVERIFIED | Sharon |
| RU-03 | After a key correction Studio marks the corrected revision; an urgent correction is never delayed (ruling 27) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:74` | PRESENT that the package page reads the last correction `src/app/studio/paket/[course]/page.tsx:225`; the mark as drawn NOT ESTABLISHED | UNVERIFIED | Z-UX |
| RU-04 | An empty explanation is allowed only where a two-person correction withdrew it, held by the database (ruling 28) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:75` | ~~PRESENT (on the file’s own comment; the statements not read)~~ **Described, not read** (the migration’s own comment) (the withdrawal is test `F13-K16`; that the database itself holds it is described only): `supabase/migrations/20270117140000_a_key_correction_withdraws_the_explanations_it_makes_stale.sql:1-8` | UNVERIFIED | — |
| RU-05 | AI attempts, retries, failures and abandoned reservations are accounted safely; bookkeeping never consumes an allowance for good (ruling 39) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:96` | NOT ESTABLISHED (see AD1-28) | UNVERIFIED | Sharon |
| RU-06 | A recovery during a class-scoped planned window follows the agreed rule, keeping deadline, answers and attempt count (ruling 42) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:99` | PRESENT as a test `selftest/manifest.json:7282`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| RU-07 | Learners do not interact with the AI provider (ruling 44) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:101` | PRESENT in that the one provider module is called from the staff drafting route only `src/app/api/draf-ai/route.ts:4-6` | UNVERIFIED | — |
| RU-08 | Attempt limits count across published versions; version history is kept; any exceptional reset needs explicit authorisation (ruling 46) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:103` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `A3-LN1`, `A3-PG1` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270121210000_attempts_count_across_an_assessments_versions.sql:1-18`; nothing resets an attempt | UNVERIFIED | — |
| RU-09 | The certificate is titled «Sertifikat» and names the Materi Pembelajaran and the passing criteria (ruling 59) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:116` | PRESENT `src/lib/hle.ts:4360`, `src/lib/hle.ts:5098` | UNVERIFIED | — |
| RU-10 | «Predikat» is off the certificate and the public check; the check names no material (ruling 59, O-2, O-3) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:116` | PRESENT in that no screen draws the label `sertifikat.predikat`; the public read `supabase/migrations/20270124100000_a_certifying_sitting_offers_no_help_and_discloses_counts_only.sql` (on its comment) | UNVERIFIED | — |
| RU-11 | The attempt number shows to the learner and authorised staff, never on the certificate or the public check (ruling 59, O-1) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:116` | PRESENT `src/app/belajar/[tugas]/hasil/page.tsx:177-180`; absence on the certificate and public check by reading their components | UNVERIFIED | — |
| RU-12 | Reading before Uji Penguasaan is advised, not required (ruling 59, O-6) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:116` | NOT ESTABLISHED | UNVERIFIED | Z-UX |
| RU-13 | After a certifying assessment a learner sees counts and no per-question correctness, key or explanation, on every learner route including print and the API (rulings 74, 74a) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:133-160` | PRESENT for the result page `src/app/belajar/[tugas]/hasil/page.tsx:109`; every route, print and the API NOT ESTABLISHED | UNVERIFIED | Sharon |
| RU-14 | A certifying result names what still needs learning where the evidence supports it, and otherwise advises revisiting (rulings 74a, 74b) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:135-160` | PRESENT `src/lib/hasil-belajar.ts:112`; `src/components/siklus/HasilBersertifikasi.tsx`; see C-49 | UNVERIFIED | — |
| RU-15 | No percentages or Pemetaan Awal comparison on a learner’s certifying results, the list and its print included; counts and verdict stay (ruling 91) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:262` | PRESENT `src/components/siklus/HasilBersertifikasi.tsx` (no percentage formatting); `src/app/belajar/hasil/page.tsx` formats none; the print NOT ESTABLISHED | UNVERIFIED | Z-UX |
| RU-16 | The public check never implies validity while a certificate is under review (ruling 78, K-05) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:211-218` | PRESENT `src/app/verifikasi/[token]/page.tsx:132` | UNVERIFIED | — |
| RU-17 | While a retake is open the latest finished result stays visible and the open attempt is said separately (ruling 81) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:240-250` | PRESENT `src/lib/hle.ts:8633`, `src/lib/hle.ts:8635`; `src/app/belajar/[tugas]/hasil/page.tsx:175-182` | UNVERIFIED | — |
| RU-18 | AI drafts stay single-answer (ruling 81) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:240-250` | PRESENT `src/lib/ai/kontrak.ts:8` | UNVERIFIED | — |
| RU-19 | No response time is promised on a problem report (ruling 90 A) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:259` | PRESENT `src/lib/hle.ts:5724`, `src/lib/hle.ts:5725` | UNVERIFIED | — |
| RU-20 | PINTAR says the original passing result, the recalculated result and the certificate’s current validity as three distinct facts (ruling 96) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:267` | PRESENT `src/lib/hle.ts:5156`, `src/lib/hle.ts:5157`, `src/lib/hle.ts:5165`; every place they are owed NOT ESTABLISHED | UNVERIFIED | Z-UX |
| RU-21 | A review cannot confirm a result that no longer passes, and the public check reads valid only while it passes (ruling 97) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:268` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `CI1-S01`, `CI1-V01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270125100000_a_now_failing_result_is_never_confirmed_or_read_valid.sql:9-24` | UNVERIFIED | — |
| RU-22 | Reinstatement and reopening demand fresh credentials; old ones and old sessions stay invalid (ruling 100) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:271` | PRESENT `supabase/migrations/20270126100000_a_locked_account_reads_as_any_wrong_password.sql:122`; sessions NOT ESTABLISHED | UNVERIFIED | Sharon |
| RU-23 | «Cetak» prints only the certificate the page showed (ruling 110) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:281` | PRESENT `src/components/sertifikat/AksiCetak.tsx:36` | UNVERIFIED | — |
| RU-24 | A non-score failure shows the count with no verdict word (ruling 112); an inherited review line and «Sertifikat ini berlaku» never show where they are untrue (113, 114) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:283-285` | NOT ESTABLISHED | UNVERIFIED | Daisy |

### Plan of record (all 5,105 lines)

Read by Pete line by line on 22 Dec. ~~Lines 1 to 644 are not yet read, so the source stays open.~~ Lines 1 to 644 (November) were read the same day, and gave PoR-22 and PoR-23. Already stated by rows, from those lines: a fresh credential after reinstatement (RU-22); «Cetak» prints only what is shown (RU-23); no verdict word where the score does not explain it (RU-24); «kamu» (K1); a screen’s rules enforced by the database (T-10). Entered here: owner decisions and approved changes of scope that ask something of the product or its verification, and that no row above states. Not entered: how the work was run, one-off authorisations, and conditions a batch closed before it merged. Ids begin «PoR-» so that they are not taken for the readiness register’s PR- items.

Already stated by a row, so referenced and not entered twice: question counts exclude open sittings (D-02); the owner question on learner answers (D-05); the finding to be reassessed at closure (D-06); operating policies and the safeguarding contact (D-07); silent loss of tests (D-01); narrowed reading of learner answers, randomisation proofs, primary-school wording, page language, database messages kept out of logs, identifier scan (the unit rows P1, F1, K1, S2a, L1, L2, Guard unit); the design decisions of 17 Dec (S2b-04 to S2b-09, S2b-13, S3a-05, S3b-01, S3b-02, S3b-05); the fresh reader and the retrospective (verification sheet, sections J and K).

Placed after 4.1 by these entries, so not rows: the wider design refinement and «Lewati»; further hardening of question order with PINTAR Paper; the two follow-ups on the teacher’s view of a certifying sitting; one teacher-tour line; a school-level field for «kamu»; test isolation; a dedicated verification engineer; narrowing the permission catalogue for leaders.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| PoR-01 | Within the attempt limit a learner retakes a certifying assessment without a teacher’s approval until passing; no voluntary retake after a pass; materials and practice stay open; the database and the screens both hold it (L-166, 2 Dec) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:933`; `docs/completion-4.1/ACTIVE-GOVERNANCE.md:149` | PRESENT `supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql:136`; test ARC-L1663 `selftest/manifest.json:4388` | UNVERIFIED | — |
| PoR-02 | Whether «no retake after a pass» follows the sealed result or a lower recalculated one: a question put to the owner on 2 Dec (O-322-1) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:963` | ~~NOT ESTABLISHED: no answer found in the record;~~ The build follows the sealed result. ~~Needs the owner’s answer or a recorded drop~~ **Asked 2 Dec, not followed up** (the Chief Architect’s statement, 22 Dec: theirs; no answer found by them either). ~~To the owner.~~ **Answered** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed): no retake after a pass; the new requirement for a result that becomes failing on recalculation is OW-07. OW-07 carries it (23 Dec). | UNVERIFIED | — |
| PoR-03 | Responsibility in several schools never becomes access across schools (waiting decisions) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1074` | PRESENT as a test with a planted fault, ARD-D05 `selftest/manifest.json:8650`; seen to fail NOT ESTABLISHED | UNVERIFIED | Sharon |
| PoR-04 | Every waiting count above zero has an understandable way to the decisions it counts, where permissions allow | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1085` | PRESENT `src/components/menunggu/MenungguAnda.tsx:58`; tests ARD-A10, ARD-A11 `selftest/manifest.json:8666`, `selftest/manifest.json:8671` | UNVERIFIED | — |
| PoR-05 | A mixed-test cell on the class and school grid never shows a combined percentage | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1167` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `ARD2-D01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270130110000_a_class_figure_says_which_test_and_when_it_was_earned.sql:1-16`; test ARD2-D01 `selftest/manifest.json:8766` | UNVERIFIED | — |
| PoR-06 | Different versions or assessment periods can be told apart on that grid, with no implied comparison | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1168` | PRESENT as tests (13 keys with versions and dates; the rendered grid) `selftest/manifest.json:8814`, `selftest/manifest.json:8873` | UNVERIFIED | — |
| PoR-07 | An unidentified topic stays unidentified; it is never matched through a code, at class or school level | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1169`, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1226` | PRESENT as tests with planted faults `selftest/manifest.json:8808`, `selftest/manifest.json:8862` | UNVERIFIED | — |
| PoR-08 | School figures may pool classes and never tests; privacy suppression comes before every other disclosure | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1222-1226` | PRESENT as tests `selftest/manifest.json:8844`, `selftest/manifest.json:8850` | UNVERIFIED | — |
| PoR-09 | A chapter figure never combines more than one test (AR-D3). The average across different chapters was left for 4.1 on 7 Dec; the owner’s later decisions of 22 Dec govern it (D-14) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2081`, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2430` | ~~PRESENT (on the file’s own comment; the statements not read)~~ PRESENT as test `ARD3-D01` (statement in `selftest/manifest.json`; body not read). The migration: `supabase/migrations/20270130120000_a_chapter_figure_never_combines_more_than_one_test.sql:1-12`; test ARD3-D01 `selftest/manifest.json:8906` | UNVERIFIED | — |
| PoR-10 | A confirmed key correction moves only assignments nobody has started; every sitting in every class is scored with the corrected key | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2435-2436` | PRESENT `supabase/migrations/20270131100000_a_started_class_stays_on_its_test_when_a_key_is_corrected.sql:34`; tests KC1-D01 to D06 `selftest/manifest.json:9110` | UNVERIFIED | — |
| PoR-11 | The line saying why a control is held is tied to the control for a screen reader; a control that must stay reachable by keyboard says it is disabled without leaving the order (placed 8 Dec) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2513` | PRESENT for the tie `src/components/AlasanNonaktif.tsx:4-6`, used as `src/app/studio/paket/[course]/page.tsx:799`; the keyboard case is C-39 | UNVERIFIED | — |
| PoR-12 | A head of department reports a wrong key inside their own appointment only, from a page they can reach, sees the outcome, and reads no learner data to do it (mandatory for 4.1) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:3215-3222` | PRESENT `src/app/pimpinan/[simpul]/soal/page.tsx`; `supabase/migrations/20270201100000_a_head_of_department_reports_a_wrong_key_within_their_own_department.sql:1-15`; test E7B-D01 `selftest/manifest.json:6229` | UNVERIFIED | — |
| PoR-13 | What one person typed and the tab kept never appears for another account on a shared device | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4697` | PRESENT `src/lib/isian.ts:140`, `src/components/SimpanIsian.tsx:17`; test S1-I01 `selftest/manifest.json:9743` (reads the source; the walk not re-run) | UNVERIFIED | — |
| PoR-14 | The author’s journey in Studio: an accepted AI draft is confirmed once; a refused form is corrected and resent with what the author needs kept and nothing sensitive in the response; both languages | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4629` | PRESENT as tests: the accepted-draft line S1-A01, refusals S1-F01 and S1-T02, nothing typed returned S1-A02, languages S1-L01 (`selftest/manifest.json:9713`, `9723`, `9738`, `9753`, `9708`); «once» and the whole journey on the final version NOT ESTABLISHED | UNVERIFIED | Z-UX |
| PoR-15 | S4 accounts for every route: each of the 11 route decisions with its evidence or «not verified», the account-card call on both `/akun` and the set-up wizard, the cross-unit journeys, and the exemptions that stay said plainly | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4633`; `S4-UNIT-SPEC.md` §E (branch `claude/gracious-lamport-0m1qjr` at `fcd8b6438`) | NOT ESTABLISHED: S4 is not built. Two walks were named open there (the wizard’s account card; the report page as a non-staff reader sees it) | UNVERIFIED | Z-UX |
| PoR-16 | Where a figure is missing, the page says why, wherever that reason may be shown | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:5042` | NOT ESTABLISHED across pages; C-69 is one page that promises reasons and gives none | UNVERIFIED | Z-UX |
| PoR-17 | Design Rules Version 1 is built, verified and documented across PINTAR before 4.1 closes, with no review annotations in production, existing functions and navigation kept, and desktop, mobile, accessibility and both languages checked | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:5056` | NOT ESTABLISHED: S4 is not built. S2b-20 covers S2b only; the design table holds the known gaps | UNVERIFIED | Pete |
| PoR-18 | Giving a package to a class is worded «menyediakan / disediakan», with no per-key exception (W214) | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:5104` | PRESENT as a test with a planted fault `selftest/aturan.test.ts:355-364` | UNVERIFIED | — |
| PoR-19 | The production release note tells the owner that approved packages have no content-check run (57 on staging), and that approving one again needs the author’s re-check or a send-back | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2695` | ABSENT from `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` (no row found by searching its text; no other release note looked at) **Entered in the register as PR-29** on this branch (Chief Architect, 22 Dec); not on main until a docs pull request. | ~~UNVERIFIED~~ FAIL | — |
| PoR-20 | Items carried to the owner’s list on 11 Dec are on the list of work after 4.1, or closed | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:3074`, `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:3124` | ~~NOT ESTABLISHED~~ six items read; two entered as C-rows; the rest under review | UNVERIFIED | Sharon |
| PoR-21 | The CI port fault CI-W54322 stays open until the diagnostic shows what holds the port and a correction is tied to it; later green runs do not close it | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4668` | PRESENT as open in `docs/knowledge-base/F-dev-verification.md:83`; it is carried into the closure record | UNVERIFIED | — |
| PoR-22 | Audit 79 ends with one consolidated closure report: findings and dispositions, causes and resolutions, CI-1 and CI-2, independent verification, what is outstanding, why earlier verification missed the significant findings, and lessons (ruling 99) (the Chief Architect’s, due at closure) | `docs/completion-4.1/OWNER-RULINGS-4.1.md:270`; `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:23` | ABSENT: no `docs/post-4.1/AUDIT-79-CLOSURE-REPORT.md` on main; it is due at closure **The Chief Architect’s to write** (22 Dec), from the records that exist; on the verification sheet as L13, not done. | ~~UNVERIFIED~~ FAIL | — |
| PoR-23 | Four reviewer’s notes placed into later units on 30 Nov: the readiness row’s «tempatkan di Pindah» shortens the section’s name; the learner’s bar takes three rows at 320; the import preview’s «Peran» block; a doubled search line | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:557`; `ARB-KATA.md:507` (branch `ux-1/daisy-experience`) | The words are unchanged `src/lib/hle.ts:5453`; the three layout notes NOT ESTABLISHED **On the verification sheet as ZL-1 to ZL-4**, one look each by Z-UX in the final captures (Chief Architect, 22 Dec). | UNVERIFIED | — |

### Active governance (all 327 lines)

Entered: the product commitments (§5) and the dated owner decisions (§7) that no row above carried. Not entered: who decides and the owner’s gates (§1, §2); safety and engineering rules (§3, §4), which bind the work and are not product requirements; scope, roadmap and after-4.1 items (§6, §7); the operational policies, which belong to the readiness register.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| GV-01 | Class cards are for learners only: staff, or anyone who ever held a staff role, never get one | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:140` | PRESENT as tests `F23-C01`, `F23-C02`, `L155-D02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| GV-02 | A teacher never learns why a sitting was set aside | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:141` | PRESENT for the screens’ words as test `L134-S01` (statement in `selftest/manifest.json`; body not read); that no read returns the reason NOT ESTABLISHED | UNVERIFIED | Sharon |
| GV-03 | The same NIS in the same school is the same person and is never merged by itself; a NIS is shown only to the school’s intake and admin staff | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:142` | PRESENT for the matching as tests `L127-D01`, `L127-D02` (statement in `selftest/manifest.json`; body not read); who may see it NOT ESTABLISHED | UNVERIFIED | Sharon |
| GV-04 | No invitation is sent while an account is suspended; fresh credentials after reinstatement | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:136` | PRESENT for fresh credentials as test `F38-A03` (statement in `selftest/manifest.json`; body not read); no invitation while suspended: NOT ESTABLISHED, no test found by that wording | UNVERIFIED | Sharon |
| GV-05 | Accountability views never imply completeness when recording failed | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:155` | PRESENT in part as test `B1-A02` (failures are counted and the health read reports them; statement in `selftest/manifest.json`; body not read); that the reader’s screen says so NOT ESTABLISHED | UNVERIFIED | Sharon |
| GV-06 | A missing figure says what will make it appear and is never shown as zero | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:160` | PRESENT for the report figures as test `DAISY-07-LAPORAN-01` (statement in `selftest/manifest.json`; body not read); «never zero» everywhere NOT ESTABLISHED | UNVERIFIED | — |
| GV-07 | Learners are compared only with their own earlier results: no ranking, no cheering, advice labelled as advice | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:161` | PRESENT for management and teacher copy as tests `UX1-PIMPINAN-KATA-01`, `UX1-AJAR-KATA-01` (statement in `selftest/manifest.json`; body not read); learner screens NOT ESTABLISHED | UNVERIFIED | Daisy |
| GV-08 | People are told what changed their situation (an ending, a recalculation, an approved retake), however little may be said | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:162` | NOT ESTABLISHED: each of the three events was not traced to what the person sees. Walker’s work | UNVERIFIED | — |
| GV-09 | Screens work at 320 px, by keyboard, with a screen reader, in both languages and with reduced motion | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:163` | NOT ESTABLISHED platform-wide: owed by the walker on the final version | UNVERIFIED | — |
| GV-10 | Paper follows the certificate’s issued language; the chrome follows the viewer | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:164` | PRESENT as tests `PENUTUPAN-S01`, `F20-S01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| GV-11 | Windows 10 is the minimum and no particular browser is required | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:174` | NOT ESTABLISHED: nothing run on that system | UNVERIFIED | Bob |
| GV-12 | A learner’s score reads as one aggregate, at most one bar, no per-question boxes; each pass condition has a text status | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:243` | NOT ESTABLISHED by this reading | UNVERIFIED | Z-UX |
| GV-13 | A school administrator keeps reading their own school’s aggregate report | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:245` | PRESENT as test `DAISY-07-LAPORAN-02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| GV-14 | Database and sign-in messages are logged through the one shared helper, held by an app-wide test with an empty allow-list | `docs/completion-4.1/ACTIVE-GOVERNANCE.md:235` | PRESENT as tests `L1-A01`, `L1-A02` (statement in `selftest/manifest.json`; body not read); the empty allow-list NOT ESTABLISHED | UNVERIFIED | Sharon |

### Production readiness register (all 181 lines)

Entered: what it asks of 4.1’s product. Its other rows are conditions for production and for the first use: they stay in the register, under the owner, and are no part of this count (PR-22: its fix is AD1-02; PR-23: in `LEDGER-TABLE.md`, L-112). Its recovery and monitoring rows are held in the restricted repository.

| Id | Requirement as approved | Source (file:line) | What main shows | Status |
|---|---|---|---|---|
| RG-01 | Every refusal of an AI request is recorded with its reason (PR-24) | `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md:59` | PRESENT as tests `L126-D01`, `L126-S01` (statement in `selftest/manifest.json`; body not read); the register still says «Not met» Read 23 Dec: migration `20270128100000` records a code for every refusal and constrains it, and the reviewer’s `ARB-PREBUILD.md` reads «L-126 is MET». The register’s «Not met» is the one that is out of date. | UNVERIFIED |
| RG-02 | No screen promises a response time: the two «Laporkan masalah» lines are softened (ruling 90) | `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md:174-181` | PRESENT as test `D2R-L01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |

### The AR-79 correction plan (all 355 lines)

Its findings L-1 to L-160 are in `LEDGER-TABLE.md`. Entered here: what the plan adds beyond a finding. O-1 to O-3 are already C-10, S3b-07 to S3b-09 and C-11. Not entered: the order, unit cuts and acceptance routine (§2a, §2b, §4), and §3’s placements, which the ledger table carries.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| AR-01 | R-1: the chapter shown under «Langkah berikutnya» keeps only its title and one status line in the list below | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:39` | PRESENT as test `ARC-C302` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AR-02 | R-2: each running assessment is listed once on the teacher’s pages, its date labelled with «ditutup» | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:40, 139` | PRESENT for the label `src/lib/berjalan-tampil.ts:21`; «listed once» NOT ESTABLISHED | UNVERIFIED | Z-UX |
| AR-03 | R-3: empty sections on the leader’s and Dekan’s pages are short; no figure, threshold or withheld reason moves | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:41, 183` | NOT ESTABLISHED: no test or before-and-after record found by that name | ~~UNVERIFIED~~ FAIL | Z-UX |
| AR-04 | The learner’s top bar at 320 px is checked and no longer takes about a third of the screen | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:42, 190` | NOT ESTABLISHED: walker’s work on the final version | UNVERIFIED | — |
| AR-05 | Under review, «Periksa keaslian» no longer says the certificate is still valid | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:63` | PRESENT `src/lib/hle.ts:5141` | UNVERIFIED | — |
| AR-06 | After a recalculation the holder, the administrator and the public check agree; after a reissue «Lihat sertifikat» opens the new one | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:66-68` | PRESENT as tests `CI1-V01`, `CI1-V02`, `ARA-A01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AR-07 | Each of the two reading blocks is read with its own sitting, labelled with its source, and neither is computed from the other | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:111-116` | PRESENT as tests `ARC-C501`, `ARC-C503`, `ARC-C504`, `ARC-C505` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AR-08 | Retired words are held out of the product by a test over every string | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:127-130` | PRESENT as test `ARC-K01` over `selftest/kata-terlarang.json` (statement in `selftest/manifest.json`; body not read); its plant not read | UNVERIFIED | — |
| AR-09 | The note on a recalculated result claims no number of corrected questions | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:131` | PRESENT `src/lib/hle.ts:4700` | UNVERIFIED | — |
| AR-10 | The plan’s journey checks, one per cause (after the lock, a closed account, the reviewed sitting, waiting requests, the nine buttons), hold on the final version | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:87-90, 121-125, 137-139, 157-159` | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Z-UX |
| AR-11 | Every form field left empty or out of range gets PINTAR’s own announced line, which survives a scroll | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:165` | NOT ESTABLISHED app-wide; four of its approved lines are not in the product (W-01 to W-06 list) | ~~UNVERIFIED~~ FAIL | Daisy |
| AR-12 | Each changed screen passes a screen reader, with captures at 320, 390 and 1280 | `docs/post-4.1/AUDIT-79-AR79-PLAN.md:187-191` | NOT ESTABLISHED: a screen-reader pass on the final version is owed | UNVERIFIED | Z-UX |

### Unit specifications S2b, S3a, S3b, S4, D2, and the step maps of S2a, H1, W1, K1

Entered: what a specification promises that no S2b, S3a, S3b, S4 or D2 row states. Every test id they name is in `selftest/manifest.json`, except the three annotation scans (`S2B-K01`, `S3A-K01`, `S3B-K01`), which the earlier scan `D1-A01`, `D1-A02` covers, and `S3A-U06`, asserted inside `selftest/s3a-kelas.test.ts`. Items the specifications put after 4.1 are not requirements of 4.1 and ~~are not entered~~ are entered on the after-4.1 list below, not as rows.

| Id | Requirement as approved | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| US-01 | A learner page shows nobody else’s result: a reader who is not that learner gets one stated answer on each page, the same for a real and a made-up id | `docs/post-4.1/S3B-SPEC.md` (branch `claude/s3b-spec`) §0a, U05 | PRESENT as tests `S3B-U05`, `S3B-U05s` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| US-02 | «Nothing waits» is said only after a read that succeeded; a failed read never draws the empty line | `docs/post-4.1/D2-DECISION-CARD-SPEC.md` (branch `claude/d2-spec`) §2 row 2 | PRESENT as test `D2-U02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| US-03 | A row of the decision card is a count and a fixed place: no name, school, reason or id in its words or its address | `docs/post-4.1/D2-DECISION-CARD-SPEC.md` (branch `claude/d2-spec`) §2 row 4 | PRESENT as test `D2-U04` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| US-04 | The correction preview’s four column headings take the words ~~owner’s~~ lead’s words; a row with no pass mark keeps «—» | `S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`) §C, row C2 | NOT BUILT: S4 is not on `main` (`studio.kunci.dampak.kolom.target` still reads «Target», `src/lib/hle.ts:4854`, by itself no proof) | ~~UNVERIFIED~~ FAIL | — |
| US-05 | Six routes are walked once on the S4 candidate before the freeze (the e-mail link, sign-out, the ID card page, professional learning for leaders, the report page as a learner, the wizard’s account card) | `S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`) §E, the acceptance line | NOT ESTABLISHED: S4 is not built | UNVERIFIED | Z-UX |
| US-06 | The last unit’s wording part changes words, one line and tests only: no calculation, metric, threshold, query or new figure, no migration, no new dependency | `S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`) §G acceptance 3, «Leader surface», «Before the freeze» | NOT ESTABLISHED: S4 is not built | UNVERIFIED | Daisy |
| US-07 | On the teacher’s evidence page no text speaks of a phase or of formal «Capaian Pembelajaran» attainment | `S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`) §H, «Heading closed» | NOT ESTABLISHED: a search of that page’s keys finds neither word; the drawn page was not read | UNVERIFIED | Z-UX |
| US-08 | A refused form restores only fields declared eligible; the default is not eligible. Confirmations, passwords and codes, recovery identifiers, files and buttons are never restored; an unclassified field fails a test | `docs/post-4.1/s2a/S2A-STEP0-ANSWERS.md` (branch `ar79/s2a-records`), «Superseding item 3» | PRESENT `src/lib/isian.ts:46`; tests `S2A-B01`, `S2A-B02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| US-09 | No redirect carries text a person typed | `docs/post-4.1/s2a/S2A-STEP0-ANSWERS.md` (branch `ar79/s2a-records`), «Sharon’s rulings» (ii) | PRESENT for Konfigurasi as tests `S2A-K01`, `S2A-K02` (statement in `selftest/manifest.json`; body not read); other areas NOT ESTABLISHED | UNVERIFIED | Sharon |
| US-10 | A learner is addressed as a primary-school learner only when every safeguard holds; any doubt or failed read gives «Anda»; only the learner’s own words vary, never a public or official one | `docs/post-4.1/k1/K1-STEP0-MAP.md` §12, §13 (branch `ar79/k1-records`) | PRESENT as tests `K1-T01` to `K1-T03`, `K1-G01`, `K1-G02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |

### From the owner’s unit plan of 14 December

The plan is the owner’s own document and is not in the repository. These are the lines of it that no row stated, as relayed by the Chief Architect, 22 Dec. Its report-a-problem check is one walk in S4, Indonesian and English, at 1280, 390 and 320 (UP-01 to UP-05); the build row is S4-02. The evaluation page’s language fix is held by S4-03.

| Id | Requirement as approved | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| UP-01 | Report a problem (L-31 a): from a Studio, a Teaching and a Data-entry screen the link opens the form with the page and the error reference filled in; every other unit’s screens offer the link | 14 Dec unit plan, as relayed | PRESENT as test `BOB15-S01` (the link on every staff shell, Studio and Konfigurasi); the page is carried (`src/components/lapor/TautanLapor.tsx:19`). The error reference through that link: NOT ESTABLISHED | UNVERIFIED | Z-UX |
| UP-02 | L-31 b: a teacher or administrator sends and gets an answer at once, picture included | 14 Dec unit plan, as relayed | PRESENT `src/app/lapor/actions.ts:45`; test `BOB15-D01` (the report is received; who reads the picture) (`selftest/bob15.test.ts`) | UNVERIFIED | Z-UX |
| UP-03 | L-31 c: «Laporan saya» lists exactly that report, newest first, never another person’s | 14 Dec unit plan, as relayed | PRESENT `src/lib/lapor-masalah.ts:59-60`; test `BOB15-D01` (another teacher, another school’s admin and a student read none) | UNVERIFIED | Z-UX |
| UP-04 | L-31 d: the promise «within one school day» is recorded word for word and is red while the register items it depends on are open | 14 Dec unit plan, as relayed | `main` names no time period: ruling 90 softened both lines (`src/lib/hle.ts:5724-5725`; test `D2R-L01`; RU-19, RG-02). `PR-12` and `PR-15` read GAP. ~~Whether this check still asks anything is for the Chief Architect~~ Superseded by ruling 90, because the page no longer promises a time (Chief Architect, 22 Dec); what stays is its reason, under «Before the first real school» | ~~UNVERIFIED~~ NOT APPLICABLE | Z-UX |
| UP-05 | L-31 e: a learner sees only «tell your teacher», never the form; a signed-out visitor gets no link | 14 Dec unit plan, as relayed | PRESENT `src/app/lapor/page.tsx` (the form only for staff); test `BOB15-D01` (a student is refused). The signed-out visitor: NOT ESTABLISHED | UNVERIFIED | Z-UX |
| UP-06 | A final full word check | 14 Dec unit plan, as relayed | NOT ESTABLISHED: owed on the final version | UNVERIFIED | Daisy |
| UP-07 | Before a major PostgreSQL upgrade the shuffle vector is run again, and any difference stops the upgrade | 14 Dec unit plan, as relayed; `PRODUCTION-READINESS-REGISTER.md` PR-28 | PRESENT in the register (PR-28); test `RAND-GOLD` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | Second Eye |
| UP-08 | The placeholder unit’s conditions: a rule for missing values; special replacement sequences inserted as typed; certificate sentences named; no word fix changes what a refusal reveals; no new dependency | 14 Dec unit plan, as relayed; `docs/post-4.1/w1/W1-STEP0-DECISIONS.md` (branch `ar79/w1-records`) | PRESENT as tests `W1-I01`, `W1-I03`, `W1-G01` (statement in `selftest/manifest.json`; body not read); the certificate sentences named, and no new dependency: NOT ESTABLISHED | UNVERIFIED | Sharon |

### Decided after the ledger

| Id | Requirement as approved | Source | What main shows | Status |
|---|---|---|---|---|
| TL-01 | A run in which no test passed is never green: it says «NOTHING RUN» and fails, targeted or whole, local or CI; a run with justified skips says how many were not run beside its result (T-LOCAL-ZERO); in S4, unit B (Chief Architect, 23 Dec) | the Chief Architect, 22 Dec; `docs/post-4.1/AUDIT-79-LEDGER.md:865-869` | Not built: by reading `selftest/run.ts:1838` still answers green with 0 passed and only justified skips. Second Eye builds, the reviewer reviews | FAIL |

### The certificate conditions specification, and what the Z closure audit left open

From `D2-CERTIFICATE-CONDITIONS-SPEC.md`: what no ruling row states (RU-09 to RU-11, ZR-16 and ZR-19 carry the rest). From the Z closure audit (a read-only check, 374 and 84 lines): its open lines with no row elsewhere (R-1 is ZR-20; R-5 TP-24; R-13 EP-03; the 320 px titles L-03; the R-28 leftovers each appear in the audit ledger).

| Id | Requirement as approved | Source (file:line) | What main shows | Status |
|---|---|---|---|---|
| CT-01 | Extra time given to a learner is recorded with the result, seen by staff only, on no public surface (R-e) | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:181, 221` | PRESENT as test `D2R-E01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| CT-02 | Activities that certify nothing (lessons, practice, Pemetaan Awal, Uji Cepat) keep the help they had (the owner’s condition) | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:213-214` | PRESENT as tests `D2R-D06`, `D2R-H12` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| CT-03 | The chapter page offers Uji Penguasaan once Pemetaan Awal is done, with one line advising to read first (R-g) | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:183, 222` | PRESENT as test `D2R-G01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| CT-04 | A «Lulus» result says whether a certificate follows and leads to it | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:353, 367` | PRESENT as tests `D2R-C05`, `D2R-C06` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| CT-05 | A certifying result below the mark in a section lists it to read again, with the note that this is no judgement of mastery, whether or not the result passes | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:349-351` | PRESENT as test `D2R-H21` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| ZO-01 | Two refused acts at the same moment do not each write an audit row (R-2: triage never recorded) | `docs/completion-4.1/closure/Z-READINESS-CLOSURE-TABLE.md:17, 74` | NOT ESTABLISHED. **The reviewer’s** triage is missing | UNVERIFIED |
| ZO-02 | The person-level start branch reads the wall clock, not the transaction’s (R-3: triage never recorded) | `docs/completion-4.1/closure/Z-READINESS-CLOSURE-TABLE.md:18, 75` | NOT ESTABLISHED by this reading. **The reviewer’s** triage is missing | UNVERIFIED |
| ZO-03 | A2B-R3 (R-4): deferred on condition of the reviewer’s assessment, which was never recorded | `docs/completion-4.1/closure/Z-READINESS-CLOSURE-TABLE.md:19, 76` | Unchanged `src/lib/konteks-server.ts:198`. NOT ESTABLISHED whether that matters. **The reviewer’s** | UNVERIFIED |
| ZO-04 | The two assignment tables take their place in the one lock order (A3-R3, «registered for Z»; R-6) | `docs/completion-4.1/closure/Z-READINESS-CLOSURE-TABLE.md:21, 78` | ABSENT by reading: neither table is ranked in `selftest/a2a-l01.test.ts:40-63`; a pairwise check stands in (`A3-L1P`). No deferral recorded | ~~UNVERIFIED~~ FAIL |

### Two approved designs that were built from (A3 recovery, C3w-1 drafting)

Rows for what they promise and no row above carried. AI drafting is not active (a local stub; every school reads «belum tersedia»): the CD rows bear on the step before any real provider.

| Id | Requirement as approved | Source (file:line) | What main shows | Status | Read by |
|---|---|---|---|---|---|
| AP-01 | An unknown sitting, another person’s, or a teacher outside its place all get one code, before any other check | `docs/completion-4.1/batches/A3-PEMULIHAN.md:34-35, 61-62` | PRESENT as test `A3-P06` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AP-02 | The teacher’s permission needs a reason of 10 to 300 characters and writes its own audit row | `docs/completion-4.1/batches/A3-PEMULIHAN.md:63, 70` | PRESENT `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:30`, `:161`, `:168` | UNVERIFIED | — |
| AP-03 | Allowing an open low-stakes sitting is refused `RECOVERY_NOT_NEEDED`, writing nothing | `docs/completion-4.1/batches/A3-PEMULIHAN.md:64-67` | PRESENT `src/lib/pengerjaan-kontrak.ts:46`, said with an existing sentence (ruled 18 Nov: no new words); test `A3-P12`, statement read | UNVERIFIED | — |
| AP-04 | A learner who already controls the sitting is answered with its generation and nothing is written | `docs/completion-4.1/batches/A3-PEMULIHAN.md:44-45` | PRESENT `supabase/migrations/20270121240000_a_sitting_is_recovered_on_another_session.sql:118` | UNVERIFIED | — |
| AP-05 | Of two permissions only the newest counts | `docs/completion-4.1/batches/A3-PEMULIHAN.md:68-69` | PRESENT as test `A3-P11` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AP-06 | The learner’s request is recorded once, grants nothing, is cleared by a recovery and shows only while the sitting is open | `docs/completion-4.1/batches/A3-PEMULIHAN.md:79-81` | PRESENT as test `A3-P13` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| CD-01 | The excerpt’s text is never stored: a hash and a bounded reference only, and no hash on a personal-data refusal | `docs/completion-4.1/batches/C3W-1-DESIGN.md:60, 195-196` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:92`, `:103`; test `C3W-R34` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| CD-02 | A cost above its reservation stops every new reservation and is reported | `docs/completion-4.1/batches/C3W-1-DESIGN.md:104-105` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:279-283` | UNVERIFIED | — |
| CD-03 | Clearing that stop is its own audited act | `docs/completion-4.1/batches/C3W-1-DESIGN.md:208-209` | **ABSENT by reading:** no function, route or script sets the stop back (`berhenti = false` found nowhere for it) | ~~UNVERIFIED~~ FAIL | — |
| CD-04 | An attempt never sent is released at 10 minutes; one sent with no end becomes UNRECONCILED at the hard timeout plus 5 minutes; 3 attempts in all | `docs/completion-4.1/batches/C3W-1-DESIGN.md:182-183, 205-207` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:148-149`, `:354`, `:360`, `:224`; **the sweep `ai_sapu` has no caller** (no schedule, no route): nothing releases a hold | ~~UNVERIFIED~~ FAIL | — |
| CD-05 | A hold older than 24 hours is flagged and listed on the operator’s reader | `docs/completion-4.1/batches/C3W-1-DESIGN.md:112-113, 204` | **ABSENT by reading:** no flag and no operator reader found in the migrations or `src/` | ~~UNVERIFIED~~ FAIL | — |
| CD-06 | Provenance cannot be changed, and each acceptance is appended, the latest being the current decision | `docs/completion-4.1/batches/C3W-1-DESIGN.md:62-63, 201` | NOT ESTABLISHED: the guard triggers were not read | UNVERIFIED | Sharon |
| CD-07 | The stub runs only under the test flag and never opens a socket; only the provider module may import a network client | `docs/completion-4.1/batches/C3W-1-DESIGN.md:128-129, 192-194` | PRESENT as tests `C3W-D5`, `C3W-C38` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| CD-08 | The common-names rule stands only if its usability evidence passes; otherwise the question goes to the owner | `docs/completion-4.1/batches/C3W-1-DESIGN.md:210-211` | NOT ESTABLISHED: no record of that evidence found; with AD1-23, before any real provider | UNVERIFIED | Bob |
| CD-09 | An unknown and a forbidden correction are answered alike in Studio | `docs/completion-4.1/batches/C3W-1-DESIGN.md:30` | PRESENT the sentence `src/lib/hle.ts:4888`; the one-answer behaviour NOT ESTABLISHED | UNVERIFIED | Sharon |

### The two batch plans: A2b with C2w, and A3 with C3w and Z (all 553 lines)

Read by Pete line by line on 22 Dec. The plans gather THE PLAN, its addendum and the rulings per batch, so most of what they ask is already stated by rows above and is not repeated; entered here is what no row stated. The freeze sequence and who reads what bind the work, not the product. Z’s condition on the sixth journey’s drafting step is TP-41; Z was closed by ruling 89.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| PB-01 | Each warning stage reads the status again before it shows, once per stage and only while a window is announced; a failed read shows no new stage (R-B) | `docs/completion-4.1/PLAN-A2B-C2W.md:257-272` | PRESENT as test `A2B-B01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PB-02 | If that read fails while a warning is showing, the warning stays, its countdown stops and the start time from the last good read is shown (R-B) | `docs/completion-4.1/PLAN-A2B-C2W.md:274-282` | PRESENT as test `A2B-B01`, which asserts it on the banner’s source (`selftest/a2b-batas.test.ts`) | UNVERIFIED | — |
| PB-03 | Before a window starts and while it runs, a refused start has its own code; neither leads to the pause page; a platform-wide window in its last 15 minutes redirects, a class or school window leaves the learner on the start screen (R-A) | `docs/completion-4.1/PLAN-A2B-C2W.md:232-254` | PRESENT as tests `A2B-K13`, `A2B-A01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PB-04 | Extend and resume early are for planned windows only, the refusal follows the new end at once, and an emergency ends only by its lift | `docs/completion-4.1/PLAN-A2B-C2W.md:69-70, 89-90` | PRESENT as tests `A2B-K06`, `A2B-K07`, `A2B-E03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PB-05 | The request hook’s added cost stays within the reviewer’s limit, with and without a window (A12) | `docs/completion-4.1/PLAN-A2B-C2W.md:115` | PRESENT as a measured figure on 16 Nov (`docs/completion-4.1/STATUS-2026-11-16.md:67`); on the final version NOT ESTABLISHED | UNVERIFIED | Second Eye |
| PB-06 | A note on a platform-library question is written by the platform’s content reviewers only; a receiving school’s teacher reads it in the class report | `docs/completion-4.1/PLAN-A2B-C2W.md:156, 171` | PRESENT as test `C2W-B6` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PZ-01 | Signing out and in on the same device needs a recovery: silent for low-stakes work, allowed by the teacher for Uji Penguasaan (D-2) | `docs/completion-4.1/PLAN-A3-C3W-Z.md:46` | PRESENT as tests `A3-P01`, `A3-P04` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PZ-02 | A recovery adds no time, uses no attempt and changes no answer | `docs/completion-4.1/PLAN-A3-C3W-Z.md:48` | PRESENT as test `A3-P05` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PZ-03 | A recovery of a running sitting is allowed inside a class or school planned window, and refused under a platform-wide window or an emergency (ruling 42) | `docs/completion-4.1/PLAN-A3-C3W-Z.md:56, 81` | PRESENT as test `A3-P15` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PZ-04 | A sitting already open when recovery arrived is claimed by its first write | `docs/completion-4.1/PLAN-A3-C3W-Z.md:80` | PRESENT as test `A3-C03` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| PZ-05 | Answer time is measured before and after the change to how answers are saved (A3-9) | `docs/completion-4.1/PLAN-A3-C3W-Z.md:83` | Proof incomplete; under review | UNVERIFIED | — |
| PZ-06 | A provider counts as qualified only with a verified hard stop on spending at the provider | `docs/completion-4.1/PLAN-A3-C3W-Z.md:121` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql:65-67` | UNVERIFIED | — |
| PZ-07 | Provider names appear in staff text only, never in learner text (ruling 40) | `docs/completion-4.1/PLAN-A3-C3W-Z.md:120` | Proof incomplete; under review | UNVERIFIED | — |
| PZ-08 | Two requests at the edge of an allowance cannot both reach the provider, and one school never uses another’s allowance | `docs/completion-4.1/PLAN-A3-C3W-Z.md:154-155` | PRESENT as tests `C3W-C34`, `C3W-C35` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |

### Design Rules Version 1: the shared guarantees, the register and the decision card (README, block pages 00 and 01)

**Warm colour outside the information blocks: the Chief Architect’s reading (22 Dec), so the next reader does not have to ask.** The limit of 7 December stands: `--status-attention` is reserved for «di bawah target» inside the information blocks, and «existing attention uses elsewhere stay as they are» (`docs/design/ux-elevate/03-GRAMMAR-DRAFT.md` §1; `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`, 7 Dec 03:33Z). `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` §1.2 (17 Dec) repeats the rule for the blocks without repeating its limit; the Chief Architect finds no decision that withdrew it. A warm use that hides a meaning or cannot be read is still a breach (C-111).

Read by Pete line by line on 22 Dec. The owner approved the five blocks, the vocabulary and the twelve shared guarantees on 17 Dec, applied within 4.1. The adoption plan of the same day places one test per guarantee per component after 4.1; the later decision is that Version 1 is built, verified and documented before 4.1 closes (PoR-17), so each guarantee is entered here. The final recommendations: R1, R2, R4 to R6, R9 and R11 are the S2b and S3a rows, R7 is D1-01, R8 is D2-01, R3 is a check of the learner’s voice (the K1 rows); R10 and R12 the document itself places later.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| DR-01 | Every block: words come from the copy table only | `docs/design/ux-elevate/blok/README.md:44` | In part: held for the row link, the section and the decision card (`D1-U01`, `D1-F3`, `D2-U03`) (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED | UNVERIFIED | Daisy |
| DR-02 | Every block: wraps at 320 px with no sideways scroll | `docs/design/ux-elevate/blok/README.md:45` | In part: `D1-B01` (row link and section, `audit/blok.mjs`), `S3B-U03` (the pass conditions) (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED | UNVERIFIED | Z-UX |
| DR-03 | Every block: each interactive part is at least 44 by 44 px | `docs/design/ux-elevate/blok/README.md:46` | In part: `D1-B02` (`audit/blok.mjs`); see DC-05 to DC-08 23 Dec: every block is to be proven by one measured sweep (Z-UX), ordered by the Chief Architect. | ~~UNVERIFIED~~ FAIL | — |
| DR-04 | Every block: the focus ring is always whole | `docs/design/ux-elevate/blok/README.md:47` | In part: `D1-B03` (`audit/blok.mjs`); the other blocks NOT ESTABLISHED | UNVERIFIED | Z-UX |
| DR-05 | Every block: an anchor lands below the sticky header and focus moves to the heading | `docs/design/ux-elevate/blok/README.md:48` | In part: `D1-B04` (the section, `audit/blok.mjs`); see DC-09 23 Dec: every block is to be proven by one measured sweep (Z-UX), ordered by the Chief Architect. | ~~UNVERIFIED~~ FAIL | — |
| DR-06 | Every block: text at least 12 px, contrast at least 4.5 to 1 | `docs/design/ux-elevate/blok/README.md:49` | In part: `D1-U02` (the row link) (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED 23 Dec: the sizes named in DC-11 are the known breach; contrast is not established. 23 Dec: every block is to be proven by one measured sweep (Z-UX), ordered by the Chief Architect. | ~~UNVERIFIED~~ FAIL | Z-UX |
| DR-07 | Every block: meaning is never colour, shape or outline alone | `docs/design/ux-elevate/blok/README.md:50` | In part: `H1-PILL-TEKS` (pills) (statement in `selftest/manifest.json`; body not read); see DC-13 23 Dec: every block is to be proven by one measured sweep (Z-UX), ordered by the Chief Architect. | ~~UNVERIFIED~~ FAIL | — |
| DR-08 | Every block: visible in forced colours and in print | `docs/design/ux-elevate/blok/README.md:51` | In part: `D1-B05`, `D1-B08`, `S3B-U03`, `S3B-U04p` (statement in `selftest/manifest.json`; body not read); see DC-13 23 Dec: every block is to be proven by one measured sweep (Z-UX), ordered by the Chief Architect. | ~~UNVERIFIED~~ FAIL | — |
| DR-09 | Every block: no tracking or fetch of its own | `docs/design/ux-elevate/blok/README.md:52` | In part: `D1-U03` (the row link) (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED | UNVERIFIED | Second Eye |
| DR-10 | Every block: read aloud in the order a person reads it | `docs/design/ux-elevate/blok/README.md:53` | In part: `D1-U04`, `D2-U07` (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED | UNVERIFIED | Z-UX |
| DR-11 | Every block: decorative marks are hidden from assistive technology | `docs/design/ux-elevate/blok/README.md:54` | In part: `D1-U05`, `H1-L87` (statement in `selftest/manifest.json`; body not read); the other blocks NOT ESTABLISHED | UNVERIFIED | Z-UX |
| DR-12 | Every block: counts read right at 0, 1 and many in English | `docs/design/ux-elevate/blok/README.md:56` | NOT ESTABLISHED: no test found that fills the count keys at 0, 1 and many 23 Dec: the words owner names the count keys and Builder Two writes the test. | ~~UNVERIFIED~~ FAIL | Daisy |
| DR-13 | Every design unit removes unnecessary repetition | `docs/design/ux-elevate/blok/README.md:14` | NOT ESTABLISHED: a matter for the walk; see S2b-01 | UNVERIFIED | Z-UX |
| DR-14 | The decision card: a waiting item before any suggestion, the empty line only after a successful read, a row with no page is plain text, no name, reason or id in a row or its address | `docs/design/ux-elevate/blok/01-kartu-keputusan.md:35-57` | PRESENT in part as tests `D2-U01` to `D2-U07` (statement in `selftest/manifest.json`; body not read); the three card names as one component is D2-02 | UNVERIFIED | — |
| DR-15 | One word per meaning: the register’s eleven words, each with what it never means | `docs/design/ux-elevate/blok/00-kosakata.md:7-19` | NOT ESTABLISHED word by word: the words owner’s; see DC-16 and S2b-04 | UNVERIFIED | — |

### The two key-correction documents (all 356 and 441 lines)

Read by Pete line by line on 22 Dec. F-1 itself is AD1-01, F1-R1b AD1-06, F1-R2 AD1-07. Row 5b of F-1 (the distractor figure still marks the old key as the key) was put to the owner with the 4.5 item-statistics work; ~~it is not on the after-4.1 list below~~ it is on the after-4.1 list since 22 Dec.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| KC-01 | A learner’s own review of a corrected answer shows no explanation that contradicts the new mark | `docs/completion-4.1/C1W-F1-CORRECTION.md:27-31` | PRESENT as tests `F13-K13`, `F13-K14`, `F13-K15` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| KC-02 | The preview and the confirmation say which options lose their explanation; no new field is asked of either person, so an urgent correction is not delayed | `docs/completion-4.1/C1W-KEY-CORRECTION-CLEARS-STALE-EXPLANATIONS.md:13-17, 80-81` | PRESENT `src/app/studio/tinjau/kunci/[koreksi]/page.tsx:93`; `src/lib/hle.ts:4862` | UNVERIFIED | — |
| KC-03 | An empty explanation is possible only through a confirmed two-person correction, keeps a reference to it, and the withdrawn text stays on its record; the database enforces it | `docs/completion-4.1/C1W-KEY-CORRECTION-CLEARS-STALE-EXPLANATIONS.md:25-29` | PRESENT as tests `F13-K16`, `F13-K17`, `F13-K18` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| KC-04 | Studio says explanations are owed, and a later revision cannot move on until they are written | `docs/completion-4.1/C1W-KEY-CORRECTION-CLEARS-STALE-EXPLANATIONS.md:130-137, 195-198` | PRESENT as test `F13-K22` (statement in `selftest/manifest.json`; body not read); `src/lib/hle.ts:6927` | UNVERIFIED | — |
| KC-05 | A thin or empty misconception figure reads «no recorded misconception», never none; a mark on the question in the teacher’s view and in Studio; no new number | `docs/completion-4.1/C1W-KEY-CORRECTION-CLEARS-STALE-EXPLANATIONS.md:110-117` | PRESENT `src/lib/hle.ts:3911, 3738`; the marker as tests `F13-K23`, `F13-K24` (statement in `selftest/manifest.json`; body not read); that every screen with such a figure uses the wording NOT ESTABLISHED | UNVERIFIED | Daisy |
| KC-06 | Before Z: one assertion that writing an explanation onto a withdrawn option of the sealed corrected revision is refused (F1R1B-R1) | `docs/completion-4.1/C1W-KEY-CORRECTION-CLEARS-STALE-EXPLANATIONS.md:44-45` | NOT ESTABLISHED: no test statement found that writes on the sealed corrected revision itself | UNVERIFIED | Sharon |

### The sign-in, suspension and deletion corrections (all 348, 408 and 301 lines)

Read by Pete line by line on 22 Dec. The main rules are AD1-02 (a locked account’s answers), AD1-04 (a suspension covers new accounts) and AD1-05 (an anonymised person is terminal); entered here is what those rows do not say.

| Id | Requirement | Source | What main shows | Status |
|---|---|---|---|---|
| LF-01 | A deletion of personal data is refused while a live attachment exists, saying so, and the request stays open | `docs/completion-4.1/ANONYMISED-PERSON-IS-TERMINAL.md:17-18, 211-224` | PRESENT as tests `L1F4-K06`, `L1F4-K09`, `L1F4-R01` (statement in `selftest/manifest.json`; body not read); `src/lib/hle.ts:4442` | UNVERIFIED |
| LF-02 | An anonymised person’s account cannot be reopened; the refusal says so and gives the next step | `docs/completion-4.1/ANONYMISED-PERSON-IS-TERMINAL.md:85-92` | PRESENT as tests `L1F4-K12`, `L1F4-R02` (statement in `selftest/manifest.json`; body not read); `src/lib/hle.ts:4443` | UNVERIFIED |
| LF-03 | No certificate is issued or replaced for an anonymised person; one newly earned is recorded as earned and not issued, and is not counted as issuable | `docs/completion-4.1/ANONYMISED-PERSON-IS-TERMINAL.md:19-22, 188-189, 252-255` | PRESENT as tests `L1F4-K05`, `L1F4-K08`, `L1F4-K11` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| LF-04 | No invitation or activation message goes to a suspended or closed person, and the school sees an ordinary creation | `docs/completion-4.1/SUSPENSION-COVERS-NEW-ACCOUNTS.md:297-301, 340-341` | PRESENT as test `L1F2-A02` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| LF-05 | A school’s card reissue for a locked learner answers as usual and opens nothing until reinstatement | `docs/completion-4.1/SUSPENSION-COVERS-NEW-ACCOUNTS.md:218-230` | PRESENT as test `L1F2-A01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| AS-01 | On the hosted sign-in service, a suspended person’s new account is locked from its first read, and each method’s refusal matches its wrong-password answer | `docs/completion-4.1/AUTH-SUSPENDED-SIGNIN-CORRECTION.md:33, 77-79` | PRESENT in part: card sign-in seen on staging (run 43404098183, `docs/completion-4.1/checkpoint/PART2-EVIDENCE.md:102-129`); the rest: proof incomplete; under review | UNVERIFIED |

### The test-environment plan (ruling 83, all 98 lines) and the external-AI assessment (all 75 lines)

Read by Pete line by line on 22 Dec. The plan’s working rules (find the cause before a rerun, size runs to the machine, the full run on CI, sweep dependent tests) bind the work and are not entered. The assessment’s own-AI route is AD1-30 and ZR-21; X-2 and X-3 it places in 4.2.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| TE-01 | Before a run starts, every image it needs is present and pinned, a missing one is pulled with retries, and the run waits for READY (P-1) | `docs/completion-4.1/INFRA-RELIABILITY-83.md:22` | PRESENT `scripts/dev/siap.sh:9-14, 55-57` (the file’s statements of its outcomes and the image lock); body in part read | UNVERIFIED | — |
| TE-02 | Cleanup removes only what the harness created and never evidence or anything under `docs/`; a run refuses to start on too little disk (P-2) | `docs/completion-4.1/INFRA-RELIABILITY-83.md:23` | PRESENT `scripts/dev/bersih.sh:55-57, 102-105`; the disk floor `scripts/dev/siap.sh:36` | UNVERIFIED | — |
| TE-03 | A dead container runtime is restarted, health is awaited and a leaked app server is cleared (P-3) | `docs/completion-4.1/INFRA-RELIABILITY-83.md:24` | PRESENT `scripts/dev/siap.sh:168-176`; the leaked server NOT ESTABLISHED (port set at `:55`, its use not read) | UNVERIFIED | Second Eye |
| TE-04 | A heartbeat during the run stops it at once when the machine is lost, and such a run is VOID, never red or green; machine failures are kept apart from code failures (P-4, P-5) | `docs/completion-4.1/INFRA-RELIABILITY-83.md:25-26` | PRESENT `scripts/dev/preflight.sh:28-41` (its own statement), `scripts/dev/kelas.sh`; the planted proofs not re-run by me | UNVERIFIED | — |
| XA-01 | The AI provenance design can also hold a self-declared external origin, kept apart from PINTAR’s verified provenance; no column, screen or test in 4.1 | `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md:394-396` | ABSENT as read: each provenance row requires a PINTAR request and attempt (`supabase/migrations/20270122110000_an_ai_draft_request_is_checked_for_personal_information_first.sql:237-248`), and no design text found answers the boundary (`batches/C3W-1-DESIGN.md`, searched) | ~~UNVERIFIED~~ FAIL | — |

### The paid add-on assessment (all 193 lines), and the support and device-recovery investigations (all 129 and 95 lines)

Read by Pete line by line on 22 Dec. S-1 to S-4 and S-6 are AD1-28, AD1-29, PZ-08 and the CD rows; entered here is what they do not say. The support investigation reports what exists under an earlier decision; its open items are the readiness register’s PR-12 and PR-15, and ledger L-31 and L-32. The device-recovery investigation’s ten red cases are A3-1 (TP-33, the PZ and AP rows); Exam Mode was left out of 4.1.

| Id | Requirement | Source | What main shows | Status |
|---|---|---|---|---|
| CA-01 | The AI ledger alone reconciles the cost: school fixed at request time, requester, model and price basis, tokens, reserved and settled cost, outcome per attempt and the option used (S-5) | `docs/completion-4.1/C3W-PAID-ADDON-ASSESSMENT.md:73-75, 154` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql` (tables `ai_permintaan`, `ai_percobaan`) | UNVERIFIED |
| CA-02 | An inactive or used-up entitlement has period-neutral words with a next step for the teacher, no price, token or provider, and writing questions by hand is never interrupted (S-7) | `docs/completion-4.1/C3W-PAID-ADDON-ASSESSMENT.md:77-80` | PRESENT `src/lib/hle.ts:8565-8568`; the screens not walked | UNVERIFIED |
| CA-03 | Only a qualified option can be used; it is resolved from the school’s entitlement, never named by the teacher; each provider has its own ceiling under the platform ceiling (S-8) | `docs/completion-4.1/C3W-PAID-ADDON-ASSESSMENT.md:151-164` | PRESENT `supabase/migrations/20270122100000_an_ai_draft_attempt_is_reserved_then_settled_or_released.sql` (table `ai_opsi`: status, ceiling); the refusal of an unqualified option `supabase/migrations/20270122170000_a_package_already_checked_is_refused_in_its_own_words.sql:101`; two schools on two options as test `C3W-C35` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |

### The notes on the accountability and printing batches (all 273 and 247 lines)

Read by Pete line by line on 22 Dec. The school admin’s bounded view is AD1-09, the browser’s default line AD1-11, the completeness notice AD1-07, the sign-in link’s proof before it is switched on the register’s PR-30.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| BN-01 | A print’s school snapshot is the schools whose evidence is on the paper, computed from the same read the page uses; a transfer attributes nothing to the new school | `docs/completion-4.1/B2-ARCHITECT-NOTES.md:81-133` | PRESENT as tests `B2-P01` to `B2-P04`, `B2-P06` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| BN-02 | A print is written for the person in the verified session, never one named by the request | `docs/completion-4.1/B2-ARCHITECT-NOTES.md:149` | PRESENT as test `B2-P05` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| BN-03 | The referenced footer is taken off as soon as the print dialog returns and again after printing, so no reference prints twice | `docs/completion-4.1/B2-ARCHITECT-NOTES.md:150` | PRESENT `src/components/laporan/AksiLaporan.tsx:71, 94-96`; test `B2-S01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| BN-04 | A print refused only because of the working context says so and points to the chooser, and only when the report’s school is one of the person’s own | `docs/completion-4.1/B2-ARCHITECT-NOTES.md:41-47` | PRESENT as test `B2-A06` (statement in `selftest/manifest.json`; body not read); `src/app/laporan/cetak/actions.ts:53` | UNVERIFIED | — |
| BN-05 | Before Z: the chapters a printed page shows and the count on its record are held to agree (B2-R-S1) | `docs/completion-4.1/B2-ARCHITECT-NOTES.md:232` | NOT ESTABLISHED: `B2-P06` holds the schools of the sittings, no statement found that holds the count of chapters | UNVERIFIED | Sharon |

### The team instructions (all 1,138 lines), the reviewer’s carried items (all 50 lines) and the status reports (six, all 1,000 lines)

Read by Pete line by line on 22 Dec. The instructions and reports are the record of the work; owner decisions in them are the rulings rows, and register items X-1 to X-4, A3-R1 to R5 and A2B-R1 to R3 are stated by the ZR, ZO and TP rows and by the A3 tests. Operating arrangements for the team and production settings are not product requirements and are not entered.

| Id | Requirement | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| TI-01 | Before any production release: the rehearsal’s first finding about sittings from before the upgrade is fixed (REH-1) | `docs/completion-4.1/TEAM-INSTRUCTIONS.md:384`; `docs/coordination/reviews/sharon/CARRIED-ITEMS.md:48` | Proof incomplete; under review | UNVERIFIED | — |
| TI-02 | A release note: existing email accounts meet the setup step at their next sign-in (REH-2) | `docs/completion-4.1/TEAM-INSTRUCTIONS.md:385` | NOT ESTABLISHED: no release note found | UNVERIFIED | Bob |
| TI-03 | At the release-day count, certificates whose shown date would differ are counted, and above zero the owner chooses (REH-3) | `docs/completion-4.1/TEAM-INSTRUCTIONS.md:386`; `docs/coordination/reviews/sharon/CARRIED-ITEMS.md:48` | NOT ESTABLISHED: a release-day step, not run | UNVERIFIED | Bob |
| TI-04 | A start that is offered is not refused for the material: the offer and the start apply one check (A3-F37-M1) | `docs/coordination/reviews/sharon/CARRIED-ITEMS.md:50` | PRESENT in part: the offer refuses a withdrawn release (`may_start_assessment` in `supabase/migrations/20270128190000_no_voluntary_retake_after_a_pass.sql`); the standalone quick case NOT ESTABLISHED | UNVERIFIED | Second Eye |

### The remaining documents of `docs/completion-4.1/`

Read by Pete line by line on 22 Dec: the reassessment of 12 Nov, the whole-platform assessment, the staging-checkpoint runbook, the owner-return log, the post-review execution note, the next sequence, the pilot proposal (planning, after acceptance), the provider-evaluation documents (five), the handbook review, the certificate build map and hand-off, and the upgrade rehearsal with its production counts. Their owner decisions are the rulings rows; their release-day items are TI-01 to TI-03. **Not read, as execution records and evidence that approve no requirement:** `checkpoint/`, `c3-eval/`, `e-local/`, and the evidence folders under `infra-83/`, `d2r/` and `batches/`.

| Id | Requirement | Source | What main shows | Status |
|---|---|---|---|---|
| CT-06 | The attempt number is fixed at the start and shown on the learner’s result and on authorised staff views only, never on the certificate (R-f) | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md:182` | PRESENT `src/components/siklus/HasilBersertifikasi.tsx:120`, `src/app/mengajar/[kelas]/murid/[orang]/page.tsx:185, 201`; test `D2R-F01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED |
| EV-01 | No learner action can cause a call to an AI provider, directly or indirectly; only an educator’s drafting request does | `docs/completion-4.1/E-FEASIBILITY-MATRIX.md:58-60`; `docs/completion-4.1/E-DECISION-PACK.md:310-314` | PRESENT as test `C3W-C38` (statement in `selftest/manifest.json`; body not read): only the provider module imports the stub, only the drafting route the provider | UNVERIFIED |

### Batch completion pages (15 pages, 3,098 lines)

Read by Pete line by line on 22 Dec. Entered: what a page promised or left open that no row above states. What the plan or a ruling already gave is referenced, not entered twice: B0 (EP-01, OD-25); B1’s events and reader (OD-14, SR-20, SR-22, TP-02, AD1-09); B2 (OD-26, SR-23, SR-24, TP-08); the phone drawer (D-08); C1w (OD-22, OD-23); its correction passes (AD1-07, RU-04); C2w (SR-15, AD1-13, AD1-21, TP-25 to TP-27); suspension and anonymisation (AD1-02, AD1-04, AD1-05, RU-02); maintenance (SR-25, SR-33, AD1-12, AD1-16 to AD1-19, TP-19); recovery (SR-08, SR-09, SR-11, OD-02, OD-03, RU-06, RU-08); who approves another attempt (OD-16). One residual on the chosen-option figure is placed with the 4.5 statistics work, so it is not a row.

| Id | Requirement as approved | Source (file:line) | What main shows | Status |
|---|---|---|---|---|
| CP-01 | The class’s teacher sees each learner’s sitting; gives extra time; ends one sitting as scored or as not counted, with no default and a reason; changes the window; each act is recorded, and another class’s teacher is refused (A1) | `docs/completion-4.1/batches/A1-COMPLETION.md:18-28` | PRESENT as tests A1-S01, A1-S06, A1-A01 `selftest/manifest.json:6359`, `6384`, `6399` | UNVERIFIED |
| CP-02 | The learner is told which ending happened (scored, not counted, deadline passed, assignment ended), never «not scored» for a scored one, and never the reason (A1) | `docs/completion-4.1/batches/A1-COMPLETION.md:76` | PRESENT as tests A1-S02, A1-A03 `selftest/manifest.json:6364`, `6409` | UNVERIFIED |
| CP-03 | A scored ending by the teacher is a hand-in that records who and why; no terminated sitting ever has a result (A1) | `docs/completion-4.1/batches/A1-COMPLETION.md:88` | PRESENT as test A1-S02 `selftest/manifest.json:6364` | UNVERIFIED |
| CP-04 | No assignment is left open across school years: the year’s closure ends every one, or the gap is closed (A1, the owner’s ruling on abandoned sittings) | `docs/completion-4.1/batches/A1-COMPLETION.md:96` | ~~NOT ESTABLISHED: no confirmation found **The Chief Architect, by reading, 22 Dec:** no function that starts a new year or moves a class up (`20270112210000`, `kenaikan_tetapkan`; `20270112190000`) sets an assignment to ended; status changes were found only by a teacher’s or administrator’s act and by corrections; the learners’ open sittings are named in the preview as to be ended. **So: assignments, by reading, are not ended by the year.** What it means is the reviewer’s to say; then Second Eye if a correction follows.~~ No function ends an assignment at the year’s closure; learners who move up or finish lose access to it and their open sittings are ended; a class that is not moved up keeps it. The line at `A1-COMPLETION.md:96` is not correct as written. ~~Whether to accept this is with the owner~~ **Not accepted** (owner, 22 Dec, ~~22:20Z, after 22:22Z~~ 22:23Z, as relayed): stays FAIL with the condition «establish the actual educational and operational consequences of leaving assignments open after school-year closure before accepting the exception.» (the reviewer, by reading, as relayed by the Chief Architect, 22 Dec) | ~~UNVERIFIED~~ FAIL |
| CP-05 | A stop on one class affects that class and nobody else, through every reader of a window; a wrong class is refused with its own code (A2a, the reviewer’s required changes 1 and 2) | `docs/completion-4.1/batches/A2A-COMPLETION.md:20-55` | PRESENT `supabase/migrations/20270119120000_an_emergency_stop_can_cover_one_class.sql:28-46`; test `selftest/manifest.json:6847` | UNVERIFIED |
| CP-06 | The time to save an answer (p50 and p95, 30 learners at once) is measured before and after the one-writer lock (A3-9) | `docs/completion-4.1/batches/A3-COMPLETION.md:166` | NOT ESTABLISHED: the page reads «Baseline not yet taken» and no later figure was found **Second Eye**, one measurement on the candidate. | UNVERIFIED |
| CP-07 | Before sign-in links are switched on, a successful link sign-in is proven by a controlled test (B1, a condition of the reviewer) | `docs/completion-4.1/batches/B1-COMPLETION.md:129-130` | ABSENT: the suite drives the failed link only `selftest/b1-layar.test.ts:126-134`; links are off. **Moved to the readiness register as PR-30**, a condition before sign-in links are switched on, not a 4.1 item (Chief Architect, 22 Dec) | ~~UNVERIFIED~~ ~~NOT APPLICABLE~~ UNVERIFIED |
| CP-08 | The hosted sign-in service is observed for a locked account on staging (put off to the first promotion that carried the correction) | `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-COMPLETION.md:145-146` | NOT ESTABLISHED: no observation found **Z-UX on staging**, once the owner has approved staging. | UNVERIFIED |
| CP-09 | A person closed and then reopened has no school-assisted PIN reset until a school grants a role again: recorded as a consequence to confirm | `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-COMPLETION.md:189-191` | NOT ESTABLISHED: no confirmation found **The reviewer’s.** | UNVERIFIED |
| CP-10 | «Not verified: that Auth's code verify refuses a banned user with `user_banned`. The email-recovery and activation rows rely on it» | `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-COMPLETION.md:218` | ~~NOT ESTABLISHED. **The reviewer’s.**~~ Superseded: no account is banned any more (ruling 98), so that refusal cannot occur; what the line relied on is covered by test `AUTH-A01` (the reviewer, by reading, as relayed by the Chief Architect, 22 Dec) | ~~UNVERIFIED~~ NOT APPLICABLE |
| CP-11 | The test that now carries what CP-10 relied on, `AUTH-A01`, is read on the final version | the reviewer’s settlement of CP-10, 22 Dec | PRESENT as test `AUTH-A01` (`selftest/akun-terkunci.test.ts`; body not read); not read on a final version | UNVERIFIED |

#### Every «not verified», «not done» and «owed» line of the 15 pages

Asked by the Chief Architect, 22 Dec. The lines were found by a search for those wordings and their near forms, and each section was then read; B0, C1W and the phone drawer page have none. «Done since» rests on the record named, not on a new look.

| Page | Line | What it says | Outcome |
|---|---|---|---|
| A1 | 96 | the year’s closure to be confirmed | row CP-04 |
| A2A | 3, 14 | «Not built» | done since: A2a built (CP-05) |
| A2A | 216-223 | two hosted conditions not yet proven | done since: the staging checkpoint’s part 2 accepted (`TEAM-INSTRUCTIONS.md`:705) |
| A2B | 10 | «Nothing is built» | done since: A2b accepted on staging (`C2W-COMPLETION.md:27`) |
| A3 | 143 | A2b’s promotion pending the owner | done since (`C2W-COMPLETION.md:27`) |
| A3 | 147 | the words owner’s pre-build review pending | done since: the screens carry her words (test `A3-S10`) |
| A3 | 156 | A3-2, the two-connection set, «Not yet written» | row AC-09: written in part |
| A3 | 157 | A3-3, the boundary and lock-order tests, «Not yet written» | done since: tests `A3-E01`, `A3-L2P` |
| A3 | 158 | the rule for a revised assessment, pending the owner | done since: ruling 46 (test `A3-LN1`; RU-08) |
| A3 | 166 | answer-saving time, «Baseline not yet taken» | row CP-06 |
| ANONYMISED-TERMINAL | 143-155 | not accepted until the race test passes | done since: closed, both race tests pass (`TEAM-INSTRUCTIONS.md`:434) |
| ANONYMISED-TERMINAL | 156-160 | lines left for the words owner | done since: her PASS on the wording (`TEAM-INSTRUCTIONS.md`:343) |
| ANONYMISED-TERMINAL | 205 | who can see an anonymised person’s id | nothing asked: the section answers it |
| ANONYMISED-TERMINAL | 290 | the two-connection race test (struck) | done since: tests `L1F4-R01`, `L1F4-R02` |
| AUTH-SUSPENDED-SIGNIN | 43 | an audit wording to be confirmed with the reviewer | done since: closed with the reviewer’s PASS (`TEAM-INSTRUCTIONS.md`:431) |
| AUTH-SUSPENDED-SIGNIN | 145 | hosted sign-in not observed | row CP-08 |
| AUTH-SUSPENDED-SIGNIN | 147 | no change to production | nothing asked |
| AUTH-SUSPENDED-SIGNIN | 188-189 | a consequence to confirm | row CP-09 |
| AUTH-SUSPENDED-SIGNIN | 191 | a register item left out of that pass (L1-R1) | done since: AD1-07 |
| AUTH-SUSPENDED-SIGNIN | 214-216 | a design choice put to the Chief Architect | done since: L1-F2 closed (`TEAM-INSTRUCTIONS.md`:433) |
| AUTH-SUSPENDED-SIGNIN | 218 | «Not verified» | row CP-10 |
| B1 | 107 | not to be promoted before the sign-in correction | nothing asked: an order of promotion |
| B1 | 129-130 | a successful link sign-in not proven | readiness register, PR-30 (CP-07) |
| B1 | 132-134 | purge capacity settled; one intentional exclusion | nothing asked |
| B2 | 97 | awaiting the two result reviews | done since: closed (`TEAM-INSTRUCTIONS.md`:437) |
| B2 | 371 | one journey «not run red», with why | nothing asked |
| B2 | 392 | the words ~~owner~~ our own wording:’s visit «still owed» | done since: her PASS (`TEAM-INSTRUCTIONS.md`:344-345) |
| C1W-F1 | 111-112 | one catalogue key flag left as it is | not asked of 4.1: with the owner, with the 4.5 item statistics (`C1W-F1-CORRECTION.md:40`) |
| C1W-F1 | 113-115 | an authored explanation of a now-right option | done since: AD1-06 and the page’s own correction pass |
| C1W-F1 | 116-119 | test tooling and synthetic leftovers | nothing asked |
| C2W | 28 | the words owner’s short review pending | done since: her words are in the product (test `C2W-K01`) |
| F1R1B | 47 | awaiting review | done since: closed (`TEAM-INSTRUCTIONS.md`:435) |
| F1R1B | 66-74 | two adjustments for the words owner to confirm | done since: her PASS (`TEAM-INSTRUCTIONS.md`:342) |
| F1R1B | 86-161 | «owed» used of explanations | nothing asked: the name of a product rule |
| L1F2 | 66 | awaiting the reviewer’s result review | done since: closed (`TEAM-INSTRUCTIONS.md`:433) |
| L1F2 | 79 | another unit’s change «not in this commit» | done since: L1-F4 closed (`TEAM-INSTRUCTIONS.md`:434) |

## Approved sources

A source without a reader and a date is not read, and the checker refuses a final GO while one is open.

| Source | Lines | Read in full by | Date | Note |
|---|---|---|---|---|
| `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md` | 93 | Pete | 22 Dec | 33 rows, OD-01 to OD-33 |
| `docs/completion-4.1/SCOPE-REGISTER.md` | 256 | Pete | 22 Dec | 39 rows, SR-01 to SR-39 |
| `docs/completion-4.1/THE-PLAN-ADDENDUM-1.md` | 457 | Pete | 22 Dec | 30 rows, AD1-01 to AD1-30 |
| `docs/completion-4.1/THE-PLAN.md` | 1967 | Pete | 22 Dec | ~~52 rows, TP-01 to TP-52~~ TP-01 to TP-63, SC-01 to SC-09, AC-01 to AC-12; every acceptance criterion and every numbered section placed (incomplete when first marked read: Chief Architect, 22 Dec) |
| `docs/completion-4.1/EXECUTION-PLAN.md` | 82 | Pete | 22 Dec | 3 rows, EP-01 to EP-03 |
| `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md` | 113 | Pete | 22 Dec | 7 rows, SI-01 to SI-07 |
| `docs/completion-4.1/Z-READINESS.md` | 169 | Pete | 22 Dec | 22 rows, ZR-01 to ZR-22 |
| `docs/completion-4.1/OWNER-RULINGS-4.1.md` | 315 | Pete | 22 Dec | 24 rows, RU-01 to RU-24 |
| `docs/completion-4.1/ACTIVE-GOVERNANCE.md` | 327 | Pete | 22 Dec | 14 rows, GV-01 to GV-14 |
| `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` | 181 | Pete | 22 Dec | RG-01, RG-02; PR-29 (PoR-19) and PR-30 (CP-07) added to it |
| `docs/completion-4.1/batches/A1-COMPLETION.md` | 111 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/A2A-COMPLETION.md` | 239 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/A2B-COMPLETION.md` | 288 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/A3-COMPLETION.md` | 200 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/ANONYMISED-TERMINAL-COMPLETION.md` | 321 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-COMPLETION.md` | 220 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/B0-COMPLETION.md` | 61 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/B1-COMPLETION.md` | 228 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/B2-COMPLETION.md` | 404 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/C1W-COMPLETION.md` | 129 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/C1W-F1-COMPLETION.md` | 148 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/C2W-COMPLETION.md` | 167 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/F1R1B-COMPLETION.md` | 233 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/L1F2-COMPLETION.md` | 289 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/S1-PHONE-DRAWER-COMPLETION.md` | 60 | Pete | 22 Dec | completion page; a definition of done |
| `docs/completion-4.1/batches/A3-PEMULIHAN.md` | 140 | Pete | 22 Dec | a design built from, so a source (Chief Architect, 22 Dec): AP-01 to AP-06 |
| `docs/completion-4.1/batches/C3W-1-DESIGN.md` | 217 | Pete | 22 Dec | a design built from, so a source (Chief Architect, 22 Dec): CD-01 to CD-09 |
| `docs/completion-4.1/batches/A2B-MAINTENANCE-INVENTORY.md` | 53 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/A3-J16-ROOT-CAUSE.md` | 36 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/A3-LAYAR-CHANGE-NOTE.md` | 111 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/A3-S3-S7-S8-D9-NOTE.md` | 85 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-CREDENTIAL-PATHS.md` | 38 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/C2W-CANDIDATE-53a31d91.md` | 60 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/C2W-CANDIDATE-6b6f31c5.md` | 50 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/C2W-MERGE-HEAD.md` | 8 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/c3w-1-HANDOFF-2.md` | 50 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/c3w-1-HANDOFF.md` | 71 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/c3w-1-RESUME.md` | 4 | «not a requirement source» | — | a record |
| `docs/completion-4.1/batches/c3w-1-layar/CATATAN.txt` | — | «not a requirement source» | — | a record |
| `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` | 5105 | Pete | 22 Dec | ~~in part; December decisions traced by a helper~~ 23 rows, PoR-01 to PoR-23 |
| `docs/post-4.1/AUDIT-79-AR79-PLAN.md` | 355 | Pete | 22 Dec | 12 rows, AR-01 to AR-12; its findings are in `LEDGER-TABLE.md` |
| `docs/post-4.1/AUDIT-79-LEDGER.md` | 909 | Pete | 22 Dec | ~~in part; findings traced by helpers~~ read in full; every id has a line in `LEDGER-TABLE.md` (170), which the checker compares with the ledger. Where a line stands rests on the re-reading’s lists, not on a new look |
| `docs/coordination/ux/completion-4.1/KATA-DI-PRODUK-DAISY.md` on `lane-daisy` at `282a1b236` | 131 | Pete | 22 Dec | read in full; the comparison itself is the words owner’s, not repeated |
| Unit specifications S2b (`claude/s2b-spec`), S3a (`claude/s3a-spec`), S3b (`claude/s3b-spec`), S4 (`claude/gracious-lamport-0m1qjr`), D2 (`claude/d2-spec`) | 512 | Pete | 22 Dec | US-01 to US-07, and the unit rows above |
| S2a, H1, W1, K1: no specification found; step maps, decisions and build records on `ar79/s2a-records`, `ar79/h1-records`, `ar79/w1-records`, `ar79/k1-records`, `ar79/fgh-prep` | 1100 (about) | Pete | 22 Dec | the maps and records named read; US-08 to US-10. The rest restates ledger findings (`LEDGER-TABLE.md`); `W1-SITE-TABLE`, `W1-HUNKS` and the generated lists are working data, not opened |
| Closure directive (`claude/quirky-meitner-a04smj` at `591bc3e6d`) | — | Pete | 22 Dec | its 183 items are the verification sheet |
| Design Rules Version 1, README and block pages 02 to 05 | 288 | Pete | 22 Dec | on `claude/design-v1-status` |
| Design Rules Version 1, block pages 00 and 01 | 84 | Pete | 22 Dec | DR-14, DR-15; README’s guarantees DR-01 to DR-13 |
| `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` | 146 | Pete | 22 Dec | a proposal the owner approved through Version 1; each recommendation placed above |
| `docs/design/ux-elevate/blok/ADOPTION-PLAN.md` | 57 | Pete | 22 Dec | superseded in timing by PoR-17; its five acceptance conditions are S2b-05 to S2b-07, S2b-20 and DR-13 |
| `docs/completion-4.1/closure/Z-READINESS-CLOSURE-TABLE.md` | 84 | Pete | 22 Dec | ZO-01 to ZO-04; an audit of another source, not a source of new requirements |
| `docs/completion-4.1/PLAN-A2B-C2W.md`, `PLAN-A3-C3W-Z.md` | 553 | Pete | 22 Dec | 14 rows added (PB-01 to PB-06, PZ-01 to PZ-08); the rest stated by earlier rows |
| `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md` | 374 | Pete | 22 Dec | CT-01 to CT-05 |
| Other documents of `docs/completion-4.1/` that may carry approved requirements | about 9,000 | Pete | 22 Dec | listed under «The remaining documents» and the sections above; execution records and evidence folders not read, and named there |

## The walker’s claims that were wider than their evidence (22 Dec, as Z-UX wrote them)

Z-UX’s lines, entered word for word; «I» is Z-UX.

**ZU-03 was wrong in both halves as first entered;** Z-UX corrected it from the data, 22 Dec (evidence: `claude/audit-79-world` at `ae34c6f44`, `audit/79/tangkapan/b6a7f2a9/celah-garis/`; the old words are struck). Z-UX has not rechecked every count in the other eleven.

| Id | Said | Evidence shows | Missing | Status |
|---|---|---|---|---|
| ZU-01 | Every PASS before today (43 verdict messages say PASS or ACCEPTED) | Chromium only, and none of them says so | any other browser | UNVERIFIED |
| ZU-02 | «Mulai» (`0e62d00b`): «PASS on every refusal the database gives» | the refusals I listed | maintenance at press (the same message says not walked) | UNVERIFIED |
| ZU-03 | ~~Sweep, 13:38Z: «axe: 0»~~ Sweep, 13:38Z: "axe: 0" | ~~Indonesian pass only, 56 of 57 rows~~ 61 of 74 pages in Indonesian and English, five of them outside the sweep | ~~no automated scan in English; rows 13, 40, 56, 58, 70 not looked at~~ never scanned: 9, 10, 20, 24, 25, 29, 67, 72 (28, 41, 49 to 51 are dark). | UNVERIFIED |
| ZU-04 | Design gaps, 16:05Z: «the sweep’s gaps are closed» | B2, B6, B11 and row 13’s filled state still not judged | those four | UNVERIFIED |
| ZU-05 | S2b, the 22 Dec class rows, design gaps A11: «screen reader reads / gets», «announced» | the browser’s accessibility tree | no screen reader has ever been run (some other verdicts say this, these do not) | UNVERIFIED |
| ZU-06 | E01, E02, E18 «every step as expected», E03, E04 «all as expected but one» | only steps with a written comparison (E01 12 of 23, E02 13 of 23, E03 20 of 32 with 1 differing, E04 19 of 29 with 1, E18 12 of 14) | the rest recorded, not judged, and most captures not looked at by eye | UNVERIFIED |
| ZU-07 | E06 «nothing new seen» | 19 scripted checks, four captures looked at, at 390 | the rest of the captures | UNVERIFIED |
| ZU-08 | E04 finding «does not block: the teacher can still give the chapter» | I stopped on «Siapkan» | giving a library chapter was not walked | UNVERIFIED |
| ZU-09 | Tour message «does not block: any click or key closes it, the tour stays under Bantuan» | code reading | neither walked | UNVERIFIED |
| ZU-10 | E07 «no warning at any step» and «gone, nothing said» | no finding was raised and the rules in the database reverted | I did not read the submit, approval, publish or upload screens for a warning | UNVERIFIED |
| ZU-11 | E07 way out «the page offers no download» | I listed its buttons and some links | not every link | UNVERIFIED |
| ZU-12 | E03 record: screen lock «walked in j10 and ar-e3b» | j10 reached it on `73ead4a3`, an older build; ar-e3b did not walk it at all | the lock on the current build. Struck through in the record, `76e828fac` | UNVERIFIED |
| ENV-01 | General, for every row and capture in this record | everything seen so far was seen in Chromium only | no Safari and no screen reader was ever run | UNVERIFIED |

## Ledger findings placed later, which no row carried until 23 Dec

| Id | What a person misses today | Status |
|---|---|---|
| L-26 | The maintenance collision advice is computed from the assignment’s closing time, not from running sittings, so it can advise the wrong start | FAIL |
| L-27 | A «Lainnya» maintenance row reads «Alasan (dicatat): …» instead of a named reason | FAIL |
| L-28 | The row’s remaining minutes on an A3 screen come from the assignment’s closing time, not the sitting’s own time | FAIL |
| L-29 | Schools affected by a key correction hear of it in the app only; the e-mail was not built | FAIL |
| L-30 | The 4.0 «broader audit presentation», how the audit trail reads to an admin, was not built | FAIL |
| L-35 | After a rollover an old transfer request is still accepted and is refused only at the last step, leaving a dangling row | FAIL |
| P-142-2 | A lesson page makes a signed address only to check whether a file is there | FAIL |
| P-API-1 | The reviewer’s item; detail held in a restricted location | FAIL · before the first real school (owner, 23 Dec) |

## For the after-4.1 list (given by the Chief Architect, 22 Dec)

Each item on that list carries a reason, a size and an owner (owner, 18 Dec; `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:5098`). ~~These two have none yet.~~ ~~The first two below have none yet.~~

- A reset for PIN recovery asks no second question first. Reason: not material; the page has one form and one button, and the act is the one the form is for, so it is not the C-30 kind (Enter doing something else), by a reading of `PemulihanPin.tsx`. Size S. Owner: Second Eye; words Daisy (Chief Architect, 22 Dec).
- A quality note already reviewed is raised again when the release is locked, and has to be reviewed a second time before publishing (Z-UX, `be317fb42` on `claude/audit-79-world`). Reason: not material; it costs the reviewer a second look and publishes nothing wrong, since the refusal errs on the safe side. Cause by Z-UX’s reading: locking runs `run_mcq_quality` again and writes a fresh finding beside the reviewed one. Size S to M, a database change. Owner: Second Eye; read by Sharon, because a reviewed note may be carried over only if the question is unchanged (Chief Architect, 22 Dec).
- «Mulai pelajaran» is shown after stopping in the middle of a lesson. Reason: wording only, the lesson opens at the saved page. Size S. Owner: Second Eye; words Daisy (Chief Architect, 22 Dec).
- The tour card on a small phone (L-159). Reason: the owner’s decision of 22 Dec. Size S. Owner: Second Eye; look Z-UX (Chief Architect, 22 Dec).
- **Four approved keys that are not in the product, proposed for after 4.1 and with the owner** (Chief Architect, 22 Dec): `laporan.metrik.belum_ada_bukti.sekolah`, `ketiadaan.jumlah.murid.sekolah`, `tolak.arti_peserta`, `menunggu.admin.perpindahan`. Without the third, a participant gets no second line on a refused start (`docs/coordination/ux/completion-4.1/KATA-DI-PRODUK-DAISY.md` on `lane-daisy` at `282a1b236`, part (c)).
- Row 5b of the F-1 key correction, with F1-R2 (the distractor figure still marks the old key as the key): after 4.1, with the 4.5 question statistics. Reason: a decision already taken in `C1W-F1-CORRECTION.md`; by the Chief Architect’s text search no page in `src` reads that figure, so nobody meets it today. Condition: settled before any question-health page is drawn. Size M. Owner: Second Eye; read by Sharon (Chief Architect, 22 Dec).
- ~~The start page of an Uji Penguasaan says neither the pass mark nor that some questions must be right.~~ (now one item with the number of attempts, below) ~~Reason: no approved requirement to say either on that page was found (owner rulings, active governance, unit specifications, the certificate conditions specification; `D2-CERTIFICATE-CONDITIONS-SPEC.md:241` says «what counts» and does not define it). Size S. Owner: Second Eye; words Daisy (proposed).~~
- What a learner is told before an Uji Penguasaan: the number of attempts, the pass mark, that some questions must be right (C-100). Reason: no approved line asks for it on that page, and the learner is refused with a named reason when no attempt is left. Size S. Owner: Second Eye; words Daisy (proposed).
- A leader’s page for one learner gives each result without its chapter or date (C-101). Reason: not material (the reviewer). Size S. Owner: Second Eye; words Daisy (proposed).
- A code comment at `src/app/lapor/saya/page.tsx:24` still speaks of «within one school day»; no page says it. Reason: a comment, not a promise on the page. Size S. Owner: Second Eye (proposed).
- The handbook draft (not on `main`) is out of date for 4.1: marks and explanations per question after the Uji Penguasaan (ruling 74a), the «predikat» on the certificate and its check (ruling 59), its 4.2 labels (ruling 72). Reason: off `main`; handbook work resumes after 4.1. Size: in the handbook’s status report. Owner: Pete.
- The public website draft (not on `main`, not published) names AI drafting with no note, and says «mastery» where no judgement of mastery is meant. Reason: off `main` and not published, so not 4.1. Size S (proposed). Owner: open (Chief Architect, 22 Dec).

- A teacher is not shown that a learner continued on another device (C-95, TP-31, SR-11). Reason: the owner’s answer of 22 Dec. Size: a small new read (the reviewer). Owner: Second Eye (proposed).
- Resuming in one step after reinstatement (AD1-14, confirmed by the Chief Architect). Reason: the owner’s answer of 22 Dec. Size: not given. Owner: Second Eye (proposed).
- An extended closing date reaching a learner already inside a Pemetaan Awal that had one (OW-05). Reason: the owner’s answer of 22 Dec; in 4.1 the form says so. Size: not given. Owner: Second Eye (proposed).

### From the unit specifications

Where a specification gives no reason, size or ~~owner~~ our own wording:: «struck in the approved specification, not material», S, Second Eye, words Daisy (the Chief Architect, 22 Dec). Files: `docs/post-4.1/S2B-SPEC.md`, `S3A-SPEC.md`, `S3B-SPEC.md`, `D2-DECISION-CARD-SPEC.md` (branches `claude/s2b-spec`, `s3a-spec`, `s3b-spec`, `d2-spec`), `S4-UNIT-SPEC.md` (branch `claude/gracious-lamport-0m1qjr`), `docs/post-4.1/k1/K1-STEP0-MAP.md` (branch `ar79/k1-records`).

| Item | Source line | Reason | Size | Owner |
|---|---|---|---|---|
| The working-dot chevron shift | S2B §2; S3A §2; S3B §2 | struck in the approved specification, not material | S | Second Eye; words Daisy |
| The three review-marker keys in the annotation scan, and the retired keys | S2B §2; S3A §2; S3B §2 | struck in the approved specification, not material | S | Second Eye; words Daisy |
| «Perpindahan» (its key `menunggu.admin.perpindahan` is one of the four above) | S2B §2; S3A §2; S3B §2; D2 «Not in D2» | D2: no such row exists today | S | Second Eye; words Daisy |
| The permission catalogue's class audience for leaders, reconciled | S2B §2 | struck in the approved specification, not material | S | Second Eye; words Daisy |
| A calculation date on the leader pages | S2B §2; S3A §2; S3B §2; D2 «Not in D2» | S2B: no data source | S | Second Eye; words Daisy |
| The evidence-derived suggestion and «Lewati» | S3A §2 (R12); D2 «Not in D2» | new data about a teacher's decisions, new behaviour: a 4.5 candidate | S (none given) | Second Eye; words Daisy |
| Any record of what a reviewer opens | D2 «Not in D2» | new behaviour: a 4.5 candidate | S (none given) | Second Eye; words Daisy |
| For a professional-learning participant, the held line on the chapter page names «Guru Anda», though the platform admin decides | S4 §B | S4: the home says so today | S | Daisy |
| The pass-mark line at `src/app/konfigurasi/page.tsx:1087` | S4 §G, item 4 | struck in the approved specification, not material | S | Second Eye; words Daisy |
| A later English wording for «Belum dapat disimpulkan» (L-97), checked for every context | S4 §I | the owner's suggestion, left to the after-4.1 review | S | the reviewer confirms; words Daisy |
| A school-level field for «kamu» (K1 option A; also PoR, above) | K1 step map §9, item 1 | a new write path and a migration, beyond AR-79's correction scope | S (none given) | Second Eye; words Daisy |

Not put on this list:
- **The two maintenance lines** (`pemeliharaan.darurat.aman`, second sentence; `pemeliharaan.darurat.asesmen`): S4 put them after 4.1, and the ~~owner~~ our own wording: later did not accept that («correct in 4.1», C-16). `pemeliharaan.darurat.aman` is **with the owner** (the words owner's row 8, as the Chief Architect reported it).
- Accepted exceptions the specifications name are already rows: S4-10, C-11 (O-2), C-22 (R11).
- The Siapkan overlap goes after 4.1 only if it needs markup or words (S4 §F; S4-08). The browser's own message on the e-mail and name forms is «note only» (S4 §E2), not put after 4.1.

## Before the first real school

- A successful sign-in by link is proven by a controlled test before sign-in links are switched on (CP-07, not a 4.1 item; `PR-30` in the readiness register).
- A route for errors and reports that somebody watches, and named support people (`PR-12` and `PR-15`, both GAP; the reason behind UP-04).

Two lists are to be settled later, by title only (~~owner~~ our own question,, 22 Dec): «before AI is switched on» and «before the first real school». Their contents come from the Chief Architect after the reviewer’s reading; the two items above are not that list.

## Approved words against the product

The words owner compared every approved word list with `main` `7ced3343c`, by script and by eye; nothing was run or rendered: `docs/coordination/ux/completion-4.1/KATA-DI-PRODUK-DAISY.md` on `lane-daisy` at `282a1b236`. It is the place for that comparison, with its own limits (rows that name keys without words, and unkeyed prose, only partly compared); its rows are not copied here. What it leads to: C-96, C-97; W-01 to W-06 (the eight other absent keys); the four keys on the after-4.1 list; `laporan.murid_seluruh_sekolah`, still with the words owner.

## The words owner’s and the reviewer’s claims that were wider than their evidence (22 Dec, as given)

Entered as written and as the Chief Architect relayed them; «I» is the row’s own speaker. Only the reviewer’s cleared points are here. The reviewer struck their own lines at `faac3bc71` and added notes at `d9bc294db`, on their branch.

| Id | Said | Evidence shows | Missing | Status |
|---|---|---|---|---|
| DY-01 | Daisy said «§2 / screens PASS»: E1, E2a, E4a, E4b1+E4b4, E4b2, E4b3, E4c, E4d, E5, E7, K1-r5, S1, S2a, S2b, S3a, S3b, D1, D2 | Z-UX’s written records; I opened no screenshot for any of these 18 | my own sight of any of those screens (layout, wrapping at 320 and 390, focus ring, spacing). For S1 I wrote «Seen and accepted … ✓ drawn»: I had seen neither | UNVERIFIED |
| DY-02 | «§2 PASS»: AR-D2, AR-D3, KC1, E3a, E7b, W1, H1-r1, M1 | 1 to 9 screenshots each, the rest Z-UX’s text | the other pictures of those walks | UNVERIFIED |
| DY-03 | In the S3a final on `4cf698d1`: PD evidence page «peserta» 5, «murid» 0; journeys and CI green | I re-read only the branch head; the rest was relayed to me | my reading of record `2494dbdbd` and of CI | UNVERIFIED |
| DY-04 | S3b «§2 PASS» | the certifying result kept the counts after the retake, not before «what to do» (block 05); I passed it. See C-12, S3b-04 (in S4) | still so: no primary-school learner, «both unmet» state or primary-school certificate list was walked | FAIL |
| DY-05 | «words PASS» (every unit) (a statement that was untrue) | the changed rows equal my table and pass the banned-word scan | that each sentence is true in every state where it is drawn; my later sweep of main found untrue ones | ~~UNVERIFIED~~ FAIL |
| DY-06 | Accessibility, my own area, inside every «§2 PASS» (and «plus accessibility» on S2a) | Z-UX’s accessibility-tree and automated checks | a live screen reader on any unit, and any keyboard pass of my own | UNVERIFIED |
| SH-01 | The S2b FINAL said the class headcount was removed from the leader’s view | only the participants card was, and two places still show it | corrected with DC-37 | FAIL |
| SH-03 | Retrospective rows 18, 33, 60, 64 and 65 were called VERIFIED | on reading; no failure seen by the reviewer | the failure seen. The rows are back to OUTSTANDING until then | UNVERIFIED |
| SH-08 | «Nothing else shows a class count» | rests on a text search and reading | no page drawn; print and saved copies not looked at | UNVERIFIED |
| SH-09 | The B, D and G records say who can read or run what | tried on the reviewer’s stand-in database with imitated hosted roles and default grants | the same on the real stack | UNVERIFIED |
| SH-11 | (A) E5, 11 Dec, «content MET» (L-38) | my checklist covered the closed-source rule only; the finding also named the sending school’s name, not built (C-74) | the finding: NOT MET | FAIL |
| SH-12 | (B) E6, 11 Dec, «MET» (L-152) | the database lock proved by removing it; the page still offers «Lepaskan» to the last administrator (C-77) | the finding: NOT MET | FAIL |
| SH-13 | (C) S3a FINAL, 21 Dec, «U15 guards every audit line» | a fixed list of the classes S3a removed | later removals: not guarded | UNVERIFIED |
| SH-14 | (D) AR-D3 sweep, 7 Dec, «complete», «nothing is missing» | my own reading, marked a hypothesis at its head, never tested | a test | UNVERIFIED |
| SH-15 | (E) H1 review (15 Dec) «none left», S1-r1 FINAL (16 Dec) «no other reader exists» | text searches only | a reading of every reader | UNVERIFIED |
| SH-16 | (F) As a rule, every unit verdict of those weeks | it judged the unit against its spec, checklist and my conditions, not against each finding listed to the unit; A and B are two where that left a finding open | the others have not been checked that way | UNVERIFIED |

## The builder’s claims that were wider than their evidence (22 Dec, as the Chief Architect relayed them)

Eleven lines from the builder’s own report. SE-01 to SE-03 were entered first and keep their ids. Said by the builder of their own work; by cause in `RETROSPECTIVE.md` §9.

| Id | Said | Evidence shows | Missing | Status |
|---|---|---|---|---|
| SE-01 | A unit under review was called proven on its head | its tests had not reached every state | Proof incomplete; under review | UNVERIFIED |
| SE-02 | «S2b, S3a, D2, S3b built and green» | this record has S2b-14, S3a-05, S3a-06, S3b-01 and S3b-07 as FAIL (seen on main `b6a7f2a9`) and D2-04 as omitted: the tests followed each unit’s specification, not the rulings behind it | tests held against the rulings as well as the specification | FAIL |
| SE-03 | The workflow floors were DONE | no single full green run on that head (1275 passed, 5 failed: 2 fixed and re-run alone, 3 need the database suites) | one full green run on the head, and a run on a real runner · carried by: D-01 (the floors, still open: PR #159 is red) | UNVERIFIED |
| SE-04 | W1 (14 Dec): «41 files» and «275 sites» | wrong: 70 files, 274 sites | the counts taken from the tree | UNVERIFIED |
| SE-05 | H1 (15 Dec): the head reported ready for the next stage | on targeted tests; the full static gate, not then run, failed 5 | the full gate before «ready» | UNVERIFIED |
| SE-06 | S1 (16 Dec): the pull request claimed a check with its planted fault; also «seven date calls without a locale» (a statement that was untrue) | the builder’s own merge had dropped the check from the manifest, so it had not run; the date calls were not a fault | the check listed and run on that head | ~~UNVERIFIED~~ FAIL |
| SE-07 | S2a (17 Dec): frozen on local evidence | CI failed 3 app tests, one of them a real fault | CI read before the freeze | UNVERIFIED |
| SE-08 | Unit 19 (18 Dec): pushed as ready | CI was red: the local database held a second class that a fresh one lacks | a run on a fresh database | UNVERIFIED |
| SE-09 | S2b (18 Dec): «static gate passed» | those counts left 414 database tests skipped; a real failure was among them | no skipped test counted as passed | UNVERIFIED |
| SE-10 | S3b (22 Dec): local results reported | CI, not read, was red; one walk had not run in the local chain | CI read before the report | UNVERIFIED |
| SE-11 | E5 (11 Dec): the reviewer’s copy was said to have gone | it had not been delivered | the delivery confirmed | UNVERIFIED |

## The coordinator’s claims that were wider than their evidence (22 Dec, as given)

In the Chief Architect’s words; «I» is the Chief Architect.

| Id | Said | Evidence shows | Missing | Status |
|---|---|---|---|---|
| BB-01 | S2b, S3a, D2, S3b and earlier A2a, A3 passed on to the owner as complete | I had not compared any of them with its list of approved items; this record has items of them open | a comparison by id before the word «complete» | FAIL |
| BB-02 | the reconciliation called complete | sources were still unread; it was finished only on 22 Dec, 20:46Z | the list of sources with a reader and a date | UNVERIFIED (corrected; until the reviewer has looked) |
| BB-03 | the owner’s 33 lines reported as dealt with | I had read only the beginnings of some of them | reading to the end | UNVERIFIED (corrected the same day) |
| BB-04 | S4 estimated at 20 to 30 hours | the builder’s own estimate for a part of it was 23 to 34 | an estimate from the one who builds | UNVERIFIED (corrected) |
| BB-05 | a class was said to move up by itself | it does not; an administrator does it | reading the code before the sentence | UNVERIFIED (corrected) |
| BB-06 | continuing after an interruption described as one step | it is two | the walked journey | UNVERIFIED (corrected) |
| BB-07 | a sentence to the owner about the handling of answers | proof incomplete; under review | under review | UNVERIFIED |
| BB-08 | four approved or owed items had no place on any list of mine: O-322-1, the Audit 79 closure report, the production release note, T-LOCAL-ZERO | found while reading on 22 Dec | one list with ids | UNVERIFIED (entered now; none done) |
| BB-10 | S4 pages: a full test run was reported to the owner (23 Dec 00:34Z: 1,839 passed, one failed) while 94 tests had not run | the tests that need the built app were counted as skipped, with no reason given (Builder Two) | every row whose only test is among the 94 is not tested until a run has carried it; the 94 are the app group (tests that need the built app), left out as a group; ids not yet named | UNVERIFIED (corrected) |
| BB-09 | SC-05: the overlapping-stops case has no test | `A2A-C711` credits two overlapping stops as their union | the test file searched | UNVERIFIED (corrected 22 Dec) |

## A04: each owner ruling and where it is held (22 Dec)

A04 asks for a disposition for every ruling. Until now the matrix had rows only for what a ruling asks of the product, so most rulings had no line of their own. This table gives each one a line. It says **where** a ruling is held, not that it is met: the named rows carry that. «Nothing of the product» is the record keeper’s reading of the ruling’s line in the file, for Bob and Sharon to check. The later answers have their own sections above.

| Ruling | Line | Where it is held |
|---|---:|---|
| 1 | 26 | rows TP- (the plan the ruling approves) |
| 2 | 27 | rows SI-01 to SI-07 |
| 3 | 28 | rows SI-06 |
| 4 | 29 | nothing of the product: how the work is run |
| 5 | 30 | nothing of the product: how the work is run |
| 6 | 31 | nothing of the product: how the work is run |
| 7 | 32 | rows AD1- (the addendum the ruling approves) |
| 8 | 33 | nothing of the product: how the work is run |
| 9 | 34 | nothing of the product: how the work is run |
| 10 | 40 | nothing of the product: an acceptance or closing record |
| 11 | 41 | rows AD1-01 |
| 12 | 42 | rows AD1-02; the order and the review route are how the work is run |
| 13 | 43 | rows AD1-12, AD1-18 to AD1-20 |
| 14 | 44 | nothing of the product: a one-off authorisation |
| 15 | 45 | nothing of the product: how the work is run |
| 16 | 46 | nothing of the product: how the work is run |
| 16a | 48 | rows C-45 |
| 17 | 54 | rows AD1-02 |
| 18 | 55 | rows CP-08 |
| 19 | 56 | rows AS-01 |
| 20 | 57 | rows RU-01 |
| 21 | 58 | rows AD1-05, LF-01, LF-02 |
| 22 | 59 | rows AD1-05, LF-03 |
| 23 | 60 | rows RU-02 |
| 24 | 66 | rows GV-05, TP-02 |
| 25 | 67 | rows AD1-09, BN-01, BN-04, BN-05 |
| 26 | 68 | rows D-08 |
| 27 | 74 | rows D-09, RU-03 |
| 28 | 75 | rows RU-04 |
| 29 | 76 | rows AD1-21 |
| 30 | 77 | rows AD1-21 |
| 31 | 83 | rows AD1-18 |
| 32 | 84 | nothing of the product: an order between two batches; the class-scoped window is AD1-18 |
| 33 | 85 | rows AD1-12 |
| 34 | 91 | nothing of the product: provider evaluation; no product change |
| 35 | 92 | nothing of the product: provider evaluation; no product change |
| 36 | 93 | nothing of the product: provider evaluation; no product change |
| 37 | 94 | rows AD1-22, AD1-26, TP-40 |
| 38 | 95 | rows C-47, AD1-28 |
| 39 | 96 | rows AD1-28, RU-05, TP-39, C-47 |
| 40 | 97 | rows C-46, PZ-07 |
| 41 | 98 | rows C-48, AD1-30 |
| 42 | 99 | rows PZ-03, RU-06 |
| 43 | 100 | nothing of the product: provider evaluation; no product change |
| 44 | 101 | rows RU-07 |
| 45 | 102 | nothing of the product: a one-off authorisation |
| 46 | 103 | rows RU-08 |
| 47 | 104 | nothing of the product: a one-off authorisation |
| 48 | 105 | nothing of the product: provider evaluation; no product change |
| 49 | 106 | nothing of the product: provider evaluation; no product change |
| 50 | 107 | nothing of the product: provider evaluation; no product change |
| 51 | 108 | nothing of the product: provider evaluation; no product change |
| 52 | 109 | nothing of the product: provider evaluation; no product change |
| 53 | 110 | nothing of the product: an acceptance or closing record |
| 54 | 111 | after 4.1: the rationalisation milestone |
| 55 | 112 | rows ZR-08 (D-1), RU-09 to RU-12 (D-2), ZR-18 (D-6); D-3 is after 4.1; D-4, D-5, D-7 to D-9 are how the work is run |
| 56 | 113 | nothing of the product: its containment is lifted by ruling 88; the rest is how the work is run |
| 57 | 114 | after 4.1: the adult pilot follows acceptance |
| 58 | 115 | nothing of the product: how the work is run |
| 59 | 116 | rows RU-09 to RU-12 |
| 60 | 117 | nothing of the product: a one-off authorisation |
| 61 | 118 | nothing of the product: a one-off authorisation |
| 62 | 119 | nothing of the product: a one-off authorisation |
| 63 | 120 | nothing of the product: an acceptance or closing record |
| 64 | 121 | nothing of the product: a one-off authorisation |
| 65 | 122 | nothing of the product: how the work is run |
| 66 | 123 | after 4.1: Guest mode, 4.5 |
| 67 | 124 | after 4.1: Guest mode, 4.5 |
| 68 | 125 | after 4.1: Guest mode, 4.5 |
| 69 | 126 | after 4.1: compatibility policy |
| 69a | 127 | after 4.1: browser policy |
| 69b | 128 | ~~nothing of the product: tests run on Chromium only; the final record says so~~ rows RQ-12 |
| 70 | 129 | nothing of the product: how the work is run |
| 71 | 130 | rows OD-01, SR-01 |
| 72 | 131 | rows SR-37 |
| 73 | 132 | after 4.1: delivery in 4.5; PR-3 on the release list, needed before any real transfer |
| 74 | 133 | rows RU-13, RU-14, S3b-04 |
| 74a | 134 | rows RU-13, RU-14, S3b-04 |
| 74b | 135 | rows C-49, S3b-04 |
| 75 | 196 | rows ZR-12 |
| 76 | 203 | rows ZR-12 |
| 77 | 204 | rows ZR-11 |
| 78 | 211 | rows C-89, RU-16 |
| 79 | 219 | rows under «Audit 79 findings», PoR- and the ledger table (the ruling places the audit after 4.1; later rulings opened it) |
| 80 | 239 | nothing of the product: an acceptance or closing record |
| 81 | 240 | rows RU-17, RU-18 |
| 82 | 251 | nothing of the product: how the work is run |
| 83 | 252 | nothing of the product: the test environment; section H |
| 84 | 253 | nothing of the product: the test environment; section H |
| 85 | 254 | nothing of the product: provider preparation; no product change |
| 86 | 255 | nothing of the product: the test environment; section H |
| 87 | 256 | nothing of the product: a one-off authorisation |
| 88 | 257 | nothing of the product: an acceptance or closing record; its release condition is on the release list (the step before the Z promotion) |
| 89 | 258 | nothing of the product: how the work is run |
| 90 | 259 | rows RG-02, RU-19 |
| 90a | 260 | after 4.1: the support ticket system, 4.5 |
| 90b | 261 | after 4.1: the direction for support, 4.5 |
| 91 | 262 | rows RU-15 |
| 92 | 263 | nothing of the product: a one-off authorisation |
| 93 | 264 | nothing of the product: how the work is run |
| 94 | 265 | nothing of the product: an acceptance or closing record |
| 95 | 266 | nothing of the product: how the audit plan is made |
| 96 | 267 | rows RU-20 |
| 97 | 268 | rows RU-21 |
| 98 | 269 | rows CP-08; PR-22 on the release list |
| 99 | 270 | rows PoR-22, D-10 |
| 100 | 271 | rows RU-22 |
| 101 | 272 | nothing of the product: a one-off authorisation |
| 102 | 273 | nothing of the product: a one-off authorisation |
| 103 | 274 | nothing of the product: a one-off authorisation |
| 104 | 275 | nothing of the product: a one-off authorisation |
| 105 | 276 | nothing of the product: how the work is run |
| 106 | 277 | nothing of the product: a test correction; section G |
| 107 | 278 | nothing of the product: how the work is run |
| 108 | 279 | nothing of the product: how the work is run |
| 109 | 280 | nothing of the product: how the work is run |
| 110 | 281 | rows RU-23 |
| 111 | 282 | nothing of the product: how the work is run |
| 112 | 283 | rows RU-24 |
| 113 | 284 | rows RU-24 |
| 114 | 285 | rows RU-24 |
| 115 | 286 | nothing of the product: how the work is run |
| 116 | 287 | nothing of the product: a one-off authorisation |
| 117 | 288 | nothing of the product: how the work is run |

## A03: the approvals before 22 December, matched

**Plan of record, 1 to 21 December.** Found by searching it for lines that name an act of the owner (414 lines) and reading those; an approval recorded without the word `owner` would be missed. Entries that repeat one decision are one line here. 100 lines: 39 held by a row, 9 after 4.1, 47 about how the work is run, 4 replaced by a later decision, 1 whose status is held in the restricted repository. Where a row did not state a qualification, it has its own row below. Matching is by my reading; no second reader yet.

| Date | Plan of record lines | Approval, in short | Held by |
|---|---|---|---|
| 1 Dec | 678-721 | Knowledge-base decisions KB-A to KB-E | how the work is run |
| 1 Dec | 723 | Roadmap Revision 3.3 is authoritative | how the work is run |
| 1 Dec | 734-735 | Merge delegation for documentation; knowledge base updated at each milestone | how the work is run |
| 1 Dec | 767-776 | Named safeguarding contact and alternate before sensitive reporting; scanner correction; author check deferred | D-07 (contact); the rest is how the work is run |
| 1 Dec | 814 | Guidance principle; first-experience instrument; first-use guidance for leaders | after 4.1 |
| 1-2 Dec | 829-907 | Pause points and pace | how the work is run |
| 2 Dec | 877-891 | CI resource directives and their merge | how the work is run |
| 2 Dec | 933 | Retake within the limit until passing; none after a pass (L-166) | PoR-01 |
| 2 Dec | 973 | Design refined after 4.1 | replaced on 17 Dec (line 5008) |
| 5-6 Dec | 995-998 | Report Studio, Karya, Continuity and the 4.5 to 5.0 roadmap | after 4.1 |
| 6 Dec | 999-1001 | Resumption and the designer’s brief | how the work is run |
| 7 Dec | 1014-1069 | Automate the checks; the container stops | how the work is run |
| 7 Dec | 1074-1095 | The audit capture run on demand only | how the work is run |
| 7 Dec | 1085 | Every non-zero count gives an understandable route to its decisions, where permissions allow | AQ-01 |
| 7 Dec | 1083-1089 | Design observation, a hardening correction, two investigations | how the work is run |
| 7 Dec | 1118 | Product questions of the design grammar | replaced by Design Rules Version 1 (line 5055) |
| 7 Dec | 1137 | The school-grid finding looked at first | replaced by AR-D2 (line 1162) |
| 7 Dec | 1162 | AR-D2: different tests are never pooled into one figure | PoR-08 |
| 7 Dec | 1181 | One count-only read of production | how the work is run |
| 7 Dec | 1203-1216 | An old project is out of scope | how the work is run |
| 7 Dec | 1218 | School-level figures included in AR-D2 | PoR-08 |
| 7 Dec | 1241-1347 | Walker independence; context renewal | how the work is run |
| 7 Dec | 1265 | Shared component foundation first after 4.1 | after 4.1 |
| 7 Dec | 1372-1413 | Economical pace; an environment change | how the work is run |
| 7 Dec | 1543-1666 | Safeguards first; knowledge base completed | how the work is run |
| 7 Dec | 1668 | AR-D2 needs both kinds of evidence | how the work is run |
| 7 Dec | 1698 | No AI or model identifiers in commit messages | how the work is run |
| 7 Dec | 1727 | The pull-request footer accepted | how the work is run |
| 7 Dec | 1783, 2220 | Push only after preflight (replaced on 16 Dec) | how the work is run |
| 7 Dec | 1901-1958 | Pace; knowledge-base pause; resumption | how the work is run |
| 7 Dec | 2049-2158 | AR-D3: a chapter figure never combines tests, and its bounds | PoR-09 |
| 7 Dec | 2211-2234 | Classify the six findings before any further build | how the work is run |
| 7 Dec | 2243-2302 | Smaller batches | how the work is run |
| 7 Dec | 2304-2316 | The revised plan; closure without the knowledge-base step | how the work is run |
| 7 Dec | 2353-2416 | Overnight terms; completion handed to the Chief Architect | how the work is run |
| 7 Dec | 2428 | A key correction moves only classes not started | PoR-10 |
| 7 Dec | 2429 | Cross-chapter class averages kept for 4.1 | replaced on 22 Dec (D-14) |
| 7 Dec | 2431 | One workflow merge | how the work is run |
| 7 Dec | 2433-2437 | Every sitting scored with the corrected key | PoR-10 |
| 8 Dec | 2453-2509 | Command and database access; pace | how the work is run |
| 8 Dec | 2538 | School codes are guaranteed distinct, and a test forces the clash | AQ-02 |
| 8 Dec | 2546-2604 | Day-close and stopping points | how the work is run |
| 9 Dec | 2671 | A one-line CI change | how the work is run |
| 9 Dec | 2711 | Later units restructured, 16 to 11 | UN-01 to UN-24 and the unit rows |
| 9 Dec | 2743-2758 | Standing merge authorisation; continue through E7 | how the work is run |
| 10 Dec | 2816 | Pause | how the work is run |
| 11 Dec | 2995-3058 | Test isolation, team direction, verification engineer | after 4.1 |
| 11 Dec | 3082-3093 | The E6 finding dispositions (one re-rated at close) | D-06 |
| 12 Dec | 3208 | Observations for rationalisation | after 4.1 |
| 12 Dec | 3212-3226 | The head-of-department reporting screen is mandatory for 4.1 | PoR-12 |
| 12 Dec | 3237-3253 | How that unit is run; nothing approved is deferred without the owner | how the work is run |
| 12 Dec | 3255 | Finish one unit, the next another day | how the work is run |
| 13 Dec | 3280 | Revision 3.3 stays authoritative | how the work is run |
| 13 Dec | 3300-3310 | Randomisation findings closed by proofs; no further migration | UN-04 |
| 14 Dec | 3322-3327 | A repair of the CI gate | how the work is run |
| 14 Dec | 3310-3343 | Paper and Post-Assessment; engineering resilience | after 4.1 |
| 14 Dec | 3345-3352 | Narrower read for heads of department | UN-01 to UN-03 |
| 14 Dec | 3359-3416 | Preparation and provisional positions | how the work is run |
| 14 Dec | 3420-3448 | Knowledge-base work for one member | how the work is run |
| 14 Dec | 3450-3465 | The F/G/H plan, decisions 1 to 8 | UN-01 to UN-24, PoR-15, UP-01 to UP-08 |
| 14 Dec | 3482 | The question-frequency count: open sittings excluded | D-02 |
| 14 Dec | 3483 | The seed-secrecy proof covers every role | UN-04 |
| 14-15 Dec | 3554, 3811-3885 | Wording clarification; pace | how the work is run |
| 15 Dec | 4064 | Primary school needs affirmative evidence; «Anda» when unsure | US-10 |
| 15 Dec | 4067 | A residual deferred outside its unit | after 4.1 |
| 15 Dec | 4141-4511 | Specification revisions, lessons, gates, pauses | how the work is run |
| 16 Dec | 4571 | History left as it is; one test correction | how the work is run |
| 16 Dec | 4581-4676 | CI reliability work and a time limit | how the work is run |
| 16 Dec | 4621-4627 | The author journey of the Studio unit | UN-15 |
| 16 Dec | 4659-4663 | The last unit covers the whole application | PoR-15 |
| 16 Dec | 4695-4696 | The interface follows the reader’s language; entered data stays | S2a, AQ-03 |
| 16 Dec | 4697-4717 | What was typed never crosses accounts on a shared device | PoR-13 |
| 16 Dec | 4722-4742 | Handover readiness and a fresh reader | verification sheet, section J |
| 16 Dec | 4754-4762 | Complete CI as the full-suite evidence | how the work is run |
| 16 Dec | 4780 | Eight operating policies; knowledge base; parallel work | D-07 (policies); the rest is how the work is run |
| 16 Dec | 4795-4815 | Observations; a wording pre-check | how the work is run |
| 16 Dec | 4819-4833 | The log exposure settled: logs count | UN-18, L1 |
| 16 Dec | 4823-4849 | Pause; pace | how the work is run |
| 17 Dec | 4871-4872 | Logging unit first, guard unit after | L1, Guard unit |
| 17 Dec | 4877-4944 | Restricted matters | Status is held in the restricted repository. |
| 17 Dec | 4908 | Test mail image from a pinned mirror | UN-17 |
| 17 Dec | 4948-4949 | The second logging unit and its scope | UN-18, UN-19 |
| 17 Dec | 4951-4975 | Unit count; parallel work | how the work is run |
| 17 Dec | 4989-4990 | The school administrator keeps the dean report | GV-13 |
| 17 Dec | 5008-5012 | The new design is part of 4.1 | D1, D2 |
| 17 Dec | 5014 | Design timing | how the work is run |
| 17 Dec | 5026-5030 | Four design decisions | the S2b rows, the DR- rows |
| 17 Dec | 5033-5034 | One phrase for insufficient evidence | D2-03, D2-04 |
| 17 Dec | 5039-5045 | The learner result and the address rule | the S3b rows, K1 |
| 17 Dec | 5055-5056 | Design Rules Version 1 approved | DR-01 to DR-15 |
| 17 Dec | 5058-5061 | Three refinements | the S2b rows |
| 17 Dec | 5084-5094 | Branch history, a redaction check, pace | how the work is run |
| 18 Dec | 5098 | Only rule or specification breaches block; the rest listed after 4.1 | how the work is run |
| 18 Dec | 5099 | The closure plan | verification sheet, sections J to L |
| 19 Dec | 5100 | Six-point working agreement | how the work is run |
| 19 Dec | 5101 | The leader-surface check at the start of each of the last three units | AQ-04 |
| 20 Dec | 5102 | The retrospective and the closure sweep | verification sheet, section K |
| 21 Dec | 5103 | The teacher’s question page on a certifying sitting | after 4.1 |
| 21 Dec | 5104 | No per-key exception to the word rule | PoR-18 |
| 21 Dec | 5105 | The teacher-tour wording | after 4.1 |

**4.1 rulings** (the table under A04): 124 lines, ~~56 held by rows, 10 after 4.1, 58 nothing of the product~~ 57 held by rows, 10 after 4.1, 57 nothing of the product (69b now has a row, RQ-12). Each of the 56 was read against its rows for its qualification; ten rulings had one that no row stated, entered below. Where a ruling is held by a whole family of rows (the approved plan and its addendum), the conditions were not checked one by one.

### Qualifications that no row stated

| Id | Requirement as approved | Source | What main shows | Status | Read by |
|---|---|---|---|---|---|
| RQ-01 | Internal diagnostics stay accurate while a sign-in says nothing about the account’s state | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 17 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT by reading: the sign-in paths write the locked cause to the server log with a reference (`src/app/masuk/actions.ts:95`, `src/app/auth/callback/actions.ts:45`, `src/lib/aktivasi.ts:176`, `:267`, `src/lib/kartu-masuk.ts:123`, `src/lib/pemulihan.ts:146`, `:229`; `src/app/api/aktifkan/password/route.ts:55`). No test names the log line | UNVERIFIED | — |
| RQ-02 | The completeness notice names no missing record or school unless that is reliably known | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 24 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT by reading: the notice gives a count and a time, no record and no school (`src/lib/hle.ts:3666`, `src/app/konfigurasi/catatan-masuk/page.tsx:131-137`). No test names it | UNVERIFIED | — |
| RQ-03 | The withdrawn explanation’s text is kept on the correction’s audit record, with a durable reference | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 28 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT as test `F13-K16` (statement in `selftest/manifest.json`; body not read); `supabase/migrations/20270117140000_a_key_correction_withdraws_the_explanations_it_makes_stale.sql` (by name) | UNVERIFIED | — |
| RQ-04 | AI use has no unlimited consumption without an approved allowance, and no automatic overage charge | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 38 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT `supabase/migrations/20270128100000_every_ai_refusal_records_its_code.sql:163-164` (refused past the allowance); test `C3W-C34` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| RQ-05 | The end or exhaustion of an AI entitlement never stops the use of existing approved questions, assessments, results, reports or certificates | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 39 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT by reading: the school’s entitlement is consulted by the drafting functions and by whether the drafting button is drawn (`supabase/migrations/20270122190000_a_draft_s_objectives_are_its_target_lesson_s.sql:149-163`); no other function or page consults it. No test names it | UNVERIFIED | — |
| RQ-06 | A pass mark of 0 is not permitted: the range is 1 to 100% | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 78 (K-07) | PRESENT `supabase/migrations/20270123120000_a_pass_mark_has_a_floor.sql:21-23` | UNVERIFIED | — |
| RQ-07 | A person can understand an unsuccessful operation, its consequences and the recovery | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 81, point 7 | ~~NOT ESTABLISHED (not read for this row)~~ NOT ESTABLISHED: a reading cannot show it; it needs a walk | UNVERIFIED | — |
| RQ-08 | Removing the percentages keeps the calculations, the passing requirements, the historical evidence and the educator’s access; non-certifying results are unchanged | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 91 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT by reading: the teacher’s page still draws the figure (`src/app/mengajar/[kelas]/murid/[orang]/page.tsx:96-104`); the migration fills only new columns on old sittings (`supabase/migrations/20270124100000_a_certifying_sitting_offers_no_help_and_discloses_counts_only.sql:87-106`); non-certifying rows unchanged as test `D2R-C08`. No test names the educator’s access or the history | UNVERIFIED | — |
| RQ-09 | The circumstances under which an assessment ended are kept, so a learner understands the result | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 96 (J4) | ~~NOT ESTABLISHED (not read for this row)~~ ~~**PARTLY:** how and when an assessment ended are kept; the learner gets a sentence for the way it ended only where a teacher ended it and it was scored (`src/lib/pengerjaan-kontrak.ts:272`; test `ARC-C404`). Time running out has none on the result (ledger L-63 asked for one sentence per way; see C-65, OD-21)~~ **PARTLY** (confirmed by the Chief Architect, 22 Dec): the learner is told in the player and on the home card (`sync.waktu_habis`, `src/app/belajar/page.tsx:297`); on the result page only a teacher’s ending has its sentence (`src/lib/pengerjaan-kontrak.ts:272`; test `ARC-C404`). **Correct in 4.1:** Builder Two, package 5, the words of L-63 as widened; no database change. C-65 and OD-21 are the teacher’s side of the same ending | ~~UNVERIFIED~~ FAIL | — |
| RQ-10 | Recovery guidance is improved without weakening account confidentiality | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 96 (J10) | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT as tests `L76-S01` (one neutral line after a reset) and `M1-F01` (the reopening form’s own line) (statements in `selftest/manifest.json`; bodies not read); the account-specific line was withdrawn (ruling 98; L-75) | UNVERIFIED | — |
| RQ-11 | Reinstatement and reopening preserve the account’s identity and historical records | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 100 | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT by reading: reopening and reinstatement end the suspension row and write an audit row; neither deletes the person, a sitting or a result (`supabase/migrations/20270117200000_an_anonymised_person_is_never_reopened.sql:90-139`; `aktifkan_kembali_akun` in `supabase/migrations/20270113130000_an_account_is_suspended_closed_or_anonymised_on_the_record.sql`). No test names it | UNVERIFIED | — |
| RQ-12 | The final record says that the tests ran on Chromium only | `docs/completion-4.1/OWNER-RULINGS-4.1.md`, ruling 69b | NOT ESTABLISHED: met in the final record, which is not written yet | UNVERIFIED | — |
| AQ-01 | Every non-zero count gives an understandable route to the relevant decisions, where permissions allow | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:1085`, `:1207` | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT for «Menunggu Anda», the block the approval speaks of, as tests `ARD-A10`, `ARD-A11` (statements in `selftest/manifest.json`; bodies not read) | UNVERIFIED | — |
| AQ-02 | Two schools never get the same school code, and a test forces the clash | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:2538-2544` | ~~PRESENT for the test fixture’s helper as test `T1-D01` (statement in `selftest/manifest.json`; body not read); the product’s own guarantee NOT ESTABLISHED~~ PRESENT `supabase/migrations/20260926100000_a_school_gives_a_person_a_number.sql:42` (one code, one school, in any letter case); the forced clash is test `T1-D01` (statement in `selftest/manifest.json`; body not read) | UNVERIFIED | — |
| AQ-03 | Changing the language with the same account and school changes the interface only: names and entered data stay, and data, permissions and operations are the same | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:4696` | ~~NOT ESTABLISHED (not read for this row)~~ PRESENT as test `UX1-S0-LANG-01` (statement in `selftest/manifest.json`; body not read): the learner’s cycle and certificate reads make the same calls in both languages, and no source file passes the language to data. Other pages are not driven by it | UNVERIFIED | — |
| AQ-04 | The leader-surface check runs at the start of S3a, S3b and S4 | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md:5101` | NOT ESTABLISHED (not read for this row) | UNVERIFIED | — |

## Screen rules that guard an act, and the database refusal behind each (T-10)

T-10 as worded is not testable; this list replaces it (Chief Architect, 22 Dec). By reading on `main` `7ced3343c`; nothing walked or run~~, and not claimed complete~~. A test’s statement or assertion was found for the refusal; not every bound of every rule is exercised by it.

The table lists the screen rules that were looked at and does not claim to be every rule.

| Act | What the screen asks | The database’s refusal | Test |
|---|---|---|---|
| End or withdraw an assignment | reason of 10 to 300; who | `ASSIGN_REASON_REQUIRED`, `ASSIGN_NOT_ALLOWED` | `F38-W02` |
| End a sitting | reason of 10 to 300; who; not one already ended | `SITTING_REASON_REQUIRED`, `SITTING_NOT_ALLOWED`, `SITTING_ALREADY_ENDED` | `A1-S01` |
| Add time to a sitting | reason of 10 to 300; 1 to 120 minutes; at most three times | `SITTING_REASON_REQUIRED`, `SITTING_MINUTES_INVALID`, `SITTING_EXTEND_LIMIT` | `A1-S01` |
| Allow a sitting to continue on another session | reason of 10 to 300 | `SITTING_REASON_REQUIRED` | `A3-J02` |
| Change an assignment’s times | reason of 10 to 300; closing after opening; who | `SITTING_REASON_REQUIRED`, `WINDOW_INVALID`, `WINDOW_NOT_ALLOWED` | `A1-S06` |
| Ask for one more attempt | reason of 10 to 300 | `SITTING_REASON_REQUIRED` | `A1-S05` |
| Decide a request for one more attempt | reason when refusing; not one’s own; who | `ATTEMPT_REASON_REQUIRED`, `ATTEMPT_OWN_REQUEST`, `ATTEMPT_DECISION_NOT_ALLOWED` | `A1-S05` |
| Start a certifying assessment | attempt limit; no retake after a pass | «cannot start this assessment» (INV-27), `PASSED_IN_FORCE` | `F38-O01`, `F37-R06`, `ARC-L1663` |
| Launch a quick assessment | number of questions; who | refused (message only) | `F04-T04` |
| Set a pass mark | 1 to 100; a reason; who | refused, `22023` and `42501` (message only) | `Z-K07-01`, `BOB49-S01` |
| Send a package back | reason of 10 to 1000; a reviewer who is not the author | `SENDBACK_REASON_MISSING`, `SENDBACK_NOT_REVIEWER` | `F23-W02` |
| Propose or refuse a key correction | reason of 10 to 300; not one’s own; who | `CORRECTION_REASON_REQUIRED`, `CORRECTION_NOT_ALLOWED`, `CORRECTION_OWN_PROPOSAL` | `C1W-S05` |
| Decide a certificate under review | reason of 10 to 300; who | `CERT_REVIEW_REASON_REQUIRED`, `CERT_REVIEW_NOT_ALLOWED` | `C1W-S06`, `C2W-F3D` |
| Reissue a certificate | reason of 10 to 300; who | `CERT_REASON_REQUIRED`, `CERT_NOT_ALLOWED` | `F38-C02`, `F38-C01` |
| Revoke a certificate | who | refused without the publishing capability (message only) | `F04-T12` |
| Suspend or reactivate an account | a reason of 10 to 300 where one is asked; who | `ACCOUNT_NOTE_REQUIRED`, `ACCOUNT_NOT_ALLOWED` | `F38-A02`, `F38-A03` |
| Reopen a closed account | how identity was verified, 10 to 300 | `ACCOUNT_NOTE_REQUIRED` | `F38-O02` |
| Change or end a staff appointment | reason of 10 to 300; valid dates; who | `STAFF_REASON_REQUIRED`, `STAFF_DATE_INVALID`, `ROLE_UNTIL_INVALID`, `STAFF_NOT_ALLOWED` | `F38-S02`, `F38-S04` |
| Renew a role | reason of 10 to 300; a later end; who | `ROLE_RENEW_REASON_REQUIRED`, `ROLE_RENEW_UNTIL_INVALID`, `ROLE_RENEW_NOT_ALLOWED` | `B0-S02` |
| Revoke a role | a reason | refused without a reason (message only) | `F08-P10` |
| End an enrolment | a listed reason; words for «Lainnya»; a valid date | `ENROL_REASON_INVALID`, `ENROL_EXPLANATION_REQUIRED`, `ENROL_DATE_INVALID` | `F37-E02` |
| Correct an e-mail address | a reason | `REASON_REQUIRED` | `F20-E01` |
| Correct a name or a username | a reason | `REASON_REQUIRED` | `F18-N03`, `F16-U01` |
| Reset a person’s recovery | a reason | `REASON_REQUIRED` | `F16-R01`, `D101-D01` |
| Turn a class-card learner into staff | reason of 10 to 500 | `REASON_REQUIRED` | `F24-K02` |
| Schedule maintenance | a reason; a time to come; who | `MAINTENANCE_INPUT_INVALID`, `MAINTENANCE_NOT_ALLOWED` | `M148-D01` |
| Extend a planned window | a later end; a reason; who | `MAINTENANCE_INPUT_INVALID`, `MAINTENANCE_NOT_ALLOWED` | `A2B-E04` |
| Report a wrong key | a listed reason; note of at most 300; 20 a day; who | `REPORT_REASON_INVALID`, `REPORT_NOTE_TOO_LONG`, `REPORT_DAILY_CAP`, `REPORT_NOT_ALLOWED` | `E7-D01` |

## Still to reconcile

Open pull requests on 22 Dec, neither on `main`, so no row moves on them: #158 «Assessment page and class figures: consistency corrections», and #159 «CI: a missing required test fails the run».

The corrections added since (the «Mulai» unit, the pre-run check, the ended-session unit), and sittings without an end date (PL-01). Nothing here is observed on screen yet.
