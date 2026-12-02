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
