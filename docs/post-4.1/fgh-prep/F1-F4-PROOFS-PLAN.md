# F1–F4 · proofs plan: the order a learner saw is the order that is recorded (test-only)

**Status: DRAFT 2, preparation only: nothing is built, no unit is open, nothing is merged.** Author: Second Eye. Draft 1 was written on `def837d3`; this one is re-read on main **`407c5eed`**: the functions named below all exist in the database built from main's migrations (`seeded_index`, `option_display_order`, `record_answer`, `open_assessment_session`, `start_learning_session`, `save_assessment_definition`, `hitung_ulang_koreksi_kunci`, `sesi_peta_kunci`), and E7b's migration names none of them (searched). Owner position (14 Dec ~05:00Z, provisional, not an approval): **the proofs are agreed as one test-only commit; no migration, no speculative architecture, no product change unless a test uncovers an actual defect.** Owner decision (13 Dec): test-only. Sources: `RANDOMISATION-REVIEW.md` and `F4-WALK.md` (records branch `ar79/maps-e4d-e5-e7`, 13 Dec), the functions named below as they stand on main.

## 1 · What each proof states

Each is a property of behaviour that exists today; none asks for a change. They are stated so a regression of any one is a red test.

| | Property | Where it is decided today |
|---|---|---|
| **F1** | The order of questions and of options a learner sees does not change when the same sitting is opened again, on another device, or after a pause. | The question order is stored at assembly (`presented_items.position`). The option order of a question is a function of the sitting's stored `shuffle_seed`, the question's option labels and the definition's setting (`option_display_order`, which calls `seeded_index(seed, item, label)`); no device or time input. |
| **F2** | The order is independent per learner and per sitting: two learners, and one learner's two attempts, are not given the same shuffle by construction. | `assessment_sessions.shuffle_seed` is drawn per sitting row; a retake is a new row. |
| **F3** | When a key correction is confirmed under a shuffled paper, the result of a sitting depends on the labels a learner chose, not on where the options were drawn. | Answers are stored as labels (`record_answer` maps the clicked position to a label at answer time); rescoring (`hitung_ulang_koreksi_kunci`) works on labels. |
| **F4 (a)** | A definition whose course is not sealed cannot be sat. | A sitting has one writer, `open_assessment_session`, reached through `start_learning_session`; it requires a release that is PUBLISHED or SUPERSEDED and not withdrawn (walk: `F4-WALK.md`). |
| **F4 (c)** | The owner's regression test: once a sitting is open, nothing a person can do changes which label a learner's click records, or the order shown. | `item_options_taught_immutable` and `assessment_definitions_taught_immutable` (the column list includes the shuffle setting) once the course is sealed; the ad-hoc rule INV-29 (`assessment_definitions_quick_rules_fixed`) for a quick test once a sitting cites it; question order is stored. |

## 2 · The golden vector (Sharon's condition on F1)

The option order is only as stable as `seeded_index`'s hash. A server upgrade that changed the hash would silently reshuffle every open sitting. So F1 includes a **pinned vector**:

- A fixed seed (a literal bigint), a fixed item id (a literal uuid) and a fixed label set (`A`–`E`). The expected rank of each label is written into the test as a literal, produced once by the build from the current function and reviewed by Sharon before it is committed.
- The test calls `seeded_index(seed, item, label)` for each label and `option_display_order` on a sitting whose seed has been set to the pinned seed through the harness's forced edit (`paksa`, as `c1w.test.ts` does), and compares both to the literals.
- **Plant:** change one character of the salt inside `seeded_index` (a function-definition text replace in the rolled-back world, as the other plants do); the vector must go red. A pin that cannot fail is not a pin.
- Its purpose is stated in the test: «this order is part of what a learner was shown; a change here is a decision, not a side effect».

## 3 · The tests and their planted faults

All run in the rolled-back world of `selftest/c1w.test.ts` (`jalankan`, the `c1_*` helpers), with the policy `ITEMS_AND_OPTIONS`, a paper of at least 30 questions with 4–5 options each, and a started sitting. A plant is a faulty variant of one function installed in the world; the test must go red, and the harness already refuses a plant whose target text did not match (`PLANT_MISSED`).

