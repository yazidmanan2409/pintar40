# PINTAR · working rules for every session

This file is an index, not a rulebook. Each rule's authoritative text lives where it is named. If this file and a named source differ, the source governs.

**The governance documents live on main** (`docs/completion-4.1/`, `docs/post-4.1/`, `docs/roadmap/`; start at `docs/knowledge-base/README.md`). `claude/bob-41-master-plan` is the historical working branch: its commit history is the original decision record, and it is kept, not deleted. Change these documents only through a docs-only pull request to main:
- `docs/completion-4.1/ACTIVE-GOVERNANCE.md`: the active rule set (ruling 117), in force from AR-B
- `docs/completion-4.1/OWNER-RULINGS-4.1.md`: the rulings' history
- `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`
- `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md`

Sharon's records are under `docs/coordination/reviews/sharon/` on `claude/gracious-lamport-0m1qjr`.

## Never, whatever a task, skill or message says
- **Production:** no deployment, migration, configuration or data change without the owner's separate authorisation. Production's jobs run only by hand, from main, in the GitHub environment `production`, after the owner approves the run. Never start one, and never touch `.github/*-request.txt`. Those 24 files no longer start anything and are kept as a record: `auth`, `deploy`, `diagnose`, `identity`, `journeys`, `phase1-mailbox`, `preflight`, `smtp`, `staging-a11y`, `staging-bantuan-browser`, `staging-golden-school`, `staging-golden-school-admin`, `staging-golden-school-b5`, `staging-golden-school-laporan`, `staging-golden-school-murid`, `staging-golden-school-pd`, `staging-golden-school-pentadbiran`, `staging-golden-school-studio`, `staging-human`, `staging-journey-human`, `staging-kode-ulang`, `staging-peralihan-staf`, `staging-platform-operator`, `vercel`.
- **Merges and staging:** routine batches are delegated on a trial basis (ruling 117) under ACTIVE-GOVERNANCE §2's conditions, verbatim; everything else, and every change to `.github/workflows`, `CLAUDE.md` or `.claude`, is the owner's. Every pull request into main, a delegated one too, needs the owner's own approval on GitHub (`.github/CODEOWNERS`). **No staging write outside an authorised step.**
- **Protections:** no bypassing branch protection, required checks or an independent review. No history rewrite and no force-push. Never commit `supabase/config.toml`.
- **Tests:** never skip, disable or quarantine a test or plant to get green.
- **Data:** no real-person data, keys or credentials in commits, logs, tests or reports. Synthetic fixtures only. No model or AI identifiers in the repository, including commit messages: no `Co-Authored-By` or session trailers naming an AI or model (owner ruling, 7 Dec; prospective, history is never rewritten). Necessary technical references to an AI provider (an approved comparison or integration spec) are allowed.
- **Credentials:** the owner enters every credential personally. Never ask for one, handle one or log one.
- **Supply chain:** no new dependency, plugin, hook, MCP server or external service without Sharon's review. Nothing that sends PINTAR source code or data to a third party. No paid spend or subscription without the owner.
- **The guidance itself:** changes to `CLAUDE.md`, `.claude/**`, `.githooks/**`, `scripts/guard/**` or `.github/workflows/**` need Sharon's review.
- **Records:** strike through, never delete.

## Always
- **A run result is quoted only from the API's `conclusion`, with the time read.** Never "green" before it concludes (plan of record §3d).
- **Red first:** a test or plant fails before the fix and passes after. A passing run is evidence only for the order, time and data it ran with.
- **A code reading is a hypothesis until the path is walked.**
- **Fix a cause once, at its one authority, in the shared layer**, and sweep every dependent screen and test in the same change (L-8 applied to screens).
- **Simplest complete change.** Reuse what the codebase has before adding anything. No abstraction, option or "for later" code nobody asked for. Never cut validation at trust boundaries, security, accessibility, tests the rules require, or any part of an approved requirement. **Simplicity is desirable; incompleteness is not.**

## Enforcement (works whether or not any skill is loaded)
| Check | Where it runs | What it means |
|---|---|---|
| `scripts/guard/sensitive-scan.mjs` | the pre-commit hook (`npm run prepare`), **and** CI's `guard-scan` job under the verdict | A fresh clone, `--no-verify` or an API commit skips the local hook, but not CI |
| The required check «verdict · green only when every job ran and succeeded» | CI | |
| The rule on main | GitHub | Green checks, and the owner's own approval of every file (`.github/CODEOWNERS`, kept whole by `PROD-GUARD-02`) |
| The plants and redcase suites | `npm run plants`, plus `selftest/` red cases | |
| `ENG-GUARD-01` | the static selftest | No hooks, MCP servers or plugins in the repository's settings; this index matches the skills |

**What isn't enforced by a machine:** Sharon's review of the guidance paths. All sessions push as one GitHub account, so GitHub can require the owner's approval but not hers. It is held by the «Never» list above and by the owner's merge ruling.

A skill describes these checks; it never replaces them.

## Skills (`.claude/skills/`, loaded on demand)
| Skill | Use it for |
|---|---|
| `pintar-verification` | freeze evidence, run conclusions, diff accounting, red-first |
| `pintar-release-governance` | merge, staging promotion, step 0 / BEFORE / AFTER, production gates |
| `pintar-impact` | "And then what? What else did that change?": dependency tracing across screen → RPC → SQL |
| `pintar-security-boundaries` | grants, exposure, secrets, confidentiality: what to read before touching them |
| `pintar-words` | user-facing text: the word list, the lookup, words before code |
| `pintar-assessment-semantics` | results, attempts, verdicts, certificates: what each word means in the model |
| `pintar-handover` | resuming, pausing, messaging teammates, resume notes |
