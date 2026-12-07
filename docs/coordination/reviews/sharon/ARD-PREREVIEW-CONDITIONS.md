# AR-D («Waiting for you», C-4; L-45, L-58, L-69, L-83): my conditions, given BEFORE the design (Sharon, 2026-12-02 ~06:50Z)

**Why in advance:** Bob's pace note (06:32Z) lets reviews run as soon as something is ready. Second Eye can design to these, and I will pre-review the design against them.

## What exists today (read on main)
- **Retake requests:**
  - `percobaan_antrean(p_institution)` is the queue;
  - `putuskan_percobaan` is the action;
  - `boleh_putuskan_percobaan(session)` is the authority helper the queue already filters on (20270114100000);
  - the queue returns `requested_by_person_id = v_me`, so a reader's own request is identifiable.
- **Key corrections:**
  - `koreksi_kunci_antrean(p_institution)` is the queue, filtered by `koreksi_pemilik` / `koreksi_penegas` (20270115110000);
  - the second person must differ from the first.
- **Continue requests:** `izinkan_lanjut` (20270121240000).
- **Releases:** `assign_release`.

## Conditions
1. **One authority per kind.** Each kind's count is read from the **same predicate the action's RPC checks**:
   - `boleh_putuskan_percobaan` for retakes;
   - `koreksi_pemilik` or `koreksi_penegas` for corrections;
   - the continue and release RPCs' own checks.
   - Better still, from the existing queue RPC itself. **Never a page-side role guess** and never a second, parallel rule.
   - **Pinned:** a plant that widens the count's predicate is caught.
2. **Count only what the reader can act on.**
   - **An item the reader cannot decide is not counted as «waiting for you».** For example, their **own** retake request (approver ≠ requester), or a correction they proposed, which needs the other person.
   - If it is shown at all, it shows as «waiting for someone else» with no decision affordance.
   - **Red first:** a requester who is also an approver sees their own request outside their count.
3. **Disclosure.** A count or list item never reveals a decision the reader doesn't own, and never anything the action itself wouldn't let them see:
   - no other teacher's request in a class the reader doesn't hold;
   - **no integrity-review reason** (L-134: an integrity review's «tidak dapat dihitung», never why);
   - no reason text beyond what the queue RPC already returns to that reader.
   - **Counts are per reader, scoped like the queue:** a total over the institution must not leak the existence of decisions in places the reader has no authority over.
4. **Professional learning (C-B1's lesson).** A professional-learning sitting is excluded wherever the corresponding queue excludes it. That is the same source-row rule, not just the same gate.
5. **The empty line** («nothing waiting») appears only when **every** kind the reader owns is empty, read from the same sources as the counts, so the two can never disagree.
6. **The usual:**
   - every new read is SECURITY DEFINER with search_path pinned, ADR-0021 grants, and a registry row (or `exec_release` for an internal helper);
   - a migration's sha comes to me;
   - red first;
   - the callers swept across `src`, `scripts`, `audit` and `.github`;
   - lint in the local evidence.

*These are design inputs, not yet verdicts. The design pre-review will check each.*

## The design pre-review (Second Eye's draft, 06:38Z): APPROVED in shape, with conditions D-1 to D-6 (2026-12-02 ~07:00Z)
**Answers to §7.1.**
- **(a) The shape: yes.** One `menunggu_saya()`:
  - SECURITY DEFINER, stable, keyed on `auth.uid()`, **with no person parameter**;
  - counts only, with each kind on its act's own predicate;
  - a kind the reader doesn't own returns **no row** (not a zero).
  - That meets my advance conditions 1 and 2. The static pin, one source for every block and empty line, meets condition 5 and is the right cure for C-4 recurring.
- **(b) F (integrity observations): yes, in AR-D.** It is a fourth C-4 sighting: an empty line that is false while observations wait.
  - Counted on `boleh_atas_sesi(…, CAN_REVIEW_INTEGRITY)` only. Count only, **never a reason** (L-134).
  - Its owners can already read the observations on /studio/integritas, so the count discloses nothing new.
- **(c) A count of A (held sittings): allowed, with D-3.**
  - The same reader's «Siapa» panel already says «ditahan», and `daftar_pengerjaan` already gives that reader `murid_aktif`. A count adds nothing they can't see.
  - **But** `pengerjaan_ditahan_periksa` (20270114100000:704) **refuses while the learner's account is suspended.** So, under my condition 2, a sitting held for a suspended learner is **not** «waiting for you».

**Conditions:**
- **D-1 (the source rows): A and B count exactly the sittings that the reader's existing read lists**, `daftar_pengerjaan` and «Siapa». That includes its **professional-learning exclusion** (C-B1's lesson) and its class and place scope. Pinned: a professional sitting held in the class counts 0 for the teacher.
- **D-2 (the institution scope):** the working-context school is resolved **server-side** (the same resolver the queues use), never a parameter.
  - `lingkup` names only a scope the reader holds. If it is only a label, it is the reader's own node or role, never another place's name.
  - `tertua` reaches the client only for ordering, which is acceptable, since it concerns the reader's own items. **It is not rendered.**
- **D-3 (actionable only):**
  - A counts held sittings the reader can resume or close **now**, so it excludes a learner whose account is suspended (`orang_ditangguhkan`), exactly as the act refuses.
  - The same applies to every kind: if the act would refuse this reader for this item (own request, own proposal, own referral, a suspended learner), the item isn't counted.
  - **Pinned per kind** with the exclusions named in §6, plus the suspended case for A.
- **D-4 (disclosure):**
  - The function returns only `(jenis, n, tertua, lingkup)`, with no ids, names or reasons. ARC-D asserts the exact column set.
  - The links go to the existing queues, which keep their own authorisation, as designed.
- **D-5 (the plants, adding to §6):**
  - one plant per kind that widens its predicate to the role alone, without the act's helper. Each must be caught;
  - plus the professional-learning case (D-1) and the suspended case (D-3).
- **D-6 (the usual):**
  - ADR-0021 grants and **one** `client_rpc_registry` row (STAFF, CAPABILITY);
  - the migration sha to me;
  - red first;
  - the callers swept (`src`, `scripts`, `audit`, `.github`);
  - Pim-A's own-referral fix pinned (it no longer counts the reader's own referral, and still lists it as «waiting for others»);
  - lint in the local evidence.
