# E5 build-time concerns (before preflight; no code seen: ar79/e5 is not pushed) · Sharon, 2026-12-11 06:29Z

Read: Bob's summary (06:23Z), my E5-CONTENT-CHECKLIST, E5-POINT4-RULING, and the live definition of transfer_execute (20270123150000). Raised from the design and the test list; a build-time «nothing» never stands in for FINAL on the frozen sha.

**Conditions (cheap now, costly after preflight):**
1. **Sweep every other door the sender's enrolment state can leave by.** transfer_execute is one. List every function and read that can raise or return a fact derived from `from_enrollment_id` or the sender's record to a receiving-school caller (`transfer_authorize`, `transfer_reject`, `pindah_masuk`, any email, notification or audit row the receiver can read) and give each a receiver-side test on the RAW answer (message, detail, hint, row) with the same greps as checklist point 3. If the list is empty besides transfer_execute, say so in the summary.
2. **`transfer_actions` for the receiver never carries the sender's code.** A test: the receiver's `transfer_actions` for a source-closed transfer contains the neutral code and never TRANSFER_SOURCE_CLOSED; the sender's contains the true one; a caller holding authority at BOTH gets the sender's view. The receiver's page must not draw a pressable «execute» that can only fail: it draws the neutral line instead (the screen asks `transfer_actions`, checklist 8).
3. **The side decision is one expression in the database** (`can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id)` wins over the receiver's), used by `transfer_execute` and `transfer_actions` alike (through one helper or the same call), with the plant «a side chosen from a client argument» impossible by signature (neither function takes a side).
4. **ACL BEFORE captured live** for `transfer_execute(uuid)` (as learned on E4a), and the migration asserts `transfer_source_usable` closed to all four roles and `transfer_actions` authenticated only, by name.

**Observations to answer in the summary (not conditions unless the answer is bad):**
- `transfer_execute` raises «transfer not found» and «transfer is not AUTHORIZED» BEFORE its authority check, so a signed-in stranger who knows an id learns whether it exists and its state; existing, unguessable ids, so low. If the patch can ask authority first without losing the row lock, do it; if not, say it is carried.
- The mirror of C-3: TRANSFER_PERIOD_MISSING tells whoever presses (including the SENDING school) that the receiving school has not chosen the school year. A receiver fact, not the learner's, and low sensitivity; carry it to the owner's list rather than widen E5 (a sender word is Daisy's).
- With the reason ruling (E5-POINT4-RULING), point 4 is closed; I still want the writers-of-transfers.reason source check.

Nothing else I can see from the design.
