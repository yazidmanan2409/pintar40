# S3b: the learner and certificate pages on the design blocks (specification)

**Firm line (owner, 18 Dec).** On the final head only a breach of an owner rule or of this specification blocks. Everything else goes post-4.1, each item with a reason, a size and an owner; cheap items are flagged for the owner to pull back.

Status: DRAFT, 21 Dec 2026, against main `0f70da9d2`. Author: Pete. It states what S3b builds, what it does not, the first step (the leader-surface check), the tests (red first), what Z-UX walks and what Daisy checks. **Section 0a is empty until the builder's day-one check lists every page, figure, key and state in scope; Sharon confirms its completeness before she passes this specification.** Where the code was not read to the line, the row says «TO VERIFY (builder)». The design record that governs: `docs/design/ux-elevate/04-FINAL-RECOMMENDATIONS.md` (the S3b row of §4.3; R3), `blok/05-syarat-lulus.md` (block 05), `blok/02-kotak-dan-titik.md` (block 02), `blok/ADOPTION-PLAN.md` (the five implementation conditions), and the S3a specification (`S3A-SPEC.md`), whose shape and working agreement this one follows.

## 0. The first step: the leader-surface check, by call (working agreement, 19 Dec)

Before the first line of S3b is built, the builder runs S2B-U12's method over S3b's pages: enumerate BY CALL and BY IMPORT every shared component the S3b pages draw, and list every leader-facing or educator-facing page that draws the same component. A shared component changed for the learner changes the other readers' pages too. The result is attached to the PR as a table (file, call, reader, verdict), and any hit is fixed in the one authority, not on the page.

What I read on main (the builder confirms or corrects):
- The learner pages are `src/app/belajar/**` (thirteen page files: the home, `hasil`, `sertifikat`, `umpan-balik/[siklus]`, `asesmen/[penugasan]`, and under `[tugas]`: the chapter page, `hasil`, `lanjut`, `pelajaran/[pelajaran]`, `pemetaan`, `penguasaan`, `peta`, `sertifikat`). The certificate-adjacent routes outside `belajar` are `verifikasi/[token]` (public verification), `id/[pintarId]` and `evaluasi`; TO VERIFY (builder) which of them S3b touches.
- The door of a learner page is the learner's own enrolment; a leader or educator reading a learner's page must get the answer of a nonexistent id, not a view. TO VERIFY (builder): the guard of each page, as S3a did for `ajar.kelas`.
- **Rule S3b must not break:** on any leader-facing surface a withheld figure is the phrase alone; the class participants figure and the roster headcount are never drawn on a leader's class view (S2b). A criteria row or tally built for the learner is learner-only by the reader switch, not by the page it sits on.

## 0a. The inventory: every page, figure, key and state in scope

TO BE FILLED from the builder's day-one check (Second Eye). Columns, as for S3a: page · shared components drawn · figures · count-bearing keys · states (ok / nobody / too few, and for a result: result present, absent, withheld, verdict «belum», gate) · shows a result of which sitting kind · reader and verdict. The table is the output of the call and import sweep, and S3B-U10 asserts it: a page, component, figure or key the sweep finds that the table lacks fails the test.

## 1. Scope (in)

