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
--   * Sharon's 08:15Z terms, A PASS ENDS THE CYCLE: (1) while a pass is in force, izin_belum_dipakai counts a grant only
--     if it was decided after that result's computed_at (hasil_murid_id of sesi_berlaku), so a grant made at or before
--     a pass lapses; with no pass in force a grant stays live (Bob 08:17Z: «lapses when the learner passes»); (2)
--     minta_percobaan refuses PASSED_IN_FORCE by the same lulus_berlaku; (3) daftar_pengerjaan reads the one helper.
--   * Second Eye's finding (08:22Z), Sharon round 3 ruled (b), Daisy's lapse: a request still waiting when the pass
--     landed lapses, derived (no write, no new status): percobaan_antrean leaves it out and putuskan_percobaan refuses
--     both decisions; once the pass is set aside or corrected to a fail it is back and decidable. Sharon D322-1: daftar_pengerjaan's new lulus_berlaku, and the
--     PASSED_IN_FORCE refusals of minta_percobaan and putuskan_percobaan, reach only a reader with
--     CAN_VIEW_LEARNER_RESULT over the class; anyone else reads null or the generic SITTING_NOT_ALLOWED.
--   * DDL, grants and daftar_pengerjaan's registry note; writes no learner data. ADR-0021: grants restated and asserted below.
-- ---------------------------------------------------------------------------

-- lulus_berlaku first: izin_belum_dipakai reads it, and a SQL function's body is checked when it is created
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

create or replace function public.izin_belum_dipakai(p_person uuid, p_assessment_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.attempt_requests g
                  where g.person_id = p_person
                    and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(p_assessment_assignment))
                    and g.status = 'APPROVED'
                    and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id)
                    -- Sharon 08:15Z (1), Bob 08:17Z: a pass ends the cycle. While a certifying counted pass is in force,
                    -- a grant counts only if it was decided after that result was computed, so a grant made at or before
                    -- the pass lapses. The bound is the pass's alone: with no pass in force (a fail, or a recomputation
                    -- that is still a fail) a grant stays live as before
                    and not exists (
                          select 1
                            from public.assessment_assignments aa
                            join public.assessment_definitions d on d.id = aa.assessment_definition_id
                            join public.assessment_results r
                              on r.id = public.hasil_murid_id(public.sesi_berlaku(p_person, aa.learning_assignment_id, d.mode))
                           where aa.id = p_assessment_assignment and aa.learning_assignment_id is not null
                             -- Sharon Q-322-1: the Uji Penguasaan's grants alone; another mode's grant is not the pass's
                             and d.mode = 'POST_TEST'
                             and public.lulus_berlaku(p_person, aa.learning_assignment_id)
                             and g.decided_at <= r.computed_at))
$$;
revoke all on function public.izin_belum_dipakai(uuid, uuid) from public, anon, authenticated, service_role;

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

