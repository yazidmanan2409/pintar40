# E7b design: a head of department raises a wrong key (design before code) · Second Eye, 12 Dec

Status: DESIGN ONLY. No E7b code until Sharon, Daisy and Z-UX have marked it. Facts below were read from main 42468712.

## 0. Two facts found while reading (they shape everything)
1. **No head-of-department page shows a question.** `/pimpinan/[simpul]` shows class-level evidence only (`buktiPerKelas`, `kesiapan_kelas_per_mapel`, learner roster, feedback cycles). The question-level page is `/mengajar/[kelas]/soal`, which reads `teacher_question_evidence`: EDUCATOR-only, and it returns **learner names and the option each chose**. Opening that function to a head of department would give them learner-level data they do not read today. We do not do that.
2. **E7's HoD authority is wider than a department.** `kunci_pelapor_sekolah` (E7) lets any HEAD_OF_DEPARTMENT of the class's *school* raise (`ra.institution_id = s.institution_id`); it does not look at the appointment's `scope_node_id`. E7-D01 only proves "a head of department of this school may raise". The owner's wording for E7b is "bounded to their appointment scope". So E7b tightens it (section 3b). This is a within-scope fix, not a new feature.

## 1. The journey (head of department)
1. Signs in; the chooser/`/pimpinan` lists the nodes of their appointment (`management_scope_over_node`).
2. `/pimpinan/[simpul]` (their department node). A new section **«Questions»** (one heading, one line, one button) under the existing evidence block, linking to the questions page for that node.
3. **Questions page** for that node: the questions presented in finished sittings of classes under the node, each as: the question text, its options with the key in force marked, how many sittings presented it. **No learner, no per-option count, no names, no scores.** Same row design as `/mengajar/[kelas]/soal` (the question card), without the learner part.
4. Per question: the same **«Raise a wrong key»** form as E7 (reason: key wrong / several right / none right / unclear; optional note ≤ 300), submitted through `TombolKirim`, answered through `BarisHasil` (E7's outcome states and the 20-a-day cap line).
5. **Waiting state:** after raising, the row reads E7's own state words: *Not decided yet* (report open); later *Proposed to the owner* or *Dismissed* with its reason (E7's dismissal codes). A second head of department or teacher of the same school raising the same question joins the same report (E7 already does this: one open report per school and question).
6. **Outcome they read:** the same row, on their next visit: Proposed (the school administrator sent it to the owner) or Dismissed + reason. The key actually changing is the owner's correction (E5) and then shows on the question as «key corrected», as it does for teachers today. No email, no notification (not in E7 either).

## 2. What is extended
- **Extended:** `/pimpinan/[simpul]/page.tsx` (one section + link) and E7's form pieces, reused unchanged: `laporan-kunci-kontrak.ts` (reasons, cap, error keys), the form markup and the 36 words, and `kunci_laporan_kirim` / `kunci_laporan_saya` (the report itself is E7's, untouched).
- **New (one page): `/pimpinan/[simpul]/soal/page.tsx`**, and one server-action file `src/app/pimpinan/[simpul]/soal/laporan-kunci-aksi.ts` (thin: calls `kunci_laporan_kirim`; F22-P05 classification as E7's two). **Reason a new page is necessary:** no existing HoD page lists questions (fact 0.1); the only question page is learner-level and teacher-only, and extending it would widen it to HoD (privacy). The other alternative (a HoD form on `/mengajar/[kelas]/soal`) is the same widening. If the owner prefers no new page, the fallback is HoDs raise only through a teacher: rejected, it is the gap E7b exists to close.

## 3. Data the HoD reads (Sharon reviews this section first)
**a. One new function, `kunci_soal_lingkup(p_node uuid, p_after uuid default null)`**, security definer, stable, `search_path` fixed, revoke from public/anon, grant to authenticated. Authority: `management_scope_over_node(p_node)` (the one gate `pimpinan.ts` already uses) **and** the caller holds HEAD_OF_DEPARTMENT over that node (a DEAN is not an E7 reporter: `kunci_pelapor_sekolah` has no DEAN branch; E7b does not add one). Refusal: the same single error for no node, not in scope, not HoD, nobody signed in (no oracle).
**Returns per question, nothing else:** `item_id`, `stem`, `stimulus`, `options[label, body, is_key]` (key in force via `kunci_berlaku_sesi`), `key_corrected`, `presented` (count of finished sittings that presented it). **Not returned:** any learner id or name, answer, per-option count, score, time, device, integrity, Question Health (same exclusions as D-088(k)).
**Bounds:** finished sittings only (`SUBMITTED`/`FINALIZED`); ACADEMIC only (`not session_is_professional`); class or cohort under the node (`org_nodes.jalur @> node`); the same school; at most 200 questions a page, keyset on `item_id` (the page asks for the next page; never silently cut); the state per question comes from E7's `kunci_laporan_saya` in chunks of 500 (E7's rule).
**b. A migration is needed** (one file): the new function above, and `create or replace kunci_pelapor_sekolah` with the HoD branch changed to `ra.scope_node_id is not null and <class/cohort node>.jalur @> array[ra.scope_node_id]` (appointment scope, as EDUCATOR already is). Effect on E7: a head of department of another department of the same school can no longer raise on this department's questions (they could before; nobody relied on it, E7 shipped 12 Dec). `kunci_laporan_kirim` and `kunci_laporan_saya` use it unchanged, so the raise, the state read and the new list share **one** authority (one cause, one place).
**c. Question for Sharon:** is "HoD over node X" for a node that is an ancestor of the class enough, or must the HoD's appointment node equal the class's department node? (Design assumes ancestor containment, the same rule teachers and `management_scope_over_node` use.)

