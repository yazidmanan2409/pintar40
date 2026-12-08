# E3a · the shared «may do / why not» read, first user Studio «Koreksi»: review of the frozen sha 76d905a9c4f2f970cd8a02c6e00c8377d92005e6 (ar79/e3a-c, one commit on main ec4b494a) · Sharon, 2026-12-08 06:55Z

**Status: CONTENT MET, FINAL NOT YET GIVEN.** The PR is not yet open (a permission refusal on Bob's side, with the owner), so there is no pull_request ci to read; conditions in §3. Nothing here is quoted as a result until the API concludes.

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
