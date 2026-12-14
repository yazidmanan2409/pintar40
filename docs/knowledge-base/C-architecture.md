# C · System architecture

**Owner: Second Eye.** This page is an index. It describes nothing itself. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration or configuration change.**

## 1 · Where the architecture is described

| Record | Standing |
|---|---|
| `docs/rebuild/00–16` | **Frozen baseline** (00 is the freeze record, approved 12 Sep 2026). Key pages: 02 domain model, 03 invariants, 04 state machines, 05 authorization matrix, 06 evidence and telemetry, 07 assessment engine, 08 content versioning, 12 failure modes, 16 engineering and verification. It is the design intent; where later ADRs, rulings or migrations differ, they govern |
| `docs/adr/0001–0025` | **Current.** Each ADR states its own status. Read 0019 (the baseline is in the repository), 0014 (migration probes build their own data) and 0021 (a new function is closed by construction) before writing a migration |
| `docs/coordination/auth/IDENTITY-4.0.md` | **Canonical, frozen** (29 Sep; D-054 to D-058): identity, activation, sign-in, session and recovery |
| `docs/deployment/STAGING.md` | **Current**: what staging is and how it is reached (D-036) |
| `docs/audit/launch-readiness.sql` | **Current, executable.** It measures the non-negotiables in the running database, not in migration files. Its G7 rows pin the client rights, triggers and settings by name; a deliberate rights change updates the pinned set in the same commit (DR-D01 runs it on CI) |

## 2 · What is stale

| Record | Standing |
|---|---|
| `docs/handoff/codex-2026-10-09/*` | **Historical.** Written 8 Oct from main `8202139`, which had 177 migrations. Main `407c5eed` has 336 migrations (latest `20270201100000`), so the handoff is 159 migrations behind (it was 141 behind at 318 on 1 Dec). Read it for orientation and history, never for current behaviour |

## 3 · How to read the live truth from main

The documents trail the code. When they disagree, **main governs**:

1. **Migrations:** `supabase/migrations/`, in timestamp order. The latest definition of a function, table, policy or grant is the one in the newest migration that touches it. Search from the newest file backwards, never forwards.
2. **Who may call what:** the `client_rpc_registry` (created in `20260913140000_client_rpc_registry_and_evidence_consumers.sql`) and ADR-0021. Every new function has `EXECUTE` revoked from `PUBLIC` and is granted explicitly. The live grants are what `launch-readiness.sql` reads.
3. **What is proved:** `selftest/manifest.json`. It lists every self-test and what each one proves, by the artefact it inspects. A behaviour with no row there is not proved by the self-tests.
4. **Code:** `src/`. Branch heads that have not merged (for example `ar79/ar-c`) are work in progress, not the architecture.

## 4 · What now exists, and what is still missing

- **Closed since 1 Dec:** the current overview ([ARCHITECTURE-OVERVIEW](ARCHITECTURE-OVERVIEW.md); its counts date from 1 Dec, TO VERIFY: Second Eye), the map of scheduled jobs and external services ([JOBS-AND-SERVICES](JOBS-AND-SERVICES.md)) and the infrastructure faults (F · Development §3).
- **Facts that move, read from main:** 337 migrations at `1c3d6829` (latest `20270202100000`); staging at migration 337; production at 111. Re-count with `ls supabase/migrations | wc -l`.
- **Still missing:** a prose catalogue of tables and grants (read the registry and migrations), and a maintained diagram of the data model. A generated table-relationship page, dated and tied to a named migration, is [DATA-MODEL.md](DATA-MODEL.md). The reasons behind the architecture are in [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md).
- **Refresh status:** this page was refreshed 14 Dec by Pete from the repository; TO VERIFY: Second Eye.
