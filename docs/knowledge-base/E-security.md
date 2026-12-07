# E · Security, privacy and evidence integrity

**Owner: Sharon.** This page is an index. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration, grant or configuration change.** Every path is on main unless it says otherwise.

## 1 · The standing rules, read first

| Record | What it is |
|---|---|
| `CLAUDE.md` | The working index every session loads, including the «Never» list |
| `.claude/skills/pintar-security-boundaries/SKILL.md` | **The one-page summary of the standing security boundaries:** grants, secrets, locked accounts, NIS, L-134 and SQL hygiene. It points to the authoritative text and defers to Sharon's records |
| `docs/completion-4.1/ACTIVE-GOVERNANCE.md` | The active rule set (ruling 117): material security or integrity changes are the owner's (§1–§2); safety and evidence (§3); «security findings stay off the public repository»; §7 KB-A to KB-G |
| `docs/completion-4.1/OWNER-RULINGS-4.1.md` | Rulings 1–117. The index is history; each ruling's text stays binding |
| `docs/ENGINEERING-LESSONS.md` | Grants, revokes, RLS and verification lessons |

## 2 · Topics and their authoritative records

### Institutional authorisation boundaries
- `docs/adr/0021-a-new-function-is-closed-by-construction.md`: **every new function is closed by construction.** EXECUTE is revoked from PUBLIC, each client-callable function is declared in `client_rpc_registry`, and CI enforces both.
- `docs/rebuild/05-PINTAR-AUTHORIZATION-MATRIX.md`: the role and capability matrix. **It is a September baseline**, so read the live catalogue (§4) for today's truth.
- `docs/adr/0013-verification-happens-at-the-api-boundary.md`: the anonymous verification surface.
- `docs/adr/0020-human-evaluation-persona-switching.md`: the evaluation actor against the effective actor.
- `docs/coordination/auth/IDENTITY-4.0.md`: **canonical** for identity, activation, sign-in, session and recovery.
- `docs/completion-4.1/batches/verify-58/V6-AUTHORITY-AT-EFFECT.md`: a grant's expiry and a suspension are checked when an act takes effect.

### Suspension, closure and reinstatement
- **The owner's decisions:**
  - `docs/completion-4.1/AUTH-SUSPENDED-SIGNIN-CORRECTION.md`;
  - `docs/completion-4.1/SUSPENSION-COVERS-NEW-ACCOUNTS.md`;
  - `docs/completion-4.1/ANONYMISED-PERSON-IS-TERMINAL.md`: an anonymised person is never reinstated.
- **What was built:**
  - `docs/completion-4.1/batches/AUTH-SUSPENDED-SIGNIN-COMPLETION.md`;
  - `docs/completion-4.1/batches/L1F2-COMPLETION.md`;
  - `docs/completion-4.1/batches/ANONYMISED-TERMINAL-COMPLETION.md`.

### Certificate integrity
- `docs/adr/0009-certificate-record-class.md` and `docs/adr/0010-verification-token-and-payload.md`: the record class, the opaque token and the closed public payload.
- `docs/rebuild/03-PINTAR-INVARIANTS.md`: INV-05, INV-07 and INV-20.
- `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md` (rev 3): what a certificate asserts.

### Evidence preservation and integrity
- `docs/rebuild/03-PINTAR-INVARIANTS.md` INV-28: no completed work is lost.
- `docs/rebuild/06-PINTAR-EVIDENCE-AND-TELEMETRY-CONTRACT.md`: evidence class, provenance and channel.
- `docs/audit/SYSTEMIC-REPAIR-01-REPORT.md`: R1 **as built**.
- `docs/completion-4.0/acceptance/SYSTEM-INTEGRITY-MATRIX.md` and `docs/completion-4.1/SYSTEM-INTEGRITY-4.1.md`: the cross-module integrity chains.
- **L-134, an integrity review's set-aside:**
  - a teacher is told a sitting «cannot be counted», never why;
  - it is reduce-only (`evidence_class_overrides`), asked per sitting through `sesi_disisihkan_bagi_saya`;
  - see the L-134 row of `docs/post-4.1/AUDIT-79-LEDGER.md` and Sharon's AR-B records.

### Retention and deletion (R-2 / PR-2)
- `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` PR-2 and `ACTIVE-GOVERNANCE.md` R-2.
  - **Policy is not yet decided.** Counsel is needed (PRQ-3).
  - R-2 now also covers knowledge-base and operational records (KB-C).
- `docs/product/SCHOOL-DATA-EXPORT-4.0.md`: what a school can take out.
- `docs/recovery/CLOSURE-PLAN-150.md` and `docs/recovery/EVIDENCE-INDEX-150.md`: backups.

