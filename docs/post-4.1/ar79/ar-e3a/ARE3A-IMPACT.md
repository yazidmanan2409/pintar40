# AR-E · E3a · the shared «may do / why not» read, one first user: impact map

Status: DRAFT for Bob, Sharon and Daisy. Read from main d6f754e4; a code reading, nothing run. Each statement is a hypothesis until a red test walks it.

**Root cause (one line):** a screen decides whether to offer an action from its own reasoning, not from the refusal rules the database applies when the action is pressed (C-7), so a button can be offered that the database will refuse, and the refusal then says something less true than the cause.

**Scope:** one read function that answers «may do / why not» with the action's OWN refusal codes, and ONE first user of it. Not here: the other eight buttons (E4a to E4c), the transfer helper and what the receiving school may learn (E5), the PIN-recovery line (E3b). Sol's qualification stands: the action's own refusal at press time stays the final decision; the read never replaces it.

**The existing pattern to reuse (no new framework):** `publish_readiness(p_course)` (20260912200500, names the finding in 20260914160000, codes in 20261016100000) is a database read that returns blockers as codes, and `enforce_release_publish_readiness` applies the same rule at the action. E3a copies that shape: the read and the refusing action call ONE rule function, so the codes cannot drift apart.

## Where each of the nine buttons stands today (code reading)

| Code the database raises | Buttons | Surface that would show it | Word today |
|---|---|---|---|
| `ASSIGN_PASS_MARK_MISSING` (PR050 DETAIL; shown as `PASS_MARK_MISSING`) | #1, #2 | /mengajar/[kelas]/siapkan, at «Sediakan» | `mengajar.sedia.kode.*` (after pressing only) |
| `QUICK_PASS_MARK_MISSING` (the same PR050, mapped) | #3 (and #8 page) | /mengajar/[kelas]/uji-cepat, at launch | `mengajar.cepat.tolak.ketuntasan` (after pressing only) |
| `ASSIGN_PRE_TEST_MISSING`, `ASSIGN_POST_TEST_MISSING`, `ASSIGN_PRE_TEST_TOO_SHORT`, `ASSIGN_POST_TEST_TOO_SHORT` | #1, #2 | siapkan | `mengajar.sedia.kode.*`; the page re-derives it loosely in `instrumen()` |
| `ASSIGN_CYCLE_OVERLAP`, `ASSIGN_EXPOSED_CONTENT` | #1, #2 | siapkan | after pressing only |
| `ASSIGN_RELEASE_NOT_PUBLISHED`, `ASSIGN_WINDOW_INVALID`, `ASSIGN_EXISTS`, `ASSIGN_CLASS_INVALID`, `ASSIGN_NOT_ALLOWED`, `ASSIGN_CONTEXT_MISMATCH` | #1, #2 | siapkan | after pressing; these are press-time states, not offered-state |
| `RELEASE_MOVE_STARTED`, `RELEASE_MOVE_NO_CYCLE_DEFINITION` (PR060 DETAIL) | #4 | /studio/paket/[course] «Koreksi» | `KODE_PINDAH` words exist (DAISY-31) |
| `TRANSFER_SOURCE_CLOSED`, `TRANSFER_ALREADY_ENROLLED` (PR040 DETAIL) | #5 | /konfigurasi «transfers» | `galat.transfer_source_closed` (see L-38 below) |
| *(none: `transfer_terima` does not check a closed source)* | #6 | /konfigurasi «transfers» | no code to word |
| ~~none: no result-in-force rule anywhere, L-67~~ CORRECTED (Daisy, via Bob 23:01Z): the rule EXISTS since 20270125100000, `CERT_REVIEW_RESULT_NO_LONGER_PASSES` | #7 | /konfigurasi/sertifikat | press-time line `studio.koreksi.galat.cert_review_result_no_longer_passes` exists; only the offered-state sentence `studio.koreksi.sertifikat.tidak_lulus` is missing |
| *(none: `soalUjiCepat` turns any RPC error into an empty list, `pengajar.ts:643`)* | #8 | /mengajar/[kelas] and /langkah | the empty state, which offers no way on |
| *(to confirm: whether the database enforces the chapter-line rule Siapkan applies)* | #9 | /mengajar/[kelas] «Siap», the f4 card | none yet |

