-- AR-79 · AR-B L-134 (Sharon's pre-review B3; her ruling «revised (a)», ARB-PREBUILD addendum 06:10Z, binding):
-- THE TEACHER READS AGREE ON AN OVERRIDE. A sitting set aside by an integrity review (a row in
-- evidence_class_overrides) reads «not countable» to every teacher read, and to the learner's own, with no reason,
-- reviewer, class or review mentioned. Whoever may review it (boleh_koreksi_sesi: CAN_REVIEW_INTEGRITY over the
-- sitting's place, or the platform for a professional sitting) still reads it whole.
--
--   (i)   the bar: every teacher read agrees on «not countable», reading differently from the teacher's own NOT_COUNTED
--   (ii)  the raw evidence_class column is NOT revoked (it never changes on an override; COLGRANT-S01 stays); the
--         predicate is «an override exists on this sitting», never effective_evidence_class (analytics-only)
--   (iii) F14: teacher_question_evidence skips overridden sittings for a reader who may not review them
--   (iv)  F15, the public check's DITINJAU, is permitted and recorded (CI-1's design: no reason, no score)
--
-- One helper decides; P1, F1, F2, F4 and F14 ask it. It is internal: no client executes it.

create or replace function public.sesi_disisihkan_bagi_saya(p_session uuid)
returns boolean
language sql
stable security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.evidence_class_overrides o where o.session_id = p_session)
     and not public.boleh_koreksi_sesi(p_session)
$$;
comment on function public.sesi_disisihkan_bagi_saya(uuid) is
  'AR-B L-134: true when an integrity review set this sitting aside and the caller may not review it. Never says why.';
revoke all on function public.sesi_disisihkan_bagi_saya(uuid) from public, anon, authenticated;

-- P1: the raw result row of a sitting set aside is not readable to a reader who may not review it
create or replace function public.assessment_result_readable(p_session uuid)
 returns boolean
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare v_node uuid;
begin
  if p_session is null then return false; end if;
  select s.class_node_id into v_node from public.assessment_sessions s where s.id = p_session;
  if v_node is null then return false; end if;
  if public.sesi_disisihkan_bagi_saya(p_session) then return false; end if;   -- AR-B L-134 (P1)
  return public.can_on_node('CAN_VIEW_LEARNER_RESULT', v_node);
exception when others then return false;
end $function$;

-- F1: the teacher's list
CREATE OR REPLACE FUNCTION public.daftar_pengerjaan(p_kelas uuid, p_assessment_assignment uuid)
 RETURNS TABLE(person_id uuid, nama text, sesi_id uuid, jumlah_sesi integer, keadaan text, status session_status, mulai timestamp with time zone, tenggat timestamp with time zone, sisa_detik integer, diperpanjang integer, ditahan_sejak timestamp with time zone, sisa_ditahan_detik integer, murid_aktif boolean, berakhir_pada timestamp with time zone, dihitung boolean, percobaan_terpakai integer, batas_percobaan integer, percobaan_diizinkan boolean, izin_belum_dipakai boolean, permintaan_id uuid, permintaan_status text, permintaan_pada timestamp with time zone, permintaan_alasan text, permintaan_oleh_saya boolean, keputusan_pada timestamp with time zone, keputusan_alasan text, mode_asesmen text, lanjut_diminta_pada timestamp with time zone, izin_berlaku_sampai timestamp with time zone, percobaan_ke integer)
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
           exists (select 1 from public.attempt_requests g where g.person_id = m.pid
                     and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(aa.id))
                     and g.status = 'APPROVED'
                     and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id)),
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
           s.percobaan_ke::integer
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

-- F2: the learner's own read
CREATE OR REPLACE FUNCTION public.pengerjaan_saya(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare s public.assessment_sessions;
begin
  select * into s from public.assessment_sessions where id = p_session;
  if s.id is null or s.person_id is distinct from public.current_person_id() then
    perform public.pengerjaan_tolak('SITTING_NOT_ALLOWED');
  end if;
  return jsonb_build_object(
    'status', s.status,
    'ditahan', s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED')   -- D1-3: a stale mark holds nothing
               and ((s.frozen_at is not null and s.unfrozen_at is null) or public.pengerjaan_dilindungi(s.id)),
    'dilepas_henti', public.pengerjaan_dilepas_henti(s),   -- A2a, THE PLAN item 3
    'dilanjutkan', s.unfrozen_at is not null and s.status in ('CREATED', 'IN_PROGRESS', 'PAUSED'),
    'penutupan', case when s.closure_kind in ('DEADLINE', 'WINDOW_CLOSED') then 'DEADLINE'
                      when s.closure_kind is not null then s.closure_kind
                      when s.status = 'TERMINATED' and s.termination_cause = 'ADMINISTRATIVE_TERMINATION' then 'ASSIGNMENT_ENDED'
                      when s.status = 'TERMINATED' then 'OTHER' end,
    'dihitung', coalesce(s.termination_cause::text, '') not in ('INSTITUTIONAL_REVOCATION', 'ADMINISTRATIVE_TERMINATION')
                and not public.sesi_disisihkan_bagi_saya(s.id),   -- AR-B L-134 (F2): the learner's read agrees; the referral process tells why
    'tenggat', public.pengerjaan_tenggat_efektif(s.id),
    'diperpanjang', s.deadline_extended_count,
    'percobaan_diizinkan', s.attempt_request_id is not null,
    -- A3 (the screens): whether THIS verified session controls the sitting (no controller yet: the first writer claims
    -- it, A3 D6), whether a recovery needs a teacher (an Uji Penguasaan, D7), and whether this generation came by a
    -- teacher's permission (Daisy §2.3's quiet line)
    'di_sesi_ini', s.pengendali_sesi is null or s.pengendali_sesi = public.sesi_saya(),
    'perlu_izin', s.mode = 'POST_TEST',
    'izin_dipakai', exists (select 1 from public.pengerjaan_izin_lanjut z
                             where z.session_id = s.id and z.dipakai_generasi = s.generasi));
