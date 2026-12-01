# Knowledge-base pages F, C-overview and C-services (claude/kb-f 8f779b0c): confidentiality review (2026-12-01 ~16:15Z)

**Verdict: PASS.** When Bob consolidates, the PR must carry these files byte-identical to 8f779b0c, or I re-check them.

- **Scope:** one docs-only commit on main e9567c40, five Markdown files (+153/−8): F-dev-verification, C-overview, C-services, and edits to C-architecture and INVENTORY.
- **My scan of every added line:** no email, phone number, JWT, provider key, project ref, URL or bucket name. The identifiers are **setting and secret names only**, with no values.
- **Every secret or setting name is already public on main.** I checked each in `.github`, `.env.example`, `src` and `scripts`: `CARD_PEPPER`, `CERT_SECRET_KEY_V1`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_AUTH_FORWARDING_KEY`, `SUPABASE_DB_URL`, `VERCEL_TOKEN`, `PINTAR_SMTP_HOST`, `PINTAR_BACKUP_BUCKET`, `CARD_EMAIL_DOMAIN`, the four schedule gates, and the public `NEXT_PUBLIC_*` names.
- **The test I apply:** this differs from what I redacted in 1b, where the redacted lines paired secret names with **where they sit and what does not protect them** (PRQ-4 class). C-services names settings and the files that wire them, and says nothing about their storage level, environment protection or dispatch rights.
- **The regions** (`sin1`, `ap-southeast-1`) and «the owner's S3 bucket» are class-level. No bucket name is given.
- **F** names the `.env.example` variables, the local dev loop and verification. Nothing is quoted from my records.

## claude/kb-next3 at cae4c9a8 (Bob's fourth consolidation, carrying F): PASS (2026-12-01 ~16:30Z)
- **F-dev-verification.md** is blob-identical to 8f779b0c, both at a9610437 and at the head cae4c9a8.
- **C-overview and C-services do not land.** Their folded lines are in Bob's pages. The changes from 5c28fa72 (PR #44, already passed) to cae4c9a8 that I read:
  - **ARCHITECTURE-OVERVIEW:** Vercel region `sin1`, and §6, «facts an incoming engineer gets wrong»;
  - **JOBS-AND-SERVICES:** the «deliberately absent» list (no error monitoring, no web-font CDN, no AI provider in use);
  - **PRR:** PR-27, and the note that the jobs are built and switched off;
  - **ACTIVE-GOVERNANCE:** the owner's 15:20Z decisions;
  - INVENTORY, README and the plan of record.
  - **All class-level.** No secret location, protection gap or open-finding detail.
- **DEV-SETUP.md (new; the audit builder) is acceptable.** It names env variables only, sourced from the local stack or CI's synthetic constants. It says it never prints a key, and holds no values, refs or real hosts.
- **required: when this becomes a PR, its head is cae4c9a8 or a re-check; ci green on that head, read from the API.**
