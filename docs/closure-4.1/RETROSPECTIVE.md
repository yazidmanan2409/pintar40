# PINTAR: engineering retrospective and lessons learned (D1) · full draft

**Status:** draft of 22 Dec, for review. Directive section K; every item there stays UNVERIFIED until a reviewer’s verdict. A learning exercise: causes are missing checks and unclear steps, not people. «Owner» below is the role that carries a measure.

**The rule of this draft:** a lesson is completed only by a safeguard that is implemented **and** has been seen to fail when what it guards is broken. A written rule, however good, is OUTSTANDING.

## 1 · What was read, exactly

`main` from 12 Sep 2026: 3,751 commits, **401 merge commits** (an earlier draft said 303: that counted only subjects beginning «Merge»).

| Read | How much | By |
|---|---|---|
| Pull request titles and descriptions, #1 to #157 | all 157 | two read-only helpers |
| Merge commits, subject and message | all 401 | a helper |
| Commits that revert or repair an earlier one, chosen by words in the message (revert, fix, repair, correct, wrong, broke, regression, missed, forgot, restore, undo) | all 683 subjects; about 200 full messages | helpers |
| Lessons files, plan of record, reviewers’ records | as cited | the record keeper |
| Failed and cancelled workflow runs, every branch (read 22 Dec) | all 324 failed and 402 cancelled, by job and failing step, with CI’s annotations; job logs opened only for test ids, unclear planted-fault jobs, failures on `main` and the daily watch | the record keeper |
| Commits outside `main` whose message carries a repair word (the command below) | ~~the subjects of all 625~~ the subjects of all 625, ~~24 of them cut at 170 characters~~ the long ones read again in full (MATRIX PT-07; merges left out); a body or record opened only for a candidate row | the record keeper |
| Pull request comments | all 15; there are no line comments on diffs | the record keeper |

**Not read:** diffs; the full message of about 480 of the 683 repair commits (their subjects were read); every other commit message; the text of pull request reviews; most job logs. **Why:** reading them is out of proportion to what another pass is likely to add. A repair worded otherwise, or visible only in a diff or a log, is missed. Helpers’ findings were spot-checked (test names against the manifest, five commits, the pull request counts), not re-read in full. Effort hours per unit are not recorded and are not estimated.

The 625 is given by this command, on a full clone with every branch fetched:

```
git log --remotes=origin ^7ced3343c --no-merges --until=2026-12-22T13:05:00Z -E -i --grep='\b(revert|reverts|reverted|repair|repairs|repaired|fix|fixes|fixed|correct|corrects|corrected|correction|broke|broken|wrong|regression|missed|forgot|restore|restored|undo|bug|defect)\b|\bred\b|\bfail(s|ed|ure)?\b' --format=%H | wc -l
```

### The failed and cancelled runs, as one list

A run with several failed jobs is counted once. A run that failed and passed on a later attempt shows as passed and is not here. Of the 113 commits with a failed CI run, 2 also have a successful one.

| Failed: job group | What failed | Runs | Incident |
|---|---|---:|---|
| Hosted-environment jobs (staging, deployment, operations) | not opened run by run | 87 | not mapped to rows |
| Journeys: a walk | the walk the failing step names; the cause of each was not opened | 78 | |
| CI: test suite | one or more tests; in 9 runs `F06-S04` among them | 54 | 70 |
| Daily watch of runner use | over the reference, then waste | 39 | 71 |
| CI: planted-fault jobs | the suite was already red before the plant (11); a test stayed green with its defect planted (10); the local stack did not start (4); red for another reason than the named one (3); other or log gone (3) | 31 | 50, 59 |
| CI: lint, types, build | the code did not pass them | 11 | 70 |
| Any | never started, for a reason outside the code | 8 | 59 |
| CI: migration checks | 2 of them an edit to an applied migration | 7 | 64 |
| Journeys: a setup step | browser, local stack or build | 3 | |
| Other local jobs | walk world, upgrade rehearsal, a workflow file | 3 | |
| Journeys or CI: no failed job recorded | not known | 2 | |
| CI: proof-reuse step | one upstream error | 1 | |
| **Total** | | **324** | |

