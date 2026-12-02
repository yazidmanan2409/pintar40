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
--   * Sharon's 08:15Z terms, A PASS ENDS THE CYCLE: (1) izin_belum_dipakai counts a grant only if it was decided after
--     the in-force result's computed_at (hasil_murid_id of sesi_berlaku), so a grant made before a pass lapses; (2)
--     minta_percobaan refuses PASSED_IN_FORCE by the same lulus_berlaku; (3) daftar_pengerjaan reads the one helper.
--   * DDL and grants only; writes no data. ADR-0021: grants restated and asserted below.
-- ---------------------------------------------------------------------------

create or replace function public.izin_belum_dipakai(p_person uuid, p_assessment_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.attempt_requests g
                  where g.person_id = p_person
                    and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(p_assessment_assignment))
                    and g.status = 'APPROVED'
                    and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id)
                    -- Sharon 08:15Z (1): a pass ends the cycle. A grant counts only if it was decided after the result
                    -- in force of this assignment's own test was computed, so a grant made before a pass lapses
                    and g.decided_at > coalesce((
                          select r.computed_at
                            from public.assessment_assignments aa
                            join public.assessment_definitions d on d.id = aa.assessment_definition_id
                            join public.assessment_results r
                              on r.id = public.hasil_murid_id(public.sesi_berlaku(p_person, aa.learning_assignment_id, d.mode))
                           where aa.id = p_assessment_assignment and aa.learning_assignment_id is not null), '-infinity'))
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
  -- a learner whose Uji Penguasaan result in force is a certifying, counted pass (the same lulus_berlaku may_start asks)
  if s.learning_assignment_id is not null and s.mode = 'POST_TEST'
     and public.lulus_berlaku(s.person_id, s.learning_assignment_id) then
    perform public.pengerjaan_tolak('PASSED_IN_FORCE');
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

-- daftar_pengerjaan: pg_get_functiondef at the base head (20270128170000, 320), with its inline grant test replaced by
-- the one helper; same signature and result columns
CREATE OR REPLACE FUNCTION public.daftar_pengerjaan(p_kelas uuid, p_assessment_assignment uuid)
 RETURNS TABLE(person_id uuid, nama text, sesi_id uuid, jumlah_sesi integer, keadaan text, status session_status, mulai timestamp with time zone, tenggat timestamp with time zone, sisa_detik integer, diperpanjang integer, ditahan_sejak timestamp with time zone, sisa_ditahan_detik integer, murid_aktif boolean, berakhir_pada timestamp with time zone, dihitung boolean, percobaan_terpakai integer, batas_percobaan integer, percobaan_diizinkan boolean, izin_belum_dipakai boolean, permintaan_id uuid, permintaan_status text, permintaan_pada timestamp with time zone, permintaan_alasan text, permintaan_oleh_saya boolean, keputusan_pada timestamp with time zone, keputusan_alasan text, mode_asesmen text, lanjut_diminta_pada timestamp with time zone, izin_berlaku_sampai timestamp with time zone, percobaan_ke integer, berbatas_waktu boolean)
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
           case when s.id is null then null else s.authoritative_deadline is not null end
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
revoke all on function public.minta_percobaan(uuid, text) from public, anon;
grant execute on function public.minta_percobaan(uuid, text) to authenticated, service_role;
revoke all on function public.daftar_pengerjaan(uuid, uuid) from public, anon;
grant execute on function public.daftar_pengerjaan(uuid, uuid) to authenticated, service_role;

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
  if position('g.decided_at >' in (select prosrc from pg_proc where oid = 'public.izin_belum_dipakai(uuid,uuid)'::regprocedure)) = 0 then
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
