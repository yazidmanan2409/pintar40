# AR-D2 · build record (Second Eye)

Status: BUILT, NOT SETTLED. Branch `ar79/ar-d2`; main merged in with no rewrite: 49399e9d (801e2e34), then 735eb057 (#54, #55). Design: ARD2-DESIGN.md (this folder). Words: Daisy's ARD2-KATA.md v2 (lane-daisy). No PR until Bob's «settled».

## Evidence: what it is, and what it is not

- **Local db evidence is golden-DB and TARGETED.** This container cannot start a Supabase stack: the agent proxy refuses the registry for kong:2.8.1. So the db tests ran on the repo's golden-DB route (`scripts/dev/golden-db.sh`) on this container's PostgreSQL 16, with pg_cron, on port 54322, as targeted runs. The golden database lacks Supabase's default privileges, so a grant check that reads false there may read otherwise on a real stack.
- **ci is the authoritative db evidence**, on the frozen sha, read from the API.
- **The app tests are executed renders** (react-dom/server in a child process), not greps. The one exception is the class evidence page (`mengajar/[kelas]/bukti/page.tsx`), a server page that fetches its own data, so it is read from source in ARD2-A06. Z-UX's walk is its rendered evidence.

## The migration: 20270130110000_a_class_figure_says_which_test_and_when_it_was_earned.sql

sha256 `3a382cda45c3c3f92dfad4bf92fc2a2ef8f68d4904e3be5921573176d48597c2`. It restates both calculators from their latest definition (20270111100000, lines 658–713 and 716–800). Both are executable by no client role, service_role included: `revoke` plus a DO assert. It writes no data. `metric_evaluate` and `scoped_official_sessions` are not touched. It sorts after the service-account correction (20270130100000, merged as #55, main 735eb057); the two touch different functions, and this migration re-grants nothing.

### Diff: calc_class_topic_mastery (for Sharon)

```diff
--- 20270111100000 calc_class_topic_mastery
+++ 20270130110000 calc_class_topic_mastery
@@ -5,13 +5,14 @@
  SET search_path TO 'public', 'pg_temp'
 BEGIN ATOMIC
  WITH eff AS (
-          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.finalized_at, s.created_at, r.per_domain
+          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.assessment_definition_version, s.finalized_at, s.created_at, r.per_domain
             FROM (scoped_official_results r
               JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
-           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_topic_mastery.p_institution) AND (s.class_node_id = calc_class_topic_mastery.p_node) AND (s.mode = 'POST_TEST'::assessment_mode))
+           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_topic_mastery.p_institution) AND (s.class_node_id = calc_class_topic_mastery.p_node) AND (s.mode = 'POST_TEST'::assessment_mode)
+             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
            ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
          ), cur AS (
-          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.assessment_definition_id, e.per_domain
+          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.assessment_definition_id, e.assessment_definition_version, e.finalized_at, e.per_domain
             FROM eff e
            ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
          ), minimum AS (
@@ -22,14 +23,16 @@
           SELECT kv.key AS code,
              kv.value AS recorded,
              c.person_id,
-             ( SELECT o.id
+             c.assessment_definition_id AS def,
+             c.assessment_definition_version AS ver,
+             c.finalized_at AS fin,
+             ( SELECT (array_agg(DISTINCT o.id))[1]
                     FROM (((assessment_definitions ad
                       JOIN modules mo ON (((mo.id = ad.module_id) OR ((ad.module_id IS NULL) AND (mo.course_id = ad.course_id)))))
                       JOIN lessons l ON ((l.module_id = mo.id)))
                       JOIN learning_objectives o ON ((o.lesson_id = l.id)))
                    WHERE ((ad.id = c.assessment_definition_id) AND (o.code = kv.key))
-                   ORDER BY mo.ordinal, l.ordinal, o.id
-                  LIMIT 1) AS objective_id
+                  HAVING (count(DISTINCT o.id) = 1)) AS objective_id
             FROM cur c,
              LATERAL jsonb_each(COALESCE(c.per_domain, '{}'::jsonb)) kv(key, value)
            WHERE ((jsonb_typeof(kv.value) = 'object'::text) AND (jsonb_typeof((kv.value -> 'penguasaan'::text)) = 'number'::text))
@@ -39,19 +42,38 @@
              COALESCE(min(lo.statement), min(t.code)) AS statement,
              min(( SELECT lt.title WHERE (( SELECT count(*) AS count FROM learning_objectives o2 WHERE (o2.lesson_id = lo.lesson_id)) = 1))) AS title,
              round(avg(((t.recorded ->> 'penguasaan'::text))::numeric), 4) AS avg_score,
-             count(DISTINCT t.person_id) AS n
+             count(DISTINCT t.person_id) AS n,
+             array_agg(DISTINCT t.ver ORDER BY t.ver) FILTER (WHERE (t.ver IS NOT NULL)) AS versions,
+             count(DISTINCT t.def) AS definitions,
+             min(((t.fin AT TIME ZONE 'Asia/Jakarta'::text))::date) AS first_final,
+             max(((t.fin AT TIME ZONE 'Asia/Jakarta'::text))::date) AS last_final,
+             (array_agg(DISTINCT t.def))[1] AS one_def
             FROM ((t
               LEFT JOIN learning_objectives lo ON ((lo.id = t.objective_id)))
               LEFT JOIN lessons lt ON ((lt.id = lo.lesson_id)))
            GROUP BY t.objective_id, COALESCE((t.objective_id)::text, t.code)
          ), shown AS (
           SELECT d.objective_id, d.code, d.statement, d.title, d.n,
-             ( SELECT d.avg_score WHERE (d.n >= ( SELECT m.k FROM minimum m))) AS mean_score
+             -- PRECEDENCE (Sharon 04:11Z): every new key is decided only at or above the minimum, by this one test
+             (d.n >= ( SELECT m.k FROM minimum m)) IS TRUE AS met,
+             d.avg_score, d.versions, d.definitions, d.first_final, d.last_final, d.one_def
             FROM d
+         ), cell AS (
+          SELECT x.objective_id, x.code, x.statement, x.title, x.n,
+             ( SELECT x.avg_score WHERE (x.met AND (x.definitions = 1))) AS mean_score,
+             ( SELECT x.versions WHERE x.met) AS versions,
+             ( SELECT x.definitions WHERE x.met) AS definitions,
+             ( SELECT x.first_final WHERE x.met) AS first_final,
+             ( SELECT x.last_final WHERE x.met) AS last_final,
+             ( SELECT x.one_def WHERE (x.met AND (x.definitions = 1))) AS test_key,
+             ( SELECT 'definitions'::text WHERE (x.met AND (x.definitions > 1))) AS withheld
+            FROM shown x
          )
   SELECT jsonb_build_object('value', COALESCE(( SELECT jsonb_agg(jsonb_build_object('objective_id', x.objective_id, 'code', x.code, 'competency', x.statement, 'title', x.title,
-                 'mean_score', x.mean_score, 'needed', ( SELECT m.k FROM minimum m), 'learners', x.n)
-                 ORDER BY (x.mean_score IS NULL), x.mean_score, x.statement, x.code) FROM shown x), '[]'::jsonb),
-           'sample', COALESCE(( SELECT max(x.n) FROM shown x), (0)::bigint)) AS jsonb_build_object;
+                 'mean_score', x.mean_score, 'needed', ( SELECT m.k FROM minimum m), 'learners', x.n,
+                 'versions', to_jsonb(x.versions), 'definitions', x.definitions, 'first_final', x.first_final, 'last_final', x.last_final,
+                 'test_key', x.test_key, 'withheld', x.withheld)
+                 ORDER BY (x.mean_score IS NULL), x.mean_score, x.statement, x.code) FROM cell x), '[]'::jsonb),
+           'sample', COALESCE(( SELECT max(x.n) FROM cell x), (0)::bigint)) AS jsonb_build_object;
 END;
-revoke all on function public.calc_class_topic_mastery(uuid, uuid, text) from public, anon, authenticated;
+revoke all on function public.calc_class_topic_mastery(uuid, uuid, text) from public, anon, authenticated, service_role;
```

### Diff: calc_institution_competency_outcomes (for Sharon)

```diff
--- 20270111100000 calc_institution_competency_outcomes
+++ 20270130110000 calc_institution_competency_outcomes
@@ -8,7 +8,8 @@
           SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.class_node_id, s.assessment_definition_id, s.finalized_at, s.created_at, r.per_domain
             FROM (scoped_official_results r
               JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
-           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_institution_competency_outcomes.p_institution) AND (s.mode = 'POST_TEST'::assessment_mode))
+           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_institution_competency_outcomes.p_institution) AND (s.mode = 'POST_TEST'::assessment_mode)
+             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
            ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
          ), cur AS (
           SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.class_node_id, e.assessment_definition_id, e.per_domain
@@ -34,14 +35,14 @@
              c.person_id,
              c.class_node_id,
              c.plp_release_id AS rel,
-             ( SELECT o.id
+             c.assessment_definition_id AS def,
+             ( SELECT (array_agg(DISTINCT o.id))[1]
                     FROM (((assessment_definitions ad
                       JOIN modules mo ON (((mo.id = ad.module_id) OR ((ad.module_id IS NULL) AND (mo.course_id = ad.course_id)))))
                       JOIN lessons l ON ((l.module_id = mo.id)))
                       JOIN learning_objectives o ON ((o.lesson_id = l.id)))
                    WHERE ((ad.id = c.assessment_definition_id) AND (o.code = kv.key))
-                   ORDER BY mo.ordinal, l.ordinal, o.id
-                  LIMIT 1) AS objective_id
+                  HAVING (count(DISTINCT o.id) = 1)) AS objective_id
             FROM cur c,
              LATERAL jsonb_each(COALESCE(c.per_domain, '{}'::jsonb)) kv(key, value)
            WHERE ((jsonb_typeof(kv.value) = 'object'::text) AND (jsonb_typeof((kv.value -> 'penguasaan'::text)) = 'number'::text))
@@ -57,30 +58,38 @@
              min(( SELECT lt.title WHERE (( SELECT count(*) AS count FROM learning_objectives o2 WHERE (o2.lesson_id = lo.lesson_id)) = 1))) AS title,
              round(avg(((t.recorded ->> 'penguasaan'::text))::numeric), 4) AS avg_score,
              count(DISTINCT t.person_id) AS n,
-             array_agg(DISTINCT t.rel) AS rels
+             array_agg(DISTINCT t.rel) AS rels,
+             count(DISTINCT t.def) AS definitions
             FROM ((t
               LEFT JOIN learning_objectives lo ON ((lo.id = t.objective_id)))
               LEFT JOIN lessons lt ON ((lt.id = lo.lesson_id)))
            GROUP BY t.objective_id, COALESCE((t.objective_id)::text, t.code)
          ), shown AS (
-          SELECT d.objective_id, d.code, d.statement, d.title, d.n,
+          SELECT d.objective_id, d.code, d.statement, d.title, d.n, d.definitions,
              -- Sharon (e8a5efb9): whether a SMALL CELL withholds it, apart from movers ('class' vs 'moved')
              ((( SELECT cm.k FROM cell_minimum cm) IS NULL)
               OR (EXISTS ( SELECT 1 FROM cells c WHERE ((c.row_key = d.row_key) AND (c.n < ( SELECT cm.k FROM cell_minimum cm)))))) AS by_size,
+             -- the existing suppression, unchanged (AR-D2: decided FIRST)
              ( SELECT d.avg_score
                  WHERE ((d.n >= ( SELECT m.k FROM minimum m))
                    AND (( SELECT cm.k FROM cell_minimum cm) IS NOT NULL)
                    AND (NOT (EXISTS ( SELECT 1 FROM cells c WHERE ((c.row_key = d.row_key) AND (c.n < ( SELECT cm.k FROM cell_minimum cm))))))
-                   AND (NOT (EXISTS ( SELECT 1 FROM movers mv WHERE ((mv.plp_release_id = ANY (d.rels)) AND (mv.n < ( SELECT cm.k FROM cell_minimum cm)))))))) AS mean_score
+                   AND (NOT (EXISTS ( SELECT 1 FROM movers mv WHERE ((mv.plp_release_id = ANY (d.rels)) AND (mv.n < ( SELECT cm.k FROM cell_minimum cm)))))))) AS mean_pre
             FROM d
+         ), outcome AS (
+          SELECT s.objective_id, s.code, s.statement, s.title, s.n, s.by_size, s.mean_pre, s.definitions,
+             -- AR-D2: only a row that would be shown can be withheld for more than one test
+             ( SELECT s.mean_pre WHERE (s.definitions = 1)) AS mean_score
+            FROM shown s
          )
   SELECT jsonb_build_object('value', COALESCE(( SELECT jsonb_agg(jsonb_build_object('objective_id', x.objective_id, 'code', x.code, 'competency', x.statement, 'title', x.title,
                  'mean_score', x.mean_score, 'needed', ( SELECT m.k FROM minimum m), 'learners', x.n,
                  -- Sharon (20302e39): a missing minimum is not met («learners»), never read as a mover
                  'withheld', COALESCE(( SELECT 'learners'::text WHERE ((x.n >= ( SELECT m.k FROM minimum m)) IS NOT TRUE)),
-                                      ( SELECT 'class'::text WHERE ((x.mean_score IS NULL) AND x.by_size)),
-                                      ( SELECT 'moved'::text WHERE (x.mean_score IS NULL))))
-                 ORDER BY (x.mean_score IS NULL), x.mean_score DESC, x.statement, x.code) FROM shown x), '[]'::jsonb),
-           'sample', COALESCE(( SELECT max(x.n) FROM shown x), (0)::bigint)) AS jsonb_build_object;
+                                      ( SELECT 'class'::text WHERE ((x.mean_pre IS NULL) AND x.by_size)),
+                                      ( SELECT 'moved'::text WHERE (x.mean_pre IS NULL)),
+                                      ( SELECT 'definitions'::text WHERE (x.mean_score IS NULL))))
+                 ORDER BY (x.mean_score IS NULL), x.mean_score DESC, x.statement, x.code) FROM outcome x), '[]'::jsonb),
+           'sample', COALESCE(( SELECT max(x.n) FROM outcome x), (0)::bigint)) AS jsonb_build_object;
 END;
-revoke all on function public.calc_institution_competency_outcomes(uuid, uuid, text) from public, anon, authenticated;
+revoke all on function public.calc_institution_competency_outcomes(uuid, uuid, text) from public, anon, authenticated, service_role;
```

## Tests: red first, each rule with a plant

| Id | What | Red on main | Plant caught |
|---|---|---|---|
| ARD2-D01 | mixed cell at the minimum: union facts, no figure, `withheld='definitions'` | FAIL | averages anyway |
| ARD2-D02 | one test: below the minimum no new key; at it, set, `test_key` = the definition | FAIL | n/a |
| ARD2-D03 | PRECEDENCE: 4 learners on two tests say nothing new | FAIL | withheld decided before the minimum |
| ARD2-D04 | local day: 23:30Z is the next Jakarta day | FAIL | UTC cast |
| ARD2-D05 | conservative limit, both calculators: 5+1 and 10+1 withheld whole | FAIL | n/a (pinned with its reason) |
| ARD2-D06 | 3+2 split: every key and value pinned, no per-version number | FAIL | n/a |
| ARD2-D07 | one test: existing keys, order and sample byte-identical to the unrestated function | FAIL (no new keys) | n/a |
| ARD2-D08 | ambiguous code unidentified | FAIL | limit 1 |
| ARD2-D09 | shape: 13 keys; `test_key` equal on one test, different on two «version 1» tests; null with the mean; `withheld` ∈ {null,'definitions'}; seeded version = definition's | FAIL | n/a |
| ARD2-D10 | forged ad-hoc POST_TEST reaches no cell | FAIL | predicate removed |
| ARD2-D11 | grants: no client role, PUBLIC included | PASS in golden (no Supabase defaults); ci decides | n/a |
| ARD2-S01 | S1/S1b: three classes on one test pool, byte-identical to the unrestated function | FAIL (plant missing on main) | withholding by class count |
| ARD2-S02 | S2/S1b: two and three classes on two tests withheld | FAIL | averages anyway |
| ARD2-S03 | S3/S3b: small mixed row says only 'learners', no new key | FAIL | 'definitions' first |
| ARD2-S04 | S4: 'class', 'moved'; a pure mixed row never 'moved' | FAIL | the old fallthrough on the mean |
| ARD2-S05 | §7.1: every existing withheld reason and a shown row byte-identical, whole envelope | PASS (a guard: the same on both) | n/a |
| ARD2-S06 | S5: ambiguous code at school level | FAIL | limit 1 |
| ARD2-S07 | S6: ad-hoc at school level | FAIL | predicate removed |
| ARD2-A01 | the cell rule (`src/lib/kisi-sel.ts`) | new file (its red is its plants) | 7 plants |
| ARD2-A02 | KisiTopik rendered, ID and EN | FAIL | via A01 |
| ARD2-A03 | KomposisiKelas: Daisy's sentence for a mixed topic, the tail true | FAIL | the unchanged row («6 murid; perlu 5») |
| ARD2-A04 | NilaiLaporan, both envelopes | FAIL | n/a |
| ARD2-A05 | S7: KomposisiSekolah's explicit bucket | FAIL | the unchanged count |
| ARD2-A06 | every reader of either envelope examined | FAIL | a new reader fails |
| ARD2-A07 | word and source agree («selesai» ↔ finalized_at); every key ID + EN | FAIL | n/a |

Pins restated, none relaxed: `selftest/db/fable06.sql` F06-P23 (the new keys pinned exactly; `test_key` and the day are tied to the world's own sittings). `selftest/experience.test.ts`: the two migration counts move to 325 (324 is #55's), each with its MOVED TO line. `selftest/plants/plants.json` bob37-3: its detail now reads «shows BOB37-A at 0.5000», because jsonb's key order moved the mean past the truncation. The bob37 gate proves 3 of 3. b5a, d078 and d088g needed no change: they pass, since no school key was added and the class envelopes they feed are the legacy shape, which the rule tolerates.

## Readers (design §2)

KisiTopik, KomposisiKelas, KomposisiSekolah and NilaiLaporan are rendered. The class evidence page is read from source. BarisKesiapan, pimpinan.ts, pengajar.ts, nilai-metrik.ts and muncul.ts draw no element figure of their own; the reasons are in ARD2-A06.

## For Daisy (words)

1. Keys as you proposed. One addition, `kisi.tes.banyak_sr`, is your «reads aloud» line («Lebih dari satu tes. Tidak ada angka.»).
2. The class evidence page draws a mixed part as «{nama}: Lebih dari satu tes. Topik ini diuji …», the class report's sentence after the part's name. Please confirm or reword.
3. An unknown `withheld` word (outside null | 'definitions') draws a plain «—» in the grid and the class report, never a figure. There is no word for «withheld, no reason»; please say whether one is wanted.
4. `ard2-harapan.json` and `periksa-kata.py` are yours, now that the keys exist in `hle.ts`.

## Staging (S8), for Bob's read: counts only, BEFORE and AFTER

The 97 rows and their figures should be identical, since none is mixed today. The element gains the six keys; the school envelope's shape is unchanged; the null-objective count stays 0.

## Known limits (recorded, accepted by Sharon for 4.1)

- 5 learners on one test plus 1 on another is withheld whole, in both calculators (ARD2-D05).
- The cell is each learner's latest sitting (`cur`), so earlier evidence on a topic can be left out; the dates say what was counted. This is the 4.5 map's concern.
- Asia/Jakarta is the repo's zone, so a school in WITA or WIT may see a near-midnight result on the neighbouring day.