- **§4 (R-2) and §5 (L-83):** words and layout are Daisy's. I have no security point there.

## Daisy's question (via Second Eye, 06:53Z): the integrity row on /pimpinan Bagian A as well as Studio? **Yes** (2026-12-02 ~07:15Z)
- The count is per reader, from the one function, on `boleh_atas_sesi(…, CAN_REVIEW_INTEGRITY)` only. A leader without that capability gets **no row** there, so the surface is only where an owner sees it.
- **Condition:** both surfaces read the same `menunggu_saya()` row, with no second count. That is D-1/D-4's single source. Count only, never a reason (L-134).

## Inherited from AR-C 322 (~08:55Z)
- **Kind C (extra-attempt requests)** excludes a request whose learner has a certifying pass in force (`lulus_berlaku`). Approving it is refused, so under D-3 it is not «waiting for you». It reappears if the pass is invalidated.
- *(~09:05Z)* This now matches AR-C's ruling (b): a PENDING request whose learner has passed **leaves the approver's queue**, so kind C follows the queue, with no separate rule.

## Answers to the AR-D builder, 2026-12-07 ~02:25Z (via Bob; the builder's questions at 02:15Z; migration sha f6857788… at that time, nothing pushed)
- **319-S1:** the revoke and DO assertion on `berlaku_murid_kelas` (a narrowing; ARD-D04 red-first) are **required and accepted.** **No sweep of `daftar_pengerjaan`, `my_cycle_state` or `session_outcome` in AR-D:** those are existing grants, and changing them is a separate security decision (the owner's). No service-role caller of any of the four exists in `.github`, `scripts`, `audit` or `src/proxy.ts`. The arc-c4:222 pin stays. **A separate optional hardening item** for the owner (each one's fail-closed without a person to be shown first) is on my list, not in AR-D.
- **(a) Working context:** **accepted.** D-127 forbids reading it, so `menunggu_saya` counts across the schools where the caller holds authority. **This supersedes my D-2 «the working school».** Conditions, each with a red case: each school's count applies that school's own authority predicate; an expired or revoked assignment counts nothing; `lingkup` names a school only where the caller holds authority; a plant counting across all schools is caught.
- **(b) Registry:** one STAFF row with authorisation kind null: **accepted if** the note names each kind's predicate and a test pins each count to the underlying screen's predicate (D-1, professional exclusion included).
- **(c) A2A-T01 class T:** **accepted if** the body has no deadline arithmetic of its own and asks `pengerjaan_tenggat_efektif`. To check on the body.
- **(d) D2R-H18 PEMBACA_STAF:** **accepted if** the count reuses `koreksi_penegas`'s own predicate, so a proposer never counts their own correction, and only a number is returned.
- **Review when pushed:** the sha recomputed; the body against these conditions; grants and registry; the red and green; lint and tsc; ci from the API.

