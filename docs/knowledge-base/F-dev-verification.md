# F · Development and verification

> **SUPERSEDED, NOT FOR CONSOLIDATION (Bob 15:12Z).** Second Eye's F page on `claude/kb-next3` (`a9610437`) is the page; this draft is kept only as a record. What it adds that F lacks is listed in `audit/79/F-UJI-JALAN.md` (§ What F §2 needs).

**Owner: Second Eye; journeys: the audit builder (Z-UX).** This page is an index. It describes nothing itself. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration or configuration change.**

Drafted by Z-UX on 1 Dec 2026 against main `e9567c40`, for Second Eye's accuracy check. From zero to a green local run: **[DEV-SETUP.md](DEV-SETUP.md)**.

## 1 · The rules that govern verification

| Record | Standing |
|---|---|
| `CLAUDE.md` | **Current.** The index of working rules: «Never», «Always» (a run result quoted only from the API's `conclusion` with the time read; red first; a code reading is a hypothesis until the path is walked) and the enforcement table |
| `.claude/skills/pintar-verification/` | **Current.** How a change is proved before it is frozen, merged or promoted: red first, plants, red cases, the full local suite, CI and journey conclusions read from the API, diff accounting. It describes the checks; it never replaces them |
| `docs/adr/0014-migration-probes-build-their-own-data.md` | **Current.** A migration probe builds its own data; it never relies on rows another migration or the seed left |
| `docs/adr/0021-a-new-function-is-closed-by-construction.md` | **Current.** A new function has `EXECUTE` revoked from `PUBLIC` and is granted explicitly |
| `docs/rebuild/16` | **Frozen baseline:** engineering and verification design intent (see C · Architecture) |
| `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` §3d | **Current.** «Never green before it concludes» |

## 2 · The development loop (main)

`scripts/dev/README.md` is the authority. In one line: **implement → targeted tests → iterate → local candidate → full regression once → CI once.**

| Tool | What it is |
|---|---|
| `npm run db:golden` / `db:clone -- <name>` / `db:status` | a migrated and seeded golden database, cloned in about half a second (`scripts/dev/golden-db.sh`; needs pg_cron set up as the README says) |
| `npm run selftest:only -- <ids or 'F04-*'>` | targeted self-tests: runs only the suites that own the ids, and a pattern that names no id is a contract failure |
| `npm run selftest:local` | the whole manifest, accepting justified skips (local only) |
| `npm run selftest` | the whole manifest, strict: no skips (what CI runs) |
| `npm run plants -- list` / `run --gate=<gate>` | planted defects (`selftest/plants/*.sql`, `plants.json`), each with four proofs; CI runs the same harness |
| `npm run preflight:rpc` | reachability: actor → RPC → arguments → governed source (`scripts/dev/reachability.mjs`) |
| `scripts/dev/siap.sh` | the readiness gate (ruling 83): READY, or ONE named cause `INFRA disk\|runtime\|image\|registry\|stack\|port`; it recovers what it can |
| `scripts/dev/preflight.sh` | lint, typecheck, build-identity, suite, plants, red case under a heartbeat: GREEN, RED or VOID; proofs in `docs/completion-4.1/infra-83/BUKTI.md` |
| `scripts/dev/bersih.sh` | what the harness left in `$TMPDIR` (dry run); `--hapus` removes it |
| `scripts/dev/titik-lokal.mjs` | the local-target guard; it refuses a database that holds the ruling 79 audit world |
| `npm run guard:scan` | `scripts/guard/sensitive-scan.mjs --tree`; also the pre-commit hook (`npm run prepare`) and CI's `guard-scan` |

## 3 · The self-tests

- **The contract:** `selftest/manifest.json`. Every test has an `id`, a `runner` and what it `proves`, plus a `skip_justification` where it may be skipped locally. **A behaviour with no row there is not proved by the self-tests.**
- **The runner:** `selftest/run.ts` (`npm run selftest`). It builds and starts the app itself, and verifies the bundle's fingerprint before any app test reads it (`selftest/build-identity.ts`).
- **Three runners:**

| Runner | What it reads | Count at `e9567c40` |
|---|---|---|
| `static` | the repository and the production build; no database, no network (`selftest/static.test.ts`) | 874 |
| `db` | `selftest/db/*.sql` with psql against `SUPABASE_DB_URL`. Build records call a full db run «the sweep» | 531 |
| `app` | black-box HTTP against the production-mode app, with real persona JWTs | 131 |

- **Justified skips:** 268 rows carry a `skip_justification` (mostly «needs a reachable Postgres…»). `--accept-justified-skips` (`selftest:local`) accepts them locally; **CI never passes it**.
- **The mail sink:** 22 app tests skip without Mailpit (Sharon's freeze note, AR-C row 3). Run the suite with the sink up, as CI does.
- **Red cases:** CI's `red-case` matrix (see §4), and locally `scripts/dev/redcase-local.mjs`. Plants and red cases are never skipped, disabled or quarantined to get green (CLAUDE.md).

## 4 · CI (`.github/workflows/ci.yml`)

- **Triggers:**
  - a push to main (inert documents excepted, D-119);
  - a pull request;
  - `workflow_dispatch`, which a lane uses once per hand-off on its head commit (D-025).
- **Concurrency:** one group per branch; a newer run cancels an older one.

| Job | Name in the API |
|---|---|
| `reuse` | proof · runners free, code not already proven |
| `check` | install · lint · typecheck · build |
| `migrations-clean` | migrations · clean database + seed |
| `migrations-upgrade-path` | migrations · previous schema → HEAD (upgrade path) |
| `red-case` | red case · `<group>`: a matrix of static and db groups, at most 15 at once, each db case on a fresh, fingerprinted database |
| `baseline-parity` | baseline · frozen documents are what they say they are |
| `guard-scan` | guard · no sensitive values anywhere in the tree |
| `selftest` | selftest contract (strict, local stack): the whole manifest, with the Mailpit sink, against `.github/actions/local-stack` |
| `verdict` | **verdict · green only when every job ran and succeeded**: the required check. A skipped, failed or cancelled job fails it (D-119) |

- **Quote a run only from the API:** `gh api repos/{owner}/{repo}/actions/runs/{id}` gives `conclusion`, with the time you read it. A run in progress has no conclusion yet.
- **Release workflows** (`staging*.yml`, `deploy-*.yml`) belong to G · Release.

## 5 · The journeys and the synthetic audit world (ruling 79, track 3c)

> **They live on `claude/audit-79-world`, not on main**, until the owner approves KB-D's move (a proposal to come; ACTIVE-GOVERNANCE §7). Until then that branch is the authority for these records. Read them with `git show origin/claude/audit-79-world:<path>`.

| Path (on `claude/audit-79-world`) | What it is |
|---|---|
| `audit/79/MENJALANKAN.md` | **Start here.** The local recipe: the stack and Mailpit, the build env, the world, the journeys, A1/A2, running against another sha |
| `audit/dunia/` (`muat.sh`, `00–13`, `12b`, `99-periksa.sql`, `fiksasi/`, `terbitkan.mjs`, `README.md`) | the synthetic world: one transaction on a reset local database, then its checks; fixtures on top. **Local only:** `uji-penjaga.sh` proves the loader refuses any other database |
| `audit/perjalanan/j1–j12.mjs`, `lib.mjs` | the journey harnesses (Daisy's scripts). They record; they do not judge. Width, language and pass come from `AUDIT_LEBAR`, `AUDIT_BAHASA` and `AUDIT_LALUAN` |
| `audit/perjalanan/ar-a-periksa.mjs` | AR-A's cross-surface assertions (A1, A2), run inside J7 with `AUDIT_AR_A=1`. These judge: a red exits 1 |
| `audit/perjalanan/ar-c-periksa.mjs` | AR-C's assertions (in progress; G3 is in J4 with `AUDIT_AR_C=1`) |
| `.github/workflows/audit-79-dunia.yml` | the journeys in CI: a push to the harness paths, or a dispatch with input `sasaran` (a branch or a 40-hex sha) to walk this branch's harness against that product |
| `audit/79/tangkapan/<sha>/<jN or ar-*>/` | the evidence: captures and verdicts per product sha |

**Never run the self-tests or plants on a world-loaded database.** They refuse (`scripts/dev/titik-lokal.mjs`, on main).

## 6 · Known faults and their handling

| Fault | Handling |
|---|---|
| **CI-W54322:** the CI runner's Docker port 54322 «address already in use» at «Start stack» | infrastructure, not a defect. **One re-run at most**, and only when the job died before any test body ran. Record: `docs/post-4.1/AUDIT-79-COMMON-CAUSES.md` §9 |
| **A recycled cloud container** | Docker and the stack are gone; a run in progress is VOID, never counted. `scripts/dev/siap.sh` restarts the runtime and the stack (seen working, DEV-SETUP §8). Uncommitted or unpushed work is lost, so push as you go |
| **Dispatch cancels** | `ci.yml` and `audit-79-dunia.yml` cancel a running run on the same branch when a newer one starts. Don't push mid-run; read the run you meant |
| **The artifact blob host** | from a cloud session, a CI artifact zip can't be downloaded. Read the verdict from the job log (`gh api repos/{owner}/{repo}/actions/jobs/{id}/logs`). Artifacts also expire with GitHub's retention |
| **A build made while the stack was down** | the app serves 500 («URL and Key are required»): `NEXT_PUBLIC_*` values are baked in at build. Rebuild with the stack up |
| **A stale app server on :3999** | stop `next-server`, not only `next start`. `siap.sh` stops a leaked one |

## 7 · Gaps (named, not filled)

- **The journeys, world and evidence are not on main** (KB-D; proposal pending).
- **No durable copy of CI artifacts** beyond GitHub's retention.
- **No single list of which suites need which facility** beyond the manifest's `facilities` block.
