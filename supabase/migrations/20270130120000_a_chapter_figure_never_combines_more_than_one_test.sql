-- AR-D3 · a chapter figure never combines the results of more than one test (Sharon O1, CLASS-GRID-VERSION-RESPONSE.md; the
-- owner's bounds of 17:40Z). The same rule as AR-D2 (20270130110000), at the chapter: count the distinct definitions behind a
-- cell (a CHAPTER is its lineage, courses.supersedes_course_id walked inline, so the definitions are counted across every release of it: a
-- key correction builds a new release of the same chapter, tegaskan_koreksi_kunci); the below-minimum suppression is decided first and is unchanged; a cell that clears the minimum and stands on more
-- than one definition is WITHHELD, never averaged; sittings of an ad-hoc definition (is_ad_hoc) reach no cell.
--   * calc_class_chapter_mastery: a chapter row at or above the minimum with more than one definition has mean_mastery null and
--     withheld 'definitions'. A row on one definition has no new key: byte-identical to before.
--   * calc_class_comprehension (Pemahaman): pools every chapter, so it is withheld whole when any chapter cell stands on more
--     than one definition: withheld {reason 'definitions', chapters: how many}. «subgroup» is still decided first.
--   * calc_institution_net_gain (the school's Kenaikan): the same pairs and the same helper, per chapter across the school's classes.
--   * calc_class_net_gain (Kenaikan): a pair is a pre and a post result, always two definitions; the rule is one pre
--     definition and one post definition in a chapter cell. Withheld whole, as Pemahaman, with the same reason.
-- The sample is unchanged (people who sat). metric_evaluate passes any withheld object through (laporan.metrik.dilindungi),
-- so it is not restated. Each function is restated FROM the latest definition (20270111100000); only the lines above differ.
-- Grants: revoked from public, anon, authenticated and service_role (ADR-0021: a calculator is executable by no client role),
-- asserted below with PUBLIC read through aclexplode.
-- CATALOGUE: unchanged (D-060(c)): no metric definition, minimum or label changes; a mixed cell was never disclosed by design.

CREATE OR REPLACE FUNCTION public.calc_class_chapter_mastery(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.finalized_at, s.created_at, r.mastery
            FROM (scoped_official_results r
              JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_chapter_mastery.p_institution) AND (s.class_node_id = calc_class_chapter_mastery.p_node) AND (s.mode = 'POST_TEST'::assessment_mode)
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), cur AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), minimum AS (
          SELECT d.minimum_sample
            FROM metric_definitions d
           WHERE ((d.catalogue_version = calc_class_chapter_mastery.p_catalogue) AND (d.metric_id = 'class.chapter_mastery'::text))
         ), rows AS (
          SELECT l.plp_release_id,
             count(DISTINCT l.person_id) AS learners,
             count(DISTINCT l.def) AS definitions,
             round(avg(l.mastery), 4) AS mean_mastery
            FROM cur l
           GROUP BY l.plp_release_id
         )
  SELECT jsonb_build_object('value', COALESCE(( SELECT jsonb_agg(jsonb_build_object('plp_release_id', x.plp_release_id, 'chapter', c.title, 'learners', x.learners,
                 'needed', ( SELECT m.minimum_sample FROM minimum m), 'mean_mastery',
                 ( SELECT x.mean_mastery WHERE ((x.learners >= ( SELECT m.minimum_sample FROM minimum m)) AND (x.definitions = 1))))
                 || COALESCE(( SELECT jsonb_build_object('withheld', 'definitions') WHERE ((x.learners >= ( SELECT m.minimum_sample FROM minimum m)) AND (x.definitions > 1))), '{}'::jsonb)
                 ORDER BY c.title, x.plp_release_id) AS jsonb_agg
            FROM ((rows x
              JOIN plp_releases pr ON ((pr.id = x.plp_release_id)))
              JOIN courses c ON ((c.id = pr.course_id)))), '[]'::jsonb), 'sample', ( SELECT count(DISTINCT l.person_id) AS count
            FROM cur l)) AS jsonb_build_object;
END;;

CREATE OR REPLACE FUNCTION public.calc_class_comprehension(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH RECURSIVE eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.finalized_at, s.created_at, r.mastery
            FROM (scoped_official_results r
              JOIN scoped_official_sessions s ON ((s.id = r.session_id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_comprehension.p_institution) AND (s.class_node_id = calc_class_comprehension.p_node) AND (s.mode = 'POST_TEST'::assessment_mode)
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), cur AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), cell_minimum AS (
          SELECT d.minimum_sample AS k
            FROM metric_definitions d
           WHERE ((d.catalogue_version = calc_class_comprehension.p_catalogue) AND (d.metric_id = 'class.chapter_mastery'::text))
         ), cells AS (
          SELECT c.plp_release_id, count(DISTINCT c.person_id) AS n
            FROM cur c
           GROUP BY c.plp_release_id
         ), disclosable AS (
          SELECT 1 AS y
            FROM cell_minimum m
           WHERE ((m.k IS NOT NULL) AND (NOT (EXISTS ( SELECT 1 FROM cells x WHERE (x.n < m.k)))))
         ), lineage_up AS (
          -- a CHAPTER is its lineage (courses.supersedes_course_id): a key correction builds a new release of the same chapter, so the
          -- distinct definitions are counted across every release of it. Written inline: a calculator may call no helper function
          -- (assert_metric_closure), and the walk is bounded so a cyclic chain ends
          SELECT pr.course_id AS start_id, pr.course_id AS course_id, cc.supersedes_course_id AS parent_id, 0 AS depth
            FROM plp_releases pr JOIN courses cc ON (cc.id = pr.course_id)
           WHERE (pr.id IN ( SELECT cur.plp_release_id FROM cur))
          UNION ALL
          SELECT u.start_id, c2.id, c2.supersedes_course_id, (u.depth + 1)
            FROM courses c2 JOIN lineage_up u ON (c2.id = u.parent_id)
           WHERE (u.depth < 64)
         ), lineage AS (
          SELECT DISTINCT ON (u.start_id) u.start_id, u.course_id AS root_id FROM lineage_up u WHERE (u.parent_id IS NULL) ORDER BY u.start_id, u.depth DESC
         ), chapter_cells AS (
          SELECT l.root_id AS chapter, count(DISTINCT c.def) AS definitions
            FROM cur c JOIN plp_releases pr ON (pr.id = c.plp_release_id) LEFT JOIN lineage l ON (l.start_id = pr.course_id) GROUP BY 1
         ), mixed AS (
          SELECT count(*) AS chapters FROM chapter_cells x WHERE (x.definitions > 1)
         )
  SELECT (jsonb_build_object(
           'value', ( SELECT round(avg(c.mastery), 4) FROM cur c WHERE (EXISTS ( SELECT 1 FROM disclosable) AND (( SELECT chapters FROM mixed) = 0))),
           'sample', ( SELECT count(DISTINCT c.person_id) FROM cur c))
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'subgroup', 'needed', ( SELECT m.k FROM cell_minimum m), 'chapters', ( SELECT count(*) FROM cells)))
                          WHERE ((NOT (EXISTS ( SELECT 1 FROM disclosable))) AND (EXISTS ( SELECT 1 FROM cur)))), '{}'::jsonb)
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'definitions', 'chapters', ( SELECT chapters FROM mixed)))
                          WHERE ((EXISTS ( SELECT 1 FROM disclosable)) AND (( SELECT chapters FROM mixed) > 0))), '{}'::jsonb)) AS jsonb_build_object;
