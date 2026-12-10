# Second Eye · restart note, 10 Dec 2026 (saved before the 10:00Z pause)

## E4a (PR #69): MERGED
- Merged by Bob at 14:17Z: merge commit 808533efe0ec7867c0cef1f3c67fdebc074bc16e on main, sha-pinned on 90911d63. Main ci green 19/19, staging green, staging AFTER 331 / 20270131140000.
- Final head 90911d63: preflight PASS (suite 1733/0, plants, redcase 2607 s), evidence `/root/pintar-preflight/90911d63-20261210T100236Z`. It holds the one detail code `RELEASE_MOVE_TARGET_UNAVAILABLE`, the one rule `barisHasilTanpaFormulir` (src/lib/koreksi-hasil.ts) for a «Koreksi» outcome whose row has no form, and the OWN-2 fix (the list-level «Koreksi» line is gone on both pages).
- Carry forward, for the next change to src/lib/koreksi-hasil.ts (Bob 14:17Z): its comment says the listed rows are capability-gated. That is true on the owner page, not on Pustaka. Correct the comment there.

## E4b1 + E4b4 (branch ar79/e4b1, pushed WIP at f5915b9e, cut from main 4fc9c579): not preflighted
- Migration `20270131150000_a_class_is_told_why_a_release_cannot_be_made_available_before_it_is_pressed.sql`: `assign_line_held`, `assign_release_blockers` (the ONE rule), `assign_readiness` (the read), `assign_release` patched in place (asks the rule; `pg_advisory_xact_lock` on (class, line root), replacing the class-row lock), `assign_refuse` messages for ASSIGN_LINE_HELD and ASSIGN_EXPOSED_CONTENT. Pin 331 on main 4fc9c579.
- Tests: `selftest/e4b1-db.test.ts` (E4B1-D01..D03, E4B4-C01..C02: two real connections, the wait read in pg_locks, no sleeps, the lock plant, the committed world removed again), `selftest/e4b1-app.test.ts` (E4B1-A01). Red first seen on main for D01-D03 (the functions do not exist; the press accepted a second release of a line); C01 red on main for the class-row lock. Green with the migration.
- Page: Siapkan asks the database per candidate (no `garisSekolah`/`garisPunya`), draws the first code through AlasanNonaktif, disables «Sediakan» naming it; the package page's Koreksi row through AlasanNonaktif. Daisy's keys (are4b-harapan SAMA 2 of 2). Restated: BOB04-K01 (the new code read from the one rule's source), M10-K01 (no page copy of the line).
- Walk: `audit/e4b1-siapkan.mjs` 4 of 4 PASS in a real browser (not run red-first against main).
- NEXT (Bob 14:17Z): cut E4b1 + E4b4 FRESH from main 808533ef (E4b4 carries the two-concurrent-transaction lock test). Easiest: new branch from main, then bring over the files of ar79/e4b1 (the migration renumbered AFTER 20270131140000, i.e. 20270131150000 stays valid because E4a's is 20270131140000, but check the name sorts after the last migration on main; pins 331 -> 332 in selftest/experience.test.ts in two places plus the MOVED-TO comments; the c1w.test.ts exports `db`, `siapkan`, `skenario`; src/lib/pengajar.ts `kesiapanSedia`; Siapkan page; owner page Koreksi row via AlasanNonaktif; restated m10.test.ts and penugasan.test.ts). Expect conflicts on the owner page and Pustaka (E4a touched them: the list-level «Koreksi» line is gone).
- Then: the static gate (`env -u SUPABASE_DB_URL npx tsx selftest/run.ts`, only the 8 known env rows), the targeted tests (E4B1-*, E4B4-*, and the neighbours that call assign_release: M10, BOB04, DAISY-18, M6, plus E3A/F02/F05 move tests), ONE full preflight, push, PR. Run `audit/e4b1-siapkan.mjs` red first against main this time (it was not).
- No full preflight has run on this branch: its only preflight was stopped at its start.

## After that (Bob's queue): E4d sweep (Sharon's placement in E4D-PLACEMENT-AND-E4B4-RULING.md), E5, E6, E7 (E7: the head of department reaches /studio/tinjau, so the key_reports read must give the head the empty answer and the section must not be drawn for them; Daisy's 22 keys on lane-daisy 38c12ec6). Maps: e4d-impact-map.md and e5-e6-e7-map-notes.md in this folder.

## Environment notes
- The local stack: `bash scripts/dev/siap.sh`, then `supabase db reset --local` from the worktree being tested; one preflight at a time on the stack. After a container restart the docker daemon is down until siap.sh runs.
- A container restart kills a running preflight; resume work (ar79/preflight-resume, 8a832e89, full PASS, no PR yet) would have saved ~30 min on every restart.

## Saved 10 Dec 2026, 14:2xZ
- Pushed: ar79/e4b1 f5915b9e (WIP, «not preflighted», no PR). ar79/preflight-resume 8a832e89 (full PASS, no PR). ar79/maps-e4d-e5-e7 (this folder).
- Nothing running, no stack (docker is down until `bash scripts/dev/siap.sh`), no scheduled action of mine. The two pending scheduled tasks on this account are Sharon's and Bob's, left alone.
- Scratchpad (`/tmp/claude-0/s/798789013534/scratchpad/`) holds the walk scripts (walk-e4a.sh, walk-env*.sh), the PR bodies (e4a-pr*.md) and the preflight logs; it may be cleared on a restart, so the durable copies are the repository files above.
