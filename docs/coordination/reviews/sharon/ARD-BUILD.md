# AR-D build review: «Menunggu Anda» (menunggu_saya)

Sharon, 2026-12-07 ~02:50Z. Read-only. Head reviewed: ar79/ar-d c95ab6f0cb4c852cd67c58e1bde2f188ad62ca20 (base main 2fb7a377). Conditions: ARD-PREREVIEW-CONDITIONS.md (D-1..D-6, (a)–(d)).
Migration 20270129100000_waiting_for_you_is_one_count_of_every_decision_a_person_owns.sql, 161 lines, sha256 recomputed from the pushed blob: ea211a4fa97a63bede6d16b49dbe302b4eb5e29651e5e16035dbb1f460144daa (matches the builder's).

## Verdict: MET IN CODE, with one required fix (R-1) and CI not yet run

Required: ci green on the head after R-1. There is no PR and no run on c95ab6f0 (API: 0 workflow runs, 0 check runs), so I count nothing as run. The builder's local figures (1481 passed, 3 failed; tsc clean; eslint 0 errors) are the builder's word, in local evidence only. Of the 3 failures, DR-S14 and DR-D02 need storage; L1F4-K05 is the builder's local fixture. CI on a fresh database decides all three; I will read it from the API.

## Each kind against the predicate that authorises its act (read from the restated definitions, not from the comments)

| Kind | Act and its guard | Body | Read |
|---|---|---|---|
| lepas | `pengerjaan_ditahan_periksa`; daftar_pengerjaan FROZEN with `murid_aktif`, professional excluded | frozen, not suspended learner, not professional, `boleh_atas_sesi(..., CAN_MANAGE_SITTINGS)`, latest sitting per learner, assessment and place | equal, same ordering key as daftar_pengerjaan's lateral |
| lanjut | `izinkan_lanjut`: boleh_atas_sesi CAN_MANAGE_SITTINGS, mode POST_TEST, open | open, POST_TEST, requested, not frozen, not protected, not past its shifted deadline, no permission in force, not professional | equal to daftar_pengerjaan OPEN with a request and no permission |
| ulang | `putuskan_percobaan`: boleh_putuskan_percobaan, never requester or learner, refused after a pass | PENDING, same helper, both exclusions, `lulus_berlaku` left out | equal to percobaan_antrean minus the caller's own rows, which the screen shows but the caller cannot decide |
| keputusan | `advance_management_decision`: management_scope_over_node; CR-76 referrer excluded | state not DECIDED, same helper, own integrity referral left out | equal |
| koreksi | `tegaskan_koreksi_kunci`: koreksi_penegas, not own proposal, proposer still allowed | all three | equal |
| integritas | `record_integrity_review`: boleh_atas_sesi CAN_REVIEW_INTEGRITY; professional only for the platform admin | same helper and the same professional rule, undecided | equal to integrity_signals_awaiting_review, without its 200-row cap (the count is the more truthful) |

Conditions: (a) `lingkup` is the school's name only when everything counted is in one school, and every row counted is on the caller's own authority; every source table's institution_id is not null, so the one-school test cannot be fooled by a missing school. The app never draws `lingkup` or `tertua`. MET. (b) registry: one STAFF row, its note names each kind's predicate. MET. (c) counts only (no name, reason, id), columns jenis/n/tertua/lingkup, no parameter. MET. (d) kind C excludes `lulus_berlaku`, with a case and a plant. MET.
Grants: revoked from public, anon, authenticated and service_role, granted to authenticated, asserted in the DO block. 319-S1: `berlaku_murid_kelas` revoked from service_role, granted to authenticated, asserted; its callers (src/lib/pengajar.ts) use the signed-in client. The three older functions are untouched, as agreed. The working context is not read (D-127, fable22.sql:463 unchanged). The app reads through `supabaseServer`, never the service client, and a failed reading draws nothing rather than «nothing waits».
Classes: A2A-T for «counts continue requests through pengerjaan_tenggat_efektif» and PEMBACA_STAF for the pending-correction count are correct; I confirm both. One small gap in the comment: it names key_corrections only, while the body also reads attempt_requests, management_decisions and integrity_signals; it returns counts only in every case. Not blocking.

## R-1 (required): the /pimpinan headline sums kinds the block does not draw

`src/app/pimpinan/page.tsx`: the headline counts `jumlah(tungguAnda)` over every kind, but the block beside it is drawn for `["ulang", "keputusan", "koreksi", "integritas"]` only. A head of department holds CAN_MANAGE_SITTINGS (20270114100000:1141), so a held sitting or a continue request in their classes adds to the headline («3 decisions waiting») while the list shows two lines. The count then says more than the page lets them act on. Counts only, no leak, but it is the very fault AR-D exists to remove (a number and a list that disagree).
Fix: pass the same four kinds to `jumlah(...)` (or draw all six on that page, with links). The test at ard-menunggu-app: `jumlah\(\s*tungguAnda` pins only that the sum is used; make it pin the kinds too, red first, and keep the sum-over-every-kind unit case.
Could reasonably have been anticipated: yes. My D-3 asked that each surface's number equal the lines it draws; the headline was the one place with a free choice of kinds.

## Observations (not blocking)

- O-ARD-1: no plant on the `koreksi_pemilik(proposer)` clause (a lapsed proposer's correction is not countable) or on `r.person_id <> v_me` in ulang. Both are correct in the body; a plant each would keep them so.
- O-ARD-2: `keputusan-tempat` is guarded by the all-schools plant in ARD-D05 rather than a D01 plant; I read D05 and it covers it.
- Sweep of the three older functions stays separate (HARDENING-SERVICE-ROLE-SWEEP.md).

## What I will read when the fix and CI arrive

New head and the migration blob's sha256 (unchanged unless the migration moves); the changed lines of `pimpinan/page.tsx` and its test, red first on c95ab6f0; the `ci` and staging runs from the API, conclusions only. Merge and staging are not mine.

---

## R-1 fix read at 99b77fe8 (2026-12-07 ~02:45Z): MET IN CODE; ci green required

Head 99b77fe8a5f196e75c7a0e4c51ce349c9bd7c8b1, one commit on c95ab6f0 (4 files: pimpinan/page.tsx, menunggu.ts, ARD-A09, manifest). The migration blob is unchanged: sha256 recomputed ea211a4fa97a63bede6d16b49dbe302b4eb5e29651e5e16035dbb1f460144daa. No database change.
- `JENIS_PIMPINAN` (ulang, keputusan, koreksi, integritas) is exported from src/lib/menunggu.ts; the three `jumlah(...)` calls on /pimpinan and the block's `jenis` all take it, so the headline is the sum of the lines drawn. R-1 closed in code.
- ARD-A09 runs `jumlah` over six kinds and requires the sum of the four (a held sitting and a continue request left out), and reads the page source for no bare `jumlah(tungguAnda)` and the block on the same list. The earlier pin at the app test (the headline uses the reading's sum) still matches. Its red-first run on c95ab6f0 is the builder's word; I did not run it.
- My observations (no plant on the `koreksi_pemilik(proposer)` clause or on `r.person_id <> v_me`; the A2A comment naming one table) stay observations: adding them needs new markers in the migration and so a new sha, and the body is correct. Not required.
- Required: `ci` green on the frozen head, read by me from the API, conclusions only. There is no run yet by the builder's account, and none on 99b77fe8 until Bob says «settled»; the builder opens the PR and runs once on the frozen sha, then sends me the sha and the run. I count nothing as run before that. Merge and staging are not mine.

---

## Routing of the «Menunggu Anda» rows: Sharon's answer to the AR-D builder (2026-12-07 ~03:00Z)

Owner's addition (02:36Z): every non-zero count gives an understandable route to the decisions where permissions allow, no ids (D-4 stands). The builder proposes fixed paths or anchors per kind, emitted only where a held pair serves the target (`melayani(p, target)` over `tempatSaya()`), the target re-checking authority as today; the migration and `menunggu_saya` unchanged.

**Accepted as designed, with four conditions.**
1. *A link carries no authority and no identity.* Fixed path or anchor only: no id, no person, no session, no school id, no query that names any of them. The target page re-checks. (As proposed.)
2. *Serving the page is not the same as listing the item.* A pair that may reach /mengajar does not make the page list every sitting counted under `CAN_MANAGE_SITTINGS` (a head of department holds that capability and may hold no teaching pair). The test must therefore pin, per kind and per reader, that the count and the target's own list agree: where a link is drawn, the target draws at least the rows the count says, and where it would draw none, no link is drawn (plain text). A link into an empty page is the original fault («nothing waits» where something does) by another road.
3. *One person, several pairs.* The choice is per kind, by that kind's own predicate and target, never «any pair». A person with a teaching pair and a leadership pair gets lepas/lanjut → /mengajar by the first and ulang/keputusan → /pimpinan by the second; a kind whose target no held pair serves is text. The pure function is tested over exactly those mixed cases (teacher + head, head only, admin only, Studio only, none) and no page keeps a hard-coded href beside it. Plants as proposed (a link with no serving pair; an href carrying an id), plus one: a kind's link pointed at a page that does not list it.
4. *Several schools.* `lingkup` null means the count spans schools; a link to a per-school page then shows the working school's share only. Acceptable only if that page's empty line is still drawn from the same reading (it is, from `menunggu_saya`, so it never says nothing while another school's items wait), and the sentence does not promise that the page lists all N. The builder to confirm and pin.
Anchors named (`#berjalan`, `#pin-antre`, `#kesempatan`) must exist in the target markup; pin each.

**Q1, a held sitting on a closed assignment.** Do not choose (a): a count with no route is the fault being removed, and a note does not make it a route. Do not choose (c) before the facts: dropping it would leave a frozen sitting waiting on its teacher uncounted, and break the parity with `daftar_pengerjaan` (D-1). Establish first whether it can exist: whether closing the window ends or releases a frozen sitting, or whether a held sitting keeps its time past the window («held with their time», 20270119130000; abandoned sittings closed on schedule, 20270114110000). If it can exist, take (b): the «Siapa» list for a closed assignment reachable from where the count points, and a case for it. If it cannot, prove it by a case in the suite, not by a statement, and keep the count as is. Bob reads any staging data; I do not.

**Q2.** Yes, by pair, with conditions 2 and 3: «pair serves the page» is the right presentational test, and the destination's own check stays the authority. The pair test alone is not enough where the capability and the page's scope differ.

**L1F4-K05.** The owner's instruction stands: the cause is established before acceptance. If it fails alone after a fresh reset on the ar-c tree too, it is a seed or order dependency, not AR-D; that is a reason to fix its fixture, not to excuse it. I count it from the `ci` run on the frozen head, from the API, not from a local run.

---

## Z-UX walk of 99b77fe8, received 2026-12-07 ~03:30Z (the walker's word, local; not a run I count)

Z-UX reports the AR-D walk on the R-1 head 99b77fe8 ACCEPTED: 75 assertions passed, 0 failed; 39 steps reached, 0 stopped, at 1280, 390 and 320; no learner name, reason or kind on the reviewer's home or in the /pimpinan block, and no integrity row for a reviewer in another school (MF's D-3 and D-4); the count line equals the rows' sum (the R-1 property seen on the screen). Evidence: claude/audit-79-world 7acf97f3, audit/79/tangkapan/99b77fe8/ar-d-hijau/BACA.txt. Local stack, no CI. I have not read the capture; this is the walker's account and supports, but does not replace, `ci` green on the frozen sha, which I read from the API. A harness note: on main's red set (b64c9444), M1-kelas and M5-kelas were red for a stale class id in Z-UX's harness (fixed b9dc46fe); their home-page halves were genuinely red there.
