# PR 52: audit-79-dunia runs on demand only

Sharon, 2026-12-07. Read-only. PR: base claude/audit-79-world, head claude/audit-79-dunia-on-demand 39f55912f39777abe597e707a20c01db2ac5386a. The owner's conditions (via Bob, 02:36Z): only that workflow; every required acceptance check preserved; no route for unverified changes to merge.

## Verdict: MET (all three conditions), from the diff and the API

- **Only that workflow.** The PR changes one file, `.github/workflows/audit-79-dunia.yml` (+2 −7); the diff of the two branches is that file alone (checked against the base, not just the PR's file list).
- **The change.** The `push:` trigger (branch claude/audit-79-world, three path filters) is removed and the header comment says so. `workflow_dispatch` with its `sasaran` input, `permissions: contents: read`, the concurrency group, the env and every job are unchanged. The input still reaches the shell only through `env:` (my five checks of 22:16Z are not touched). The only trigger left is `workflow_dispatch`.
- **Required checks preserved.** The only required status check on the default branch is the ruling «PINTAR — Protect Main» (26345615): `verdict · green only when every job ran and succeeded`, from the `ci` workflow, plus the pull-request rule. That workflow is not this one. The file does not exist on main at all, so nothing here can affect main's gate, and no other workflow, script or document in the head tree refers to it. Its own header says «not a gate and not a required check», and the diff leaves ci.yml untouched.
- **No route for unverified changes to merge.** The change removes an automatic evidence run on pushes to the audit branch; it adds no write permission, no trigger on a pull request, no auto-merge and no path to main. Walks are now started by a person, deliberately. The cost is the owner's to weigh and is what they asked for: an evidence push no longer carries an automatic run, so a capture is only as fresh as the last dispatch. A reader of an artifact should read the dispatch's sha, not assume it follows the branch.
- **Run state (API, conclusions only).** On the head the checks `proof`, `guard` and `baseline` are success; `install · lint · typecheck · build` was in progress when I read. None of them can be changed by a trigger edit. Required: that job green before the owner merges.

Merging a pull request that touches `.github/workflows` is the owner's, so the merge word is theirs. The branch is the audit branch, not main; when claude/audit-79-world later goes to main the workflow goes with it, and it then reads on-demand only.
Could reasonably have been anticipated: yes. A push trigger on a branch that receives evidence commits runs the harness on every evidence commit.