END;

CREATE OR REPLACE FUNCTION public.calc_class_net_gain(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH RECURSIVE eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.assessment_definition_id, s.mode, s.finalized_at, s.created_at, r.mastery
            FROM (scoped_official_sessions s
              JOIN scoped_official_results r ON ((r.session_id = s.id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_class_net_gain.p_institution) AND (s.class_node_id = calc_class_net_gain.p_node) AND (s.mode = ANY (ARRAY['PRE_TEST'::assessment_mode, 'POST_TEST'::assessment_mode]))
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), pre AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           WHERE (e.mode = 'PRE_TEST'::assessment_mode)
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at NULLS LAST, e.created_at, e.session_id
         ), post AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           WHERE (e.mode = 'POST_TEST'::assessment_mode)
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), pairs AS (
          SELECT a.person_id, a.plp_release_id, (b.mastery - a.mastery) AS gain, a.def AS pre_def, b.def AS post_def
            FROM (pre a
              JOIN post b ON (((b.person_id = a.person_id) AND (b.plp_release_id = a.plp_release_id))))
           WHERE ((a.mastery IS NOT NULL) AND (b.mastery IS NOT NULL))
         ), cell_minimum AS (
          SELECT d.minimum_sample AS k
            FROM metric_definitions d
           WHERE ((d.catalogue_version = calc_class_net_gain.p_catalogue) AND (d.metric_id = 'class.chapter_mastery'::text))
         ), cells AS (
          SELECT p.plp_release_id, count(DISTINCT p.person_id) AS n FROM pairs p GROUP BY p.plp_release_id
         ), disclosable AS (
          SELECT 1 AS y FROM cell_minimum m WHERE ((m.k IS NOT NULL) AND (NOT (EXISTS ( SELECT 1 FROM cells c WHERE (c.n < m.k)))))
         ), lineage_up AS (
          -- a CHAPTER is its lineage (courses.supersedes_course_id): a key correction builds a new release of the same chapter, so the
          -- distinct definitions are counted across every release of it. Written inline: a calculator may call no helper function
          -- (assert_metric_closure), and the walk is bounded so a cyclic chain ends
          SELECT pr.course_id AS start_id, pr.course_id AS course_id, cc.supersedes_course_id AS parent_id, 0 AS depth
            FROM plp_releases pr JOIN courses cc ON (cc.id = pr.course_id)
           WHERE (pr.id IN ( SELECT pairs.plp_release_id FROM pairs))
          UNION ALL
          SELECT u.start_id, c2.id, c2.supersedes_course_id, (u.depth + 1)
            FROM courses c2 JOIN lineage_up u ON (c2.id = u.parent_id)
           WHERE (u.depth < 64)
         ), lineage AS (
          SELECT DISTINCT ON (u.start_id) u.start_id, u.course_id AS root_id FROM lineage_up u WHERE (u.parent_id IS NULL) ORDER BY u.start_id, u.depth DESC
         ), chapter_cells AS (
          SELECT l.root_id AS chapter, count(DISTINCT p.pre_def) AS pre_definitions, count(DISTINCT p.post_def) AS post_definitions
            FROM pairs p JOIN plp_releases pr ON (pr.id = p.plp_release_id) LEFT JOIN lineage l ON (l.start_id = pr.course_id) GROUP BY 1
         ), mixed AS (
          SELECT count(*) AS chapters FROM chapter_cells c WHERE ((c.pre_definitions > 1) OR (c.post_definitions > 1))
         )
  SELECT (jsonb_build_object(
           'value', ( SELECT round(avg(p.gain), 4) FROM pairs p WHERE (EXISTS ( SELECT 1 FROM disclosable) AND (( SELECT chapters FROM mixed) = 0))),
           'sample', ( SELECT count(DISTINCT p.person_id) FROM pairs p), 'pairs', ( SELECT count(*) FROM pairs p))
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'subgroup', 'needed', ( SELECT m.k FROM cell_minimum m)))
                          WHERE ((NOT (EXISTS ( SELECT 1 FROM disclosable))) AND (EXISTS ( SELECT 1 FROM pairs)))), '{}'::jsonb)
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'definitions', 'chapters', ( SELECT chapters FROM mixed)))
                          WHERE ((EXISTS ( SELECT 1 FROM disclosable)) AND (( SELECT chapters FROM mixed) > 0))), '{}'::jsonb)) AS jsonb_build_object;
