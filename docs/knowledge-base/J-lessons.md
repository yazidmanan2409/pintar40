# J · Engineering lessons and common causes

**Owner: Bob.** These are mistakes already paid for. Read them before you build.

## 1 · Where the lessons are

| Record | What it holds |
|---|---|
| `docs/ENGINEERING-LESSONS.md` | Standing engineering lessons, especially on grants, RLS and verification |
| `docs/post-4.1/AUDIT-79-COMMON-CAUSES.md` | **The twelve common causes, C-1 to C-12**, behind every conflicting screen Audit 79 found. Fix the cause, not the screen |
| `docs/post-4.1/AUDIT-79-AR79-PLAN.md`, the «pre-settle checklist» | Every lesson from AR-A and AR-B, turned into steps that run before a batch is called ready |
| `docs/completion-4.0/retrospektif/*` | The 4.0 retrospective |

## 2 · The lessons most often repeated (short form; the records above govern)

1. **Run the same checks locally that CI runs: lint, typecheck, static and the tests.** That includes a "docs-only" change that carries any script (PR #41, 1 Dec).
2. **Read the PR's mergeable state before calling it ready.** A branch behind main is not ready (AR-B).
3. **"Callers" includes the workflows, `scripts/`, the journey walks under `audit/` and the proxy,** not just `src/` (AR-B).
4. **Freeze, then verify once.** A walk or a run on a moving head is wasted (AR-A).
5. **Red first.** A test that has never been seen failing proves nothing. Show the red, then the fix.
6. **"Flake" is not a cause.** A job is re-run at most once, and only when it died before any test ran (CI-W54322, the Docker port fault). **Check the known faults ([F · Development](F-dev-verification.md) §3) before classifying an infrastructure failure;** a truncated log line hid a known occurrence on 16 Dec.
7. **An acceptance-cycle target never suppresses or reclassifies a finding** (owner, 1 Dec).
8. **A recurring fixture failure stays visible as a test-reliability issue,** never an accepted exception (owner, 1 Dec; T-F22-K06).
9. **Keep the three outcomes distinct:** «Belum lulus», «Belum dapat ditentukan» and «Tidak dapat dihitung» (Daisy).
10. **One system, not a collection of features** (`STANDING-PRINCIPLE-ONE-SYSTEM.md`): ask what else a change affects.
11. **Acceptance belongs to the exact sha.** A walk on a superseded head (8bd4ca79, 7 Dec) was rejected. Walks print STALE when the remote head moves, and exit 4 on VOID or STALE (AR-D).
12. **Announce before pushing to a frozen head.** A push re-opens the freeze: the runs and reviews on the old sha no longer count (#55, 7 Dec).
13. **Migration-count tests move with every migration.** When two PRs each add one, the second to merge updates the count. Check this at freeze, against main and every PR merging ahead.
14. **Read grants with the catalogue's own functions:** `has_function_privilege` per role, and PUBLIC via `aclexplode(...) where grantee = 0`. A text match on `=X/` also matches named roles.
15. **A sleeping session reads messages 20–40 minutes late.** Name the exact sha in every instruction, and check the head before acting on one.
16. **A page anchor needs scroll-margin under a sticky header,** and a focus ring needs room not to be clipped (AR-D). The 321–389 px band is still unmeasured (AR-H).
17. **Knowledge lives in records, not in sessions.** Reconcile before retiring; renewed sessions start from the packs (7 Dec).

## 3 · Lessons from 8 to 14 Dec (from the plan of record; for rationalisation)

18. **Diagnose a repeated failure before retrying.** A retry spent on a persistent fault buys nothing. On 14 Dec the one permitted re-run was used before the failure was read (the proof-reuse gate, #80).
19. **An optimisation must never become a single point of failure.** The proof-reuse gate stopped all CI on one upstream error. Degraded operation may be slower, but it must stay correct and secure: reuse evidence, else run full verification; resume, else restart the affected stages; cache, else restore; parallel, else controlled sequential. The starvation step still fails closed on a persistent error.
20. **Evidence pinned to a sha resets wholesale.** One small fix plus a required update from main reset every specialist's evidence three times. Candidate rule, agreed in advance with Sharon: which evidence carries over when a delta demonstrably does not touch it.
21. **Cross-page behaviour belongs in design review.** E7b's paging defect (a cursor that included report state) surfaced after freeze. Write the failing test first (it was red on the frozen head), then fix.
22. **Counts come from scripts, with the full output kept.** «41 files» was actually 70, and «looks closed» was not closed: both came from cut-off or search-only readings.
23. **Reconcile counts between specialists early,** from one machine-generated list (six rules against seven).
24. **Test-world collisions are real failures.** Two fixtures shared a code and turned main ci red (8 Dec). The fix guarantees distinct codes and the test forces the clash (T1).
25. **Main must not move under a frozen batch.** Merges are ordered; a strict up-to-date rule means an early merge forces a re-freeze (AR-D3, 8 Dec).
26. **Check the state before retrying a call that returned nothing.** A merge call returned an empty body and had not merged (E4c); the state was read first, then the retry merged normally.
27. **A merge is sha-pinned, and the changed files are read for protected paths first** (`.github/workflows`, `CLAUDE.md`, `.claude`, `supabase/config.toml`).
28. **Checks follow the run's finish time, not a fixed interval,** and the walk brief names the batch's own changed screens at freeze (KC1).
29. **Environment friction repeats runs:** database resets, an order-dependent deadlock, fixture contamination. Rationalisation candidate: deterministic fixture isolation and a pre-run reset in the harness. *Partly met 22 Dec: the pre-run check (F · §2a) refuses a world that is not as reset; no reset is built into the harness.*
30. **Session permission boundaries can stop a push** until the owner approves it. Known in advance, it delays a push by minutes, not an hour.
31. **Push only after a full local preflight, quoting its last line with the head.** *(Amended by the owner on 16 Dec: ACTIVE-GOVERNANCE §4; the lesson's history stands.)* AR-D2 reached merge with no push after freeze and no red ci on its first cycle (7 Dec). The preflight's database half also runs in CI.
32. **Measure before you reuse.** P1's design reused one shared helper in two policies; measured, it took about 10 seconds per unfiltered read against an 8-second bound, while the inline text took about 65 milliseconds. The decision was two copies with a test that they stay equal. «One helper per truth» has an exception where the measurement says so (14 Dec).
33. **A draft plan is a hypothesis too.** F1's draft plant would have stayed green; building it surfaced eight corrections, none a defect in main. A plant is evidence only after it has been seen red (14 Dec).
34. **A governance row rides its own docs-only PR.** The readiness-register row (PR-28) was split from the code unit because governance documents change only through docs-only pull requests (14 Dec).

TO VERIFY: Bob, that 18 to 34 match the plan of record's wording; the records above govern.
35. **Lessons are applied as gates, not filed.** From 15 Dec the entry conditions in [B · Governance §2b](B-governance.md) (one full-suite result on the candidate before S2, no «[skip ci]» on a pull request's head, verdicts pinned to «unit-rN @ sha» after a freshness check, no mutual waiting) are conditions a unit must meet. What stands behind them: a head commit tagged «[skip ci]» suppresses the pull_request run, so the required verdict never appears (KB PR #85); and where specifications changed quickly across parallel sessions, messages carried the specification and crossed, which produced work built on stale specifications and reviews of rules already superseded (K1, 15 Dec).
36. **The S1 lessons are working practice** (owner, 16 Dec; ACTIVE-GOVERNANCE §4): finish the evidence before the freeze; confirm the remote head from the API before journeys and reviews; run the cheap checks before the freeze (real counts, real routes, consecutive refusals); agree what is covered locally and what by CI before a unit starts; the wording pre-check comes before the full CI run.
37. **Platform identifiers are never written into a record.** Session, trigger and environment identifiers had reached 11 public files despite the rule; they were scrubbed in the docs trim (#96, 17 Dec) and a scan rule that refuses their shape is part of the guard unit. A rule that is not scanned is a wish.
38. **An outside registry fault is classified before any re-run.** On 17 Dec Docker Hub refused the Mailpit pull on every job before any test body ran; that is a runner fault, so one re-run was allowed, and the durable fix was CI-T3 (#95: pulled from GHCR, pinned by digest). The same class can recur for the stack's own images (see [F · Development](F-dev-verification.md) §3).
39. **A code reading is a hypothesis until the path is walked.** Sharon's finding L2-F1 (an address segment reaching a log) was withdrawn on 17 Dec because every `/belajar/[tugas]/` page runs the ownership guard before any database call. Walk the path before acting on the reading.
40. **Prepare in parallel with the build.** From 17 Dec only the builder changes `src` while a unit is built; the others write specs, word inventories, fixtures and walk plans on their own branches, so the next unit can start the moment its predecessor merges (owner, 17 Dec).

## 4 · Lesson from unit 19 (17 Dec): ownership rules in the database

Our tests followed features and screens, so an ownership check that lives in the database was proven for the allowed case and never for the refused cases; we had no inventory of database entry points with the rule each relies on. **Outcome (18 Dec, Sharon):** Unit 19 found no defect: the database refused each of the three cases (another class's assignment, another school's, a suspended learner's own) by its own words and wrote no sitting; the gap was in what we had proved, not in the check, and the unit closed it with executed tests, each shown to fail when its rule is removed. **Practice change (post-4.1):** an entry-point inventory with one refusal test per rule. *(Source: the owner's lesson of 17 Dec, relayed by the coordinator; no further detail is recorded here.)*

## 5 · Lessons from S2b (18 Dec): one rule, many surfaces

S2b's findings arrived in waves (the school summary's cohort lines, the per-class readiness lines, the class view's Murid card, the roster headcount), because the same rule («a withheld figure is the phrase alone; no count of a class on a leader's view») was drawn by more surfaces than the specification listed, and each walk revealed the next one. What would have prevented the waves: (1) **list every surface that draws the figure under a rule, from one search, when the specification is written**, not after the first build; (2) **enforce the rule in one place and sweep every caller by call and by import**, so the check does not depend on the key or the sentence being looked for; (3) **a ruling is checked against the newest relayed rulings before it is sent**; two rulings crossed in S2b and one had to be withdrawn.

Three smaller lessons: a test fixture must contain the case the rule is about (a class of the reader's own school that the reader may not read; the first route test passed only because the fixture had none); a route test of a streamed page must resolve the page before it compares (the first helper compared only the loading shell); and a change is run against the complete test manifest with the database up before it is pushed (a local run that skipped the database-facility tests hid failures that CI then found). *(Source: the S2b build record, PR #133, and the reviewers' findings S2B-J1 to J6; neutral wording, no further detail recorded here.)*

## 6 · Lessons from S3a (21 Dec): the journeys found what the unit tests could not

S3a's first frozen head went red in two journeys. **(1) A sweep that goes by the page, not by every use.** Two audit scripts selected a class the unit had removed; the sweep had searched for the selector but judged each file by the page it expected. What now prevents it: a guard that lists every line under `audit/**` that uses a removed class, with the page it reads (S3A-U15, DONE), and the rule that a sweep lists every use. **(2) A changed sentence reached an audience nobody rendered.** A reworded sentence said «murid» on a professional-learning class, because the author's tests held the wording as written and no test rendered a participant class on every page that draws the key. What now prevents it: the participant form of a key chosen at the one shared authority, a render of a participant class (S3A-U13, DONE), and **the participant as an audience dimension of every specification from S3b on** (the working agreement, point 1). Two smaller points: a daylight-saving fixture was proposed before the code was read (the school's clock is database-checked to three fixed-offset zones), so a specification's fixtures are read from the code first; and a characterisation test committed before the page is touched made twelve later restatements reviewable one by one. *(Source: the S3a build record, PR #140; neutral wording, no further detail recorded here.)*

## 7 · Lessons from S3b (21 and 22 Dec): read the run, test the condition, run what the change touches

**(1) Local results are not the run.** ~~CI was red on the unit branch for three runs while local results were reported, until Daisy read the run.~~ CI was red at four heads on the unit branch; through the first three, local results were reported and the run's own conclusion was not read, until Daisy read it. Safeguard: a push report carries CI's concluded result for that head, or says it has not concluded. **(2) A check that reads only the source.** It passed while the condition it named did not hold in the running page. Safeguard: the test asserts the condition itself, and is shown red. **(3) A test's own leftover.** ~~A fixture left something behind and another test failed on some runs and passed on others.~~ A test failed on some runs and passed on others; its classification is **UNRESOLVED**. One way of making it fail was reproduced locally and removed (a leftover of our own fixture; the same state fails without the change and passes with it). CI never recorded its own reason, so it is not established that this caused the CI failures; the test now prints the server's reason if it fails again. Safeguard: a test takes the assignment it chose itself, and a fixture cleans up what it makes. **(4) A fixture is made only by the product's own functions;** a state the product cannot create is reported as not reached. **(5) Both journeys parts run on the candidate before the freeze** (a walk that compared changed text was found only after it). *(Source: the S3b build record, PR #148, and the reviewers' records; neutral wording.)*
