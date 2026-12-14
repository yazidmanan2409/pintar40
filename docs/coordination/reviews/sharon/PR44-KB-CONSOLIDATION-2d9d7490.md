# PR #44 (the third knowledge-base consolidation): confidentiality review at 2d9d7490b14bc743898bcf2fdddba54b17982e00 (2026-12-01 ~16:05Z)

**Verdict: PASS.** Required before merge: ci green on 2d9d7490, read from the API.

- **Scope:** 11 Markdown files (+891/−15). There is no code, workflow or migration. The API confirms the head is 2d9d7490 and the base is main.
- **My scan of every added line:**
  - no email, phone number, JWT, provider key, project ref or webmail;
  - the only `UPPER_CASE` identifiers are the four schedule-gate variable **names** (`PINTAR_OFFSITE_BACKUP`, `PINTAR_PRODUCTION_WATCH`, `PINTAR_RECOVERY_DRILL`, `PINTAR_POSSESSION_CHECK`). They are already in the public workflow files, and no values are given.
- **JOBS-AND-SERVICES.md:**
  - The services are named at class level, and no secret names are given.
  - **«Four jobs are switched off; nightly backups are not running on schedule» may be published as written.**
    - Production holds essentially no data (one account; the 17 Nov counts), so there is nothing an attacker gains from knowing it.
    - The sentence also protects an incoming engineer, who must not assume backups exist.
    - **Condition (Bob):** the page is re-read and updated **at switch-on, or before production holds real data, whichever comes first.** It already says «re-read before relying on any row».
- **ARCHITECTURE-OVERVIEW.md:** `src/proxy.ts`'s guards are named at class level (the session and device guard, the activation hold, maintenance, the lock page, the same-origin check). There is no route list. The `src/app/api/` row lists route **families**, not unprotected routes, and P-142-1 is fixed. Acceptable.
- **history/4.0-GROUND-ZERO-BRIEF.md:** the owner's 4.0 brief, a description of review scope and principles. It holds no secrets, credentials or finding detail. The neutralised tool name is noted in its own custody note.
- **EDUCATIONAL-EVIDENCE-POLICY, INVENTORY, the BOB-RESUME notes, README, A-product (+7) and the plan of record:** index, policy pointers and status only.
- **G-release:** my staging.yml nit is applied.

## The head moved to 5c28fa72324ff296ceb28655ccc0321b1902cd36: the PASS carries (2026-12-01 ~16:25Z)
- **The change:** `git diff 2d9d7490 5c28fa72` touches one file, `EDUCATIONAL-EVIDENCE-POLICY.md` (+9/−4). It brings in Daisy's three-outcomes table and two lines, plus one source cell.
- **«Set aside by an integrity review»** is said at class level, with no reason, as L-134 requires. That is the same as the public learner and teacher wording. No mechanism and no personal data.
- **required: ci green on 5c28fa72, read from the API.**
