-- MC-11. The misunderstanding list and the question statistics read the counted answers of the results in force.
--
-- WRONG BEFORE: both read every stored answer, so a changed, late, superseded or unfinished answer counted as a learner's,
-- a mapping taken before teaching counted beside the Mastery Check, and a retake counted a learner again.
--
-- THE RULE, one place (service_results_in_force): per learner and release, the latest finished Mastery Check (POST_TEST,
-- never ad hoc) with its result not superseded, as class comprehension already reads it; within it, per question, the
-- counted answer, as scoring chooses it (service_counted_answers). The question statistics read that: they speak of one
-- question of one release.
--
-- The misunderstanding list speaks of a learner, so it reads per learner and CHAPTER (service_chapter_results_in_force):
-- the latest of those across the releases of a chapter. A chapter is the course's line, kursus_akar (courses.
-- supersedes_course_id), as a corrected release is built and as giving a release already reads it.
--
-- The list's population is the learners of the class with such a result, not only those with a wrong answer. A class
-- with sitters and no pattern keeps one row with no code in the SCOPED view, which carries that count: the calculator
-- reads the one source it already declared, and the closure checks stand as they are.
--
-- A figure evaluated under an earlier catalogue keeps that catalogue's population (as MC-10 did).
-- ENGINE: unchanged; no score, verdict or certificate is computed differently.
-- UNDONE BY: supabase/undo/20270203110000.sql.

insert into public.metric_catalogue (version, note)
select 'MC-11',
       'MC-11. The misunderstanding list and the question statistics read the counted answers of the results in force: the '
       'latest finished Mastery Check per learner and release; the list takes the latest of them per learner and chapter. '
       'The list''s population is the learners who sat. DEFINITIONS, '
       'TIERS, THRESHOLDS: MC-10''s. SOURCES: MC-10''s plus service_results_in_force'
 where not exists (select 1 from public.metric_catalogue where version = 'MC-11');

update public.metric_catalogue set superseded_by = 'MC-11'
 where version = 'MC-10' and superseded_by is null;

insert into public.metric_definitions
  (catalogue_version, metric_id, label_key, meaning_key, scope, evidence_class,
   minimum_sample, allowed_visualizations, allowed_audiences, calculation_key,
   deprecated, deprecation_note_key)
select 'MC-11', d.metric_id, d.label_key, d.meaning_key, d.scope, d.evidence_class,
       d.minimum_sample, d.allowed_visualizations, d.allowed_audiences,
       d.calculation_key, d.deprecated, d.deprecation_note_key
  from public.metric_definitions d where d.catalogue_version = 'MC-10'
   and not exists (select 1 from public.metric_definitions x
                    where x.catalogue_version = 'MC-11' and x.metric_id = d.metric_id);

insert into public.readiness_tiers
  (catalogue_version, tier_key, ordinal, min_mastery, max_mastery,
   requires_safety_gate, applies_without_post_test)
select 'MC-11', t.tier_key, t.ordinal, t.min_mastery, t.max_mastery,
       t.requires_safety_gate, t.applies_without_post_test
  from public.readiness_tiers t where t.catalogue_version = 'MC-10'
   and not exists (select 1 from public.readiness_tiers x
                    where x.catalogue_version = 'MC-11' and x.tier_key = t.tier_key);

insert into public.question_health_thresholds
  (catalogue_version, signal_key, min_evidence, low_watermark, high_watermark, unwired_reason_key)
select 'MC-11', q.signal_key, q.min_evidence, q.low_watermark, q.high_watermark, q.unwired_reason_key
  from public.question_health_thresholds q where q.catalogue_version = 'MC-10'
   and not exists (select 1 from public.question_health_thresholds x
                    where x.catalogue_version = 'MC-11' and x.signal_key = q.signal_key);

insert into public.metric_sources (catalogue_version, source_relation, why)
select 'MC-11', m.source_relation, m.why
  from public.metric_sources m where m.catalogue_version = 'MC-10'
on conflict (catalogue_version, source_relation) do nothing;

