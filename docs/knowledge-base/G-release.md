# G · Release and deployment runbook

**Owners: Bob and Sharon.** This page is an index. The records it names govern. **Nothing here authorises a merge, a staging promotion or any production change.**

## 1 · The three environments

| | What moves it | Authority |
|---|---|---|
| **main** | A merged pull request with green checks **and the owner's own approval on GitHub**, for every file (`.github/CODEOWNERS`; 4.1, stage 0). Beyond that, routine batch merges are delegated only under every condition in ACTIVE-GOVERNANCE §2; everything else is the owner's | ACTIVE-GOVERNANCE §2; CLAUDE.md «Never» |
| **staging** | `.github/workflows/staging.yml`, by hand only and only after the owner's yes, with an exact commit that is on main: first the database and the sign-in settings, then the website. A merge no longer changes staging (4.1, stage 0); for the website since 24 Dec 2026, when the owner removed Vercel's Git connection. Staging holds synthetic data only | ACTIVE-GOVERNANCE §2 and §3 |
| **production** | **Only the owner's separate authorisation, every time.** The workflows that deploy or configure production start by hand only, from `main`, in the protected GitHub environment `production`, where the owner approves each run. The resting backup and recovery workflows stay at rest: nobody starts one without the owner's word. The request files `.github/*-request.txt` start nothing on `main` any more and are kept as a record; nobody touches them (CLAUDE.md «Never») | the readiness register; rulings; the owner |

> **Entry conditions for the path below** ([B · Governance §2b](B-governance.md)): the **head commit of a pull request carries no «[skip ci]»**, because the required verdict comes only from a pull_request-event run; every verdict is pinned to «unit-rN @ sha» after a freshness check; S2 is accepted only with one full-suite result on the frozen tree (the preflight's own line counts).

## 2 · How a batch reaches staging

The exact sequence and its checks are in `.claude/skills/pintar-release-governance/SKILL.md`. In short:
1. **Freeze** the candidate, and verify it once: green ci and journeys on the exact sha, read from the API; Sharon and Daisy PASS on that sha. The pre-settle checklist is in `docs/post-4.1/AUDIT-79-AR79-PLAN.md`.
2. **Step 0 and BEFORE:** read staging's state, and the migration shas Sharon passed, **before** the merge.
3. **Merge**, without history rewrite. Bring main in by a merge commit if the branch is behind.
4. **The promotion, then AFTER** and the after-promotion checks, all reported.
5. **Sharon's promotion verdict.** Record it in the plan of record.
6. **The knowledge base:** it was a closure step from 1 Dec; on 7 Dec (19:10Z) the owner approved closing a unit **without** it, and from 14 Dec it is kept current by its own editorial workstream, alongside development. **It is never a condition for closing a development unit.** Updates still reach main through a docs-only PR after a confidentiality review.

Worked examples with evidence: `docs/completion-4.1/batches/*/…-promotion/`, `docs/post-4.1/ci-1/promotion/` and `docs/post-4.1/ci-2/promotion/`.

## 3 · Production readiness (owner-gated)

| Record | What it is |
|---|---|
| `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` | **What must be true before any production promotion** (PR-1…PR-26). **PR-22 is open as the production gate.** Production is at migration 111 |
| `docs/completion-4.1/checkpoint/PROMOTION-PRECONDITIONS.md` | The staging checkpoint's preconditions and checks; the model for a promotion's evidence |
| `docs/completion-4.1/rehearsal/PRODUCTION-UPGRADE-REHEARSAL.md` | The rehearsal of an upgrade from 111 (aggregate counts only) |
| `docs/deployment/STAGING.md`, `APPLY-AND-STAMP-PLAN.md` | How the environments are provisioned and migrations applied |
| Backup and restore: `backup-offsite.yml`, `restore-drill.yml`, `restore-rehearsal.yml`, `recovery-rehearsal.yml`; `docs/recovery/*` | Backup and recovery practice. R-2 (retention and deletion) is an open owner decision |
| `production-watch.yml` | Read-only production watch |

**Restricted:** the production environment's protection items (PRQ-4) are recorded at class level only. The list is held in the restricted location (KB-A), maintained by Sharon.

## 3a · What changed in the release path since 7 Dec

- **Preflight before push** was standard practice (owner, 7 Dec); its database half also runs in CI. **Amended by the owner on 16 Dec: see ACTIVE-GOVERNANCE §4** (effective for a unit once Second Eye and Sharon confirm coverage equivalence).
- **The CI proof-reuse gate** was repaired (#80, 14 Dec): pull requests into main skip the historical-run lookup and always run in full; an unreadable job list is never proof.
- **Each merge is sha-pinned** and its changed files read for protected paths first; staging BEFORE and AFTER are read-only reads checked against the migration's own assertions. TO VERIFY: Sharon.

## 4 · Known faults during release

See HANDOVER §5. The main one is CI-W54322, the Docker port already in use: it is infrastructure, gets one re-run at most, and only when the job died before any test body ran.
