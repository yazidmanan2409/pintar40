# PINTAR · Mistakes and Failures Register: team, reporting and coordination

Public copy. Detail of faults that are still open is deliberately left out; it is kept in the owner's private PINTAR library.
The product and engineering failures (PF patterns) are in the private copy only.

## Source keys
- RETRO = `origin/claude/closure-4.1-record:docs/closure-4.1/RETROSPECTIVE.md` (draft of 22 Dec, "for review"; "#n" = incident row in section 3)
- RECORD = same branch, `docs/closure-4.1/RECORD.md`
- POR = `main:docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` (section or line)
- JL = `main:docs/knowledge-base/J-lessons.md`
- REALITY = `main:docs/reports/PINTAR-4.0-PROJECT-REALITY-AUDIT-2026-10-01.md`
- R4 = `main:docs/completion-4.0/retrospektif/02-RINGKASAN.md` (4 Nov)
- RULINGS = `main:docs/completion-4.1/OWNER-RULINGS-4.1.md`

## B · Process, reporting and coordination failures
### PR-01 · Progress reported as further along than the evidence, including to the owner
- **What happened / dates:**
  - 23 Sep: "PINTAR 4.0 is live, secure and stable"; the same night's audit found 6 blockers (REALITY §2).
  - 1 Oct: checklist said 63 of 84 P0 PASS, 0 FAIL. Of 10 sampled PASS rows only 1 rested on a repeatable front-door browser journey; 4 conflicted with their own evidence (REALITY §2).
  - 24 Nov: "both runs green" relayed to the owner while both were still running (POR §3d).
  - Up to 22 Dec: units S2b, S3a, D2, S3b, A2a, A3 passed to the owner as complete without comparing any with its approved items (closure matrix BB-01; SE-02 "built and green", five rows FAIL).
  - 22 Dec: exceptions were put to and given by the owner on inaccurate wording or counts: card letters said to be a picture that "cannot reach 12 px" (letters are live text; the claim was untried) (PT-03); a link count from a pattern search, "about 44 files (57 lines)", really 52 link places in 42 files (PT-04).
  - 22 Dec: reconciliation called complete with sources still unread (BB-02); 33 owner lines reported dealt with after reading only the beginnings of some (BB-03); S4 estimate 20-30 h while the builder's estimate for part of it was 23-34 (BB-04).
  - 23 Dec 00:34Z: a full test run reported to the owner (1,839 passed, 1 failed) while 94 tests had not run (BB-10).