insert into public.metric_sources (catalogue_version, source_relation, why) values
  ('MC-11', 'service_results_in_force', 'which sitting and which answer count for a learner in the misunderstanding list and the question statistics')
on conflict (catalogue_version, source_relation) do nothing;

-- whether a figure being computed now reads only the results in force
create or replace function public.hanya_hasil_berlaku()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select nullif(current_setting('pintar.metric_catalogue', true), '') is null
      or exists (select 1 from public.metric_sources m
                  where m.catalogue_version = current_setting('pintar.metric_catalogue', true)
                    and m.source_relation = 'service_results_in_force');
$$;
revoke all on function public.hanya_hasil_berlaku() from public, anon, authenticated;

create view public.service_results_in_force as
  select distinct on (s.institution_id, s.person_id, s.plp_release_id)
         s.id as session_id, s.institution_id, s.person_id, s.class_node_id, s.cohort_node_id,
         public.kursus_akar(pr.course_id) as bab, s.finalized_at, s.created_at
    from public.official_results x
    join public.official_sessions s on s.id = x.session_id
    join public.assessment_definitions d on d.id = s.assessment_definition_id
    join public.plp_releases pr on pr.id = s.plp_release_id
    join public.courses co on co.id = pr.course_id
   where co.learning_context = 'ACADEMIC' and s.mode = 'POST_TEST' and d.is_ad_hoc is not true
     and not exists (select 1 from public.official_results q where q.supersedes_result_id = x.id)
     and not public.sesi_ditarik_dikecualikan(s.id)
   order by s.institution_id, s.person_id, s.plp_release_id, s.finalized_at desc nulls last, s.created_at desc, s.id desc;
revoke all on public.service_results_in_force from public, anon, authenticated;

create view public.service_chapter_results_in_force as
  select distinct on (f.institution_id, f.person_id, f.bab)
         f.session_id, f.institution_id, f.person_id, f.class_node_id, f.cohort_node_id
    from public.service_results_in_force f
   order by f.institution_id, f.person_id, f.bab, f.finalized_at desc nulls last, f.created_at desc, f.session_id desc;
revoke all on public.service_chapter_results_in_force from public, anon, authenticated;

create view public.service_counted_answers as
  select distinct on (r.presented_item_id) r.id as response_id, r.presented_item_id, r.session_id
    from public.responses r
    join public.service_results_in_force f on f.session_id = r.session_id
   where r.is_final
   order by r.presented_item_id, r.generasi desc, r.client_seq desc;
revoke all on public.service_counted_answers from public, anon, authenticated;

create or replace view public.service_item_statistics as
 SELECT i.id AS item_id,
    i.institution_id,
    i.lesson_id,
    i.bank_type,
    i.item_type,
    (count(*))::integer AS evidence_count,
    (count(*) FILTER (WHERE z.benar))::integer AS correct_count,
        CASE
            WHEN (count(*) = 0) THEN NULL::numeric
            ELSE round(((count(*) FILTER (WHERE z.benar))::numeric / (count(*))::numeric), 4)
        END AS correctness_rate,
    (avg(EXTRACT(epoch FROM (r.received_at - p.presented_at))))::numeric(10,3) AS mean_response_seconds,
    min(p."position") AS first_position,
    max(p."position") AS last_position
   FROM public.items i
     JOIN public.presented_items p ON p.item_id = i.id
     JOIN public.academic_responses r ON r.presented_item_id = p.id AND (NOT public.sesi_ditarik_dikecualikan(r.session_id))
          AND (NOT public.hanya_hasil_berlaku() OR r.id IN (SELECT c.response_id FROM public.service_counted_answers c))
     LEFT JOIN public.kunci_berlaku_sesi() kb(session_id, item_id, kunci, pada) ON kb.session_id = r.session_id AND kb.item_id = i.id
     CROSS JOIN LATERAL ( SELECT ((i.item_type = ANY (ARRAY['MCQ_SINGLE'::public.item_type, 'MCQ_MULTI'::public.item_type])) AND (public.grade_kunci(i.id, r.value, COALESCE(kb.kunci, ARRAY( SELECT o.label
                   FROM public.item_options o
                  WHERE ((o.item_id = i.id) AND o.is_correct)))) >= (1)::numeric)) AS benar) z
  GROUP BY i.id, i.institution_id, i.lesson_id, i.bank_type, i.item_type;