END;

CREATE OR REPLACE FUNCTION public.calc_institution_net_gain(p_node uuid, p_institution uuid, p_catalogue text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
BEGIN ATOMIC
 WITH RECURSIVE eff AS (
          SELECT DISTINCT ON (r.session_id) r.session_id, s.person_id, s.plp_release_id, s.class_node_id, s.assessment_definition_id, s.mode, s.finalized_at, s.created_at, r.mastery
            FROM (scoped_official_sessions s
              JOIN scoped_official_results r ON ((r.session_id = s.id)))
           WHERE (NOT (EXISTS ( SELECT 1 FROM scoped_official_results q WHERE (q.supersedes_result_id = r.id))) AND (s.institution_id = calc_institution_net_gain.p_institution) AND (s.mode = ANY (ARRAY['PRE_TEST'::assessment_mode, 'POST_TEST'::assessment_mode]))
             AND (( SELECT adx.is_ad_hoc FROM assessment_definitions adx WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))
           ORDER BY r.session_id, r.computed_at DESC, (r.supersedes_result_id IS NOT NULL) DESC
         ), pre AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.class_node_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           WHERE (e.mode = 'PRE_TEST'::assessment_mode)
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at NULLS LAST, e.created_at, e.session_id
         ), post AS (
          SELECT DISTINCT ON (e.person_id, e.plp_release_id) e.person_id, e.plp_release_id, e.class_node_id, e.assessment_definition_id AS def, e.mastery
            FROM eff e
           WHERE (e.mode = 'POST_TEST'::assessment_mode)
           ORDER BY e.person_id, e.plp_release_id, e.finalized_at DESC NULLS LAST, e.created_at DESC, e.session_id DESC
         ), pairs AS (
          SELECT a.person_id, a.plp_release_id, (b.mastery - a.mastery) AS gain, a.def AS pre_def, b.def AS post_def,
             ( SELECT b.class_node_id WHERE (a.class_node_id = b.class_node_id)) AS cell
            FROM (pre a
              JOIN post b ON (((b.person_id = a.person_id) AND (b.plp_release_id = a.plp_release_id))))
           WHERE ((a.mastery IS NOT NULL) AND (b.mastery IS NOT NULL))
         ), cell_minimum AS (
          SELECT d.minimum_sample AS k
            FROM metric_definitions d
           WHERE ((d.catalogue_version = calc_institution_net_gain.p_catalogue) AND (d.metric_id = 'class.net_gain'::text))
         ), cells AS (
          SELECT p.cell, p.plp_release_id, count(DISTINCT p.person_id) AS n
            FROM pairs p
           GROUP BY p.cell, p.plp_release_id
         ), disclosable AS (
          SELECT 1 AS y
            FROM cell_minimum m
           WHERE ((m.k IS NOT NULL) AND (NOT (EXISTS ( SELECT 1 FROM cells c WHERE (c.n < m.k)))))
         ), lineage_up AS (
          -- a CHAPTER is its lineage (courses.supersedes_course_id): a key correction builds a new release of the same chapter, so the
          -- distinct definitions are counted across every release of it. Written inline: a calculator may call no helper function
          -- (assert_metric_closure), and the walk is bounded so a cyclic chain ends
          SELECT pr.course_id AS start_id, pr.course_id AS course_id, cc.supersedes_course_id AS parent_id, 0 AS depth
            FROM plp_releases pr JOIN courses cc ON (cc.id = pr.course_id)
           WHERE (pr.id IN ( SELECT pairs.plp_release_id FROM pairs))
          UNION ALL
          SELECT u.start_id, c2.id, c2.supersedes_course_id, (u.depth + 1)
            FROM courses c2 JOIN lineage_up u ON (c2.id = u.parent_id)
           WHERE (u.depth < 64)
         ), lineage AS (
          SELECT DISTINCT ON (u.start_id) u.start_id, u.course_id AS root_id FROM lineage_up u WHERE (u.parent_id IS NULL) ORDER BY u.start_id, u.depth DESC
         ), chapters AS (
          SELECT l.root_id AS chapter, count(DISTINCT p.pre_def) AS pre_definitions, count(DISTINCT p.post_def) AS post_definitions
            FROM pairs p JOIN plp_releases pr ON (pr.id = p.plp_release_id) LEFT JOIN lineage l ON (l.start_id = pr.course_id) GROUP BY 1
         ), mixed AS (
          SELECT count(*) AS chapters FROM chapters x WHERE ((x.pre_definitions > 1) OR (x.post_definitions > 1))
         )
  SELECT (jsonb_build_object(
           'value', ( SELECT round(avg(p.gain), 4) FROM pairs p WHERE (EXISTS ( SELECT 1 FROM disclosable) AND (( SELECT chapters FROM mixed) = 0))),
           'sample', ( SELECT count(DISTINCT p.person_id) FROM pairs p), 'pairs', ( SELECT count(*) FROM pairs p))
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'subgroup', 'needed', ( SELECT m.k FROM cell_minimum m)))
                          WHERE ((NOT (EXISTS ( SELECT 1 FROM disclosable))) AND (EXISTS ( SELECT 1 FROM pairs)))), '{}'::jsonb)
         || COALESCE(( SELECT jsonb_build_object('withheld', jsonb_build_object('reason', 'definitions', 'chapters', ( SELECT chapters FROM mixed)))
                          WHERE ((EXISTS ( SELECT 1 FROM disclosable)) AND (( SELECT chapters FROM mixed) > 0))), '{}'::jsonb)) AS jsonb_build_object;
