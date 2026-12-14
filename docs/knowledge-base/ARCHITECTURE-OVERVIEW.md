# Architecture overview: PINTAR as it stands on main

**Owner: Bob. Accuracy read by Second Eye (C's owner), 2 Dec: five corrections applied.** This closes INVENTORY §3, gap 1. It is **an orientation, not a specification.** It describes main as read on 1 Dec 2026 (main `e9567c40`, 318 migrations). The frozen baseline (`docs/rebuild/00`–`16`) and the ADRs are the specifications; the code and migrations are the truth. **Where this page and the code differ, the code is right and this page is corrected.**

> **Refreshed 14 Dec (Pete):** counts below date from 1 Dec unless marked. On main `407c5eed` there are **336 migrations** (latest `20270201100000`), 57 workflow files and the selftest suites have grown (read `selftest/manifest.json`). The tables and their keys: [DATA-MODEL](DATA-MODEL.md). TO VERIFY: Second Eye.

## 1 · The stack

- **Next.js 16** (App Router, Turbopack) and **React 19**, in TypeScript, hosted on **Vercel** (region `sin1`, Singapore; `vercel.json`).
- **Supabase:** Postgres, Auth and Storage, reached through `@supabase/ssr` and `@supabase/supabase-js`. Two hosted projects: staging, and production (untouched at migration 111).
- **The database holds the rules.** Business rules and authorisation live in Postgres functions and row-level security, not in the browser. The app calls a closed set of functions.
- **Language:** identifiers and routes are mostly Indonesian. Every user-facing string passes through one Human Language Engine, `t(event, persona, context)` in `src/lib/hle.ts`, in Indonesian and English, governed by Daisy's word lists. (`src/lib/kata-halaman.ts` only puts a page's place into words.)

## 2 · How a request flows

```
browser
  └─ src/proxy.ts        every request: the session and its device guard, the activation hold,
                         maintenance mode, the lock page, and the same-origin check for
                         state-changing /api calls (P-142-1, AR-B)
       └─ src/app/**     server components and server actions (pages), and src/app/api/** (route handlers)
            └─ Supabase  RPCs: SECURITY DEFINER functions with a pinned search_path, each registered
                         in client_rpc_registry and closed by construction (ADR-0021), with RLS beneath
                 └─ Postgres   the authoritative state, evidence and audit; pg_cron jobs (JOBS-AND-SERVICES §2)
```
- **The browser is never trusted** with authorisation, answer keys or scoring. Verification happens at the API boundary (ADR-0013), and UI hiding is never authorisation (`docs/rebuild/05`).
- **One fail-closed authorisation primitive** (ADR-0001):
  - person-centred identity;
  - learners are authorised through enrolment and membership;
  - staff are authorised through role assignments over the organisation tree (`org_nodes`, with an ancestor path `jalur`).

## 3 · Where things are

| Path | What lives there |
|---|---|
| `src/app/` | Routes, grouped by who uses them, for example: `belajar` (learners), `mengajar`/`edukator` (teachers), `studio` (content), `pimpinan`/`dekan` (leaders), `konfigurasi` (administration), `masuk`/`aktivasi`/`aktifkan` (sign-in and activation), `verifikasi` (public certificate check), `lapor` (support), `laporan` (reports) |
| `src/app/api/` | Route handlers: certificates, sessions, assets, sign-in, activation, verification, email and others |
| `src/lib/` | About 130 modules: contracts, readers, refusal maps (`galat-kontrak.ts`), the copy table, session and activation rules |
| `src/components/` | Shared UI components |
| `src/ai-gateway/` | Contracts and provenance only. **No provider integration** (the AI is inactive) |
| `src/care/`, `src/integrations/` | **Reserved and empty by design** (FABLE-01 §10) |
| `supabase/migrations/` | **318 migrations: the schema and every server rule.** Read newest-first for the current definition of a function |
| `selftest/` | The selftest suites, run by three runners (**static, db and app**: 874, 531 and 131 tests at `3db85b82`), declared in `manifest.json` |
| `scripts/` | `dev/` (the dev loop), `guard/` (sensitive-scan and the guards), `recovery/` (backup and restore), `release/`, `api/` (the closed Claude API runner) |
| `.github/workflows/` | CI, staging, the production deploys (owner-gated) and the scheduled jobs |
| `audit/` | **On main:** the end-to-end journey crawler (`audit/crawl.mjs` and its siblings), which `audit-journeys.yml` runs against a dispatched sha. **On `claude/audit-79-world` only:** Audit 79's synthetic world (`audit/dunia/`), its journey harnesses (`audit/perjalanan/`) and its evidence (`audit/79/`); see F · Development |

