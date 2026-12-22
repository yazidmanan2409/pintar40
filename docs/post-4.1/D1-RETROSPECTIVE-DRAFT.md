# PINTAR: engineering retrospective and lessons learned (D1), draft

Status: DRAFT, 22 Dec 2026, Pete. Not a pull request and not for merge until closure. It sits on a branch of a public repository, so every commit is published: anything that needs more detail goes by message, not into this file. Format (owner, 21 Dec): an incident table; for each lesson ONE concrete mechanism that now prevents it, marked DONE or TO DO with an owner. No essays. A learning exercise, not a blame exercise. It does not claim exhaustive coverage: it holds the incidents the repository records support, and says «TO CONFIRM» where a teammate's fact is still needed. DONE means the mechanism is on main; one that arrives with S3b (#148) says so. Restricted matters appear only as the pointer «Status is held in the restricted repository.» Sources: `docs/knowledge-base/J-lessons.md` (items 1 to 40 and sections 4 to 6), the plan of record, the reviewers' records, the pull requests named.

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
| 12 | 18 Dec | S2b: findings arrived in waves (cohort lines, per-class readiness, class Murid card, roster headcount) | J §5; S2b spec | The specification listed fewer surfaces than drew the rule | Yes | Pattern from Audit 79 (twelve common causes) | S3a and S3b start from the day-one sweep by call and by import; the inventory table is asserted by test (S3A-U10 on main; S3B-U10 with #148); Sharon confirms completeness before passing a spec | DONE | Pete, Second Eye, Sharon |
| 13 | 18 Dec | S2b: the first route test passed because the fixture lacked the case; the first helper compared only the loading shell; a local run skipped the database tests | J §5 | Fixture without the refused case; streamed page not resolved; incomplete manifest | Yes | Yes (about 19 route tests still without the helper) | Working agreement: route tests read the streamed content; the full database-up suite before freeze; every new test shown red on the old code | DONE for new tests; TO DO for the older route tests | Second Eye |
| 14 | 18 Dec | S2b: two rulings crossed (one withdrawn); a headcount ruling was sent without checking the newest record | my own record | A ruling not checked against the newest relayed rulings | Yes | Yes, twice | A ruling log, one line per ruling, read before any ruling is sent | TO DO | Pete |
| 15 | 18 to 19 Dec | About 100 stale one-shot messages re-fired and replayed old instructions | owner message; trigger list | A one-shot schedule left armed after it fired; a placeholder date in the past | Yes | Yes, in several waves | Every message trigger is disabled right after firing; a future placeholder date; no resend of a head a peer already has | DONE (practice); the two handover-skill bullets are TO DO: text agreed with Sharon's review on 21 Dec (bullet 1: «Once a message trigger has fired, disable it at once; if it cannot be deleted, give it a placeholder time in the future so it cannot fire again. A fired trigger is never left enabled.» Bullet 2: «Do not resend a head, status or run a recipient already has. Before sending a ruling, check it against the newest rulings relayed.»); a change under `.claude` is the owner's merge, with its own PR | Pete |
| 16 | 18 Dec | A knowledge-base update held fixture detail and was rebuilt (#130 to #131) | PR #130, #131 | Public-repo wording rules not applied to KB text | Yes | No | The reviewer's outcome sentence used verbatim; neutral wording rule | DONE | Pete |
| 17 | 20 Dec | S3a first frozen head: two journeys red. (1) Two audit scripts still selected a class the unit had removed | PR #140 body; run on the first frozen head | The sweep searched for the selector and judged each file by the page it expected, not by every use | Yes | Pattern of rows 12 and 13 | S3A-U15: every line under `audit/**` that uses a removed class is listed with its page and why S3a does not touch it | DONE | Second Eye |
| 18 | 20 Dec | S3a first frozen head: (2) a reworded sentence said «murid» on a professional-learning class | PR #140 body | The author's tests held the wording as written; no test rendered a participant class on every page that draws the key | Yes | The audience miss had also been a journey finding earlier (TO CONFIRM) | Participant form chosen at the one shared authority; S3A-U13 renders a participant class; the participant is an audience dimension of every specification from S3b (S3B-U12, with #148) | DONE | Second Eye, Pete |
| 19 | 20 Dec | S3a specification: a daylight-saving fixture was proposed before the code was read | S3a spec amendment | A fixture proposed from assumption | Yes | No | A specification's fixtures are read from the code first; the builder reads each fixture claim | DONE (practice) | Pete |
| 20 | 20 Dec | S3a specification: the reviewer read it three times before FINAL (inventory columns, every page as the leader-without-grant reader, the result-page test, R9 and block 02 conditions) | the S3a spec history | The inventory was drafted before the builder's day-one list existed | Partly | S3b had the list from the start: two reads to FINAL, plus one amendment | The builder's day-one list is the first input to every specification | DONE | Bob (working agreement) |
| 21 | Dec | D2: an audit-script miss at B4-W8 (journey in `audit/admin-ujung.mjs`: the administrator's «Yang menunggu» count opens Aktivasi). Probably the same event as D2-J1 in Sharon's record (a journey read a class the page no longer drew); TO CONFIRM with Second Eye | Sharon's record D2-READ-r1-93792083 (D2-J1); KB: the frozen head's journeys passed 13 of 13 including B4-W8; Z-UX did not walk it and lists «the administrator with nothing waiting» as not walked | Probably a journey selector not updated when D2 changed the row | Probably (a sweep of every audit script for the class a shared component replaces) | Yes: the same cause came back in S3a (row 17) | S3A-U15 (every use of a removed class under `audit/**` is listed with its page) | DONE for S3a onward; TO CONFIRM whether D2 itself had a mechanism | Second Eye, Bob |
| 22 | 15 Dec | A2A-L03 (journeys name A2A-C716): a database concurrency test failed once in H1's first S2 run (head 1ae787aa, 05:29Z), outside H1's files; it passed in the PR's CI (run 49471715824) and on the re-run | plan of record 15 Dec; KB HANDOVER D2 NOTEs | A timing race, not fixed: «red once, not seen again» | Partly (genuine concurrency complexity) | Not red in either S3a journeys run on 21 Dec (one real red on other journeys, then fully green) | Made its own unit on main (Sharon's ruling); standing rule: if red again, pull its unit forward | TO DO (a deterministic version of the plant if it recurs) | Bob |
| 23 | 18 Dec | S2b: a route test passed because its first fixture lacked the case the rule is about; the finding appeared when the case was added, and the class report entry now answers alike for every kind of class id | Sharon's record, 18 Dec; the fix is in PR #133 | A fixture without the case the rule is about | Yes | Yes: the same fixture lesson recurred (J-lessons §5) | A fixture must contain the case the rule is about; route tests read the streamed page | DONE (S2B-J01, S3A-U05; S3B-U05 with #148) | Second Eye, Sharon |
| 24 | 20 to 21 Dec | The docs queue was rebuilt several times because main moved while a unit was frozen (#111 to #137, #110 to #138, #104 and #101 to #139, #102 to #141, the plan-of-record PR #108 to #142, #143, #145, #147) | PR numbers; the rebuild messages | Each docs PR lapses its confidentiality pass when main moves; docs were merged between a unit's freeze and its merge | Partly | Yes, within the same day | Hold docs PRs while a unit is frozen; rebuild each only once, after the unit merges (Bob's candidate rule) | TO DO (write the rule in the working agreement) | Bob |
| 25 | 21 Dec | S3b: the first professional-learning participant measurements reached their state by a route the product does not offer; they were withdrawn when the reviewer ruled the fixture illegitimate, and re-measured on a fixture made by the product's own functions | The builder's message and Sharon's ruling, 21 Dec; the S3b specification never carried the withdrawn cells | A fixture built to reach a state the product cannot create by itself; it was approved, and I relayed the result without asking how the state was made | Yes | No known | A fixture is made only by the product's own functions; a state the product cannot create is reported as «not reached, with the reason», not forced | TO DO (write the rule into the working agreement) | Sharon, Bob |
| 26 | 21 Dec | **The recurring inefficiency of the verification infrastructure** (owner's framing), in S3b's final suite: (a) two full runs killed by time limits, about 3.5 hours lost; a run also hung behind a process left over from an aborted one; (b) the suite was ordered split before it was established which runner runs what; (c) a run with the local stack down skipped 414 database rows and was void; (d) one piece aborted with 537 failed | Bob's and the builder's accounts of 21 Dec (local runs, so no run ids; times below) | (a) no time budget; the hang: a leftover process (confirmed by the builder); (b) no dependency map; (c) a run allowed to start and report without its preconditions; (d) **UNCONFIRMED**: the error text was not captured and it does not reproduce | Yes for (a) to (c); (d) unknown | **Yes, many times** (rows 7 and 13; J-lessons 18, 29, 38 and §5) | An AUTOMATED pre-run check, wired into the suite's own entry point, that refuses to start (contents below) | **TO DO, before S4's full suite** | Second Eye |
| 27 | 21 Dec | **A2B-SP2**: starting a learning session answered a server error in its standalone cases, then the same test passed on the same head | PR #148, LATER list | **UNRESOLVED INTERMITTENT FAILURE: cause not known.** The error text was never captured. Test isolation is only a suspected cause | Unknown | It also failed on the previous head | None yet; at closure Sharon determines whether a legitimate journey can expose an error page and, if so, assesses it against the existing acceptance criteria | TO DO (decision at closure) | Sharon |
| 28 | 21 Dec | This draft was treated as private while it sat on a public branch: two rows carried more detail than the neutral-wording rule allows | The author's read-through, 22 Dec; the reviewer's judgement the same day: no history action needed | A branch of a public repository is published at the push; the draft was not written with that rule, and was not read through before pushing | Yes | Row 16 is the same rule missed | Write every commit as public; detail goes by message; the reviewer reads the whole draft before closure | DONE (practice); TO DO (the reviewer's full read) | Pete, Sharon |

**Row 26, detail.** Why the earlier lessons did not prevent it: they were written as advice, not as checks (lesson 29 stayed a candidate; §5's «run with the database up» had nothing that failed when the database was down). Times: (a) full runs after 12:24Z, one dying at 12:36Z with no verdict, the loss reported at 16:12Z; (c) before the clean static re-run started at 17:23Z. The check, shown in the log before a run starts, refuses when: a process of an earlier run is alive (whole process groups are stopped); the test port is taken; the local stack is down; the database is not freshly reset; or the requested runner set cannot run on its own. It keeps the error output of the runner and of the application server whole, stops a silent run after 15 minutes, and FAILS if any of its own probes cannot run. Owner, 21 Dec: «an automatic safeguard that reports success without performing its intended check is worse than having no safeguard at all» (an earlier port check did this twice). It is a script under `scripts/dev`: reviewed by Sharon, a normal pull request.

### 1b. Rule or check? (owner, 21 Dec: where practical, an automated safeguard over another written instruction)

Where a mechanism above is «remember to…», this table asks whether a check could enforce it instead. **A** = already automated; **R** = a written rule or practice; **→A** = a check is proposed, owner named, none built yet. Nothing here is built by this document.

| Row | Today | A check that could enforce it | Kind | Owner |
|---|---|---|---|---|
| 1 | Run the full local preflight before a push | A pre-push hook that refuses a push unless the preflight passed for this head (a hook path: Sharon's review) | R → A | Bob, Sharon |
| 2, 12, 17, 18 | Tests, sweeps and guards (S2B-U12, S3A-U10, S3A-U13, S3A-U15) | Already automated | A | Second Eye |
| 11 | Prove the refused cases as well as the allowed one | An inventory of database entry points with a test that fails when one has no refusal case (post-4.1) | →A | Sharon |
| 13 | Read the streamed page; run with the database up | New tests do it; the older route tests are not converted; the database-up half is row 26's check | A in part; →A | Second Eye |
| 3 | Announce before pushing to a frozen head | A check that fails when a head moved after the freeze record (needs a workflow change: the owner's) | R → A (owner's change) | Bob, owner |
| 7 | Classify a fault before any re-run | A re-run wrapper that refuses unless the failed job died before any test ran | R → A | Bob |
| 9 | Counts come from scripts | A record template whose counts are pasted from a script's output line | R | each author |
| 14 | A ruling log, read before sending a ruling | None small; keep the written log, read at send | R | Pete |
| 15 | Disable a message trigger after it fires | Cannot be done in the repository: it is the messaging tool's behaviour; a rule in the handover skill (owner's merge) is the smallest step | R (no repository check) | Pete, owner |
| 19 | Read a fixture from the code first | A specification check that every fixture claim cites a file and line | R → A | Pete, Sharon |
| 24 | Hold docs PRs while a unit is frozen | A merge-order check (Bob's merge procedure) | R | Bob |
| 25 | A fixture is made only by the product's own functions | A static test that fails if a test or audit script sets a state by a route the product does not offer | R → A | Second Eye |
| 26 | Check the stack is up and the database reset | The pre-run check that refuses to start (row 26) | →A, the model case | Second Eye, Bob |
| 2b | The writer's own word scan lacks a repository rule; a sweep for double full stops | The scan generated from every word rule in the repository; a sweep of rendered sentences | R → A | Daisy, Z-UX |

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
| Class Murid card counts on class node pages (S2B-Q2); per-class counts and «Per kelas» states (S2B-Q1) | The specification (it listed school and summary views); found by Z-UX's walk | No state matrix per leader view | A state matrix (nobody, one, too few, many) per view in the specification; the leader-page crawl at the start | DONE (inventory and states in S3a and S3b specifications) |
| Double full stops in rendered sentences (S2B-W1) | First walk | No sweep of rendered sentences | One sweep over all rendered sentences for «..» and «. .» at the first walk | TO DO (Z-UX) |
| A count line duplicated beside the card (D2-W1); the enrolment line on the leader results view (S2B-J6) | Specification and the Design Rules not checked line by line against the view's text | «One figure, said once» not a specification line | A specification line per view: one figure, said once; the Design Rules checked line by line | TO DO (specification template) |
| Ragged chevrons on row-links (D1-K1) | Unit and component tests | Position not measured | A rendered measure of chevron position for every row-link (D1-B07) | DONE |
| The word list not run per context (S3a «murid» on a professional-learning class) | Unit tests | See rows 17 and 18 | The word list run per class kind over each page a change touches (S3B-U12) | DONE for S3b; TO DO for earlier units |

Layer names are the reviewers' reading of each record, not a measurement.

Walker-side misses (Z-UX, not product): a part's fixtures missing from the fixture map once; a row check that looked only at buttons. Not walked on S3a, named so «unwalked» does not read as «fine»: Siapkan's row-link end state (the only release is refused in the walker's world), uji-cepat/hasil (no quick-test fixture), the lowest-band outline rendered (the rule is in the stylesheet only). Open from Z-UX, LATER: on a refused Siapkan row the title, «Materi sekolah», date and reason text overlap at 1280 px.

### 2b. Words changed after first acceptance (Daisy's own records, 21 Dec)

| Unit | What changed | Cause | Avoidable | Mechanism | Status | Owner |
|---|---|---|---|---|---|---|
| K1 | The primary-school rule went through revisions; a later proposal (a programme name as a basis) was withdrawn by the owner on 17 Dec | An audience and evidence case not settled before the rule | Partly | Rules carry their evidence case before they are accepted; the register rules are now tests (K1-G01, K1-W01) | DONE | Daisy |
| S1 | An English count was written with a plural noun in front of the number | Found by Z-UX's walk | Yes | The number-after-its-label rule, applied everywhere | DONE (rule) | Daisy |
| S2a | An English confirmation sentence: the typed phrase stays Indonesian under English | Found by the language-pair walk | Yes | The language-pair walk; the typed token marked as Indonesian | DONE | Daisy, Z-UX |
| Design blocks | The withheld-reason wording changed four times (per-row line, block sentence, a draft withdrawn, plural form) | Crossed rulings between three people and drafts naming a cause | Yes | The owner's «one neutral sentence» rule; the ruling log (TO DO, row 14) | DONE (rule); TO DO (log) | Pete |
| D2 | Six English rows and one key kept as before; the leader's lede repeated the card row | An ambiguous instruction to the builder; an earlier ruling plus the specification; found by Z-UX's walk | Yes | Instructions to the builder name the rows and the decision | DONE (practice) | Daisy, Pete |
| S2b | The retirement list grew from 12 to 21 keys; double full stop when a name ends in a full stop | The first table did not enumerate keys that become unused once a row reads the phrase alone; the join rule was silent | Yes | The retirement list is produced from the sweep by call; one sweep of rendered sentences for double full stops | TO DO (sweep script) | Daisy, Z-UX |
| S3a | «ditugaskan» tripped W214 | A repository rule that was not in the writer's own banned-word scan (20 rules from the selftest list; W214 is a repo test) | Yes | The writer's scan is generated from every word rule in the repository, W214 included | TO DO | Daisy |
| S3a | «murid» on a professional-learning class (RB1-C2) | The writer checked the keys she wrote, not every key a changed key shares a page with; no check for «names learners on a shared page» | Yes | S3A-U13, S3B-U12 and the audience dimension in every specification | DONE | Daisy, Second Eye |

Shared causes (Daisy's reading): rules found late (W214, the participant audience, withheld rows); rulings arriving in pieces; checks that ran on the keys written, not on every key sharing a page. Not changed after acceptance: E1 to E7b, W1, F1, H1, M1 (two keys in the first round), S2a's 23 words, D1.

## 3. Baseline of time, repeated verification, rework, infrastructure delay and resource use

Only what the records support. **Wall-clock from a pull request's opening to its merge, not effort**: it includes waiting for reviews and for other units. From the API (pull request created and merged times, commit and file counts), 14 to 21 Dec 2026:

| Unit | PR | Opened to merged (h, wall-clock) | Commits | Files | Lines added / removed |
|---|---|---|---|---|---|
| P1 | #81 | 1.7 | 1 | 8 | +403 / -7 |
| W1 | #82 | 1.8 | 48 | 113 | +1665 / -523 |
| F1 | #84 | 1.0 | 10 | 16 | +1519 / -25 |
| H1 | #86 | 18.3 | 12 | 28 | +845 / -37 |
| K1 | #88 | 1.5 | 24 | 38 | +1409 / -146 |
| M1 | #89 | 1.1 | 6 | 13 | +559 / -21 |
| CI-T1 | #90 | 1.2 | 2 | 1 | +1 / -1 |
| CI-T2 | #91 | 0.9 | 4 | 14 | +500 / -38 |
| S1 | #93 | 4.8 | 28 | 63 | +2110 / -316 |
| L1 | #94 | 2.6 | 8 | 17 | +312 / -39 |
| CI-T3 | #95 | 0.9 | 1 | 2 | +3 / -3 |
| S2a | #105 | 4.3 | 39 | 61 | +1891 / -557 |
| L2 | #107 | 6.6 | 4 | 9 | +313 / -14 |
| guard unit | #109 | 7.4 | 10 | 16 | +825 / -6 |
| D1 | #116 | 2.6 | 11 | 17 | +1208 / -16 |
| D2 | #120 | 2.6 | 10 | 21 | +476 / -138 |
| unit 19 | #127 | 3.4 | 5 | 9 | +233 / -5 |
| S2b | #133 | 7.1 | 33 | 39 | +1523 / -293 |
| S3a | #140 | 4.9 | 17 | 45 | +1474 / -158 |

Reading, with limits: the median of the 19 is about 2.6 hours, the longest is H1 at about 18 hours (it spanned a night and a long verification), and S3a (5 hours, 17 commits) is the first unit built under the working agreement of 19 Dec; one unit is too few to show its effect. The commit count is a rough measure of rework within a unit (W1 had 48, S2a 39, S2b 33, S1 28, K1 24). The windows overlap, so their sum is not elapsed time. Not measured: effort hours, review time per reviewer, test-suite minutes per run.

**Repeated verification and infrastructure, as recorded:** a main CI run was cancelled by the selftest job's 30-minute limit at the K1 and M1 merges (tests ran, no re-run), and CI-T1 raised the limit to 45 minutes; a proof-reuse gate stopped all CI on one upstream error (14 Dec); a registry refusal hit every job before any test ran (17 Dec, classified before any re-run); a database concurrency test (A2A-L03) failed once in H1's first S2 run and not again; S3a's journeys ran twice (a red run with two real findings, then green; no re-run used); the docs queue was rebuilt about nine times across 20 and 21 Dec because main moved (row 24). Not known: counts of full-suite reruns per unit, hours lost to environment resets, runner minutes. Unknowns stay unknown: they are not estimated here.

## 4. Practices to retain

Red first; freeze, then verify once; sha-pinned merges; plants; one-authority fixes with every caller swept; a unit's knowledge-base update on main before the next unit merges; the reviewer reading the build on its own frozen head; direct messages only.

## 5. Facts still to ask

Answered on 21 Dec: Bob, Sharon, Daisy, Z-UX. Still to ask, after S3b has merged: Second Eye (builds, re-runs, fixture and test-environment faults, time per unit, the result-file names for row 26).
