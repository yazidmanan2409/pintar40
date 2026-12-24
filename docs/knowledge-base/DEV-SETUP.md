# Developer setup from zero

> ~~**SUPERSEDED, NOT FOR CONSOLIDATION (Bob 15:12Z).** Second Eye's F page on `claude/kb-next3` (`a9610437`) is the page; this draft is kept only as a record. What it adds that F lacks is listed in `audit/79/F-UJI-JALAN.md` (§ What F §2 needs).~~ **Struck (Bob 15:18Z, the messages crossed): this page IS the setup runbook, taken onto `claude/kb-next3` (`cae4c9a8`); F §2 points here. Only the F draft beside it is superseded.**

> **Corrections applied 16 Dec (Pete), from the setup test drive of 7 Dec** (`claude/kb-gap2-testdrive` `faf8607a`, `docs/knowledge-base/gap2/TEST-DRIVE-2026-12-07.md`; a run of this page from zero by a new engineer on main `f0a03fd0`: 36 steps, 28 green, 5 red, 3 not run). Its 15 proposals are applied below where the repository still supports them (checked at main `666a6336`): shallow clones, the exported stack variables, `npm run preflight` as the shortest route, the strict-suite limit, the reset before a whole-manifest run, the `selftest:db` verdict, `db:golden`, the skip count, the crawl's four variables, detached `next start`, the counts and the dead-daemon note. **What is still not proved:** a run of the corrected page from zero by a fresh reader on the closing commit (see [COLD-TAKEOVER](COLD-TAKEOVER.md)). TO VERIFY: Second Eye, each correction against the scripts.

> **Currency note (Pete, 14 Dec, main `407c5eed`; the checked items are unchanged at `1c3d6829` apart from the migration count).** Re-checked against the repository: Node 22 (`ci.yml` `NODE_VERSION`), the Supabase CLI as a devDependency (`^2.117.0`), the `siap.sh` options and its disk minimum, and the variable names in `.env.example`. **Still true as written. Not re-checked:** the run results below (1 Dec, `e9567c40`), the test counts, and the 1 Dec corrections' application (F §2). **New since this page was written:** `npm run preflight` (`scripts/dev/preflight.sh`) mirrors CI locally and is run before every push; see F · Development §2a. **Setup from zero has not been re-run green by a fresh session** (GAPS). TO VERIFY: Second Eye.

**Owner: Second Eye (accuracy); drafted by Z-UX, 1 Dec 2026, against main `e9567c40`.** It fills INVENTORY §3 gap 2. It points to `scripts/dev/README.md` (the dev loop) and, for the journeys, to `audit/79/MENJALANKAN.md` on `claude/audit-79-world`; it adds only what neither covers. **Nothing here touches staging or production, and no value of any key appears here: names only.**

Each step says whether it was **run here** (a cloud session container, Linux, 1 Dec 15:0xZ, on `e9567c40`) or **not run here**.

## 1 · Prerequisites

| Need | Why, and where it is pinned | Run here? |
|---|---|---|
| Git, bash | the scripts are bash | run here |
| **Node 22** and npm | CI's `NODE_VERSION: 22` (`.github/workflows/ci.yml`); `npm ci` from `package-lock.json` | run here |
| **Docker** (dockerd and containerd) | the local Supabase stack and the Mailpit sink run as containers | run here |
| **psql** | the `db` runner and `selftest:db` call psql against `SUPABASE_DB_URL` | run here |
| About 10 GB free disk | `siap.sh` refuses below `SIAP_DISK_MIN_GB` (default 10) | run here |
| Playwright with Chromium | only for the journeys (`audit/perjalanan`); not needed for the self-tests | run here (journeys, on `claude/audit-79-world`) |

The Supabase CLI is **not** installed separately: it is a devDependency (`supabase`, pinned to 2.117.0 by the lock file) and is always called as `npx --no-install supabase …`.

## 2 · Clone and install

```bash
git clone <the repository> && cd pintar40
npm ci                 # from the lock file, exactly as CI
npm run prepare        # sets core.hooksPath to .githooks: the pre-commit sensitive scan runs on every commit
```
**A cloud session's checkout may be shallow and may have no `origin/main`.** Before `npm run preflight`, run `git fetch origin main:refs/remotes/origin/main` (or `git fetch --unshallow`); otherwise the forward-only and upgrade steps cannot be evaluated and are reported as not run. `npm ci` already runs `prepare`; the second line is a check, not a second step. `npm` prints an audit summary after `npm ci`; it is not a failure of the install. `prepare`: run here (the hook ran the scan on this page's commit). `npm ci` itself: **not run here**; the checkout used `node_modules` from an earlier install of the same `package-lock.json` as `e9567c40`.

