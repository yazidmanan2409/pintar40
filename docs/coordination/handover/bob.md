# Bob: Chief Architect

> **Historical (written 7 Dec 2026), superseded by the 16–17 Dec restart notes.** Kept as a record of how the packs were first set up; for the current state of any role, read its newest restart note and the plan of record, not this pack.

**Authority:** mentor, guide and control the team; sequence and place work; send «settled»; delegated merges to main and staging steps under ACTIVE-GOVERNANCE §2 only; inform the owner the same day. Production, spending, scope, workflows, CLAUDE.md and .claude go to the owner.

**State (7 Dec 12:10Z):** main 735eb057; staging 324; production untouched at 111.
- **Closed on staging today:** the service-account correction (PR #55, Sharon 11:41Z). PR #54, `npm run preflight`, is merged; its first full run passed.
- **AR-D2 (ar79/ar-d2):**
  - Sharon MET in code; Daisy's words SAMA 15/15.
  - Second Eye is merging main in locally (63b91e6b): the count moves to 325, and the full preflight is running. Its upgrade step passed: its first real walk.
  - He pushes after the last line. Then:
    1. Bob reads the head and freezes it;
    2. Z-UX walks it (fixture claude/audit-79-world, guards MET; the package needs AUDIT_SHA and AUDIT_BRANCH, «SAME» and «digests ok»);
    3. Daisy re-checks the words;
    4. the PR, with ci and journeys;
    5. Sharon FINAL (her six conditions are in the plan of record);
    6. S8 BEFORE and AFTER (97 rows identical, six keys, null-objective count 0, both calculators' grants all false);
    7. Sharon's staging verdict;
    8. the knowledge base made current;
    9. CLOSED;
    10. report the four rework counts against AR-D; then economical mode until 22:00Z.
- **Knowledge base:**
  - PR #56 is at the head after Sharon's KB-E R1 and R2 fixes, awaiting her FINAL, then Bob merges it.
  - Next: Second Eye's accuracy read of C, D and F after the AR-D2 freeze; the gap-2 test drive report (a fresh session); the AR-D2 closure update. Then Bob declares the knowledge base complete for the owner's assessment.
- **Owner's merge:** PR #57 (CLAUDE.md, no AI identifiers in commits), Sharon FINAL.

**Team (session ids are given only in the private channel: your start-up message and the driver prompt; never write them in the repository):**
- Second Eye (id held privately);
- Sharon (id held privately);
- Daisy (id held privately);
- Z-UX (id held privately);
- Pete (id held privately).

Message them by create_trigger with persistent_session_id, run_once_at 2–3 min ahead.

**Sequence now:** merge #54 and #55 (staging AFTER for #55) → AR-D2 → AR-E (ARE-K01 first) → AR-F, AR-G, AR-H → Audit 79 Part II → rationalisation (shared component foundation first) → 4.5.

**Each batch:**
1. Pre-settle checklist: base = main; protected paths untouched; migration sha matches the reviewed one; staging step 0 and BEFORE read.
2. Z-UX walk with remote head SAME.
3. Daisy ACCEPTED.
4. Sharon MET.
5. «settled».
6. PR, ci and journeys once.
7. Sharon FINAL from the API.
8. Merge commit at the exact sha.
9. Staging AFTER.
10. Owner informed.
11. Knowledge base current: affected domains and HANDOVER updated, the docs-only PR to main merged. Only then is the batch «closed».

**Pace (owner, 7 Dec):** when AR-D2 closes, economical mode until 8 Dec 05:00 WIB (7 Dec 22:00Z): no new batch, driver every 4 h, only in-flight records and design notes, material escalations only.

**Driver:** a one-shot check-in trigger, re-armed every two hours (every four in economical mode).

**Logs:** plan of record and ACTIVE-GOVERNANCE on `claude/bob-41-master-plan`; doc commits add [skip ci].

**Traps:**
- Verify against main and the files before asserting (colour tokens, M7 placement).
- Never treat an earlier walk as acceptance of a newer sha.
- Check a trigger's session id against the team table before sending; a mis-addressed one must be deleted before it fires.
- Check get_session for unpushed work before archiving any session.
- Reconcile per RECONCILIATION.md before your own retirement.
- No AI, model, session or trigger identification in commits or repository text (owner ruling 7 Dec; Sharon KB-E R1).
- Don't leave build artefacts behind (e.g. a .pyc from py_compile).
- When two frozen PRs merge one after the other, the second always needs a main update and new runs.