## 4. Words
New keys (Daisy to word; staff/educator surface; no internal words): page title, one intro line (what this page is and that no learner is shown), empty state, section heading and button on `/pimpinan/[simpul]`, "presented in N sittings", back link: about **8 keys**. **Reused from E7's 36:** reasons, note label, submit, outcome lines, status words (Not decided yet / Proposed / Dismissed + codes), cap line, errors. Both locales; are7-harapan stays exact.

## 5. Not covered (deliberately)
- DEAN raising; a HoD raising outside their appointment; an administrator raising (they decide, E7).
- Any learner-level or count-level detail for a HoD; any change to `teacher_question_evidence`.
- Notifications/email on proposal or dismissal; editing or withdrawing a report; a HoD seeing colleagues' reports or notes.
- The owner's correction flow (E5) and the administrator's decision (E7) are untouched.
- Cohort-level sittings without a class: already raiseable by scope (E7 `coalesce(class, cohort)`), no change.

## 6. Tests and red-first plants (all written first, red against main)
- **E7B-D01** (db): `kunci_soal_lingkup`: HoD in scope gets the question; HoD of another department/node, DEAN, EDUCATOR, administrator, learner, signed-out: the same refusal; result has no learner field (key-set equality on every row); professional-learning sittings and unfinished sittings absent; paging returns everything exactly once. Plant: containment removed from the function → out-of-scope HoD sees questions (red).
- **E7B-D02** (db): `kunci_laporan_kirim`/`_saya` with the tightened `kunci_pelapor_sekolah`: HoD in scope raises; HoD of another department refused (`REPORT_NOT_ALLOWED`); no state for questions outside scope. Plant: restore the school-wide branch → red.
- **E7B-D03** (db): the existing E7-D01..D05 stay green (neighbours).
- **E7B-A01** (static/app): the page uses `Kosong`/`TombolKirim`/`BarisHasil`, the action file is classified in `AKSI_TERIKAT`, words exist in both locales, no `<details>`.
- **Walk (Z-UX): `audit/e7b-hod.mjs`**: a HoD signs in, opens the node, opens Questions, raises, sees *Not decided yet*; the school administrator proposes/dismisses (E7 screen); the HoD reads the outcome; a HoD of another department cannot reach the page (refused like any non-scope node). A2A-L01 report regenerated (new RPC callers).
- Preflight on the final tree, one at a time.

## 7. Sequence
Marks from Sharon (section 3), Daisy (section 4), Z-UX (section 1) → build (migration, page, action, words, tests red first) → BUILD-READY to Sharon and Bob → her conditions → preflight → push after main is unchanged or merge main → draft PR.