`supabase/config.toml` is in the repository (project `pintar40`, database port 54322, API 54321). **Never commit a local change to it** (CLAUDE.md).

## 3 · The local stack and the mail sink: one command

```bash
scripts/dev/siap.sh            # READY, or one named cause: INFRA disk|runtime|image|registry|stack|port
```
**Dead Docker daemons at the start of a cloud session are normal:** siap.sh restarts them, and the first run takes about two minutes with the image pulls. It does what CI's `.github/actions/local-stack` and «Mailpit sink (BOB-25)» do:
- checks the disk;
- (re)starts containerd and dockerd;
- checks each image against `scripts/dev/images.lock`, and pulls a missing one by digest;
- runs `supabase start -x studio,imgproxy,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta,mailpit`;
- starts Mailpit (SMTP 127.0.0.1:54325, API 127.0.0.1:54324, with chaos on) **as CI does**;
- checks that port 3999 is free.

It never prints a key.

**Run here:** from a dead runtime after a container recycle, `siap.sh` removed the stale sockets and pid files, restarted containerd and dockerd, started the sink, and printed **READY**. `siap.sh --tanpa-pulih` reports the first cause and changes nothing.

Then a clean database (every migration and the synthetic seed), as CI's «Reset database» step:
```bash
npx --no-install supabase db reset --local
```
Run here: «Finished supabase db reset».

## 4 · Environment variables (names only)

The contract is `.env.example` (placeholders only); CI's values are in the `selftest` job's step env in `ci.yml`. **Never put a real value in a file, a commit, a log or a report**: the owner enters every credential personally.

