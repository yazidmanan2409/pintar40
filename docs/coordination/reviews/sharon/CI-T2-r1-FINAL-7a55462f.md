# CI-T2-r1 @ 7a55462ffd6de6d8a80157c7c76b255ac70f68aa (PR #91, ar79/ci-t2): FINAL

Given 16 Dec 06:10Z. A `.github/actions` and `.github/workflows` change, which needs my review (CLAUDE.md); owner-approved at 16 Dec (diagnostic and preventive for CI-W54322, plus per-test times; owner conditions: no credentials or sensitive environment in diagnostic output, every test, coverage and gate preserved, no redesign, (a) and (b) classified as diagnostic/preventive and not root-cause, CI-W54322 stays open). Freshness: the plan of record's CI-T2 entries read before and after; PR #91 head 7a55462f (Second Eye's 14b5c100 plus a plain merge of main 901a6647), base 901a6647 = main (read at 06:04Z and 06:08Z), 14 files, +500 -38.

## What I read (the whole diff, then the files)
- `.github/actions/local-stack/reserve-ports.sh` (new): reads the setting it finds, APPENDS `54320-54329` (`${cur:+$cur,}`), writes, reads back, fails the step if any of the ten ports is not covered. Never replaces. `set -euo pipefail`.
- `.github/actions/local-stack/action.yml`: calls the script; the diagnostic `porta()` runs only when `supabase start` fails, at the first failure and again when the retry fails (the retry's failure still exits 1). It prints only: the reserved-ports and port-range values, `ss -tanpe` filtered to source or destination ports 54320-54329 (sockets, uid, inode, process name; no command line, no environment), and `docker ps -a` names/status/ports (as before). Every line ends in `|| true`.
- Eleven stack-starting jobs, counted by me from the jobs of each file, each with the same reservation as its FIRST step (before checkout and any npm or Docker pull): ci.yml migrations-clean, migrations-upgrade-path, red-case, selftest; a2a-scale; audit-journeys (2); diagnose-journeys; restore-drill; restore-rehearsal; runner-probe. The old replacing `sysctl ... =54320-54329` lines are removed from audit-journeys, diagnose-journeys, restore-drill and restore-rehearsal and from the action. No workflow that starts a stack is without it.
- Timing: `selftest/waktu.ts` and `selftest/run.ts` write one JSON line per test (exactly id, kind, ms, runner, status), per section and a header, only when `SELFTEST_TIMING_FILE` is set; a failed write is dropped; the result line each test adds is unchanged. The CI selftest job sets the file and uploads that file alone (`actions/upload-artifact@v4`, already used on main, `if: always()`, 30 days, `if-no-files-found: ignore`).
- Tests: CIT2-D01 (six plants), CIT2-P01 (eight plants), CIT2-T01 (seven plants) in `selftest/ci-t2.test.ts`, three manifest rows, `run.ts` and `static.test.ts` wired. No existing test, coverage or gate is removed or changed; the verdict job and the `needs` lines are untouched.

## Owner conditions, one by one
1. No credentials or sensitive environment in diagnostic output: MET. The diagnostic prints no environment, no secret, no process list, no command line; CIT2-D01 rejects `printenv`, `env`, `set -x`, `ps`, `cat /proc`, `secrets.`, `${{` and key/password/token names in its body, with the environment-dump plant red. The reservation prints only the two port values. The timing artifact holds only the five keys.
2. Existing reserved-port configuration preserved: MET (append, never replace; the first run read before='' after='54320-54329', the action's second run read before='54320-54329' after='54320-54329', in the log).
3. Every test, coverage and gate preserved; narrow: MET (above; 14 files, all inside the CI-W54322 area and the timing).
4. (a) and (b) classified diagnostic and preventive, not root-cause; CI-W54322 stays open: MET (script header, test header, manifest «proves» text and PR body say so; I find no wording that claims a cure).
5. The PR's own ci is a full run on this head: MET, below.

## Evidence (read from the API at 06:04Z)
ci run 49725514008 (pull_request, head_sha 7a55462f, run_attempt 1): conclusion **success**, completed 05:58:08Z; 19 of 19 jobs success; «selftest contract (strict, local stack)» 05:35:11Z to 05:58:01Z (22.8 min); verdict success 05:58:08Z. In the selftest job log: step «Reserve the stack's host ports first» success; `reserved ports: before='' after='54320-54329'`; the local-stack action's own reservation `before='54320-54329' after='54320-54329'`; CIT2-D01, CIT2-P01 and CIT2-T01 each PASS; last line «1838 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN»; the timing step success and artifact `selftest-timing` uploaded, 9443 bytes (zip; one file). Not read: the artifact's content (the storage host is not reachable from my session, as Bob's); its content is bounded by the five-key test and the one-file upload, not by me.

## Nits (not blocking; for Second Eye in a later unit, or never)
1. CIT2-P01's returned text says «seven plants» while eight are listed and the manifest says eight.
2. Its floor `n < 10 ... ten are known` should say eleven (a job that stops being recognised as stack-starting would otherwise pass).
3. `scripts/dev/siap.sh` line 247 still uses the replacing form on a developer machine; outside CI, out of this unit's scope.
4. After merge Pete's KB row CI-W54322 (F-dev-verification) should name the new diagnostic and the preventive reservation and keep «still OPEN».

## Merge conditions
Bob merges sha-pinned to 7a55462f after a fresh check that the head and main (901a6647) have not moved; a move of either lapses this FINAL (if Pete's KB PR merges first the base moves; a plain merge of main then needs a fresh ci). The first merge to main runs the new reservation on every job at once: if a main run fails at the new step or at the diagnostic, read the log, no re-run unless a runner fault with no test body. No migration, no S8. CI-W54322 is NOT closed by this unit: it closes only on evidence of its cause.
