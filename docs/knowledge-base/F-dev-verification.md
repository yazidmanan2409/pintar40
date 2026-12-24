# F · Development and verification runbook

**Owner: Second Eye** (journeys: the audit builder). This page is an index and a route through the tools. Where it and a named record differ, the record governs. **Nothing here authorises a merge, a staging promotion or any production change** (see G · Release).

> **Before you start a unit, read the entry conditions in [B · Governance §2b](B-governance.md):** one full-suite result on the tree S2 freezes (the preflight's own line counts); a freshness check and a «unit-rN @ sha» pin on every assignment and verdict; no «[skip ci]» on a pull request's head commit; no mutual waiting, and a measure counts as delivered only when the builder confirms it. A step that skips one does not count.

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

> **Use [DEV-SETUP.md](DEV-SETUP.md): it is the setup runbook, with run evidence** (the audit builder, `claude/audit-79-world` `9a800198`). This section is a summary.
>
> **⚠ This summary was test-driven on 1 Dec and is NOT yet sufficient as written.** The audit builder followed this section exactly, in a fresh worktree of main `e9567c40` (record: `audit/79/F-UJI-JALAN.md` on `claude/audit-79-world`, `372f6d32`). Until the steps below are amended and re-run, **apply these corrections**:
> 1. **Step 2, the environment:**
>    - get the stack's values with `npx --no-install supabase status -o env` and export them;
>    - `CARD_PEPPER`, `CARD_EMAIL_DOMAIN` and `CERT_SECRET_KEY_V1` are **not** stack values: use CI's synthetic constants from `ci.yml`;
>    - `PINTAR_SMTP_*` and `SELFTEST_APP_PORT` are also needed.
> 2. **After step 3, reset the database:** run `supabase db reset --local`. `siap.sh` starts the stack but never resets it.
> 3. **Step 4 (`db:golden`) needs a separate superuser Postgres with pg_cron at `PINTAR_PG`** (default `localhost:55432`). Without it, step 4 fails, so treat it as optional.
> 4. **«GREEN» with 0 passed is NOT a run.** Without the environment, step 5 reports «0 passed … 9 justified skips … GREEN». Count the passed tests: with the environment and the reset, `F01-T0*` passed 23 and `F01-R01` passed 24.
> 5. **Step 8:** `plants` needs `--db-url`.
> 6. **The build:** `NEXT_PUBLIC_*` is baked in at build time. A build made with the stack down returns 500, and a stale `next-server` can hold `:3999`.
> 7. **Step 10 (journeys) needs more than is written:**
>    - edits to `supabase/config.toml` (never commit them);
>    - a second Mailpit;
>    - the synthetic build env;
>    - `npm install` and the Playwright browser in `audit/`;
>    - `APP_URL`, `APP_DIR` and `OUT_DIR`.
>
>    The ruling 79 set (J1–J12, A1/A2 and the synthetic world) is separate, and lives on `claude/audit-79-world`.
>
> **Worked as written:** steps 1, 3 and 9. **Not yet run:** step 7 (about 75 min) and step 10. Amendment and re-run: Second Eye and the audit builder.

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
    - **OBSERVATION (outgoing Second Eye session, 7 Dec; AR-D, PR #53):** opening a PR starts `ci` by itself (`pull_request`), so do not also dispatch it; `audit-journeys.yml` is `workflow_dispatch` only, with the required input `ref` (the exact 40-character sha) and `plant` (`none` for acceptance). A run on an earlier sha does not count: when a fix changes the head, even a test-file-only one, the acceptance reads the runs on the new head (PR #53: `ee51e051` journeys were green, and the frozen head `bd91d359` was read from its own `ci` and journeys runs).
    - **The `gh api` trap:** `gh api -f k=v` with no `-X GET` turns a list call into a POST (a 422 «base wasn't supplied» on a PR list). Use `gh api -X GET path -f k=v`. GraphQL and the `gh pr` family are refused in the cloud sessions; REST only.
    - **A push to an `ar79/*` branch can be refused by the session's permission classifier** until the owner allows it. Say so, keep the commit local and unchanged, and ask; do not look for another route (7 Dec: the owner allowed `bd91d359`).

## 2a · What changed since 7 Dec (TO VERIFY: Second Eye)

- **`npm run preflight`** (`scripts/dev/preflight.sh`, PR #54) is the local mirror of CI. **Push only after it passes, quoting its last line with the head** (standard practice, owner 7 Dec). **Amended 16 Dec: see the next paragraph.**

**Push rule (owner, 16 Dec):** see ACTIVE-GOVERNANCE §4, «Verification before push and before merge»; the rule takes effect for a unit once Second Eye and Sharon have confirmed coverage equivalence. Its database half also runs in CI.
- **Acceptance walks carry guards:** a walk prints STALE when the remote head moves and exits 4 on VOID or STALE, so an out-of-date commit is never mistaken for acceptance.
- **`audit-journeys.yml` audits the version given as input;** confirm `RELEASE_SHA` in its log before citing it.
- **A job is re-run once, and only if it died before any test body ran;** diagnose a repeated failure first (J · Lessons 6, 18). The CI proof-reuse gate was repaired in #80 (14 Dec).
- **The 1 Dec test-drive corrections above** have not been confirmed applied (see DEV-SETUP and GAPS).
- **The pre-run check** (22 Dec, `scripts/dev/periksa-awal.mjs`, PR #155, merged): every runner that reads the database asks it before the first row. A broken test world is refused with exit 3, `PRE-RUN CHECK: VOID` and one line per fault with its remedy; no PASS or FAIL row is produced. **A VOID run is never evidence.** It reads only, repairs nothing and has no skip switch. It covers: database up and the right one, migrations as in the repository, nothing written since the reset, app port and stuck sessions, services and needed variables, readable answers, and one run at a time on a database. **Limits:** rows only deleted, sequences that advanced and role settings are not detected; a targeted run (`--only` or a pattern) prints what was written since the reset and goes on, and **is never acceptance evidence for a head**. **One follow-up is open, for S4:** `runDb` still loads the suites’ definitions when no database test was picked, so a targeted run of static tests with a database set can fail red; it cannot pass falsely.

## 3 · Known infrastructure faults and their handling (gap 5)

The live record is `docs/post-4.1/AUDIT-79-COMMON-CAUSES.md`; HANDOVER §5 carries the short form.

| Fault | What it is | Handling |
|---|---|---|
| **CI-W54322** | In CI, the local stack can't bind host port 54322 («address already in use»). The stack's ports 54320–54329 lie in Linux's ephemeral range; `.github/actions/local-stack/action.yml` and `audit-journeys.yml` reserve them (`net.ipv4.ip_local_reserved_ports`). It has recurred (26 Nov, 30 Nov twice, 8 Dec, 10 Dec, 16 Dec: six occurrences read in full), always in a red-case database job, cause **not established, still OPEN**. **16 Dec 03:22Z:** ci run 49708654286 (PR #89, M1), job «red case · db · tour r1 fable05 bob12 bob03», «failed to bind host port 0.0.0.0:54322/tcp: address already in use», twice in the job's own retry, before any test body ran; handled by the one re-run. **Read-only findings** (`ar79/ci-reliability`, 16 Dec): about 3 port failures in 564 red-case database jobs; the diagnostics show no listener and no container, and the retry fails too; the hypothesis, **not shown**, is a connected socket on port 54322 that a listening-socket check cannot see, with the reservation set late and never read back. **CI-T2** (owner-approved; PR #91, merged `666a6336` on 16 Dec) adds **a diagnostic** (the port sockets are printed when a stack start fails) and **a preventive reservation** (ports 54320–54329 appended to the reserved range as the first step of the 11 jobs that start a stack, read back); it is **not a root-cause fix**, later passes do not close the fault, and it stays open until a diagnostic shows what holds the port. A per-test timing artifact, `selftest-timing`, is kept for 30 days as the baseline for rationalisation. **Check this table before classifying an infrastructure failure** (a truncated log line hid this occurrence at first) | One re-run, only when the job died before any test body ran. A second failure is real. Never call it a flake without that evidence |
| **A registry refusing an image pull** | A job dies in setup before any test body («toomanyrequests», «authentication required»), seen 17 Dec when Docker Hub refused the Mailpit sink | A runner fault before a test body: one re-run is allowed. The durable fix was CI-T3 (#95): the sink is pulled from GHCR, pinned by the digest in `scripts/dev/images.lock`. The Supabase stack images still come from their own registry, so the class can recur |
| **A recycled cloud container** | A local run is cut off mid-way | The run is void. Run it again; never count a run that didn't finish |
| **A local machine fault mid-run** | Disk, Docker or the database lost | `preflight.sh` reports INFRA with the signal, and the run is VOID, not RED. Fix the machine (`siap.sh`) and rerun |

## 4 · Gaps (named, not filled)

- **No one-command local journey run.** `preflight.sh` covers lint through red cases, and the selftest includes the app-runner tests. The journeys follow the steps of `audit-journeys.yml` by hand: start the stack, build and start the app on :3999, then run `node crawl.mjs` in `audit/`.
- **CI-W54322's root cause** is open (above).
- **The selftest job's time limit** was 30 minutes and the suite had grown to within a few minutes of it: on 16 Dec main ci on the K1 merge was cancelled at the limit with every test still running (tests ran, so no re-run). The owner approved raising it to 45 (CI-T1, PR #90, merged as `901a6647`). Main ci on the M1 merge (run 49717493288) was cancelled at the old limit too. The measured runtimes and the proposals for per-test timing are in Second Eye's findings (`ar79/ci-reliability`).