| Name | From |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the local stack: `npx --no-install supabase status -o env` (`API_URL`, `ANON_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | the local stack (`SERVICE_ROLE_KEY`); server-only, never `NEXT_PUBLIC_` |
| `SUPABASE_DB_URL` | the local stack (`DB_URL`) |
| `NEXT_PUBLIC_APP_URL` | the app's own address; CI uses port 3999 |
| `CARD_PEPPER`, `CARD_EMAIL_DOMAIN`, `CERT_SECRET_KEY_V1` | **locally: CI's synthetic constants, as written in `ci.yml`'s `selftest` step** (they exist for one job and sign nothing real). Never the deployed values |
| `PINTAR_SMTP_HOST`, `PINTAR_SMTP_PORT`, `PINTAR_SMTP_USER`, `PINTAR_SMTP_PASSWORD` | the Mailpit sink, as in `ci.yml`; the sink accepts any login, on loopback only |
| `SELFTEST_APP_PORT` | the port the self-test runner starts the app on (3999) |
| `PINTAR_BUILD_SHA` | optional locally; CI sets the commit |

Read the stack's values into your shell and never echo them. **The names the stack prints are not the names the code reads, and unexported shell variables are invisible to child processes**, so map and export them:
```bash
eval "$(npx --no-install supabase status -o env | grep -E '^(API_URL|ANON_KEY|SERVICE_ROLE_KEY|DB_URL)=')"
export NEXT_PUBLIC_SUPABASE_URL="$API_URL" NEXT_PUBLIC_SUPABASE_ANON_KEY="$ANON_KEY" \
       SUPABASE_URL="$API_URL" SUPABASE_ANON_KEY="$ANON_KEY" \
       SUPABASE_SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" SUPABASE_DB_URL="$DB_URL"
```
The synthetic constants and the mail settings already live in `scripts/dev/preflight.sh` (the `export CARD_PEPPER=…` and `NEXT_PUBLIC_APP_URL` lines), which is the one place to copy them from. **`npm run preflight` sets its own environment and resets the database itself; it needs nothing from this section.** It is the shortest route from §3 to a full answer.

## 5 · Building: the order matters

**The `NEXT_PUBLIC_*` values are baked into the build.** So:
1. start the stack;
2. export the env;
3. then build.

A build made while the stack was down serves 500 («URL and Key are required») until rebuilt.

The self-test runner **builds the app itself** with the env it is given, and records and checks the bundle's fingerprint (`selftest/build-identity.ts`). Don't build separately for the self-tests.

To run the app by hand:
```bash
npm run build
npx next start -p 3999 -H 127.0.0.1
```
To restart it, stop `next-server` (not only `next start`); `siap.sh` stops a leaked one. This was **run here**, on `claude/audit-79-world`'s recipe.

## 6 · Running each suite

| What | Command | Run here? |
|---|---|---|
| one or more ids, or a suite pattern | `npm run selftest:only -- 'F01-T0*'` (runs every suite that owns the ids) | **run here**: 15:05:57–15:06:13Z, 23 passed, 0 failed, 0 skipped, GREEN |
| one app id | `npm run selftest:only -- F01-R01`, with §4's env | **run here**: 15:07:06–15:07:55Z, the runner built the bundle (fingerprint recorded), 24 passed, GREEN |
| the whole manifest, local | `npm run selftest:local` (accepts justified skips). **Reset the database first** (`npx --no-install supabase db reset --local`): `F37-R05` once died in a deadlock on an unreset database and did not recur on a reset one (7 Dec; a test-reliability item, not an exception) | not run here on 1 Dec; **run 7 Dec on `f0a03fd0`**: 1632 passed, 1 failed (`F37-R05`, as above), 1 justified skip |
| the whole manifest, strict (as CI) | `npm run selftest`. **It cannot be green on a laptop:** `F01-R04` needs the `ci` facility, which exists only in a CI run. The local whole-manifest answer is `selftest:local` or the suite step of `npm run preflight` | **run 7 Dec**: 1633 passed, 0 failed, 1 skipped (`F01-R04`), RED by design |
| the db functions | `npm run selftest:db`. **It prints a psql table with no verdict line:** count the `t` and `f` in the result column (all must be `t`) | **run 7 Dec**: 187 rows, all `t` |
| plants | `npm run plants -- list`, then `run --gate=<gate> --db-url=…`. **Without `--db-url` (or `$PINTAR_PLANT_DB_URL`, `$DB_URL`, `$SUPABASE_DB_URL`) it stops: «plants: no database url»** | **run here**: `--gate=db-bob12-gates bob12-1 --db-url=<stack DB_URL>`, 15:16:55–15:16:59Z, «1/1 plant(s) proved their gate» |
| the whole local candidate (for investigating failures, environment-specific behaviour or a specific acceptance requirement; **before a push, the required local static checks and, for the full suite, the complete PR CI, are enough under the owner's 16 Dec amendment, ACTIVE-GOVERNANCE §4; see [F · Development](F-dev-verification.md)**) | `npm run preflight` (`scripts/dev/preflight.sh`): GREEN, RED or VOID, under a heartbeat. **Read the last line, never the rows.** Its suite step accepts justified skips, so it is not CI's strict run. A step that did not run is reported NOT RUN and is never a PASS (fixed since 7 Dec; before that a shallow clone printed PASS rows) | **run 7 Dec on `f0a03fd0`** (73 minutes): suite 1633/0/0 plus 1 justified skip, plants 195/195, red cases 11/11 |
| lint, types | `npm run lint`, `npm run typecheck` | not run here |
| the sensitive scan | `npm run guard:scan` | runs on every commit through the hook |

A faster inner loop is the golden database: `npm run db:golden`, then `db:clone`. **It needs its own superuser Postgres with pg_cron on `PINTAR_PG`** (default `localhost:55432`), as `scripts/dev/README.md` says. **No recipe for that server is written down, so treat `db:golden` as unavailable in a cloud session**; the stack, `supabase db reset --local` and `npm run selftest:only` are the inner loop there (the 7 Dec run failed `db:golden` with «connection refused» on 55432).

**Not run here, and why (tried 15:14Z):** `golden-db.sh` builds on its own server, `PINTAR_PG` (default `postgresql://postgres@localhost:55432`), not on the stack. With nothing on 55432: «Connection refused». Pointed at the stack's database: «"supabase_auth_admin" role memberships are reserved, only superusers can grant them». It needs a separate **superuser** Postgres with pg_cron preloaded and `cron.database_name` set, which this container doesn't have. The stack plus `supabase db reset --local` (§3) is the route that works here. A failed build leaves `pintar_golden_<fp>_building` behind; drop it.

## 7 · Known exclusions

- **«GREEN» with «0 passed» is not a run.** Without `SUPABASE_DB_URL` exported, every db row becomes a justified skip and `selftest:only` still prints GREEN. Seen here, 15:14:48Z: «0 passed, 0 failed, 0 skipped, 9 justified skips accepted (local only) … → GREEN». Read the counts, not only the word.

- **The strict suite has no skips.** CI never passes `--accept-justified-skips`. Locally, `selftest:local` accepts rows that carry a `skip_justification` (268 at `f0a03fd0`). Most need a reachable Postgres, so **with the stack and Mailpit up only `F01-R04` is skipped.**
- **The mail-sink tests** (22) skip without Mailpit. `siap.sh` starts it.
- **Never run the self-tests or plants on a database holding the audit world.** `scripts/dev/titik-lokal.mjs` refuses it. Run `supabase db reset --local` first.
- **Never skip, disable or quarantine a test or plant to get green** (CLAUDE.md).

**Traps found while building AR-D (7 Dec), OBSERVATION by the outgoing Second Eye session, not yet reviewed by Bob:**

- **A full local run needs two constants.** `SUPABASE_DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres` and `CARD_PEPPER` set to CI's synthetic value (as written in `ci.yml`'s `selftest` step). Without `CARD_PEPPER`, `BOB26-K01` fails for that reason alone (it passes alone with it set).
- **`DR-S14` and `DR-D02` need the storage service,** which the local stack in this container does not run. They are red locally and green in CI; read them as «CI only», and name them in the run's report so nobody calls the run green or red by the word alone.
- **Order dependence on a used database.** After an earlier run, or after a killed one, `L1F4-K05`, `L1F4-K09` and `L1F4-R01` can be red on the same code that is green on a fresh database (K05's cause is in `docs/post-4.1/ar79/ar-d/ARD-BUILD.md`; K09 and R01 were seen red on a database that two killed runs had used, and green after `supabase db reset --local`: 1492 passed, only the two storage rows red). So: reset before a **decisive** full run, and treat a red on a used database as unproven until it is reproduced on a fresh one.
- **One runner at a time, and do not edit `src/` or `selftest/` during a full run.** Two runners on one database corrupt each other's fixtures, and the runner builds and fingerprints the bundle (§5), so an edit mid-run makes the run's result about a tree that no longer exists. A full run takes about 9 to 10 minutes.
- **A killed run can print «done».** If a wrapper writes a done marker after `pkill`, the marker is the wrapper's, not the suite's. Trust only the suite's own exit line and its count line.
- **The database that is simply down looks like hundreds of reds.** After the container has idled, a run against a dead Postgres on 54322 fails every db row with «Is the server running on that host and accepting TCP/IP connections?» (for example `D2R-*`, `R1-*`: «fable01.sql definition failed»). That is the machine (§8), not the code: restart dockerd (`siap.sh`, or detached `setsid nohup dockerd`), wait for `pg_isready`, run again.
- **`selftest:build-identity` is its own CI step and is not part of `selftest/run.ts`.** `ci.yml`'s install job runs it before the build; a full `run.ts` does not. `preflight.sh` runs it (F · §1.7); a hand-run list of «full suite, lint, typecheck» does not, and missed it on PR #53: `ci` run 47768009872 on `ee51e051` was red in «install · lint · typecheck · build» because a selftest file's directory walker skipped `.next` with `if (n === ".next") continue` (`build-identity.check.ts`: «no selftest file reaches .next except through compiledBundle()»). The guard exempts a walker only when it is written as `new Set([...])` (or `e.name === ".next"` / `IGNORED`; see `walkSkip` in the check), so a skip list is a `Set`: `const LEWATI = new Set(["node_modules", ".next", ".git"])`. Fixed in `bd91d359` (test file only, +2/−1). Before any push: `npm run -s selftest:build-identity`.

## 8 · When Docker or the ports misbehave

| Symptom | What to do |
|---|---|
| `Cannot connect to the Docker daemon`, or the container was recycled | `scripts/dev/siap.sh`: it restarts the runtime and the stack. **Run here, after a real recycle at 15:01Z:** READY. A run that was in progress is VOID; start it again |
| a dockerd you started by hand dies when your shell ends | start it detached (`setsid nohup dockerd …`), or let `siap.sh` do it. Seen here |
| `INFRA port` (3999 held) | `siap.sh` stops a leaked app server of yours; anything else is named and left alone |
| 500 «URL and Key are required» | rebuild with the stack up (§5) |
| CI: port 54322 «address already in use» (CI-W54322) | infrastructure: **one re-run at most**, only if the job died before any test body (F · §6) |
| disk full | `scripts/dev/bersih.sh` (dry run), then `--hapus`. It never removes `docs/`, evidence or the checkout |

## 9 · The journeys and the synthetic world

These live on `claude/audit-79-world` until KB-D's move is approved. Follow **`audit/79/MENJALANKAN.md` there**, from step 1. It reuses everything above, and adds Mailpit, the build env for port 3999, `audit/dunia/muat.sh`, the J1–J12 harnesses and the A1/A2 assertions.

### 9a · The release crawl (`audit/crawl.mjs`, CI's `audit-journeys.yml` job A) by hand, locally

> **Standing: OBSERVATION** (the audit builder, run on main 3db85b82, 1 Dec). Carried here from `claude/audit-79-world` in the 7 Dec consolidation, which closes the «§9a notes» gap. Since 7 Dec, siap.sh pulls images by the lock's digest (C2/C3, Sharon MET a39101d3), so re-confirm steps 2–4 in the gap-2 re-run from zero.

**Run here: GREEN.** Main `3db85b82`, 20:23–20:39Z, `crawl.mjs` exit 0: 14 personas in three seeded schools, every one with **broken=0**. axe: 54 screens clean, could not run on 0. Two recorded refusals, both a teacher on `/mengajar/<class>/siapa` («Halaman ini belum tersedia untuk akun Anda»); they are recorded, not judged, and the crawl stays green.

The workflow's steps, and what a local machine needs that CI doesn't (each one met here):
1. In your checkout's `supabase/config.toml` **only, never committed**: `site_url` and `additional_redirect_urls` to `http://127.0.0.1:3999`, and the first `enable_signup = true` set to `false` (the workflow's sed lines). Restore it afterwards with `git checkout supabase/config.toml`.
2. **Locally, first remove `siap.sh`'s Mailpit** (`docker rm -f mailpit`). It holds 54324/54325, which the workflow's stack start wants for its own mail service. A CI runner has none, so it never meets this; seen here as «supabase start» failing.
3. `supabase stop`, then `supabase start -x studio,imgproxy,realtime,edge-runtime,logflare,vector,supavisor,postgres-meta` (Mailpit NOT excluded), then `supabase db reset --local`. This start pulls the stack's own Mailpit image by tag, which `scripts/dev/images.lock` does not pin; a registry rate limit seen on 7 Dec cleared on retry.
4. The app's own sink: `docker run -d --name pintar-mailpit -p 127.0.0.1:54335:1025 -p 127.0.0.1:54334:8025 axllent/mailpit:v1.31.3 …` (the workflow's line).
5. Export the build env exactly as the workflow's «Build and start the release» step does (names in §4; `PINTAR_SMTP_PORT` is **54335** here). Then `npm run build` and `npx next start -p 3999 -H 127.0.0.1`, **detached (`setsid nohup … &`)** so it outlives the shell.
6. **`crawl.mjs` itself reads `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_DB_URL`** (the workflow sets them; export them from §4 or the crawl stops at once with «Your project's URL and Key are required»). `cd audit`, then `APP_URL=http://127.0.0.1:3999 APP_DIR=<the checkout> OUT_DIR=<somewhere> node crawl.mjs`. **CI runs `npm install` in `audit/` (playwright 1.55.0, axe-core) and `npx playwright install`.** Where a second Playwright may not be installed (a cloud session), link the preinstalled one: `mkdir -p node_modules && ln -s "$(npm root -g)/playwright" node_modules/playwright`. ES module imports don't search the global folder, so without the link it stops at `ERR_MODULE_NOT_FOUND: Cannot find package 'playwright'`. Here that ran Playwright **1.63.0, not the pinned 1.55.0**; axe-core resolves from the app's own `node_modules`.
7. Afterwards: stop the app, `docker rm -f pintar-mailpit`, restore `config.toml`, `supabase stop`, then `scripts/dev/siap.sh` (READY again).

## 10 · What a full run checks (for reading a result)

**The self-tests**, as counted at `f0a03fd0` on 7 Dec (`selftest/manifest.json`, 1,634 ids; **recount from the manifest at the commit you are on, the numbers grow with every unit**):

| Runner | What it reads | Ids |
|---|---|---|
| `static` | the repository and the production build | 969 |
| `db` | `selftest/db/*.sql` against `SUPABASE_DB_URL` (build records call a full db run «the sweep») | 531 |
| `app` | black-box HTTP against the production-mode app, with real persona JWTs | 134 |

268 ids carry a `skip_justification` (at `f0a03fd0`). CI never accepts them. The 22 mail-sink tests need Mailpit up.

**CI's jobs** (`.github/workflows/ci.yml`), by the name the API gives:
- `proof · runners free, code not already proven`
- `install · lint · typecheck · build`
- `migrations · clean database + seed`
- `migrations · previous schema → HEAD (upgrade path)`
- `red case · <group>`
- `baseline · frozen documents are what they say they are`
- `guard · no sensitive values anywhere in the tree`
- `selftest contract (strict, local stack)`
- **`verdict · green only when every job ran and succeeded`**: the required check. Any skipped, failed or cancelled job fails it

Quote a run only from the API's `conclusion`, with the time you read it.
