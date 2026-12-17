# S2a freeze read, round 1: PR #105 @ f34ade215fccb5112187008d9df7e14e65a7a34b

Written 10:18Z, 17 Dec 2026. Reviewer: Sharon. Product repository untouched.

**Verdict: NOT FINAL. Three required-check failures on the exact frozen head (blocking).** Not a content finding; the content reads below are clean so far.

## The run (API, read 10:16Z)

- CI run 50019969757, event `pull_request`, head f34ade215fccb5112187008d9df7e14e65a7a34b, attempt 1: **conclusion `failure`**, completed 10:15:58Z.
- 17 of 19 jobs `success`. Failed: «selftest contract (strict, local stack)» (10:15:51Z) and, as a consequence, «verdict · green only when every job ran and succeeded» (10:15:57Z).
- The selftest line: `1865 passed, 3 failed, 0 skipped, 0 contract problem(s) → RED`. The three failures: **D168-B1-6**, **W217-SKALA-01**, **A2B-B2K** (messages in the job log, step 8).
- Not a runner fault: the three are test bodies that ran and failed. No re-run is asked for; a fix is a new head.
- Main at a177bcb10: CI run 50017206532 (push), conclusion `success`. So the three are not on main; they come with this branch.
- Journeys run 50021082090 (dispatched from the branch, head f34ade215): conclusion `success`, completed 10:07:25Z.

## The three failures (what the log says; the cause is the builder's to find)

1. **D168-B1-6**: «ubahPemeliharaanAction: the opened form is not named like its action, or is drawn more than once; tarikPengumumanAction: the same». The test body was changed by e8f3b8fd6 (RV-2 narrowing to FormAksi only); the two forms named are the ones whose FormAksi tag carries a `hasil=` prop on a following line. Hypothesis only until walked.
2. **W217-SKALA-01**: «/konfigurasi/roles without a search lists 68 people; at most a page of 50». The log line: «19 offered for the name, 68 unsearched». The page in this branch lists more than a page without a search.
3. **A2B-B2K**: «BL-1: step two is redrawn with its announcement box as chosen and no typed message».

## What I read and found clean (no finding)

- Condition 4 (git): no file under supabase, .github, src/lib/supabase, scripts/dev/preflight.sh, CLAUDE.md, .claude, .githooks, scripts/guard. Base is current main a177bcb10, merge-base the same; ahead 37, behind 0.
- My three conditions on 4cecf5cb: the restored select must be a rendered option (executed, plant); a typed input, TeksAksi or textarea named person, scope or status turns S2A-B03 red (plant); the eligible set otherwise unchanged. Met in 99586c13.
- W1-G01 golden: one line changed (MAINTENANCE_CONFIRMATION), for the one English sentence Daisy ruled; the Indonesian sentence is byte-identical.
- «konfirmasi» is on the do-not-restore list, so the emergency-stop phrase is never kept.
- s2a-aksi (S2A-A01) read in full: executes the real actions, plants, no typed value in any address.

## Still open for FINAL

The three failures fixed in a NEW head; then a complete `pull_request` CI run on that head (19 jobs), journeys from the branch on that head, my conditions 4 and 5 re-read on the diff since f34ade215, Daisy's and Z-UX's results on the final sha.
