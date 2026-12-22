# Pre-run check, PR #155 · first read at af4178a3 · NOT FINAL

Reviewer: Sharon. Unit @ sha: **#155 @ af4178a3b8c4cc443224788faa0319e75a0da239**, base main 35fac7b1. Read 2026-12-22 from git and the API. Nothing run by me: the F1 to F8 outputs are the builder's, made on c332d8f8f. CI on the head was not concluded; five `red case · static-*` jobs had concluded **failure** when read.

## Read against the acceptance list
One check, one file, asked before the first row by the listed runners; exit 3 with no PASS or FAIL row; no skip switch on any runner; the F3 ruling for targeted runs is as agreed; F1 to F8 each shown refused and then green. The red-case steps that run the suite judge by a named FAIL row as well as the exit code, so a refusal is not counted as a caught plant.

## To fix before a FINAL
1. **The five static red cases are refused.** A database suite is picked by id prefix, so `--only=F01-S01,F01-S02` picks `fable01.sql`, the check is told «db», and a job with no database is VOID F5. Fix at the one authority (`pickedDbRunners`): pick suites only from asked ids whose manifest runner is `db`. A suite then runs exactly when a database test is selected, so the check cannot go silent where one is, and a local static red case that plants a migration is not turned VOID.
2. **A full preflight cannot reach its red cases** (code reading). `preflight.sh` forces a reset before `migrations`, `suite` and `plants`, not before `redcase`. `plants` leaves suite functions in the `selftest` schema and committed control rows, so `redcase-local`'s start check refuses F3 and the run is VOID. That is a false refusal. Fix: force the reset before `redcase` too. Show a preflight that runs `plants` then `redcase`.
3. **F3 «not detected» is incomplete** (the list in the PR and the file's header). Add: a dropped function, policy or trigger; a column grant or revoke; rows outside `public` and the three `auth` tables (for example `telemetry`); functions outside `public` and `selftest`. Words only, unless cheap to detect.

## Verdict
None yet. A FINAL is given on the next head, with CI concluded.