### Outstanding security and production-readiness conditions
- `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` (PR-1 to PR-26): **what must be true before any production promotion.** PR-22 above all. The owner decides each promotion.
- `docs/completion-4.1/checkpoint/PROMOTION-PRECONDITIONS.md` and `.claude/skills/pintar-release-governance/SKILL.md`: the gates.
- `docs/recovery/W9.12-RESTORE-POSTURE.md` and `docs/completion-4.1/rehearsal/PRODUCTION-UPGRADE-REHEARSAL.md`: restore and upgrade readiness.

## 3 · Superseded or historical (read for history only)

| Record | Standing |
|---|---|
| `docs/adr/0012-second-anonymous-surface.md` | Superseded by ADR-0013 |
| `docs/coordination/auth/2026-09-28-identity-login-architecture-review.md` | A historical input to IDENTITY-4.0 |
| `docs/handoff/codex-2026-10-09/04-SECURITY-AND-DATA.md` | Stale (8 Oct) |
| `docs/audit/R1-ASSESSMENT-EVIDENCE-INTEGRITY-DESIGN.md` | Its «not implemented» status is superseded by SYSTEMIC-REPAIR-01 |
| `docs/completion-4.0/acceptance/ACCOUNT-LIFECYCLE-INVENTORY.md` §6 | Superseded by the owner's rulings of 9 Nov (its own §5b) |
| `docs/recovery/BACKUP-DR-REVIEW-2026-10-05.md`, `OFFSITE-BACKUP-DESIGN.md` | Superseded in part (their banners point to CLOSURE-PLAN-150) |
| `docs/audit/FABLE-04-BOUNDARY-AUDIT.md`, `docs/audit/L3-FINDING-LEDGER.md` | Historical audits; their findings are repaired |
| `docs/coordination/RELEASE-CHECKLIST.md` | Retired as the readiness measure (D-084) |

## 4 · How to read the live truth

The documents describe the intent. **The database and CI are the truth.** To know what is enforced today:
1. **A function's body** is `pg_get_functiondef` at the base head. Read the **latest** restatement, never the first.
   - Some migrations restate a function by editing `pg_get_functiondef` in place, so search for the function's name in `execute replace(…)` too.
2. **Who can execute it:** `has_function_privilege` for `anon`, `authenticated` and `service_role`, together with its `client_rpc_registry` row (ADR-0021).
3. **The terminal `DO` asserts** at the end of each migration state what that migration guarantees, and they fail the migration if it does not hold.
4. **`docs/audit/launch-readiness.sql`** gives the live-catalogue readiness checks.
5. **Callers** are not only `src/`. They also include `.github/workflows`, `scripts/`, `audit/` and the request proxy `src/proxy.ts`.
6. **A run's result** is the API's conclusion for that exact commit, never a summary.

## 5 · Verdicts and restricted records

- **Sharon's review index:** `docs/coordination/reviews/sharon/README.md` on main is the public copy (step 1b, PR #46, 1 Dec; refreshed at each consolidation). Work since the last consolidation is on branch `claude/gracious-lamport-0m1qjr`, marked as such. The index holds one row per verdict (PASS, FAIL, MET or FINAL), with its commit, and the open conditions with their owners. **A FAIL blocks a merge** until it is resolved or the owner accepts the risk in writing.
- **Restricted records:**
  - Security-finding detail, exploitable configuration facts and owner-restricted assessments are kept **off this public repository**.
  - They go to a private repository, `pintar-restricted`, maintained by Sharon, with the owner as sole administrator. **It is approved in principle (KB-A) and not yet created.**
  - A public row with restricted detail ends with «Detail: restricted, `<ID>`, maintained by Sharon». The ID is the public one (for example L-78 or PRQ-4). An engineer with access opens `INDEX.md` there; anyone else sees only that the record exists, its owner and its status.
  - **Neither repository holds credentials, passwords, keys or tokens.**
- **The public-history sweep** (KB-E, 1 Dec) found no live credential in any branch's history. **PR refs, forks, comments, Actions logs and artifacts, binary files, home addresses and generic high-entropy strings were not examined, so they are not verified clean.**

## 6 · State at AR-D (7 Dec 2026)

Each line carries its standing: **APPROVED** (who, when), **PROPOSAL** (not yet decided) or **OBSERVATION** (a reading, not a decision). Records are Sharon's unless named; «staging» means the shared synthetic staging project, never production.

