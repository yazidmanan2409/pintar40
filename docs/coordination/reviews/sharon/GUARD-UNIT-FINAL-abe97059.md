# Guard unit FINAL: PR #109 @ abe97059f4badffa6c7dd503e1ac3a080658df25

Written from the API and git, 18:25Z, 17 Dec 2026. Reviewer: Sharon. Product repository untouched.

**Verdict: the guard unit @ abe97059f4badffa6c7dd503e1ac3a080658df25 is FINAL for security, privacy and correctness**, including the guidance paths it touches (scripts/guard/rules.mjs). No migration, so no S8; no words, no screens. Merge is Bob's, pinned to this sha after a fresh check; a head or base move lapses it.

## The runs (API, read 18:20Z)
- CI run 50114831337, `pull_request`, head abe97059f4badffa6c7dd503e1ac3a080658df25, attempt 1: **conclusion `success`**, 18:15:38Z; 19 of 19 jobs success; selftest line `1880 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN`; GU-I01, GU-S01, GU-P01, GU-T01, GU-L01, GU-T02, GU-T03 PASS.
- Journeys run 50116217730 (`workflow_dispatch`, head abe97059f), attempt 1: **conclusion `success`**, 18:14:21Z.
- PR open, head abe97059f, base d73f7fc76 (current main, L2 and S2a merged), mergeable state clean.
- In the CI log the strict path worked as designed: the checkout is shallow, the runner fetched main's tip, found no floor file there (this change introduces it) and printed that as the one non-problem.

## My conditions
1. Static steps by name: install, lint, typecheck, build; baseline; guard · no sensitive values; the migrations jobs: success on this head. The builder's `--statik` run (all steps PASS, STATIC PASS, 17:24Z) and static gate (782 passed, 0 failed, 414 skipped, 17:31Z) are quoted by him; the CI selftest line is the full-suite evidence (ACTIVE-GOVERNANCE §4).
2/3. `npm run preflight:rpc`: exit 0, last line «330 identity-bearing argument(s); 18 declared, 312 undeclared», quoted by the builder.
4. Diffs (git, `origin/main...head`): nothing under supabase, .github, src, CLAUDE.md, .claude, .githooks. Changed: package.json (the floor script and the selftest:db entry), scripts/dev (floor, parity, plants, red-case, selftest-db, preflight), scripts/guard/rules.mjs, selftest files. The preflight and guard changes I read in full.
5. Executed tests: the seven guard tests above, with plants (the red-first evidence is in the PR text and my earlier read).
6. Complete `pull_request` run on the exact sha, one attempt: above; journeys from the branch on the exact sha: above.

## What I accepted (earlier rounds)
- Part D: the platform-identifier rule is my constant, matching the same text; class kredensial; tree-scan only.
- Part C, ruled by Bob to cover ALL runners: the floors of db, static and app by the manifest, plants (195), red-case (36) and the SQL suites (187); strict mode treats any skip as a problem; main's floor is required in CI (fetched by the strict run), a fall needs one reasoned removal per lost test; `selftest:db` fails on a row whose ok is not true (NULL included).
- Part E: the bare-object log rule by binding; the red-first honesty (the gap shown) accepted.
- Part A and B: the parity table and the static mode with its exit code 10.

## Named residual (for the owner, not a blocker)
CI does not run `selftest:db` or the plants script, so the row count of the SQL suites and the plants harness's own run are held by a local run only (the plants and red-case counts are held in CI by GU-T02). Closing this is a workflow step: the owner's change.
