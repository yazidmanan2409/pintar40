-- Undo of 20270203110000 (MC-11). Run by hand, never by the migration runner, together with the app build whose words
-- describe the earlier figures, and only after MC-11's release is withdrawn under the same conditions.
--
-- The three sources and the calculator are restored; MC-10 is the live catalogue again. MC-11 and every report saved
-- under it STAY: a saved report keeps its own numbers and its own version. Nothing learners wrote is touched.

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
        ), per_class AS (
         SELECT x_1.institution_id,
            x_1.class_node_id,
            x_1.misconception_code,
            count(DISTINCT x_1.person_id) AS learners
           FROM x x_1
          GROUP BY x_1.institution_id, x_1.class_node_id, x_1.misconception_code
        ), class_total AS (
         SELECT x_1.institution_id,
            x_1.class_node_id,
            count(DISTINCT x_1.person_id) AS learners
           FROM x x_1
          GROUP BY x_1.institution_id, x_1.class_node_id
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
  WHERE public.row_in_metric_boundary(m.institution_id, COALESCE(m.class_node_id, m.cohort_node_id), NULL::uuid);

create or replace function public.calc_class_misconceptions(p_node uuid, p_institution uuid, p_catalogue text)
returns jsonb language sql stable set search_path = public, pg_temp
begin atomic
  with minimum as (
    select d.minimum_sample as k from public.metric_definitions d
     where d.catalogue_version = calc_class_misconceptions.p_catalogue and d.metric_id = 'class.misconceptions'
  ), p as (
    select m.misconception_code, m.label, m.remediation,
           sum(m.occurrences) as occurrences, max(m.learners) as learners, max(m.class_learners) as class_learners
      from public.scoped_service_cohort_misconceptions m
     where m.institution_id = calc_class_misconceptions.p_institution and m.class_node_id = calc_class_misconceptions.p_node
     group by m.misconception_code, m.label, m.remediation
  ), shown as (
    select p.misconception_code, p.label, p.remediation, p.occurrences from p
     where p.learners >= (select minimum.k from minimum)
  )
  select jsonb_build_object(
           'value', coalesce((select jsonb_agg(jsonb_build_object('code', s.misconception_code, 'label', s.label, 'remediation', s.remediation, 'occurrences', s.occurrences)
                                               order by s.occurrences desc, s.misconception_code) from shown s), '[]'::jsonb),
           'sample', coalesce((select max(p.class_learners) from p)::bigint, 0))
         || coalesce((select jsonb_build_object('withheld', jsonb_build_object('reason', 'patterns', 'count', count(*), 'needed', (select minimum.k from minimum)))
                        from p where not (p.learners >= coalesce((select minimum.k from minimum), 2147483647))
                      having count(*) > 0), '{}'::jsonb);
end;

drop view public.service_counted_answers;
drop view public.service_results_in_force;
drop function public.hanya_hasil_berlaku();

update public.metric_catalogue set superseded_by = null where version = 'MC-10';
update public.metric_catalogue set superseded_by = 'MC-10' where version = 'MC-11';

do $$
begin
  if public.current_metric_catalogue() is distinct from 'MC-10' then raise exception 'MC-10 is not the live catalogue again'; end if;
end $$;
