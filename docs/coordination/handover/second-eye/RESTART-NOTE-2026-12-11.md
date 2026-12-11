# Second Eye restart note, close of 11 Dec 2026 (nothing running; stack down; worktrees e4d, e5, e6 clean)

## Done today (all merged by Bob)
E4b1+E4b4 (#73), E4d (#74, ece3bd9f), E5 (#75, 46fc86e2; migration 20270131170000), E6 (#76, 701b7b8d; test E6-C01, 3 selftest files). Main ci on E6: success 19/19, 1757/0.

## Tomorrow, in this order (Bob, plan of record db1a1b26)
1. **E7** (key reports). Words: lane-daisy 38c12ec6 (ARE7-KATA / are7-harapan, 22 keys). Inputs: my maps (docs/coordination/handover/second-eye/e5-e6-e7-map-notes.md), Sharon's E7 ruling, Addendum 1 (owner-count rules) and her E7 checklist (claude/gracious-lamport-0m1qjr, docs/coordination/reviews/sharon/). Head of department must get the empty answer. Build, targeted tests (red first), then the build-ready summary to Sharon AND Bob BEFORE the preflight. Cut from current main (701b7b8d or later), own worktree.
2. **E6b** (test-only): (a) F-2: the removal plant for `minta_akun`'s `kunci_admin_sekolah` call on two real connections, red first, planted-regression evidence; (b) F-1 in Sharon's realistic shape: two THIRD-PARTY actors end the two administrators at once (loser ends a person who is not the winner's actor), red first with both school locks out, for `akhiri_tugas_staf` and `ubah_peran` each. Test-only; any product/DB change needs its own owner disposition. Reuse the E6-C01 pattern (committed plant, restore in finally, definition compared at start and end, local stack only). Facts: `peran_terakhir_kode` (20270123170000) takes `kunci_admin_sekolah` (advisory) and the school row `for update`; each alone carries B0-C01; B0-C01's races 2/3 are held only by the FK key-share lock on persons(revoked_by) (E6-PATHS-RECORD.md section 5, commit 7c25407900b2).
3. Open for Sharon from E6 (no action by me unless asked): F-3 `tangguhkan_akun` mutual suspension (code reading only), F-4 expiry.

## Standing rules (unchanged)
Bob merges; no force-push or history rewrite; commits and PR bodies carry no trailers or model/session identifiers; never touch `.github/*-request.txt` or `supabase/config.toml`; no production/staging write; red first; never edit a worktree while its preflight runs; one preflight at a time; a run result is quoted from the script's last line with the time read; Sharon's session id is copied exactly (lowercase `y` in `jU1jy5bH7`), read back after creating a trigger, and never written in the repository. Journeys are Bob's (dispatched once on the new head). Main's ruleset is STRICT: a PR must be up to date; after a sibling merges, plain-merge origin/main, push only if HEAD^{tree} equals the preflighted tree.

## Practical
- Start the stack: `bash scripts/dev/siap.sh` (docker is down after a restart); after `db reset` retry once on LegacyDbSetupError; `selftest/db/fable01.sql` must be installed before the B0 tests (the B0 harness does it).
- node_modules in a new worktree: `cp -al /home/user/e4d/node_modules node_modules` (hard links); preflight needs a clean tree.
- Static gate: `env -u SUPABASE_DB_URL npx tsx selftest/run.ts` with only the 8 known env failures: F01-R01, F01-R07, F01-R08, F05-R01, F06-R01, DAISY-04-TIDAK-ADA-01, BOB06-A01, BOB26-K01.
- Scratch (may be gone): /tmp/claude-0/s/798789013534/scratchpad (walk scripts, e6-f1*.mts, PR bodies).
- Parked: ar79/preflight-resume 8a832e89 (Sharon: NOT YET MET; wait until AR-E is closed). Carry-forward list: A2B-SP2 membership filter, transfer_execute «not found» before authority, TRANSFER_PERIOD_MISSING to the sender, `distributed_releases()` exposing owner fields to teachers, koreksi-hasil.ts comment, silent blank rows if one asesmen_ringkas chunk errors, Daisy's request-form-notice question.
