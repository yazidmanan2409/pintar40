-- AR-D2 · a figure compares only what is comparable (docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md; the owner's Option A and
-- three conditions, 04:00Z; the school rule included, 04:19Z; Sharon's CLASS-GRID-VERSION-RESPONSE.md with her addendum,
-- and her reviews 04:07Z–04:45Z; Daisy's words in ARD2-KATA.md).
--
-- A correction by PREVENTION: the fault is latent and structural, not a wrong figure shown today (staging: 0 rows fed by
-- two or more definitions, 0 unresolved objectives; production holds no results). Two calculators are restated FROM
-- THEIR LATEST DEFINITION (20270111100000, lines 658-713 and 716-800); the diff is in the build record.
--
-- calc_class_topic_mastery (class.topic_mastery):
--   * eff excludes a sitting whose definition is ad-hoc (is_ad_hoc is not true): the one kind whose version row may
--     change is kept out by a predicate, not by the convention that ad-hoc is always QUICK;
--   * eff/cur carry the sitting's OWN recorded version (assessment_definition_version, never ad.version) and finalized_at;
--   * t resolves objective_id only when exactly ONE objective in the definition's scope has the code; two or more give
--     null (unidentified), never «the first» (the owner's condition 3);
--   * each element gains versions, definitions, first_final, last_final (the Asia/Jakarta LOCAL day, never UTC),
--     test_key (the one counted definition's id, an opaque equality key) and withheld (null | 'definitions');
--   * PRECEDENCE: below minimum_sample every new key is null with the mean, whatever stands behind the cell, so a small
--     cell never says «more than one». At or above it, a cell behind which more than one definition stands has
--     mean_score null, test_key null and withheld = 'definitions': a mixed-test cell never shows a combined figure.
--   BEHAVIOUR CHANGE, named: a teacher's class report that would show a combined figure for a cell mixing two
--   definitions shows it withheld. Staging has no such cell; the change is for the first one.
--   Known conservative limit (Sharon accepts it for 4.1): 5 learners on one test plus 1 on another is n 6, withheld
--   whole; a stand-alone figure for the larger part would expose the stray learner.
--
-- calc_institution_competency_outcomes (institution.competency_outcomes):
--   * the same ad-hoc exclusion and the same one-objective rule;
--   * an internal count of definitions per row, NOT output (no new key);
--   * suppression decided FIRST: the existing mean (now mean_pre) is unchanged; only where it is shown does a row on more
--     than one definition become withheld = 'definitions'. Precedence: 'learners', then 'class'/'moved', then
--     'definitions'. The 'moved' fallthrough reads mean_pre, so a row withheld only for a mixed reason is never 'moved'.
--     Pooling ACROSS CLASSES on one test is unchanged (the calculator's purpose).
--
-- CATALOGUE: unchanged (D-060(c)): no metric definition, minimum or catalogue label changes; class.topic_mastery's
-- element gains keys inside `value` (each pinned), institution.competency_outcomes gains none, and no catalogue is bumped
-- (ARD2-DESIGN §3a, Sharon 04:23Z checklist (6)).
--
-- Who reads is unchanged: metric_evaluate, its authorisation and scoped_official_sessions are not touched. Grants: both
-- calculators are reached only through metric_evaluate; execute is revoked from every client role, service_role included
-- (322-G1, 319-S1), and asserted below.

CREATE OR REPLACE FUNCTION public.calc_class_topic_mastery(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.assessment_definition_version, s.finalized_at, s.created_at, r.per_domain
            FROM (scoped_official_results r
              JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_topic_mastery.p_institution) AND (s.class_node_id = calc_class_topic_mastery.p_node) AND (s.mode = 'POST_TEST'::assessment_mode)
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), cur AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.assessment_definition_id, e.assessment_definition_version, e.finalized_at, e.per_domain
            FROM eff e
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), minimum AS (
          SELECT md.minimum_sample AS k
            FROM metric_definitions md
           WHERE ((md.catalogue_version = calc_class_topic_mastery.p_catalogue) AND (md.metric_id = 'class.topic_mastery'::text))
         ), t AS (
          SELECT kv.key AS code,
             kv.value AS recorded,
             c.person_id,
             c.assessment_definition_id AS def,
             c.assessment_definition_version AS ver,
             c.finalized_at AS fin,
             ( SELECT (array_agg(DISTINCT o.id))[1]
                    FROM (((assessment_definitions ad
                      JOIN modules mo ON (((mo.id = ad.module_id) OR ((ad.module_id IS NULL) AND (mo.course_id = ad.course_id)))))
                      JOIN lessons l ON ((l.module_id = mo.id)))
                      JOIN learning_objectives o ON ((o.lesson_id = l.id)))
                   WHERE ((ad.id = c.assessment_definition_id) AND (o.code = kv.key))
                  HAVING (count(DISTINCT o.id) = 1)) AS objective_id
            FROM cur c,
             LATERAL jsonb_each(COALESCE(c.per_domain, '{}'::jsonb)) kv(key, value)
           WHERE ((jsonb_typeof(kv.value) = 'object'::text) AND (jsonb_typeof((kv.value -> 'penguasaan'::text)) = 'number'::text))
         ), d AS (
          SELECT t.objective_id,
             min(t.code) AS code,
             COALESCE(min(lo.statement), min(t.code)) AS statement,
             min(( SELECT lt.title WHERE (( SELECT count(*) AS count FROM learning_objectives o2 WHERE (o2.lesson_id = lo.lesson_id)) = 1))) AS title,
             round(avg(((t.recorded ->> 'penguasaan'::text))::numeric), 4) AS avg_score,
             count(DISTINCT t.person_id) AS n,
             array_agg(DISTINCT t.ver ORDER BY t.ver) FILTER (WHERE (t.ver IS NOT NULL)) AS versions,
             count(DISTINCT t.def) AS definitions,
             min(((t.fin AT TIME ZONE 'Asia/Jakarta'::text))::date) AS first_final,
             max(((t.fin AT TIME ZONE 'Asia/Jakarta'::text))::date) AS last_final,
             (array_agg(DISTINCT t.def))[1] AS one_def
            FROM ((t
              LEFT JOIN learning_objectives lo ON ((lo.id = t.objective_id)))
              LEFT JOIN lessons lt ON ((lt.id = lo.lesson_id)))
           GROUP BY t.objective_id, COALESCE((t.objective_id)::text, t.code)
         ), shown AS (
          SELECT d.objective_id, d.code, d.statement, d.title, d.n,
             -- PRECEDENCE (Sharon 04:11Z): every new key is decided only at or above the minimum, by this one test
             (d.n >= ( SELECT m.k FROM minimum m)) IS TRUE AS met,
             d.avg_score, d.versions, d.definitions, d.first_final, d.last_final, d.one_def
            FROM d
         ), cell AS (
          SELECT x.objective_id, x.code, x.statement, x.title, x.n,
             ( SELECT x.avg_score WHERE (x.met AND (x.definitions = 1))) AS mean_score,
             ( SELECT x.versions WHERE x.met) AS versions,
             ( SELECT x.definitions WHERE x.met) AS definitions,
             ( SELECT x.first_final WHERE x.met) AS first_final,
             ( SELECT x.last_final WHERE x.met) AS last_final,
             ( SELECT x.one_def WHERE (x.met AND (x.definitions = 1))) AS test_key,
             ( SELECT 'definitions'::text WHERE (x.met AND (x.definitions > 1))) AS withheld
            FROM shown x
         )
  SELECT jsonb_build_object('value', COALESCE(( SELECT jsonb_agg(jsonb_build_object('objective_id', x.objective_id, 'code', x.code, 'competency', x.statement, 'title', x.title,
                 'mean_score', x.mean_score, 'needed', ( SELECT m.k FROM minimum m), 'learners', x.n,
                 'versions', to_jsonb(x.versions), 'definitions', x.definitions, 'first_final', x.first_final, 'last_final', x.last_final,
                 'test_key', x.test_key, 'withheld', x.withheld)
                 ORDER BY (x.mean_score IS NULL), x.mean_score, x.statement, x.code) FROM cell x), '[]'::jsonb),
           'sample', COALESCE(( SELECT max(x.n) FROM cell x), (0)::bigint)) AS jsonb_build_object;
END;
revoke all on function public.calc_class_topic_mastery(uuid, uuid, text) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.calc_institution_competency_outcomes(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.class_node_id, s.assessment_definition_id, s.finalized_at, s.created_at, r.per_domain
            FROM (scoped_official_results r
              JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_institution_competency_outcomes.p_institution) AND (s.mode = 'POST_TEST'::assessment_mode)
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), cur AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.class_node_id, e.assessment_definition_id, e.per_domain
            FROM eff e
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), movers AS (
          SELECT l.class_node_id, l.plp_release_id, count(DISTINCT l.person_id) AS n
            FROM (( SELECT DISTINCT e.person_id, e.plp_release_id, e.class_node_id FROM eff e WHERE (e.class_node_id IS NOT NULL)) l
              JOIN cur c ON (((c.person_id = l.person_id) AND (c.plp_release_id = l.plp_release_id))))
           WHERE (c.class_node_id IS DISTINCT FROM l.class_node_id)
           GROUP BY l.class_node_id, l.plp_release_id
         ), minimum AS (
          SELECT md.minimum_sample AS k
            FROM metric_definitions md
           WHERE ((md.catalogue_version = calc_institution_competency_outcomes.p_catalogue) AND (md.metric_id = 'institution.competency_outcomes'::text))
         ), cell_minimum AS (
          SELECT md.minimum_sample AS k
            FROM metric_definitions md
           WHERE ((md.catalogue_version = calc_institution_competency_outcomes.p_catalogue) AND (md.metric_id = 'class.topic_mastery'::text))
         ), t AS (
          SELECT kv.key AS code,
             kv.value AS recorded,
             c.person_id,
             c.class_node_id,
             c.plp_release_id AS rel,
             c.assessment_definition_id AS def,
             ( SELECT (array_agg(DISTINCT o.id))[1]
                    FROM (((assessment_definitions ad
                      JOIN modules mo ON (((mo.id = ad.module_id) OR ((ad.module_id IS NULL) AND (mo.course_id = ad.course_id)))))
                      JOIN lessons l ON ((l.module_id = mo.id)))
                      JOIN learning_objectives o ON ((o.lesson_id = l.id)))
                   WHERE ((ad.id = c.assessment_definition_id) AND (o.code = kv.key))
                  HAVING (count(DISTINCT o.id) = 1)) AS objective_id
            FROM cur c,
             LATERAL jsonb_each(COALESCE(c.per_domain, '{}'::jsonb)) kv(key, value)
           WHERE ((jsonb_typeof(kv.value) = 'object'::text) AND (jsonb_typeof((kv.value -> 'penguasaan'::text)) = 'number'::text))
         ), cells AS (
          SELECT COALESCE((t.objective_id)::text, t.code) AS row_key, t.class_node_id, count(DISTINCT t.person_id) AS n
            FROM t
           GROUP BY COALESCE((t.objective_id)::text, t.code), t.class_node_id
         ), d AS (
          SELECT t.objective_id,
             COALESCE((t.objective_id)::text, t.code) AS row_key,
             min(t.code) AS code,
             COALESCE(min(lo.statement), min(t.code)) AS statement,
             min(( SELECT lt.title WHERE (( SELECT count(*) AS count FROM learning_objectives o2 WHERE (o2.lesson_id = lo.lesson_id)) = 1))) AS title,
             round(avg(((t.recorded ->> 'penguasaan'::text))::numeric), 4) AS avg_score,
             count(DISTINCT t.person_id) AS n,
             array_agg(DISTINCT t.rel) AS rels,
             count(DISTINCT t.def) AS definitions
            FROM ((t
              LEFT JOIN learning_objectives lo ON ((lo.id = t.objective_id)))
              LEFT JOIN lessons lt ON ((lt.id = lo.lesson_id)))
           GROUP BY t.objective_id, COALESCE((t.objective_id)::text, t.code)
         ), shown AS (
          SELECT d.objective_id, d.code, d.statement, d.title, d.n, d.definitions,
             -- Sharon (e8a5efb9): whether a SMALL CELL withholds it, apart from movers ('class' vs 'moved')
             ((( SELECT cm.k FROM cell_minimum cm) IS NULL)
              OR (EXISTS ( SELECT 1 FROM cells c WHERE ((c.row_key = d.row_key) AND (c.n < ( SELECT cm.k FROM cell_minimum cm)))))) AS by_size,
             -- the existing suppression, unchanged (AR-D2: decided FIRST)
             ( SELECT d.avg_score
                 WHERE ((d.n >= ( SELECT m.k FROM minimum m))
                   AND (( SELECT cm.k FROM cell_minimum cm) IS NOT NULL)
                   AND (NOT (EXISTS ( SELECT 1 FROM cells c WHERE ((c.row_key = d.row_key) AND (c.n < ( SELECT cm.k FROM cell_minimum cm))))))
                   AND (NOT (EXISTS ( SELECT 1 FROM movers mv WHERE ((mv.plp_release_id = ANY (d.rels)) AND (mv.n < ( SELECT cm.k FROM cell_minimum cm)))))))) AS mean_pre
            FROM d
         ), outcome AS (
          SELECT s.objective_id, s.code, s.statement, s.title, s.n, s.by_size, s.mean_pre, s.definitions,
             -- AR-D2: only a row that would be shown can be withheld for more than one test
             ( SELECT s.mean_pre WHERE (s.definitions = 1)) AS mean_score
            FROM shown s
         )
  SELECT jsonb_build_object('value', COALESCE(( SELECT jsonb_agg(jsonb_build_object('objective_id', x.objective_id, 'code', x.code, 'competency', x.statement, 'title', x.title,
                 'mean_score', x.mean_score, 'needed', ( SELECT m.k FROM minimum m), 'learners', x.n,
                 -- Sharon (20302e39): a missing minimum is not met («learners»), never read as a mover
                 'withheld', COALESCE(( SELECT 'learners'::text WHERE ((x.n >= ( SELECT m.k FROM minimum m)) IS NOT TRUE)),
                                      ( SELECT 'class'::text WHERE ((x.mean_pre IS NULL) AND x.by_size)),
                                      ( SELECT 'moved'::text WHERE (x.mean_pre IS NULL)),
                                      ( SELECT 'definitions'::text WHERE (x.mean_score IS NULL))))
                 ORDER BY (x.mean_score IS NULL), x.mean_score DESC, x.statement, x.code) FROM outcome x), '[]'::jsonb),
           'sample', COALESCE(( SELECT max(x.n) FROM outcome x), (0)::bigint)) AS jsonb_build_object;
END;
revoke all on function public.calc_institution_competency_outcomes(uuid, uuid, text) from public, anon, authenticated, service_role;

do $$
declare
  f text;
begin
  foreach f in array array['public.calc_class_topic_mastery(uuid, uuid, text)', 'public.calc_institution_competency_outcomes(uuid, uuid, text)'] loop
    if has_function_privilege('authenticated', f, 'execute') or has_function_privilege('service_role', f, 'execute')
       or has_function_privilege('anon', f, 'execute') then
      raise exception 'AR-D2: % is executable by a client role (it is reached only through metric_evaluate)', f;
    end if;
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE') then
      raise exception 'AR-D2: PUBLIC can execute %', f;
    end if;
  end loop;
end $$;
