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

---

## Routing build at 44c91b49: Sharon's review and answer to the builder's one limit (2026-12-07 ~04:00Z)

Head 44c91b493237e6bc5c1036e27db0a5a710e0b059 (15 files, +554 −31). The migration blob is unchanged (sha256 ea211a4fa97a63bed… recomputed from the blob, no supabase diff). I read `rute`, `hitungMenunggu`, `urutMenunggu` (src/lib/menunggu.ts), `pilihTertahan`/`berjalanTertahan`/`bacaTugas` (src/lib/pengajar.ts), the three pages, the block, and the tests ARD-A10, A11, A13, A14 and ARD-D03/D07. The run result is not mine to count: no `ci` run exists on this head by the builder's account (the 1489 passed / 2 failed local run is the builder's word).

**Verdict: MET in code on routing; required: `ci` green on the frozen head, read by me from the API.**

What I checked against my four conditions (e2ae9b98):
1. *No authority, no identity in a link.* `rute()` returns fixed paths only; ARD-A10 checks every address against a path-only pattern and has a plant that carries an id. Met.
2. *Serving a page is not listing the item.* Each kind is routed by its own target's rule: the pair must serve the page (`melayani`) AND carry the capability the act needs. Studio kinds follow `tabStudio`, so there is no fallback to Studio's home. A teaching-only pair carrying no CAN_MANAGE_SITTINGS gets no link; a dean gets only «keputusan». ARD-A10 has three plants (every kind linked; a link to a page that lists none; «any pair»). Met.
3. *One person, several pairs.* Chosen per kind (`ada(jalur, syarat)`), tested for a head with a teaching pair. Met.
4. *Several schools.* The route is a way there only; ARD-A11 pins that no sentence of the block says «di bawah / di sini / semua / daftar / below / here / all / list», in either language, and that /mengajar draws no second empty line of its own. Anchors `#berjalan`, `#pin-antre`, `#kesempatan` are pinned in the target markup; `id="berjalan"` sits on the section's own `div`, which is drawn whether or not it holds rows. Met.

Q1 (b), held sitting on a closed assignment: `pilihTertahan` is pure and tested (ARD-A13, one plant); `berjalanTertahan` confirms each candidate against `daftar_pengerjaan` (FROZEN and the learner still active), so the list and the count share one authority (D-1, ARD-D03/D07). Met.

**The builder's one limit.** The count is on authority (CAN_MANAGE_SITTINGS over the place, parity with `daftar_pengerjaan`) while /mengajar lists the working school's classes of the reader's teaching appointments. An administrator who also teaches class X is counted for every held sitting in the school but /mengajar draws X's; likewise across schools. The builder did not narrow the count and asks: «Is that enough, or do you want the count narrowed on a surface?»

**My ruling: do not narrow the count; the link as built is enough, with one small pin.**
- Narrowing on a surface would break D-1 (the same person would see two numbers for one authority) and would uncount a frozen sitting the person owns and nobody else is positioned to release. An unseen decision is the worse fault. The count stays the reading's.
- The route does what my condition 1 asked: a link is drawn only where the reader holds a pair that serves the page and carries the capability; an administrator who does not teach gets plain text, not a link to a page that would list none of it.
- What remains is a *partial* route for a mixed reader (counted for the whole school, the page lists their classes). That is honest as built because (i) the sentence promises no list (A11, both languages), (ii) the per-row marker «{n} menunggu keputusan Anda» is a fact about that row only and is not presented as a sum, (iii) /mengajar draws no «nothing waits» line of its own beside the reading's. The section's own empty line «Tidak ada yang sedang berjalan.» is about what is open, not about what waits, and stays true.
- **Pin (small; asked, not a blocker for the verdict, to land before the freeze):** one executed case in ARD-D (or ARD-A14) for the mixed reader: a person with an administrator appointment over the school and a teaching appointment on class X, a held sitting in class Y they do not teach. Required result: `menunggu_saya` counts it (lepas = 1), `daftar_pengerjaan` over Y lists it for the same person (D-1), and `rute` still returns the /mengajar link (the person has a teaching pair with the capability); and a plant that narrows the count to taught classes must fail. If ARD-D03's five cases already include a class the reader does not teach, say so with the case name and nothing needs adding.
- Say the limit in the record, not on the screen: `ARD-BUILD.md` should name this as a known, accepted partial route (count by authority, list by teaching appointment). The owner may later want a leader-side surface that lists school-wide held sittings; that is a product decision, and not a reason to change the count.

