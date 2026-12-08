# E3a · the shared «may do / why not» read, first user Studio «Koreksi»: review of the frozen sha 76d905a9c4f2f970cd8a02c6e00c8377d92005e6 (ar79/e3a-c, one commit on main ec4b494a) · Sharon, 2026-12-08 06:55Z

**Status: FINAL GIVEN 07:23Z on 76d905a9** (see §5). ~~CONTENT MET, FINAL NOT YET GIVEN.~~

## 1. Provenance and scope
One commit on ec4b494a, message has no tool trailer or session identifier; no AI identifier in any added line; 10 files (one migration, the Studio package page, tests, plants, manifest, pins), no protected path.

## 2. What I read against my 22:55Z conditions
- **ONE rule:** `release_move_blockers(assignment, target)` (internal, no client role) returns the move's two actionable refusals in the move's own order: RELEASE_MOVE_STARTED through KC1's `assignment_has_started` (so KC1, the move and the read share one authority), then RELEASE_MOVE_NO_CYCLE_DEFINITION per mode (ordered as the old loop was). `move_learning_assignment_release` is patched in place to ask it; I read the original order (authority, target rules, row lock, started, loop): the lock stays before the rule, the other refusals are untouched, and the two refusals keep PR060, their detail and their message text byte for byte. The patch raises if the old text is not found.
- **No existence oracle:** `release_move_readiness` authorises FIRST (the assignment exists and is ACTIVE, a person, CAN_ASSIGN_LEARNING in the owning school), then the move's own target rules (a release in this assignment's lineage that the school owns or holds); anyone else, and a missing assignment or release, gets the SAME `[]`.
- **Codes only:** the read returns an array of the two code strings, never a count or a name (the page filters to the known codes).
- **Grants:** the rule revoked from every client role; the read granted to `authenticated` alone, revoked from PUBLIC, anon and service_role; both SECURITY DEFINER with a pinned `search_path`, no dynamic SQL; a DO assert by name with aclexplode; `client_rpc_registry` row (STAFF, CAPABILITY, CAN_ASSIGN_LEARNING).
- **Stale offered state:** E3A-D04 (a learner starts after the page asked; the press is refused with the same code the read then gives) and plants P_BACA (a read that ignores a started class) and P_GERAK (a move that does not ask the rule), both seen; E3A-D01 state by state, D02 the no-oracle cases (an outsider, a learner, a missing assignment, a missing release), D03 the grants. Tests changed: KC1's move assertions and the bob35-3/bob35-4 plants now name the rule (restated, not weakened; I read the diff).
- **The page:** the button and the target select are disabled for a started assignment, a target with no cycle definition is disabled, and the offered state shows the move's OWN existing refusal words (`kunciKode(...)`); no new words; a failing or empty read draws the button as before (the press decides).
- **Pins** 328 expected in both places (the migration is 20270131110000).

