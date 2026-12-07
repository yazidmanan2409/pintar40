# AR-D2 · the class × topic grid compares only what is comparable (design, for Sharon's pre-build review)

Status: DESIGN ONLY. Nothing is built. Build starts after AR-D merges (Bob, 04:00Z). Written by the AR-D builder (Second Eye).
Inputs, binding in this order: the owner's three conditions (Option A, 04:00Z); Sharon's CLASS-GRID-VERSION-RESPONSE.md (94c5f5a5, with her addendum, which tightens her first minimum: the withholding is made once, in the authority); COMPARABLE-CELLS-RULE.md (3e9a091f). Plan of record 74955a57.
Out of scope (4.5): the redesigned map; joining a topic across versions (including filling `supersedes_learning_objective_id`).

## 0. What this corrects, said plainly

The fault is LATENT AND STRUCTURAL, not a wrong figure shown today. `calc_class_topic_mastery` and the grid know no version and no date, so nothing stops (a) two published definitions of one course that cover the same objective sharing an objective id and a cell, (b) the grid aligning a null-objective cell by its code, (c) one cell averaging each learner's single latest sitting across every definition and date, with no date on it. This is a correction by prevention.

Evidence (counts only, read-only, no person or sitting id):
- staging (keijhmdtsgrfvnvocfvk): 110 current official post-test results, 22 classes, 97 grid rows over all classes; rows reached by 2+ classes 0; rows fed by 2+ definitions 0; classes whose current sittings span 2+ definitions 0; cells whose objective_id did not resolve 0; key corrections 0; definitions whose scope holds one code on two objectives 0 of 158 (0 sittings affected).
- production (Bob, 04:01:03Z, owner-authorised count-only read): `assessment_results` 0, `official_sessions` 0. The unidentified-topic query was skipped (nothing to count). Environments that hold results: staging only, as far as I know; Bob to say if there is another.

## 1. Facts Sharon asked for

1. Is a published definition's version immutable? Yes for taught content: `assessment_definitions_taught_immutable` (`enforce_taught_content_immutable`, INV-04) lists `version` among the columns that cannot change once the course (or the module's course) is sealed; DELETE and INSERT under a frozen course are refused. Exempt by design: an ad-hoc (Uji Cepat) definition; a definition in a not-yet-sealed course. A sitting also records its own copy (`assessment_sessions.assessment_definition_version`), never rewritten; it equals the definition's version on all 110 current results on staging.
2. Does `scoped_official_sessions` carry `assessment_definition_version`? Yes: the view as restated in 20270113150000 selects `assessment_definition_id`, `assessment_definition_version`, `started_at`, `submitted_at`, `finalized_at` (confirmed on staging). No change to the view. The calculator reads the sitting's OWN recorded version (Sharon, 04:07Z: never `ad.version`, whose row may change for an ad-hoc or unsealed definition) from `scoped_official_sessions` into `eff`/`cur`, beside `finalized_at`. That it equals the definition's version is a TEST on the seeded rows (it can legitimately differ for the two exempt kinds), not a migration assert; on staging it holds for all 110 current results.
3. Her addendum question: can a definition's scope hold two objectives with one code? Structurally yes: the only uniqueness is `learning_objectives (lesson_id, code)`, so two lessons of one course (a course-level definition's scope) can share a code, and `t`'s `o.code = kv.key … order by mo.ordinal, l.ordinal, o.id limit 1` then picks the first. Staging: 0 of 158 definitions. Required by the owner's condition 3: an ambiguous code resolves to UNIDENTIFIED (objective_id null), never to «the first». This is in the migration (section 3).
4. `metrik.topik.arti` read in both languages: ID «Rata-rata penguasaan kelas pada tiap topik.» / EN «The class's average mastery on each topic.» It promises no «across all tests». With the calculator withholding a mixed cell, the sentence stays true (an average is still of what is shown); I propose NO change and Sharon decides whether it should say «yang diuji dengan satu uji» (then the bump question reopens).

## 1a. Sharon's 04:07Z questions: can an ad-hoc or an unsealed definition be the definition of a counted sitting?