## 4 · The domain, and where each part is specified

| Area | Specification |
|---|---|
| The domain model: organisation, identity, content, assessment, evidence, credentials | `docs/rebuild/02-PINTAR-CANONICAL-DOMAIN-MODEL.md`; identity in `docs/coordination/auth/IDENTITY-4.0.md` |
| The invariants (answer keys, frozen evidence, tenant isolation, and the rest) | `docs/rebuild/03-PINTAR-INVARIANTS.md` |
| Lifecycles | `docs/rebuild/04-PINTAR-STATE-MACHINES.md` |
| Authorisation | `docs/rebuild/05-…` (a September baseline), plus ADR-0013, ADR-0020 and ADR-0021. **The live truth** is `client_rpc_registry`, the grants and RLS on main (E · Security §4) |
| Assessment engine | `docs/rebuild/07-…`; ADR-0005, ADR-0006, ADR-0007, ADR-0011 and ADR-0018 |
| Evidence and telemetry | `docs/rebuild/06-…`; [EDUCATIONAL-EVIDENCE-POLICY.md](EDUCATIONAL-EVIDENCE-POLICY.md) |
| Content versioning | `docs/rebuild/08-…`; ADR-0004, ADR-0015 and ADR-0016 |
| Certificates and public verification | ADR-0009, ADR-0010 and ADR-0013; the D2 certificate spec |
| Studio governance | ADR-0017 |
| Anonymous feedback | ADR-0022 and ADR-0023 |
| Institutional reports | ADR-0024 |

## 5 · Design rules that shape everything

From the frozen baseline and the ADRs; the sources govern:
- **Closed by default.** A new function is closed by construction (ADR-0021): it is granted explicitly, registered, and tested by the terminal checks.
- **Evidence is immutable**, and derived numbers never become source-of-truth evidence (`docs/rebuild/03` and `06`).
- **One rule, one place.** A rule shared by several surfaces is one SQL helper. «The result in force» is the standing example (AR-A and AR-C). See `docs/completion-4.1/STANDING-PRINCIPLE-ONE-SYSTEM.md`.
- **Refusals are codes**, each with one sentence in each language, and never the database's words (`src/lib/galat-kontrak.ts`).
- **Migrations prove themselves:** each carries its own probes and verification blocks (ADR-0003 and ADR-0014).

## 6 · Facts an incoming engineer gets wrong

From Second Eye (C's owner):
- **Production is at migration 111; main and staging are at 336 (14 Dec; 318 when this page was written).** Most of what this page describes is not in production yet. See HANDOVER.
- **The newest migration that defines a function is its definition.** Older files show history, not behaviour.
- **One helper per truth.** The result in force is read through one SQL helper, `hasil_murid_id`, and nothing adds a second. The same goes for scheduled jobs: one declaration, one installer.
- **Branches that haven't merged are not the system.** Read code only from main.

## 7 · What is not in this picture

- There is no data-model diagram beyond `docs/rebuild/02`; the tables have grown since the freeze.
- There is no per-function catalogue: the registry and the migrations are the catalogue.
- Scheduled jobs and external services: [JOBS-AND-SERVICES.md](JOBS-AND-SERVICES.md).
- Environments and release: G · Release.
- How to set up from zero, run and verify: F · Development.
