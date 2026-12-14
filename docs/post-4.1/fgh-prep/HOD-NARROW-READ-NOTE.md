# Dependency inventory · the read of `presented_items` and the capability pair that guards it

**Status: INVENTORY, draft 2, for Sharon's review through the Chief Architect. It states what exists and what depends on it. It proposes no design and no placement; the owner decides where, after reading this.** Author: Second Eye. Date: 14 Dec 2026. Base: main **`407c5eed`**. Method: the catalog of a local database built from main's 336 migrations (`supabase db reset`, the same set staging holds after E7b; **staging itself was not read**, and a BEFORE/AFTER read of it is a step of any build); `src/`, `selftest/`, `audit/` by search and by AST; Z-UX's S4 route list (`e0ada790`). Every figure is a reading on that base. Owner decision (14 Dec 03:35Z): heads of department see which questions were presented in their area and how often; an individual's sitting history serves a separate, authorised purpose. Owner position (provisional): inventory first, then the owner decides.

**Corrections to draft 1 (mine):** (i) it said how `SYSTEM_ADMIN` meets the read rule was open; it is answered in §5. (ii) it said «no application code selects from the table (one comment names it)»: confirmed, and the same holds for `responses` and `integrity_signals`; `assessment_sessions` is read directly in 9 places (§6). (iii) it proposed a placement; removed.

## 1 · The table and every policy on it

`public.presented_items(id, session_id, item_id, institution_id, position, presented_at)`; unique `(session_id, item_id)` and `(session_id, position)`; index `presented_items_item_idx(item_id)`; row-level security enabled, not forced. One row says which sitting was given which question, in which position, at what time. One trigger, `presented_items_immutable` → `enforce_presented_item_immutable`.

**Table grants:** `authenticated` SELECT only; `postgres` and `service_role` all privileges.

**One policy, `presented_items_select` (SELECT, `authenticated`)**, last restated in migration `20270112110000`. A row is readable when the sitting it belongs to satisfies one of:
1. `s.person_id = current_person_id()` (the learner's own sitting);
2. the sitting's release is professional-learning (`release_is_professional`) **and** `is_system_admin()`;
3. otherwise (an academic sitting): the sitting has a class or cohort node **and** `can_on_node('CAN_REVIEW_INTEGRITY', node)` **and** `can_on_node('CAN_VIEW_LEARNER_RESULT', node)`, where `node = coalesce(class_node_id, cohort_node_id)`.

No other policy anywhere names `presented_items` in its text (searched in `pg_policies`, qual and check).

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

## 7 · Tests and scripts that name the table

- **`selftest/`: 48 files** name `presented_items` (30 `*.test.ts`, 15 `db/*.sql`, one fixture `fixtures/z/d1-pembaca-300.sql`, `manifest.json`, `run.ts`). **No test names the policy.** One reads the table as the caller under a set JWT claim (`a1-layar.test.ts:1077`). The others use it as setup or as a count of the engine's writes. **Classifying each of the 48 as setup, assertion of a read as owner, or assertion of a read as a school role is a step of any build; it has not been done here.**
- **Registry and lint:** `D2R-H18` and its list `PEMBACA_STAF` classify every function that reaches answer-bearing data (E7b's `kunci_soal_lingkup` is on it); `A2A-L01` counts writers (266, 0 breaches); `assert_evidence_consumer_boundary` and `platform_schema_lint` read the table's shape.
- **`audit/`:** `journey.mjs`, `c12-potret.mjs`, `e7-laporan.mjs`, `e7b-hod.mjs`, `integritas-peran.mjs`, `import-staging.mjs`, `perf/l1.mjs`, `staging/journey.mjs`, and two fixtures name it (seeding or counting).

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
3. **The pair guards a second table, `responses`, identically**; a decision limited to `presented_items` leaves the same head able to read `responses` rows, which hold what the learner answered. `integrity_signals` and `assessment_sessions` have different predicates (§6) and `assessment_sessions` is read by screens.
4. **Objects a build in this area would touch or at least re-read:** the policy or policies chosen; the registry classification (`PEMBACA_STAF`, `D2R-H18`) for any new function; the staging BEFORE/AFTER of the policies and functions changed (the policy text is an object); the test classification of §7.
5. **Objects it would not need to touch, by the facts above:** the 30 definer readers, the E7b functions, `role_capabilities` (no capability changes), the screens listed in §3 and §6.
6. **Not known and not settled here:** the 48-file test classification (§7); the callers that have none in `src/` (§3, §6), which are database callers or no one; whether a head of department has a purpose that needs per-sitting rows (the owner's «separately authorised purpose»); whether the platform administrator's reach (§5) is intended for academic sittings; **staging**, not read.