(a) Ad-hoc (Uji Cepat). By construction, no: the only creator of an ad-hoc definition writes mode `'QUICK'` (20260914120000, line ~399), a sitting's mode is its definition's (0 of all sittings differ on staging), and `calc_class_topic_mastery` counts `s.mode = 'POST_TEST'` only. Staging: 10 OFFICIAL sittings on ad-hoc definitions, all QUICK; 0 ad-hoc POST_TEST sittings. BUT there is no table constraint tying `is_ad_hoc` to QUICK (the definitions' only constraint is UNIQUE (institution_id, title, mode, version)), so the guarantee is the creating function, not the schema. Therefore the migration adds the predicate `ad.is_ad_hoc is not true` to `eff` (such a sitting is EXCLUDED from the cell, not counted as mixed), with the plant in test 6b: the version stays a safe identity because the one kind whose row may change is kept out by a predicate, not by a convention.
(b) Official sitting on a definition of an unsealed course. Cannot: a new sitting is started only against a release that is PUBLISHED or SUPERSEDED (`release_starts_new_sessions`, 20260929100000; the ad-hoc arm refuses an unsealed release since 0063), and `content_is_sealed` covers those statuses; the version is then immutable (section 1.1). The guard is that start predicate, not a trigger on `assessment_sessions`. Staging: 0 official POST_TEST sittings on a course that is not sealed. A sitting taken against a sealed release stays attached to it when the course later changes, so the recorded version is stable. Residual: a database written by another route (a restore, an import) is outside this; the seeded-rows test above would catch it on staging.

## 2. The consumers of the envelope (the withholding is made once, so each must read it)

`class.topic_mastery` is read by: `KisiTopik` (the /pimpinan grid, via `pimpinan.ts` `buktiPerKelasDari`), `KomposisiKelas` (the teacher's class report and the class composition), `mengajar/[kelas]/bukti/page.tsx`, `BarisKesiapan`, `NilaiLaporan`, `pengajar.ts` (template list), `nilai-metrik.ts`. The school-level `calc_institution_competency_outcomes` is a separate calculator (own `withheld` vocabulary) and is NOT changed here; I read it for the same latent fault and report it in the build record, not in this change.
Test: a grep over `src`, `scripts`, `audit`, `supabase/functions` lists every file that draws `mean_score` of this envelope and fails for one that is not on the list of readers that handle `withheld`.

## 3. The read side (one migration)

File: `supabase/migrations/2027013xxxxxxx_a_class_figure_says_which_test_and_when_it_was_earned.sql` (timestamp after the current head; own sha). Restates `calc_class_topic_mastery(uuid, uuid, text)` FROM THE LATEST definition (20270111100000, lines 658–713), with the diff against it shown to Sharon in the record. `create or replace` keeps the grants; the migration restates `revoke all … from public, anon, authenticated` and asserts, in a DO block, that `service_role` and `authenticated` hold no execute (322-G1, 319-S1). Same `metric_evaluate` authorisation; nothing about who reads changes; `metric_evaluate` and `scoped_official_sessions` are not touched.

Changes to the function, each small:
- `eff` and `cur` also carry the sitting's own `assessment_definition_version` and `finalized_at` (both from `scoped_official_sessions`, no new join). The calculator counts distinct definitions internally from `assessment_definition_id`; the OUTPUT carries integers only (versions present, definition count, earliest and latest day), never an id.
- `eff` also requires the sitting's definition not to be ad-hoc (`ad.is_ad_hoc is not true`): defence in depth for section 1a below, with a plant.
- `t` resolves `objective_id` only when exactly ONE objective in the definition's scope has the code; two or more give `objective_id` null (unidentified), not the first.
- `d` also computes, per cell (per `objective_id`, or per code for an unidentified cell): `versions` (sorted distinct versions, integer array), `definitions` (count of distinct definitions, integer), `first_sat` and `last_sat` (earliest and latest `finalized_at` over the counted sittings, as dates at day precision in the school's own zone, as every other date on the page; no time of day).
- `shown`: `mean_score` stays null below `minimum_sample` (as today). NEW: `mean_score` is also null when `definitions > 1` (the owner's condition 1: a mixed-test cell never displays a combined percentage; Sharon's addendum option (a), one place, no surface can forget). A new element key `withheld` says why in a word: `'definitions'` for a mixed cell, otherwise null (a below-minimum cell stays recognisable as today, by `learners` < `needed`).

Element shape after the change (existing keys byte-identical for every unmixed case; order unchanged):
`objective_id, code, competency, title, mean_score, needed, learners` + `versions, definitions, first_sat, last_sat, withheld`.
New keys are inside each element of `value` only (never top level). Integers, dates and one word only; no person, sitting, result, definition or assessment id, no title, no free text.

Suppression (the owner's specific ask: the metadata must not reveal what suppression hides):
- below `minimum_sample`: `versions`, `definitions`, `first_sat`, `last_sat` and `withheld` are all null with the mean (a 1–4 learner cell publishes no date, not even that another version exists);
- a mixed cell at or above the minimum: `mean_score` null, `withheld = 'definitions'`, and the keys are the UNION facts only (versions present, how many definitions, earliest and latest date over the whole cell); never a per-version learner count, mean or date; `learners` is kept for the teacher's reading only, as today, and the leader's grid never draws it for a withheld cell (rule 3);
- no class-wide version or date total is produced anywhere, so two cells cannot be subtracted to expose a withheld group.

Behaviour change to NAME in the migration comment (a correction of the population, not a silent edit): a teacher's class report that today shows a combined figure for a cell mixing two definitions will show it withheld. Staging has no such cell; the change is for the first one.

Residual, stated, not changed: a cell is the mean of each learner's single latest official sitting across the class's definitions (`cur`), so a learner whose latest sitting covers other topics leaves earlier evidence out of a topic's cell. The dates label this honestly (the span of what was counted); fixing the composition is the 4.5 map's concern.

## 4. The grid (the page's side)

Pure cell rule in `src/lib/kisi-sel.ts` (new, no I/O), executed by tests:
| input | draw |
|---|---|
| `mean_score` number, `definitions` 1 | the figure + basis line (always): «{versions}· {first_sat}–{last_sat}» in words, and how many sat (leader's grid: the count only when the figure is shown) |
| `withheld = 'definitions'` | words only, «diuji dengan lebih dari satu uji» (Daisy's words), no figure, no count, no tint, no ordering |
| below minimum (mean null, `withheld` null, new keys null) | a plain dash, no sentence, no date (nothing is revealed) |
| `objective_id` null | its own row, key = that class + the code, drawn in that class's column only, labelled in words «topik tidak dapat dicocokkan», never aligned with another class, never compared |
Rows align across classes by `objective_id` ALONE («never join»). Two rows with the same statement or code (two versions of one chapter) are never merged by text; each row states its version(s). Columns, never one sorted list; no ranking; no shared colour scale across cells of differing version or period; targets in a column header only where the page holds a per-class target (if it does not today, the clause is met vacuously and the record says so).
A class with no cell on a row reads as a plain dash with no sentence («belum diuji» only where the facts allow it).
Words (ARD2-KATA, Daisy owns): the basis line, the withheld-mixed line, the unmatched-topic line, the column-header target line; ID and EN, a key each.

## 5. Tests (red first, each with a plant that fails without the change)

DB (new `selftest/db/` case file, one world rolled back):
1. A class whose latest sittings sit on two definitions of one lineage and 5+ learners: `definitions` 2, `versions` {1,2}, `first_sat`/`last_sat` set, `mean_score` null, `withheld` 'definitions'. Plant: a calculator that averages anyway fails.
2. A 4-learner cell: every new key null; the same cell at 5: set.
3. A 5-learner cell split 3 + 2 across two definitions: union facts only, no per-version number anywhere in the element (a shape check over the element's keys and every number in it), `mean_score` null.
4. A cell above the minimum on one definition: keys set, mean shown, and every existing key byte-identical to today's output for the same world (the existing figure untouched).
5. A definition whose scope holds one code on two objectives: the cell is unidentified (objective_id null), never the first. Plant: restoring `limit 1` fails.
6. A key naming a person, sitting, result or definition id fails the shape check; a seeded-rows TEST (not a migration assert) pins that the sitting's recorded version equals `ad.version` for every non-ad-hoc, sealed-course sitting.
6b. An ad-hoc definition carrying mode POST_TEST (forged in the test world, as no function creates one) with a finished official sitting reaches no cell. Plant: removing the predicate fails.
7. Grants: `service_role` and `authenticated` hold no execute; the registry/authorisation is unchanged.
8. The migration's own sha; the existing exact-shape pins updated to the new exact shape and each named in the commit: `selftest/db/fable06.sql` (~6440, ~6457), `selftest/plants/plants.json` (~1066), the d078, b5a and d088g shapes. None relaxed to «contains» or «same keys as before».
App (executed, not grepped):
9. The cell rule over synthetic cells: one version; two versions in two columns; below minimum; mixed (withheld); null objective_id (own row, never aligned); two rows with one statement; no ranking and no cross-column colour class in the markup. A plant per rule.
10. Every consumer of the envelope on the list handles `withheld` (the grep test in section 2).
Staging: step 0 / BEFORE / AFTER as usual (counts only): BEFORE the element shape and the 110 sittings; AFTER the new keys present, the mean unchanged for all 97 rows (none mixed), and the null-objective count still 0.
Z-UX walks it (a world with a mixed cell and a second version is needed in the fixture); Daisy owns the words.

## 6. Questions that remain for Sharon (none blocks the design review)

1. Option (a) is built as above (the calculator nulls a mixed mean, `withheld = 'definitions'`; her addendum 69a30ca7 and Bob's 04:04Z accept it). The existing per-element `withheld` vocabulary I found is `"learners" | "class" | "moved"` (the school-level calculator's, read by `KomposisiSekolah`); none of the three means «more than one test», so this adds one word, `'definitions'`, and `class.topic_mastery` elements carry `withheld` for the first time (null everywhere else). Confirm that is what «the existing `withheld` vocabulary» meant, or give the alternative (derive «mixed» as `definitions > 1` in every consumer, which is option (b) and the drift she warned against).
2. Day precision in the school's zone, or UTC? I propose the school's zone.
3. `metrik.topik.arti` stays as is (section 1.4).
4. The null-objective counts are read for staging (0) and production (no results). Is that enough for «every environment that holds results»?
