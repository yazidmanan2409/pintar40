# L2 FINAL: PR #107 @ d328ac2f508182482a53a7106f6f0a5cebc1c4f4

Written from the API and git, 17 Dec 2026. Reviewer: Sharon. Product repository untouched.

**Verdict: L2 @ d328ac2f508182482a53a7106f6f0a5cebc1c4f4 is FINAL for security, privacy and correctness.** No migration, so no S8; no words and no screens, so no words or walk gate. Merge is Bob's, pinned to this sha after a fresh check; a head or base move lapses it.

## The runs (API)
- CI run 50068379773, `pull_request`, head d328ac2f508182482a53a7106f6f0a5cebc1c4f4, attempt 1: **conclusion `success`**, 14:40:19Z; every job success (19 of 19 in the run's job list); the selftest line reads `1873 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN`; L2-M01 to L2-M04 PASS.
- Journeys run 50069320431 (`workflow_dispatch` on the branch), head d328ac2f508182482a53a7106f6f0a5cebc1c4f4, attempt 1: **conclusion `success`**, 14:33:17Z; both jobs (A and B) success.
- PR: open, head d328ac2f, base 05773d262 (current main, S2a merged), mergeable state clean, 9 files.

## What I read
- The head is a plain merge of main (S2a, 05773d262) over my accepted head 9f94b3cd4. The four L2 source and test files (the engine, the maintenance contract file, the learner actions, the L2 test file) are byte-identical to the accepted head; the merge changed nothing of L2.
- The one conflict, selftest/manifest.json (both sides append at the end): 1873 ids, all unique; every id of main and every id of the accepted head is present; the only ids new against main are L2-M01 to L2-M04.
- Diff against main: 9 files, all L2's (the engine, the contract file, the learner actions, five selftest files); no file under supabase, .github, src/lib/supabase, scripts, CLAUDE.md, .claude, .githooks or the package files.
- L2 content (accepted earlier): a database error's message is closed to the function name except the contract tokens (one list, in the contract file); the detail that crosses to the browser is a closed token or a number; `mulaiAsesmen` checks the shape of the id before any call; the allow-list of L1-N01 is empty; executed tests with plants.
- Named residual (already ruled): no executed test shows the database refusing another learner's or another school's assignment id or a suspended learner; carried as its own unit after the guard unit.
