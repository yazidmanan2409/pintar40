# Scheduled jobs and external services

**Owner: Bob.** This closes INVENTORY §3, gap 4. **Read from main on 1 Dec 2026, about 15:00Z:** the workflow files, the migrations, and the run history from the GitHub API. Re-read them before relying on any row. **Nothing here authorises switching a job on or changing a service.**

## 1 · Scheduled jobs in GitHub Actions

| Workflow | Schedule (UTC) | What it does | **State on 1 Dec** |
|---|---|---|---|
| `backup-offsite.yml` | none since 4.1's stage 0: by hand only | The independent backup of production and staging, to storage outside Supabase and Vercel; fails closed | Status is held in the restricted repository. |
| `production-watch.yml` | `17 * * * *` (hourly) | Looks at production from outside, read-only | Status is held in the restricted repository. |
| `restore-drill.yml` | `41 21 1 * *` (monthly) | The recovery drill on the newest backup bundle | Status is held in the restricted repository. |
| `key-possession-check.yml` | `23 2 1 1,4,7,10 *` (quarterly) | A scheduled possession check | Status is held in the restricted repository. |
| `environment-facts.yml` | `17 19 * * *` (daily) | Reads what **staging** actually runs; read-only, with one login meant to read the versions of staging's migrations and nothing else; the check is red if it can do more. Production's half is `production-facts.yml`: by hand, with the owner's approval | **Running.** On 24 Dec 2026 it was red because the new token reaches staging only. From the merge of 24 Dec it is expected red until staging's first update by hand, because staging no longer follows main by itself |
| `actions-spend.yml` | `41 1 * * *` (daily) | Measures the previous day's Actions consumption and waste by workflow; read-only. The estimate is resource consumption, not expenditure; 600 minutes is an advisory alert, never a failure (owner, 2 Dec). Red only for waste or a chargeable runner | **Running:** daily runs succeed |

**Status of the scheduled jobs above is held in the restricted repository.** **Documenting that a job exists is never confirmation that it operates.**

## 2 · Scheduled jobs inside the database (pg_cron)

Every PINTAR database job is **declared once** in `public.pintar_jadwal_daftar()` and installed by one installer, `pintar_jadwal_pasang()`. The latest declaration is in `supabase/migrations/20270119150000_…`; the design is in `20270116110000_…`.

| Job | Schedule (UTC) | Command |
|---|---|---|
| `pintar-pengerjaan-tutup-terjadwal` | `*/5 * * * *` | `call public.pengerjaan_tutup_berkala()`: closes abandoned sittings in small batches |
| `pintar-akuntabilitas-buang-lama` | `17 19 * * *` (02:17 WIB) | `select public.akuntabilitas_buang_lama()`: the twelve-month purge of the accountability record (sign-in, failed sign-in, sign-out and official-print requests) |

- **Health:** `pintar_periksa_kesehatan()` (owner only) names any declared job that is missing or different, and any undeclared `pintar-*` job.
- **After a restore:** pg_cron's own tables are not in the application backup. A restored database has the functions but no jobs until the installer runs. See `docs/recovery/RUNBOOK-NATIVE-RESTORE.md`.

## 3 · External services

| Service | What PINTAR uses it for | Where it is configured |
|---|---|---|
| **Supabase** | Database, Auth and Storage, as two projects: staging (`pintar-staging`) and production (`pintar-prod`). Production is untouched at migration 111 | `supabase/`, `staging.yml`, `deploy-supabase-production.yml`, `configure-supabase-auth.yml` |
| **Vercel** | Hosting the app (staging and production), region `sin1` (`vercel.json`) | `deploy-vercel-production.yml`, `docs/deployment/` |
| **GitHub** | The repository, Actions (CI, staging, the scheduled jobs above) and the review records | `.github/workflows/` |
| **Cloud object storage** | The offsite backup target, outside Supabase and Vercel | `backup-offsite.yml`, `docs/recovery/` |
| **An SMTP provider** | Auth email (codes and recovery), **and the app's own email**, sent over the same SMTP through nodemailer | `configure-supabase-smtp.yml`; `src/app/api/_email/` (the `PINTAR_SMTP_*` settings) |
| **The Claude API** | **Inactive:** the runner is closed (owner, option D, 1 Dec). No key is installed and no calls are made | `docs/post-4.1/CLAUDE-API-ASSESSMENT.md` |
| **Mailpit** | The local mail sink, for development and CI only. Not a hosted service | `scripts/dev/` |

- **Credentials** for all of these live only in the platforms' secret stores. The owner enters every one of them, and none is in either repository.
- **Deliberately absent** (Second Eye, at `e9567c40`):
  - no error-monitoring service;
  - no web-font CDN (fonts are served with the app);
  - no AI provider in use.
