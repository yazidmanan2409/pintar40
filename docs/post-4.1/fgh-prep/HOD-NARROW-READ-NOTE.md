# A narrower read of `presented_items` for heads of department · first design note

**Status: DRAFT NOTE for the Chief Architect. A first note, not a design: it states the question, what is known, a proposed shape and placement, and what must be read before a design can be written. Nothing is built, no unit is open, no permission is changed.** Author: Second Eye, 14 Dec 2026. Base: main `def837d3`. Owner position (E7b, 12–14 Dec): E7b ships its own narrow read (`kunci_soal_lingkup`, `kunci_soal_ringkas`); a narrower read to replace the existing broader one is to be designed within F/G/H, not now.

## 1 · The principle

A role should be given the answer to the question it has to ask, not the rows the answer is computed from. A head of department asks of a question: «was it presented in my area, and how often?». It does not need to ask: «which sitting presented it, and when?».

## 2 · What is known (read from main, 14 Dec)

- **The table.** `presented_items(id, session_id, item_id, institution_id, position, presented_at)`, unique on `(session_id, item_id)` and `(session_id, position)`; index `presented_items_item_idx (item_id)`. One row says which sitting was given which question, in which position, at what time.
- **The read rule** (`presented_items_select`, last restated in migration `20270112110000`): a row is readable by the sitting's own learner; or, for an academic sitting, by a person who holds **both** `CAN_REVIEW_INTEGRITY` and `CAN_VIEW_LEARNER_RESULT` on the sitting's class or cohort node; or, for a professional-learning sitting, by a platform administrator.
- **Who holds both capabilities** (`role_capabilities` as of migration `20270114100000`): of the school roles, **only `HEAD_OF_DEPARTMENT`**; `SYSTEM_ADMIN` also lists both in `role_capabilities`, and how that role meets the rule on an academic sitting is read in §4.1 and not assumed here. `INSTITUTION_ADMIN` holds the first and not the second; `EDUCATOR` holds the second and not the first; `DEAN` holds neither. So this rule is, for a school, in effect a rule about heads of department.
- **Who reads the table.** In `src/`, no application code selects from it (one comment in `src/lib/pengajar.ts` names it). It is read inside the database: 38 migrations mention it; the relevant question for a design is which of those functions run as the caller (and so depend on this rule) and which run as their owner (and do not). That list has not been made.
- **What E7b already does.** `kunci_soal_lingkup` reads it as the function's owner, after authorising the caller, and returns per-question text and a count of sittings that presented each question; `kunci_soal_ringkas` returns two integers. Neither returns a sitting, a person, a time or a position. It is the shape this note proposes for any head-of-department need.

## 3 · Proposed shape

1. **Remove the caller-level arm for school roles, serve what is needed through narrow functions.** The policy would keep the learner's own read and the professional-learning arm. A head of department would read through functions that return per-question aggregates only: «question, how many sittings in my area presented it, over which period», nothing keyed to a sitting, a person or a moment.
2. **One authority for «in my area».** `kunci_hod_lingkup(person, node)` (E7b) is already the single expression for a head's department scope; any new function asks it, as `kunci_pelapor_sekolah` and `kunci_soal_lingkup` do. No second expression of scope.
3. **Individual sitting history is a separate purpose, with its own door.** If a head has a genuine need to see which questions one named sitting presented (an integrity review of that sitting, a dispute), it is served by a function that takes that sitting, authorises the caller for that purpose (`CAN_REVIEW_INTEGRITY` over the sitting's place, as the sitting-management functions do), returns that sitting only, and leaves a trace of who asked. It is not a view over the table and it takes no list or range.
4. **The old read is replaced, not kept beside the new one.** Both arms would be a second authority and the old one would still expose the rows.

## 4 · What has to be read before this can be a design

1. **Every reader of the table.** For each of the 38 migrations: the function, its security mode, its grant, and whether it runs for a head of department. Output: a table, reviewed by Sharon. The D2R classification (`PEMBACA_STAF`, `D2R-H18`) is the existing list of functions that reach answer-bearing data and is the starting point.
2. **The sibling tables with the same predicate.** The same capability pair guards other per-sitting tables (responses, observations, overrides). The decision for `presented_items` should be taken together with the decision for each of them, or the note must say why not. This is where the work is likely to grow, and where a unit could stop being small.
3. **Whether any screen or journey depends on the rows.** `grep` finds no application read; the journeys (J-series) and the audit walks are checked for a head of department's screen that quietly relies on it.
4. **The staging read.** A policy text change is a BEFORE/AFTER object: the build must say which policy and which functions change, and the staging comparison names them.

## 5 · Tests the design would need (stated, not designed)

- *A head of department* selects directly from `presented_items` for a sitting in their own department: **refused or empty** (red on main today).
- *The same head* gets the per-question totals through the narrow function: unchanged from E7b.
- *The learner* still reads their own rows; a platform administrator still reads a professional-learning sitting's rows.
- *The dean, an educator, an administrator of another school, a head of another department*: no rows, as today.
- *The named-sitting function* (if built): refuses a sitting outside the caller's scope with the one refusal; returns only that sitting; writes its trace.
- *A plant:* restore the dropped arm; the first test goes red.
- A static check that no function exposed to a school role returns a sitting identifier together with a question identifier, by the registry pattern `D2R-H18` already uses.

## 6 · Placement within F/G/H

F, G and H are screen batches (forms, words, layout). This is a database and permission change with no screen of its own, so it fits none of them by subject. Options:

- **(Recommended) its own unit after F**, called H-DB in the plan: no screen, one migration, Sharon's pre-build review of the reader table (§4.1), a staging BEFORE/AFTER policy read, one full preflight. It keeps the randomisation proofs (F1–F4, test-only) free of a migration, as the owner decided, and does not delay W1.
- *Ride with H:* H's screen work is layout and accessibility and would not otherwise touch the database; this adds a different kind of risk to it.
- *Do not ride with F or G:* F carries the test-only proofs by owner decision; G is words.

**Size is not known until §4 is read.** If §4.2 finds many sibling tables, the unit splits: `presented_items` first (it is the one E7b's design already depends on being narrow), the siblings after, each reviewed by Sharon.

## 7 · Not proposed here

Changing which roles hold which capabilities; changing what a learner reads of their own sitting; any change to E7b's two functions; any screen; any change to how a sitting records or scores. Wording on screens, if any is added, is Daisy's.
