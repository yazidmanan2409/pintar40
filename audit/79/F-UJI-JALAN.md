# Test-drive of F · §2 «From zero to a verified change» (Bob 15:12Z; the owner: «a collection of documents is not proof; the ability to use them is»)

- **Page under test:** `docs/knowledge-base/F-dev-verification.md` on `claude/kb-next3` (`a9610437`; identical at `7cc1feb7`).
- **Product:** a FRESH detached worktree of main `e9567c40`, followed exactly as written, as someone new to PINTAR.
- **Machine:** this cloud session container (Linux), 1 Dec 2026, 15:13–15:20Z.
  - Docker and the stack were already up: an earlier `siap.sh` (also from `e9567c40`) had recovered them from a real container recycle at 15:01Z.
  - So step 3's recovery path is shown by that run, and this run shows the healthy path.

Verdicts: **WORKED** as written · **NEEDED** something unwritten (what) · **FAILED** (the output) · **NOT RUN** here (why).

| Step | Verdict | What happened |
|---|---|---|
| 1 Clone, then `npm ci` | **WORKED** | `npm ci` 15:13:12–15:14:07Z, exit 0. `core.hooksPath` = `.githooks`. (Caveat: a worktree shares git config with its main checkout, where the hook was already set, so this run can't prove `prepare` set it.) |
| 2 Environment | **NEEDED** | (a) It names the variables but **not how to get the stack's values or where to put them**. Unwritten: `npx --no-install supabase status -o env` (`API_URL`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `DB_URL`), exported in the shell. (b) «Locally these are the local stack's own values» is **not true for** `CARD_PEPPER`, `CARD_EMAIL_DOMAIN` and `CERT_SECRET_KEY_V1`: the stack has none. Locally they are CI's synthetic constants in `ci.yml`'s `selftest` step. (c) **Missing from the list:** `PINTAR_SMTP_HOST`, `PINTAR_SMTP_PORT`, `PINTAR_SMTP_USER`, `PINTAR_SMTP_PASSWORD` (the Mailpit sink) and `SELFTEST_APP_PORT`, all set by CI's `selftest` step |
| 3 `scripts/dev/siap.sh` | **WORKED** | READY at 15:14:14Z: disk, runtime, images (6, by digest), stack (database, Auth, Mailpit), port 3999. Recovery from a dead runtime shown at 15:01Z (stale sockets removed, containerd and dockerd restarted, Mailpit started, READY) |
| 3→5 (between) | **NEEDED** | `siap.sh` starts the stack but **does not reset the database**. Unwritten: `npx --no-install supabase db reset --local` for a clean database with every migration and the synthetic seed (CI's «Reset database» step). It matters: the self-tests refuse a database holding the audit world (`titik-lokal.mjs`) |
| 4 `npm run db:golden` | **FAILED** | Exit 2: `psql: … port 55432 failed: Connection refused`. `golden-db.sh` builds on its own server, `PINTAR_PG` (default `postgresql://postgres@localhost:55432`), which **neither F nor `scripts/dev/README.md` mentions**. Pointed at the stack (`PINTAR_PG=…:54322`), exit 3: `supabase-shape.sql:25: ERROR: "supabase_auth_admin" role memberships are reserved, only superusers can grant them`. So it needs a separate superuser Postgres with pg_cron, and no step says how to provision it. The half-built `pintar_golden_…_building` it left on the stack was dropped by hand |
| 5 `npm run selftest:only -- 'F01-T0*'` | **FAILED as written; WORKED with the NEEDED steps** | **As written** (no env exported, because §2 doesn't say how): `0 passed, 0 failed, 0 skipped, 9 justified skips accepted (local only) → GREEN` (15:14:42–15:14:48Z). **It prints GREEN with nothing tested**, so a newcomer would believe it. **With step 2's unwritten export and the reset:** `23 passed, 0 failed, 0 skipped → GREEN` (15:15:45–15:15:50Z). One app id with only the stack's values (`F01-R01`): the runner built the bundle itself, `24 passed → GREEN` (15:15:58–15:16:37Z) |
| 6 Red first | **NOT RUN** | a working rule, not a command; nothing to execute in a from-zero drive |
| 7 `scripts/dev/preflight.sh` | **NOT RUN** (tonight) | `--ukur` estimates **75 min** and warns to keep the session active or use CI (L-3, L-5): past tonight's 16:30Z stop. Tomorrow |
| 8 `npm run plants -- run --gate=<gate>` | **FAILED as written; WORKED with `--db-url`** | As written: `plants: no database url (--db-url, $PINTAR_PLANT_DB_URL, $DB_URL or $SUPABASE_DB_URL)`, exit 1. With `--db-url=<stack DB_URL>`: `bob12-1 → F15-P01 red … schema moved and came back · 1/1 plant(s) proved their gate` (15:16:55–15:16:59Z). `plants -- list` worked |
| 9 `npm run preflight:rpc -- --db-url=… --rpc=<name>` | **WORKED** | `--rpc=open_feedback_cycle`: `0 identity-bearing argument(s); 0 declared, 0 undeclared`, exit 0 |
| 10 Journeys (`audit/crawl.mjs`, `audit-journeys.yml`) | **NOT RUN** (tonight) | Reading `audit-journeys.yml` shows steps the §4 gap line («start the stack, build and start the app on :3999, then `node crawl.mjs` in `audit/`») leaves out: (i) local Auth pointed at :3999 and sign-up closed **by editing `supabase/config.toml`** (site_url, additional_redirect_urls, enable_signup), which must never be committed; (ii) a second Mailpit on 54335/54334 for the app's mail; (iii) the build env, including the synthetic `CARD_*`, `CERT_SECRET_KEY_V1` and `PINTAR_SMTP_*`; (iv) `npm install` in `audit/` (its own package.json: playwright 1.55.0, axe-core) and `npx playwright install --with-deps chromium`; (v) `APP_URL`, `APP_DIR`, `OUT_DIR`. This container must not install a second Playwright, so (iv) is the blocker here; tomorrow I'll try it against the preinstalled browser if crawl.mjs allows |
| 11 Push and read CI from the API | **NOT RUN** | a docs-only drive pushes nothing to test; the same API reading is used daily (e.g. run 46644164682 read 12:14:50Z) |

## What F §2 needs (for Bob and Second Eye)

1. **Step 2:** the command that reads the stack's values, `supabase status -o env`, and how to export them. Say plainly that `CARD_*` and `CERT_SECRET_KEY_V1` are not stack values (locally, CI's synthetic constants from `ci.yml`). Add `PINTAR_SMTP_*` and `SELFTEST_APP_PORT`.
2. **Between 3 and 5:** `npx --no-install supabase db reset --local`.
3. **Step 4:** `PINTAR_PG` and a separate superuser Postgres with pg_cron, with how to provision one. Or mark step 4 optional, and the stack plus a reset as the default route.
4. **Step 5:** warn that **GREEN with «0 passed» is not a run**: without `SUPABASE_DB_URL`, every db row becomes a justified skip and the summary still says GREEN. Read the counts, not only the word.
5. **Step 8:** add `--db-url=…`, or say which env var it reads.
6. **Build order** (not in §2): the `NEXT_PUBLIC_*` values are baked in at build, so a build made with the stack down serves 500 («URL and Key are required»). A stale `next-server` holds :3999.
7. **Journeys:** list (i) to (v) above, or point to `audit-journeys.yml`'s exact steps. Also say that the ruling 79 journeys (J1–J12, A1/A2, the synthetic world) are a second, separate set on `claude/audit-79-world` (`audit/79/MENJALANKAN.md`) until KB-D's move.

Still to do tomorrow: step 7 (`preflight.sh`, 75 min) and step 10 (the crawl). Then the drive is re-run once against F as amended, before INVENTORY gap 2 is marked «test-driven».