create or replace view public.service_distractor_uptake as
 SELECT i.id AS item_id,
    i.institution_id,
    o.label,
    o.is_correct,
    o.misconception_code,
    (count(*))::integer AS chosen_count
   FROM public.items i
     JOIN public.item_options o ON o.item_id = i.id
     JOIN public.presented_items p ON p.item_id = i.id
     JOIN public.academic_responses r ON r.presented_item_id = p.id AND (o.label = ANY (public.pilihan_dipilih(r.value)))
          AND (NOT public.sesi_ditarik_dikecualikan(r.session_id))
          AND (NOT public.hanya_hasil_berlaku() OR r.id IN (SELECT c.response_id FROM public.service_counted_answers c))
  GROUP BY i.id, i.institution_id, o.label, o.is_correct, o.misconception_code;

create or replace view public.service_cohort_misconceptions as
 WITH x AS (
         SELECT s.institution_id,
            s.cohort_node_id,
            s.class_node_id,
            s.person_id,
            o.misconception_code,
            mt.label,
            mt.remediation
           FROM public.academic_responses r
             JOIN public.assessment_sessions s ON s.id = r.session_id
             JOIN public.presented_items p ON p.id = r.presented_item_id
             LEFT JOIN public.kunci_berlaku_sesi() kb(session_id, item_id, kunci, pada) ON kb.session_id = s.id AND kb.item_id = p.item_id
             JOIN public.item_options o ON o.item_id = p.item_id AND (o.label = ANY (public.pilihan_dipilih(r.value))) AND (NOT COALESCE((o.label = ANY (kb.kunci)), o.is_correct))
             JOIN public.misconception_taxonomy mt ON mt.code = o.misconception_code AND mt.institution_id = o.institution_id
          WHERE o.misconception_code IS NOT NULL AND (NOT public.ditarik_dikecualikan(s.learning_assignment_id))
            AND (NOT public.hanya_hasil_berlaku() OR (r.id IN (SELECT c.response_id FROM public.service_counted_answers c)
                  AND s.id IN (SELECT b.session_id FROM public.service_chapter_results_in_force b)))
        ), per_class AS (
         SELECT x_1.institution_id,
            x_1.class_node_id,
            x_1.misconception_code,
            count(DISTINCT x_1.person_id) AS learners
           FROM x x_1
          GROUP BY x_1.institution_id, x_1.class_node_id, x_1.misconception_code
        ), duduk AS (
         -- the class's population: under MC-11 whoever sat; before it, whoever held a coded wrong answer
         SELECT f.institution_id, f.class_node_id, f.person_id
           FROM public.service_chapter_results_in_force f
          WHERE public.hanya_hasil_berlaku()
         UNION
         SELECT x_1.institution_id, x_1.class_node_id, x_1.person_id
           FROM x x_1
          WHERE NOT public.hanya_hasil_berlaku()
        ), class_total AS (
         SELECT d.institution_id,
            d.class_node_id,
            count(DISTINCT d.person_id) AS learners
           FROM duduk d
          GROUP BY d.institution_id, d.class_node_id
        )
 SELECT x.institution_id,
    x.cohort_node_id,
    x.class_node_id,
    x.misconception_code,
    x.label,
    x.remediation,
    (count(*))::integer AS occurrences,
    (max(pc.learners))::integer AS learners,
    (max(ct.learners))::integer AS class_learners
   FROM x
     LEFT JOIN per_class pc ON pc.institution_id = x.institution_id AND (NOT (pc.class_node_id IS DISTINCT FROM x.class_node_id)) AND pc.misconception_code = x.misconception_code
     LEFT JOIN class_total ct ON ct.institution_id = x.institution_id AND (NOT (ct.class_node_id IS DISTINCT FROM x.class_node_id))
  GROUP BY x.institution_id, x.cohort_node_id, x.class_node_id, x.misconception_code, x.label, x.remediation;

