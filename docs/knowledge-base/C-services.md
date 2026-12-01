# C · Scheduled jobs and external services (a map)

**Owner: Second Eye.** This page fills gap 4 in INVENTORY §3. It maps what runs on a schedule and which outside services PINTAR depends on, as main stands at `e9567c40` (1 Dec). It **names** settings and secrets; it never holds a value. The files it cites govern. **Nothing here authorises turning any job on or off, or changing any service.** Those are the owner's.

## 1 · Jobs inside the database (pg_cron)

Every job is declared once, in `public.pintar_jadwal_daftar()`, and installed by one installer, `public.pintar_jadwal_pasang()`. The installer unschedules each job by name and schedules it again. `pintar_periksa_kesehatan()` checks the installed jobs against the declaration. The rule dates from `20270116110000_every_scheduled_job_is_declared_once_installed_by_one_installer_and_checked.sql`; the current declaration is in `20270119150000_the_closer_commits_in_small_batches_under_the_fence.sql`.

| Job | Schedule (UTC) | What it does |
|---|---|---|
| `pintar-pengerjaan-tutup-terjadwal` | every 5 minutes | `call public.pengerjaan_tutup_berkala()`: closes abandoned sittings past their closing time, in small committed batches (A1) |
| `pintar-akuntabilitas-buang-lama` | `17 19 * * *` (02:17 WIB) | `select public.akuntabilitas_buang_lama()`: removes accountability records past their retention (B1) |

- **Where they run:** on any database that has applied these migrations and has pg_cron: staging, and every local or CI stack. **Production (migration 111) has neither the jobs nor the functions.**
- **Restores:** pg_cron's own tables are not in the backup, so a restore runs the installer again (`docs/recovery/RUNBOOK-NATIVE-RESTORE.md`; `scripts/recovery/restore-bundle.mjs`).
- **Locally:** the golden database needs pg_cron (see F · Development). Clones never run a job.

## 2 · Workflows on a schedule (GitHub Actions)

Each can also be started by hand. Several stay off until a repository variable switches them on; the owner sets those variables.

| Workflow | Schedule (UTC) | What it does | Switched on by |
|---|---|---|---|
| `production-watch.yml` | hourly, at :17 | Checks production's sign-in page, Auth health, TLS and backup age; opens or closes a GitHub issue | `PINTAR_PRODUCTION_WATCH` |
| `environment-facts.yml` | 19:17 daily | Read-only: what Vercel and Supabase run matches main's commits and migrations | — |
| `backup-offsite.yml` | 20:00 daily (03:00 WIB) | Encrypted backup of production and staging (database and Storage) to the owner's S3 bucket | `PINTAR_OFFSITE_BACKUP` |
| `restore-drill.yml` | 21:41 on the 1st (04:41 WIB on the 2nd) | Restores the newest staging backup into an empty stack, and checks the production backup | `PINTAR_RECOVERY_DRILL` |
| `actions-spend.yml` | 01:41 daily | Yesterday's billed Actions minutes per workflow; red when over budget | — |
| `key-possession-check.yml` | quarterly (1 Jan, Apr, Jul, Oct) | Asks the custodians to confirm they still hold the recovery keys | `PINTAR_POSSESSION_CHECK` |

**Not on a schedule:**
- **Changes to request files.** The workflows started by a change to `.github/*-request.txt` (production deploys, Auth and SMTP configuration, staging setup) belong to the owner. Nobody else touches those files (CLAUDE.md; see G · Release).
- **Manual runs.** About two dozen workflows run only when dispatched by hand (journeys, recovery, staging facts, performance). Each file's header says what it is for.

## 3 · External services

| Service | What PINTAR uses it for | Where it is wired | Settings named |
|---|---|---|---|
| **Supabase** (production and staging projects; see `docs/deployment/STAGING.md` and `docs/recovery/`) | Database, Auth and Storage | `src/lib/env.ts`, `src/lib/auth-forwarding.ts`, `src/proxy.ts`; the deploy and facts workflows (Management API) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_AUTH_FORWARDING_KEY`; the workflows' access tokens |
| **Vercel** (region `sin1`) | Hosting the app; production deploys only from main | `vercel.json`, `deploy-vercel-production.yml`, `environment-facts.yml` | `VERCEL_TOKEN`, `NEXT_PUBLIC_APP_URL`, `PINTAR_BUILD_SHA` |
| **SMTP** (PINTAR's own mail host) | App email (nodemailer) and Supabase Auth email | `src/app/api/_email/`, `configure-supabase-smtp.yml` | `PINTAR_SMTP_HOST`, `_PORT`, `_USER`, `_PASSWORD` |
| **AWS S3** (`ap-southeast-1`) | Offsite encrypted backups and the escrow of durable secrets | `backup-offsite.yml`, `restore-drill.yml`, `escrow-durable-secrets.yml`, `scripts/recovery/` | the backup writer and reader keys; `PINTAR_BACKUP_BUCKET` |
| **GitHub** | CI, the watch issues, spend reporting | `.github/workflows/` | the built-in token |
| **Mailpit** (a container, local and CI only) | Catches mail in tests | `scripts/dev/siap.sh`, `ci.yml` | — |

**Deliberately absent, as of `e9567c40`:**
- **AI provider:** there is none yet. `src/lib/ai/` holds a provider interface and a stub, used only when the test harness flag is set.
- **Error monitoring:** none.
- **Web-font CDN:** none.
- **QR codes:** made in-house (`src/lib/qr.ts`).
- **Certificate signing:** in-house, from the `CERT_SECRET_KEY_V<n>` keyring (`src/lib/certificates/keyring.ts`).

## 4 · Related records

- `docs/recovery/OFFSITE-BACKUP-DESIGN.md`, `OWNER-INSTRUCTIONS-150.md` and `RUNBOOK-NATIVE-RESTORE.md`: backup and restore.
- `docs/handoff/codex-2026-10-09/05-INFRASTRUCTURE-AND-ACCESS.md`: the 8 Oct map. It is historical and predates both database jobs.
- G · Release: the deploy and recovery workflows, and who may start them.
