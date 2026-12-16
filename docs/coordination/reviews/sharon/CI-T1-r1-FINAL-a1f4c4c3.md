# CI-T1-r1 @ a1f4c4c3 (PR #90, claude/ci-t1-selftest-timeout): FINAL

Given 16 Dec 05:10Z. A `.github/workflows` change, which needs my review (CLAUDE.md); the owner decided it at 04:04Z (the selftest limit from 30 to 45 minutes, a dedicated minimal PR). Freshness: the plan of record's CI-T1 entries (16 Dec 04:05Z and after) read before and after; PR #90 head a1f4c4c30878797a717d723a8615f61254b8477f (a merge of main e9df266c into 759d6cf3), base e9df266c = main, mergeable_state clean; read from the API at 05:05Z.

## The diff, read by me
`git diff --stat` and the PR's file list: one file, `.github/workflows/ci.yml`, 1 insertion and 1 deletion: in the job named «selftest contract (strict, local stack)» (needs check, migrations-clean, migrations-upgrade-path, red-case), `timeout-minutes: 30` becomes `timeout-minutes: 45`. Nothing else.

## My five checks (sent 16 Dec 03:58Z)
1. Only the selftest timeout value changes: MET (the patch above; no step, trigger, permission, concurrency, required-check or job `needs` line).
2. The verdict job still fails on any job that did not run or succeed: MET (unchanged: `needs` includes selftest, `if: !cancelled()`, it fails on any result other than success; read in the file).
3. The same manifest, nothing skipped, quarantined or filtered: MET (the diff is one number; no test or script reads `timeout-minutes`, my grep of selftest/, audit/, scripts/ and docs/post-4.1 found none).
4. No `[skip ci]`; no other protected path: MET (one commit «ci: give the selftest contract job 45 minutes instead of 30», plus the merge commit of main; the file list holds only ci.yml).
5. The PR's own ci is a full run on its head: MET. ci run 49717515357 (pull_request, head_sha a1f4c4c3, run_attempt 1): conclusion **success**, completed 05:01:57Z, 19 of 19 jobs success; «selftest contract (strict, local stack)» 04:39:01Z to 05:01:45Z (22.7 min, no annotation of an exceeded limit); verdict job success 05:01:56Z.

## What this change is and is not
It gives the selftest job headroom; it removes no test, coverage or gate. The durations I read earlier (22.9, 29.9 and 30.2 minutes on main, 26.5 on the K1 PR, 25.7 on M1's) show why the 30-minute wall was thin; it does not explain the variation. The cause of the variability (and CI-W54322, the port-bind runner fault) stays open and is CI-T2's, as the owner decided.

## Merge conditions
Bob merges sha-pinned to a1f4c4c3 after a fresh check that the head and main (e9df266c) have not moved; a move lapses this FINAL (main's own ci on e9df266c, run 49717493288, was still running at 05:05Z and may be cut at 30 minutes: no re-run). No migration, no S8. K1 and M1 close on the first main ci run that concludes success on a main commit holding both, which by the plan is the CI-T1 merge commit; I read it from the API and record the commits.
