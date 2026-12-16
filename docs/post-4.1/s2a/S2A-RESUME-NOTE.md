# S2a resume note (written 16 Dec 2026, 13:5xZ, after S1 closed)

**State.** S1 is closed: PR #93 merged as 1dbd4144 (head before merge fd1260d20), main ci 49801264461 passed 19/19 at 13:43Z. S2a starts from main 1dbd4144, only after the owner rules on the logging unit's place in the order. Until Bob's go, S2a is read-only step 0. Lessons: ACTIVE-GOVERNANCE §4 (07276d2d): finish evidence before freeze; cheap pre-freeze checks (real counts, real routes, consecutive refusals); agree local-versus-CI coverage before the unit starts.

**Branches (shas at this note).**
- ar79/s1-studio fd1260d20 (merged); ar79/s1-candidate-words fd1260d20; ar79/s1-records ae9e9bdc7; ar79/s1-equivalence-review 3a2203d2f; ar79/preflight-resume 8a832e89c (parked, unmerged lanjut.sh).
- ar79/s2a-records: S2A-STEP0-MAP.md, S2A-WORDING-READERS.txt, scripts/s2a/wording-readers.py (step 0 at 90cf0f9ef) + this note.
- Worktrees (may be gone after a restart): /home/user/s1, /home/user/s1rec, /home/user/s2arec.

**Next steps.**
1. Read Sharon's S2A-STEP0-REVIEW-90cf0f9e.md (her branch claude/gracious-lamport-0m1qjr, docs/coordination/reviews/sharon/) and Daisy's ARS2A-KATA.md + alat/ars2a-harapan.json (lane-daisy-k1-prep).
2. Rulings in force: Option 1 language, one reader, S1-L01 as the one scanner; ONE shared form wrapper lifting FormStudio; L-91 A (name selected on focus, duplicate refused by the database shown by a test, success once); L-90 one status line; L-88a by a database test first on create_bagian/create_tingkat/create_kelas/rename_school_node; L-130/L-150 form-level noValidate; confirmation phrases/checkboxes (konfirmasi, konfirmasi_admin, yakin, maintenance-stop phrase) never restored (isian.ts exclusion + test + plant); no storage for AkunPlatform and PemulihanPin; per-form table in the PR for every authority act; canary + executed-action tests as S1-A02/S1-N01; commits by concern; evidence as S1; EN sweep measured before freeze.
3. Transfers fixture with differing languages; test switches ID<->EN on the same account/school and proves data, permissions and operations identical.
4. Branch ar79/s2a from main 1dbd4144 only on Bob's go.

**Follow-ups.** src/app/api/akun/aktivasi/route.ts lines 123 and 129 log error.message (logging-inventory unit); a named static mode in preflight.sh plus a selftest that goes red when mode and equivalence table disagree; R1 real-DOM test needs a DOM-library unit (Sharon's review).

**Housekeeping.** Machine reboots kill preflights; evidence under /root/pintar-preflight may vanish. No scheduled messages of mine remain (checked list_triggers 13:5xZ: the four listed belong to another session).
