# ARD3-SWEEP: can the product, by calls alone, put sittings of two definitions in one class's chapter cell?

Asked by Sharon (19:13Z); run by Z-UX on the LOCAL stack only, on main 18e238b9's migrations (no staging, no production, nothing committed to the database:
every probe runs in a rolled-back sub-block). READ-ONLY EVIDENCE; AR-D3 is unaffected.
Script: `ard3-sweep.sql` (run with psql against the loaded audit world + fixture ard2-kisi). Raw output: `ard3-sweep-output.txt`.
Method: each chain uses only the product's own functions, as the persona who may call them (`dunia.sebagai`). The one exception is SETUP, not under test:
six extra learners of class 8S are created with the world's helper `dunia.murid_email` (the product has no function that adds a learner to a class here).
The sittings are sat by `dunia.duduk`, which calls the product's own start/answer/submit functions as the learner.

## Verdicts (Sharon's rule: product calls only = DEFECT; direct SQL or a role that cannot call it = LATENT; unreachable = NOT A DEFECT for this cause)

| Probe | Chain | Result | Verdict |
|---|---|---|---|
| P1a | `save_assessment_definition(null, …)` as the author: a NEW version of the POST_TEST on a published chapter | REFUSED P0001 «a rule is set while its chapter is still being drafted; this chapter is APPROVED» (FD-9, `20261209100000`) | no v2 after release |
| P1b | `save_assessment_definition(v1, {attempt_limit: 5})`: change an interpretive field of v1 | REFUSED, same message | no change after release |
| P1c | `assign_release(same release, same class 8V)` | REFUSED PR050 ASSIGN_EXISTS «this release is already assigned to this class» | confirmed |
| P1d | `assign_release(release A, a SECOND class 8W)` | ok; resolved to **Uji Penguasaan v2**, the newest course-level definition (`release_cycle_definition`: course before module, newest version first). All three definitions were approved together with the chapter, so every class resolves the same one | **NOT A DEFECT** for this cause: v2 can only exist before release, so no class can hold v1 while a later class gets v2 |
| P2 | withdraw the assignment, approve v2, assign again | no product function ends or withdraws a learning assignment (source scan: none callable by `authenticated`). `withdraw_release` (school admin, CAN_PUBLISH) leaves the 4 assignments ACTIVE, and `assign_release` on the withdrawn release is REFUSED PR050 «only a PUBLISHED release is assigned». v2 cannot be approved later either: `langkah_konten` steps every definition of a chapter together | **NOT A DEFECT** for this cause (the path does not exist) |
| P3 | `move_learning_assignment_release(8S's assignment, the correction release)` with sittings | REFUSED PR060 RELEASE_MOVE_STARTED «a correction after a start is a new assignment (INV-24)» | the guard holds for the release move |
| P4 | `ajukan_koreksi_kunci` (school admin) then `tegaskan_koreksi_kunci` (head of department): a key corrected after sittings exist; then six learners of 8S sit | **a mixed cell results, by product calls only** (below) | **DEFECT** |
| P5 | a learner whose Pemetaan Awal was sat BEFORE the correction sits the Uji Penguasaan AFTER it | the POST starts on the NEWEST definition: her PRE is on release R1 (v1), her POST on release R2 (v4): a pair across two releases. Net gain drops her pair (9 pairs for 10 learners), so the pairing is guarded; her result still counts in the pooled readiness and comprehension | part of the P4 DEFECT |

## P4 in detail (class 8S: 5 learners on v1 before, 6 more after)

The correction (`tegaskan_koreksi_kunci`, `20270115110000` line ~1007-1020) publishes a corrected release R2 (a new course, definitions «Pemetaan Awal v2» and
«Uji Penguasaan v4») and calls `koreksi_kunci_pindah` for EVERY active assignment over the question, **with no «not started» check** (that check exists only in
`move_learning_assignment_release`, which P3 shows refusing). Moved assignments: 4 (8S, 8T, 8U, 8V); finished sittings stay on R1 / v1; learners who sit later sit on R2 / v4.
In 8S the cell then holds two releases of one chapter, two definitions:

- `class.chapter_mastery`: two rows with the same title «Bangun Datar»: R1 5 learners, mean 0.7333; R2 6 learners, mean 0.9722. Kept apart (not pooled) here.
- **`class.comprehension`: ONE figure, 0.8636, sample 11** = the pooled mean over both releases, i.e. over sittings of two different definitions (v1 and v4). **POOLED.**
- **`class.net_gain`: ONE figure, -0.15, 10 pairs**, pooled over the two releases (v1/v2 pairs and v4/v2 pairs). **POOLED.** With only 5 learners after (one pair short) it was
  withheld «subgroup», only because one of the two rows had fewer than 5 pairs; it is not withheld because the tests differ.
- `class.readiness_distribution`: 11 learners in one distribution by their latest Uji Penguasaan, v1 and v4 sittings together. **POOLED** (arguably by design: each learner counted once by latest result; Sharon to classify).
- `class.topic_mastery`: AR-D2's rule holds: the two tests give separate rows with their own `test_key` and versions ([1] and [4]); KL-3 `withheld: definitions`.
- `institution.net_gain` and `institution.cohort_comparison`: withheld here for unrelated reasons (other classes below the minimum), so not informative in this world. They read the same class sittings and would pool the same way once the minimums are met; not shown.

So AR-D3's target (a chapter figure that averages sittings of two tests) is reachable through the product, not only through my fixture's direct assignment insert.
The trigger is a confirmed key correction in a school that already has classes in the chapter; it needs no unusual role (the school admin proposes, the head of department confirms).

## For the red test on main (Sharon's rule)

The chain above is the red test: `ard3-sweep.sql` P4 as written. On main 18e238b9 it shows the pooled `class.comprehension` and `class.net_gain` for a class whose
sittings are on two definitions. AR-D3's fix should withhold those two figures (and name the chapter line) for exactly this class; 8X in the AR-D3 harness is the same shape by construction.

## Limits

One school (the bootstrap tenant), one correction, one class. The cohort and school figures were not made readable here. The extra learners were added with the world's helper, not a product function.
No staging or production call was made. Nothing was committed to the database (every block rolled back; the world's 8S still holds 10 sittings).