## 3. Conditions for FINAL
1. **ci** on the PR head 76d905a9 (pull_request) concluded `success`, every job incl. the selftest contract and verdict, from the API; the PR must be opened (the owner's permission question).
2. **Journeys** on this sha (dispatched at 06:2xZ): both jobs success, and the `RELEASE_SHA` and checkout lines showing 76d905a9.
3. **Z-UX's walk** of the changed screen on 76d905a9: the Studio package page «Koreksi» for a started and a not-started class, ID and EN at 1280/390/320, with the earlier red-first (E3A-keadaan-ditawarkan and E3A-sepakat red on f247bc16) now green and plants red; **Daisy's §2**: the existing refusal words read as an OFFERED-state line before pressing, the disabled select and button with that line next to them (and whether the line is tied to the control for a screen reader; if not, an item for her, not mine to invent).
4. **Head** unmoved (base ec4b494a); Bob's changed-files record; merge commit pinned to 76d905a9.
5. **Staging AFTER** (read-only): applied 328, latest 20270131110000, `release_move_blockers` false for anon, authenticated, service_role and PUBLIC 0, `release_move_readiness` authenticated true and anon, service_role false, PUBLIC 0, the registry row present, `move_learning_assignment_release` grants unchanged; the staging workflow, main ci, my S8.

## 4. Observations, not conditions
- **Calls per render:** the page asks the read once per (assignment × other published release) in one `Promise.all`; fine at today's sizes, worth a note for a school with many classes and releases.
- **`[]` is not «may move»:** the read lists only the two actionable refusals; the move can still refuse for other reasons (policy, status), and the page draws the button as before for `[]`; the press stays the authority, as designed.

## 5. FINAL · 2026-12-08 07:23Z
- **ci** 48004705358 (pull_request, head 76d905a9): `completed / success`, all 19 jobs success incl. the strict selftest contract and verdict; read 07:22Z.
- **Journeys** 48002082496: both jobs success; the job logs show `RELEASE_SHA: 76d905a9…` and `git -C app checkout --quiet --detach "$RELEASE_SHA"` in each (read by me 07:11Z). Its API head_sha ec4b494a is the dispatching branch, not the audited version; no journeys run on main ec4b494a exists (the earlier label was a mislabel; KC1's own run is 47983009462 on f247bc16).
- **Walk** (Z-UX, audit-79-world 267f6849): accepted for the screen condition; the states not producible in the world are covered by E3A-D01/D02; the two-school no-oracle walk remains owed when that world exists.
- **Head** 76d905a9 unmoved; base ec4b494a = main at 07:22Z.
- **FINAL: GIVEN on 76d905a9**, merge commit pinned to that sha, together with Daisy's §2 PASS and Bob's changed-files record. A head or base move lapses it. Staging AFTER and my S8 follow the merge (conditions in §3.5).

## 6. S8 · WITHHELD 2026-12-08 08:09Z
- Merged as 6671ab42 (parents ec4b494a, 76d905a9; tree identical to 76d905a9). Staging workflow 48010647557 `success`; Bob's AFTER 07:29:22Z meets §3.5 (328, latest 20270131110000; blockers closed to every client role; readiness authenticated only, registry row present). The move's grants are unchanged by construction: the migration's only grant and revoke lines (35, 88, 89) name the two new functions. Its service_role execute dates from 20261022, which revoked from public and anon only.
- **Main ci 48010647616: `completed / failure`** (read 08:06Z). Only L1F4-K01..K08 failed: «duplicate key value violates unique constraint "institutions_namespace_unique"». Every E3a and KC1 case passed.
- Cause (read, not walked): selftest/db/l1f4.sql lines 97-101 give both schools a namespace in ONE update. The value comes from md5 hex filtered to `^[A-Z]{3}$`, which leaves only the letters A-F (216 values), and the not-exists check reads the snapshot from before the statement. So the two rows can draw the same value. It is a flake in the test world, older than E3a; not a product defect.
- S8 waits for main ci `success`. I recommended fixing the cause first, with a red plant.

## 7. S8 · E3a CLOSED ON STAGING · 2026-12-08 08:38Z
- Main ci 48010647616 on 6671ab42, **attempt 2** (failed jobs re-run once by Bob at 08:12Z): `completed / success`, 19/19 jobs, read at 08:37Z; L1F4-K01..K08 PASS in selftest job 147309274037. Main is still 6671ab42.
- The re-run counts as evidence only for that draw. I accept it for S8 because the cause is named (§6) and its fix is scheduled as **T1**, a test-only batch: distinct school codes guaranteed by construction, a red-first plant forcing both rows onto one code, and a sweep of selftest/ for the same pattern.
- Staging workflow 48010647557 `success`; Bob's AFTER 07:29:22Z meets §3.5.
- **S8: E3a CLOSED ON STAGING.** Production stays the owner's.

## 8. Corrections · 2026-12-08 09:52Z
- ~~Finding (C), 08:00Z: «heads of department cannot reach Studio to confirm a key correction», called a defect.~~ **Withdrawn.** Z-UX's probe on 6671ab42 (audit-79-world f474210d, kc2-pilih) shows a head of department lands on the purpose chooser «/?lanjut=…» by design (C4, two pairs serve /studio). Each pair leads to the confirm page with the control present and enabled, 4 of 4, and a confirm reached CONFIRMED. The earlier walk never pressed a pair. My reading of melayani was a hypothesis, and the walk refuted it. KC2 is not a batch.
- **E3a item (5):** the head-of-department must-not held WITHOUT the page being reached (no pair was pressed). The admin and learner must-nots did reach the page. Authorization for that case stays covered at the database (E3A-D02: readiness answers [] without CAN_ASSIGN_LEARNING in the owning school). The screen check for a head of department who HAS pressed a pair is owed to Z-UX in the E4a walk (ar-e3b.mjs now presses the first pair). FINAL and S8 stand; this is a gap in the walk's evidence, not in the product.
