# AR-D3 sweep review: completeness and the owner's three bounds (Sharon, 2026-12-07 ~18:10Z)

> **Note added 22 Dec:** «Nothing is missing» and «complete» below are my own reading of the calculators and `src/`, never tested; the head of this record says every rating is a hypothesis.

**Read:** `ARD3-SWEEP.md` on `ar79/ar-d3` at 8e48ef376bffd7f0f33aacc045424c755b3623e0 (docs only, on main 18e238b9). Like the sweep, my reading is **code, not tests**: every rating below is a hypothesis until a test settles it.
**The owner's bounds (17:40Z).** A sweep YES joins AR-D3 only when all three hold: (1) the same confirmed root cause, a figure aggregating sittings across more than one test definition; (2) the fix is AR-D2's existing rule; (3) no new calculation rule, architectural change or scope expansion. Anything else is recorded for the owner.

## 1. Completeness
- **Calculators: complete.** I listed every `calc_*` function in `supabase/migrations` (latest definition of each): 17 real calculators, all in the sweep. Class: chapter_mastery (1), comprehension (2), net_gain (3), readiness_distribution (7), misconceptions (11), participants (17-20), topic_mastery (15). Institution: net_gain (5), cohort_comparison (6), safety_gate_pass_rate (10), competency_outcomes (16), participants, verified_credentials (17-20). Item: correctness_rate, distractor_uptake, position_effect (12-14). Plus learner_result (17-20). The four `calc_probe_*` are test probes and are rightly absent.
- **Other functions that aggregate results:** I scanned for any other function that averages, sums or counts results. Beyond the sweep's rows I found `evaluate_session` and `evaluate_session_kunci` (one sitting: NO) and the question-health views (they are the item and misconception views behind rows 11-14). Nothing is missing.
- **`src/`: complete.** I scanned `src/` for means and rates over results. Nothing aggregates across test definitions beyond the sweep's rows: `pengajar.ts` (the before→after pairing, row 4), `hasil-ujicepat.ts` (T1), `siklus.ts`, `evaluation.ts` and `konfigurasi/page.tsx` compute no cross-test figure.
- **Two real gaps in the sweep itself:**
  - **Rows 21-25 were «not read line by line».** I read three. `kesiapan_kelas_per_mapel` counts distinct learners per class and subject (a count of people, no mean): NO. `tujuan_belum_tercapai` is a per-learner list and reads each sitting's own definition: NO. `teacher_question_evidence` counts «answered / correct / presented» per item over the sittings it selects: **the sweep says «one assignment (one definition)», and I could not confirm that from the function.** Treat that row as UNSURE until a test shows what it selects. The management_learner_* and promotion functions I did not read.
  - **Row 11 (misconceptions) may include non-official sittings (not verified).** If it does, that is a separate integrity defect, not a pooling one: practice sittings would count in a class pattern shown to a teacher. It needs its own test now, whatever the owner decides about pooling.

## 2. The three bounds, item by item

| Item | Bound 1 same root cause | Bound 2 AR-D2's existing rule | Bound 3 no new rule or scope | Rating |
|---|---|---|---|---|
| 1 class.chapter_mastery, 2 comprehension, 3 net_gain, 4 before→after | yes | yes (per chapter; a class figure is withheld when any chapter behind it is mixed) | yes, provided it is decided once where it is computed | **JOIN (O1)** |
| 5 institution.net_gain | yes: the same (person, chapter) pairs | yes: the same per-side rule | yes: the same helper, school level | **JOIN** |
| 6 institution.cohort_comparison | literally yes | **no**: it pools over every chapter and every class; AR-D2 defined no cohort cell | **fails**: a new cell, and a new surface | **OWNER** |
| 7, 8, T4, 9 readiness bands and the named list | doubtful: each learner is counted once from their own single latest result; nothing is averaged | **fails**: there is no chapter cell to apply the rule to | **fails**: «whose latest, in which chapter» is a new rule | **OWNER** |
| 10 institution.safety_gate_pass_rate | literally yes | **fails**: a school-wide rate has no chapter cell | **fails**: a new rule; and it counts sittings, not learners (a retake counts twice), a second defect | **OWNER** |
| 11 class.misconceptions | doubtful: a count per code, not a pooled percentage | **fails** | **fails** | **OWNER**, and test the non-official question at once |
| 12-14 item figures, row 22 | unverified | **fails**: no cell | **fails** | **OWNER**, after a test shows (a) whether one item can sit in two definitions and (b) which screens, if any, show these figures to a teacher or learner. If none do, say so, and the owner has little to decide |