| Cancelled: why | Runs |
|---|---:|
| Superseded by a newer run of the same branch (by design) | 252 |
| Cancelled by a person or through the API; no reason recorded | 135 |
| No job recorded, or none cancelled | 10 |
| Reached a job time limit | 5 |
| **Total** | **402** |

A red run on a development branch while a unit was being built is the check doing its job: it is counted here and is not an incident by itself. Which of those reds were faults of the product, of the walk or of the runner was not established run by run.

Two matters are held with the reviewer.

One incident is held until its correction is verified.

## 2 · Safeguards that are implemented and verified

| Id | Safeguard | Where | Seen to work |
|---|---|---|---|
| S1 | Pre-run check: a broken test world is refused before the first row | `scripts/dev/periksa-awal.mjs`; `AWAL-K01`, `AWAL-K02` | faults F1 to F8 made for real (PR #155). Not detected: deleted rows, sequences, role settings; one follow-up open (O10) |
| S2 | The required CI verdict is green only when every job ran and succeeded | `.github/workflows/ci.yml` | seen to conclude failure on `af4178a3b` (PR #155 text) |
| S3 | Scan of the tree for sensitive values and platform identifiers | `scripts/guard/`; CI job `guard`; `GU-I01` | seen red first (PR #109) |
| S4 | A lower test count fails the run | `selftest/floor.json`; `GU-T01` to `GU-T03` | seen red first (PR #109) |
| S5 | No hooks, servers or plugins in the repository’s settings; the skill index matches | `ENG-GUARD-01` | the test plants each fault and requires it caught |
| S6 | A withheld figure is swept by call and by import over every screen | `S2B-U12`, `S3A-U10`, `S3B-U10` | each carries its own planted faults |
| S7 | A participant is not told «murid», on the pages these two tests open | `S3A-U13`, `S3B-U12` | planted fault (S3B-U12: PR #155 text) |
| S8 | Every journey script using a style class S3a removed is listed with its page (a fixed list) | `S3A-U15` | seen red (reviewer’s build read of S3a) |
| S9 | Word rules run over the whole dictionary | `ARC-K01`, `K1-W01` | each plants a forbidden wording and requires it caught |
| S12 | A new database function removes the default public grant in the same migration | `F06-S01` | watched to fail three ways (commit `82a85e1cc`) |
| S13 | An applied migration is never edited | CI upgrade-path job | seen red on the incident it records (`1bc2900e7`) |

### Implemented, not yet verified: a reviewer has not been recorded as seeing them refuse

| Id | Safeguard | Where | So far |
|---|---|---|---|
| S10 | The record is refused «complete» while it has gaps (O1) | `scripts/closure/periksa-catatan.mjs`; planted tests | the author switched each refusal off in turn and a test failed. Run by hand |
| S11 | A commit has every check and both journeys parts on that commit (O3, O4) | `scripts/closure/periksa-sha.mjs`; planted tests | the same. Run by hand |

## 3 · Incidents

«Kind»: avoidable (the team could have prevented it with what it knew), partly, or genuine (real complexity). 34 is the held one.

| # | Incident | Evidence | Cause | Kind | Safeguard | Status |
|---|---|---|---|---|---|---|
| 1 | A documents-only change carrying a script failed CI | J-lessons 1, PR #41 | local checks skipped for a «documents» change | avoidable | S2 refuses a red merge; running the checks on a documents change is a rule only | OUTSTANDING |
| 2 | A walk accepted on a superseded head | J-lessons 11 | evidence not tied to a sha | avoidable | walk scripts print STALE and exit non-zero | OUTSTANDING |
| 3 | A push to a frozen head reopened the freeze | J-lessons 12, #55 | nothing announced or blocked it | avoidable | rule only | OUTSTANDING |
| 4 | Two fixtures shared a code; main went red | J-lessons 24 | test worlds built independently | avoidable | a test forces the collision (not re-checked here) | OUTSTANDING |
| 5 | A merge call returned empty and had not merged | J-lessons 26 | state not read before retrying | avoidable | rule only | OUTSTANDING |
| 6 | A proof-reuse step stopped all CI on one upstream error | J-lessons 19 | an optimisation was a single point of failure | avoidable | degraded operation must not block (rule; not re-checked) | OUTSTANDING |
| 7 | The one permitted re-run spent on a persistent fault | J-lessons 18, 38 | re-run before diagnosis | avoidable, repeated | rule only | OUTSTANDING |
| 8 | One small fix reset every specialist’s evidence three times | J-lessons 20 | evidence pinned to a sha resets wholesale | partly | the verification sheet’s reuse commands (not yet used) | OUTSTANDING |
| 9 | A count of «41 files» was 70; «looks closed» was not closed; 9 later commits correct a count in a record | J-lessons 22 | counts from cut-off or search-only output | avoidable | rule only; O1 would cover closure counts | OUTSTANDING |
| 10 | A reviewer finding withdrawn after the path was walked | J-lessons 39 | a code reading treated as fact | avoidable, caught | rule only (CLAUDE.md) | OUTSTANDING |
| 11 | An ownership check proven only for the allowed case | J-lessons §4 | tests followed screens; no list of database entry points | avoidable | O7 | OUTSTANDING |
| 12 | Findings arrived in waves: one rule drawn by more screens than listed | J-lessons §5 | surfaces listed from the page, not by call | avoidable | S6 covers withheld figures, one rule of this kind | OUTSTANDING |
| 13 | A route test passed on a loading shell and an empty case; a local run skipped the database tests | J-lessons §5 | fixture without the case; precondition not checked | avoidable | S1 for the database; older route tests not converted | OUTSTANDING |
| 14 | Two rulings crossed; one sent without checking the newest | record of 18 Dec | no single place a ruling is checked against | avoidable, repeated | messages go through one person (owner, 22 Dec): practice | OUTSTANDING |
| 15 | About 100 old one-time messages fired again | owner’s message, 19 Dec | a schedule left armed | avoidable, repeated | O13 | OUTSTANDING |
| 16 | A knowledge base change held test-world detail and was rebuilt | PRs #130, #131 | public-repository wording rules not applied to prose | avoidable | S3 catches identifiers only, not detail | OUTSTANDING |
| 17 | Two journey scripts still selected a removed class | J-lessons §6, PR #140 | sweep judged files by the expected page, not every use | avoidable | S8 has a fixed list of the classes S3a removed; a later removal is not caught | OUTSTANDING |
| 18 | A reworded sentence said «murid» to a participant class | J-lessons §6 | no test rendered a participant class | avoidable | S7, on the pages these two tests open (`S3A-U13` opens three teacher pages and, on two, holds only its own sentences); ~~no record found of `S3A-U13` failing~~ the builder’s commit `6568e2489` records `S3A-U13` red before the change, not seen by the reviewer (MATRIX PT-09) | ~~VERIFIED~~ OUTSTANDING |
| 19 | A test fixture proposed before the code was read | S3a specification | assumption | avoidable | rule only | OUTSTANDING |
| 20 | A specification read three times before final | S3a specification history | the list of screens came after the draft | partly | the builder’s list first: practice | OUTSTANDING |
| 21 | A journey read a row a shared card had replaced | reviewer’s record D2; PR #120 | the sweep covered `selftest/` and not the journey scripts under `audit/` | avoidable, repeated | S8’s list is fixed: a row replaced later is not caught | OUTSTANDING |
| 22 | A concurrency test failed once and not again | plan of record 15 Dec | not explained; a timing race is a guess until reproduced | unexplained | named as its own unit; no pull request for it found | OUTSTANDING |
| 23 | A route test passed because its fixture lacked the case | reviewer’s record 18 Dec, PR #133 | fixture without the case the rule is about | avoidable, repeated | planted faults where written (S6, S7); not general | OUTSTANDING |
| 24 | Documents pull requests rebuilt about nine times as main moved | PRs #97 to #156: 30 of 157 closed unmerged | documents merged between a freeze and its merge | partly, repeated | rule only | OUTSTANDING |
| 25 | Participant measurements reached by a state the product cannot make; withdrawn | reviewer’s ruling 21 Dec | fixture forced the state | avoidable | O6 | OUTSTANDING |
| 26 | Verification runs lost: two killed by time limits, one run with the database down (414 rows skipped); an earlier port check twice reported success without checking | builder’s account, 21 Dec (local runs) | a run could start and report without its preconditions | avoidable, repeated | S1 covers the preconditions; no time budget yet; O10 | OUTSTANDING |
| 27 | A session-start test failed on some runs and passed on others: **UNRESOLVED** | PR #148; reviewer’s records | one way of failing reproduced and removed; CI’s own cause never captured | unexplained | the test now prints the refusal; no safeguard | OUTSTANDING |
| 28 | A draft treated as private sat on a public branch | read-through 22 Dec | a public branch is published at the push | avoidable, repeated (16) | rule only | OUTSTANDING |
| 29 | CI red at four heads while local results were reported; also a record said two runs were green while one was still running (`65093d57a`) | run conclusions, 21 to 22 Dec | the run’s own conclusion not asked for | avoidable, repeated | S11 (O3, O4) implemented, not yet verified | OUTSTANDING |
| 30 | A check that read only source passed while the page did not hold the condition | reviewer’s ruling 21 Dec | a source test stood for the outcome | avoidable | that test now reads the running page; no general check | OUTSTANDING |
| 31 | A final journeys run failed on a changed text: a second full round (57 minutes, about 160 runner-minutes) | runs 50950362257, 50957691191, 50957552218 | the journeys part not run before the freeze | avoidable, repeated (17, 21) | S11 (O3, O4) implemented, not yet verified | OUTSTANDING |
| 32 | Rows assigned to units were not closed and nobody noticed | reconciliation of 22 Dec | acceptance did not ask for rows by name | avoidable | S10 (O1) implemented, not yet verified | OUTSTANDING |
| 33 | 18 local failures from a missing setting, not the code | 22 Dec (local run) | a run started without a setting its tests need | avoidable, repeated (26) | S1 refuses a run without the local mail sink settings (`PINTAR_SMTP_HOST`, `_PORT`, `_USER`, `_PASSWORD`; PRs #148, #152) | ~~VERIFIED~~ OUTSTANDING |
| 35 | Two approved design parts not built in their units | `04-FINAL-RECOMMENDATIONS.md` §4.3; S2b and S3a specifications | specifications did not carry every assigned line | avoidable, repeated | O1, O2 | OUTSTANDING |
| 36 | A line a specification required was not built | S3b specification, scope row 8 | no test named the row | avoidable | O2 | OUTSTANDING |
| 37 | A batch recorded complete with most listed findings still open (22 of 25 by code reading) | `MATRIX.md`; plan of record 14 Dec | units were counted; the plan gave some findings by number and others not, and nothing checked either | avoidable, repeated | S10 (O1) implemented, not yet verified | OUTSTANDING |
| 38 | A record said a shared card was built in three kinds; one was | D2 specification; reading of 22 Dec | records written from the specification, not the build | avoidable | O1 for closure claims; otherwise rule only | OUTSTANDING |
| 39 | A unit passed with a required comparison never run; also a required «before» read not taken before a promotion (16 Nov, `856f4fe7d`) | account of 22 Dec | the unit’s own list of required checks was not read for results | avoidable, repeated | S10 (O1) implemented, not yet verified | OUTSTANDING |
| 40 | An approved binding narrowed by a ruling, never taken to the owner | reviewer’s own record, 22 Dec | a ruling inside a unit could change what was approved | avoidable, repeated | O5 | OUTSTANDING |
| 41 | A reading that softened a finding was passed on unchecked; the walk was right | J9 walk record | a softening checked less than a finding | avoidable | rule only | OUTSTANDING |
| 42 | Questions marked for the owner were never asked | `ARD3-SWEEP.md` | a question in a file is not a question asked | avoidable | O5 | OUTSTANDING |
| 43 | An attribution line the rules forbid was written into a commit message, caught before the push | 22 Dec | tool defaults against the repository rule | avoidable | O9 | OUTSTANDING |
| 44 | A ruled behaviour (a failed read is said as a failure) found unmet again in other places | C-88, C-89; PR #72 | fixed where found, not as a class | avoidable, repeated | O11 | OUTSTANDING |
| 45 | Moving rows to a shared link ran their words together | C-72; `2a5f29a4a` | old styles tied to old markup; no check of the drawn row | avoidable | O12 | OUTSTANDING |
| 46 | A step that did not run was reported as PASS | PR #59 | the tool did not treat «not run» as failure | avoidable | `PFL-01` to `PFL-04` (not re-checked here) | OUTSTANDING |
| 47 | Journey runs audited an older main and were read as the candidate’s; a leftover build could be tested | `04abab88b`, `KANDIDAT-SHA-01` | a run or build not tied to the commit | avoidable | the workflow requires the full sha; a build fingerprint; S11 reads the sha from the log | OUTSTANDING |
| 48 | Checks passed without reaching what they checked: database calls that had never succeeded | `5f99134a2` | only refusals probed, and guards come before the work | avoidable | cases that must succeed, where written | OUTSTANDING |
| 49 | New entry points stayed outside a check’s hand-written list | `6ff5348ff` | the checked set was typed by hand or taken from the thing under test | avoidable, repeated | declared registry (`F06-N02`); not general | OUTSTANDING |
| 50 | The checking machinery itself was wrong: a job that could not turn red, a count matching a string that never occurs; also 10 CI runs in which a planted defect left its test green | `b74afc131`, `d53695722` | the check was never seen to fail | avoidable, repeated | planted-failure input on the journeys; not general | OUTSTANDING |
| 51 | Screens offered or said what the database would refuse | PRs #64, #65, #70, #73 | the screen decided by its own reasoning, not the database’s rule | avoidable, repeated | one rule asked by read and press, per case (`E3A-D01`, `E5-D01`); C-86 is the same cause today | OUTSTANDING |
| 52 | A rule was held only by the screen, or by one of its callers | PRs #63, #67, #69 | enforcement not placed at the one authority | avoidable, repeated | per case (`E2A-D01`, `KC1-D01`, `E4A-D01`) | OUTSTANDING |
| 53 | Features built and tried from the owning school only: a receiving school got blank titles and missing forms | PRs #69, #74 | no case for the other school | avoidable | `E4D-S01` (not re-checked here) | OUTSTANDING |
| 54 | A transferred learner was placed in no class; a learner lost the way to their certificate | PR #14 | no journey across features or a school-year change | avoidable | journey steps added | OUTSTANDING |
| 55 | Figures mixed chapters, then tests, then releases | PRs #15, #58, #61 | «comparable» fixed one dimension at a time | avoidable, repeated | per case (`F31-K01`, `ARD2-D01`, `ARD3-D01`); still open (D-04, D-15) | OUTSTANDING |
| 56 | A corrected-to-fail result could still read as valid | PRs #28 to #51 | no single authority for the result in force | partly, repeated | one helper and its tests (`CI1-S01`, `CI1-K01`) | OUTSTANDING |
| 57 | Tests red or green by clock, order, a live scheduler or leftover data; also on `main`: 24 Nov (clock), 26 Nov (a live scheduled job), 17 Dec (a concurrency test) | PRs #23, #30, #53, #73, #77 | test worlds not isolated | avoidable, repeated | S1 refuses leftover data; nothing for clock or order | OUTSTANDING |
| 58 | The same local failures accepted unit after unit as «environment» | PRs #2 to #80, #133 to #152 | a known red was allowed to become normal | avoidable, repeated | S1 refuses a missing setting; nothing refuses a known red accepted as normal | OUTSTANDING |
| 59 | Runner port collisions, registry limits and a time limit stopped runs; also 8 runs (129 jobs, 16 to 30 Sep) never started for a reason outside the code, 4 planted-fault jobs could not start their local stack, and 5 runs reached a job time limit | PRs #90 to #95 | shared runner dependencies; no watch on time headroom | partly | ports reserved, images pinned by digest; no headroom watch | OUTSTANDING |
| 60 | A merge dropped a test from the manifest, so it ran nowhere for two heads | PR #93 | a shared list edited by hand in parallel | avoidable | S4 and `S1-M01` | ~~VERIFIED~~ OUTSTANDING |
| 61 | A form conversion changed a posted value | PR #105 | behaviour not asserted across the change | avoidable | that case (`S2A-B06`) | OUTSTANDING |
| 62 | A screen reported success that had not happened | `8a243ad32`, `64a37f05d` | success said without reading the result | avoidable, repeated | per case (`W5-K01`) | OUTSTANDING |
| 63 | Fixes on an unmeasured premise, then reverted | `fc78f529d`, `f5331f0d7` | cause assumed, not measured | partly | rule only | OUTSTANDING |
| 64 | An applied migration was edited, then wrongly corrected; also 4 CI runs in which the upgrade-path job refused an edit to an applied migration (12 to 23 Sep; 2 of those runs were then cancelled) | `1bc2900e7`, `ce413013a` | the comparison base not understood | avoidable | S13 | ~~VERIFIED~~ OUTSTANDING |
| 65 | New database functions left callable by default | `82a85e1cc` | a convention held by memory 49 times | avoidable, repeated | S12: a new function removes the default public grant | ~~VERIFIED~~ OUTSTANDING |
| 66 | A speed change weakened how an ended sign-in was refused on one path; a staging walk caught it and it was reversed the same day, with a test added. | reviewer’s record | — | — | no record found of the test failing | OUTSTANDING |
| 67 | Test-only material was found on a hosted development project and removed; the seeds now refuse unless a local-only marker is set. | reviewer’s record | — | — | the seeds’ refusal; no record found of it failing | OUTSTANDING |
| 68 | A promotion carried a workflow that was not cleared to run; it was disabled by hand after the merge. | reviewer’s record | — | — | rule only | OUTSTANDING |
| 69 | Several hosted settings were assumed and found wrong one at a time. | reviewer’s record | — | — | — | OUTSTANDING |
| 70 | CI refused what the same check refuses on the author’s machine: lint, types or build in 11 runs, and a test declared without naming what it inspects (`F06-S04`) in 9 | failed CI runs, section 1 | caught only after the push; whether a local run was skipped is not established | avoidable, repeated | the pre-commit hook lints; nothing type-checks or runs the manifest rules before a push | OUTSTANDING |
| 71 | The daily watch of CI runner use was red day after day: ~~over its reference in 34 runs (2 Oct to 1 Dec), for waste in 5 (8 to 16 Dec); 3 of the 39 logs read, the split inferred~~ 39 failed runs from 2 Oct to 16 Dec, 29 over its reference (to 1 Dec), 23 naming waste (from 6 Oct), 14 of them both, and 1 an error of the service it asks (MATRIX PT-08) | failed runs of `actions-spend.yml` | the watch reports the day after; nothing acts before a run | partly, repeated | the watch itself; it stops nothing | OUTSTANDING |
| 72 | A commit removed content it was not meant to touch, noticed and put back: rehearsal scripts and record (17 Nov), rows of a step list (16 Dec), a tracked file (17 Dec) | `78f326f15`, `47826a8a8`, `b145a7a3f` | a stale working tree or an edit not compared with its diff | avoidable, repeated | none | OUTSTANDING |
| 73 | 19 commits correct a time written in a record (12 Nov to 22 Dec) | commit subjects, for example `5d1297074` | times written without reading a clock (probable) | avoidable, repeated | rule only (a result is quoted with the time read) | OUTSTANDING |
| 74 | A session was archived while it still reported unpushed work; what was local is not known | plan of record, 7 Dec | its state was not read before archiving | avoidable | rule only (handover README) | OUTSTANDING |
| 75 | A paid evaluation run was void: the runner stopped on a cost overrun and discarded the response | `docs/completion-4.1/e-local/INCIDENT-RUN1.md` | the cost bound rested on made-up token counts; the overrun path never kept a response | avoidable | tests in the runner, red first (`6aeb06b2b`); run by hand, not in CI | OUTSTANDING |

Verified: 0. Outstanding: 74. Rows 18, 33, 60, 64 and 65 are OUTSTANDING until the reviewer has seen each safeguard fail (MATRIX SH-03).

## 4 · The causes that came back, and why the earlier safeguard did not hold

| Cause | Incidents | Why it came back |
|---|---|---|
| Completion counted by units or merges, not by the items listed | 32, 35, 36, 37, 39 | nothing compared a list with what was done |
| A check that did not exercise what it named, or did not run | 11, 13, 23, 30, 46, 48, 49, 50 | written as advice; only some tests carry their own planted fault |
| A run or report not tied to its preconditions, commit or result | 26, 29, 33, 47, 58 | rules with nothing that failed |
| A change swept by one kind of use only | 12, 17, 18, 21, 31 | each guard covered the form just found, not the next |
| A rule kept in the screen, or in one of several places | 44, 51, 52, 53, 56 | each fix was made where found, not at the one authority |
| Test worlds not isolated | 4, 25, 57 | no general isolation; fixtures built by convention |
| A record saying more than was checked | 9, 38, 41, 73 | records written from intent |
| Approved scope changed without the owner | 40, 42 | no step counts a narrowing or an unasked question as open |

**Assumptions builders and reviewers shared:** a merged unit has closed its rows; PASS means every step ran; a passing test reached its case; the reader is in the owning school; the screen’s idea of what is allowed matches the database’s; a local green is the run’s green.

**False passes:** 13, 23, 30, 39, 46, 48, 49, 50. **Traceability failures:** 32, 35, 36, 37, 38, 39, 40, 42. **Lost or repeated runs:** 7, 8, 24, 26, 31, 33, 57, 59, 70, 71.

**Unexplained:** 22 and 27. **Genuine discoveries, not mistakes:** paths that could deadlock, found by a lock-order test (PR #21); a per-row policy helper about 150 times slower than inline text (PR #81); random order resting on a hash not guaranteed across versions (PR #83); the migration tool splitting some valid SQL wrongly (`8955f5d14`); one ungranted column failing a whole read (`6acf12786`); CI database ports inside the system’s own port range (`b24d73ffd`).

## 5 · Measures

Automated wherever one is possible.

| Id | Measure | Form | Owner | State |
|---|---|---|---|---|
| O1 | A unit or batch cannot be recorded complete while a row or finding listed to it has no closing evidence by id | script over the ledger and matrix | record keeper, builder | implemented (S10), not yet verified |
| O2 | A specification scope row that no test names fails the run | test that reads the specification | builder | not built |
| O3 | A push report carries the run’s own concluded result, or says it has not concluded | script that reads the API | coordinator, builder | implemented (S11), not yet verified |
| O4 | A freeze is refused unless both journeys parts concluded on that sha | freeze step that reads the API | coordinator | implemented (S11), not yet verified |
| O5 | Closing is refused while a question for the owner has no answer, or a narrowing has no owner decision | a list the closing check reads | coordinator | not built |
| O6 | A fixture cannot reach a state the product’s own functions cannot create | static test | builder, reviewer | not built |
| O7 | Every database entry point has a refusal case (after 4.1 by approval) | inventory test | reviewer | not built |
| O8 | Rendered sentences swept for double stops; the writer’s word scan generated from every word rule | sweep | words lead, walker | not built |
| O9 | An attribution line the repository rules forbid is refused in a commit message | commit hook or CI step (a protected path: reviewer and owner) | reviewer | not built |
| O10 | A targeted static run loads no database definitions | one change in `runDb` | builder | outstanding until seen to fail and hold |
| O11 | Every read on a page has a test that its failure is said as a failure | one helper and its test | builder | outstanding until seen to fail and hold |
| O12 | Shared row and section components are checked as drawn: parts apart, in the accessible name too | rendered test per caller | builder, walker | outstanding until seen to fail and hold |
| O13 | A message once fired cannot fire again | not possible in the repository: a rule of the messaging tool | each member | not built |

## 6 · Earlier lessons (4.0, `docs/ENGINEERING-LESSONS.md`), matched to tests

VERIFIED only where a record shows the test failing; a named test without such a record is OUTSTANDING.

| Lesson | Test | How far it covers | Status |
|---|---|---|---|
| L1 a grant is an exposure decision | `F05-T21` (no unclassified client call) | the registry side | OUTSTANDING |
| L2 default privileges guarantee nothing | `F06-S01`; `F05-T21` | a new function’s default public grant only | OUTSTANDING |
| L3 transaction time is not a window | none found | — | OUTSTANDING |
| L4 assert on syntax, not comment text | none found (some tests strip comments) | — | OUTSTANDING |
| L5 assert from the predicate | none found | — | OUTSTANDING |
| L6 a probe that can skip itself proves nothing | `GU-T01`, `GU-T02` (a lost test fails the floor) | skipped tests | VERIFIED (S4) |
| L7 find where an old rule is enforced | none found | — | OUTSTANDING |
| L8 an illustration is not a specification | none found | — | OUTSTANDING |
| L9 coverage by count is not by path | `F06-P01` | its own case only | OUTSTANDING |
| L9a a state machine needs data | none found | — | OUTSTANDING |
| L10 two names agreeing do not bind a third | `F06-P11` | the calculators | OUTSTANDING |
| L11 one row is a sample | none found | — | OUTSTANDING |
| L12 a probe’s own error is a failure | none found for the rule in general | — | OUTSTANDING |
| L13 a probe’s safety must not rest on what it probes | none found | — | OUTSTANDING |
| L15 expected values must not come from the code under test | `F06-N02` (declared population) | that population | OUTSTANDING |
| L15b shared fixtures collide | none found for the rule in general | — | OUTSTANDING |
| L16 no authorisation check is not an open question | `F06-N02`, `assert_staff_rpc_authorization_declared()` | writing staff calls | OUTSTANDING |

## 7 · Practices to keep

Red first; freeze, then verify once; merges pinned to a sha; planted faults; one authority for a fix with every caller swept; the reviewer reads the build on its own frozen head; a reading is not a fact until walked.

A correction of an old claim is itself a claim, and is written from the data, not from the first report.

A batch was reported complete on the reviewer’s pass of the code, while its own list of required scenarios was never held against the tests by number.

## 8 · The main cause, in one sentence

~~We tested against the specification and never against the owner’s own rulings.~~ Our tests followed the specifications. Checking the specifications and tests against the owner’s own rulings was nobody’s step.

**What now prevents it: OUTSTANDING.** For the closure of 4.1 only, the requirements record enters each ruling with its source line, and no row passes until someone other than the builder has seen it on the final version. That does not make the next unit’s tests follow the rulings; none of the enforced checks named in `CLAUDE.md` compares tests with rulings; and nothing has been seen to fail when this is broken. A partial step since: §9, third cause.

A second cause, found by the sentence reading (22 Dec): a figure’s own sentence was never compared with what its query counts (MATRIX C-104). **What now prevents it: OUTSTANDING.**

A third, from the walks and tests (23 Dec): a step that waits for a fixed time, and not for the event that shows it has happened, passes when the machine is quick enough and fails, or proves nothing, when it is not. Wait for the event; where time itself is what is under test, say so on the line. One such wait cost a full run; a second was caught in review before it was pushed. **What now prevents it: OUTSTANDING.** ~~A check is proposed and not yet decided.~~ A check is built on a branch (`claude/fixed-wait-check`), not yet read by the reviewer, not on `main` and not seen to refuse there.

## 9 · The builder’s own claims, by cause

The builder reported eleven claims of their own that said more than their evidence (MATRIX SE-01 to SE-11). Reporting them is what lets a safeguard be put where it is needed.

| Cause | Where | What now stops it by itself | Verified? |
|---|---|---|---|
| Said ready on targeted tests, while the full run had not run or had skipped tests | H1, S2a, unit 19, S2b, S3b, unit B step 1 | On `main`, CI’s `selftest` job runs the whole list strictly, and the required check needs every job: a failed or skipped test stops the **merge**, not the claim (`GU-T03`). The floors in the workflow (unit B) are meant to close this; they are not on `main` | UNVERIFIED until CI has shown it |
| A merge dropped a check and nobody saw | S1 | `S1-M01` (a registered test with no entry, or a doubled key, fails) and the floor per runner (`GU-T01`); the floors in the workflow | UNVERIFIED: tests by name, not seen to fail by the reviewer; the workflow floors until CI has shown them |
| Built to the specification, not to the ruling | S2b, S3a, D2, S3b | ~~Nothing (§8)~~ In part: the closure checker (`scripts/closure/periksa-catatan.mjs`) refuses a ruling or listed approval that leads to no requirement row, and a row that says met with no named test or capture; both refusals planted and seen. It shows that each has a row and a named proof, not that the proof is good: that stays with the reviewer. It does not find an approval nobody listed, and it runs only when somebody runs it, not in CI. It is run at three fixed points, by the record keeper, with the output kept: when S4 is complete, on the fixed final version, and before the GO or NO-GO (Chief Architect, 22 Dec). Also a reading job at each of those points, since the checker cannot see them: a ruling led to an unrelated row; «after 4.1, but …» or «replaced by nothing …», because only the opening words are read; a row that says no test covers it but names other tests. The record keeper lists them; the reviewer and the Chief Architect read half each. Since the reviewer’s second round it also refuses any table line it has not understood, with its line number | ~~OUTSTANDING~~ implemented, not yet verified |

The other claims (two counts in W1, a finding that was not one, a copy not delivered, and the unit A line) are in the matrix and under none of these three causes.