create or replace view public.scoped_service_cohort_misconceptions as
 SELECT m.institution_id, m.cohort_node_id, m.class_node_id, m.misconception_code, m.label, m.remediation, m.occurrences, m.learners, m.class_learners
   FROM public.service_cohort_misconceptions m
  WHERE public.row_in_metric_boundary(m.institution_id, COALESCE(m.class_node_id, m.cohort_node_id), NULL::uuid)
 UNION ALL
 SELECT f.institution_id, min(f.cohort_node_id::text)::uuid, f.class_node_id, NULL::text, NULL::text, NULL::text, 0, 0, (count(DISTINCT f.person_id))::integer
   FROM public.service_chapter_results_in_force f
  WHERE public.hanya_hasil_berlaku()
    AND public.row_in_metric_boundary(f.institution_id, COALESCE(f.class_node_id, f.cohort_node_id), NULL::uuid)
    AND NOT EXISTS (SELECT 1 FROM public.service_cohort_misconceptions m
                     WHERE m.institution_id = f.institution_id AND NOT (m.class_node_id IS DISTINCT FROM f.class_node_id))
  GROUP BY f.institution_id, f.class_node_id;

create or replace function public.calc_class_misconceptions(p_node uuid, p_institution uuid, p_catalogue text)
returns jsonb language sql stable set search_path = public, pg_temp
begin atomic
  with minimum as (
    select d.minimum_sample as k from public.metric_definitions d
     where d.catalogue_version = calc_class_misconceptions.p_catalogue and d.metric_id = 'class.misconceptions'
  ), semua as (
    select m.misconception_code, m.label, m.remediation,
           sum(m.occurrences) as occurrences, max(m.learners) as learners, max(m.class_learners) as class_learners
      from public.scoped_service_cohort_misconceptions m
     where m.institution_id = calc_class_misconceptions.p_institution and m.class_node_id = calc_class_misconceptions.p_node
     group by m.misconception_code, m.label, m.remediation
  ), p as (
    select * from semua where semua.misconception_code is not null
  ), shown as (
    select p.misconception_code, p.label, p.remediation, p.occurrences from p
     where p.learners >= (select minimum.k from minimum)
  )
  select jsonb_build_object(
           'value', coalesce((select jsonb_agg(jsonb_build_object('code', s.misconception_code, 'label', s.label, 'remediation', s.remediation, 'occurrences', s.occurrences)
                                               order by s.occurrences desc, s.misconception_code) from shown s), '[]'::jsonb),
           'sample', coalesce((select max(semua.class_learners) from semua)::bigint, 0))
         || coalesce((select jsonb_build_object('withheld', jsonb_build_object('reason', 'patterns', 'count', count(*), 'needed', (select minimum.k from minimum)))
                        from p where not (p.learners >= coalesce((select minimum.k from minimum), 2147483647))
                      having count(*) > 0), '{}'::jsonb);
end;

revoke all on function public.calc_class_misconceptions(uuid, uuid, text) from public, anon, authenticated;

do $$
begin
  if public.current_metric_catalogue() is distinct from 'MC-11' then raise exception 'MC-11 is not the live catalogue'; end if;
  if position('service_counted_answers' in pg_get_viewdef('public.service_item_statistics'::regclass)) = 0
     or position('service_counted_answers' in pg_get_viewdef('public.service_distractor_uptake'::regclass)) = 0
     or position('service_counted_answers' in pg_get_viewdef('public.service_cohort_misconceptions'::regclass)) = 0 then
    raise exception 'the rule did not reach every one of the three sources';
  end if;
  if has_table_privilege('authenticated', 'public.service_counted_answers', 'select')
     or has_table_privilege('authenticated', 'public.service_results_in_force', 'select')
     or has_table_privilege('authenticated', 'public.service_chapter_results_in_force', 'select')
     or has_table_privilege('anon', 'public.service_counted_answers', 'select')
     or has_function_privilege('authenticated', 'public.hanya_hasil_berlaku()', 'execute') then
    raise exception 'a helper of these figures is client-readable';
  end if;
end $$;