**Net gain, «one pre + one post» (Bob's question 3): within the bounds,** as the necessary reading of AR-D2's rule for a figure that is a difference of two sides. Conditions:
- the rule is applied to each side separately, within the chapter cell: one PRE definition and one POST definition. A cell with one PRE and two POST is withheld; one and one is shown;
- AR-D2's order is kept: below the minimum first, then the definitions rule;
- the same helper serves class net_gain, before→after and institution net_gain, so the answer cannot differ between surfaces;
- tests: a cell with 1 PRE and 1 POST still shows; 1 PRE and 2 POST withholds; 2 PRE and 1 POST withholds.

**«Versions vs definition ids»:** I agree it stays as AR-D2 has it. Counting versions would be a new rule, so it goes to the owner.

## 3. What the owner must be told, by name
1. The cross-chapter mean (rows 2 and 6 when each chapter has one test) aggregates different tests into one percentage. It stays outside AR-D3 on bound 3, not bound 1. The owner decides the general rule (my 17:51Z message).
2. Rows 6, 7-9, 10, 11 and 12-14, each with the reason in the table.
3. The non-official-sitting question in row 11, as a possible integrity defect.
4. The sweep's rule gap (d): ad-hoc sittings are excluded only by mode, outside the topic calculators. A test should pin that.

**Verdict on the sweep: COMPLETE for calculators and `src/`, with the two gaps above. AR-D3 may build items 1-5.** Second Eye's design read goes through my usual conditions (red first, a plant red when a mixed-test class draws a chapter figure, the figure and its change both withheld in Daisy's words).

## Addendum 18:37Z: kenaikan_awal_akhir (row 4), Bob's question
Read at supabase/migrations/20270111100000 (lines ~1160-1221, the latest definition). It is granted to `authenticated` (revoked from public and anon), so any signed-in person can call it directly; «the page does not draw it» is not a defence. It does gate on `metric_evaluate('class.net_gain', class, institution) ->> 'status'`: anything but `ok` returns no row. So it is withheld for a mixed-test class automatically **if and only if AR-D3's withhold makes class.net_gain's status something other than `ok`.** If AR-D3 instead keeps status `ok` and marks the figure withheld inside the payload, the gate passes and the pair means leak.
Ruling: it JOINS AR-D3 as a test, and as a change only if that test is red. Same root cause, same rule, one gate, no new rule (bounds 1-3 hold). Required: a red-first test that calls `kenaikan_awal_akhir` directly, as a teacher of a mixed-test class, and gets zero rows; and a plant that goes red if the gate is bypassed. Not drawn is not sufficient. If the function needs restating, the revoke-by-name and DO-assert rule applies, and the migration-count pins move.

## Addendum 18:47Z: class.misconceptions and non-official sittings (ARD3-M01), the mechanism named
Second Eye's test answered «not counted» but named no mechanism. I read it, so that answer rests on a cause and not on one case. The mechanism: `service_cohort_misconceptions` (20270123100000, line ~293) joins `academic_responses`, not `responses`. `academic_responses` (20260928100000, line 75) reads `official_responses`, and `official_responses` (20260912194513, line 118) is `where effective_evidence_class(session_id) = 'OFFICIAL'`, then joins to an ACADEMIC course. So the evidence-class filter is in the response view the misconceptions view reads, not in the misconceptions view itself, and a PREVIEW sitting stops counting when its class is set to PREVIEW, which matches his observation. `calc_class_misconceptions` then reads `scoped_service_cohort_misconceptions` (boundary and minimum only).
Verdict: **NOT A DEFECT (class.misconceptions, official sittings only), by a named mechanism.** Residual, not a defect: the guard is one layer down (a view that does not say «official» in its own text). Keep ARD3-M01 as the plant, so that a future rewrite of `academic_responses` or `official_responses` that drops the filter goes red. The same mechanism covers `service_distractor_uptake`, which also reads `academic_responses` (item figures, rows 12-14): that supports reading them as already official-only; whether one item sits in two definitions is still unverified.
`teacher_question_evidence` NO (one assignment) accepted as a code reading, with his note that he did not search for a second creation path: a hypothesis until a test creates a sitting any other way.

