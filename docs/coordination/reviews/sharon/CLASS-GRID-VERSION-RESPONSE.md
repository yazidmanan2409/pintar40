# /pimpinan class × objective grid: the version-test finding, Sharon's answer (2026-12-07 ~04:20Z)

Design review, nothing built. Owner direction (03:44Z, via Bob): if the fault is confirmed it is corrected within 4.1; the redesigned map waits for 4.5. Input: the AR-D builder's read-only finding (counts only, from Bob's reads; I query nothing). I read the LATEST restated definition of `calc_class_topic_mastery` at the base head (migration 20270111100000, lines 658–713), `metric_evaluate` (same file, lines ~1660–1712) and `KisiTopik.tsx` (row key `objective_id ?? code ?? competency`). My rule is COMPARABLE-CELLS-RULE.md (3e9a091f).

## What the finding establishes
No dishonest cell exists today (0 rows reached by 2+ classes, 0 rows fed by 2+ definitions, 0 classes spanning 2+ definitions, 0 key corrections). The fault is **latent and structural**: the calculator and the grid know no version and no date, so nothing stops a cell mixing definitions (a: course-level and module-level post-tests share an objective id; c: one cell is the mean of each learner's single latest sitting across every definition and date), and nothing says when a figure was earned. The row key fallback to `code` (b) is the second structural gap. So the 4.1 work is a **correction by prevention**, not the repair of a wrong figure shown; the record should say so plainly. Could reasonably have been anticipated: yes; my own draft rule listed the missing version test and window as «not enforced».

## Q1: is the additive key set acceptable for `class.topic_mastery`? Yes, with these conditions
1. **Where the keys go.** Inside each element of `value` (beside `objective_id`, `code`, `competency`, `title`, `mean_score`, `needed`, `learners`), never as a new top-level key: `metric_evaluate` carries a fixed list of top-level keys (`value`, `sample`, `population`, `withheld`, `pairs`, `not_applicable`, `sittings`), so a new top-level key would be dropped or would force a change to the shared evaluator, a wider change than this needs. Do not touch `metric_evaluate`.
2. **What they say: integers and dates only.** The distinct definition versions counted in the cell (integer array, sorted), the number of distinct definitions (integer), and the earliest and latest `finalized_at` of the counted sittings as **dates** (day precision, no time). No person, no sitting id, no definition id, no assessment title, no free text.
3. **Suppressed exactly where the mean is.** Below `minimum_sample` the mean is null; all new keys are null in the same cells. Otherwise a cell of 1–4 learners would publish the date of one learner's sitting, which is the disclosure the minimum exists to prevent. Test it: a 4-learner cell has every new key null; the same cell at 5 has them set.
4. **The existing figure is untouched.** `mean_score`, `learners`, `needed`, the order and the other keys are byte-identical to today for every existing case. The calculator does not change which sittings it counts and does not null a mean: the withholding of a cross-definition cell is the page's decision, made from the new integers (so the teacher's own class report keeps its figure and its meaning). The existing exact-shape pins (selftest/db/fable06.sql around lines 6440 and 6457, selftest/plants/plants.json around 1066, and the d078 / b5a / d088g shapes) must be **updated to the new exact shape**, each named in the change; relaxing any of them to «contains» or «same keys as before» is a weakening and I will treat it as a finding.
5. **Source of the version.** The sitting's recorded `assessment_definition_version` if `scoped_official_sessions` already selects it; if the view does not, **do not change the view**: the calculator already joins `assessment_definitions` for the objective, so read `ad.version` there. Either way the figure is the version of the definition the sitting was taken on (not guessed from titles or dates), and a DO assert pins that the two agree where both exist. Second Eye to confirm that a published definition's version is immutable.
6. **Migration discipline.** One migration with its own timestamp and sha; the function is restated **from the latest definition at the base head** (not from the older 20261031 / 20261025 forms) with the diff against it shown to me; `create or replace` keeps the grants, but the migration restates `revoke all … from public, anon, authenticated` and asserts `service_role` and `authenticated` hold no execute (322-G1 / 319-S1: Supabase default privileges); a DO assert on the new shape; same `metric_evaluate` authorisation, so no widening of who reads.
7. **Plants (each must fail without the change):** a class whose latest sittings sit on two definitions shows two versions and a count of 2; a below-minimum cell shows all keys null; a key naming a person, sitting or definition id fails the shape check; a calculator that nulls `mean_score` for a mixed cell fails the «existing figure untouched» pin.

## Does it need a `catalogue_version` bump? No, with one required check
`catalogue_version` names the metric definitions (label, meaning, allowed visualizations, minimum, audience, readiness tiers). Additive provenance keys change none of them; a bump would copy every metric of the catalogue (the MC-8 → MC-9 pattern) and re-issue each school's report standard for no change of meaning. **Required check:** the builder reads `metrik.topik.arti` (the meaning sentence) in both languages and confirms it does not promise «across all tests» or any statement the withholding makes untrue. If it does, the sentence changes and then the question of a bump is reopened with me; otherwise no bump.