### Closed on staging
- **AR-C: closed on staging.** APPROVED (Sharon's staging verdict; merge `2fb7a377`, migrations 319–322; record `ARC-STAGING-CHECKLIST.md` §8–10). Production promotion is the owner's.
- **AR-D: CLOSED.** APPROVED (Sharon, 7 Dec ~08:58Z). FINAL on `bd91d359`, merge `49399e9d`, staging run success with 323 migrations, Bob's read-only AFTER, and main `ci` green on `49399e9d` (record `ARD-BUILD.md`). Production promotion is the owner's.
- **`menunggu_saya()` (AR-D, «waiting for you»): executable by `authenticated` alone.** Not by `anon` or `service_role`. It is declared once in `client_rpc_registry`, and it returns counts only: no learner, no identifier. The migration (20270129100000) asserts its own grants, and a run that applies it fails if they do not hold. APPROVED (Sharon, AR-D FINAL and staging verdict).
- **319-S1 (Low): closed on staging.** `berlaku_murid_kelas` is no longer executable by `service_role`; `authenticated` holds execute, `anon` does not. Read on staging by Bob (read-only) and matched to the migration's own assert. APPROVED (Sharon, AR-D staging verdict, 7 Dec ~08:30Z).

### In progress
- **The service-account sweep (Low): in progress.** Three learner reads (`my_cycle_state`, `session_outcome`, `daftar_pengerjaan`) are executable by `service_role` with no caller that needs it. Supabase's default privileges grant it whenever a function is created, and a revoke that names only `public` and `anon` leaves it.
  - **The correction** is migration 20270130100000 (PR #55): it revokes `service_role` and asserts «`authenticated` alone». Tests HSR-01..03 each plant a re-grant and must catch it.
  - **Standing:** APPROVED by the owner conditionally (7 Dec 02:36Z; conditions 02:55Z), and MET in code (Sharon). It counts as **closed only with** Sharon's FINAL on the frozen sha, the merge, Bob's read-only staging AFTER and Sharon's staging verdict. Record: `HARDENING-SERVICE-ROLE-SWEEP.md`.
- **The rule this teaches:** a function that is dropped and created again regains Supabase's default grants. Every restatement revokes from `public, anon, authenticated, service_role` by name and asserts the result (ADR-0021; the families 322-G1, 319-S1 and this sweep).
- **AR-D2 (a class figure says which test and when it was earned): MET in code at `b666f199`, not yet FINAL** (Sharon, 7 Dec ~09:55Z). Its two calculators are executable by no client role, `service_role` included, and are reached only through `metric_evaluate`. The new per-cell metadata is null wherever the figure is suppressed, and is never broken down per test. Record: `CLASS-GRID-VERSION-RESPONSE.md`.

### Local evidence
- **The local stack's images: pinned and checked.** `scripts/dev/siap.sh` pulls only by the digest in `scripts/dev/images.lock`, with a fallback to ghcr.io by the same digest, and fails closed. After start-up it checks every running stack container's image against the lock (conditions C2 and C3).
  - **Standing:** MET (Sharon, 7 Dec ~09:20Z) on `claude/audit-79-world` `42e4c2c8`. It is **not on main yet**, and reaches main through its own reviewed PR.
  - **What it allows:** a local database result whose siap log shows «digests ok» may be cited as evidence of behaviour on the pinned stack. **It never stands in for `ci`.** Every merge gate counts only the API's conclusion (governance §3).
  - Record: `ENV-GHCR-HOSTS.md`.
- **The cloud development environment** may reach ghcr.io and its blob host for those pulls. APPROVED for review purposes (Sharon, condition C1: those two exact hosts, no credential, network still limited). Adding them to an environment is the owner's act. OBSERVATION: that environment is shared by all the owner's sessions; one per repository would be narrower.

## 7 · Gaps, and who owns them

| Gap | Owner | State |
|---|---|---|
| A durable restricted store | The owner creates it; Sharon maintains it | Approved in principle (KB-A) |
| A learner-safeguarding (minors) policy | Sharon leads, with Daisy and Dr Gladys's educational input | Approved for preparation (KB-B), after AR-C |
| A retention and deletion policy (R-2) | The owner, with counsel | Open (PRQ-3) |
| A standalone threat model | Sharon, if the owner wants it | Not started; today it exists only as sections of ADR-0020, FABLE-04 and the 28 Sep auth review |
| A current RLS and grant catalogue in prose | Sharon | Not written; §4 is the route to the live truth meanwhile |
| The sensitive-scan email rule | Specified and reviewed by Sharon | Approved (KB-E), after AR-C |
| The production environment protection (PRQ-4) | The owner | Open. Detail restricted |