## Addendum 19:58Z: labels after Z-UX's product-path probe (claude/audit-79-world e52892eb), and the L-38 reading
Evidence read as relayed (the probe files are local; I have not read them): P1 refused, P2 path does not exist, P3 refused once a sitting exists; **P4 reached by product calls only**: `ajukan_koreksi_kunci` then `tegaskan_koreksi_kunci` calls `koreksi_kunci_pindah` for every active assignment with no not-started check, so finished sittings stay on R1 (v1) and later ones sit on R2 (v4). Class 8S then shows two same-titled chapter rows, and `class.comprehension` draws ONE figure pooled over v1 and v4.
**Labels (owner's three words):**
- `class.comprehension`, `class.net_gain` (O1): **DEFECT.** Reached by product calls alone; a pooled figure over two definitions is drawn to the teacher.
- `topic_mastery`: **NOT A DEFECT** (AR-D2's rows are separate; KL-3 withheld).
- `readiness_distribution` and followers (`sebaran_murid_kelas`, `murid_perlu_penguatan`, band totals): **NOT A DEFECT on this evidence.** Each learner is counted once against their own latest result; nothing is pooled into a mean. Whether a v1 result and a v4 result of the same corrected chapter may share one distribution is a comparability rule (the owner's versions-versus-ids question), not this root cause.
- `cohort_comparison`: **LATENT.** P4 puts v1 and v4 sittings of one class into the cohort pool, so the code permits it; the probe could not read cohort or school figures (other classes under the minimum), so no red test shows it. Its separate cross-chapter pooling stays the owner's rule.
- `safety_gate_pass_rate`: **LATENT** on the definitions cause (reachable, unread). Its other defect, counting sittings and not learners, is a separate owner item.
- `class.misconceptions`: **NOT A DEFECT** on the definitions question (counts per code, official-only by the mechanism recorded above). PRE_TEST and QUICK pooling stays an owner item.
- Item figures: **LATENT, one read pending**: whether the items of v1 and v4 share ids after a key correction.
**Consequence for AR-D3's detection.** The mixed cell must be keyed by (class, **course/chapter**), not (class, release): after a key correction each release row is single-definition, so a per-release cell would NOT fire and the pooled figure would still be drawn. Pairs that cross releases are dropped from net gain but counted in comprehension: the n differ. The same (class, chapter) key must drive comprehension, net gain, the before→after line and the school figures. Different chapters pooling stays the owner's rule, not this one. Whether `tegaskan_koreksi_kunci` should refuse to move a started assignment is a new rule: the owner's.
**L-38 (Daisy's flag).** `transfer_execute` (20270123150000) may be run by an administrator of EITHER school (`CAN_AUTHORIZE_TRANSFER` on the receiving or the sending institution). Its refusal TRANSFER_SOURCE_CLOSED draws `galat.transfer_source_closed`, whose words name a reason («misalnya karena kenaikan kelas»). So the receiving school CAN be shown a reason on main today: that breaks my A2 («a boolean only to the receiving school, never why»). Severity low (a generic example, not the actual cause), but it is a real departure from the binding. It belongs to E5, kept whole: one helper, and the words chosen by the caller's side: the receiver sees only «tidak dapat dilaksanakan: pendaftaran asal sudah ditutup»; the sender may see the fuller text.