-- pengerjaan_tolak: pg_get_functiondef at the base head (20270121220000), with PASSED_IN_FORCE's own message (the screens'
-- contract: every code raised has a message, A1-K01); not callable by a client, as before
CREATE OR REPLACE FUNCTION public.pengerjaan_tolak(p_code text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  raise exception using
    errcode = 'PR170',
    detail  = p_code,
    message = case p_code
      when 'SITTING_NOT_ALLOWED'          then 'managing a sitting requires CAN_MANAGE_SITTINGS over the class (or Angkatan) it was given in'
      when 'SITTING_PROFESSIONAL'         then 'this act is not offered on a professional-learning sitting'
      when 'SITTING_REASON_REQUIRED'      then 'the reason is 10 to 300 characters'
      when 'SITTING_NOTE_TOO_LONG'        then 'the note is at most 300 characters'
      when 'SITTING_ALREADY_ENDED'        then 'the sitting ended before this change was saved'
      when 'SITTING_FROZEN'               then 'the sitting is held; it is resumed or closed by its class''s teacher'
      when 'SITTING_NOT_FROZEN'           then 'the sitting is not held'
      when 'SITTING_LEARNER_SUSPENDED'    then 'a held sitting is resumed or closed once its learner''s account is active again'
      when 'SITTING_END_KIND_INVALID'     then 'a sitting is ended scored (SCORED) or not counted (NOT_COUNTED)'
      when 'SITTING_MINUTES_INVALID'      then 'extra time is 1 to 120 minutes'
      when 'SITTING_EXTEND_LIMIT'         then 'this sitting has already been given extra time three times'
      when 'SITTING_NO_DEADLINE'          then 'this sitting has no deadline to extend'
      when 'ATTEMPT_NOT_LIMITED'          then 'this assessment has no attempt limit, so nothing is requested'
      when 'ATTEMPT_SITTING_OPEN'         then 'another attempt is not requested while a sitting is open'
      when 'ATTEMPT_NOT_NEEDED'           then 'the learner can still start this assessment'
      when 'ATTEMPT_REQUEST_OPEN'         then 'a request for this learner and assessment is already waiting'
      when 'ATTEMPT_DECISION_NOT_ALLOWED' then 'a request is decided by a holder of CAN_REVIEW_INTEGRITY over the class it concerns, never a platform admin'
      when 'ATTEMPT_OWN_REQUEST'          then 'nobody decides their own request'
      when 'ATTEMPT_ALREADY_DECIDED'      then 'this request has already been decided'
      when 'ATTEMPT_REASON_REQUIRED'      then 'declining records why, in 10 to 300 characters'
      when 'WINDOW_NOT_ALLOWED'           then 'changing an assignment''s window requires CAN_ASSIGN_LEARNING over the class it was given to'
      when 'WINDOW_ASSIGNMENT_ENDED'      then 'an ended or withdrawn assignment is not reopened'
      when 'WINDOW_INVALID'               then 'the window opens at a given time and closes later, after now'
      when 'WINDOW_UNCHANGED'             then 'the window is already as given'
      when 'WINDOW_NOT_CHANGEABLE'        then 'this assignment''s window cannot be changed now'
      when 'SITTING_JOB_NOT_SERVICE'      then 'this is the scheduler''s entry point, not a signed-in one'
      when 'SITTING_CLASS_STOPPED'        then 'the class is stopped by an Admin PINTAR; this can be done once the stop has ended; nothing was changed'
      when 'SITTING_FENCE_BUSY'           then 'PINTAR is processing a stop or its end; nothing was changed; try again in a moment'
      when 'SITTING_EMERGENCY_HELD'       then 'the sitting is held during a stop; it is not ended, scored or re-timed'
      when 'SITTING_NOT_CONTROLLER'       then 'this sitting is written by one signed-in session at a time, and this is not it; nothing was saved'
      when 'RECOVERY_NOT_AUTHORISED'      then 'this Uji Penguasaan continues on another session only once the class''s teacher allows it'
      when 'RECOVERY_AUTHORISATION_EXPIRED' then 'the teacher''s permission to continue has lapsed; it lasts 10 minutes'
      when 'RECOVERY_AUTHORISATION_USED'  then 'the teacher''s permission to continue has already been used once'
      when 'RECOVERY_NOTHING'             then 'there is nothing to continue: the sitting is finished or closed, or already continues here'
      when 'RECOVERY_NOT_NEEDED'          then 'this sitting needs no permission to continue'
      -- ADDED IN 20270128190000 (AR-C L-166): raised only to a reader who may view the learner's result (D322-1)
      when 'PASSED_IN_FORCE'              then 'the learner has passed this assessment; a pass ends its attempts, so none is requested or granted'
      else 'the sitting could not be changed' end;
end $function$;
revoke all on function public.pengerjaan_tolak(text) from public, anon, authenticated;
grant execute on function public.pengerjaan_tolak(text) to service_role;

-- minta_percobaan: pg_get_functiondef at the base head (20270121210000), with one block added before the attempt count
CREATE OR REPLACE FUNCTION public.minta_percobaan(p_session uuid, p_alasan text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_actor uuid := public.current_person_id(); s public.assessment_sessions; v_alasan text := btrim(coalesce(p_alasan, ''));
        v_batas integer; v_pakai integer; v_izin integer; v_id uuid;
begin
  -- A2A-L01 (Sharon, A2A-L01-FINDING-f09da528.md): the learner first, before the sitting is touched
  perform 1 from public.persons p, public.assessment_sessions a where a.id = p_session and p.id = a.person_id for share of p;
  -- A2a D6.2: the learner, the shared fence, then protection read under it
  perform public.pengerjaan_pagar(p_session);
  select * into s from public.assessment_sessions where id = p_session for update;
  if v_actor is null or s.id is null then perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED'); end if;
  if public.session_is_professional(s.id) then
    perform public.pengerjaan_tolak(case when public.is_system_admin() then 'SITTING_PROFESSIONAL' else 'SITTING_NOT_ALLOWED' end);
  end if;
  if not public.boleh_kelola_pengerjaan(s.id) or s.person_id = v_actor then perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED'); end if;
  if char_length(v_alasan) < 10 or char_length(v_alasan) > 300 then perform public.pengerjaan_tolak('SITTING_REASON_REQUIRED'); end if;
  select d.attempt_limit into v_batas from public.assessment_definitions d where d.id = s.assessment_definition_id;
  if s.assessment_assignment_id is null or v_batas is null then perform public.pengerjaan_tolak('ATTEMPT_NOT_LIMITED'); end if;
  perform public.maintenance_jaga_sesi(p_session);   -- A2b: the place, read at the write
  -- one request at a time for this learner and assessment. A3, ruling 46 (Sharon's Q2): the assessment is its line,
  -- so the key is the lineage root and the checks read every assignment on the line in this school and year. The
  -- unique index (per assignment) is the narrower backstop; minta_percobaan is the only function that inserts (A3-PG2).
  perform pg_advisory_xact_lock(hashtextextended('minta_percobaan:garis:' || s.person_id::text || ':'
    || (select d.lineage_root_definition_id from public.assessment_definitions d where d.id = s.assessment_definition_id)::text, 0));
  if exists (select 1 from public.attempt_requests r where r.person_id = s.person_id
               and r.assessment_assignment_id in (select public.percobaan_penugasan_segaris(s.assessment_assignment_id)) and r.status = 'PENDING') then
    perform public.pengerjaan_tolak('ATTEMPT_REQUEST_OPEN');
  end if;
  -- never while a sitting of this assessment is open (a held one is open): it is ended or resumed first
  perform public.pengerjaan_putus_tenggat(x.id, true) from public.assessment_sessions x
   where x.person_id = s.person_id and x.assessment_assignment_id in (select public.percobaan_penugasan_segaris(s.assessment_assignment_id))
     and x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED');
  if exists (select 1 from public.assessment_sessions x where x.person_id = s.person_id
               and x.assessment_assignment_id in (select public.percobaan_penugasan_segaris(s.assessment_assignment_id)) and x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED')) then
    perform public.pengerjaan_tolak('ATTEMPT_SITTING_OPEN');
  end if;
  -- ADDED IN 20270128190000 (AR-C L-166; Sharon 08:15Z (2)): a pass ends the cycle, so no further attempt is asked for
  -- a learner whose Uji Penguasaan result in force is a certifying, counted pass (the same lulus_berlaku may_start asks).
  -- Sharon D322-1: the refusal names the pass only to a reader who may view the result; anyone else (a school admin
  -- holds CAN_MANAGE_SITTINGS without CAN_VIEW_LEARNER_RESULT) is refused generically, so a refusal discloses no verdict
  if s.learning_assignment_id is not null and s.mode = 'POST_TEST'
     and public.lulus_berlaku(s.person_id, s.learning_assignment_id) then
    if public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id)) then
      perform public.pengerjaan_tolak('PASSED_IN_FORCE');
    else
      perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED');
    end if;
  end if;
  v_pakai := public.percobaan_terpakai(s.person_id, s.assessment_assignment_id);
  v_izin := public.percobaan_izin_jumlah(s.person_id, s.assessment_assignment_id);
  if v_pakai < v_batas + v_izin then perform public.pengerjaan_tolak('ATTEMPT_NOT_NEEDED'); end if;

  insert into public.attempt_requests (institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason)
  values (s.institution_id, s.person_id, s.assessment_assignment_id, s.id, v_actor, v_alasan)
  returning id into v_id;
  perform public.audit_write('attempt_request.requested', 'attempt_requests', v_id::text, s.institution_id,
    jsonb_build_object('request_id', v_id, 'session_id', s.id, 'person_id', s.person_id,
                       'assessment_assignment_id', s.assessment_assignment_id, 'reason', v_alasan, 'actor', v_actor,
                       'attempts_used', v_pakai, 'attempt_limit', v_batas, 'attempts_granted', v_izin,
                       'from', jsonb_build_object('status', null), 'to', jsonb_build_object('status', 'PENDING')));
  return jsonb_build_object('ok', true, 'id', v_id, 'status', 'PENDING');
end
$function$;

-- putuskan_percobaan: pg_get_functiondef at the base head (20270114100000), with one block added before a grant is written
CREATE OR REPLACE FUNCTION public.putuskan_percobaan(p_permintaan uuid, p_setuju boolean, p_alasan text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_actor uuid := public.current_person_id(); r public.attempt_requests;
        v_alasan text := nullif(btrim(coalesce(p_alasan, '')), ''); v_status text; v_la uuid;
begin
  select * into r from public.attempt_requests x where x.id = p_permintaan for update;
  if v_actor is null or r.id is null then perform public.pengerjaan_tolak('ATTEMPT_DECISION_NOT_ALLOWED'); end if;
  -- never the requester, whatever else they hold; never the learner
  if r.requested_by_person_id = v_actor then perform public.pengerjaan_tolak('ATTEMPT_OWN_REQUEST'); end if;
  if r.person_id = v_actor or not public.boleh_putuskan_percobaan(r.session_id) then
    perform public.pengerjaan_tolak('ATTEMPT_DECISION_NOT_ALLOWED');
  end if;
  if r.status <> 'PENDING' then perform public.pengerjaan_tolak('ATTEMPT_ALREADY_DECIDED'); end if;
  if p_setuju is null then perform public.pengerjaan_tolak('ATTEMPT_REASON_REQUIRED'); end if;
  if (not p_setuju and char_length(coalesce(v_alasan, '')) < 10) or char_length(coalesce(v_alasan, '')) > 300 then
    perform public.pengerjaan_tolak('ATTEMPT_REASON_REQUIRED');
  end if;
  -- ADDED IN 20270128190000 (AR-C L-166; Second Eye's finding 08:22Z; Sharon round 3 ruled (b), Daisy's lapse): a
  -- request still waiting when the learner's pass landed has lapsed, so it is neither granted (a grant after the pass
  -- would count in izin_belum_dipakai and reopen the retake the owner ended) nor declined (nothing is left to decide).
  -- Derived, not written: once the pass is set aside or corrected to a fail, the request is decidable again. The refusal
  -- names the pass only to a reader who may view the result (D322-1), otherwise the generic refusal
  select aa.learning_assignment_id into v_la from public.assessment_assignments aa where aa.id = r.assessment_assignment_id;
  if v_la is not null and public.lulus_berlaku(r.person_id, v_la) then
    if public.can_on_node('CAN_VIEW_LEARNER_RESULT',
                          (select coalesce(x.class_node_id, x.cohort_node_id) from public.assessment_sessions x where x.id = r.session_id)) then
      perform public.pengerjaan_tolak('PASSED_IN_FORCE');
    else
      perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED');
    end if;
  end if;
  if p_setuju then perform public.maintenance_jaga_sesi(r.session_id); end if;   -- A2b: a grant only
  v_status := case when p_setuju then 'APPROVED' else 'DECLINED' end;
  update public.attempt_requests
     set status = v_status, decided_by_person_id = v_actor, decided_at = now(), decision_reason = v_alasan
   where id = r.id;
  perform public.audit_write(case when p_setuju then 'attempt_request.approved' else 'attempt_request.declined' end,
    'attempt_requests', r.id::text, r.institution_id,
    jsonb_build_object('request_id', r.id, 'session_id', r.session_id, 'person_id', r.person_id,
                       'assessment_assignment_id', r.assessment_assignment_id, 'requested_by', r.requested_by_person_id,
                       'reason', v_alasan, 'actor', v_actor,
                       'from', jsonb_build_object('status', 'PENDING'), 'to', jsonb_build_object('status', v_status)));
  return jsonb_build_object('ok', true, 'id', r.id, 'status', v_status);
end $function$;
-- Sharon 322-G1: its base grant (20270114100000), authenticated only; service_role revoked by name, so a project's
-- default privileges cannot leave it there
revoke all on function public.putuskan_percobaan(uuid, boolean, text) from public, anon, service_role;
grant execute on function public.putuskan_percobaan(uuid, boolean, text) to authenticated;

-- percobaan_antrean: pg_get_functiondef at the base head (20270123130000), with one filter added; same signature
CREATE OR REPLACE FUNCTION public.percobaan_antrean(p_institution uuid)
 RETURNS TABLE(id uuid, person_id uuid, nama text, kelas_id uuid, kelas text, assessment_assignment_id uuid, judul text, mode assessment_mode, diminta_oleh uuid, nama_peminta text, diminta_pada timestamp with time zone, alasan text, percobaan_terpakai integer, batas_percobaan integer, milik_sendiri boolean, kursus text, hasil_terakhir numeric, target numeric, gerbang boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_me uuid := public.current_person_id();
begin
  if v_me is null then perform public.pengerjaan_tolak('ATTEMPT_DECISION_NOT_ALLOWED'); end if;
  return query
    select r.id, r.person_id, p.display_name, n.id, n.name, r.assessment_assignment_id, d.title, d.mode,
           r.requested_by_person_id, q.display_name, r.requested_at, r.reason,
           public.percobaan_terpakai(r.person_id, r.assessment_assignment_id), d.attempt_limit::integer,
           r.requested_by_person_id = v_me,
           (select c.title from public.plp_releases pr join public.courses c on c.id = pr.course_id where pr.id = s.plp_release_id),
           -- the last result and its target only for a reader who may see this learner's results (a head of department;
           -- a school admin decides without them: 20260924100000, an administrator is not an examiner)
           case when public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id))
                -- Z (Bob's ruling on Sharon's Z1 pre-existing item): the result in force (D11), not the newest computed_at
                then (select ar.mastery from public.assessment_results ar where ar.id = public.hasil_terkini_id(s.id)) end,
           case when public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id)) then s.pass_mark end,
           -- Z K-01 (Bob's Q2): that same last result's must-be-right gate, under the same condition, so a learner who
           -- missed one is never read as reached beside a figure above the target
           case when public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id))
                then (select ar.safety_gate_passed from public.assessment_results ar where ar.id = public.hasil_terkini_id(s.id)) end
      from public.attempt_requests r
      join public.assessment_sessions s on s.id = r.session_id
      join public.persons p on p.id = r.person_id
      join public.persons q on q.id = r.requested_by_person_id
      join public.assessment_definitions d on d.id = s.assessment_definition_id
      left join public.org_nodes n on n.id = coalesce(s.class_node_id, s.cohort_node_id)
     where r.institution_id = p_institution and r.status = 'PENDING'
       and public.boleh_putuskan_percobaan(r.session_id)
       -- ADDED IN 20270128190000 (AR-C L-166; Sharon round 3 (b)): a request whose learner has passed since has lapsed
       -- and leaves the queue (derived: back once the pass is set aside or corrected to a fail)
       and not public.lulus_berlaku(r.person_id, (select aa.learning_assignment_id from public.assessment_assignments aa where aa.id = r.assessment_assignment_id))
     order by r.requested_at, r.id;