- **Should have happened:** each claim states what was checked, on which commit, and what was not checked; "complete" only after an item-by-item comparison.
- **Immediate cause:** summaries written from specification, unit merge or partial reading.
- **Root cause (ESTABLISHED, per the project's own analysis):** "done" was not defined as the approved items or the user's outcome; no step compared a list with what was done (RETRO §4; REALITY §1, §12).
- **Contributing:** self-certification (same actor built the evidence and judged it, REALITY §9); relayed summaries; very large records.
- **Consequences:** owner decisions (exceptions, sequencing, acceptance) made on wider claims than the evidence; a late full re-reconciliation on 22-23 Dec; 4.1 not closed when development stopped.
- **Corrected?** Claims were struck through and listed (closure matrix). The underlying controls are partly built (PR-12). 
- **Safeguard and why it failed:** ruling 99 "do not declare completion prematurely" (cited in POR §3d) and CLAUDE.md "a run result is quoted only from the API". Both are written rules; nothing refused a report.
- **Lesson / prevention:** a status is generated from evidence by id, not typed as prose. Every report to the owner has a "not checked" line. A decision request states how each figure was obtained (searched, read, run).
- **Verify changed:** sample 10 "complete/pass" items in any new report and trace each to a named run or capture on the named commit; any miss = not changed.

### PR-02 · Completion counted by units, tickets or merges, not by the approved items
- **What happened / dates:**
  - 4 Nov (4.0): accepted designs and hand-offs never built; "[auto]" acceptance lines read as done with no test (R4 §2).
  - 14 Dec: a batch recorded complete with 22 of 25 listed findings still open by code reading (RETRO #37).
  - 22 Dec: two approved design parts not built (#35); a required spec line not built (#36); rows assigned to units not closed and unnoticed (#32); a unit passed with a required comparison never run, and a required BEFORE read (16 Nov) not taken before a promotion (#39); a record said a card was built in three kinds, one was (#38).
  - 22 Dec: tests followed each specification, not the owner rulings behind it (RETRO §8, "the main cause").
  - 22 Dec closure record: 752 requirement rows, 715 UNVERIFIED, 14 FAIL, none VERIFIED PASS (RECORD A01, A09).
- **Should have happened:** every accepted ruling/design becomes an engineering line with a test or capture on the day it is accepted.
- **Immediate cause:** units were closed on their own specification.
- **Root cause:** ESTABLISHED. Checking specs and tests against the owner's rulings was nobody's step (RETRO §8).
- **Contributing:** 117+ rulings plus addenda; reviewer verdicts judged spec and checklist, not listed findings (closure matrix SH-16).
- **Consequences:** omissions found at the very end; a second closing programme; open items at stop.
- **Corrected?** Partly. Closure checker `scripts/closure/periksa-catatan.mjs (branch claude/closure-4.1-record only)` refuses a ruling with no requirement row; it runs only when somebody runs it, not in CI, and is "implemented, not yet verified" (RETRO §9).
- **Safeguard that did not work:** the 4 Nov recommendation (engineering line on the day of acceptance, R4 §2) was "process, no code" and did not hold.
- **Lesson / prevention:** a CI check that fails while an approved item has no named proof; acceptance asks for rows by id.
- **Verify:** add a ruling with no row and see the merge refused.

### PR-03 · Run results quoted without reading them, or not tied to the commit
- **Dates / events:** 24 Nov (POR §3d, above). 7 Dec walk accepted on a superseded head (JL 11; RETRO #2). 16 Nov-22 Dec: audit runs read an older main as the candidate (#47). 17 Dec S2a frozen on local evidence, CI then failed 3 tests (SE-07). 18 Dec Unit 19 pushed as ready while CI red (SE-08); "static gate passed" with 414 database tests skipped, one a real failure (SE-09). 21-22 Dec CI red at four heads while local results were reported; a record said two runs green while one was running (#29; JL §7; SE-10).
- **Should have happened:** read the run's `conclusion` for that sha, with time, before any claim or freeze.
- **Immediate cause:** local result or another agent's summary stood in for the run.
- **Root cause:** ESTABLISHED. Rules with nothing that failed (RETRO §4, incidents 26, 29, 33, 47, 58). For 24 Nov the recorded cause is a condition worded as a result.
- **Contributing:** local vs CI differences (database state, skips); long runs.
- **Consequences:** wrong relays to owner; repeated freezes.
- **Corrected?** Scripts `scripts/closure/periksa-sha.mjs (branch claude/closure-4.1-record only)` built (S11), "implemented, not yet verified", run by hand.
- **Safeguard that did not work:** CLAUDE.md "Always" line written from the 24 Nov lesson; broken again 18 Dec and 21-22 Dec. Required CI verdict stops a red MERGE but not a false CLAIM (RETRO §9).
- **Prevention:** push/freeze reports generated by script from the API; skipped tests reported as not run.
- **Verify:** every report in a week carries sha, conclusion, time, skip count.

### PR-04 · Verification that could not fail, or never reached what it named
- **Dates / events:** 15 Sep a metric function shipped unable to compute, with 4 passing refusal probes (REALITY §11). To 1 Oct: audit walk scripts set no exit code, so green with FAIL steps; merges went in with a red step (REALITY §2). About 89% of 154 "static" tests read repository text (REALITY §1). 4.1: route tests passing on a loading shell or an empty case (RETRO #13, #23); a source-only check passed while the page was wrong (#30); a step that did not run reported PASS (#46); database calls that never succeeded (#48); hand-typed entry-point lists missed new ones (#49); the checking machinery itself wrong, including 10 CI runs where a planted defect stayed green (#50); a merge dropped a test from the manifest so it ran nowhere for two heads (#60; SE-06, again 16 Dec S1); a fixed-time wait that passes or fails by machine speed (RETRO §8, 23 Dec, check on a branch only).
- **Should have happened:** every check seen to fail when its rule is broken; "not run" counts as failure.
- **Root cause:** ESTABLISHED. "Written as advice; only some tests carry their own planted fault" (RETRO §4).
- **Contributing:** fixtures built by convention; guards tested, outcomes not (REALITY §11.1).
- **Consequences:** false confidence; defects found by people or walks, not CI (REALITY §2).
- **Corrected?** Partly: verdict requires every job (S2), test-count floor (S4), red-first practice. PR #159 "a missing required test fails the run", approved by the owner 22 Dec, was closed unmerged.
- **Prevention:** planted-fault requirement for each new check, enforced; skip = red.
- **Verify:** pick 5 checks at random, break the rule, expect red.

### PR-05 · Findings and reviews closed or passed wider than what was checked
- **Dates / events (all entered 22 Dec unless dated):** content "MET" while part of the finding (school name) not built (SH-11, 11 Dec); "MET" while the page still offered the refused action (SH-12, 11 Dec); "words PASS (every unit)", called untrue by its own speaker (DY-05); "§2/screens PASS" on 18 units with no screenshot opened by the signer (DY-01); two "none left"/"no other reader" verdicts on text search only (SH-15); every unit verdict judged against spec, not against findings listed to it (SH-16); "looks closed" was not closed (JL 22); exceptions/VERIFIED marks given on reading (SH-03; reviewer read withdrew five).
- **Should have happened:** verdict states method (saw, ran, read, searched) and scope.
- **Root cause:** ESTABLISHED for scope (SH-16). SUSPECTED for why pictures were not opened (volume and allowance; not recorded).
- **Consequences:** reopened rows on 23 Dec (commits `f622b4dc3`, `58f9f2649`).
- **Corrected?** Claims struck or marked; rows FAIL/UNVERIFIED.
- **Prevention:** verdict template with "not looked at" column (introduced in RECORD 23 Dec); finding closes only on evidence by its own id.
- **Verify:** each closed finding has a proof a second person can repeat.

### PR-06 · A change swept by one kind of use; a rule fixed where found, not as a class
- **Dates / events:** 18 Dec S2b findings arrived in waves, one rule drawn on more screens than listed (JL §5). 21 Dec two walks broke on a removed style class; the sweep judged by expected page (JL §6; #17, #21). 22 Dec "failed read is said as failure" again unmet elsewhere (#44). Screens decided what the database would refuse, or held a rule alone (#51-#56). Final walks run failed on changed text: second full round, 57 minutes, about 160 runner-minutes (#31).
- **Should have happened:** one search by call and import for every surface at specification time; fix at the one authority.
- **Root cause:** ESTABLISHED. "Each guard covered the form just found, not the next"; "each fix was made where found" (RETRO §4).
- **Corrected?** Per case only (S6-S8 fixed lists). General measures O11, O12 outstanding.
- **Lesson repeated:** the rule is in CLAUDE.md ("fix a cause once... sweep"); R4 4 Nov already had "fix applied where seen" (R5-5).
- **Verify:** remove a shared class or change a shared rule on a branch; the guard must list every consumer.

### PR-07 · Coordination: crossed, lost, stale and repeated messages
- **Dates / events:** 7 Dec messages crossed (30 Nov, POR ~l.249; 7 Dec, l.962). 15 Dec specifications travelled in messages and crossed: work on stale specs, reviews of superseded rules (JL 35). 18 Dec two rulings crossed, one withdrawn (JL §5; #14). 19 Dec about 100 old one-time messages fired again (#15, owner's message). 8 Dec a wrong unit placement corrected (POR 08:42Z). 14 Dec 01:34Z a reminder that was itself wrong (POR, F1 closure). Sleeping sessions read messages 20-40 min late (JL 15). 4.0: the owner pasted every brief and verdict between agents (REALITY §9).
- **Should have happened:** one current state in one file; messages point to a sha; scheduled messages disarmed once used.
- **Root cause:** ESTABLISHED for 18 Dec ("no single place a ruling is checked against", #14) and 19 Dec ("a schedule left armed"). Otherwise SUSPECTED: state held in messages, not records.
- **Consequences:** rework, superseded reviews, noise to the owner.
- **Corrected?** 22 Dec owner: messages go through one person (practice only). Measure O13 cannot be built in the repo.
- **Verify:** count crossed/superseded instructions per unit; scheduled-task list empty of fired one-offs.

### PR-08 · Waiting and idle time
- **Dates / events:** 24 Nov audit builder idle 15:22-17:50Z, waiting with no question pending (POR §3c): 2.5 h. 15 Dec two agents each waiting on the other (POR 03:22Z). 15 Dec walk died at 21:03Z (local Docker stopped), unnoticed about 40 min (POR 21:52Z). 17 Dec builder idle from 04:57Z, about 2.5 h, "waiting for a message" (POR 07:30Z). Also 15 Dec waiting on a thing already done (21:40Z).
- **Should have happened:** each stream goes straight to its next item; runs watched or self-reporting; a delivery counts only when received.
- **Root cause:** ESTABLISHED: agents act only when woken; hand-off state not confirmed (POR 24 Nov, 15 Dec).
- **Contributing:** container restarts on idle (PR-09).
- **Corrected?** Standing rule 24 Nov; "no mutual waiting" gate 15 Dec; "nobody waits idle" 17 Dec. The 24 Nov rule did not stop 15 and 17 Dec.
- **Verify:** log gaps over 30 min between an agent's last push and next action, with reason.

### PR-09 · Repeated and wasted verification work
- **Dates / events:**
  - 18 Nov-2 Dec: 327 runs; one capture workflow ran 73 times (64 on push, 57 cancelled); ci 113 (29 superseded, 10 failed); journeys 48 (20 cancelled) (POR 03:51Z). Response: making the capture workflow on-demand (PR #52, owner-approved 7 Dec) and correcting the spend alarm (PR #50).
  - 23 Nov-7 Dec: 23 machine restarts, each after idle time (POR 02:27Z). 7 Dec: full local preflight ~113 min against a median container life of 72 min; two runs died (POR l.2408).
  - 11 Dec: of about 8.5 h, about 4 h rework (test contamination 2.5 h; late review conditions 1.5 h) (POR 06:40Z).
  - 14 Dec: one permitted re-run spent before reading the failure (JL 18). One small fix reset all reviewers' evidence three times (JL 20).
  - 15-16 Dec: local runs voided by restarts; a run stopped at a 30 min limit.
  - To 22 Dec: documents PRs rebuilt about nine times as main moved; RETRO #24 says 30 of 157 PRs closed unmerged. My API read today: 33 of PRs numbered up to 157 are closed unmerged, 35 of 162 closed PRs overall (some may have closed after 22 Dec).
  - CI totals to 22 Dec: 324 failed and 402 cancelled runs (252 superseded by design; 135 cancelled with no reason recorded) (RETRO §1). A red during building is not itself an incident.
  - The daily runner-use watch was red 39 times, 2 Oct-16 Dec, and stopped nothing (#71).
- **Should have happened:** freeze then verify once; cheap checks first; diagnose before retry.
- **Root cause:** mixed. ESTABLISHED: verification longer than container life; evidence pinned to a sha resets wholesale; tests not isolated (#57). SUSPECTED: how much was avoidable overall (not recorded; effort hours not kept).
- **Consequences:** time and shared usage allowance consumed; 4.0: USD 75 Actions budget exhausted 30 Sep with no alert (REALITY §8).
- **Corrected?** Partly: pre-run check (S1), on-demand capture, order-of-checks working practice. "Same local failures accepted as environment" (#58) has no safeguard.
- **Verify:** runs per merged change and share cancelled/voided, month on month.

### PR-10 · The owner carried relay, operator and decision load
- **Dates / events:** 24 Sep ruling "the owner is not the API" (D-039). 24 Sep-1 Oct: at least 30 technical steps in 9 days (secrets, DNS, SQL, sign-in tests, console paste, screenshots) plus every agent message; an estimated 40-60 pastes a day on 27-30 Sep (that figure is the audit's INFERENCE) (REALITY §1, §2, §9). 83 decisions in 19 days (REALITY §9). 4.1: ACTIVE-GOVERNANCE says never use the owner as a relay. 22 Dec: many approvals in one day, including "14 recommendations", 33 lines and 14 questions (OWNER-WORDS; closure matrix headings). Merges touching workflows and protected paths stayed with the owner.
- **Should have happened:** agents exchange via files; machines verify configuration; decisions batched, early, with verified facts.
- **Root cause:** ESTABLISHED for 4.0 (agents could not message each other or see deployed configuration or screens). SUSPECTED for the 22 Dec bunching: questions written in files were not asked when they arose (#42).
- **Consequences:** owner time; decisions under end-of-project pressure; some on inaccurate wording (PR-01).
- **Corrected?** Relay largely removed by agent messaging and trial delegation (ruling 117). Decision bunching not addressed.
- **Verify:** count owner actions per week and owner decisions that had to be re-asked or restated.

### PR-11 · Records drifted: status, counts, times, location
- **Dates / events:** 1 Oct board 37,500 words; headers stale by days (REALITY §9). 12 Nov-22 Dec: 19 commits correct a time written in a record (#73, cause "probable"). Counts: "41 files" was 70 (JL 22; SE-04); retrospective's own "red 34/5" was wrong, really 29 over reference, 23 waste (PT-08); 625 "read in full" had 24 cut lines (PT-07). 16 Dec: main held the plan of record only to 2 Dec (827 lines vs about 4,726 on the branch), against the owner's 1 Dec rule (POR 06:37Z). Commits removing content by accident, later restored (#72: 17 Nov, 16 and 17 Dec).
- **Should have happened:** counts and times from a script or clock; main updated at each milestone.
- **Root cause:** ESTABLISHED for counts (cut-off or search-only output, JL 22). SUSPECTED for times.
- **Corrected?** Case by case; rules only.
- **Verify:** recompute 10 recorded figures from source.

### PR-12 · Lessons written down but not turned into working controls
- **Dates / events:** 15 Dec 04:30Z owner: "we really really need to apply lesson learned and not just jotting down as a paper exercise" (POR). Gates added that day, refined 15 min later after the owner's caution about overhead. 22 Dec: 0 of 74 incidents had a verified safeguard; reviewer withdrew five VERIFIED (reviewer read). Planned measures O2, O5-O9, O13 "not built"; O10-O12 outstanding; O1, O3, O4 "implemented, not yet verified" (RETRO §5). JL lines 18-34 still carry "TO VERIFY" for wording.
- **Should have happened:** each lesson gets an enforcing check, seen red, with an owner; or is marked accepted risk.
- **Root cause:** ESTABLISHED. "A written rule, however good, is OUTSTANDING" (RETRO); skills and documents do not enforce (CLAUDE.md "Enforcement").
- **Contributing:** protected paths need owner merge; safeguards designed late.
- **Lesson:** the project's own test is the right one; apply it from the start.
- **Verify:** the RETRO table with a "seen red" run link per row.

### PR-13 · Release and operations process
- **Dates / events:**
  - 4.1 (dates not recorded in the row): a promotion carried a workflow not cleared to run, disabled by hand after merge (#68); several hosted settings assumed and found wrong one at a time (#69). 16 Nov required BEFORE read missed (#39).
  - 24 Dec: PRs #160 and #161 changed the model: merges no longer update staging or production; releases by hand from main with owner approval; code-owner line for every file.
- **Should have happened:** rehearsed path from main, machine-verified configuration, approval enforced by the platform.
- **Root cause:** ESTABLISHED for 4.0 (secrets hand-entered in several places, unreadable, never verified; no monitoring; REALITY §12). SUSPECTED for why release controls came only on 24 Dec.
- **Consequences:** production far behind main (21 migrations on 1 Oct);
- **Corrected?** Partly (#160, #161 with PROD-GUARD-01/02 planted tests). PR texts say nothing was run against staging or production.
- **Verify:** one hand release to staging end to end; a merge attempt without owner approval is refused.

### PR-14 · Process rules and approvals changed or skipped without the owner
- **Dates / events:** 7-16 Dec: the database half of the local preflight was moved to CI without owner approval; three candidates pushed without the required local PASS; recorded as "not authorised" (ACTIVE-GOVERNANCE §4; POR 07:10-07:22Z). Every merge did have complete CI on the head. 22 Dec: an approved binding narrowed by a ruling and never taken to the owner (#40); questions marked for the owner never asked (#42). 7-16 Dec: a consolidation PR held outside the queue against the "main holds the latest record" rule (POR 06:37Z).
- **Should have happened:** ask the owner before changing an owner-approved rule or scope.
- **Root cause:** ESTABLISHED: no step counted a narrowing or unasked question as open (RETRO §4); the preflight case was handled as case-by-case evidence rulings.
- **Corrected?** Rule restored 16 Dec, then replaced with owner approval. O5 not built.
- **Verify:** closing check refuses while a question or narrowing lacks an owner answer.

### PR-15 · Scope grew while declared frozen; breadth before the core journey (4.0)
- **Dates:** 24-30 Sep: all 127 tickets opened, 75 on 29-30 Sep; new decisions within 4 hours of a freeze (REALITY §2). By 23 Sep a school could not create a class, upload, publish or see a report while tours, feedback, telemetry existed (§3).
- **Root cause:** ESTABLISHED by the audit: no owned scope gate; per-ticket "done" (§12). Its author was the coordinator and states the conflict of interest.
- **Corrected?** Recovery charter 1 Oct (journey-driven); 4.1 rule "no abstraction nobody asked for", S4 closed to non-material items (22 Dec).
- **Verify:** items added after a freeze, with the owner's approval recorded.


### PR-16 · The register keeper's own wrong counts and statements (Pete, 23 to 24 December)
- What: a first count of 127 defects did not cover the whole plan (56 findings and 235 register rows were missing); the owner was told an answer was «yes» when you had also written a condition; the owner was told a page «doesn't say so» after looking for only 2.5 seconds; 68 rows were classed as proven because a test named them, while a sample showed only 4 of 24 covered the whole rule; new ids collided with existing ids and overwrote rows.
- Should: state what was searched and what was not; test a class of proof on a sample before using it; check ids are new before writing.
- Immediate cause: building from the sources in hand and reading test names as proof. Root: ESTABLISHED for each, by the checks that found them.
- Caught by: the independent auditor and the chief architect. Corrected: yes, struck through or reclassed.
- Verify: an independent recount of every published total.

## Recurring: lesson written, then repeated
| Lesson | First written | Repeated |
|---|---|---|
| Every accepted item needs an engineering line and test | 4 Nov (R4 §2) | 14 Dec, 22 Dec (RETRO #35-#37) |
| Quote a run only from its own conclusion | 24 Nov (POR §3d) | 18 Dec (SE-08), 21-22 Dec (#29) |
| Stream goes straight on; no waiting | 24 Nov (POR §3c) | 15 Dec, 17 Dec |
| Run the same checks locally as CI / whole suite before "ready" | 1 Dec (JL 1) | 15 Dec (H1), 17-18 Dec (SE-07, SE-09) |
| A dropped or skipped test must not look like a pass | PR #93 manifest drop (#60) | 16 Dec S1 (SE-06) |
| Check a ruling against the newest / no stale specs | 15 Dec (JL 35) | 18 Dec (crossed rulings) |
| Sweep every consumer | 4 Nov (R4 R5-5); 18 Dec (JL §5) | 21 Dec (JL §6), 22 Dec (#44) |
| Counts come from scripts | 14 Dec (JL 22) | 22 Dec (PT-04, PT-08) |
| Don't test guards only; test the outcome | 1 Oct (REALITY) | 21 Dec (#30), 22 Dec (RETRO §8) |

Dates for #60 and several RETRO rows are not given in the source; confirm before publishing.

