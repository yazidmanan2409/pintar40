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

> **Use [DEV-SETUP.md](DEV-SETUP.md): it is the setup runbook, with run evidence** (the audit builder, `claude/audit-79-world`). This section is the summary.
>
> ~~**⚠ This summary was test-driven on 1 Dec and is NOT yet sufficient as written.** The audit builder followed this section exactly, in a fresh worktree of main `e9567c40` (record: `audit/79/F-UJI-JALAN.md` on `claude/audit-79-world`, `372f6d32`). Until the steps below are amended and re-run, **apply these corrections**:~~
> 1. ~~**Step 2, the environment:**~~
>    - ~~get the stack's values with `npx --no-install supabase status -o env` and export them;~~
>    - ~~`CARD_PEPPER`, `CARD_EMAIL_DOMAIN` and `CERT_SECRET_KEY_V1` are **not** stack values: use CI's synthetic constants from `ci.yml`;~~
>    - ~~`PINTAR_SMTP_*` and `SELFTEST_APP_PORT` are also needed.~~
> 2. ~~**After step 3, reset the database:** run `supabase db reset --local`. `siap.sh` starts the stack but never resets it.~~
> 3. ~~**Step 4 (`db:golden`) needs a separate superuser Postgres with pg_cron at `PINTAR_PG`** (default `localhost:55432`). Without it, step 4 fails, so treat it as optional.~~
> 4. ~~**«GREEN» with 0 passed is NOT a run.** Without the environment, step 5 reports «0 passed … 9 justified skips … GREEN». Count the passed tests: with the environment and the reset, `F01-T0*` passed 23 and `F01-R01` passed 24.~~
> 5. ~~**Step 8:** `plants` needs `--db-url`.~~
> 6. ~~**The build:** `NEXT_PUBLIC_*` is baked in at build time. A build made with the stack down returns 500, and a stale `next-server` can hold `:3999`.~~
> 7. ~~**Step 10 (journeys) needs more than is written:**~~
>    - ~~edits to `supabase/config.toml` (never commit them);~~
>    - ~~a second Mailpit;~~
>    - ~~the synthetic build env;~~
>    - ~~`npm install` and the Playwright browser in `audit/`;~~
>    - ~~`APP_URL`, `APP_DIR` and `OUT_DIR`.~~
>
> ~~The ruling 79 set (J1–J12, A1/A2 and the synthetic world) is separate, and lives on `claude/audit-79-world`.~~
>
> ~~**Worked as written:** steps 1, 3 and 9. **Not yet run:** step 7 (about 75 min) and step 10. Amendment and re-run: Second Eye and the audit builder.~~
>
> **Amended 2 Dec** (Second Eye and the audit builder; the audit builder's co-review PASS with notes, 01:23Z, applied). The seven corrections above (the 1 Dec test-drive, `audit/79/F-UJI-JALAN.md`, `claude/audit-79-world` `372f6d32`) are now in the steps below, each marked *(test-drive n)*, together with a fresh-container fact found on 2 Dec *(2 Dec)*. **Re-run of the amended steps: not yet done.**

1. **Clone, then `npm ci`.** `npm ci` runs the `prepare` script, which points git at `.githooks`. The pre-commit guard (`npm run guard:scan`, the sensitive scan) then runs on every commit. Never bypass it. *(Worked as written.)*
2. **Environment.** `.env.example` is the contract, with placeholders only. Locally the values come from three places *(test-drive 1)*:
   - **the local stack**: `eval "$(npx --no-install supabase status -o env | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL)=')"`, then export `NEXT_PUBLIC_SUPABASE_URL`=API_URL, `NEXT_PUBLIC_SUPABASE_ANON_KEY`=ANON_KEY, `SUPABASE_SERVICE_ROLE_KEY`=SERVICE_ROLE_KEY (server-only, never `NEXT_PUBLIC_`), `SUPABASE_DB_URL`=DB_URL;
   - **CI's synthetic constants**, copied from `ci.yml`: `CARD_PEPPER`, `CARD_EMAIL_DOMAIN`, `CERT_SECRET_KEY_V1` (the certificate keyring is versioned and additive: never delete a version). They are **not** stack values;
   - **the app's own**: `NEXT_PUBLIC_APP_URL` (CI uses port 3999), `PINTAR_BUILD_SHA`, `PINTAR_SMTP_*` (the Mailpit sink) and `SELFTEST_APP_PORT`.

   **Real values are entered by the owner only** (CLAUDE.md). Never commit `supabase/config.toml`.
3. **The machine before the code:** `scripts/dev/siap.sh` prints READY or one named cause (`INFRA disk|runtime|image|registry|stack|port`; `--tanpa-pulih` reports the first cause and changes nothing). It recovers what it can: the Docker daemons, a missing image pulled by its digest in `scripts/dev/images.lock` (with backoff), the Supabase stack, the Mailpit mail sink, and a leaked app server on :3999. The stack starts without the services PINTAR doesn't use (the `EXCLUDE` list in `siap.sh`). *(Worked as written.)*
   - **A fresh container has no images** *(2 Dec)*. The stack needs the six images in `images.lock`: `supabase/postgres:17.6.1.167`, `supabase/gotrue:v2.196.0`, `postgrest/postgrest:v16.2`, `supabase/storage-api:v1.72.1`, `kong:2.8.1`, `axllent/mailpit:v1.31.3`. The Supabase CLI pulls from `public.ecr.aws`, then `ghcr.io`, then Docker Hub. In a cloud session the first two download their layers from hosts that the environment's network policy must allow: **`d2glxqk2uabbnd.cloudfront.net`** (ECR's CDN) and **`pkg-containers.githubusercontent.com`** (GHCR's blobs). Without them only Docker Hub is left, and it rate-limits. Seen on 2 Dec: postgres, gotrue, postgrest and mailpit pulled; kong and storage-api failed with «429 Too Many Requests» and «agent proxy: no rule or network setting allows this host».
   - **On a 429**, `siap.sh` reports `INFRA registry`. Wait and retry **once** by digest; do not loop. If it still fails, the owner allows the two hosts in the repository's cloud environment (Network access, Allowed domains). Some running sessions can switch their network to that environment with the owner's approval (network only, the machine kept); where the session refuses it (as this one did on 2 Dec: «cannot be moved to another environment while it runs»), the change takes effect in a new session. Never edit the shared Default environment for a repository's need.
   - **After the stack is up, reset the database:** `npx --no-install supabase db reset --local`. `siap.sh` starts the stack but never resets it *(test-drive 2)*.
4. **The inner loop (optional locally):** `npm run db:golden` once (a migrated, seeded baseline named by a fingerprint of the migrations, seeds and shape), then `npm run db:clone -- scratch` for a disposable database in about half a second. **It needs a separate superuser Postgres with pg_cron at `PINTAR_PG`** (default `localhost:55432`); without it step 4 fails (Connection refused on 55432; pointed at the stack's own database, a superuser error: «"supabase_auth_admin" role memberships are reserved, only superusers can grant them»). `golden-db.sh` names the pg_cron settings only when the server is reachable and they are missing *(test-drive 3)*. A failed build leaves a `pintar_golden_<fingerprint>_building` database behind: drop it by hand. The suite does not depend on step 4.
5. **Targeted tests:** `npm run selftest:only -- <ids or 'F04-*'>`. A pattern that names no id fails, so a typo can't look green. **«GREEN» with 0 passed is not a run** *(test-drive 4)*: without the environment of step 2, every db row becomes a justified skip and the runner still prints GREEN («0 passed … 9 justified skips … GREEN»). Read the counts: with the environment and the reset, `F01-T0*` passes 23 and `F01-R01` 24.
6. **Red first:** write the test, show it failing on the parent commit with the failing assertion quoted, then fix. Commit the red test and its fix together on the branch; never leave a red-first test committed without its fix.
7. **The local candidate:** `scripts/dev/preflight.sh` runs lint, typecheck, build identity, the full suite, plants and red cases under a heartbeat (about 75 min). It reads the stack's values and sets CI's synthetic constants itself. Every row is PASS, FAIL or INFRA: any FAIL is RED; INFRA with no FAIL is VOID (not evidence either way). Runs are kept under `$HOME/pintar-preflight/`. `npm run selftest:local` passes `--accept-justified-skips`; CI never does. Locally one row is always a justified skip: **F01-R04**, which reads CI's upstream job results (`SELFTEST_CI_UPSTREAM`), so the strict `npm run selftest` can only be green in CI. On `3db85b82`: 1,535 passed, 0 failed, 1 justified skip; plants 195/195; red cases PASS. *(Run GREEN by the audit builder on main `3db85b82`, DEV-SETUP §6. Its first step, `bersih.sh`, refuses a checkout under the temp folder; harmless, it only skips the cleanup.)*
8. **Plants:** `npm run plants -- run --gate=<gate> --db-url=<the stack's DB_URL>`. Without `--db-url` (or `$PINTAR_PLANT_DB_URL`, `$DB_URL`, `$SUPABASE_DB_URL`) it stops: «plants: no database url» *(test-drive 5)*. Each plant must prove the mutation landed, its named test went red for the declared reason, and the rollback restored everything.
9. **Before building a surface:** `npm run preflight:rpc -- --db-url=… --rpc=<name>` checks the actor → RPC → argument → governed source chain against `client_rpc_registry`. *(Worked as written.)*
10. **Building and serving the app** *(test-drive 6)*: `NEXT_PUBLIC_*` is baked in at build time, so export step 2's environment **before** `npm run build`, with the stack up. A build made with the stack down returns 500. Before any app test, check that nothing holds :3999: a stale `next-server` left by an earlier `next start` answers in place of the build under test and voids the run (seen 1 Dec: AR-C's r23 app stage). Stop it by its pid (`pgrep -af next-server`), not by a `next start` pattern, which does not match the server's process name.
11. **Journeys:** the release crawler is `audit/crawl.mjs` (with its siblings in `audit/`). CI runs it in `audit-journeys.yml`, dispatched with the candidate's full 40-character sha; never a branch name. **By hand, locally, it needs more** *(test-drive 7; DEV-SETUP §9a, run GREEN on main `3db85b82`)*:
    - `supabase/config.toml` edited for the crawl (`site_url` and `additional_redirect_urls` to `http://127.0.0.1:3999`; the first `enable_signup` false). **Never commit it**; restore with `git checkout supabase/config.toml`;
    - `siap.sh`'s Mailpit removed first (`docker rm -f mailpit`), the stack restarted **with** Mailpit, then the reset; and a second Mailpit for the app (`pintar-mailpit`, 54335/54334);
    - the workflow's synthetic build environment (`PINTAR_SMTP_PORT` 54335);
    - `npm install` and the Playwright browser in `audit/`. In a cloud session, link the preinstalled Playwright instead (`mkdir -p node_modules && ln -s "$(npm root -g)/playwright" node_modules/playwright`); that runs 1.63.0, not the pinned 1.55.0;
    - `APP_URL`, `APP_DIR` and `OUT_DIR`;
    - afterwards: stop the app, remove `pintar-mailpit`, remove the untracked `audit/node_modules` link, restore `config.toml`, `supabase stop`, `siap.sh`.

    The ruling-79 set (J1–J12, A1/A2 and the synthetic world) is separate and lives on `claude/audit-79-world`; load its world only into the local stack (`audit/dunia/muat.sh`, which refuses any other database) and never commit it to a code branch.
12. **Remote:** push, then read ci and journeys on the exact sha from the API. Quote the `conclusion` and the time you read it.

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
