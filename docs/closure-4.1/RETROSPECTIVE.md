# PINTAR: engineering retrospective and lessons learned (D1) · first full draft

**Status:** draft of 22 Dec, for review. Directive section K; every item there stays UNVERIFIED until a reviewer’s verdict. A learning exercise: causes are missing checks and unclear steps, not people. «Owner» below is the role that carries a measure.

**The rule of this draft:** a lesson is completed only by a safeguard that is implemented **and** has been seen to fail when what it guards is broken. A written rule, however good, is OUTSTANDING.

## 1 · What this covers, and what it does not

- History read: `main` at `9f9431310` carries 3,751 commits from 12 Sep 2026, 303 of them merge commits. **Not read commit by commit.**
- 4.1 is covered from the lessons file, the plan of record, the reviewers’ records and the pull requests named. 4.0 and earlier are covered only by their own lessons file (section 6). So K01 is **not yet met**.
- Figures appear only where a record gives them. Hours of effort and counts of re-runs per unit are not recorded and are not estimated.
- One further incident is held until its correction is verified.

## 2 · Safeguards that are implemented and verified

| Id | Safeguard | Where | Seen to work |
|---|---|---|---|
| S1 | Pre-run check: a broken test world is refused before the first row | `scripts/dev/periksa-awal.mjs`; `AWAL-K01`, `AWAL-K02` | faults F1 to F8 made for real (PR #155). Not detected: deleted rows, sequences, role settings; one follow-up open (O10) |
| S2 | The required CI verdict is green only when every job ran and succeeded | `.github/workflows/ci.yml` | seen to conclude failure on `af4178a3b` (PR #155 text) |
| S3 | Scan of the tree for sensitive values and platform identifiers | `scripts/guard/`; CI job `guard`; `GU-I01` | seen red first (PR #109) |
| S4 | A lower test count fails the run | `selftest/floor.json`; `GU-T01` to `GU-T03` | seen red first (PR #109) |
| S5 | No hooks, servers or plugins in the repository’s settings; the skill index matches | `ENG-GUARD-01` | the test plants each fault and requires it caught |
| S6 | A withheld figure is swept by call and by import over every screen | `S2B-U12`, `S3A-U10`, `S3B-U10` | each carries its own planted faults |
| S7 | A participant is never told «murid» on the pages that address them | `S3A-U13`, `S3B-U12` | planted fault (S3B-U12: PR #155 text) |
| S8 | Every journey script using a removed style class is listed with its page | `S3A-U15` | seen red (reviewer’s build read of S3a) |
| S9 | Word rules run over the whole dictionary | `ARC-K01`, `K1-W01` | each plants a forbidden wording and requires it caught |

## 3 · Incidents

«Kind»: avoidable (the team could have prevented it with what it knew), partly, or genuine (real complexity).

| # | Incident | Evidence | Cause | Kind | Safeguard | Status |
|---|---|---|---|---|---|---|
| 1 | A documents-only change carrying a script failed CI | J-lessons 1, PR #41 | local checks skipped for a «documents» change | avoidable | S2 catches it; running locally first is a rule | VERIFIED |
| 2 | A walk accepted on a superseded head | J-lessons 11 | evidence not tied to a sha | avoidable | walk scripts print STALE and exit non-zero | OUTSTANDING |
| 3 | A push to a frozen head reopened the freeze | J-lessons 12, #55 | nothing announced or blocked it | avoidable | rule only | OUTSTANDING |
| 4 | Two fixtures shared a code; main went red | J-lessons 24 | test worlds built independently | avoidable | a test forces the collision (not re-checked here) | OUTSTANDING |
| 5 | A merge call returned empty and had not merged | J-lessons 26 | state not read before retrying | avoidable | rule only | OUTSTANDING |
| 6 | A proof-reuse step stopped all CI on one upstream error | J-lessons 19 | an optimisation was a single point of failure | avoidable | degraded operation must not block (rule; not re-checked) | OUTSTANDING |
| 7 | The one permitted re-run spent on a persistent fault | J-lessons 18, 38 | re-run before diagnosis | avoidable, repeated | rule only | OUTSTANDING |
| 8 | One small fix reset every specialist’s evidence three times | J-lessons 20 | evidence pinned to a sha resets wholesale | partly | the verification sheet’s reuse commands (not yet used) | OUTSTANDING |
| 9 | A count of «41 files» was 70; «looks closed» was not closed | J-lessons 22 | counts from cut-off or search-only output | avoidable | rule only; O1 would cover closure counts | OUTSTANDING |
| 10 | A reviewer finding withdrawn after the path was walked | J-lessons 39 | a code reading treated as fact | avoidable, caught | rule only (CLAUDE.md) | OUTSTANDING |
| 11 | An ownership check proven only for the allowed case | J-lessons §4 | tests followed screens; no list of database entry points | avoidable | O7 | OUTSTANDING |
| 12 | Findings arrived in waves: one rule drawn by more screens than listed | J-lessons §5 | surfaces listed from the page, not by call | avoidable | S6 | VERIFIED |
| 13 | A route test passed on a loading shell and an empty case; a local run skipped the database tests | J-lessons §5 | fixture without the case; precondition not checked | avoidable | S1 for the database; older route tests not converted | OUTSTANDING |
| 14 | Two rulings crossed; one sent without checking the newest | record of 18 Dec | no single place a ruling is checked against | avoidable, repeated | messages go through one person (owner, 22 Dec): practice | OUTSTANDING |
| 15 | About 100 old one-time messages fired again | owner’s message, 19 Dec | a schedule left armed | avoidable, repeated | O13 | OUTSTANDING |
| 16 | A knowledge base change held test-world detail and was rebuilt | PRs #130, #131 | public-repository wording rules not applied to prose | avoidable | S3 catches identifiers only, not detail | OUTSTANDING |
| 17 | Two journey scripts still selected a removed class | J-lessons §6, PR #140 | sweep judged files by the expected page, not every use | avoidable | S8 | VERIFIED |
| 18 | A reworded sentence said «murid» to a participant class | J-lessons §6 | no test rendered a participant class | avoidable | S7 | VERIFIED |
| 19 | A test fixture proposed before the code was read | S3a specification | assumption | avoidable | rule only | OUTSTANDING |
| 20 | A specification read three times before final | S3a specification history | the list of screens came after the draft | partly | the builder’s list first: practice | OUTSTANDING |
| 21 | A journey read a row a shared card had replaced | reviewer’s record D2 (cause probable, not confirmed) | selector not swept | probably avoidable | S8, from S3a on | VERIFIED |
| 22 | A concurrency test failed once and not again | plan of record 15 Dec | a timing race, not explained | genuine | watched; own unit if it recurs | OUTSTANDING |
| 23 | A route test passed because its fixture lacked the case | reviewer’s record 18 Dec, PR #133 | fixture without the case the rule is about | avoidable, repeated | planted faults where written (S6, S7); not general | OUTSTANDING |
| 24 | Documents pull requests rebuilt about nine times as main moved | PRs #137 to #147 | documents merged between a freeze and its merge | partly, repeated | rule only | OUTSTANDING |
| 25 | Participant measurements reached by a state the product cannot make; withdrawn | reviewer’s ruling 21 Dec | fixture forced the state | avoidable | O6 | OUTSTANDING |
| 26 | Verification runs lost: two killed by time limits, one run with the database down (414 rows skipped); an earlier port check twice reported success without checking | builder’s account, 21 Dec (local runs) | a run could start and report without its preconditions | avoidable, repeated | S1 covers the preconditions; no time budget yet; O10 | OUTSTANDING |
| 27 | A session-start test failed on some runs and passed on others: **UNRESOLVED** | PR #148; reviewer’s records | one way of failing reproduced and removed; CI’s own cause never captured | genuine, open | the test now prints the refusal; no safeguard | OUTSTANDING |
| 28 | A draft treated as private sat on a public branch | read-through 22 Dec | a public branch is published at the push | avoidable, repeated (16) | rule only | OUTSTANDING |
| 29 | CI red at four heads while local results were reported | run conclusions, 21 to 22 Dec | the run’s own conclusion not asked for | avoidable, repeated | O3 | OUTSTANDING |
| 30 | A check that read only source passed while the page did not hold the condition | reviewer’s ruling 21 Dec | a source test stood for the outcome | avoidable | that test now reads the running page; no general check | OUTSTANDING |
| 31 | A final journeys run failed on a changed text: a second full round (57 minutes, about 160 runner-minutes) | runs 50950362257, 50957691191, 50957552218 | the journeys part not run before the freeze | avoidable, repeated (17, 21) | O4 | OUTSTANDING |
| 32 | Rows assigned to units were not closed and nobody noticed | reconciliation of 22 Dec | acceptance did not ask for rows by name | avoidable | O1 | OUTSTANDING |
| 33 | 18 local failures from a missing setting, not the code | 22 Dec (local run) | a run started without a setting its tests need | avoidable, repeated (26) | S1 | VERIFIED |
| 35 | Two approved design parts not built in their units | `04-FINAL-RECOMMENDATIONS.md` §4.3; S2b and S3a specifications | specifications did not carry every assigned line | avoidable, repeated | O1, O2 | OUTSTANDING |
| 36 | A line a specification required was not built | S3b specification, scope row 8 | no test named the row | avoidable | O2 | OUTSTANDING |
| 37 | A batch recorded complete with most listed findings still open (22 of 25 by code reading) | `MATRIX.md`; plan of record 14 Dec | units were counted; the plan gave some findings by number and others not, and nothing checked either | avoidable, repeated | O1 | OUTSTANDING |
| 38 | A record said a shared card was built in three kinds; one was | D2 specification; reading of 22 Dec | records written from the specification, not the build | avoidable | O1 for closure claims; otherwise rule only | OUTSTANDING |
| 39 | A unit passed with a required comparison never run | account of 22 Dec | the unit’s own list of required checks was not read for results | avoidable, repeated | O1 | OUTSTANDING |
| 40 | An approved binding narrowed by a ruling, never taken to the owner | reviewer’s own record, 22 Dec | a ruling inside a unit could change what was approved | avoidable, repeated | O5 | OUTSTANDING |
| 41 | A reading that softened a finding was passed on unchecked; the walk was right | J9 walk record | a softening checked less than a finding | avoidable | rule only | OUTSTANDING |
| 42 | Questions marked for the owner were never asked | `ARD3-SWEEP.md` | a question in a file is not a question asked | avoidable | O5 | OUTSTANDING |
| 43 | An attribution line the rules forbid was written into a commit message, caught before the push | 22 Dec | tool defaults against the repository rule | avoidable | O9 | OUTSTANDING |
| 44 | A ruled behaviour (a failed read is said as a failure) found unmet again in other places | C-88, C-89 | fixed where found, not as a class | avoidable, repeated | O11 | OUTSTANDING |
| 45 | Moving rows to a shared link ran their words together | C-72; `2a5f29a4a` | old styles tied to old markup; no check of the drawn row | avoidable | O12 | OUTSTANDING |

Verified: 6 (1, 12, 17, 18, 21, 33). Outstanding: 38.

## 4 · The causes that came back, and why the earlier safeguard did not hold

| Cause | Incidents | Why it came back |
|---|---|---|
| Completion counted by units or merges, not by the items listed | 32, 35, 36, 37, 39 | nothing compared a list with what was done; each new list was again kept by hand |
| A check that did not exercise what it named | 11, 13, 23, 30, and the port check in 26 | the lesson was written as advice; only some tests carry their own planted fault |
| A run or report without its preconditions or its own result | 26, 29, 33 | «run with the database up» and «quote the conclusion» were rules with nothing that failed |
| A change swept by one kind of use only | 12, 17, 18, 21, 31 | each new guard covered the form just found (class names), not the next (compared text) |
| A record saying more than was checked | 9, 38, 41 | records were written from intent |
| Approved scope changed without the owner | 40, 42 | no step counts a narrowing or an unasked question as open |

**Assumptions builders and reviewers shared:** a merged unit has closed its rows; a passing test reached its case; a local green is the run’s green; a specification’s words describe the build.

**Genuine discoveries, apart from mistakes:** 22 and 27 (both still unexplained).

**False passes:** 13, 23, 30, 39, and the port check in 26. **Traceability failures:** 32, 35, 36, 37, 38, 39, 40, 42. **Lost or repeated runs:** 7, 8, 24, 26, 31, 33.

## 5 · Outstanding measures

Automated wherever one is possible; none of these is built.

| Id | Measure | Form | Owner |
|---|---|---|---|
| O1 | A unit or batch cannot be recorded complete while a row or finding listed to it has no closing evidence by id | script over the ledger and matrix | record keeper, builder |
| O2 | A specification scope row that no test names fails the run | test that reads the specification | builder |
| O3 | A push report carries the run’s own concluded result, or says it has not concluded | script that reads the API | coordinator, builder |
| O4 | A freeze is refused unless both journeys parts concluded on that sha | freeze step that reads the API | coordinator |
| O5 | Closing is refused while a question for the owner has no answer, or a narrowing has no owner decision | a list the closing check reads | coordinator |
| O6 | A fixture cannot reach a state the product’s own functions cannot create | static test | builder, reviewer |
| O7 | Every database entry point has a refusal case (after 4.1 by approval) | inventory test | reviewer |
| O8 | Rendered sentences swept for double stops; the writer’s word scan generated from every word rule | sweep | words lead, walker |
| O9 | An attribution line the repository rules forbid is refused in a commit message | commit hook or CI step (a protected path: reviewer and owner) | reviewer |
| O10 | A targeted static run loads no database definitions | one change in `runDb` | builder |
| O11 | Every read on a page has a test that its failure is said as a failure | one helper and its test | builder |
| O12 | Shared row and section components are checked as drawn: parts apart, in the accessible name too | rendered test per caller | builder, walker |
| O13 | A message once fired cannot fire again | not possible in the repository: a rule of the messaging tool | each member |

By the pattern above, O1 covers the most: incidents 32, 35, 37, 38 and 39.

## 6 · Earlier lessons (4.0), from `docs/ENGINEERING-LESSONS.md`

L1 grants are exposure decisions; L2 default privileges guarantee nothing; L3 transaction time is not a window; L4 assert on syntax, not comment text; L5 assert from the predicate; L6 a probe that can skip itself proves nothing; L7 find where an old rule is enforced; L8 an illustration is not a specification; L9 coverage by count is not by path; L9a a state machine needs data; L10 a bijection of two names does not bind a third; L11 one row is a sample; L12 a probe’s own error is a failure; L13 a probe’s safety must not rest on what it probes; L15 expected values must not come from the code under test; L15b fixtures that share collide; L16 «no authorisation predicate» is not an open question.

**Status of each here: OUTSTANDING.** Some have tests; this draft has not matched any to a test and seen it fail.

## 7 · Practices to keep

Red first; freeze, then verify once; merges pinned to a sha; planted faults; one authority for a fix with every caller swept; the reviewer reads the build on its own frozen head; a reading is not a fact until walked.
