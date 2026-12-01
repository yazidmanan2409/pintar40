# F · Development and verification runbook

**Owner: Second Eye** (journeys: the audit builder). This page is an index and a route through the tools. Where it and a named record differ, the record governs. **Nothing here authorises a merge, a staging promotion or any production change** (see G · Release).

## 1 · What governs how we build and prove

| Record | Standing |
|---|---|
| `CLAUDE.md` | **In force.** The «Never» list every session loads |
| `.claude/skills/pintar-verification/SKILL.md` | **In force.** The proof a candidate needs, in order: red first; lint, typecheck, full suite, plants and redcase locally; one frozen sha; ci and journeys on that sha, read from the API with the time read; diff accounting; Sharon and Daisy on the frozen head |
| `scripts/dev/README.md` | **Current.** The development loop and its tools (§2 below follows it) |
| `docs/ENGINEERING-LESSONS.md` | **In force.** Rules earned by a defect (see J · Lessons) |
| ADR-0014, ADR-0019, ADR-0021 | **Accepted.** Probes build their own data; the baseline is in the repository; a new function is closed by construction |
| `selftest/manifest.json` | **Current.** Every test id, its runner (db, static or app) and what it proves. `npm run selftest` runs exactly this list; an unlisted id, an unreported id or an unjustified skip fails it |
| `.github/workflows/ci.yml` | **Current.** Jobs: install, lint, typecheck and build; clean-database migrations plus seed; the upgrade path from the previous schema; the red-case matrix; baseline parity; the guard scan; the selftest; the verdict |
| `.github/workflows/audit-journeys.yml` | **Current.** The end-to-end journeys on a local stack, every role's screens in the seeded world |
| `docs/completion-4.1/infra-83/BUKTI.md` | **Current evidence** (ruling 83): the readiness gate and the heartbeat, each failure mode proved |

## 2 · From zero to a verified change (gap 2, filled from the records above)

> **The step-by-step setup runbook, with what was actually run, is [DEV-SETUP.md](DEV-SETUP.md)** (the audit builder, 1 Dec; steps run on `e9567c40` are marked as run, the rest «not run here»). This section is the summary; where they differ, DEV-SETUP's run evidence wins and this section is corrected.

1. **Clone, then `npm ci`.** `npm ci` runs the `prepare` script, which points git at `.githooks`. The pre-commit guard (`npm run guard:scan`, the sensitive scan) then runs on every commit. Never bypass it.
2. **Environment.** `.env.example` is the contract, with placeholders only:
   - public: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`;
   - server-only: `SUPABASE_SERVICE_ROLE_KEY`, `CARD_PEPPER`, `CARD_EMAIL_DOMAIN`, `PINTAR_BUILD_SHA`, and the certificate keyring `CERT_SECRET_KEY_V1` (versioned and additive: never delete a version);
   - tests: `SUPABASE_DB_URL`.

   Locally these are the local stack's own values. **Real values are entered by the owner only** (CLAUDE.md). Never commit `supabase/config.toml`.
3. **The machine before the code:** `scripts/dev/siap.sh` prints READY or one named cause (`INFRA disk|runtime|image|registry|stack|port`). It recovers what it can: the Docker daemons, a missing image pulled by the digest in `scripts/dev/images.lock`, the Supabase stack, the Mailpit mail sink, and a leaked app server on :3999. The stack starts without the services PINTAR doesn't use (the `EXCLUDE` list in `siap.sh`).
4. **The inner loop:** `npm run db:golden` once (a migrated, seeded baseline named by a fingerprint of the migrations, seeds and shape), then `npm run db:clone -- scratch` for a disposable database in about half a second. **The server needs pg_cron**; `golden-db.sh` names the setting if it is missing.
5. **Targeted tests:** `npm run selftest:only -- <ids or 'F04-*'>`. A pattern that names no id fails, so a typo can't look green.
6. **Red first:** write the test, show it failing on the parent commit with the failing assertion quoted, then fix. Commit the red test and its fix together on the branch; never leave a red-first test committed without its fix.
7. **The local candidate:** `scripts/dev/preflight.sh` runs lint, typecheck, build identity, the full suite, plants and red cases under a heartbeat. Every row is PASS, FAIL or INFRA: any FAIL is RED; INFRA with no FAIL is VOID (not evidence either way). Runs are kept under `$HOME/pintar-preflight/`. `npm run selftest:local` passes `--accept-justified-skips`; CI never does.
8. **Plants:** `npm run plants -- run --gate=<gate>`. Each plant must prove the mutation landed, its named test went red for the declared reason, and the rollback restored everything.
9. **Before building a surface:** `npm run preflight:rpc -- --db-url=… --rpc=<name>` checks the actor → RPC → argument → governed source chain against `client_rpc_registry`.
10. **Journeys:** the crawler is `audit/crawl.mjs` (with its siblings in `audit/`). CI runs it in `audit-journeys.yml`, dispatched with the candidate's full 40-character sha; never a branch name.
11. **Remote:** push, then read ci and journeys on the exact sha from the API. Quote the `conclusion` and the time you read it.

## 3 · Known infrastructure faults and their handling (gap 5)

The live record is `docs/post-4.1/AUDIT-79-COMMON-CAUSES.md`; HANDOVER §5 carries the short form.

| Fault | What it is | Handling |
|---|---|---|
| **CI-W54322** | In CI, the local stack can't bind host port 54322 («address already in use»). The stack's ports 54320–54329 lie in Linux's ephemeral range; `.github/actions/local-stack/action.yml` and `audit-journeys.yml` reserve them (`net.ipv4.ip_local_reserved_ports`). It has recurred since (26 and 30 Nov), cause **not established, still OPEN** | One re-run, only when the job died before any test body ran. A second failure is real. Never call it a flake without that evidence |
| **A recycled cloud container** | A local run is cut off mid-way | The run is void. Run it again; never count a run that didn't finish |
| **A local machine fault mid-run** | Disk, Docker or the database lost | `preflight.sh` reports INFRA with the signal, and the run is VOID, not RED. Fix the machine (`siap.sh`) and rerun |

## 4 · Gaps (named, not filled)

- **No one-command local journey run.** `preflight.sh` covers lint through red cases, and the selftest includes the app-runner tests. The journeys follow the steps of `audit-journeys.yml` by hand: start the stack, build and start the app on :3999, then run `node crawl.mjs` in `audit/`.
- **CI-W54322's root cause** is open (above).
