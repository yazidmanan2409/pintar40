# Dependency inventory · the read of `presented_items` and the capability pair that guards it

**Status: INVENTORY, draft 3 (Sharon accepted draft 2 at `93c5a666` as the inventory, with four additions, all made here: §1a, §2a, §6a and the rewritten §7). It states what exists and what depends on it. It proposes no design and no placement; the owner decides where, after reading this.** Author: Second Eye. Date: 14 Dec 2026. Base: main **`407c5eed`**. Method: the catalog of a local database built from main's 336 migrations (`supabase db reset`, the same set staging holds after E7b; **staging itself was not read**, and a BEFORE/AFTER read of it is a step of any build); `src/`, `selftest/`, `audit/` by search and by AST; Z-UX's S4 route list (`e0ada790`). Every figure is a reading on that base. Owner decision (14 Dec 03:35Z): heads of department see which questions were presented in their area and how often; an individual's sitting history serves a separate, authorised purpose. Owner position (provisional): inventory first, then the owner decides. **Scope as directed on 14 Dec:** `presented_items` and `responses` are in the scope question together (same predicate, same arm); `assessment_sessions_select` and `integrity_signals_select` are inventoried below for completeness but are **outside** the scope question unless the owner says otherwise.

**Corrections to draft 1 (mine):** (i) it said how `SYSTEM_ADMIN` meets the read rule was open; it is answered in §5. (ii) it said «no application code selects from the table (one comment names it)»: confirmed, and the same holds for `responses` and `integrity_signals`; `assessment_sessions` is read directly in 9 places (§6). (iii) it proposed a placement; removed. **Draft 3, a correction of a premise:** Sharon's review reads `a1-layar.test.ts:1077` as a read by a school role. In the file the claims are set for `uid = d.murid.masuk.uid`, the **learner**, who reads their own sitting (arm 1); the measurement in §7 agrees (no non-owner evaluation from that file). The two files that do read as school roles are named in §7.

## 1 · The table and every policy on it

`public.presented_items(id, session_id, item_id, institution_id, position, presented_at)`; unique `(session_id, item_id)` and `(session_id, position)`; index `presented_items_item_idx(item_id)`; row-level security enabled, not forced. One row says which sitting was given which question, in which position, at what time. One trigger, `presented_items_immutable` → `enforce_presented_item_immutable`.

**Table grants:** `authenticated` SELECT only; `postgres` and `service_role` all privileges.

