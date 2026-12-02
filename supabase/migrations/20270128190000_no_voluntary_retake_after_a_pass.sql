-- ---------------------------------------------------------------------------
-- AR-79 · AR-C, L-166 (Medium; found by row 7's journey, 2 Dec): NO VOLUNTARY RETAKE AFTER A PASS, IN THE DATABASE.
--
-- The owner (2 Dec 07:43Z, ACTIVE-GOVERNANCE §5): «learners may retake a certifying assessment within their permitted
-- attempt limit without requiring teacher approval, until they pass. Once a learner has passed, voluntary retakes of
-- that certifying assessment are no longer permitted ... enforced consistently at both the database and application
-- levels, rather than merely hiding the start button.» Non-certifying practice stays available (owner 07:42Z).
-- Sharon's conditions (her ARC-BUILD.md, «Migration 322»), one by one:
--
--   * lulus_berlaku(person, learning assignment): internal (revoked from every client role), SECURITY DEFINER, reader-
--     independent. True only when the Uji Penguasaan sitting in force (sesi_berlaku, 319) is certifying, COUNTED (no
--     row in evidence_class_overrides, and in official_sessions or in a school is_synthetic by declaration: 321's RESMI
--     rule, never sesi_disisihkan_bagi_saya, whose answer depends on the caller) and PASSED by its result in force
--     (hasil_murid_id: the governed key correction, never the sealed original) by session_outcome's own rule
--     (safety gate passed and mastery >= the sitting's sealed pass_mark).
--   * izin_belum_dipakai(person, assessment assignment): the ONE «approved grant not yet used» predicate (APPROVED, over
--     the assessment's line, and no sitting carries its attempt_request_id). percobaan_saya now reads it.
--     percobaan_izin_jumlah counts used grants too, so it is not this test.
--   * may_start_assessment: PASSED_IN_FORCE for a POST_TEST of a learning assignment when lulus_berlaku and no unused
--     grant, placed before ATTEMPT_LIMIT_REACHED. start_learning_session asks it (INV-27), so the start refuses alike.
--     The body is pg_get_functiondef at the base head (20270121210000) with the one block added; same signature.
--   * Sharon's addendum: a suspended learner (orang_ditangguhkan) is refused PERSON_SUSPENDED, asked first. The red
--     (ARC-L1663 S) found the database allowed it; the sign-in ban alone was not the database's answer.
--   * Not caught, by design: a set-aside or invalidated pass, a non-official sitting in a real school, a pass undone by a
--     key correction (all not counted or not passed); PRE_TEST; a non-certifying Uji Penguasaan.
--   * DDL and grants only; writes no data. ADR-0021: grants restated and asserted below.
-- ---------------------------------------------------------------------------

create or replace function public.izin_belum_dipakai(p_person uuid, p_assessment_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.attempt_requests g
                  where g.person_id = p_person
                    and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(p_assessment_assignment))
                    and g.status = 'APPROVED'
                    and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id))
$$;
revoke all on function public.izin_belum_dipakai(uuid, uuid) from public, anon, authenticated, service_role;

create or replace function public.lulus_berlaku(p_person uuid, p_learning_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((
    select s.bersertifikasi
       and not exists (select 1 from public.evidence_class_overrides o where o.session_id = s.id)
       and (exists (select 1 from public.official_sessions os where os.id = s.id)
            or (select i.is_synthetic from public.institutions i where i.id = s.institution_id))
       and s.pass_mark is not null
       and r.safety_gate_passed and r.mastery >= s.pass_mark
      from public.assessment_sessions s
      join public.assessment_results r on r.id = public.hasil_murid_id(s.id)
     where s.id = public.sesi_berlaku(p_person, p_learning_assignment, 'POST_TEST')), false)
$$;
revoke all on function public.lulus_berlaku(uuid, uuid) from public, anon, authenticated, service_role;

create or replace function public.percobaan_saya(p_assessment_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select public.izin_belum_dipakai(public.current_person_id(), p_assessment_assignment)
$$;
revoke all on function public.percobaan_saya(uuid) from public, anon, authenticated;
grant execute on function public.percobaan_saya(uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.may_start_assessment(p_assessment_assignment uuid)
 RETURNS TABLE(ok boolean, reason text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_aa public.assessment_assignments; v_d public.assessment_definitions;
  v_person uuid; v_enrol uuid; v_attempts integer;
begin
  v_person := public.current_person_id();
  if v_person is null then ok := false; reason := 'NO_PERSON'; return next; return; end if;
  -- AR-C L-166, Sharon's addendum (2 Dec ~08:00Z): a suspended learner starts no sitting. The sign-in ban is not the
  -- database's answer (the row 7 red, ARC-L1663 S, found the start allowed); the one suspension predicate, asked first.
  if public.orang_ditangguhkan(v_person) then ok := false; reason := 'PERSON_SUSPENDED'; return next; return; end if;
  select * into v_aa from public.assessment_assignments where id = p_assessment_assignment;
  if v_aa.id is null then ok := false; reason := 'UNKNOWN_ASSIGNMENT'; return next; return; end if;
  if v_aa.status <> 'OPEN' then
    ok := false; reason := 'ASSIGNMENT_' || v_aa.status::text; return next; return;
  end if;
  if (v_aa.opens_at is not null and now() < v_aa.opens_at)
     or (v_aa.closes_at is not null and now() >= v_aa.closes_at) then
    ok := false; reason := 'OUTSIDE_WINDOW'; return next; return;
  end if;
  select e.id into v_enrol from public.enrollments e
   where e.person_id = v_person and e.institution_id = v_aa.institution_id
     and e.status = 'ACTIVE'
   order by e.created_at desc limit 1;
  if v_enrol is null then ok := false; reason := 'NO_ACTIVE_ENROLMENT'; return next; return; end if;
  -- ACTIVE membership under the assigned node: PUBLISH is not ASSIGN, and an
  -- assignment reaches a learner only through the class or cohort they are in.
  if not exists (select 1 from public.memberships m
                   join public.org_nodes n on n.id = m.node_id
                  where m.enrollment_id = v_enrol and m.valid_to is null
                    and (n.id = v_aa.node_id or n.jalur @> array[v_aa.node_id])) then
    ok := false; reason := 'NO_ACTIVE_MEMBERSHIP'; return next; return;
  end if;
  -- C1w (O41-11): a release its publisher withdrew starts no new sitting
  if v_aa.learning_assignment_id is not null and exists (select 1 from public.learning_assignments la
       join public.plp_releases rr on rr.id = la.plp_release_id
      where la.id = v_aa.learning_assignment_id and rr.withdrawn_at is not null) then
    ok := false; reason := 'RELEASE_WITHDRAWN'; return next; return;
  end if;
  select * into v_d from public.assessment_definitions where id = v_aa.assessment_definition_id;
  -- AR-C L-166 (the owner, 2 Dec 07:43Z, ACTIVE-GOVERNANCE §5; Sharon's 322 conditions): no voluntary retake after a pass.
  -- A certifying Uji Penguasaan whose result in force is a counted pass starts no new sitting, unless an approved grant
  -- waits unused (a governed exception). Asked BEFORE the limit, so the true cause is named (C-12).
  if v_aa.learning_assignment_id is not null and v_d.mode = 'POST_TEST'
     and public.lulus_berlaku(v_person, v_aa.learning_assignment_id)
     and not public.izin_belum_dipakai(v_person, p_assessment_assignment) then
    ok := false; reason := 'PASSED_IN_FORCE'; return next; return;
  end if;
  if v_d.attempt_limit is not null then
    select count(*) into v_attempts from public.assessment_sessions s
     where s.person_id = v_person
       -- owner ruling 1 (20270113140000): the same assessment under any assignment, not this assignment alone
       and (s.assessment_assignment_id = p_assessment_assignment
            -- A3, ruling 46 (the owner, 17 Nov): attempt limits apply across published versions of the same assessment.
            -- A sitting keeps its own definition and version (never rewritten); only the count spans the line.
            or (s.assessment_definition_id in (select x.id from public.assessment_definitions x
                                                 where x.lineage_root_definition_id = v_d.lineage_root_definition_id)
                -- owner ruling (10 Nov): another assignment counts within one school and one school year
                and s.institution_id = v_aa.institution_id
                and exists (select 1 from public.assessment_assignments a2 where a2.id = s.assessment_assignment_id
                              and a2.academic_period_id is not distinct from v_aa.academic_period_id)))
       -- Sharon F2 and addendum (20270113140000): an ending by the school's own act is not an attempt
       and coalesce(s.termination_cause::text, '') not in ('INSTITUTIONAL_REVOCATION', 'ADMINISTRATIVE_TERMINATION');
    -- A1 (O41-16): one more start for each independently approved request
    if v_attempts >= v_d.attempt_limit + public.percobaan_izin_jumlah(v_person, p_assessment_assignment) then
      ok := false; reason := 'ATTEMPT_LIMIT_REACHED'; return next; return;
    end if;
  end if;
  -- ADDED IN 20261229100000 (W6.10, D-186; ADM-15). The Uji Penguasaan of a chapter given with a Pemetaan Awal waits
  -- for that Pemetaan Awal to be finished. The screens held this order; a direct call did not.
  if v_aa.learning_assignment_id is not null and v_d.mode = 'POST_TEST'
     and exists (select 1 from public.assessment_assignments a
                   join public.assessment_definitions d on d.id = a.assessment_definition_id
                  where a.learning_assignment_id = v_aa.learning_assignment_id and d.mode = 'PRE_TEST')
     and not exists (select 1 from public.assessment_sessions s
                      where s.person_id = v_person and s.learning_assignment_id = v_aa.learning_assignment_id
                        and s.mode = 'PRE_TEST' and s.status = 'FINALIZED') then
    ok := false; reason := 'PRE_TEST_NOT_FINALIZED'; return next; return;
  end if;
  -- A2b, the place and T−15 (Sharon: the same answer as the sitting-insert trigger, for the screen)
  reason := (public.maintenance_mulai_tolak(v_person,
               coalesce((select m.node_id from public.memberships m join public.org_nodes n on n.id = m.node_id
                          where m.enrollment_id = v_enrol and m.valid_to is null and n.kind = 'CLASS'
                            and (n.id = v_aa.node_id or n.jalur @> array[v_aa.node_id]) order by m.valid_from desc limit 1),
                        v_aa.node_id))).kode;
  if reason is not null then ok := false; return next; return; end if;
  ok := true; reason := 'OK'; return next;
end
$function$;

revoke all on function public.may_start_assessment(uuid) from public, anon;
grant execute on function public.may_start_assessment(uuid) to authenticated, service_role;

do $$
declare v_src text := (select prosrc from pg_proc where oid = 'public.may_start_assessment(uuid)'::regprocedure);
  v_lb text := (select prosrc from pg_proc where oid = 'public.lulus_berlaku(uuid,uuid)'::regprocedure);
  v_lulus int; v_batas int;
begin
  v_lulus := position('public.lulus_berlaku(v_person, v_aa.learning_assignment_id)' in v_src);
  v_batas := position('ATTEMPT_LIMIT_REACHED' in v_src);
  if v_lulus = 0 or v_batas = 0 or v_lulus > v_batas or position('PASSED_IN_FORCE' in v_src) = 0 then
    raise exception 'AR-C L-166: may_start_assessment does not ask lulus_berlaku (PASSED_IN_FORCE) before the limit';
  end if;
  if position('public.orang_ditangguhkan(v_person)' in v_src) = 0 or position('PERSON_SUSPENDED' in v_src) = 0 then
    raise exception 'AR-C L-166: may_start_assessment does not refuse a suspended learner';
  end if;
  if position('public.izin_belum_dipakai(v_person, p_assessment_assignment)' in v_src) = 0 then
    raise exception 'AR-C L-166: the exception is not the unused grant (izin_belum_dipakai)';
  end if;
  if position('sesi_berlaku' in v_lb) = 0 or position('hasil_murid_id' in v_lb) = 0
     or position('evidence_class_overrides' in v_lb) = 0 or position('official_sessions' in v_lb) = 0
     or position('sesi_disisihkan_bagi_saya' in v_lb) > 0 then
    raise exception 'AR-C L-166: lulus_berlaku does not read sesi_berlaku, hasil_murid_id, the override row and official_sessions (and never the reader-dependent set-aside)';
  end if;
  if position('izin_belum_dipakai' in (select prosrc from pg_proc where oid = 'public.percobaan_saya(uuid)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: percobaan_saya does not read the one unused-grant predicate';
  end if;
  if has_function_privilege('authenticated', 'public.lulus_berlaku(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.lulus_berlaku(uuid,uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.izin_belum_dipakai(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.izin_belum_dipakai(uuid,uuid)', 'execute') then
    raise exception 'AR-C L-166: an internal helper is reachable by a client';
  end if;
  if not has_function_privilege('authenticated', 'public.may_start_assessment(uuid)', 'execute')
     or not has_function_privilege('service_role', 'public.may_start_assessment(uuid)', 'execute')
     or has_function_privilege('anon', 'public.may_start_assessment(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.percobaan_saya(uuid)', 'execute')
     or has_function_privilege('anon', 'public.percobaan_saya(uuid)', 'execute') then
    raise exception 'AR-C L-166: may_start_assessment or percobaan_saya grants changed (ADR-0021)';
  end if;
end $$;
