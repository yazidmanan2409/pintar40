# G · Release and deployment runbook

**Owners: Bob and Sharon.** This page is an index. The records it names govern. **Nothing here authorises a merge, a staging promotion or any production change.**

## 1 · The three environments

| | What moves it | Authority |
|---|---|---|
| **main** | A merged pull request. Routine batch merges are delegated only under every condition in ACTIVE-GOVERNANCE §2; everything else is the owner's | ACTIVE-GOVERNANCE §2; CLAUDE.md «Never» |
| **staging** | `.github/workflows/staging.yml` runs on a push to main that changes `supabase/migrations/**`, `supabase/auth-identitas.json` or the workflow itself, or when run by hand. It applies main's migrations to staging. Staging holds synthetic data only | ACTIVE-GOVERNANCE §2 and §3 |
| **production** | **Only the owner's separate authorisation, every time.** The production deploy workflows start from a change to the request files `.github/*-request.txt` on main, which nobody else touches (CLAUDE.md «Never»), or from a manual run | the readiness register; rulings; the owner |

## 2 · How a batch reaches staging

The exact sequence and its checks are in `.claude/skills/pintar-release-governance/SKILL.md`. In short:
1. **Freeze** the candidate, and verify it once: green ci and journeys on the exact sha, read from the API; Sharon and Daisy PASS on that sha. The pre-settle checklist is in `docs/post-4.1/AUDIT-79-AR79-PLAN.md`.
2. **Step 0 and BEFORE:** read staging's state, and the migration shas Sharon passed, **before** the merge.
3. **Merge**, without history rewrite. Bring main in by a merge commit if the branch is behind.
4. **The promotion, then AFTER** and the after-promotion checks, all reported.
5. **Sharon's promotion verdict.** Record it in the plan of record.
6. **The knowledge base is made current** (affected domains, HANDOVER, the docs-only PR with Sharon's confidentiality review). **Only then is the milestone closed** (ACTIVE-GOVERNANCE §2 and §4, owner 7 Dec).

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

## 4 · Known faults during release

See HANDOVER §5. The main one is CI-W54322, the Docker port already in use: it is infrastructure, gets one re-run at most, and only when the job died before any test body ran.
