# Pete: KB handover workstream: resume note (16 Dec, end of day)

Read with `docs/coordination/handover/pete.md` (the design-grammar pack). This note covers only the knowledge-base handover-readiness workstream, which is independent of F/G/H.

## Where I stopped
- Working branch `claude/kb-handover-16dec`, head **f350dd43** at the time of writing (confirm with `git ls-remote`). Created from the KB state-to-main branch; main `c09c6eb9` (KB PR #92) merged in plainly. Nothing from this workstream is on main yet. **No PR is open.**
- S1 closed 16 Dec (PR #93, main `1dbd4144`). The next step is Bob's «#56 refresh» (live records to main), then his go.

## The PR plan (agreed with Bob and Sharon, 16 Dec)
1. Bob gives the go, after the #56 refresh merges.
2. Create a NEW branch from the then-current main. **One commit** holding only the final tree of my `docs/knowledge-base/` pages. No force-push; no rewrite of the working branch, which stays as my record.
3. Before that commit: remove the «live copy on `claude/bob-41-master-plan`» clauses (README, HANDOVER, B-governance §1a table, CLOSURE-RECORD, OPERATIONS pointers, GAPS item 1 and 3, F/B push-rule pointer) now that main holds the records; re-read GAPS for items that have closed; add «the rehearsal measures total elapsed time» to policy 8's public row; re-run `node scripts/guard/sensitive-scan.mjs`.
4. The commit message, PR text and README lines must not describe the contents of any earlier draft of the restricted recovery authorisation; the branch is not advertised. The public page for it carries the principle only.
5. The head commit must **not** carry `[skip ci]` (CI's verdict is produced only by a pull_request-event run). Plain merge of main if main moves; no rebase. No model or session identifiers in the commit or PR. Sharon's confidentiality review and the PR's own ci are required before Bob merges. Open it only at a natural break in F/G/H, and only on Bob's go.

## Restricted material
- The full recovery authorisation draft (r4, with Sharon's six points) exists **only** in my session scratch and in messages to Bob. It is in no repository. The owner holds r4 unsigned pending three clarifications Bob will bring by restricted message. Do not write any of it, or the owner's provisional preferences, into a repository. The owner's decision and Sharon's review keep it in KB-A once that exists.

## Still waiting on
- Bob: the #56 refresh and the go; the three owner clarifications on the recovery authorisation; his TO VERIFY batch (closure record §2 production baseline by authorised read-only verification at closure; README claim about the live copy; B §1a verified status).
- The fresh reader (setup from zero) starts from main after the corrected documentation merges, created by Bob; brief is `docs/knowledge-base/FRESH-READER-BRIEF.md`; three outcomes kept apart. I do not run it.
- Sharon: KB-A is hers to take forward; the owner's hand is needed on the account.

## Standing rules to keep
- Report to Bob by message; do not contact Sharon, Second Eye, Daisy or Z-UX directly for KB checks (Bob batches TO VERIFY items). Any later operating or security page goes to Sharon before it reaches any branch.
- Do not edit governance files (ACTIVE-GOVERNANCE, plan of record, register, CLAUDE.md, `.claude`, workflows, `*-request.txt`). Point to them; one home per fact.
- Re-read rulings made since this note before continuing; read run results from the API, never carry «green» across a pause.
