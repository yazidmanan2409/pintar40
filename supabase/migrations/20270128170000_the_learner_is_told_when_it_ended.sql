-- ---------------------------------------------------------------------------
-- AR-79 · AR-C row 4, L-63 («how this sitting ends»; ARC-KATA §6): the learner is told WHEN a sitting ended.
--
--   * pengerjaan_saya (the learner's own read of a sitting: how it stands and how it ended, never why, never who) gains
--     'berakhir_pada' = assessment_sessions.closure_at, the instant the closure was recorded (written with closure_kind,
--     20270114100000; required by assessment_sessions_closure_shape for every closure kind). Sharon's ruling (a) on Q1
--     (1 Dec 04:29Z); (b) finalized_at, the scoring time, refused.
--   * and 'zona' = institutions.zona_waktu of the sitting's own school (assessment_sessions.institution_id; WIB, WITA or
--     WIT), so that time is written on the school's clock, never a hard-coded WIB (L-121).
--   * NEVER closure_by_person_id or closure_reason: the learner is told how, never why (20270114100000:118-119).
--   * L-163 (Bob, 1 Dec 07:06Z; Sharon MET 07:14Z): daftar_pengerjaan's izin_belum_dipakai is true only while no sitting
--     of the learner's is open, so an open sitting's own state wins over an approved attempt not yet used.
--   * The body is pg_get_functiondef at the base head (restated by 20270128140000, which asks sesi_disisihkan_bagi_saya,
--     AR-B L-134 F2), with the one key added. Same signature and return type: create or replace.
--   * ADR-0021: (re)creating a function grants EXECUTE to PUBLIC; the explicit grant is restored and asserted below.
--   * daftar_pengerjaan (the teacher's list) gains a last column 'berbatas_waktu' = authoritative_deadline is not null
--     (set at open), so «Tambah waktu» is offered only on a timed sitting and an untimed one says «Tanpa batas waktu»
--     (L-119; Sharon's Q2.2, 04:42Z: the page-side inference from tenggat is refused, since an untimed sitting's tenggat is
--     the schedule's close). Its body is pg_get_functiondef at the base head (restated by 20270128140000, which asks
--     sesi_disisihkan_bagi_saya, AR-B L-134 F1) with the one column added; a new return type, so drop and create; its
--     grants (authenticated and service_role) are restated, the revoke from PUBLIC asserted.
--   * AR-C row 3 (Sharon 10:57Z (1), C-R3-G1): pengerjaan_saya also gains 'berbatas_waktu' = authoritative_deadline is not
--     null, the same test daftar_pengerjaan's column makes, so the player, the home and the panel apply the
--     deadline-to-close window to a TIMED sitting only. Amended in place.
--   * DDL and grants only; writes no data.
-- ---------------------------------------------------------------------------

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
    -- AR-C row 4, L-63 (Sharon's ruling (a), 04:29Z): WHEN the sitting ended (closure_at, written with closure_kind),
    -- so the result can say «diakhiri oleh guru Anda pada {waktu}»; never the scoring time, never who or why
    'berakhir_pada', s.closure_at,
    -- L-121: the sitting's school's own zone, so {waktu} is said on that school's clock
    'zona', (select i.zona_waktu from public.institutions i where i.id = s.institution_id),
    'tenggat', public.pengerjaan_tenggat_efektif(s.id),
    -- AR-C row 3, Sharon 10:57Z (1): whether the sitting is TIMED (set at open), as daftar_pengerjaan's berbatas_waktu; an
    -- untimed sitting's tenggat is the schedule's close, so the deadline-to-close window is never inferred from it
    'berbatas_waktu', s.authoritative_deadline is not null,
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

revoke all on function public.pengerjaan_saya(uuid) from public, anon, authenticated;
grant execute on function public.pengerjaan_saya(uuid) to authenticated;

-- L-119: the teacher's list says whether a sitting is timed (a new last column: drop and create)
DROP FUNCTION public.daftar_pengerjaan(uuid, uuid);
CREATE FUNCTION public.daftar_pengerjaan(p_kelas uuid, p_assessment_assignment uuid)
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
           and exists (select 1 from public.attempt_requests g where g.person_id = m.pid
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

revoke all on function public.daftar_pengerjaan(uuid, uuid) from public, anon, authenticated;
grant execute on function public.daftar_pengerjaan(uuid, uuid) to authenticated, service_role;

do $$
declare v_src text := (select prosrc from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure);
begin
  if v_src !~ 'sesi_disisihkan_bagi_saya\(s\.id\)' then
    raise exception 'AR-C row 4: pengerjaan_saya no longer asks sesi_disisihkan_bagi_saya (L-134)';
  end if;
  if v_src !~ '''berakhir_pada'', s\.closure_at' then
    raise exception 'AR-C row 4: pengerjaan_saya does not say when the sitting ended (closure_at)';
  end if;
  if v_src !~ '''zona'', \(select i\.zona_waktu from public\.institutions i where i\.id = s\.institution_id\)' then
    raise exception 'AR-C row 4: pengerjaan_saya does not say the sitting''s school''s zone (L-121)';
  end if;
  if v_src !~ '''berbatas_waktu'', s\.authoritative_deadline is not null' then
    raise exception 'AR-C row 3: pengerjaan_saya does not say whether the sitting is timed (berbatas_waktu, Sharon 10:57Z)';
  end if;
  if v_src ~ '\mclosure_by_person_id\M' or v_src ~ '\mclosure_reason\M' then
    raise exception 'AR-C row 4: pengerjaan_saya names who or why a sitting ended';
  end if;
  if (select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure) !~ 'sesi_disisihkan_bagi_saya\(s\.id\)' then
    raise exception 'AR-C row 4: daftar_pengerjaan no longer asks sesi_disisihkan_bagi_saya (L-134)';
  end if;
  if (select prosrc from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure)
     !~ 'coalesce\(s\.status not in \(''CREATED'', ''IN_PROGRESS'', ''PAUSED''\), true\)\s+and exists \(select 1 from public\.attempt_requests g' then
    raise exception 'AR-C L-163: daftar_pengerjaan lets an approved attempt not yet used override an open sitting';
  end if;
  if pg_get_function_result('public.daftar_pengerjaan(uuid, uuid)'::regprocedure) !~ 'berbatas_waktu boolean\)?$' then
    raise exception 'AR-C row 4: daftar_pengerjaan does not say whether a sitting is timed (L-119)';
  end if;
  if not has_function_privilege('authenticated', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')
     or not has_function_privilege('service_role', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')
     or has_function_privilege('anon', 'public.daftar_pengerjaan(uuid, uuid)', 'execute')
     or exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.daftar_pengerjaan(uuid, uuid)'::regprocedure)) x
                 where x.grantee = 0) then
    raise exception 'AR-C row 4: daftar_pengerjaan''s grants are not authenticated and service_role only (ADR-0021)';
  end if;
  if not has_function_privilege('authenticated', 'public.pengerjaan_saya(uuid)', 'execute')
     or has_function_privilege('anon', 'public.pengerjaan_saya(uuid)', 'execute')
     or exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure)) x
                 where x.grantee = 0) then
    raise exception 'AR-C row 4: pengerjaan_saya''s grants are not authenticated only (ADR-0021)';
  end if;
end $$;
