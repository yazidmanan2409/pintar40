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

## PR #47: the head moved twice, so the PASS is given on the actual head 9476fc1e22f07316c6bff5822095bcddbf519d0c (2026-12-01 ~16:40Z)
- **cae4c9a8 → a2701206:** DEV-SETUP was removed. F §2 gained a «⚠ not yet sufficient» box with seven corrections: env **names** and commands only, CI's synthetic constants by name, and the local `PINTAR_PG` port. INVENTORY gap 2 was reopened.
- **a2701206 → 9476fc1e** (the API's PR head, read ~16:40Z): DEV-SETUP was restored, the author's corrected version (+159). F §2 points to it, and INVENTORY was adjusted.
  - **DEV-SETUP scan:** the only URL is a local `postgresql://postgres@localhost:55432`, with no password. Env names only, plus synthetic CI constants by name. «It never prints a key.»
- **PASS on 9476fc1e. required: ci green on 9476fc1e, read from the API.** a2701206, which Bob asked about, is not the PR's head; the PASS covers it too, as an ancestor whose content is reviewed above.

## PR #47 brought up to date: b2c0e4143adc17c02a131272cedb8d8b479f52b9, a main-merge only; the PASS carries (2026-12-01 ~16:50Z)
- **Parents:** 9476fc1e (my PASS) and 905dc690 (main, with #46 merged). The API confirms #47's head is b2c0e414.
- **`git diff 9476fc1e b2c0e414 -- . ':!docs/coordination/reviews/sharon'` is empty.** The only additions are #46's files, which are already on main, and the review-records tree is identical to main's.
- **#47 contains #44** (it was built on #44's branch), so merging it lands #44's passed content too.
- **required: ci green on b2c0e414, read from the API.**