**Observations (not required):**
- `/mengajar` reads `daftarPengerjaan` once per running assessment for the marker and again inside `berjalanTertahan` for held ones: N+1 definer calls per page load and a duplicate for held rows. Read-only, no leak (only a number leaves `hitungMenunggu`, and `data-menunggu-baris` carries an integer), so it is a cost note for the builder, not a finding. Reusing the list already read would be cleaner.
- `hitungMenunggu` counts the same two readings as `menunggu_saya` but does not apply `pengerjaan_tenggat_efektif` for the continue case; the marker is per row and explanatory, never summed to the headline, so a difference cannot show as a wrong total. If the builder wants the marker to match the headline exactly, the DB reading is the one to read from, not a re-derivation.
- Could reasonably have been anticipated: yes. A count by authority over a page listed by teaching appointment is the same shape as the earlier «a pair that serves the page does not list the item» point (condition 2); the builder met it and reported it instead of hiding it, which is the right course.

**Required (written as a condition):** required: `ci` green on the frozen head, every job ran and succeeded (ruleset 26345615 verdict job), read from the API by me after Bob says «settled». L1F4-K05: the builder's account is an order dependence fixed in selftest/db/l1f4.sql; I count it only from `ci` on the frozen head, not from the local run.

---

## Pin received and Daisy's M1–M4, read at 8bd4ca79 (2026-12-07 ~03:55Z)

Head 8bd4ca79c94014fdb7d0aca64de4d31bc5fb3182 (9 files, +213 −13 over 44c91b49). No supabase change; the migration blob sha256 recomputed ea211a4fa97a63be… (unchanged). The builder's local runs (1491 passed, 2 failed for storage; 24 ARD cases green) are their word, not a run I count.