## Q2: is dropping the `code` / competency fallback safe for sittings written before 20270111100000? Not as «drop»; as «never join»
The calculator resolves `objective_id` at read time from the sitting's definition, not from a value stored on the sitting, so a sitting written before that migration is resolved the same way as any other: the date it was written is not the risk. The risk is a sitting whose per-domain code matches no objective: it returns `objective_id: null` and a code, and the repository's own tests pin that case as designed behaviour (BOB37-A in fable06). Staging has 0 such, but **I cannot say that of every environment that holds results**. If the grid drops the fallback and simply omits null-id rows, it silently withholds a true figure, which my rule forbids. Required instead:
- A row is keyed by `objective_id` alone **for alignment across classes**. A cell with no `objective_id` is drawn in its own class's column only, on a row of its own that is never aligned with another class's row (key = that class + the code), labelled in words that its topic could not be matched, with no figure compared and no ranking.
- Bob to have the counts of null-`objective_id` cells read (counts only, read-only) on every environment that holds results, before the build relies on «0».
- Two rows that carry the same code or statement (two versions of one chapter, each with its own objective ids) are never aligned by text; each row states its version, so the grid is never two identical-looking rows with different figures and no explanation.

## The page (the grid's side of 4.1)
1. **Rule 2.** A cell is a figure only if its counted sittings span exactly one definition and the version is the one the row shows; otherwise «diuji dengan versi lain» (or «diuji dengan lebih dari satu uji») in words, no figure, no count, no tint. A class with no cell on a row does not read «belum diuji» when the facts allow another reading; where the grid cannot tell, the blank is a plain dash with no sentence.
2. **Basis always shown.** Each class column states its basis (how many sat, and the span of dates). I would show it **always**, not «where a row's classes differ in version or sit more than a term apart»: a label that appears only sometimes makes its absence read as «same window», and a «term apart» threshold is an owner or design choice (rule 6: a displayed flag, never a withheld figure). If Pete or Daisy prefer the conditional label for density, the threshold needs the owner's word and my review.
3. **Targets in the column header** where they differ (rule 5), no colour across columns as if one target applied.
4. **No ranking across cells** and the leader's grid never draws `learners` for a withheld cell (rule 3).
5. **Executed, not read:** a test that runs the grid's cell rule over synthetic cells (one version, two versions, below minimum, null `objective_id`, two rows with the same statement) with a plant per rule; a source-grep alone is not a test.

## The options
- **A (1 + 2 + 3), recommended, as amended above.** It is the only option that delivers rule 2 as a test.
- **B (row key + withhold only, no new fields): not coherent as stated.** The page cannot withhold a cross-definition cell without knowing the definitions spanned; the only way to do it with no new field is to null `mean_score` inside the calculator, which changes the teacher's own report and is a larger change than the additive keys.
- **C (record and defer to the pilot): honest only if the record says the fault is latent and no cell is dishonest today.** It leaves the first real second class or second version to meet an untested grid in front of a leader, and it contradicts the owner's direction to correct within 4.1.
- **(4) Do not join a topic across versions in 4.1:** agreed. Joining needs `supersedes_learning_objective_id` filled for the 10 revised courses (0 of 277 on staging today): a data migration, the owner's call, and the redesigned map's concern (4.5).

## Required before any build
required: my review of the migration (restated definition with its diff, the shape, the suppression, the grants and DO asserts, the plants) and of the grid's cell rule with its executed test, before it is merged; required: `ci` green on the frozen sha, every job ran and succeeded, read by me from the API; required: the `metrik.topik.arti` sentence checked; required: the null-`objective_id` counts read on every environment that holds results. Open for Second Eye: whether a published definition's version is immutable, and whether `scoped_official_sessions` already carries `assessment_definition_version`.

---

## Owner's choice (Option A as AR-D2, 04:00Z) and what it changes in my minimum (2026-12-07 ~04:10Z)

Owner's three conditions are met by my minimum, and the first one **tightens** it. Where it does, the owner's wording governs and I revise: struck text is kept, not deleted.