| # | Change | Where (main `0f70da9d2`) |
|---|---|---|
| 1 | **Block 05, «Syarat lulus»: the two pass conditions drawn the same way wherever a learner's result is explained.** One row per condition, the title the same whether met or not, the state in words («Terpenuhi.» / «Belum terpenuhi.»), the unmet condition's explanation open by default, the aggregate count sentence, the result word. The must-be-right gate is a boolean: yes or no, never how many required questions were missed and never which. The wording is Daisy's; the child's gloss waits for Sharon's check. **No component exists for it today** (ADOPTION-PLAN row 5): the unit adds one, built once with its guarantees. | `src/app/belajar/[tugas]/hasil/page.tsx`, `src/app/belajar/hasil/page.tsx`, `src/components/` (new); TO VERIFY (builder) which pages explain a result |
| 2 | **Block 02, the tally, on the learner's own pages where they show progress:** the tally sentence first and at most one decorative bar (`aria-hidden`, no role); no row of boxes. No new figure and no new read. | TO VERIFY (builder) |
| 3 | **R3 is a CHECK, not a build:** Z-UX confirms the audit world's school name; a primary-school learner addressed as «Anda» is a defect only if the name holds an SD word. A fix only if real, and in this unit if so. | Z-UX, Daisy |
| 4 | **Places K1 deliberately keeps «Anda» stay as they are** (named in the builder's list). | none |
| 5 | **Row-links and sections** on the S3b pages where lists of destinations or sections are hand-built: `BarisTautan` and `Bagian`. The learner's chapter page is already close to the grammar (S-6) and changes least. | `src/app/belajar/**`; TO VERIFY (builder) counts per page |
| 6 | **The educator guard analogue: each page stays behind its own door** and no page loses it when moved onto a shared component. | `src/app/belajar/**` |
| 7 | **Certificate pages:** the criteria and tally move onto the blocks only where they already show a result. A certificate's validity words (original, recalculated, current) are not changed by S3b; the certificate itself, its signature and its verification are not touched. | `src/app/belajar/sertifikat/page.tsx`, `src/app/belajar/[tugas]/sertifikat/page.tsx` |

## 2. Out of S3b (named so nobody builds them)

Anything on the teacher, leader or administrator pages (S3a and S2b are done); the remaining routes (S4); a change to the calculator, a migration, a grant, a certificate rule or any word not named above; the retired and review-marker keys, the working-dot chevron shift, «Perpindahan» and the calculation date (post-4.1). S3b changes no authority: every result, attempt and certificate is still the database's to decide.

## 3. Tests (red first)

Process (working agreement, 19 Dec): every new test is shown RED on the old code, with the proof in the PR; route tests read the streamed content, not the shell; before freeze the full database-up suite, S2B-U12 and the real-route tests; a pre-freeze checkpoint by Sharon and Z-UX, then one freeze.

| ID | Level | Asserts | Plant (turns it red) |
|---|---|---|---|
| S3B-U01 | unit | Block 05 for each state: both conditions met, one unmet, both unmet, gate unmet; the title identical met or not; the state words; the unmet explanation present by default; ID and EN | a changed title when unmet; a missing state word |
| S3B-U02 | unit | The gate reaches the component as a boolean and the component has no input for a count or a question; a certifying sitting shows counts only | a count of missed required questions drawn |
| S3B-U03 | component | Neutral when unmet: the ring, no amber, no «!», visible in forced colours; 44 px if interactive; wraps at 320 | an amber or «!» mark |
| S3B-U04 | component | Block 02 on the learner's page: the tally sentence first, at most one decorative bar (`aria-hidden`, no role) | a role on the bar; a box row |
| S3B-U05 | render, EVERY page S3b touches | Three readers, each ID and EN: (i) the learner: 200 with the figures as today; (ii) a leader or educator who is not that learner: the same answer as a nonexistent id, byte-identical apart from the typed id; (iii) a holder of two roles in the context that is not the learner's: the redirect, never a silent switch; streamed content resolved before comparing | a page that reads data before its guard (planted on one page); the answer for (ii) differing from a nonexistent id |
| S3B-U06 | static | S3b pages draw lists of destinations through `BarisTautan` and sections through `Bagian` where the builder lists them; `langkah`-like pages with nothing to convert say «no change» so no test demands it | one hand-built list planted |
| S3B-U10 | by call (the check of section 0) | The day-one inventory (section 0a) holds; every non-learner caller of a shared component S3b changes still draws the phrase alone for a withheld figure and no learner-only block | a leader page that draws the learner's criteria block |
| S3B-U11 | render, the result pages | On a certifying (POST_TEST) fixture each page shows counts only: no per-question or per-objective verdict (ruling 74, O-7). A per-question verdict found today on a learner-facing route is a finding for Bob, not a silent change | a per-question verdict line drawn for a certifying sitting |
| S3B-U09 | unit (keys) | Daisy's keys exist in ID and EN; retired keys are gone from the dictionary and the source | a missing EN key; a retired key put back |
| S3B-K01 | scan | The review-annotation scan (D1) stays green over the changed pages in source and built output | a «CATATAN» string on a page |

Journeys: every journey that reads the learner pages by their old words or structure is swept in the same change (the lesson of D2, S2b and S3a): the builder lists them in the PR from a grep of `audit/*.mjs` and `audit/staging/*.mjs`, classified «reads old words or structure» or «only visits». The learner journey (home, test player, result, certificate) is the one S3b verifies as a trace for the same learner (plan of record, S3b entry).

## 4. What Z-UX walks

The learner's home, chapter page, result pages, certificate pages and the next-step pages at 1280, 390 and 320 in ID and EN, for a learner in a primary school and a secondary school, with: no result yet, a passing result, a result with one condition unmet, both unmet, and a certificate. The one phrase on a withheld result; the criteria rows in reading order; the tally block; focus rings whole; 44 px targets; no horizontal overflow; reduced motion; print per page (visible or not). R3: the audit world's school name and the learner's voice. And the other readers' side: a class report and a learner record read by a leader or educator still draw the phrase alone with no learner block.

## 5. What Daisy checks

The criteria rows and state words for every state in both languages (and the read-aloud form), the aggregate count sentence, the child's gloss (Sharon's check first), the tally sentence, plural forms at 1, 5 and 25, the register of the learner's voice in a primary school (R3), and every place K1 keeps «Anda».

## 6. Sharon's conditions carried

Ruling 74 / O-7: counts only, no per-question or per-objective verdict on a certifying sitting; the gate is yes or no, never how many. The S2b rulings: a count only where the reader is authorised for the same group and period. Nothing here adds a figure the learner did not already hold. One fix at the one authority, swept over every caller, and every journey that reads these pages swept in the same change. The build is read on its own frozen head, with CI and journeys on that exact sha.

## 7. Open points for the builder's read

(a) The guard of each learner page and how a non-learner reader is answered. (b) Which pages explain a result and so draw block 05, and where the gate boolean comes from today. (c) Where progress is shown and block 02 fits without a new read. (d) Which of `verifikasi`, `id` and `evaluasi` S3b touches, if any. (e) The shared components the S3b pages import that other readers' pages also draw, for section 0a.
