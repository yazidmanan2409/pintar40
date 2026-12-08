# T1 · two schools a fixture numbers never get one code (test-only): FINAL on 83a20cbab80f8512bf39a1f6bd0f4d58c45214d8 (PR #66) · Sharon, 2026-12-08 13:00Z

**FINAL GIVEN.** Test-only; no migration and no protected path, so no walk, no Daisy review, no staging step and no S8.

## Content (read 11:51Z), against the owner's two conditions and my own
1. **Distinct by construction.** `selftest.kode_sekolah` (fable01.sql) gives one school per call. l1f4.sql calls it twice as separate statements, so the second call sees the first school's code and excludes it. Codes are drawn from A-Z (md5 bytes mod 26). The helper raises if no code is free, and a school that already has a code keeps it.
2. **The clash is forced.** T1-D01 gives both schools ONE seed. The old one-statement shape answers 23505 on every run, the helper gives two distinct A-Z codes, and the plant (the taken-code exclusion removed) yields ERR:23505, so the plant is seen. All of it runs in one rolled-back transaction.
3. **My sweep** of selftest/ found about 30 other namespace writes. Each is a single-row update by id with the taken-code exclusion, or a fixed literal code. Only l1f4 assigned codes to two rows at once.
- Delta: the head (an update-branch merge of 834923293a73 with main 3ab0e56d) differs from main only in T1's 5 selftest files. No trailers in the commit messages.

## Evidence
- ci 48052773390 on 83a20cba. **Attempt 1 failed on runner infrastructure**: the red-case job could not start its stack (host port 54322 already in use, twice) before any test body ran, and the selftest contract was skipped. Bob requested the one re-run under the drive-to-green rule. **Attempt 2: `completed / success`, 19/19 jobs**, read 12:59Z. The selftest contract job 147455297853 ran: **T1-D01 PASS, L1F4-K01..K08 PASS.**
- Journeys 48053046741: both jobs `success`; the job logs show `RELEASE_SHA: 83a20cba…` and the detach checkout.
- Head 83a20cba unmoved; base 3ab0e56d = main at 12:59Z.

**FINAL on 83a20cba**, with Bob's changed-files record; a head or base move lapses it. With T1 merged, the L1F4 flake that E3a's S8 accepted on a re-run (§6-7 of E3A-REVIEW-76d905a9.md) is fixed at its cause.
