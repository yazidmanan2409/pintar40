# S3b · ar79/s3b-belajar @ 2ef249a7d4e3a324d6d98048ba5b8b1fcf971ef6 · NOT FINAL: journeys red

22 Dec 2026, read at 02:39Z. Main a10b84ae9, 0 behind; no guarded path.

## Journeys run 50950362257 (workflow_dispatch, attempt 1): **failure**, 02:38:32Z
`RELEASE_SHA` = this sha in both jobs.
- Job A (seeded world): success, 02:36:12Z; 91 PASS, no FAIL or BLOCKED; **B5-W1b PASS**.
- Job B (from an empty database): **failure**; ~~62 PASS~~ **87 PASS** (I had counted one family of step ids), **1 FAIL: S21l**; every later step ran.

**S21l, cause:** `audit/journey.mjs` asks that the element `[data-percobaan-ke]` read exactly «Kesempatan ke-{n}». S3b's block 02 writes its attempt line there, «Kesempatan ke-{n}. Ini jumlah …, bukan hasil tiap soal.» (`hasil.tepat_dari.catatan`). What the step protects holds in the run: the learner's result and the teacher's page both show the same attempt in force, with the open one said above it. **A stale assertion, not a product fault.** The unit restated three other lines of this walk and missed this one.

**Fix (test only):** ~~the element must **start with** «Kesempatan ke-{n}.» (the full stop keeps 1 apart from 10).~~ The Chief Architect approved the same exact comparison against the **full approved sentence**, with a red plant on a wrong attempt number. Agreed: it is stricter. Same condition.

## Verified on this sha, and standing if only the walk changes
- CI run 50941585309, `pull_request`: attempt 2 **success**, 19 of 19, 1962 passed, 0 failed, 0 skipped (02:03:12Z). Attempt 1 failed in «clean database + seed» before any test body: the runner's own agent held port 54322 (log read). The one infrastructure re-run (ruling 83/86); both quoted.
- **S3B-U12 falls short of its spec row** (words checked on three pages, no plant; my miss at pre-freeze). The product condition was **measured by the builder** on this sha, uncommitted, 02:25:54–02:26:32Z: 12 pages, ID and EN, no «murid», «siswa», «kamu», «student», «learner» or false class claim; a planted «murid» red. Not my run; an issued certificate was never drawn. The committed test is owed in the pre-run check PR, before S4 (the Chief Architect).
- LATER (post-4.1, participant words): «tanyakan kepada guru» on `/belajar/hasil` for a participant who used the attempt. The PR body's «a participant is never sent to guru» is not true of that line and should be corrected.

**For FINAL:** a head with that one change; its CI concluded; journeys on it with no FAIL or BLOCKED.