1. **«A mixed-test cell never displays a combined percentage.»** ~~My condition 4: the calculator nulls nothing; the page withholds a mixed cell, so the teacher's report keeps its figure.~~ That leaves the combined figure drawn on every other surface that reads `class.topic_mastery` (the teacher's class report, the school and class composition components, the class evidence page, the readiness row) unless each of them re-implements the rule, and a rule held in five places drifts. **Revised:** the withholding is made once, in the authority. Either (a) the calculator returns `mean_score` null with a `withheld` reason for a cell whose counted sittings span more than one definition (the per-cell `withheld` vocabulary already exists in the d078 shape), keeping the new version / date integers so the page can say why in words; or (b) one shared cell function that every consumer calls, with a test that lists every consumer of the envelope (grep over src, scripts, audit, supabase/functions) and fails for one that draws `mean_score` without it. I prefer (a): one place, and no surface can forget. The builder chooses with Second Eye; either way the existing exact-shape pins change deliberately and the teacher's changed figure is named in the migration comment as a correction of the population, not a silent edit. If (a), `metrik.topik.arti` is read again, because the meaning then does say which sittings are averaged.
2. **«Different versions or assessment periods are distinguishable with no implied comparison.»** Met by: the version list and date span on every figure shown, always, in words; columns, never one sorted list; no ranking, no shared colour scale across a mixed pair.
3. **«An unidentified topic stays unidentified, never matched through a code.»** Met by «never join»: alignment across classes by `objective_id` alone. One point I need Second Eye to answer, because it touches the calculator and not only the grid: the calculator itself resolves a recorded per-domain code to an objective **inside the sitting's own definition** (`o.code = kv.key`, first by module, lesson, id, `limit 1`). If a definition's scope can hold two objectives with the same code (the finding says five codes on staging already span more than one objective id; I need to know whether any is within ONE definition's scope), that resolution picks the first and can name the wrong topic. If it can, the owner's condition reaches the calculator: an ambiguous code resolves to unidentified, not to «the first». Counts only, read by Bob.

## The metadata must not reveal what suppression hides (the owner's specific ask): rules for the build
- **Below `minimum_sample`:** every new key is null with the mean (version list, definition count, both dates), and `learners` follows today's rule for the teacher only; the leader's grid does not draw it. A one-to-four learner cell tells a leader nothing, not even that «another version» exists.
- **A withheld cell** (mixed, or withheld for any existing reason such as the group-size gate) shows only the **words** («diuji dengan versi lain» / «lebih dari satu uji»), never a per-version learner count, never a per-version date, never a per-version mean: a split that leaves one version with 1–4 learners would reveal exactly the small group the minimum hides. So the keys are the **union** facts (versions present, how many definitions, earliest and latest date over the whole cell) and never broken down per version.
- **Dates are day precision and cell-wide only.** With the minimum met, the earliest and latest date are each one learner's sitting day, with no identity; the cell never carries a date per learner and never a time of day.
- **No inference across cells:** two cells of one class must not allow a subtraction that exposes a withheld group (a total, a per-version count, or a date range over the class that includes withheld cells). The new keys are per cell and the page draws no class-wide version or date total.
- **Executed plants in the DB test:** a 4-learner cell (all keys null); a 5-learner cell split 3 + 2 across two definitions (union facts present, no per-version number anywhere in the element, `mean_score` null if (a)); a cell above the minimum on one definition (keys set, mean shown); a key set that would carry a per-version count fails the shape check.

## Review path
Second Eye sends ARD2-DESIGN.md for my pre-build review; the bar is COMPARABLE-CELLS-RULE.md (3e9a091f), the 03:46Z note and this addendum. Nothing is built before I have read the migration and the cell rule. required: `ci` green on the frozen sha, every job ran and succeeded, read by me from the API. The redesigned map and cross-version topic joining stay 4.5.

---

## Review of Daisy's ARD2-KATA (lane-daisy 3aa750d9), 2026-12-07 ~04:30Z

Words and evidence only; I read the four lines, the «reads aloud» and the «must not» lists. Verdict: **accepted with five required changes** (one of them a gap in MY design, found while reading the label line).

1. **A version number does not identify a test (my gap, and it changes the label).** Two published definitions of one course (a course-level and a module-level post-test) can both be «version 1» and share an `objective_id` (the finding's gap (a)). Two classes in one row can then each be a clean single-test cell, both labelled «Versi 1», and read as the same test when they are not. So the cell needs a **test identity comparable across cells**, not only a version. Required: the calculator also exposes, per cell, an opaque equality key per distinct definition counted (the definition's id is acceptable: it names no person, is drawn nowhere and is never an address, and is null exactly where the mean is null); the page uses it only to decide «same test or not», never draws it. This **replaces** my condition 2 (no definition id) for this one use. In a row whose cells are on different tests (different key) or different versions, the page labels each cell with the version AND a per-row letter assigned by the page from the keys («Tes A», «Tes B»; static, no name of a test), so two «Versi 1» are told apart. The note under the row fires on **a difference of test or version**.
2. **Line 3: no time threshold in 4.1.** «atau pada waktu yang berjauhan» goes: `berjauhan` names a threshold nobody has set, and a threshold is the owner's choice (rule 6). I agree with Bob's lean: the note triggers on a difference of test or version only; the sentence becomes «Kelas di baris ini mengerjakan tes yang berbeda, jadi angkanya tidak dibandingkan.» (EN: «The classes in this row sat different tests, so their figures are not compared.»). If the owner later wants a freshness flag, it is a displayed flag and I review it.
3. **Line 2: the dates are shown on EVERY figure, not only on a not-comparable row.** Otherwise the absence of a date reads as «same window», which is the fault. Dates always (small text under the figure, per cell); the version, with the row's letter, appears on every cell of a row that has more than one test or version. No class-wide date or version total is drawn (a total over cells could include withheld ones).
4. **The word must match the source.** «dikerjakan» says the sitting was sat; the date I would carry is `finalized_at`, the date the result became final (it can differ from the sitting day for a held or resumed sitting, or a sitting ended by the scheduled closer). Either the word is the one true of `finalized_at` («selesai», or Daisy's choice that says the result was completed) or the calculator carries the sitting's own day; Daisy and Second Eye pick, but word and source must agree and the build's test pins which. The day is the **school's local day** (its own timezone), not UTC, or a sitting early in the morning shows the previous day.
5. **Precedence of the two withheld words (a disclosure rule).** A cell below `minimum_sample` is the existing dash (not enough data) **whether or not more than one test stands behind it**; «Lebih dari satu tes» appears only for a cell at or above the minimum. If a 1–4 learner cell said «Lebih dari satu tes», it would reveal that those few learners sat different tests, which is what the minimum hides. Plant: a 4-learner cell on two definitions must draw the dash, with no test or version wording at all.

**Bob's question: may a withheld («more than one test») cell carry its union version/date label?** Allowed but not required, and I would leave it off in 4.1: the cell reads «Lebih dari satu tes», no figure, no label; the reason sentence under the grid is enough. If a label is added later it is union facts only (versions present, earliest/latest day over the whole cell), never per version, and only at or above the minimum. The accessible name stays as Daisy wrote it.

**Other lines:** 1 and 1b accepted as written (1b is static; it names no learner, sitting or test). 4 and 4b accepted: the unidentified row shows **no code and no competency text** (showing the code would be matching by display what we refuse to match by key), one row per class, never aligned. «Reads aloud» accepted; «must not» list accepted in full (no ordering or arrows across labelled cells, no partial figure, static notes). The amber «di bawah target» stays against the class's own target. Carried for AR-G: the dash and «Lebih dari satu tes» are two words on purpose; keep both.

required: `alat/periksa-kata.py` pass on the final strings, both languages; the changed line 3 and the per-row letter are new strings for Daisy to word. Nothing here is built; the migration and the cell rule come to me before merge.

---

## Pre-build review of ARD2-DESIGN.md (ar79/ar-d2 07760258), 2026-12-07 ~04:45Z

I read the design (92 lines), the latest calculator (20270111100000), the envelope's consumers, and `KomposisiKelas` line by line where it draws a null mean. The design follows my minimum and the addendum, and its answers to my questions are good: INV-04 makes a sealed definition's version immutable, `scoped_official_sessions` already carries the sitting's version, the ad-hoc exclusion predicate with its forged-row plant (6b) is exactly the right guard (the creating function, not the schema, is what keeps ad-hoc out of POST_TEST today), the unsealed-course answer names its guard, and the ambiguous-code rule (unidentified, never `limit 1`) is in. **Verdict: design ACCEPTED, with the changes below required before the build; none needs another design round.** The design predates my review of Daisy's lines (6a0f985a), so the first two repeat what Second Eye already has.

1. **Test identity.** Add the opaque per-cell equality key (the definition id is acceptable for this use, null exactly where the mean is null; the page draws only a per-row letter from it). Without it two single-test cells on different definitions that both carry «version 1» read as the same test. Plant: two classes, two definitions, both version 1, one objective: the row is marked not comparable, labelled «Tes A / Tes B».
2. **Precedence plant (test 2).** The 4-learner cell in test 2 must be a MIXED one (two definitions): every new key including `withheld` is null and the mean is null for the existing reason, with nothing in the element saying «more than one». Otherwise the below-minimum case is only tested where it cannot leak.
3. **The consumers are an executed test, not a grep (section 2 and test 10).** A grep proves a file mentions `withheld`; it does not prove the sentence is true. Today `KomposisiKelas` draws every row whose `mean_score` is not a number as `laporan.bab.belum` with `{n}` learners of `{m}` needed: a mixed cell of six learners would read «6 of 5 needed», a false statement. `NilaiLaporan` draws a withheld mean as «—», which is the existing word for «not enough data» and is not what «more than one test» means. The same applies to the class evidence page, `BarisKesiapan`, `nilai-metrik` and the template list in `pengajar.ts`. Required: for each of the seven consumers an executed render of an envelope that holds a mixed cell, a below-minimum cell and a normal cell, asserting that the mixed cell draws Daisy's words (or, where the surface has no room for words, draws no figure and no minimum sentence) and never the «n of m needed» sentence or the dash; plant: the unchanged `KomposisiKelas` row fails. The «topics withheld» tail and the lead-sentence denominators (`berangka`, `topikTertahan`) are re-read for the same truth.
4. **Key names and the day.** `first_sat` / `last_sat` say «sat»; the source is `finalized_at` (the date the result became final, which can differ from the sitting day for a held, resumed or closer-ended sitting). Name the keys for what they carry, or carry the sitting's own day; Daisy picks the word to match, and a test pins both. Q2: yes, the school's own zone, never UTC; name the zone source the product already uses for dates, with a case at 23:30 UTC that falls on the next local day.
5. **A limit to record, not a defect.** A cell with five learners on one test and one on another has `n` 6 and is withheld whole, so the five-learner single-test figure is not shown. I accept it for 4.1 (a stand-alone figure for the larger part would expose the stray learner; one rule, one place); the build record states it as a known conservative limit.
6. **Q1 (`withheld = 'definitions'`): confirmed.** The existing vocabulary (`learners | class | moved`) belongs to the school calculator and none of the three means a mixed cell. The enumerated set for `class.topic_mastery` elements is `null | 'definitions'` and the shape check pins that; a consumer that switches on `withheld` treats an unknown value as «withheld, no reason», never as a figure.
7. **The school-level calculator (section 2).** The owner's condition 1 is about every surface that shows a combined percentage. `calc_institution_competency_outcomes` is a per-objective mean across the whole school; if it groups by `objective_id` across classes it can mix definitions in the same way. The design says it is read and reported in the build record. Required before the build, from the builder with Bob: say whether it can average across definitions; if it can, either include it in AR-D2 or record it as a known latent case **with the owner's word**, because the owner's condition does not exempt it.
8. **Q3 and Q4.** `metrik.topik.arti` stays as is (I read it too; with the mixed cell withheld the sentence stays true). Q4: staging 0 and production holding no results is enough for «every environment that holds results» **as of today**; the build record states «0 today» and names the third project (`pintar`) as not inspected, pending the owner. The null-objective path stays tested by plants regardless.

Section 3, 4 and 5 otherwise accepted: restating from the latest definition with the diff shown, revoke restated with a DO assert on `service_role` and `authenticated`, `metric_evaluate` and the view untouched, no catalogue bump, rows aligned by `objective_id` alone, the grid's cell rule in a pure module executed over synthetic cells, the existing exact-shape pins updated and named (none relaxed), and the staging BEFORE / AFTER with counts only.

required: my review of the migration (restated definition and its diff, shape, suppression, grants, plants) and of the cell rule and the consumer renders before merge; `ci` green on the frozen sha, every job ran and succeeded, read by me from the API. The build starts after AR-D merges.

---

## ARD2-DESIGN.md at 1550f5db read (2026-12-07 ~04:55Z)

The design now carries my 04:11Z points (the opaque `test_key`, null exactly where the mean is null; precedence with plants 2 and 2b; `first_final` / `last_final` as the school's local day with plant 2c; the note on a difference of test or version only; no label on a withheld cell; one unidentified row per class with no code) and my 04:45Z points (executed consumer renders with the «6 of 5 needed» plant, the pinned `withheld` set, section 2a on the school-level calculator). Accepted. Notes for the build:
- **School-level calculator (item 7): I agree with the recommendation to include it** (same rule, same place, one restated function with its diff); the owner decides through Bob. If included, one catch in the consumer: `KomposisiSekolah` counts each withheld objective by its own reason and reads `alasan === "learners" ? d.withheld !== "class" && d.withheld !== "moved" : d.withheld === alasan`, so a new value `'definitions'` would silently fall into the «learners» bucket and a mixed school-level topic would be counted and worded as «under the minimum». The change must add the new reason explicitly to that count, with an executed render and a plant (the unchanged `KomposisiSekolah` counts a mixed row under «learners»); the same precedence as the class calculator (`'learners'`, then `'class'` / `'moved'`, then the new word) so a small cell never says «more than one».
- **`Asia/Jakarta` as the school's zone** follows the repo's own dating. Indonesia spans three zones; if the product has no per-school zone, a school in another zone can see a sitting near midnight on the neighbouring day. Record it in the build as a known limit of the product's dating, not a new fault.
- Test-key shape check: the only allowed id in an element is `test_key`, null wherever `mean_score` is null; the world test pins equal keys for cells on one definition and different keys for two definitions that share a version and an objective.
Still required: my review of the migration (restated definition(s) with diff, grants and DO assert, plants), the cell rule and the consumer renders before merge; `ci` green on the frozen sha, read from the API. The build starts after AR-D merges.

---

## ARD2-KATA v2 (lane-daisy 2dd84cb3) read (2026-12-07 ~05:00Z)

All five changes taken; accepted. Specifics: the label «Tes {huruf} · versi {n}» on every figure of a row with more than one test or version, letters per row from the page in the grid's own class order (never figure or date order); the row line without a time threshold, plus «Huruf tes hanya berlaku di baris ini.» (accepted: true, and it stops «Tes A» in two rows reading as one test); «selesai {tanggal}» true of `finalized_at`; a dash cell contributes nothing to the row. **Daisy's question: does a withheld «Lebih dari satu tes» cell count toward the row line? No.** The row line speaks only of the figured cells of the row (those with a `test_key`); a withheld cell has its own words and its own reason sentence under the grid, and counting it would make the line say «not compared» about figured cells that are comparable. Edge: a row of three classes where two are figured on one test and one is withheld draws no row line and no letters. The «reads aloud» accessible name carries the letter and version with the figure. If Second Eye carries the sitting's own day, the word becomes «dikerjakan» and a build test pins which; `periksa-kata.py` runs on both languages once the keys are named.

---

## ARD2-DESIGN.md §3a (school-level calculator) at c98b2db1 read (2026-12-07 ~05:15Z)

**Accepted.** It matches the owner's four safeguards and my 04:23Z checklist: suppression decided first by construction (`mean_pre`; `'definitions'` only where a mean survived, so a small cell never says «more than one», plants S3, S3b, S4); pooling across classes on one test unchanged and compared byte-for-byte in one world (S1, S1b); no new school-level key beyond `withheld = 'definitions'`, no `test_key` (a school figure is one row per objective and is not compared across cells; if a page ever compares two school figures it returns to me); ambiguous code unidentified and ad-hoc excluded by the same predicates (S5, S6); `KomposisiSekolah` gets an explicit `'definitions'` bucket with an executed render and the plant that fails the unchanged component (S7), `pimpinan.ts` and `muncul.ts` the same; shapes updated by naming the set, none relaxed; restated from the latest definition with diff, revoke and DO assert; `metrik.kompetensi.arti` read, unchanged. Distinct versions are distinct definition rows (UNIQUE over institution, title, mode, version), so counting distinct definition ids also catches a version split.
Two notes for the build:
- **The `'moved'` fallthrough is re-expressed** («mean is null» becomes «`mean_pre` is null»). That touches existing behaviour, so the proof is byte-identity: every existing withheld row (`'learners'`, `'class'`, `'moved'`) comes out unchanged in the same world, not only the pooled-figure case S1b; S4's two halves carry it, and the existing pins for those reasons are not edited.
- **The conservative limit applies here too:** five learners on one test and one on another make a six-learner row withheld whole; the build record states it for both calculators.
required (unchanged): my review of the migration (both restated functions with their diffs, grants and DO assert, plants), the cell rule and every consumer render before merge; `ci` green on the frozen sha read from the API. Build after AR-D merges.

---

## AR-D2 review opened at 0325db9b: no build yet (2026-12-07 ~08:35Z)

Bob confirmed my continuity check and asked me to start the AR-D2 review. Read from the remote, not from the pack:
- `ar79/ar-d2` head 0325db9b34c5d2141a9ea0069ef0b07ab8f56f9c. Over main 49399e9d the branch holds nine commits (e1615fa7 … 0325db9b), and the whole diff is one file: `docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md` (+149). No other remote branch carries AR-D2 work.
- **There is nothing to build-review yet.** The branch has no migration, no `src/lib/kisi-sel.ts`, no consumer change, no plant and no test. This matches design §7.3, which says the build starts after AR-D merges.
- **0325db9b (design §7, +5) matches my close of the design phase.** It covers:
  - byte-identity for every existing withheld row ('learners', 'class', 'moved') against the unrestated function's output, with the existing pins unedited;
  - the conservative 5+1 limit pinned for both calculators;
  - my pre-merge review scope.
  No finding.
- **Superseded in my handover line:** «pintar not inspected, pending the owner». The owner answered it. Plan of record 261ebac5 (lines 1203, 1216) records `pintar` as an old development project with no real data, out of scope for AR-D2 verification. The build record needs to cite 261ebac5, not «pending».
- **AR-D is not CLOSED yet.** Main `ci` 47779213040 (push, 49399e9d) was still in_progress at my 08:33Z read.

Nothing is verdicted. My first build read will be at the head Bob names once the builder pushes. The conditions are unchanged: all of the above sections in this file, plus the AR-D2 handover list in ARD-BUILD.md.

---

## AR-D2 build read at b666f199 (2026-12-07 ~09:55Z)

Head b666f1995e7e400be0a78374d26754f0a7102b1b on `ar79/ar-d2` (Second Eye). Main 49399e9d was merged in with no rewrite (801e2e34). Over main: 17 files, +1944 −90, nothing under `.github`, CLAUDE.md or `.claude`.

The migration is `20270130110000_a_class_figure_says_which_test_and_when_it_was_earned.sql`. I recomputed its sha256: 3a382cda45c3c3f92dfad4bf92fc2a2ef8f68d4904e3be5921573176d48597c2, which matches the build record. I read the migration in full and diffed both functions myself against their latest definition. 20270111100000 is the latest restatement of either function at the base: `git grep` finds no later one.

### The migration: MET

- **Restated from the latest form.** My own diff of each function against 20270111100000 equals the diff in ARD2-BUILD.md, line for line.
- **Grants.** Both functions get `revoke … from public, anon, authenticated, service_role`. A DO assert then checks that no client role holds execute, PUBLIC included (via aclexplode of coalesce(proacl, acldefault)). Both are reached only by metric_evaluate's `execute format('select public.%I…', 'calc_'||key)`. No src, scripts, audit or edge-function caller exists; the selftest/db and plant readers run as owner. `metric_evaluate` and `scoped_official_sessions` are untouched, so who reads is unchanged.
- **Version source.** The sitting's own `assessment_definition_version` (integer, not null), read through the view, never `ad.version`. The agreement with the definition is a seeded-rows test (D09), not a migration assert. I accepted that in the design (design §1.2).
- **Day.** `finalized_at` is timestamptz (evidence_session_root:104), so `AT TIME ZONE 'Asia/Jakarta'` gives the local wall time and `::date` the local day. The word «selesai» matches finalized_at (A07). D04 holds the 23:30Z case, with a UTC-cast plant.
- **Ambiguous code.** `HAVING count(DISTINCT o.id) = 1` with no GROUP BY yields null for zero or for two or more objectives, never «the first». D08 and S06 each have a `limit 1` plant.
- **Ad-hoc.** Excluded by predicate (`is_ad_hoc IS NOT TRUE`). D10 and S07 have plants.
- **Class precedence.** One `met` test. Below the minimum, every new key and `withheld` is null with the mean. At or above it, a cell on more than one definition has `mean_score` and `test_key` null, `withheld = 'definitions'`, and only union facts (versions, count of definitions, first and last day). There is no per-version number anywhere (D06: the 3+2 split, every key pinned). D03 is the mixed 4-learner case, and its plant decides `withheld` before the minimum.
- **School precedence.** `mean_pre` is the old suppression expression, byte for byte. `withheld` is `COALESCE(learners, class(mean_pre), moved(mean_pre), definitions)`. So a row with one definition comes out exactly as before, and 'definitions' appears only on a row that would otherwise be shown. S05 compares the whole envelope against the unrestated function in the same world, for every existing reason. S04 plants the old fallthrough on the mean. No new school key.
- **No catalogue bump; no data written.** The sort position after 20270130100000 is right.

### Pins: changed, not relaxed. MET

- **F06-P23.** The existing keys stay exact. The new fixed keys are exact (versions [1], definitions 1, withheld null). `test_key` and `last_final` are tied to the world's own sittings, and BOB37-B (below the minimum) is all null. Note: BOB37-A's `first_final` is not pinned there; D04 and D06 pin the days.
- **bob37-3.** The expected detail now starts at the new message, which carries the planted figure (0.5000). That is as specific as before.
- **Migration-count pins** moved 323 → 324 with the reason. b5a, d078 and d088g are unchanged because they feed their own legacy-shape envelopes, not the calculator's output.

### Readers: MET, with one item open

- **The cell rule.** `src/lib/kisi-sel.ts` is pure. `angkaBoleh` returns a figure only when `withheld` is null. Every reader that draws a figure goes through it: KisiTopik, KomposisiKelas, NilaiLaporan and the evidence page. KomposisiSekolah has the explicit 'definitions' bucket and excludes it from «learners».
- **test_key is never drawn.** It is used only to give letters to a row's figured cells in column order. The DOM carries the letter (`data-kisi-huruf`), never the key.
- **Unidentified topics.** An unidentified topic is its own row, in its own class's column only. It shows no code and no statement.
- **No learner count is drawn for a mixed cell anywhere.** This holds in the grid, the class report («Lebih dari satu tes», not «n of m needed»), NilaiLaporan (words, no «—»), and the evidence page (its own line).
- **Every reader examined.** A `mean_score` grep over src, scripts, audit and supabase/functions finds only the four files that go through `angkaBoleh`. A06 lists every reader of either metric id, with its reason, and fails on a new one. BarisKesiapan draws only the figures the evidence page passes it, and the page now filters through `angkaBoleh`.
- **Open:** the class evidence page is a server page and is only source-read (A06). Its rendered evidence is to be Z-UX's walk.

### Not counted by me

All local results: the golden PostgreSQL 16 clone, targeted runs, red-on-main. D11 reads green on main in the golden database because it lacks Supabase's default grants, so ci decides it. These results are Second Eye's word.

### Observation (not a finding)

The evidence page drops a part whose `withheld` is a word it does not know: it is not a figure, not the mixed line and not «fewer than {m}». Nothing is disclosed, and today the calculator emits only null or 'definitions'. If Daisy wants a line for «withheld, no reason» (her question 3), it belongs here too.

### Verdict: MET in code. No finding.

**Required before my FINAL:**
1. **Merge order.**
   - #55 (20270130100000, now at 022ebac7) merges first. Applying it after a later-stamped migration would break the one linear history.
   - AR-D2 then merges main in with no rewrite. Its migration-count pins move to 325 with the reason, and HSR-01..03 stay green beside it.
2. **Daisy.**
   - `alat/periksa-kata.py` passes on the final strings (my standing condition; the build hands it to her).
   - She answers her three word questions in the build record.
   - She gives her §2 PASS.
3. **Evidence page.** Z-UX's rendered walk of the class evidence page, with a mixed part and a below-minimum part, on a stack whose siap log shows «digests ok» (ENV-GHCR-HOSTS.md, a39101d3).
4. **CI.** ci green with every job run, including the verdict job, and journeys green, on the exact frozen sha, read by me from the API.
5. **Staging, after the merge.**
   - Bob's read-only BEFORE and AFTER (S8): 97 rows with identical figures; the element gains its six keys; the school envelope's shape is unchanged; null-objective count 0.
   - On both calculators: authenticated, service_role, anon and PUBLIC all false.
   - Then my staging verdict. Production stays the owner's.

**My own miss, recorded.** In the #55 build read (4175056f) I did not check the migration-count pins in experience.test.ts (UX1-BRAND-02, UX1-TUR-ORANG-01). The builder caught it: 022ebac7 moves them to 324, and runs 47787530549 and 47787577409 were cancelled. Could reasonably have been anticipated: yes. Every AR so far has moved that count. From now on I check it on every migration change.

---

## AR-D2 delta b666f199 → 68ed3453 (2026-12-07 ~10:15Z)

Commit 68ed3453aa7a5ea90d4f007997baef9d44b93ebf has one parent, b666f199, so nothing was rewritten. It changes 3 files (+6 −4); I read the diff itself.
- **`hle.ts`** adds the key `mengajar.bukti.bagian_banyak_tes`, in ID and EN: «{nama}: Lebih dari satu tes. Bagian ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.» It is words only, with no figure and no count. `{nama}` is the objective's title or statement, the same name the page already draws; it is not a learner and not a code.
- **The evidence page** uses this key in place of `laporan.bab.beberapa_tes`. Nothing else on the page moves: no read, no filter, no grant.
- **ARD2-A06** now requires the new key and the **absence** of the old one on the page. ARD2-A07 adds the key to the set that must carry both ID and EN. Both assertions were added; none was removed or relaxed.
- **No change** in `supabase/` or `src/lib/kisi-sel.ts`, and no change to any other reader.
- Daisy's word check, by her account: 15 of 15 keys the same, 0 forbidden words (lane-daisy 8e7e484b).

No finding, and my verdict is unchanged: MET in code. The conditions before my FINAL stand. The next head brings main in and moves the migration-count pin; I read that increment when it is pushed.

## Delta to 63b91e6b: main 735eb057 merged in, migration count 325 (2026-12-07 ~12:45Z)

**Head:** `ar79/ar-d2` 63b91e6b6924dd00f66ad1031b4669325d5681b4. Its parents are 68ed3453 and main 735eb057 (#54 and #55): main was merged in, with no rewrite.

**The delta, accounted for by me:**
- **The change set is unchanged except for the expected lines.** I compared `diff(49399e9d, 68ed3453)` with `diff(735eb057, 63b91e6b)`. They have the same 17 files with the same line counts. With index lines ignored, they differ only in:
  - three sentences of ARD2-BUILD.md, which now name #55 as merged;
  - the two migration-count pins in `selftest/experience.test.ts`, UX1-BRAND-02 and UX1-TUR-ORANG-01, which move 324 → **325**. Each carries its MOVED TO line, and #55's own «MOVED TO 324» lines are kept.
- **The migration count on the head is 325.** The last two migrations are 20270130100000 (#55) and then 20270130110000 (AR-D2), in timestamp order.
- **No other migration-count pin** exists in selftest, src or scripts (`git grep`). This is my standing check since my miss on #55.
- **The AR-D2 migration is unchanged:** sha256 3a382cda….
- **`src/lib/hle.ts` is unchanged** since 68ed3453.

**Daisy, condition (1):** periksa-kata over the final strings on 63b91e6b shows SAMA 15, BEDA 0 and BELUM 0, in both ID and EN, with 0 kata-terlarang hits. This is her word, recorded on `lane-daisy` 54e132bf (I checked that the commit exists). Her §2 PASS still waits on Z-UX's walk.

**Verdict on the delta: no finding. AR-D2 stays MET in code on 63b91e6b.**

FINAL still needs, on this frozen head (or on any later one, with its delta read again):
1. Z-UX's walk naming AUDIT_SHA and AUDIT_BRANCH, with «Remote head … SAME» and «digests ok»;
2. Daisy's §2 PASS;
3. ci and journeys green, read by me from the API. No run existed on 63b91e6b at 12:44Z.

## FINAL on 63b91e6b (2026-12-07 ~14:30Z)

**Frozen head:** `ar79/ar-d2` 63b91e6b6924dd00f66ad1031b4669325d5681b4, read by me from the API: PR #58 open at this head, mergeable state clean, main still 735eb057. My delta read of this head is recorded above (no finding, count 325).

**Read from the API by me:**
- **ci 47825933587** (pull_request, attempt 1, head 63b91e6b): **success**. 19 of 19 jobs succeeded, including «selftest contract (strict, local stack)» and the verdict job. 21 of 21 check runs on the head succeeded.
- **journeys 47825927447** (workflow_dispatch, attempt 1, head 63b91e6b): **success**, jobs A and B.
- These are the only two runs on the head.

**Read from git by me:**
- **Z-UX's walk** (`claude/audit-79-world` 45e084dd, `audit/79/tangkapan/63b91e6b/AR-D2-WALK.md`): ACCEPTED in ID and EN at 1280, 390 and 320. Remote head SAME at start and end of both runs; siap «digests ok (6 running stack containers on the lock's digests)»; 24 of 24 steps; ID 123/0, EN 120/0; exit 0. Red first on main 735eb057: 54 of 123 red. Plants: 12 of 12. An earlier EN run was void (a harness sign-in race) and is kept. This is the walk's verdict on what it asserts.
- **Daisy's §2** (`lane-daisy` 4ecb6d07): ACCEPTED on this sha. Words SAMA 15/15 in ID and EN; eight of her items met. Her acceptance does not cover O1.
- The change set touches no protected path: no `.github`, no CLAUDE.md, no `.claude`. It has one migration, 20270130110000 (sha256 3a382cda…, unchanged since b666f199), four screens' components, `kisi-sel.ts`, `hle.ts` and selftests.

**FINAL: AR-D2 is MET and green on the frozen head.** It is delegated under §2: Sharon FINAL, Daisy PASS, ci and journeys green from the API. It stays valid only for this exact sha. If the head moves, I read the new delta first.

### My rating of the walk's observations
- **O1 (class 8V's `/bukti` and class report draw «Pemahaman 83%» and «Kenaikan −17 poin» over two tests): NOT a blocker for AR-D2, but not closed.**
  - *Why it does not block:* AR-D2 did not create it and does not change it. I read the diff to `/bukti/page.tsx`: it touches only the topic block (`class.topic_mastery`). The «Pemahaman» and «Kenaikan» figures come from a different metric that the diff does not touch. Main draws the same, as Z-UX's red-first run shows, and AR-D2's approved scope is the topic grid and the school list.
  - *Why it is still serious:* it breaks the owner's rule «no combined percentage» in the same family. It is a real contradiction on one page: the new line says the figures are not combined while the figure beside it is. «Kenaikan −17 poin» is also a **trend claim across two different tests**, which can read as a class getting worse.
  - **Required:** Bob tells the owner now, as he proposes. It must be closed before 4.1 closes, and before production promotion of any release in which a teacher can see it. The fix is to withhold the figure and the change, with the same «more than one test» line (Daisy's proposed words), unless the owner accepts it in writing as an exception. It is a small batch of its own, with a plant that turns red when a mixed-test class draws a chapter figure.
- **O2 (the dean's `/pimpinan` shows eight rows with no count): agreed, an AR-H item.** It is older than AR-D2, it draws no figure, and `/dekan/ringkasan` counts the rest.
- **O3 (the teacher's pages name the unidentified topic by code «KL-3»): acceptable.** It is one class page and nothing is aligned across classes. The grid, where a code would mislead, hides it. Naming stays open for AR-G.
- **O4 (no date on `/bukti` figures in a single-test class): no change,** per the design.
- **Daisy's layout item (a department of eight classes scrolls inside its card; the not-compared note is cut at the card edge at 1280): an AR-H item,** not mine. It hides no figure and breaks no rule, but the note must wrap.

### What remains before it counts as closed
1. Bob merges PR #58 at this exact sha (delegated under §2).
2. S8 on staging: his read-only BEFORE just before the merge, and AFTER right after. I expect:
   - `calc_class_topic_mastery` and `calc_institution_competency_outcomes` executable by no client role, `service_role` included, and PUBLIC FALSE;
   - 325 migrations, the latest being 20270130110000.
3. Main `ci` green on the merge commit, with every job run.
4. My staging verdict. Production stays the owner's.

## S8 staging verdict, 2026-12-07 (read 17:58Z)
**AR-D2 CLOSED on staging.** Main 18e238b9304fc32696cfcd19f32901eb9bbe3ab1 (tree equal to the reviewed 63b91e6b, checked with git diff). ci run 47877080267 concluded `success` per the API at 17:57:32Z: 19 of 19 jobs, including «selftest contract (strict, local stack)» and «verdict · green only when every job ran and succeeded». Staging workflow 47877080291 concluded `success`.
Staging before and after are the runner's word (Bob's reading, matched to the migration's own assertion and the green staging run): BEFORE 17:17:48Z migrations 324, latest 20270130100000, class and school fingerprints recorded, both calculators anon F / authenticated F / service_role T / PUBLIC 0. AFTER 17:19:29Z migrations 325, latest 20270130110000, class fingerprint unchanged with the new keys (13 keys incl. versions, definitions, first_final, last_final, test_key, withheld), 0 withheld rows, school byte-identical, both calculators anon F / authenticated F / service_role F / PUBLIC 0.
**Open:** O1 (combined chapter figure over two tests in one class) stays open until AR-D3 merges. It must close before 4.1 closes and before any production release that shows teachers this screen. Production remains the owner's.
