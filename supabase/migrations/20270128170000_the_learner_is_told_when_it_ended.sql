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
--   * The body is pg_get_functiondef at the base head (restated by 20270128140000, which asks sesi_disisihkan_bagi_saya,
--     AR-B L-134 F2), with the one key added. Same signature and return type: create or replace.
--   * ADR-0021: (re)creating a function grants EXECUTE to PUBLIC; the explicit grant is restored and asserted below.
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
  if v_src ~ '\mclosure_by_person_id\M' or v_src ~ '\mclosure_reason\M' then
    raise exception 'AR-C row 4: pengerjaan_saya names who or why a sitting ended';
  end if;
  if not has_function_privilege('authenticated', 'public.pengerjaan_saya(uuid)', 'execute')
     or has_function_privilege('anon', 'public.pengerjaan_saya(uuid)', 'execute')
     or exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure)) x
                 where x.grantee = 0) then
    raise exception 'AR-C row 4: pengerjaan_saya''s grants are not authenticated only (ADR-0021)';
  end if;
end $$;