end $function$;
revoke all on function public.percobaan_antrean(uuid) from public, anon;
grant execute on function public.percobaan_antrean(uuid) to authenticated;

-- daftar_pengerjaan: pg_get_functiondef at the base head (20270128170000, 320), with its inline grant test replaced by
-- the one helper, and one trailing result column (so dropped and created, grants restated): lulus_berlaku, whether the
-- learner's certifying counted pass is in force, only to a reader with CAN_VIEW_LEARNER_RESULT over the class, null to
-- anyone else (Sharon D322-1: a school admin manages sittings but is not an examiner). tindakanUntuk offers «minta» only
-- when it is false; Daisy's kesempatan.gugur_lulus reads it
drop function public.daftar_pengerjaan(uuid, uuid);
CREATE OR REPLACE FUNCTION public.daftar_pengerjaan(p_kelas uuid, p_assessment_assignment uuid)
 RETURNS TABLE(person_id uuid, nama text, sesi_id uuid, jumlah_sesi integer, keadaan text, status session_status, mulai timestamp with time zone, tenggat timestamp with time zone, sisa_detik integer, diperpanjang integer, ditahan_sejak timestamp with time zone, sisa_ditahan_detik integer, murid_aktif boolean, berakhir_pada timestamp with time zone, dihitung boolean, percobaan_terpakai integer, batas_percobaan integer, percobaan_diizinkan boolean, izin_belum_dipakai boolean, permintaan_id uuid, permintaan_status text, permintaan_pada timestamp with time zone, permintaan_alasan text, permintaan_oleh_saya boolean, keputusan_pada timestamp with time zone, keputusan_alasan text, mode_asesmen text, lanjut_diminta_pada timestamp with time zone, izin_berlaku_sampai timestamp with time zone, percobaan_ke integer, berbatas_waktu boolean, lulus_berlaku boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_me uuid := public.current_person_id(); aa public.assessment_assignments; v_batas integer;
begin
  select * into aa from public.assessment_assignments x where x.id = p_assessment_assignment;
  if v_me is null or aa.id is null
     or not exists (select 1 from public.org_nodes n where n.id = p_kelas and (n.id = aa.node_id or n.jalur @> array[aa.node_id]))
     or exists (select 1 from public.learning_assignments la where la.id = aa.learning_assignment_id and public.release_is_professional(la.plp_release_id))
     or not public.can_on_node('CAN_MANAGE_SITTINGS', p_kelas) then
    perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED');
  end if;
  select d.attempt_limit into v_batas from public.assessment_definitions d where d.id = aa.assessment_definition_id;
  return query
    with murid as (
      select e.person_id as pid from public.memberships m join public.enrollments e on e.id = m.enrollment_id
       where m.node_id = p_kelas and m.valid_to is null and e.status = 'ACTIVE'
      union
      select s.person_id from public.assessment_sessions s
       where s.assessment_assignment_id = aa.id and coalesce(s.class_node_id, s.cohort_node_id) = p_kelas
    )
    select m.pid, p.display_name, s.id,
           (select count(*)::integer from public.assessment_sessions x where x.person_id = m.pid and x.assessment_assignment_id = aa.id
               and coalesce(x.class_node_id, x.cohort_node_id) = p_kelas),
           case when s.id is null then 'NOT_STARTED'
                when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and s.frozen_at is not null and s.unfrozen_at is null then 'FROZEN'
                when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and public.pengerjaan_dilindungi(s.id) then 'HELD_STOP'
                when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and t.tenggat is not null and t.tenggat <= now() then 'ENDED_BY_DEADLINE'
                when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') then 'OPEN'
                when s.closure_kind = 'TEACHER_SCORED' then 'ENDED_SCORED'
                when s.closure_kind = 'TEACHER_NOT_COUNTED' then 'ENDED_NOT_COUNTED'
                when s.closure_kind in ('DEADLINE', 'WINDOW_CLOSED') then 'ENDED_BY_DEADLINE'
                when s.status in ('SUBMITTED', 'FINALIZED') then 'HANDED_IN'
                when s.status = 'EXPIRED' then 'EXPIRED_UNSCORED'
                when s.status = 'TERMINATED' and s.termination_cause = 'ADMINISTRATIVE_TERMINATION' then 'ENDED_WITH_ASSIGNMENT'
                else 'ENDED_OTHER' end,
           s.status, coalesce(s.started_at, s.created_at), t.tenggat,
           case when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and not (s.frozen_at is not null and s.unfrozen_at is null) and t.tenggat is not null
                then greatest(0, floor(extract(epoch from (t.tenggat - now())))::integer) end,
           s.deadline_extended_count::integer,
           case when s.frozen_at is not null and s.unfrozen_at is null then s.frozen_at end,
           case when s.frozen_at is not null and s.unfrozen_at is null then s.frozen_remaining_seconds end,
           not public.orang_ditangguhkan(m.pid),
           case when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') then null
                else coalesce(s.closure_at, s.finalized_at, s.submitted_at) end,
           case when s.id is null then null
                else coalesce(s.termination_cause::text, '') not in ('INSTITUTIONAL_REVOCATION', 'ADMINISTRATIVE_TERMINATION')
                     and not public.sesi_disisihkan_bagi_saya(s.id) end,   -- AR-B L-134 (F1): set aside by a review, never why
           public.percobaan_terpakai(m.pid, aa.id), v_batas,
           s.attempt_request_id is not null,
           -- AR-C L-163 (Bob 07:06Z): an open sitting's own state wins; the granted attempt waits unused, but the row
           -- reads «not started» again only when no sitting of the learner's is open
           coalesce(s.status not in ('CREATED', 'IN_PROGRESS', 'PAUSED'), true)
           -- RESTATED IN 20270128190000 (Sharon 08:15Z (3)): the one unused-grant predicate, not a copy of it
           and public.izin_belum_dipakai(m.pid, aa.id),
           q.id, q.status, q.requested_at, q.reason, q.requested_by_person_id = v_me, q.decided_at, q.decision_reason,
           -- A3 (the screens): the sitting's mode; while it is open, the learner's request and the newest permission if it is
           -- still unused and inside its 10 minutes (an expired one returns the row to its plain state, Daisy §1)
           s.mode::text,
           case when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') then s.lanjut_diminta_pada end,
           case when s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') then
             (select case when z.dipakai_pada is null and z.berlaku_sampai > now() then z.berlaku_sampai end
                from public.pengerjaan_izin_lanjut z where z.session_id = s.id and z.person_id = s.person_id
               order by z.dibuat_pada desc, z.id desc limit 1) end,
           -- D2-R (R-f): the shown sitting's attempt ordinal, fixed when it started
           s.percobaan_ke::integer,
           -- AR-C row 4, L-119 (Sharon's Q2.2, 04:42Z): whether the sitting is TIMED, from the deadline set at open; an
           -- untimed sitting still has a tenggat (the schedule's close), so the page never infers this from it
           case when s.id is null then null else s.authoritative_deadline is not null end,
           -- ADDED IN 20270128190000 (AR-C L-166, Sharon D322-1): the pass in force, to an examiner only
           case when public.can_on_node('CAN_VIEW_LEARNER_RESULT', p_kelas) then public.lulus_berlaku(m.pid, aa.learning_assignment_id) end
      from murid m
      join public.persons p on p.id = m.pid
      left join lateral (select x.* from public.assessment_sessions x
                          where x.person_id = m.pid and x.assessment_assignment_id = aa.id
                            and coalesce(x.class_node_id, x.cohort_node_id) = p_kelas
                          -- the latest; at one instant, the open one, then the granted one
                          order by x.created_at desc, (x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED')) desc,
                                   (x.attempt_request_id is not null) desc, x.id desc limit 1) s on true
      left join lateral (select public.pengerjaan_tenggat_efektif(s.id) as tenggat) t on true
      left join lateral (select g.* from public.attempt_requests g
                          where g.person_id = m.pid and g.assessment_assignment_id = aa.id
                          order by g.requested_at desc, g.id desc limit 1) q on true
     order by p.display_name, m.pid;
end
$function$;
-- Sharon 322-G1: its base grant (20270121210000), authenticated only; service_role revoked by name, as above
revoke all on function public.minta_percobaan(uuid, text) from public, anon, service_role;
grant execute on function public.minta_percobaan(uuid, text) to authenticated;
revoke all on function public.daftar_pengerjaan(uuid, uuid) from public, anon;
grant execute on function public.daftar_pengerjaan(uuid, uuid) to authenticated, service_role;
-- the registry's note says what the list now carries, and its gate (D322-1)
update public.client_rpc_registry
   set note = note || ' AR-C L-166 (322): lulus_berlaku, whether a certifying counted pass is in force, only to a reader with CAN_VIEW_LEARNER_RESULT over the class, null otherwise (D322-1).'
 where function_name = 'daftar_pengerjaan' and note not like '%D322-1%';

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
  if position('g.decided_at <= r.computed_at' in (select prosrc from pg_proc where oid = 'public.izin_belum_dipakai(uuid,uuid)'::regprocedure)) = 0
     or position('public.lulus_berlaku(p_person, aa.learning_assignment_id)' in (select prosrc from pg_proc where oid = 'public.izin_belum_dipakai(uuid,uuid)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: izin_belum_dipakai counts a grant decided before the result in force (Sharon 08:15Z (1))';
  end if;
  if position('public.lulus_berlaku(s.person_id, s.learning_assignment_id)' in (select prosrc from pg_proc where oid = 'public.minta_percobaan(uuid,text)'::regprocedure)) = 0
     or position('PASSED_IN_FORCE' in (select prosrc from pg_proc where oid = 'public.minta_percobaan(uuid,text)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: minta_percobaan does not refuse after a pass (Sharon 08:15Z (2))';
  end if;
  if position('public.izin_belum_dipakai(m.pid, aa.id)' in (select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid,uuid)'::regprocedure)) = 0
     or position('g.status = ''APPROVED''' in (select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid,uuid)'::regprocedure)) > 0 then
    raise exception 'AR-C L-166: daftar_pengerjaan keeps its own grant test instead of the one helper (Sharon 08:15Z (3))';
  end if;
  if position('public.lulus_berlaku(r.person_id, v_la)' in (select prosrc from pg_proc where oid = 'public.putuskan_percobaan(uuid,boolean,text)'::regprocedure)) = 0
     or position('PASSED_IN_FORCE' in (select prosrc from pg_proc where oid = 'public.putuskan_percobaan(uuid,boolean,text)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: putuskan_percobaan grants after a pass (the finding accepted 08:27Z)';
  end if;
  if position('CAN_VIEW_LEARNER_RESULT' in (select prosrc from pg_proc where oid = 'public.minta_percobaan(uuid,text)'::regprocedure)) = 0
     or position('CAN_VIEW_LEARNER_RESULT' in (select prosrc from pg_proc where oid = 'public.putuskan_percobaan(uuid,boolean,text)'::regprocedure)) = 0
     or position('can_on_node(''CAN_VIEW_LEARNER_RESULT'', p_kelas) then public.lulus_berlaku(m.pid, aa.learning_assignment_id)' in (select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid,uuid)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: a pass is disclosed to a reader without CAN_VIEW_LEARNER_RESULT (D322-1)';
  end if;
  if position('''PASSED_IN_FORCE''' in (select prosrc from pg_proc where oid = 'public.pengerjaan_tolak(text)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: pengerjaan_tolak has no message for PASSED_IN_FORCE';
  end if;
  if has_function_privilege('authenticated', 'public.pengerjaan_tolak(text)', 'execute') then
    raise exception 'AR-C L-166: pengerjaan_tolak became client-callable (ADR-0021)';
  end if;
  if position('and not public.lulus_berlaku(r.person_id' in (select prosrc from pg_proc where oid = 'public.percobaan_antrean(uuid)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: the approver''s queue keeps a request whose learner has passed (Sharon round 3 (b))';
  end if;
  if position('if p_setuju then
    select aa.learning_assignment_id' in (select prosrc from pg_proc where oid = 'public.putuskan_percobaan(uuid,boolean,text)'::regprocedure)) > 0 then
    raise exception 'AR-C L-166: putuskan_percobaan still lets a lapsed request be declined (Sharon round 3 (b))';
  end if;
  if has_function_privilege('service_role', 'public.minta_percobaan(uuid,text)', 'execute')
     or has_function_privilege('service_role', 'public.putuskan_percobaan(uuid,boolean,text)', 'execute') then
    raise exception 'AR-C L-166: minta_percobaan or putuskan_percobaan granted to service_role (Sharon 322-G1; their bases are authenticated only)';
  end if;
  if position('d.mode = ''POST_TEST''' in (select prosrc from pg_proc where oid = 'public.izin_belum_dipakai(uuid,uuid)'::regprocedure)) = 0 then
    raise exception 'AR-C L-166: the pass bound reaches another mode''s grant (Sharon Q-322-1)';
  end if;
  if not has_function_privilege('authenticated', 'public.percobaan_antrean(uuid)', 'execute')
     or has_function_privilege('anon', 'public.percobaan_antrean(uuid)', 'execute') then
    raise exception 'AR-C L-166: percobaan_antrean grants changed (ADR-0021)';
  end if;
  if not has_function_privilege('authenticated', 'public.putuskan_percobaan(uuid,boolean,text)', 'execute')
     or has_function_privilege('anon', 'public.putuskan_percobaan(uuid,boolean,text)', 'execute') then
    raise exception 'AR-C L-166: putuskan_percobaan grants changed (ADR-0021)';
  end if;
  if not has_function_privilege('authenticated', 'public.minta_percobaan(uuid,text)', 'execute')
     or has_function_privilege('anon', 'public.minta_percobaan(uuid,text)', 'execute')
     or not has_function_privilege('authenticated', 'public.daftar_pengerjaan(uuid,uuid)', 'execute')
     or has_function_privilege('anon', 'public.daftar_pengerjaan(uuid,uuid)', 'execute') then
    raise exception 'AR-C L-166: minta_percobaan or daftar_pengerjaan grants changed (ADR-0021)';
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
