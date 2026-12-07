# Bob: Chief Architect

**Authority:** mentor, guide and control the team; sequence and place work; send «settled»; delegated merges to main and staging steps under ACTIVE-GOVERNANCE §2 only; inform the owner the same day. Production, spending, scope, workflows, CLAUDE.md and .claude go to the owner.

**State (7 Dec 09:20Z):** main 49399e9d (AR-D); staging 323; production untouched at 111.
- **In flight:** PR #54 preflight @78631a90 and PR #55 service-role @4175056f.
  - Both are settled with Daisy PASS; ci and journeys are running; Sharon FINAL is requested.
  - The #55 staging BEFORE is in the plan of record (service_role true on the three functions; AFTER expects false).
- **AR-D2:** ar79/ar-d2, being built by Second Eye. Then Z-UX's guards (exit 4, AUDIT_BRANCH), then its walk.

**Team (current sessions):**
- Second Eye session_01FXjU1jBHXu7WVxuTX7wcbe;
- Sharon session_01FXjU1jy5bH7uXRY9aLVBPL;
- Daisy session_01FXjU1mnNyF3odDwqEbP2gu;
- Z-UX session_01FXjU1kWXxGUCkA94x611ap;
- Pete session_01FXjU1j4DPjH8uLzENV4wKi.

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

**Driver:** trigger trig_01WheS53MVmTRwbKs3itPKNQ every two hours.

**Logs:** plan of record and ACTIVE-GOVERNANCE on `claude/bob-41-master-plan`; doc commits add [skip ci].

**Traps:**
- Verify against main and the files before asserting (colour tokens, M7 placement).
- Never treat an earlier walk as acceptance of a newer sha.
- Check a trigger's session id against the team table before sending; a mis-addressed one must be deleted before it fires.
- Check get_session for unpushed work before archiving any session.
- Reconcile per RECONCILIATION.md before your own retirement.