END;

revoke all on function public.calc_class_chapter_mastery(uuid, uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.calc_class_comprehension(uuid, uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.calc_class_net_gain(uuid, uuid, text) from public, anon, authenticated, service_role;
revoke all on function public.calc_institution_net_gain(uuid, uuid, text) from public, anon, authenticated, service_role;

do $$
declare
  f text; v_ok boolean; v_detail text;
begin
  -- a calculator reads through no helper function and only declared relations (the lineage walk is inline)
  select m.ok, m.detail into v_ok, v_detail from public.assert_metric_closure() m;
  if not v_ok then raise exception 'AR-D3: the metric closure does not hold: %', v_detail; end if;
  foreach f in array array['public.calc_class_chapter_mastery(uuid, uuid, text)', 'public.calc_class_comprehension(uuid, uuid, text)', 'public.calc_class_net_gain(uuid, uuid, text)', 'public.calc_institution_net_gain(uuid, uuid, text)'] loop
    if has_function_privilege('authenticated', f, 'execute') or has_function_privilege('service_role', f, 'execute') or has_function_privilege('anon', f, 'execute') then
      raise exception 'AR-D3: a client role can execute %', f;
    end if;
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE') then
      raise exception 'AR-D3: PUBLIC can execute %', f;
    end if;
    if pg_get_functiondef(f::regprocedure) !~ 'definitions' then
      raise exception 'AR-D3: % does not count definitions', f;
    end if;
  end loop;
end $$;