end $function$;

-- F4: the result chain
CREATE OR REPLACE FUNCTION public.riwayat_hasil_sesi(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if not public.boleh_atas_sesi(p_session, 'CAN_VIEW_LEARNER_RESULT') then perform public.koreksi_tolak('RESULT_NOT_VISIBLE'); end if;
  -- AR-B L-134 (F4): a sitting set aside by an integrity review has no result chain for a reader who may not review it
  if public.sesi_disisihkan_bagi_saya(p_session) then perform public.koreksi_tolak('RESULT_NOT_VISIBLE'); end if;
  return jsonb_build_object('sesi', p_session, 'terkini', public.hasil_terkini_id(p_session), 'rantai', coalesce((
    with recursive rantai as (
      select r.*, 1 as n from public.assessment_results r where r.session_id = p_session and r.supersedes_result_id is null
      union all
      select r.*, rantai.n + 1 from public.assessment_results r join rantai on r.supersedes_result_id = rantai.id where rantai.n < 64)
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
             'hasil', x.id, 'urutan', x.n, 'pada', x.computed_at, 'penguasaan', x.mastery, 'gerbang_keselamatan', x.safety_gate_passed,
             'jenis', case when x.supersedes_result_id is null then 'SEALED' when b.result_id is not null then 'KEY_CORRECTED' else 'RECALCULATED' end,
             'alasan', case when b.result_id is not null then k.reason else x.recomputation_reason end,
             'koreksi', b.key_correction_id, 'diajukan_oleh', k.proposed_by_person_id, 'ditegaskan_oleh', k.decided_by_person_id,
             'kini', x.id = public.hasil_terkini_id(p_session))) order by x.n)
      from rantai x left join public.assessment_result_bases b on b.result_id = x.id left join public.key_corrections k on k.id = b.key_correction_id),
    '[]'::jsonb));
end $function$;

