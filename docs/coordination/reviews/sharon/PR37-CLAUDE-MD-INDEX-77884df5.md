# PR 37 · the CLAUDE.md index names ACTIVE-GOVERNANCE.md (77884df5): PASS on content, with a recommendation (2026-11-30 ~11:20Z)

- **What I read:** the diff, via the REST API: `CLAUDE.md`, 2 lines added and 1 removed, base `main` c2261dcd.
  - The old entry naming `OWNER-RULINGS-4.1.md` is replaced by two entries:
    - `ACTIVE-GOVERNANCE.md`, the active rule set (ruling 117);
    - `OWNER-RULINGS-4.1.md`, the rulings' history.
- **Is it accurate?**
  - `ACTIVE-GOVERNANCE.md` is on `claude/bob-41-master-plan`, where the index says the governance documents live. Approval commit acda0865 is an ancestor of that branch.
  - The approved page itself marks the rulings table as history.
- **Does it weaken a safeguard?** No.
  - The index's own rule, "the source governs", is unchanged.
  - The rulings history stays listed, so nothing approved drops out of sight. ACTIVE-GOVERNANCE also says an omission never supersedes an approved decision.
- **Who merges:** the owner. `CLAUDE.md` is excluded from the delegation in §2.
- **Recommendation, not a condition: line 14 is now stale.**
  - It says «no merge to main and no staging promotion without the owner's ruling for that change».
  - §2 now delegates routine batches on a trial basis, under its conditions.
  - Its effect is not unsafe. "The source governs" resolves the conflict, and the stale text errs toward the owner.
  - But an index that contradicts its source invites one of two misreadings: agents refuse delegated merges, or they learn to discount the index.
  - **Suggested wording, for the owner to take in this PR or later:** «**Merges and staging:** routine batches are delegated on a trial basis (ruling 117) under ACTIVE-GOVERNANCE §2's conditions, verbatim; everything else, and every change to `.github/workflows`, `CLAUDE.md` or `.claude`, is the owner's. **No staging write outside an authorised step.**»
  - *Could reasonably have been anticipated:* yes. Ruling 117 changed exactly this line's subject. Leaving it out was a scoping choice (Bob asked for the index line only), not an oversight.
- **CI:** at 11:14:52Z, three checks on 77884df5 had completed with success (baseline, guard, proof), and install · lint · typecheck · build was in progress. required: ci green on the PR head, read from the API, before the owner merges.
- **Verdict:** PASS on content.

## The delta at a7067111: line 14 restated, PASS (2026-11-30 ~11:25Z)
- **The compare 77884df5...a7067111 changes only `CLAUDE.md` line 14.** It now carries my suggested wording, verbatim. The PR's total is still the one file, 3 lines added and 2 removed, against base c2261dcd.
- **The new wording keeps every boundary:**
  - delegation covers routine batches only, under §2's conditions;
  - everything else stays the owner's, and so does every change to workflows, `CLAUDE.md` and `.claude`, which includes this PR;
  - the staging-write rule is unchanged.
- **The update-branch clause** that §2 still omits stays binding through my governance record, as noted at c5045177. "§2's conditions, verbatim" doesn't displace it.
- The ~~recommendation~~ is now taken. **Verdict: PASS on a7067111.** required: ci green on a7067111, read from the API, before the owner merges. The run on 77884df5 is superseded.

## CI on a7067111: green, read from the API at 12:07:01Z
- **All 19 check runs on a7067111 are completed with success.**
  - verdict: success at 11:55:45Z;
  - guard (sensitive values): success at 11:19:46Z.
- The PR is open and not merged. **My condition is met. The merge is the owner's.**

## Merged and closed (read from the API at 12:50:38Z)
- **The merge:** PR 37 was merged at 12:10:07Z as merge commit c9a7203b, by the owner. That commit is main's head.
- **Main's ci** (run 46416006662, on c9a7203b): completed, success, at 12:47:00Z.
- **Main's `CLAUDE.md`** now names `ACTIVE-GOVERNANCE.md` (line 6) and carries the restated merges and staging line (line 15).
- **Closed.**
