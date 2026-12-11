# E5 build-ready summary (Second Eye, 11 Dec 2026): for Sharon and Bob

Branch `ar79/e5`, head c1e93df2 (ar79/e4d e094ac2e merged in, pins 334), not pushed; the full preflight runs next. Migration `20270131170000_a_receiving_school_is_told_only_that_a_transfer_cannot_be_carried_out.sql` (LAST).

## Functions and grants
- `transfer_source_usable(p_transfer)` boolean: the ONE rule (source enrolment PENDING or ACTIVE).
- `transfer_caller_is_sender(p_transfer)` boolean: the ONE expression of the side (CAN_AUTHORIZE_TRANSFER over the SENDING institution; a caller holding both is the sender's).
- Both internal, security definer, search_path pinned, revoked from PUBLIC, anon, authenticated, service_role.
- `transfer_actions(p_transfer)` jsonb: codes only, one code: TRANSFER_EXECUTABLE, or the caller's side's code (TRANSFER_SOURCE_CLOSED for the sender, TRANSFER_NOT_EXECUTABLE for the receiver). Authorises first with transfer_execute's own capability on either institution; a teacher, a learner, a missing transfer and a signed-out caller get the same `[]`. Authenticated only; registry row CAPABILITY / CAN_AUTHORIZE_TRANSFER.
- `transfer_execute` patched IN PLACE (signature and ACL untouched): asks both helpers; the receiver's refusal is PR040 / TRANSFER_NOT_EXECUTABLE, message «this transfer cannot be carried out», no hint.
- The migration asserts BY NAME (condition 4): both helpers executable by none of PUBLIC, anon, authenticated, service_role; transfer_actions by authenticated alone; search_path pinned on all three; neither function still holds a copy of the rule or of the side expression.

## Her conditions
1. Other doors (read from each latest definition): transfer_authorize and transfer_reject raise only «transfer not found», «authorization must come from the counterpart institution», «not authorized»; transfer_terima raises TRANSFER_NOT_FOUND / NOT_OPEN / PERIOD_INVALID / PROGRAMME_INVALID / PLACE_INVALID; pindah_masuk returns person name, sending school name and code, the request reason (by design), created_at and status; the transfer row holds ids and status; transfers_audit writes `transfer.<status>` rows with person and institution ids and record_classes. None carries enrolment state, so there is NO door beyond transfer_execute. E5-D04 proves it: each read RAW with the source closed (pindah_masuk REQUESTED and AUTHORIZED, the row, the audit rows, transfer_authorize, transfer_reject: message, detail, hint, row), searched for source, closed, kenaikan, rollover, left, ended, completed, TRANSFER_SOURCE_CLOSED, end_reason, valid_to: none; a plant that makes pindah_masuk say «source closed» is seen.
2. The receiver is never given TRANSFER_SOURCE_CLOSED by the read (E5-D01), read and press agree for sender, receiver and Admin platform (E5-D01), and the page draws the «Jalankan» form only when the read says TRANSFER_EXECUTABLE or gave no answer (E5-A01, with a plant).
3. ONE helper for the side; a plant gives the read a disagreeing copy and E5-D03 sees it; further plants: the side forced in the read, forced in the press, the sender's reason added to the receiver's answer, a raw message carrying the sender's fact, a second copy of the usable rule (seen on a PENDING source).
4. Grants asserted by name (above).
Plus E5-A02, the reason-writers source check (only transfer_request and transfer_minta write transfers.reason by each function's last definition; transfer_reject writes rejection_reason; a new writer fails until classified; three plants).

## Tests and red-first
E5-D01 (sides and codes), E5-D02 (the press RAW against 15 sender facts; the sender keeps its cause; Admin platform the sender's; nothing written), E5-D03 (grants, registry, signature, transfer_execute's grants unchanged, plants), E5-D04 (the other doors), E5-A01 (executes kodeAntarSekolah, kunciKode, t: Daisy's key and words exactly in ID and EN, none of the sender's facts, never ACTION_FAILED; the page chooses by the returned code), E5-A02. Z-V5-01 passes UNCHANGED for the sender. RED FIRST (seen, first build): without the migration E5-D01 failed (transfer_actions does not exist) and E5-D02 showed today's leak: the receiver's press answered PR040 / TRANSFER_SOURCE_CLOSED / «the learner's enrolment at the sending school has closed since the transfer was authorised». The unmigrated state was NOT re-run after the four conditions (D04 and the helper plants came later). Targeted on the merged head: E5-D01..D04, A01, A02, Z-V5-01 PASS; static gate only the 8 known env rows; no fixture restated.

## Words
Daisy's one key `galat.transfer_tak_dapat_dijalankan` exactly as in are5-harapan.json (SAMA 1/1); the sender's key unchanged.

## Open
- (a) Her observations (a) and (b) (transfer_execute's «not found»/«not AUTHORIZED» before its authority check; TRANSFER_PERIOD_MISSING to the sender) are untouched, carried to the owner's list.
- (b) If a transfer_actions read ERRORS the page falls back to drawing «Jalankan» (the database still decides, and the receiver then gets the neutral refusal): fail-closed instead on request.
- (c) transfer_terima and transfer_authorize get no side-aware refusal because they leak nothing.
- Not claimed: ci, journeys, Z-UX's walks, Daisy's pass beyond the words, staging.