-- F14: the teacher's question evidence
CREATE OR REPLACE FUNCTION public.teacher_question_evidence(p_assignment uuid, p_class uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_aa record; v_out jsonb;
begin
  if public.current_person_id() is null or p_assignment is null or p_class is null then
    raise exception using errcode = '42501', message = 'question-level class evidence is for the class''s teacher';
  end if;
  select aa.id, aa.node_id, aa.institution_id into v_aa
    from public.assessment_assignments aa where aa.id = p_assignment;
  -- the assignment was set for THIS class, and the reader teaches it
  if v_aa.id is null or v_aa.node_id <> p_class or not exists (
       select 1 from public.role_assignments ra join public.org_nodes n on n.id = p_class
        where ra.person_id = public.current_person_id() and ra.role = 'EDUCATOR'
          and ra.revoked_at is null and now() >= ra.valid_from and now() < ra.valid_until
          and ra.scope_node_id is not null and n.jalur @> array[ra.scope_node_id]) then
    raise exception using errcode = '42501', message = 'question-level class evidence is for the class''s teacher';
  end if;
  -- D-069(b) (C-12): in a professional-learning place the answers are the participant's own. Its facilitator reads
  -- enrolment, progress, completion and the result in the professional-learning record, never answers question by
  -- question; fail closed, so a place that is not plainly academic is refused the same way.
  if not exists (select 1 from public.org_nodes n where n.id = p_class and n.learning_context = 'ACADEMIC') then
    raise exception using errcode = '42501', message = 'question-level class evidence is for the class''s teacher';
  end if;

  with sit as (            -- the class's sittings of this assignment that were handed in
    select s.id, s.person_id
      from public.assessment_sessions s
     where s.assessment_assignment_id = p_assignment
       and s.class_node_id = p_class
       and s.institution_id = v_aa.institution_id
       and s.status in ('SUBMITTED', 'FINALIZED')
       and not public.sesi_disisihkan_bagi_saya(s.id)   -- AR-B L-134 (F14, Sharon (iii)): the teacher's counts agree with the official ones
  ),
  kunci as (               -- F-1 (O41-21): the key in force for these sittings, where a governed correction recorded one
    select k.session_id, k.item_id, k.kunci, k.pada from sit st cross join lateral public.kunci_berlaku_sesi(st.id) k
  ),
  jawab as (               -- each sitting's final answer to each question it presented
    select st.person_id, p.item_id, p.position, f.value,
           case when f.value is null then null else public.nilai_jawaban_berlaku(st.id, p.item_id, f.value) end as nilai,
           kk.kunci, kk.pada
      from sit st
      join public.presented_items p on p.session_id = st.id
      left join lateral (select r.value from public.responses r
                          where r.presented_item_id = p.id and r.is_final
                          order by r.client_seq desc nulls last limit 1) f on true
      left join kunci kk on kk.session_id = st.id and kk.item_id = p.item_id
  ),
  soal as (
    select j.item_id,
           min(j.position) as urutan,
           count(*) filter (where j.value is not null) as menjawab,
           count(*) filter (where j.nilai >= 1) as tepat,
           count(*) as disajikan,
           nullif((jsonb_agg(to_jsonb(j.kunci) order by j.pada desc) filter (where j.kunci is not null)) -> 0,
                  to_jsonb(public.soal_kunci(j.item_id))) as kunci   -- the key in force, where it is not the sealed one
      from jawab j group by j.item_id
  )
  select jsonb_build_object(
    'sittings', (select count(*) from sit),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'item_id', q.item_id,
               'stem', i.stem,
               'stimulus', i.stimulus,
               -- F1-R1b (Sharon §3a.1; Daisy §6a): a wrong option, by the key in force, not linked to a misconception
               -- F1-R1b, Daisy (12 Nov): an answer in this view landed on a wrong option not linked to a misunderstanding
               'ada_tak_terkait', exists (select 1 from jawab j2
                                             join public.item_options o2 on o2.item_id = j2.item_id and o2.label = any (public.pilihan_dipilih(j2.value))
                                            where j2.item_id = q.item_id and j2.value is not null and coalesce(j2.nilai, 0) < 1
                                              and o2.misconception_code is null),
               'options', (select coalesce(jsonb_agg(jsonb_build_object('label', o.label, 'body', o.body, 'is_key', coalesce(q.kunci ? o.label, o.is_correct))
                                                      || case when q.kunci is null then '{}'::jsonb else jsonb_build_object('was_key', o.is_correct) end
                                                     order by o.label), '[]'::jsonb)
                             from public.item_options o where o.item_id = q.item_id),
               'presented', q.disajikan, 'answered', q.menjawab, 'right', q.tepat)
             || case when q.kunci is null then '{}'::jsonb else jsonb_build_object('key_corrected', true) end
             order by q.urutan, q.item_id)
        from soal q join public.items i on i.id = q.item_id), '[]'::jsonb),
    'learners', coalesce((
      select jsonb_agg(jsonb_build_object(
               'person_id', l.person_id, 'name', pr.display_name,
               'answers', l.answers) order by pr.display_name, l.person_id)
        from (select j.person_id,
                     jsonb_agg(jsonb_build_object('item_id', j.item_id,
                                                  -- Z D-1: the single answer as before (null for a multi-answer, never
                                                  -- its JSON text); every chosen label in chosen_all
                                                  'chosen', public.pilihan_tunggal(j.value),
                                                  'chosen_all', to_jsonb(public.pilihan_dipilih(j.value)),
                                                  'right', coalesce(j.nilai >= 1, false))
                               order by j.position) as answers
                from jawab j group by j.person_id) l
        join public.persons pr on pr.id = l.person_id), '[]'::jsonb))
  into v_out;
  return v_out;
end $function$;

-- ADR-0021: EXECUTE is granted to PUBLIC by default on every function (re)created here; each keeps only its explicit
-- grants (authenticated and service_role, as before); the helper has none for any client
revoke execute on function public.assessment_result_readable(uuid) from public;
revoke execute on function public.daftar_pengerjaan(uuid, uuid) from public;
revoke execute on function public.pengerjaan_saya(uuid) from public;
revoke execute on function public.riwayat_hasil_sesi(uuid) from public;
revoke execute on function public.teacher_question_evidence(uuid, uuid) from public;
revoke execute on function public.sesi_disisihkan_bagi_saya(uuid) from public;

-- verification: the helper is no client's to call, and each of the five reads asks it
do $$
declare v_fn text;
begin
  if has_function_privilege('authenticated', 'public.sesi_disisihkan_bagi_saya(uuid)', 'execute')
     or has_function_privilege('anon', 'public.sesi_disisihkan_bagi_saya(uuid)', 'execute') then
    raise exception 'L-134: a client may execute sesi_disisihkan_bagi_saya';
  end if;
  foreach v_fn in array array['assessment_result_readable', 'daftar_pengerjaan', 'pengerjaan_saya', 'riwayat_hasil_sesi', 'teacher_question_evidence'] loop
    if not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = v_fn
                     and p.prosrc like '%sesi_disisihkan_bagi_saya%') then
      raise exception 'L-134: % does not ask sesi_disisihkan_bagi_saya', v_fn;
    end if;
    if not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = v_fn
                     and has_function_privilege('authenticated', p.oid, 'execute')) then
      raise exception 'L-134: % lost its grant to authenticated', v_fn;
    end if;
  end loop;
end $$;
