# Acceptance: the automatic pre-run check for the test suite

22 Dec 2026 · asked by the Chief Architect · before S4's full suite · builder: Second Eye, after «Mulai» · **Final** (the Chief Architect agreed; F7 and F8 added)
The owner: it «must demonstrate that it detects actual infrastructure failures, not merely report success».

## What it is
One check, in one file under `selftest/` or `scripts/dev/`, run **before the first row**. Read only. No new dependency. Local databases only (`basis-lokal.ts`'s rule). If it needs `.github/`, that part is the owner's.

## Which runners it must stop
Every entry point that reads the database, calling **the same check**:
1. `selftest/run.ts`: `selftest`, `selftest:local`, `selftest:only`; its db, **static** and app parts.
2. `selftest:db` (`selftest-db.mjs`).
3. `plants` (`plants.mjs`).
4. `redcase-local.mjs`.
5. The database steps of `preflight.sh` (it keeps its VOID report).
A selection that reads no database may start, and says it checked none.

## The faults it must be shown red on (each from a real loss)
| # | Fault, made for real | Why |
|---|---|---|
| F1 | The database container stopped | 414 rows skipped, the run void |
| F2 | The database not at the repository's migrations (one missing, or one extra) | a run over another head's world |
| F3 | A database not as reset: rows left by a walk or an earlier run; a function left replaced by a planted test | 20 static failures that were not the code |
| F4 | A process left from an aborted run: a server on the app port; a database session holding locks or an open transaction | a hung run; a stale build would answer the app tests |
| F5 | A facility the selected tests need is down: Auth/REST, the mail sink; **a facility whose variable is not set counts as down and is refused by name** (added 22 Dec at the Chief Architect's request) | rows fail or skip for the machine, not the code |
| F6 | The stack's database port held by another process before start | the CI runner fault of 22 Dec |
| F7 | The check cannot run or cannot read an answer: a query errors or times out, or a tool it calls is absent | it refuses: **an unknown is never a pass** («not merely report success») |
| F8 | A second run started on the same database while one runs (a split the runner does not support) | parts run at once on one database |

F8 is not covered by F4: two runs started together both find no session yet. So the check holds a lock on that database for the length of the run (it writes nothing), and the refusal names the supported ways: one after the other, or each on its own clone (`npm run db:clone`). A preflight that calls a runner must not refuse itself.

**Made for real** means the container is stopped, the listener is started, the row is left. Feeding the check a false input does not count. For each: the check's own output red, the fault removed, the same command green. Quoted with the head in the pull request. F3 names what it compares and against what; if some state cannot be detected, the pull request says which.

## How it must answer
- Refuses with **exit 3 (VOID)**, the preflight's convention: one line per fault and its remedy, **no PASS or FAIL row**. A refused start is never green, never red, and **never a caught plant or red case**.
- It does **not** refuse what the red cases plant themselves (files under `src/`, an edited manifest). All red-case jobs stay as they are and pass.
- ~~**Added 22 Dec (Second Eye: two CI steps replace a public function, then run `--only`):** a narrowed run (`--only` or a pattern) runs the whole check, and for a function that differs from the migrations it prints the function's name in a warning instead of refusing. Full runs, `selftest:db`, plants and redcase refuse. Every other fault refuses in every run. A narrowed run is never quoted as the suite.~~
- **F3 in a targeted run, 22 Dec (the Chief Architect's ruling; agreed):** a run with `--only` or a pattern still looks at F3, both halves (rows left, functions replaced), prints by name what differs and goes on. Its output says it is not acceptance evidence for a head. Full runs, `selftest:db`, plants and redcase refuse. Every other fault refuses in every run. To show: both halves red on a full run, and a targeted run on the same database printing them and going on. No `.github` change.
- No silent bypass. If a skip switch exists at all, it prints a line and the run is VOID. CI uses none.
- **No false refusal:** a clean reset world on a developer machine and every CI job start. Shown by one complete CI run.

## Not asked
No repair, no reset, no retry: it reports. No time budget for a run (a separate matter). It cannot see one test dirtying the next inside a run (A2B-SP2's kind).

## My review
The diff and the red and green outputs for F1 to ~~F6~~ F8. I also try two of them myself if my environment can run the local stack; if it cannot, my verdict says the outputs are the builder's.