**One policy, `presented_items_select` (SELECT, `authenticated`)**, last restated in migration `20270112110000`. A row is readable when the sitting it belongs to satisfies one of:
1. `s.person_id = current_person_id()` (the learner's own sitting);
2. the sitting's release is professional-learning (`release_is_professional`) **and** `is_system_admin()`;
3. otherwise (an academic sitting): the sitting has a class or cohort node **and** `can_on_node('CAN_REVIEW_INTEGRITY', node)` **and** `can_on_node('CAN_VIEW_LEARNER_RESULT', node)`, where `node = coalesce(class_node_id, cohort_node_id)`.

No other policy anywhere names `presented_items` in its text (searched in `pg_policies`, qual and check).

## 1a · Reach through the data API, independent of screens (Sharon's addition 1)

- **Table-level privilege.** `authenticated` holds table-level `SELECT` on `presented_items`, `responses` and `integrity_signals`, and column-level `SELECT` on 24 columns of `assessment_sessions` (including `person_id`). `anon` holds nothing on any of the four, and no function that names `presented_items` or `responses` is executable by `anon` (read on the rebuilt database).
- **The data API exposes the `public` schema.** In the local configuration (`supabase/config.toml`, which is not part of the repository) the API is enabled with `schemas = ["public", "graphql_public"]` and `max_rows = 1000`. **Staging's and production's API configuration was not read here;** it is a step of any build.
- **Consequence, stated as fact.** A signed-in person can ask the data API for rows of these tables with their own token, and which rows come back is decided by the policy alone. No screen is a control on this reach, and the absence of a screen that reads a table does not narrow it. The same holds for every function with `EXECUTE` granted to `authenticated` (the 17 of §2 and the 16 of §6): each is reachable by name through the API. This was not exercised here.

## 2 · Every database object that reads the table

**Functions and procedures whose body names it: 31** (30 `SECURITY DEFINER`, 1 `SECURITY INVOKER`; schema `public`; owner `postgres`). A definer function reads the table with its owner's rights and **does not depend on the policy**; only the invoker function does, and it is not granted to `authenticated`.

| Function | Mode | EXECUTE granted to | Use (by name and body; the build confirms) |
|---|---|---|---|
| `assemble_session` | definer | postgres, service_role | draws a sitting's questions and writes the rows |
| `assert_evidence_consumer_boundary` | definer | postgres, service_role | schema lint |
| `assistance_state`, `open_assistance`, `dismiss_assistance` | definer | **authenticated** | a learner's help on a presented question |
| `buang_draf`, `hapus_soal_draf` | definer | **authenticated** | discarding a draft / a draft question (checks whether it was presented) |
| `catatan_peninjau_kelas` | definer | **authenticated** | a reviewer's notes for a class's assessment |
| `enforce_first_view`, `enforce_observation_write`, `enforce_response_write` | definer (triggers) | postgres, service_role | write-time guards on answers and observations |
| `exam_item_is_cooled` | definer | **authenticated** | whether a question is in its rest period for a cohort |
| `excluded_items_for_post_test` | definer | postgres, service_role | questions already seen, for a later test |
| `finish_my_session` | definer | **authenticated** | a learner finishes their own sitting |
| `jawaban_untuk_pemeriksaan` | definer | **authenticated** | answers for an integrity review (a purpose-specific read; `CAN_REVIEW_INTEGRITY`) |
| `koreksi_kunci_hitung_untuk` | definer | postgres, service_role | counts for a key correction |
| `kunci_pelapor_sekolah` | definer | postgres | who may raise a wrong key (E7) |
| **`kunci_soal_lingkup`**, **`kunci_soal_ringkas`** | definer | **authenticated** | E7b: per-question text and a count of sittings; two integers; no sitting, person, time or position |
| `note_item_view`, `record_answer`, `sanitized_item`, `session_answers`, `session_paper`, `session_state` | definer | **authenticated** | the learner's own sitting engine |
| `responses_generasi_isi` | **invoker** | postgres, service_role | data generation |
| `sesi_peta_kunci`, `sesi_terdampak`, `session_final_responses` | definer | postgres, service_role | key-correction recalculation inputs |
| `teacher_question_evidence` | definer | **authenticated** | a class's question evidence for its teachers |
| `tegaskan_koreksi_kunci` | definer | **authenticated** | confirming a key correction (counts the affected) |

**Second level: 22 functions call one of those 31** (a text search for `name(` in every function body). **Five of the 22 are among the 31** (`assemble_session`, `assistance_state`, `koreksi_kunci_hitung_untuk`, `open_assistance`, `sanitized_item`). **The other 17:** `ai_putuskan`, `assert_learner_projection_is_closed`, `drawable_items_for_definition`, `evaluate_session`, `evaluate_session_kunci`, `hitung_ulang_koreksi_kunci`, `koreksi_kunci_hitung`, `koreksi_kunci_saat_selesai`, `kunci_laporan_kirim`, `kunci_laporan_saya`, `platform_schema_lint`, `pratinjau_koreksi_kunci`, `reading_map`, `session_misconceptions`, `session_review`, `start_learning_session`, `tujuan_gerbang_terlewat`. None reads the table as the caller, because the first level does not.

**Views whose definition names it: 4**, all `service_*`, owner `postgres`, granted to `service_role` only: `service_item_statistics`, `service_distractor_uptake`, `service_cohort_misconceptions` (owner's rights) and `service_exam_exposure` (`security_invoker = true`, so it depends on the caller's policy; the caller is `service_role`). No materialised view.

**Policies elsewhere that name it:** none. **Tables with a foreign key to it: 5**: `responses`, `presented_item_views`, `assistance_grants`, `telemetry.hesitation_events`, `telemetry.assistance_events`. Of these only `responses` has a policy that names the capability pair (§6); the policies of the other four do not name either capability (searched). **Triggers on it:** the one in §1.

## 2a · `responses`, beside `presented_items` (Sharon's addition 2)

**The predicate and the arm are the same.** `responses_select` (SELECT, `authenticated`) was last restated in the **same migration** as `presented_items_select`, `20270112110000`, and its text is the same apart from the table: own sitting (arm 1); or professional-learning release and `is_system_admin()` (arm 2); or an academic sitting with a class or cohort node and **both** `CAN_REVIEW_INTEGRITY` and `CAN_VIEW_LEARNER_RESULT` at that node (arm 3). **There is no shared, named expression: the text is written out in each policy** (and nowhere else among these four tables carries both capabilities). Who meets arm 3, and how `can_on_node` treats the platform administrator, are as in §4 and §5.

| | `presented_items` | `responses` |
|---|---|---|
| Holds | which sitting was given which question, where, when | the answer value given (`value`, `value_digest`), its time, its receipt mode, whether final |
| Table privilege | `authenticated` SELECT | `authenticated` SELECT |
| Policies | `presented_items_select` | `responses_select` (the only one) |
| Row security | enabled, not forced | enabled, not forced |
| Functions naming it | 31 (30 definer) | **22 (21 definer, 1 invoker)** |
| …of which `authenticated` may execute | 17 | **10**: `akhiri_pengerjaan`, `akhiri_penugasan`, `assistance_state`, `finish_my_session`, `jawaban_untuk_pemeriksaan`, `session_answers`, `session_state`, `teacher_question_evidence`, `terminate_session`, `tutup_pengerjaan_ditahan` |
| Views | 4 `service_*` | `official_responses` and `academic_responses` (both `security_invoker`; `official_responses` granted to the role `analytics` and `service_role`, `academic_responses` to `service_role` only) and three `service_*` views (`service_item_statistics`, `service_distractor_uptake`, `service_cohort_misconceptions`) |
| Tables with a foreign key to it | 5 | none |
| Direct reads in `src/` | none | none |
| Tests that evaluate it as a non-owner | 2 files (§7) | the same 2 files |

The one invoker function naming `responses` is `assert_academic_sources_are_context_bound` (not executable by `authenticated`). The callers in `src/` of the ten executable functions are the learner engine (`lib/assessment-engine/index.ts`), `app/mengajar/actions.ts`, `app/mengajar/pengerjaan-aksi.ts`, `lib/pengajar.ts`, `lib/soal-kelas.ts`.

**For the scope question, as facts:** a decision about `presented_items` alone leaves the same arm, for the same roles, in force on the table that holds the answers; the two policies are one predicate written twice, so a change to the predicate is a change to two policies (and to the two test files of §7, which assert both).

## 3 · Application code

- **`src/`:** no `.from("presented_items")`, no `.from("responses")`, no `.from("integrity_signals")`. The table is named once, in a comment in `src/lib/pengajar.ts`.
- **`assessment_sessions` is read directly in 9 places**, so its own policy matters to screens (§6): `app/laporan/cetak/actions.ts:67`, `app/belajar/asesmen/[penugasan]/page.tsx:41`, `app/studio/integritas/page.tsx:92`, `lib/pengajar.ts` (lines 869, 1013, 1202, 1481, 1830), `lib/sertifikat.ts:109`.
- **Callers of the 17 `authenticated` readers** (RPC by name):

| Function | Called from | Routes it serves |
|---|---|---|
| `assistance_state`, `dismiss_assistance`, `finish_my_session`, `note_item_view`, `open_assistance`, `record_answer`, `session_answers`, `session_paper`, `session_state` | `src/lib/assessment-engine/index.ts` | `/belajar` and its sub-pages (the learner's sitting) |
| `buang_draf`, `hapus_soal_draf`, `tegaskan_koreksi_kunci` | `src/app/studio/soal-actions.ts` | `/studio/paket/[course]` |
| `catatan_peninjau_kelas`, `teacher_question_evidence` | `src/app/mengajar/[kelas]/soal/page.tsx`, `src/lib/soal-kelas.ts` | `/mengajar/[kelas]/soal` |
| `kunci_soal_lingkup` | `src/app/pimpinan/[simpul]/soal/page.tsx` | `/pimpinan/[simpul]/soal` |
| `kunci_soal_ringkas` | `src/app/pimpinan/[simpul]/page.tsx` | `/pimpinan/[simpul]` |
| `exam_item_is_cooled`, `jawaban_untuk_pemeriksaan`, `sanitized_item` | **no caller in `src/`** | (called by other database functions, or by no screen: the build confirms) |

## 4 · Every role that holds either capability

From `role_capabilities` (migration `20270114100000`):

| Role | `CAN_REVIEW_INTEGRITY` | `CAN_VIEW_LEARNER_RESULT` |
|---|---|---|
| `STUDENT` | no | no |
| `EDUCATOR` | no | **yes** |
| `HEAD_OF_DEPARTMENT` | **yes** | **yes** |
| `DEAN` | no | no |
| `INSTITUTION_ADMIN` | **yes** | no |
| `SYSTEM_ADMIN` | **yes** | **yes** |

A role is held by a `role_assignments` row (person, role, scope node, validity window, revocation). The policy's third arm needs **both** capabilities, so on a school's academic sitting it admits the **head of department** (for sittings at or under their scope node) and the **platform administrator**; neither the educator, the dean, nor the school administrator qualifies. Where is the pair or either capability checked: §5 and §6.

## 5 · How a role meets a node (`can_on_node`)

`can_on_node(capability, node)`: false for a null capability, node or caller; otherwise true when the caller has a live assignment (not revoked; now within `valid_from`..`valid_until`) whose role lists the capability and **either the role is `SYSTEM_ADMIN` (any node) or the assignment's scope node is an ancestor-or-equal of the node** (`jalur @> scope`). So: a head of department's reach is their scope node and everything below it; **a platform administrator meets the third arm on every academic sitting of every school**, and the second arm on every professional-learning sitting. (`kunci_hod_lingkup` from E7b is the one expression of the head's scope for the E7b functions; the policy does not use it.)

## 6 · Every policy and function that checks the same capabilities

**Policies (4):** `presented_items_select` (§1); and the three siblings that use the same capabilities:
- `responses_select` (`authenticated`, SELECT granted): the **same shape as §1**: own sitting, or professional + `is_system_admin()`, or academic + **both capabilities** at the node. Nothing in `src/` reads the table.
- `integrity_signals_select` (`authenticated`, SELECT granted): `boleh_atas_sesi(session_id, 'CAN_REVIEW_INTEGRITY')`: **one capability**, so it admits the school administrator too.
- `assessment_sessions_select` (column-level SELECT for `authenticated`, 24 columns including `person_id`): own sitting; or professional + the audience list; or academic + `CAN_REVIEW_INTEGRITY` **or `CAN_ASSIGN_LEARNING`** at the node. It is read directly by screens (§3), so a change to it has a screen effect the other three do not.

**Functions whose body names `CAN_REVIEW_INTEGRITY` or `CAN_VIEW_LEARNER_RESULT`: 19.** `authenticated` may execute 16: `assessment_result_readable`, `boleh_koreksi_sesi`, `daftar_pengerjaan`, `integrity_reviews_recorded`, `integrity_signals_awaiting_review`, `integrity_signals_waiting_elsewhere`, `jawaban_untuk_pemeriksaan`, `menunggu_saya`, `minta_percobaan`, `percobaan_antrean`, `putuskan_percobaan`, `record_integrity_review`, `refer_integrity_signal`, `riwayat_hasil_sesi`, `terminate_session`, and `role_capabilities` (the helper; invoker); the remaining three are not granted (`boleh_putuskan_percobaan`, `enforce_evidence_override`, `pengerjaan_tolak`). Callers in `src/`:

| Function(s) | Called from | Routes |
|---|---|---|
| `integrity_signals_awaiting_review`, `integrity_signals_waiting_elsewhere`, `integrity_reviews_recorded` | `app/studio/integritas/page.tsx` | `/studio/integritas` |
| `record_integrity_review` | `app/studio/actions.ts` | `/studio/integritas` (the decision) |
| `daftar_pengerjaan`, `percobaan_antrean` | `lib/pengerjaan.ts` (imported by `/mengajar`, `/mengajar/[kelas]`, `/mengajar/[kelas]/siapa`, `/konfigurasi`, `/belajar` components) | the teacher's sitting list and attempt queue |
| `minta_percobaan` | `app/mengajar/pengerjaan-aksi.ts` | a teacher's request for another attempt |
| `putuskan_percobaan` | `app/konfigurasi/kesempatan/actions.ts` | `/konfigurasi/kesempatan` |
| `menunggu_saya` | `lib/menunggu.ts` (`/mengajar`, `/mengajar/[kelas]`, `/pimpinan`, `/studio`, `/studio/tinjau`, `/studio/integritas`) | the waiting-for-you counts |
| `assessment_result_readable`, `boleh_koreksi_sesi`, `refer_integrity_signal`, `riwayat_hasil_sesi`, `terminate_session` | **none in `src/`** | (database callers or no screen: the build confirms) |

## 6a · What each of five named functions requires of its caller (Sharon's addition 3)

Read from the function bodies on `407c5eed`. «Case» is an event that must exist on the sitting; «reason» is text the caller must state; «audit» is a write to the audit log by the function.

| Function | Who may call it, and what the body checks | Stated case? | Stated reason? | Audit write? | Returns |
|---|---|---|---|---|---|
| `jawaban_untuk_pemeriksaan(session, reason)` | `boleh_atas_sesi(session, 'CAN_REVIEW_INTEGRITY')`: a role at the sitting's class or cohort node; **academic sittings only** (a professional sitting is refused) | **Yes**: the sitting must have an integrity observation still undecided, else `INVESTIGATION_NO_CASE` | **Yes**: 10 to 500 characters, else `INVESTIGATION_REASON` | **Yes**: `audit_write('integrity.answers_opened', …)` with the reason and the signal ids, before the rows are returned | per presented question: position, item, the final answer value, time received |
| `riwayat_hasil_sesi(session)` | `boleh_atas_sesi(session, 'CAN_VIEW_LEARNER_RESULT')`: a role at the node; and the sitting is not set aside by an integrity review for a reader who may not review it (`sesi_disisihkan_bagi_saya`) | No | No | **No** | the chain of results of the sitting: result ids, order, times, mastery, safety gate, kind (sealed / key-corrected / recalculated), reasons, the proposing and confirming person ids; **no per-question answers** |
| `daftar_pengerjaan(class, assignment)` | `can_on_node('CAN_MANAGE_SITTINGS', class)` (educator, head of department and school administrator hold it); the assignment must sit at or above the class; not a professional-learning assignment | No | No | **No** | one row per learner of the class: person id, name, sitting id, number of sittings, state, start, deadline, seconds left, extension count, freeze data and the like |
| `assessment_result_readable(session)` | a predicate, not a read: `can_on_node('CAN_VIEW_LEARNER_RESULT', class node)` and not set aside; **a class node only** (a cohort-only sitting gives false) | No | No | No | a boolean |
| `session_review(session)` | **the learner alone**: `session_is_mine(session)`; not a role read at all | n/a | n/a | No | per question: the stem, the learner's answer text, correct or not, rationale; only for a finalised, non-pre-test, non-certifying sitting whose captured policy reveals the rationale |

**So, by the bodies:** only `jawaban_untuk_pemeriksaan` returns answer values to a role, and it is the one that requires a stated case, a stated reason and writes an audit record. `riwayat_hasil_sesi` returns the result chain and no answers; `daftar_pengerjaan` returns each learner's sitting state and no answers; both need **only a role at the node**, as does the boolean `assessment_result_readable`. `session_review` is the learner's own. Callers in `src/`: `daftar_pengerjaan` from `lib/pengerjaan.ts`; the other four have none in `src/`.

## 7 · Tests and scripts that name the table (Sharon's addition 4: the 48 files, by script)

**Method (two scripts, source in the appendix).** (1) A mapping script lists every file under `selftest/` that names `presented_items` (48) and, for each test file, the manifest ids it registers (`id: "…"`). (2) A run script installs, in a **local** database rebuilt from main's migrations, an instrumented copy of **both** policies (`presented_items_select` and `responses_select`, one predicate): the policy is unchanged in meaning, but (a) whenever the row is **not** the reader's own, it writes a server-log line `eval` (the policy was evaluated for a non-owner, whether it admitted the row or not), and (b) when arm 2 or arm 3 admits the row, a line `arm2` or `arm3`. Each file's own ids are then run alone (`selftest/run.ts --only=…`), and the log lines inside that run's time window are counted for that file. The instrumentation is removed by rebuilding the database; nothing in the repository, staging or production is changed. A definer function reads as its owner, so it never evaluates the policy; the probe sees only reads as the caller.

**Result: two files evaluate either policy for a non-owner; the other 46 do not.** The **set** of files with any line was the same in three runs on rebuilt databases. In the first two runs (grant lines only) the counts were identical: `bob43.test.ts` 27 arm-3 and 1 arm-2 lines on `presented_items`, 13 arm-3 and 2 arm-2 on `responses`; `fable37.sql` 2 and 1 arm-3 lines. The third run added the evaluation lines and restructured the policy's evaluation order, so its grant counts are larger (`bob43.test.ts`: 48 and 1, 14 and 2) and are not comparable with the first two; the table below is the third run.

- **`bob43.test.ts` (BOB43-K01)** reads **both** tables as each of ten identities (the school administrator, the head of department, a teacher, another teacher, a facilitator, the head of a professional department, the dean, two learners, the platform administrator), and compares each result with what the policy before the migration admitted. It also reads `assessment_sessions`, `integrity_signals` and `lesson_progress` the same way.
- **`db/fable37.sql` (`f37_baca`)** reads, per person, the counts of results, **responses**, **presented items**, signals, progress, sessions and overrides «through row security only».

These two are the tests that **assert who may read**; any change to either policy changes their expectations. Every other file either reads the table as the owner (setup, counts of the engine's writes), as the learner (their own rows), or only through a definer function.

**What this does not show.** A zero is evidence about the ids that ran, with this data. (i) **Four files have ids that need the running application and were skipped:** `a1-layar.test.ts` (4 of 7), `c1w-layar.test.ts` (4 of 5), `ara.test.ts` (1 of 2), `ci1b.test.ts` (1 of 2); their references are plain selects in owner-run blocks and, for `a1-layar.test.ts:1077`, the learner's own read (static reading, not a measurement). (ii) **Five phase files fail surface checks when the probe is installed** because the probe adds a function and changes two policy texts: `F03-T10`, `F04-T04c`, `F04-T14`, `F05-T21` (also the `fable05t1_quick_canonical.sql` run), `F06-P08`; each passes in a clean database without the probe (all five phase files passed: 11, 20, 25, 47 and 6 ids), and all their other ids ran with no non-owner evaluation. (iii) `static.test.ts`, `manifest.json` and `run.ts` name the table in lists and are not readers. (iv) The data of the tests is synthetic and small; a test that reads as a non-owner but whose rows never reach the policy would not appear.

| # | File | Kind | Refs | Ids run | Non-owner evaluations of either policy | Granted via arm 2 / arm 3 | Reads through the policy arm? | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | `a1-layar.test.ts` | test | 3 | 7 (+4 skipped) | 0 | 0 / 0 | no in the ids that ran; app-only ids not run (static: owner or learner reads) | 4 of 7 ids need the running application and were skipped; line 1077 reads as the **learner** (`uid = d.murid.masuk.uid`), own sitting, arm 1; the other references are owner reads and a delete as owner |
| 2 | `a1.test.ts` | test | 3 | 8 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 3 | `a2a-c-darurat.test.ts` | test | 7 | 20 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 4 | `a2a-l01.test.ts` | test | 1 | 6 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 5 | `a2b-batas.test.ts` | test | 3 | 49 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 6 | `a3.test.ts` | test | 20 | 45 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 7 | `ara.test.ts` | test | 2 | 2 (+1 skipped) | 0 | 0 / 0 | no in the ids that ran; app-only ids not run (static: owner or learner reads) | 1 of 2 ids needs the running application and was skipped; the two references are plain selects in an owner-run block (static reading) |
| 8 | `ard3-db.test.ts` | test | 2 | 15 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 9 | `b5c.test.ts` | test | 1 | 4 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 10 | `bob43.test.ts` | test | 4 | 3 | 89 | 3 / 62 | **YES (observed)** | BOB43-K01: the role matrix; each role reads five tables (responses, presented_items, integrity_signals, assessment_sessions, lesson_progress) as itself and the result is compared with the policy before the migration |
| 11 | `c12.test.ts` | test | 2 | 2 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 12 | `c1w-layar.test.ts` | test | 3 | 5 (+4 skipped) | 0 | 0 / 0 | no in the ids that ran; app-only ids not run (static: owner or learner reads) | 4 of 5 ids need the running application and were skipped; the three references are plain selects in owner-run blocks (static reading) |
| 13 | `c1w.test.ts` | test | 14 | 9 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 14 | `c2w-catatan.test.ts` | test | 1 | 2 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 15 | `c3w-c3.test.ts` | test | 3 | 6 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 16 | `ci1.test.ts` | test | 1 | 5 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 17 | `ci1b.test.ts` | test | 1 | 2 (+1 skipped) | 0 | 0 / 0 | no in the ids that ran; app-only ids not run (static: owner or learner reads) | 1 of 2 ids needs the running application and was skipped; the one reference is a plain select in an owner-run block (static reading) |
| 18 | `d088k.test.ts` | test | 4 | 2 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 19 | `db/b2.sql` | sql | 1 | 9 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | loaded by `b2.test.ts` (9 ids ran) |
| 20 | `db/fable02.sql` | sql | 14 | 24 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 21 | `db/fable03.sql` | sql | 12 | 11 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | probe-caused surface failures: F03-T10 (all pass without the probe) |
| 22 | `db/fable04.sql` | sql | 12 | 18 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | probe-caused surface failures: F04-T04c, F04-T14 (all pass without the probe) |
| 23 | `db/fable05.sql` | sql | 9 | 23 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | probe-caused surface failures: F05-T21 (all pass without the probe) |
| 24 | `db/fable05t1_quick_canonical.sql` | sql | 4 | 1 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 25 | `db/fable06.sql` | sql | 17 | 32 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | probe-caused surface failures: F06-P08 (all pass without the probe) |
| 26 | `db/fable09.sql` | sql | 7 | 6 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 27 | `db/fable13.sql` | sql | 5 | 29 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 28 | `db/fable20.sql` | sql | 1 | 13 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 29 | `db/fable21.sql` | sql | 1 | 4 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 30 | `db/fable36.sql` | sql | 1 | 15 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 31 | `db/fable37.sql` | sql | 4 | 39 | 7 | 0 / 3 | **YES (observed)** | `f37_baca`: what one person reads of one sitting and one learner through row security only (counts of results, responses, presented items, signals, progress, sessions, overrides), per role |
| 32 | `db/fable38.sql` | sql | 5 | 48 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 33 | `db/fable39.sql` | sql | 2 | 23 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | emits the D2R ids (23 ran) |
| 34 | `e4a-db.test.ts` | test | 1 | 3 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 35 | `e7-db.test.ts` | test | 1 | 5 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 36 | `e7b-app.test.ts` | test | 2 | 1 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 37 | `e7b-db.test.ts` | test | 11 | 7 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 38 | `experience.test.ts` | test | 2 | 89 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 39 | `fixtures/z/d1-pembaca-300.sql` | sql | 4 | 3 | 0 | 0 / 0 | no (0 evaluations in every id that ran) | a fixture loaded by `z-d1.test.ts` (3 ids ran) |
| 40 | `kc1-db.test.ts` | test | 2 | 6 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 41 | `m148.test.ts` | test | 1 | 4 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 42 | `manifest.json` | not-a-test | 3 | 0 | – | 0 / 0 | not a reader | the list of test ids; text only |
| 43 | `run.ts` | not-a-test | 5 | 0 | – | 0 / 0 | not a reader | the runner; names the table in a phase list; text only |
| 44 | `static.test.ts` | test | 1 | 0 | – | 0 / 0 | not a reader | the registry that imports the other files' tests; names the table once, in a classification list; not run separately (its tests are the other files') |
| 45 | `t2.test.ts` | test | 2 | 2 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 46 | `z-d1.test.ts` | test | 3 | 3 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 47 | `z-k01-layar.test.ts` | test | 1 | 2 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |
| 48 | `z-k01.test.ts` | test | 1 | 1 | 0 | 0 / 0 | no (0 evaluations in every id that ran) |  |


## 8 · The legitimate human journeys that depend on each reader

Stated from what the code and the route list show; a journey is «depends» only if the reader is on its path. Walk scripts are those Z-UX's list names against the route.

| Role | Journey | Reads on its path | Depends on the policy? |
|---|---|---|---|
| Learner | takes and finishes a sitting; sees their own result | the engine functions (§3, definer) and their own rows | arm 1 for any direct read of their own rows; the engine is definer |
| Teacher | sees a class's question evidence and reviewer notes (`/mengajar/[kelas]/soal`); the sitting list; asks for another attempt | `teacher_question_evidence`, `catatan_peninjau_kelas`, `daftar_pengerjaan`, `percobaan_antrean`, `minta_percobaan` (definer); direct `assessment_sessions` reads (`pengajar.ts`) | **`assessment_sessions_select` (CAN_ASSIGN_LEARNING arm)**; not `presented_items_select` |
| Head of department | reviews and reports a wrong key within their department (`/pimpinan/[simpul]/soal`; E7b) | `kunci_soal_lingkup`, `kunci_soal_ringkas` (definer) | no |
| Head of department | the integrity review queue (`/studio/integritas`) | `integrity_signals_*`, `record_integrity_review`; direct `assessment_sessions` read (`integritas/page.tsx:92`) | `integrity_signals_select` (via `boleh_atas_sesi`) and `assessment_sessions_select` |
| School administrator | decides attempt requests (`/konfigurasi/kesempatan`); integrity review | `putuskan_percobaan`, `integrity_*` | `integrity_signals_select`; `assessment_sessions_select` (CAN_REVIEW_INTEGRITY arm) |
| Content author / reviewer | removes a draft question; confirms a key correction (`/studio/paket/[course]`) | `buang_draf`, `hapus_soal_draf`, `tegaskan_koreksi_kunci` (definer) | no |
| Platform administrator | professional-learning sittings; support | arms 2 and 3 of the policies; `is_system_admin()` | yes (every academic sitting of every school, §5) |

**Walk scripts that cover these routes** (route list): `/pimpinan/*` ar-d, ar-d2, ar-e7b, j11, j3, j7; `/studio/integritas` ar-d; `/studio/paket/[course]` ar-d, ar-e2a … j6, j7; `/mengajar/[kelas]/soal` the S3a set (j3, j4, j5, j10, j12, ar-c, ar-d …); `/konfigurasi/kesempatan` none named; `/belajar` j1–j5, j7, j10, j12.

## 9 · Facts that bound the implementation scope (no design, no placement)

1. **On a school's academic sitting, `presented_items_select`'s third arm admits, in effect, the head of department and the platform administrator.** Removing or narrowing it changes direct table reads by those two roles and by nothing else on this table.
2. **No screen and no `src/` code reads the table directly.** All 30 definer readers are unaffected by the policy; the one invoker function and the one invoker view are not callable by a school role.
3. **The pair guards a second table, `responses`, identically** (§2a): the same predicate written twice, in the scope question together. `integrity_signals` and `assessment_sessions` have different predicates (§6) and, as directed, are **outside** the scope question; `assessment_sessions` is read by screens.
4. **Objects a build in this area would touch or at least re-read:** the policy or policies chosen (`presented_items_select` and `responses_select` together, §2a); the two test files that assert the reads (§7: `bob43.test.ts`, `fable37.sql`); the registry classification (`PEMBACA_STAF`, `D2R-H18`) for any new function; the staging BEFORE/AFTER of the policies and functions changed (the policy text is an object); and the API configuration of staging and production (§1a).
5. **Objects it would not need to touch, by the facts above:** the 30 definer readers, the E7b functions, `role_capabilities` (no capability changes), the screens listed in §3 and §6.
6. **Not known and not settled here:** the four files' application-only ids (§7); the callers that have none in `src/` (§3, §6), which are database callers or no one; whether a head of department has a purpose that needs per-sitting rows (the owner's «separately authorised purpose»); whether the platform administrator's reach (§5) is intended for academic sittings; **staging**, not read.

## Appendix · the scripts of §7 (local use only; the database address is read from `SUPABASE_DB_URL`)

**1 · Mapping** (Python): lists the files naming the table and the ids each test file registers.
```python
import json, re, subprocess, os
root = "."                                   # the repository root of the tree measured
man = json.load(open(f"{root}/selftest/manifest.json")); ids = {t["id"]: t["runner"] for t in man["tests"]}
files = subprocess.run(["grep", "-rl", "presented_items", f"{root}/selftest"], capture_output=True, text=True).stdout.split()
rows = []
for f in sorted(files):
    rel = os.path.relpath(f, root); txt = open(f, errors="replace").read()
    own = sorted({m for m in re.findall(r'\bid:\s*"([^"]+)"', txt) if m in ids})       # test files
    if rel.startswith("selftest/db/"):
        own = sorted({m for m in re.findall(r"\b([A-Z]\d{2}[A-Z0-9-]*)\b", txt) if m in ids})   # phase files
    rows.append(dict(file=rel, refs=len(re.findall("presented_items", txt)), own_ids=own))
json.dump(rows, open("map.json", "w"), indent=1)
```

**2 · The probe** (SQL, applied to a throwaway local database, removed by `supabase db reset`): the function and the two policies, otherwise as in migration `20270112110000`.
```sql
create or replace function public._probe_arm(p_arm text, p_tbl text) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  raise log 'PROBE % % role=% claims=% q=%', p_arm, p_tbl, session_user,
    left(coalesce(current_setting('request.jwt.claims', true), ''), 120),
    left(regexp_replace(coalesce(current_query(), ''), '\s+', ' ', 'g'), 220);
  return true;
end $$;
revoke all on function public._probe_arm(text, text) from public, anon;
grant execute on function public._probe_arm(text, text) to authenticated;
-- for T in (presented_items, responses):
drop policy T_select on public.T;
create policy T_select on public.T for select to authenticated using (
  exists (select 1 from public.assessment_sessions s where s.id = T.session_id
    and (s.person_id = public.current_person_id()                                            -- arm 1: own
      or (public._probe_arm('eval', 'T') and case                                            -- a non-owner is evaluated
            when public.release_is_professional(s.plp_release_id)
              then (public.is_system_admin() and public._probe_arm('arm2', 'T'))             -- arm 2
            else coalesce(s.class_node_id, s.cohort_node_id) is not null
                 and public.can_on_node('CAN_REVIEW_INTEGRITY', coalesce(s.class_node_id, s.cohort_node_id))
                 and public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id))
                 and public._probe_arm('arm3', 'T') end))));                                 -- arm 3
```

**3 · The run** (Python): each file's own ids alone, the server log read for that window.
```python
import json, subprocess, datetime, os, re
env = dict(os.environ)                       # SUPABASE_DB_URL set to the local database
for r in json.load(open("map.json")):
    if not r["own_ids"]: continue
    t0 = datetime.datetime.now(datetime.UTC).strftime("%Y-%m-%dT%H:%M:%S")
    p = subprocess.run(["npx", "tsx", "selftest/run.ts", "--only=" + ",".join(r["own_ids"])], env=env, capture_output=True, text=True)
    log = subprocess.run(["docker", "logs", "--since", t0 + "Z", "supabase_db_pintar40"], capture_output=True, text=True)
    hits = {}
    for line in (log.stdout + log.stderr).splitlines():
        m = re.search(r"LOG:\s+PROBE (arm\d|eval) (\w+)", line)
        if m: hits[f"{m.group(1)}:{m.group(2)}"] = hits.get(f"{m.group(1)}:{m.group(2)}", 0) + 1
    print(r["file"], [l for l in p.stdout.splitlines() if "passed," in l][-1:], hits)
```
Before each use the database was rebuilt (`supabase db reset --local`) and the harness installed (`selftest/run.ts --only=F05-T14`); the five phase files were run first in a clean state, because earlier runs leave integrity rows on a seeded sitting that make `fable03.sql` abort.
