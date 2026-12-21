# PINTAR: engineering retrospective and lessons learned (D1), private draft

Status: DRAFT, 21 Dec 2026, Pete. Not a pull request and not for merge until closure. Format (owner, 21 Dec): an incident table; for each lesson ONE concrete mechanism that now prevents it, marked DONE or TO DO with an owner. No essays. A learning exercise, not a blame exercise. It does not claim exhaustive coverage: it holds the incidents the repository records support, and says «TO CONFIRM» where a teammate's fact is still needed. Restricted matters appear only as the pointer «Status is held in the restricted repository.» Sources: `docs/knowledge-base/J-lessons.md` (items 1 to 40 and sections 4 to 6), the plan of record, the reviewers' records, the pull requests named.

## 1. Incidents, with the mechanism that prevents each

Columns: **Avoidable** = could the team have prevented it with what it knew at the time (Yes / Partly / No, genuine complexity). **Recurred** = did the same cause appear again. **Status** = DONE (a test, check, gate or written rule exists) or TO DO. A DONE mechanism names where it lives.

| # | When | Incident | Evidence | Root cause | Avoidable | Recurred | Mechanism | Status | Owner |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 Dec | A docs-only change that carried a script failed CI (PR #41) | J-lessons 1 | Local checks not run for a «docs-only» change | Yes | TO CONFIRM | A full local preflight, with its last line quoted with the head, before any push (ACTIVE-GOVERNANCE §4) | DONE | Bob |
| 2 | 7 Dec | A walk was accepted on a superseded head | J 11 | Evidence not tied to a sha | Yes | No | Walks print STALE when the remote head moves and exit non-zero; acceptance names the sha | DONE | Bob |
| 3 | 7 Dec | A push to a frozen head reopened the freeze (#55) | J 12 | No rule to announce first | Yes | TO CONFIRM | Rule: announce before pushing to a frozen head | DONE (rule) | Bob |
| 4 | 8 Dec | Two test fixtures shared a code and main CI went red | J 24 | Fixture collision | Yes | TO CONFIRM | Distinct codes guaranteed; a test forces the collision | DONE | Second Eye (TO CONFIRM) |
| 5 | 8 Dec | A merge call returned empty and had not merged (E4c) | J 26 | Retried before reading the state | Yes | No | State is read before any retry | DONE (rule) | Bob |
| 6 | 14 Dec | The proof-reuse gate stopped all CI on one upstream error | J 19 | An optimisation became a single point of failure | Yes | No | Degraded operation may be slower, never blocked | TO CONFIRM | Bob |
| 7 | 14, 17 Dec | A permitted re-run was spent on a persistent fault; a registry fault hit every job | J 18, 38 | Re-run before diagnosis | Yes | Yes (twice) | An outside registry fault is classified before any re-run | DONE (rule) | Bob |
| 8 | 8 to 14 Dec | One small fix plus a required update from main reset every specialist's evidence three times | J 20 | Evidence pinned to a sha resets wholesale | Partly | Yes (merge order again in S3a, #142 rebuilt twice) | Docs merges one at a time; a docs PR is rebuilt as one commit on the then-current main; a unit's frozen head is merged before docs | DONE (practice) | Bob |
| 9 | Dec | «41 files» was 70; «looks closed» was not closed | J 22 | Counts from cut-off or search-only output | Yes | TO CONFIRM | Counts come from scripts with the full output kept | DONE (rule) | each author |
| 10 | 17 Dec | A reviewer's finding was withdrawn after the path was walked | J 39 | A code reading treated as fact | Yes (caught, no impact) | Yes: my own S2b ruling (row 14) | «A code reading is a hypothesis until the path is walked» (CLAUDE.md) | DONE (rule) | all |
| 11 | 17 Dec | Unit 19: an ownership check was proven for the allowed case only | J §4 | Tests followed screens; no inventory of database entry points | Yes | No | Entry-point inventory, one refusal test per rule | TO DO (post-4.1) | Sharon (TO CONFIRM) |
| 12 | 18 Dec | S2b: findings arrived in waves (cohort lines, per-class readiness, class Murid card, roster headcount) | J §5; S2b spec | The specification listed fewer surfaces than drew the rule | Yes | Pattern from Audit 79 (twelve common causes) | S3a and S3b start from the day-one sweep by call and by import; the inventory table is asserted by test (S3A-U10, S3B-U10); Sharon confirms completeness before passing a spec | DONE | Pete, Second Eye, Sharon |
| 13 | 18 Dec | S2b: the first route test passed because the fixture lacked the case; the first helper compared only the loading shell; a local run skipped the database tests | J §5 | Fixture without the refused case; streamed page not resolved; incomplete manifest | Yes | Yes (about 19 route tests still without the helper) | Working agreement: route tests read the streamed content; the full database-up suite before freeze; every new test shown red on the old code | DONE for new tests; TO DO for the older route tests | Second Eye |
| 14 | 18 Dec | S2b: two rulings crossed (one withdrawn); a headcount ruling was sent without checking the newest record | my own record | A ruling not checked against the newest relayed rulings | Yes | Yes, twice | A ruling log, one line per ruling, read before any ruling is sent | TO DO | Pete |
| 15 | 18 to 19 Dec | About 100 stale one-shot messages re-fired and replayed old instructions | owner message; trigger list | A one-shot schedule left armed after it fired; a placeholder date in the past | Yes | Yes, in several waves | Every message trigger is disabled right after firing; a future placeholder date; no resend of a head a peer already has | DONE (practice); the line in the handover skill is TO DO (a guidance path: Sharon's review) | Pete |
| 16 | 18 Dec | A knowledge-base update held fixture detail and was rebuilt (#130 to #131) | PR #130, #131 | Public-repo wording rules not applied to KB text | Yes | No | The reviewer's outcome sentence used verbatim; neutral wording rule | DONE | Pete |
| 17 | 20 Dec | S3a first frozen head: two journeys red. (1) Two audit scripts still selected a class the unit had removed | PR #140 body; run on the first frozen head | The sweep searched for the selector and judged each file by the page it expected, not by every use | Yes | Pattern of rows 12 and 13 | S3A-U15: every line under `audit/**` that uses a removed class is listed with its page and why S3a does not touch it | DONE | Second Eye |
| 18 | 20 Dec | S3a first frozen head: (2) a reworded sentence said «murid» on a professional-learning class | PR #140 body | The author's tests held the wording as written; no test rendered a participant class on every page that draws the key | Yes | The audience miss had also been a journey finding earlier (TO CONFIRM) | Participant form chosen at the one shared authority; S3A-U13 renders a participant class; the participant is an audience dimension of every specification from S3b (S3B-U12) | DONE | Second Eye, Pete |
| 19 | 20 Dec | S3a specification: a daylight-saving fixture was proposed before the code was read | S3a spec amendment | A fixture proposed from assumption | Yes | No | A specification's fixtures are read from the code first; the builder reads each fixture claim | DONE (practice) | Pete |
| 20 | 20 Dec | S3a specification: five rounds of review changes (inventory columns, every page as the leader-without-grant reader, the result-page test, R9 and block 02 conditions) | the S3a spec history | The inventory was drafted before the builder's day-one list existed | Partly | S3b went in with the list first and needed fewer rounds (TO CONFIRM) | The builder's day-one list is the first input to every specification | DONE | Bob (working agreement) |
| 21 | Dec | D2: an audit-script miss (B4-W8) | TO ASK: Z-UX, Second Eye (the KB records the walk as passing at the frozen head: 13 of 13 including B4-W8) | TO ASK | TO ASK | TO ASK | TO ASK | TO ASK | TO ASK |
| 22 | 15 Dec | A2A-L03 (journeys name A2A-C716): a database concurrency test failed once in H1's first S2 run (head 1ae787aa, 05:29Z), outside H1's files; it passed in the PR's CI (run 49471715824) and on the re-run | plan of record 15 Dec; KB HANDOVER D2 NOTEs | A timing race, not fixed: «red once, not seen again» | Partly (genuine concurrency complexity) | Not red in either S3a journeys run on 21 Dec (one real red on other journeys, then fully green) | Made its own unit on main (Sharon's ruling); standing rule: if red again, pull its unit forward | TO DO (a deterministic version of the plant if it recurs) | Bob |
| 23 | 18 Dec | S2b: an existence probe (Sharon's wording): on the class report entry, a class of the reader's own school that the reader may not see answered differently from other wrong ids, so a leader could tell «exists but not mine» from «does not exist» | S2b build read (Sharon's record, 18 Dec); the fix is in PR #133 | The specification required one answer for other-school, nonexistent, malformed, empty and same-school out-of-scope ids, but the builder's first route-test fixture held no same-school out-of-scope class, so the test passed while the difference existed; found when the fixture was added | Yes (a fixture that holds the case the rule is about) | Yes: the same fixture lesson recurred (J-lessons §5) | A fixture must contain the case the rule is about; route tests resolve the streamed page; the S3a and S3b three-reader tests state one exact answer per page, byte-identical to a nonexistent id | DONE (S2B-J01, S3A-U05, S3B-U05) | Second Eye, Sharon |
| 24 | 20 to 21 Dec | The docs queue was rebuilt several times because main moved while a unit was frozen (#111 to #137, #110 to #138, #104 and #101 to #139, #102 to #141, the plan-of-record PR #108 to #142, #143, #145, #147) | PR numbers; the rebuild messages | Each docs PR lapses its confidentiality pass when main moves; docs were merged between a unit's freeze and its merge | Partly | Yes, within the same day | Hold docs PRs while a unit is frozen; rebuild each only once, after the unit merges (Bob's candidate rule) | TO DO (write the rule in the working agreement) | Bob |

## 2. Why consequential defects survived earlier audits, reviews, tests and journeys (to be completed)

One row per defect class, naming the layer that missed it. From the records so far:

| Defect class | Layer that missed it | Why | Mechanism now | Status |
|---|---|---|---|---|
| A rule drawn by more surfaces than listed (S2b waves) | Specification, then each walk | Surfaces listed from the page, not by call | Sweep by call and by import, asserted by test | DONE |
| An ownership check proven only for the allowed case (unit 19) | Tests | Tests followed screens | Entry-point inventory with refusal tests | TO DO |
| A wording defect for an audience nobody rendered (S3a) | Unit tests, spec review | Tests held the wording as written | Participant audience in every specification, rendered | DONE |
| An old selector left in journeys (S3a) | Sweep by the author | Judged by page, not by use | A guard listing every use | DONE |
| Route tests passing on a loading shell or an empty fixture (S2b) | Route tests | Streamed page not resolved; fixture lacked the case | Streamed content read; fixture holds the refused case | DONE for new; TO DO for old |
| A journey read a class the page no longer drew (D2-J1) | Builder's unit run and static sweep; found by the journeys | Journeys not part of the local run | Journeys run on the frozen head; the sweep of audit scripts by every use (S3A-U15) | DONE |
| A test relied on a seeded second class (U19-J1) | Builder's local run on a seeded database; found by the CI contract job | Local data hid the dependency | The full database-up suite on a freshly reset database before freeze | DONE |
| Cohort cause sentences and per-class readiness lines (S2B-J2, J3) | The specification's surface list and the reviewer's own carried text; found by the build read | Surface list not from a sweep | Day-one sweep by call and by import | DONE |
| A test reading the old section markup (S2B-J4) | Builder's local run; found by the CI contract job | Restated tests found only in CI | Restated tests carry a comment and a mutation that turns each red | DONE |
| The class participants figure and the roster headcount on leader pages (S2B-J5, J6) | The specification's surface list and the by-key sweep; found by Z-UX's walk and the reviewer's read | Sweep by key, not by call | Sweep by call and by import (S2B-U12) | DONE |
| Two journey selectors and a «murid» on a professional-learning class (S3A-J1, J2) | Unit tests, the sweep by page, the unit-level words test; found by the journeys | See rows 17 and 18 | S3A-U15, S3A-U13, the audience dimension | DONE |
| Layer names are the reviewer's reading of each record, not a measurement | | | | |

## 3. Baseline of time, repeated verification, rework, infrastructure delay and resource use

Not yet gathered. Only what the records support, with unknowns marked unknown. Facts requested from each teammate (below).

## 4. Practices to retain

Red first; freeze, then verify once; sha-pinned merges; plants; one-authority fixes with every caller swept; a unit's knowledge-base update on main before the next unit merges; the reviewer reading the build on its own frozen head; direct messages only.

## 5. Facts still to ask (one short, direct message each, after this draft is agreed with Bob)

- Bob: A2A-C716; the existence probe; infrastructure delays and re-runs; rework counts by unit.
- Sharon: the reviewer's records on defects that survived earlier reviews; unit 19.
- Daisy: word-level rework by unit.
- Z-UX: walk misses; D2 B4-W8.
- Second Eye: builds, re-runs, fixture and CI faults, time per unit.
