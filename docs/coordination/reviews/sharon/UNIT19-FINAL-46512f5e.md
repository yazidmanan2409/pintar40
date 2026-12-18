# Unit 19 (PR #127, who may start a sitting, held by the database's own refusal; tests only): FINAL @ 46512f5edc9f971967463e3c710b948be8b8ce8e

Reviewer: Sharon. Read 2026-12-18 02:02Z from the API and git only. Base 298e23c03 (= main's tip).

**Verdict: content FINAL, confidentiality PASS, on 46512f5ed. No defect found in the shipped function; the unit is tests only.** A head or base move lapses it (main will move before this merges: a plain merge of main, then I compare the test files again; the unit merges after S4, Bob's order).

## What the unit proves (from the log)
- U19-K00 control: the signed-in learner (role authenticated) starts one sitting on their own valid assignment.
- U19-K01: another class of the same school, no active membership under it: «cannot start this assessment: NO_ACTIVE_MEMBERSHIP (INV-27)».
- U19-K02: another school's assignment: «… NO_ACTIVE_ENROLMENT (INV-27)».
- U19-K03: a suspended learner on their own valid assignment: «… PERSON_SUSPENDED (INV-27)».
- U19-K04: after each refusal no sitting exists for the learner or anyone else on that assignment, and the words carry no id, no class name and no school name.
- Plants, red first: u19-1 → U19-K01, u19-2 → U19-K02, u19-3 → U19-K03, u19-4 → U19-K04, each «schema moved and came back»; control db-zr1-gates 8 green; zr1-1 still red; «5/5 plant(s) proved their gate».

## Evidence
- CI run 50197831510, event pull_request, attempt 1, conclusion **success**, updated 01:55:15Z, 19 of 19 jobs success; selftest line «1907 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN»; U19-K00..K04, R1-K01..K03 and A2A-C716 PASS.
- Journeys run 50198290670 (workflow_dispatch, head 46512f5ed), attempt 1, conclusion **success**, updated 01:40:45Z; both jobs success; D1B «blok: 32 check(s), 0 red»; D1P «7 of 7 red as expected».
- preflight:rpc: exit 0, last line «330 identity-bearing argument(s); 18 declared, 312 undeclared» (the builder's reading on a fresh local database at 01:03Z; I did not run it).
- Diff against main: selftest/ only (db/r1.sql 135 insertions with no deletions of existing lines, four plants, plants.json, manifest.json, floor.json, run.ts); nothing under supabase/, .github/, src/ or package files; the supabase diff is empty. The merge of main changed only the two mechanical files (manifest.json, floor.json).
- My first read of 415afb2f7 found BLOCKER U19-J1 (CI red: U19-K01 relied on a second class that a fresh seed lacks); fixed at 04ad7b6d1 (K01 makes its own class inside the rolled-back block), shown red first and green after on a fresh database by the builder, and green in CI here.

## Findings
- BLOCKER: none. Defects in the shipped function: none found; no change under supabase/ was needed.
- NOTE: K02 writes another school's assignment with the table's triggers off inside the rolled-back block, because the assignment guard itself refuses such a row; the block is rolled back and the harness shows «schema moved and came back». Acceptable for a test; the start's own answer is the only gate under test.
- NOTE (record): an assignment belongs to a class or cohort node, not to a named learner, so «another learner's assignment» is tested as a node the caller has no active membership under.
