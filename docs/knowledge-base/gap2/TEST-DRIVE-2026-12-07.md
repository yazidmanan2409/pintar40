# Gap 2 test drive: DEV-SETUP.md from zero, 7 Dec 2026

**Standing: OBSERVATION** (a test-drive record, not a decision). DEV-SETUP.md is not edited here: each correction is listed as a **PROPOSAL** for its owner (Second Eye).

**Who and where.** A new engineer with no earlier conversations. A cloud session container (Linux, 4 CPUs, 15 GB RAM, 58 GB free). Main at `f0a03fd02e202c365a2667683fbd30b446326b99`, checked out on `claude/kb-gap2-testdrive`. Times are UTC, read from `date -u` on the machine.

**Sources used:** `docs/knowledge-base/README.md`, `DEV-SETUP.md`, `F-dev-verification.md`, `scripts/dev/README.md`, and the repository at that sha. **Also needed:** DEV-SETUP §9a from `claude/kb-consolidation-7dec` (PR #56, `719eb7df`). Main's §9 only points to `audit/79/MENJALANKAN.md` on `claude/audit-79-world`, which is outside these sources. Without §9a, the release crawl could not have been run from the knowledge base.

**Nothing touched staging, production or any hosted Supabase project.** No credential was asked for or handled. The only values used are the local stack's own values and CI's synthetic constants, as DEV-SETUP §4 directs; none is written here. `supabase/config.toml` was edited locally for §9a and restored with `git checkout`; it was never committed.

## 1 · Summary

| | Count |
|---|---|
| Steps (rows below) | **36** |
| RUN-GREEN | **28** |
| RUN-RED | **5**: `selftest:local` (`F37-R05`, which did not come back in 2 later full runs); strict `selftest` (`F01-R04` needs CI, expected); `db:golden` (no pg_cron server, as the doc predicts); §9a step 6 as written (green with a labelled workaround); §10's counts (stale) |
| NOT-RUN | **3**: the clone (pre-cloned), §8 (no symptom), §9 (outside the sources; §9a used) |

**The headline counts (real, read from each run's own last line):**

| Run | When (UTC) | Result |
|---|---|---|
| `npm run preflight`, all steps | 10:26:58–11:39:40 (73 min; estimated 113) | **`preflight: PASS (not run: forward-only …; upgrade …: no previous schema reachable: fetch origin/main, or unshallow)`**, exit 0. Suite **1633 passed, 0 failed, 0 skipped, 1 justified skip accepted**; plants **195/195**; red cases **11/11 groups**; heartbeat: 44 lines, every beat READY except one written RESET (11:23:24, during the step's own reset, as H-1 allows) |
| `npm run selftest:local` (the whole manifest, local) | 10:08:26–10:26:40 | **RED: 1632 passed, 1 failed, 0 skipped, 1 justified skip accepted.** Failed: `F37-R05` («Akhiri» died in a deadlock). It passed in preflight's suite (after a forced reset) and in the strict run below |
| `npm run selftest` (strict, as CI), after a reset | 12:04:57–12:22:31 | **RED, by design: 1633 passed, 0 failed, 1 skipped** (`F01-R04`, «facility missing: ci»). `F37-R05` passed |
| `npm run selftest:db` | 10:07:53–10:08:20 | 187 rows, **187 true, 0 false** |
| Release crawl (`audit/crawl.mjs`, §9a) | 11:42:53–12:03:15 | **GREEN**, exit 0: 14 personas, **broken=0** on every one; 2 recorded refusals (EDUCATOR); axe clean on 54 screens, could not run on 0; 485 pages timed, none over 3 s |

## 2 · Per step

| § | Step, as written | Outcome | What happened (time UTC) | Unclear, wrong or missing |
|---|---|---|---|---|
| 1 | Git, bash | RUN-GREEN | git 2.43.0, bash 5.2.21 | |
| 1 | Node 22, npm | RUN-GREEN | node v22.23.5, npm 10.9.9; `ci.yml` `NODE_VERSION: 22` | |
| 1 | Docker (dockerd, containerd) | RUN-GREEN | binaries present (Docker 29.9.3); the daemons were **not running** at start, and siap.sh started them (§3) | The table doesn't say that dead daemons are normal at the start and that siap.sh handles them |
| 1 | psql | RUN-GREEN | psql 16.15 | |
| 1 | ~10 GB free disk | RUN-GREEN | 58.3 GB free (siap: «disk ok») | |
| 1 | Playwright with Chromium | RUN-GREEN | preinstalled globally, **1.63.0** (`audit/package.json` pins 1.55.0) | The version mismatch is named only in PR #56's §9a |
| 2 | `git clone … && cd pintar40` | NOT-RUN | the session container had already cloned it. **The clone is shallow, with no `origin/main` ref** (`git rev-parse origin/main`: unknown revision) | This mattered later: preflight's `forward-only` and `upgrade` steps need `origin/main` or an unshallow clone (§6 below). DEV-SETUP doesn't say so |
| 2 | `npm ci` | RUN-GREEN | 10:00:17, 57 s, exit 0; «8 vulnerabilities (7 moderate, 1 critical)» printed by npm | `npm ci` already runs `prepare` (core.hooksPath was `.githooks` before the next row). F §2 step 1 says so; DEV-SETUP lists them as two steps. Nothing says whether the npm audit line matters |
| 2 | `npm run prepare` | RUN-GREEN | `core.hooksPath` = `.githooks` | |
| 2 | Supabase CLI via `npx --no-install supabase` | RUN-GREEN | `2.117.0`, as pinned | |
| 3 | `scripts/dev/siap.sh` | RUN-GREEN | 10:01:22–10:03:20, **READY**: runtime dead → containerd and dockerd restarted; 6 images pulled by digest; stack started; Mailpit started; port 3999 free | It took 2 min, with the image pulls. Not said |
| 3 | `npx --no-install supabase db reset --local` | RUN-GREEN | 10:03:22–10:04:13, «Finished supabase db reset» | |
| 4 | Read the stack's values: `eval "$(… status -o env \| grep …)"` | RUN-GREEN, **with a gap** | the line works, and prints «Stopped services: […]» on stderr | **It only sets `API_URL`, `ANON_KEY`, `SERVICE_ROLE_KEY` and `DB_URL`, as plain, unexported shell variables.** The table asks for `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_DB_URL` and so on, and child processes see only exported names. The mapping and the `export` had to be worked out |
| 4 | CI's synthetic constants (`CARD_*`, `CERT_SECRET_KEY_V1`), `PINTAR_SMTP_*`, `SELFTEST_APP_PORT`, `NEXT_PUBLIC_APP_URL` | RUN-GREEN, **with a gap** | read from `ci.yml`'s «Build against the local stack and run the whole manifest» step (lines 2136–2157 at this sha) into a mode-600 file in the session's scratch directory, outside the repository; never printed | No line number or snippet. `scripts/dev/preflight.sh` lines 178–185 already export exactly this set, and **preflight sets its own environment** (it needs none from you). DEV-SETUP doesn't say either |
| 5 | Build order: stack, env, then `npm run build`; `npx next start -p 3999 -H 127.0.0.1` | RUN-GREEN | run inside §9a: build 11:42:22, exit 0; app up 11:42:31, `/masuk` 200 | `next start` had to be detached (`setsid nohup`) to outlive the shell. §8 says that for dockerd, not for the app |
| 6 | `npm run selftest:only -- 'F01-T0*'` | RUN-GREEN | 10:04:40–10:04:50: **23 passed, 0 failed, 0 skipped → GREEN** (matches the doc) | |
| 6 | `npm run selftest:only -- F01-R01` with §4's env | RUN-GREEN | 10:04:54–10:05:41: the runner built the bundle (fingerprint `f9bde67ec4cf`, revision `f0a03fd02e20`); **24 passed → GREEN** (matches) | Why one id gives 24 rows (the owning suites report every row) is in `scripts/dev/README.md`, not here |
| 6 | `npm run selftest:local` (the whole manifest, local) | **RUN-RED** | 10:08:26–10:26:40: **1632 passed, 1 failed, 0 skipped, 1 justified skip accepted → RED**. `F37-R05`: «the departure first: «Akhiri» died in a deadlock (… `akhiri_penugasan(uuid,text,text,boolean)` line 44 …)». Skip: `F01-R04`, facility `ci` | Not reproduced: `F37-R05` passed in preflight's suite after a forced reset, and in the strict run below (both after a reset). This run used a database that the targeted runs, the plant and `selftest:db` had already used, with no reset in between. **DEV-SETUP doesn't say to reset before a full manifest run** (§7 asks for it only against the audit world). So: an intermittent concurrency failure, or residue in the world. Not attributed here; reported for Second Eye |
| 6 | `npm run selftest` (strict, as CI) | **RUN-RED** (expected) | after a fresh `db reset`, 12:04:57–12:22:31: **1633 passed, 0 failed, 1 skipped, 0 contract problems → RED**; «SKIPPED F01-R04 facility missing: ci». `F37-R05` PASS | Expected locally: `F01-R04` needs the `ci` facility, which exists only in a CI run, so the strict run can't be GREEN on a laptop. DEV-SETUP doesn't say so |
| 6 | `npm run selftest:db` | RUN-GREEN | 10:07:53–10:08:20: **187 rows, all `t`** | Its output is a psql table with no pass or fail line; you count the `t`/`f` column yourself. Not said |
| 6 | `npm run plants -- list` | RUN-GREEN | lists every plant | |
| 6 | `plants run` without a db url | RUN-GREEN (the documented refusal) | «plants: no database url (--db-url, $PINTAR_PLANT_DB_URL, $DB_URL or $SUPABASE_DB_URL)», as written | |
| 6 | `plants run --gate=db-bob12-gates bob12-1 --db-url=<stack DB_URL>` | RUN-GREEN | 10:05:50–10:05:52: «1/1 plant(s) proved their gate» | |
| 6 | `scripts/dev/preflight.sh` (the full run: `npm run preflight`) | RUN-GREEN, **with 2 steps not run** | 10:26:58–11:39:40, exit 0. Rows: lint PASS (76 s), typecheck, build-identity, build, scan, baseline (25 documents byte-identical), migrations (323, recorded = repository), suite **1633/0/0 + 1 justified skip** (1082 s; «1634 classed; 0 FAIL, 0 INFRA»), plants **195/195** (358 s), red cases **all 11 groups** (2661 s). Last line: `preflight: PASS (not run: forward-only (…); upgrade (…: fetch origin/main, or unshallow))` | (a) The `forward-only` and `upgrade` rows print `PASS … rc=0` while their logs say `NOT RUN`, and SUMMARY.txt says `RUN GREEN`. Only the last line names them. (b) **The suite step accepts justified skips** («accepted (local only)»), though it is labelled as mirroring CI's strict selftest. (c) It took 73 min, against `--ukur`'s estimate of 113 |
| 6 | (workaround, labelled) `git fetch origin main:refs/remotes/origin/main`, then `preflight.sh --langkah=forward-only,upgrade` | RUN-GREEN | 11:39:59–11:40:09: forward-only «323 previously applied migration(s) checked» (base `49399e9d`); upgrade «no migration changed since the base: nothing to upgrade through (as ci.yml)». `preflight: PASS (only the steps asked)` | A finding, not a documented step: DEV-SETUP has no line for this. (Main had moved on to `735eb057`; the merge base is still `f0a03fd`) |
| 6 | `npm run lint`, `npm run typecheck` | RUN-GREEN | 10:05:58–10:07:48: lint «0 errors, 21 warnings»; tsc exit 0 | |
| 6 | `npm run guard:scan` | RUN-GREEN | «0 finding(s) not allowed; 29 allowed by scripts/guard/allowlist.json» | |
| 6 | `npm run db:golden` (the inner loop) | **RUN-RED** (as the doc predicts) | 12:04:01, exit 2: «golden-db: building pintar_golden_2a362e726f05 … psql: error: connection to server at "localhost" (127.0.0.1), port 55432 failed: Connection refused» | Matches the doc's own account: no superuser Postgres with pg_cron in this container. No recipe for one is given, so the inner loop can't be had from the knowledge base alone |
| 7 | «GREEN with 0 passed is not a run» | RUN-GREEN (the claim reproduced) | with `SUPABASE_DB_URL` unset: «0 passed, 0 failed, 0 skipped, 9 justified skips accepted (local only), 0 contract problem(s) → GREEN» | «`selftest:local` accepts the 268 rows»: true of the manifest (268 carry a justification), but **with the stack up only 1 was skipped** (`F01-R04`). It reads as if 268 skip |
| 8 | Docker and port troubleshooting; `bersih.sh` | NOT-RUN (no symptom met) | `bersih.sh` ran inside preflight: «0 removed, 30 kept» | |
| 9 | Follow `audit/79/MENJALANKAN.md` on `claude/audit-79-world` | NOT-RUN | outside this test's sources, and PR #56's §9a covers the release crawl | **Main's runbook has no local crawl procedure** of its own |
| 9a (PR #56) | Steps 1–4: config.toml seds; `docker rm -f mailpit`; `supabase stop` / `start -x …` / `db reset`; the app's own sink on 54335/54334 | RUN-GREEN | 11:40:38–11:42:09. The stack's own Mailpit image (`public.ecr.aws/supabase/mailpit:v1.30.2`) failed at ECR, «error from registry: Data limit exceeded», then came from `ghcr.io` on retry | **That image is not in `scripts/dev/images.lock`** (siap excludes the stack's Mailpit), so the crawl's stack start pulls an unpinned image from a registry siap never checks |
| 9a | Step 5: export the build env, `npm run build`, `next start` | RUN-GREEN | see §5 above | |
| 9a | Step 6: `cd audit`; link the global Playwright; `APP_URL=… APP_DIR=… OUT_DIR=… node crawl.mjs` | **RUN-RED**, then GREEN with a labelled workaround | as written, 11:42:42, exit 1 at once: every persona «Your project's URL and Key are required to create a Supabase client!». **`crawl.mjs` itself reads `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_DB_URL`** (the workflow sets them in `$GITHUB_ENV` at its stack step). With those exported: 11:42:53–12:03:15, **exit 0, 14 personas, broken=0** | §9a step 6 names only `APP_URL`, `APP_DIR` and `OUT_DIR` |
| 9a | Step 7: stop the app, remove the sink, restore config.toml, `supabase stop`, `siap.sh` | RUN-GREEN | 12:03:56: config.toml restored (`git status` clean); siap **READY** | |
| 10 | What a full run checks | RUN-RED (stale) | `selftest/manifest.json` at `f0a03fd` has **1,634 ids: static 969, db 531, app 134**; 268 with a `skip_justification` | The page says **1,536 (874 / 531 / 131) «at `e9567c40`»**. Correct for its sha, wrong for main today |

Totals over the 36 rows: **RUN-GREEN 28, RUN-RED 5, NOT-RUN 3** (as §1). The 28 include the labelled preflight workaround row and the two reproduced claims (the plants refusal, §7).

## 3 · Proposed corrections to DEV-SETUP.md (its owner decides)

1. **PROPOSAL:** §2: say that a cloud session's checkout may be **shallow and without `origin/main`**, and give `git fetch origin main:refs/remotes/origin/main` (or `git fetch --unshallow`) before preflight. Otherwise `forward-only` and `upgrade` are silently not run.
2. **PROPOSAL:** §4: replace the `eval` line with one that **maps and exports** what the table names: `NEXT_PUBLIC_SUPABASE_URL=$API_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`. Point to `scripts/dev/preflight.sh` lines 178–185 as the one place the synthetic constants and SMTP settings already live, rather than asking the reader to copy them out of `ci.yml`.
3. **PROPOSAL:** §6: say that **`npm run preflight` sets its own environment**, resets the database itself and needs nothing from §4. It is the shortest route from §3 to a full answer.
4. **PROPOSAL:** §6: update the preflight row with this run (`PASS`, 73 min, suite 1633/0/0 + 1 justified skip, plants 195/195, red cases 11/11), and say **its suite step accepts justified skips**, so it is not CI's strict run. Also say that a row printed `PASS` can be a `NOT RUN`: **read the last line**.
5. **PROPOSAL:** §6: say that **`npm run selftest` (strict) can't be GREEN locally**: `F01-R04` needs the `ci` facility. The local whole-manifest answer is `selftest:local` or preflight's suite.
6. **PROPOSAL:** §6/§7: **reset the database before a whole-manifest run** (`supabase db reset --local`), not only before using the audit world. Record the unreproduced `F37-R05` deadlock (it failed in 1 of the 3 whole-manifest runs here: the one without a reset first) for Second Eye to judge as intermittent or world residue.
7. **PROPOSAL:** §6: say that `selftest:db` prints a psql table with no verdict line, and that you count the `ok` column (`t`/`f`).
8. **PROPOSAL:** §6 (golden db): either give a recipe for the superuser Postgres with pg_cron on `PINTAR_PG`, or mark `db:golden` plainly as **unavailable in a cloud session**, with the stack and reset as the inner loop.
9. **PROPOSAL:** §7: reword «accepts the 268 rows» to say that 268 carry a justification, and that **with the stack and Mailpit up only `F01-R04` is skipped**.
10. **PROPOSAL:** §9: bring PR #56's §9a onto main (it is the only local crawl procedure the knowledge base has), and in its **step 6 add the four stack variables `crawl.mjs` reads**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`. Without them the crawl stops at once.
11. **PROPOSAL:** §9a step 3: say that the crawl's stack start pulls the stack's own Mailpit image (`supabase/mailpit:v1.30.2`), which **isn't in `images.lock`** and is pulled from ECR or ghcr by tag. Seen here: an ECR «Data limit exceeded», recovered by retry. (Whether to pin it is Sharon's and Second Eye's call.)
12. **PROPOSAL:** §5/§9a: start `next start` detached (`setsid nohup … &`), as §8 already advises for dockerd.
13. **PROPOSAL:** §10: refresh the counts for main (**1,634 ids: static 969, db 531, app 134**), or make the table say which sha it describes and how to recount it (`selftest/manifest.json`).
14. **PROPOSAL:** §1/§3: say that dead Docker daemons at the start of a cloud session are normal (siap.sh restarts them), and that the first siap.sh takes about 2 min with the image pulls.
15. **PROPOSAL:** the header: replace the struck SUPERSEDED note and «run here … 1 Dec on `e9567c40`» with this run's sha and date once the corrections land, so a reader knows which run the «run here» marks describe.

## 4 · Did I need PR #56's §9a?

**Yes.** Main's DEV-SETUP gives no local crawl procedure; it points to a file on another branch. §9a worked, with one missing piece (PROPOSAL 10). Nothing else in this test drive needed PR #56.

## 5 · Evidence (kept on the machine, not in the repository)

- Preflight: `$HOME/pintar-preflight/f0a03fd0-20261207T102658Z/` (SUMMARY.txt, ROWS.txt, HEARTBEAT.txt, a log per step); the workaround run: `…/f0a03fd0-20261207T113959Z/`.
- The other logs are in the session's scratch directory. The container is ephemeral, so this page is the durable record.
