# Closure 4.1 · B, D and G: first runs on a stand-in database

**Code:** `main` at `9f9431310`. **Date:** 22 Dec.

**What the stand-in is, and is not.** A plain PostgreSQL 16 with all 337 migrations and the 6 seed files applied. The sign-in, storage and scheduler services are stubs. It is not the Supabase stack and not staging; no screen and no app route was run. All 536 database tests pass on it (536 passed, 0 failed), which is why its results are read at all. Nothing here closes a matrix row by itself: each is re-read on the final version.

## B: expected results against stored results
Expected values were worked by hand from `CLOSURE-B-KNOWN-ANSWER-SETS.md` before reading the stored ones. That file cites scoring policy `pintar-scoring/1`; the policy in force is `/2`.

| Cases | What was run | Result |
|---|---|---|
| K01, K02 | exactly at the mark passes; just under does not (on a 5-item paper) | as expected |
| K05 to K07 | several correct options: fewer, more, wrong set, other order of choosing | as expected |
| K08, K09 | safety question wrong with a high score; right with a low score | not passed, both |
| K10, K11 | unanswered when time runs out, safety question included | as expected |
| K12, K13 | an answer changed, both directions | the latest counts |
| K18, A01 | retake: the latest result is in force; none after a pass; none after the limit | as expected |
| K20 | a key corrected so that a certified result now fails | recalculated, original kept, certificate reads under review; its proposer cannot confirm it and the review cannot confirm a failing result |
| A05 | a teacher ends a sitting, both ways | counted uses an attempt, not counted uses none; later answers refused |
| M01 | a starting-point check answered all wrong | no pass or fail |
| E01, E02 | what is stored for an answer and a change | both records kept, with the sitting's versions; the earlier one cannot be updated or deleted |
| (no id) | what a learner can read of a finished certifying sitting | no key, no per-question mark |

K20 needed a non-synthetic school made inside a rolled-back transaction: a synthetic school cannot certify.

**Not run here:** K03, K04, K17, K19, K21 to K23, M02 to M05, A02 to A04, A06 to A08, P01 to P08, E04 to E06. Figures and professional rows wait for unit B's final version. Late-arrival rows are held and reported to the coordinator.

## D: who may see and do what
- **Another school** (its administrator, teacher, head of department, learner) and **anonymous**: of 32 tables holding the target school's rows, none returned a row. The school's own administrator and learner do read, so the sweep was able to see rows. Outsiders' updates and deletes changed nothing.
- **A classmate**: no row of another learner's sitting, and every function tried on it refused.
- **Anonymous** can execute no function in the public schema.
- **Acts:** a teacher cannot suspend an account or revoke a role; another school's administrator cannot either. A revoked role loses the teacher's read. Certificate revocation is refused to the holder, a teacher, another school's administrator and another learner; done by the school's own administrator; refused the second time; the public check then says revoked.

**Not run:** direct navigation to pages, on-screen messages, print.

## G: deliberately broken rules, against the database tests only
One rule broken at a time, database rebuilt each time, all 536 database tests run.

| Challenge | Break | Tests that failed |
|---|---|---|
| 1 | a safety question answered wrong no longer blocks a pass | `F03-T07` |
| 1 | a score exactly at the mark no longer passes (≥ made >) | **none** |
| 3 | a failing result may hold a certificate | `F20-Q10`, `F37-C01` |
| 3 | a practice sitting may hold a certificate | `F19-Q01` |
| 5 | one read rule opened to everyone | `F01-T13`, `F05-T21` |
| 5 | one read rule narrowed instead of opened, two tried on two tables | one caught (`F04-T12`); **one by none** |
| 9 | the check that a sitting still accepts answers is skipped | `F03-T04`, `F09-R01` to `R03` |

Item 2 of the challenge list is reported to the coordinator. The product's own rules were right in every case: these are breaks made on purpose, on a throwaway database.

**Two tests are wanted** (a test gap, not a fault in the product):
1. A certifying sitting that scores exactly the mark: passed, and eligible for a certificate. It must fail when ≥ is made >.
2. For the read rule that no test guards (which one is with the coordinator): another school's signed-in reader gets no row. It must fail under the narrowed rule.

**Not run:** items 4, 6, 7, 8 and 10 need the application and its screens; items 11 and 12 are the CI checks; item 3's «after a downward key correction» break.
