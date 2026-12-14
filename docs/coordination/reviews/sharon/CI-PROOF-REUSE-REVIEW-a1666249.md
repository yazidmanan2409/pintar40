# CI proof-reuse repair · PR #80 · head a1666249fb3d55e0f44ace121427dcf88deb149e (base main e16a29c8)

Read-only, from the PR's four files (proof-reuse.mjs, ciproof.test.ts, manifest.json, static.test.ts). No workflow, CLAUDE.md or .claude change.

## Content verdict: MET, conditional on the CI conclusion on this exact sha

(a) Does «an unreadable history is never proof» weaken a gate? No. Reuse can only CANCEL a run; it never makes one green, and `verdict` still needs every job to succeed. Not reading evidence can only make CI test more. A skipped candidate must still pass `reusable()` unchanged (success, own-head event, strict selftest success, age, unread-only paths).
(b) PR into main: `reusable()` already returned «not ok» for the merge gate on main's script, so skipping the lookup removes requests, not a decision. Same outcome, fewer failure points. The merge gate is still read from GITHUB_EVENT_NAME and GITHUB_BASE_REF.
(c) Fail direction: every new catch ends in «CI runs in full». cancelSelf and its exit(1) are untouched, as is the starvation step.
(d) The reuse job's checkout has no `ref:`, so a pull request runs its own merge-ref copy of the script. Seen in ci.yml; the proof job's conclusion on #80 will show it in situ.

## Not blocking, recorded
Step 1 (starvation) still lists live runs and their jobs and throws on a persistent 5xx. It fails closed (blocks, never passes), the owner scoped this fix narrow, and it is a different lookup. Named resolution point: the next change to this file.

## FINAL conditions (exact sha, from the API)
1. ci conclusion success on a1666249, read with its time; head and base unmoved; the proof job success on this PR (that is the 502 case in situ).
2. CI-W04 PASS in the selftest log, and the selftest total moved by exactly the one new test.
3. Four files only at merge.

## FINAL on a1666249fb3d55e0f44ace121427dcf88deb149e (read from the API 14 Dec 02:28Z)
ci run 49193144969 (pull_request, attempt 1): conclusion success, updated 02:23:44Z; 19 of 19 jobs success (proof job included). Selftest log: CI-W01..W04 PASS; 1769 passed, 0 failed, 0 skipped (main's last: 1768, up by exactly one). PR head a1666249 and base e16a29c8 unmoved; main e16a29c8; four files. Content MET stands. FINAL. Merge sha-pinned to a1666249 is Bob's. After the merge: main's ci conclusion on the merge commit, then #79 updated onto main (new head, fresh pass).