**The three missing lines (words before code, for Daisy):** (1) #3, the quick-test pass mark: the word exists but is shown only after pressing; the offered-state line is missing (and the case is only for assignments that predate school pass marks; to confirm); (2) #8, no chapter available for an Uji Cepat: no code and no line, and an RPC error is read as «empty»; (3) ~~#7: no rule, so no code and no line~~ CORRECTED: the rule and its press-time line exist; only the offered-state sentence (`studio.koreksi.sertifikat.tidak_lulus`, drawn instead of «Tetap berlaku» when the result no longer passes) is missing, so E4c shrinks to that offered state. Daisy's batch (lane-daisy 667cbe1b): #4 needs no new line (the two `studio.terbitan.kode.release_move_*` keys serve offered and press-time); #3 no new key (show `mengajar.cepat.tolak.ketuntasan` in the offered state); #8 two new keys `mengajar.cepat.bab.kosong.jalan` and `mengajar.cepat.soal.gagal`, and an RPC error never draws the «empty» line; #9 waits on E4b4's map.

## Who sees `galat.transfer_source_closed` today (L-38, to be confirmed by a red test)
`transfer_execute` (20270123150000) runs for a person with `CAN_AUTHORIZE_TRANSFER` at EITHER the receiving or the sending school (`can_on_node(... to_institution_id) or can_on_node(... from_institution_id)`), and the action shows the refusal's text to whoever pressed. So today the receiving school's administrator can be shown «Pendaftaran murid ini di sekolah asalnya sudah ditutup setelah permintaan pindah ini dibuat, misalnya karena kenaikan kelas»: the reason the sending school closed the enrolment, which Sharon's C-3 condition (2) says is the sending school's record. This is E5's, not E3a's. E3a must not widen it: the shared read returns the code only to the people the action's own authority already allows, and for a transfer returns a boolean to the receiver.

## The first user (a decision for Bob; my recommendation)
**#4, Studio «Koreksi» (`move_learning_assignment_release`).** One RPC, two codes, both with words already approved (`KODE_PINDAH`), one page, no cross-school confidentiality, and the read can be proven to agree with the press-time refusal in one red test each (started → `RELEASE_MOVE_STARTED`; target release with no cycle definition → `RELEASE_MOVE_NO_CYCLE_DEFINITION`). The alternative is #1/#2 (`assign_release`), the first named by the owner's L-79, but it carries eleven codes and a trigger that raises the pass mark separately, which makes it E4b1's whole size. If #4 is the first user, E4a shrinks to its reverse sweep and Bob may fold it away.

## What E3a builds (if Bob agrees)
- One migration: a rule function for the first user's action, the read that returns its codes, and the action RPC restated to call the same rule function (same codes, same SQLSTATE). Revoke by name, DO-assert grants, `client_rpc_registry` updated, migration-count pins +1.
- Page: the button's enabled state and its line read the codes; the press-time refusal still shows by name.
- Red first: a plant that makes the read disagree with the action turns a test red; a test that the read and the refusal give the same code for each state; a test that a person outside the action's authority gets no codes.
- Words: none new if the first user is #4 (both lines exist); the offered-state sentence («why not» before pressing) is the one new line, requested from Daisy once, with the three missing lines above.

## Word needs once per unit
From Daisy, one batch: the offered-state «why not» line for #4's two codes (or confirm the existing lines serve before pressing), and the three missing lines (#3, #8, #7) for E4b2, E4b3 and E4c, so no unit asks twice.

## Later units this map fixes the cuts for
E3b = the PIN-recovery check (L-76 line on every PIN-recovery refusal; a regression check, `lupa.pin.reset_sekolah`). E4b splits as #1/#2, #3, #8, #9. E4c = #7. #5 and #6 go to E5 with the helper and the receiver's boolean.

## Sharon's seven findings (22:55Z, relayed by Bob 23:02Z) and Bob's ordering ruling
Ordering: **KC1 first.** KC1 creates the ONE «assignment has started» predicate, used by `koreksi_kunci_pindah` and `move_learning_assignment_release`. E3a's rule function for #4 then CALLS that same predicate (no second copy). E3a builds after KC1.
1. Ordering as above (one predicate, three callers: the move, the correction, the read).
2. **No existence oracle:** the read authorises first, with the action's own capability. An unauthorised caller gets the same empty answer for a missing release and a forbidden one. Tests: an outsider, another school's admin, anon.
3. **Codes only,** never counts or names.
4. **Grants:** the client RPC to `authenticated` only; revoked by name from PUBLIC, anon, service_role; DO assert with `aclexplode`; `search_path` pinned; no dynamic SQL; `client_rpc_registry` updated; the action keeps its own authorisation and its PR060 SQLSTATE/DETAIL unchanged.
5. **Stale offered state:** a learner starts after the page loads; the press refuses with the SAME code and the page shows its word. Red test, plus a plant where the read and the action disagree.
6. **E4c:** reuse the result-in-force authority (CI-1's helper, `my_cycle_state` / `session_outcome`); the rule exists (20270125100000).
7. **E4b3:** the error state is distinct from the empty state (`mengajar.cepat.soal.gagal`).