- **My pin (mixed reader): met.** ARD-D08 (DB) answers `1|1|0`: menunggu_saya lepas = 1, daftar_pengerjaan over the other class lists it FROZEN for the same person, zero teaching appointments on it. The plant rewrites the real function at its `/* ard:lepas-tempat */` marker (present at line 54 of the migration) to narrow the count to taught classes and requires the answer to change; the case fails if the marker goes missing, so the plant cannot pass by doing nothing. ARD-A10 adds the administrator who also teaches (routed to /mengajar#berjalan, /konfigurasi/kesempatan, both Studio tabs). The limit is written in the builder's ARD-BUILD.md. Met.
- **M1–M3 (presentation, src only).** One shape for the block (eyebrow label, spacing, one gap); `tanpaJudul` drops the visible label on /pimpinan and keeps the section named by `aria-label`; the «PINTAR proposes, a human decides» line on /pimpinan is drawn only when decision cards exist (it was true of nothing else on that page). No data, read or grant touched. No finding.
- **M4 (class card).** The running-assessment lines leave the class card; each assessment is named and counted once below. Presentation only.
- **C6 (Daisy, accepted by Bob): /studio/tinjau no longer draws the block.** The page still calls `menungguSaya()` and keeps its empty line guarded by `garisKosong(tungguAnda, ["koreksi"])`, so «nothing waits» is never said over a correction waiting elsewhere (my earlier condition on the empty line holds). The route to /studio/tinjau still comes from Studio home and /pimpinan. No finding.

Verdict unchanged: MET in code. Required: `ci` green on the frozen head, every job ran and succeeded, read from the API by me after Bob's «settled»; L1F4-K05 counts only from that run.

---

## Frozen candidate 608d9389: Daisy's M4 final, read (2026-12-07 ~04:45Z)

Head 608d938970e5dc3a45dd4c0e921b55d77ec25f1c on ar79/ar-d (5 files, +58 −22 over 8bd4ca79). No supabase diff; the migration blob sha256 recomputed ea211a4fa97a63be… (unchanged). The change moves «Lihat murid yang belum mengumpulkan» from the class card to each «Sedang berjalan» row with that row's own count: `belumMengumpulkan(b, murid) = max(0, murid − mengumpulkan)`, the same two numbers the row's «n/m mengumpulkan» already draws, so it adds no new read and no new disclosure (a number, no learner, no id); zero draws no action. The class card filters the `f1` act out; B5C-BERANDA-K01's regex was replaced by a stricter one that pins the filtered card (the old pin is not relaxed). `menunggu_saya` is untouched. No finding.

Verdict: MET in code. Required: `ci` green on the frozen head, every job ran and succeeded, read by me from the API after Bob's «settled». The builder's local run (1491 passed, 3 failed: two need storage, BOB26-K01 needs CARD_PEPPER set and was green alone with the CI-only value) is their word; I count none of it, and BOB26-K01 counts only from `ci`.

---

## Settled head ee51e051: delta from 608d9389 read (2026-12-07 ~07:05Z)

Head ee51e0510643fcd6f964078d7638889ddf9dd503 on ar79/ar-d, asked by Bob (06:56Z): does anything in the delta from 608d9389 change my verdict? Read from the diff itself (3 files, +39 −0; four commits ba2deeed, 22b002ea, b1c5f8d6, ee51e051).

- **`supabase/`: no diff.** The menunggu_saya migration blob sha256 recomputed at both heads: ea211a4fa97a63be… (unchanged). No grant, read, function or route string moved.
- **`src/lib`, `src/proxy.ts`, `.github`, `scripts`, `audit`: no diff.** Nothing under my permission, privacy or evidence checks is touched; `src/lib/menunggu.ts` (the fixed route paths) is unchanged.
- **`src/app/experience.css` (+11):** `scroll-margin-top` for `#berjalan` (≤360 px), `#pin-antre` and `#kesempatan` (base, <1024 px, ≤360 px), and `.pin-row:focus-visible` drawn inside the row (outline-offset −2px). Styling only: no content, no data, no disclosure. The anchors are the same fixed destinations the routes already use (`#pin-antre` exists at pimpinan/page.tsx:186; `#kesempatan` at DaftarAntrean.tsx:51).
- **`selftest/ard-menunggu-app.test.ts` (+18):** pins the rules above and the premise that `.pin-list` still clips. Adds assertions only; none removed or relaxed.
- ~~**Note, not a finding:** `id="kesempatan"` is also passed to `FokusPanel` on /pimpinan (page.tsx:156). If both render on one page the id is not unique. That predates this delta, the margin rule applies to either, and no route text changes; it belongs to Daisy/Bob if they want it tidied. Could reasonably have been anticipated: yes, a long-standing pattern.~~
  **Withdrawn (Bob 07:00Z, checked by me at ee51e051):** `FokusPanel` (src/components/FokusPanel.tsx) renders nothing; its `id` prop is the element it focuses via `document.getElementById`, so `DaftarAntrean`'s `<section id="kesempatan">` is the only element with that id. No duplicate; my reading of `page.tsx:156` as a second id was wrong. Nothing to tidy; verdict unchanged.

Verdict unchanged: MET in code. Required: `ci` green on ee51e051, every job ran and succeeded, read from the API by me from the run ids Bob sends; L1F4-K05 and BOB26-K01 count only from that run. The builder's, Z-UX's and Second Eye's local results are their word. My FINAL comes after that read.

---

## FINAL: AR-D on bd91d359 (2026-12-07 ~08:20Z)

Frozen head bd91d359ace6eda553fbd1d5d8bfc75f22fa6cca (PR #53, ar79/ar-d to main; parent ee51e051). Delta from ee51e051: `selftest/ard-menunggu-app.test.ts` only, +2 −1 (a `LEWATI` Set in place of an inline directory-name test, after run 47768009872 on ee51e051 failed «install · lint · typecheck · build» on build-identity.check.ts). No diff in `src/`, `supabase/`, `.github`, `scripts`, `audit`; migration blob sha256 ea211a4fa97a63be… unchanged since 8bd4ca79.

Read from the API by me (REST), not from anyone's word:
- **ci 47770446589** (event pull_request, attempt 1, head bd91d359): completed, **success**. All 19 jobs completed and succeeded, including baseline, proof, guard, install · lint · typecheck · build, both migrations jobs, the thirteen red cases (static and db), «selftest contract (strict, local stack)» and `verdict · green only when every job ran and succeeded`. 21 of 21 check runs on the head concluded success. L1F4-K05 and BOB26-K01 count from this run only; both sit in the db red-case jobs above, which succeeded.
- **journeys 47773454594** (workflow_dispatch, plant none, attempt 1, head bd91d359): completed, **success**; jobs A (every role's screens in the seeded world) and B (Gladys's path from an empty production-like database) both success.
- Not counted: ci 47768009872 (failure) and journeys 47768080435, both on ee51e051.
- PR #53 at read: open, head bd91d359, mergeable true, mergeable_state clean. Files touched include none under `.github/workflows`, CLAUDE.md or `.claude`, so the merge is within the delegation.

**FINAL: AR-D is MET in code and green on the frozen head. No condition of mine is open on AR-D.** What stays outside this verdict: production promotion of the migration (owner decision, as for every migration), and the known limit written in ARD-BUILD.md (count by authority, list by teaching appointment, pinned by ARD-D08). Next on my side after merge: AR-D2 build review and the service-account correction (HARDENING-SERVICE-ROLE-SWEEP.md).

---

## AR-D staging verdict (2026-12-07 ~08:30Z)

Merged: PR #53, merge commit 49399e9d8743f4688d8e45dca38c85b64a8cda49 at bd91d359 (API: merged true, merged_at 08:18:52Z).

- **From the API (mine):** staging run 47779213052 (push, head 49399e9d, «staging · database and sign-in») completed **success**; its one job «migrations, sign-in boundary, and (on request) initialisation» success. The migration carries its own DO assert (menunggu_saya registered once in client_rpc_registry and executable by authenticated alone; berlaku_murid_kelas executable by authenticated alone, not anon, not service_role), so a run that applied it and succeeded passed those asserts; a failed assert would have raised and failed the run.
- **From Bob's read-only AFTER (his word; I do not query staging, counts only):** 323 migrations, latest 20270129100000 (matches origin/main: 323 migration files, the same last name); menunggu_saya present, SECURITY DEFINER, authenticated execute true, anon false; client_rpc_registry row present; berlaku_murid_kelas service_role execute FALSE (319-S1 closed), authenticated true. Each of these matches what lines 128–159 of the migration set and assert.
- **Not yet in hand:** main `ci` 47779213040 (push, 49399e9d) was in progress at my read. Required: it completes success with every job run, read from the API by me or sent with its id.
- **Not claimed:** nothing about production (owner's promotion); no behaviour of the page on staging (journeys ran on the frozen head, 47773454594).

**Staging verdict: AR-D is correctly applied on staging** on the API run and Bob's counts, which agree with the migration's own grants. 319-S1 is closed on staging. Open on my side: main ci green on 49399e9d.

Handover for the renewed session: AR-D2 build review (migration(s) restated from the latest definitions with diffs; revoke and DO assert on service_role/authenticated; byte-identity of existing withheld rows incl. 'moved' re-expression; plants S1–S8 and class-calc tests 1–10; cell rule `src/lib/kisi-sel.ts`; EXECUTED per-consumer renders incl. KomposisiSekolah 'definitions' bucket; existing exact-shape pins updated not relaxed; school-zone day case; `alat/periksa-kata.py` on final strings; ci green on the frozen sha from the API) and the service-account correction (HARDENING-SERVICE-ROLE-SWEEP.md: revoke service_role on my_cycle_state, session_outcome, daftar_pengerjaan; DO assert; plant; arc-c4.test.ts:222 and arc-c1 header). Records are in docs/coordination/reviews/sharon/, indexed in README.md; CLASS-GRID-VERSION-RESPONSE.md holds every AR-D2 condition.

---

## AR-D CLOSED (2026-12-07 ~08:58Z)

Main `ci` 47779213040 (push, head 49399e9d8743f4688d8e45dca38c85b64a8cda49, attempt 1), read from the API by me: completed **success**.
- All 19 jobs completed and succeeded, including:
  - «selftest contract (strict, local stack)» (finished 08:53:50Z);
  - `verdict · green only when every job ran and succeeded` (finished 08:53:56Z).
- 20 of 20 check runs on 49399e9d concluded success.

This was the one item open in my staging verdict. With the FINAL on bd91d359, merge 49399e9d, staging run 47779213052, Bob's read-only AFTER, and now main ci green, **AR-D is CLOSED on my side.** Production promotion of the migration stays the owner's.
