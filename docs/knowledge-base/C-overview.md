# C · The system as it stands on main (an orientation)

**Owner: Second Eye.** This page fills gap 1 in INVENTORY §3, «no current architecture overview». It is an **orientation to where things are** on main `e9567c40` (1 Dec), not a design: it decides nothing. The frozen baseline (`docs/rebuild/00–16`), the ADRs and the code govern. When this page goes stale, main wins (see C · Architecture §3).

## 1 · The shape in one paragraph

PINTAR is a Next.js application (`src/`) in front of one Supabase project: Postgres, Auth and Storage. **The database decides; the application asks and tells.** Rules, permissions and state changes live in SQL functions, written as migrations (`supabase/migrations/`, 318 on main). The application calls only the functions listed in `client_rpc_registry`, and every new function is closed to `PUBLIC` by construction (ADR-0021). The application decides where a person is and what they see, and turns the database's answers into words through one language engine. Every screen guard **only narrows**: «every act is still the database's to» decide (the working-context guard in each school-role surface's `layout.tsx`).

## 2 · Where each part lives

| Part | Where | Read first |
|---|---|---|
| **The request gate:** session, device, activation, lock and maintenance, before any page | `src/proxy.ts` (with `src/lib/penjaga-sesi.ts`, `sesi.ts`, `penahan-aktivasi.ts`, `pemeliharaan-kontrak.ts`) | IDENTITY-4.0 |
| **Surfaces by role.** Learner `belajar`; teacher `mengajar`; school leadership `pimpinan`; further role surfaces `dekan`, `edukator`; school configuration `konfigurasi`; data entry `pendataan`; content `studio` | `src/app/<surface>/`. Each school-role surface has a working-context guard in its `layout.tsx`; Studio has its own shell (FABLE-05) | rebuild/05 (authorization), ADR-0017 (Studio) |
| **Identity and session pages:** activation, sign-in and sign-out, «whose computer is this?», locked, maintenance | `src/app/{aktifkan,aktivasi,masuk,keluar,perangkat,terkunci,pemeliharaan}/` | IDENTITY-4.0 |
| **Public pages:** certificate verification, problem reports | `src/app/verifikasi/`, `src/app/lapor/` | ADR-0010, ADR-0013 |
| **Server endpoints** | `src/app/api/` | — |
| **Assessment** | `src/lib/assessment-engine/` and the scoring functions in the migrations | rebuild/07, ADR-0006, ADR-0007, ADR-0018 |
| **Certificates:** signing and verification | `src/lib/certificates/` (`keyring.ts`, `sign.ts`, `verification.ts`) | ADR-0009, ADR-0010, D2 spec |
| **Words:** every user-facing string, by persona | `src/lib/hle.ts` (the Human Language Engine), `src/lib/kata-halaman.ts` | H · Experience |
| **Evaluation hub:** human evaluation by persona switching | `src/app/evaluasi/` | ADR-0020 |
| **AI:** a provider interface and a stub; no real provider yet | `src/lib/ai/`, `src/ai-gateway/` | C3W assessments (proposals) |
| **Database jobs** | pg_cron, declared once | [C-services.md](C-services.md) |
| **Seeds:** synthetic only | `supabase/seed/` | — |
| **Proof:** db, static and app tests (531, 874 and 131 on main), plants, red cases, journeys (`audit/`) | `selftest/`, `scripts/dev/`, `audit/` | F · Development |

## 3 · Facts an incoming engineer gets wrong

- **Production is at migration 111; main and staging are at 318.** Most of what this page describes is not in production. See HANDOVER.
- **The newest migration that defines a function is its definition.** Older files show history, not behaviour.
- **One helper per truth.** For example, the result in force is read through one SQL helper, `hasil_murid_id`; nothing adds a second (see D · Functional §2). The same rule applies to the scheduled jobs (one declaration, one installer).
- **Branches that haven't merged are not the system.** Read code only from main.

## 4 · Not covered here (named)

- No diagram of the data model beyond rebuild/02. The tables have grown since the freeze.
- No per-function catalogue. The registry and the migrations are the catalogue.