**F1 · same order on resume and on another device**
- *Check:* start a sitting; read `presented_items` order and the option order of every question as the learner; pause; resume through a second sign-in of the same person (the harness's second session); read again; the two are equal. Include a question's options read at two different times.
- *Plant:* make `option_display_order` depend on time (add `extract(epoch from now())` to the sort key). Red.
- Plus the golden vector of §2.

**F2 · independent per learner and per sitting**
- *Check A (through the real path):* two learners start the same assessment; one learner has a first attempt and a retake; the sittings are four distinct rows and their seeds are read. Seeds are not declared UNIQUE (a collision is possible, at chance about 2⁻⁵³), so the check asserts the property, not statistics: the seeds are not all equal, and the option orders of the 30 questions are not identical between any two of the sittings *for the seeds drawn*.
- *Check B (deterministic):* with two different **forced** seeds on the same paper, the option orders differ in at least one question; with the **same** forced seed they are identical. That separates «the order follows the seed» from «the seed is random».
- *Plant:* set the seed default to a constant. Check A red (all equal). A second plant: remove the item id from the salt; check B red (the same label ranks the same in every question).

**F3 · a confirmed key correction under a shuffled paper**
- *Check:* two sittings of the same paper with different forced seeds; both answer the same labels (the harness answers by label); a key correction is confirmed through the real path; `hitung_ulang_koreksi_kunci` runs; the two sittings' recalculated results are equal, and equal to the result computed by hand from the labels.
- *Plant:* make the rescoring map a click through the display position instead of the label (the faulty variant of `sesi_peta_kunci` or the evaluation function, chosen at build from the text on main). The two sittings then disagree; red.

**F4 (a) · an unsealed definition cannot be sat**
- *Check:* make a definition whose course is not sealed and a release in each state that is not PUBLISHED or SUPERSEDED (INGESTED; withdrawn); through `start_learning_session` the start is refused with the code the writer raises, and no `assessment_sessions` row exists afterwards. The control: the same call on a published release succeeds.
- *Plant:* relax the release-status condition in `open_assessment_session`. Red.

**F4 (c) · the owner's regression test**
- *Check:* start a sitting under `ITEMS_AND_OPTIONS`; record the question order, every question's option order, and, for one click, the label it records. Then, one at a time, attempt to (1) change the shuffle setting by a direct update; (2) change it through `save_assessment_definition`; (3) edit an option label; (4) add an option; (5) delete an option. For each of the **three kinds of definition the guards cover** (a sealed course; a quick test whose rules are fixed once cited; and any case F4 (a) shows can exist) assert the attempt is refused, **or** that the orders and the recorded label are unchanged. After the attempts the orders and the label equal what was recorded first.
- *Plants:* drop the sealed-course immutability trigger; drop the quick-test rule trigger. Each plant turns the matching case red.
- If F4 (a) ever shows a sitting on a definition the guards do not cover, that is a finding, not a test: it comes to the Chief Architect and Sharon as a defect, and this plan's «no migration» stops applying to that item only.

## 4 · Files and ids

- One new file `selftest/<name>-db.test.ts` (the build names it), ids `RAND-F1`, `RAND-F2`, `RAND-F3`, `RAND-F4A`, `RAND-F4C`, `RAND-GOLD`; manifest entries (each `proves` names an artefact), registration in `static.test.ts`; the migration-count pin is unchanged because there is no migration.
- A DB test: the static gate does not run it, so it is run with the harness installed and the database reset (`--only=` its ids), and in the preflight suite.
- No change under `supabase/`, `src/`, `.github`, `.claude`, `CLAUDE.md`.

## 5 · Which unit each rides

Preflight is a full run per unit whatever it holds, so a proof that rides a unit costs no extra preflight, and a proof in a unit of its own costs one. W1 (G1 + G2) is words only and touches no database file; the proofs would be a second concern in it.

**Recommendation: all six ride unit F (forms)**, as one commit of their own, test-only, so the unit's diff keeps the proofs apart from the form changes and the proofs can be read, and if need be reverted, as a unit. Reasons: F is the first of the three units that has a database-facing preflight to run anyway; none of the proofs depends on a form change; and they do not need to wait for H.
- *Alternative:* split F4 (a) and (c) to unit G or H if the unit F is already large when it opens. They share no code with F1–F3.
- *Alternative, not recommended:* a unit of its own with no other change: one extra full preflight, for tests the owner has already decided carry no change.

## 6 · Acceptance, and what this plan does not say

- Red first, per proof: with the plant installed the test fails and shows why; without it, it passes; shown in the build record.
- Neighbours run: the engine pins of `selftest/aturan.test.ts` (ids `D060-J78-01`, `X11-KLIEN-01`, `X03-BERHASIL-01`, and the rest of that file), the `C1W-*` ids of the harness's own file, `E7B-D*` and `E7-D*`, and the test that owns the quick-test rule (named `F04-T04d` in a comment of `t2.test.ts`; the build looks its id up).
- Sharon reviews the golden vector's literals and the plants before the commit (her condition 13 Dec).
- **Not in this plan:** storing each sitting's option order at assembly (a change to the engine and its version, a 4.8 decision); any change to a policy, a trigger or a function; any writer of the shuffle setting; paper sittings (`PINTAR Paper`, parked).
