# Sharon: restart note (saved 13:56Z, 17 Dec 2026)

Public file: no restricted content. Restricted matters (custody, backup, recovery terms, provider review) were message-only and are NOT recorded here; Bob and the owner hold them.

## Standing rules (unchanged)
Verdicts only from the API's conclusions and from git, naming «unit @ sha»; each verdict is recorded first in this directory (README row at the top of the table), pushed, then messaged. Commits here carry no AI trailers. Messages go as one-shot triggers to the recipient's session (needs `persistent_session_id`, `run_once_at`, `initiation: own_followup`). Never touch production, staging writes, workflows, `.github/*-request.txt`, `supabase/config.toml`. Nothing restricted in any repository or public PR text.

## Verdicts given this stretch (all recorded here)
- S2a (PR #105): FINAL @ 5e112351a; merged to main as 05773d262. Z-UX and Daisy passed the same sha.
- PR #103, #104, #108: confidentiality PASS (replaced earlier PRs); #103 merged.
- Settings inventory (PR #110) @ 7247220bf: confidentiality PASS.
- PR #111 (neutral wording, 8 docs) @ 061e038bb: confidentiality PASS.
- PR #112 (moves internal documents) @ 32b163fa4: confidentiality PASS; held until Bob's merge (owner confirmed the transfer).
- L2 (PR #107) earlier head 9f94b3cd4: findings L2-F2 and test plants accepted; NOT FINAL.

## Open reads, in order, when work resumes
1. L2 FINAL: Second Eye's final head d328ac2f508182482a53a7106f6f0a5cebc1c4f4 (plain merge of main 05773d262 over 9f94b3cd4; one manifest.json conflict kept both). Read: the merge diff, the CI conclusion on that exact sha (pull_request, 19 jobs), journeys dispatched by Bob with RELEASE_SHA = that sha, preflight:rpc as quoted, empty diffs on supabase, .github, src/lib/supabase, scripts. No migration, so no S8.
2. Guard unit (PR #109) FINAL: last read head 7a3a56816 (CI 50051479757 success, 13:01:58Z). Waits for L2 to merge, then Second Eye's merge of main, `npm run floor`, and my one nit (selftest-db failing-row count must use `ok is not true`, with a NULL-row control). Then CI conclusion, journeys, my six conditions. Accepted: G1 to G4, the shallow-checkout fetch, Part D constant (verbatim), Part E.
3. Pete's reword PR (C): the exact line list was sent; read the changed lines and neutral title and body when he sends the head. #110 and #111 are rebuilt once from the main at merge time; compare blobs and, for #111, the 12 lines.
4. Pete's batches 7 and 3 (my records to ship; roadmap files): still owed an answer; batch 7 source is this branch at a head I name; batch 3 I read first and trim.
5. Owed by me: the has_scope sweep spec; headers hardening spec (post-4.1); a static tripwire for the dormant flag tables; a DB test that start_learning_session refuses another learner's, another school's and a suspended learner's assignment (own unit after the guard unit).
6. D1 build review and D2; S2b step 0 (carry S2B-OWNER-REFINEMENT-V1-SPEC-TEXT.md: small groups private, one neutral block sentence, NilaiLaporan fixes, B03 by (file, form key), one response for other-school or nonexistent class ids).
7. Provider review (owner's decision on the shortlist is open; messages only).
8. Carried: CI-W54322; parked resumable preflight; A2A-L03; ratchet scanner extension; 57 APPROVED courses on staging with no check run; PR #57 (CLAUDE.md) the owner's merge; item 19; owner request for CI red-case count and journeys floor (workflow change); named residual: activation route `email_taken` vs `create_failed`; CI does not run selftest:db or the plants script (floor of those held by a local run only; a workflow step is the owner's).

## Scratch
Scratch worktrees under the session scratchpad (sharon, s2a); nothing else to clean. No scheduled self-reminders pending.
