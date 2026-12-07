-- ---------------------------------------------------------------------------
-- AR-79 · AR-C row 5b (C-R5-1, Medium): A UJI PENGUASAAN THE RECORD DOES NOT COUNT SAYS SO, AND NOTHING ELSE.
--
-- Found by the row 5 probe: a sitting set aside by an integrity review (an OFFICIAL -> SYNTHETIC override, L-134) still
-- read «Belum lulus.» with a «Baca lagi» list on its learner's result page, because session_outcome returned its verdict.
-- Sharon APPROVED (D5B-1, D5B-2; Q1, Q2); Daisy's words in the app.
--
--   * session_outcome on a Uji Penguasaan (after the Pemetaan Awal's own return) gains 'keadaan':
--       TIDAK_DIHITUNG     the sitting is set aside for this reader (sesi_disisihkan_bagi_saya, 20270128140000), asked
--                          FIRST, since a set-aside sitting is also outside official_sessions;
--       TANPA_HASIL_RESMI  the sitting is not in official_sessions (PUBLIC_DEMO, PREVIEW, or a SYNTHETIC class) in a
--                          school that is not is_synthetic, read from institutions for the sitting's own school, the source
--                          derive_evidence_class uses (Sharon's ruling (a), 1 Dec 21:13Z: a school synthetic by
--                          declaration keeps its verdicts; S16 makes the flag an operator declaration);
--       RESMI              otherwise: the result exactly as before, plus the key.
--     The two new states carry EXACTLY {diagnostik: false, keadaan, percobaan_ke} (D5B-2).
--   * A Pemetaan Awal (PRE_TEST) is unchanged (Q1: on the ledger for AR-H).
--   * The body is pg_get_functiondef at the base head (20270124100000) with the branch and the one key added. Same
--     signature and return type: create or replace. ADR-0021: the grants are restated and asserted below.
--   * DDL and grants only; writes no data.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.session_outcome(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_s public.assessment_sessions; v_r public.assessment_results;
        v_min numeric; v_out jsonb;
begin
  if not public.session_is_mine(p_session) then
    raise exception 'this session belongs to someone else';
  end if;
  select * into v_s from public.assessment_sessions where id = p_session;
  select * into v_r from public.assessment_results
   where id = public.hasil_murid_id(p_session);   -- C1w (O41-21): a governed correction is the learner's result
  if v_r.id is null then return null; end if;

  v_out := jsonb_build_object(
    'penguasaan',  v_r.mastery,
    'per_domain',  v_r.per_domain,
    'ringkasan',   v_r.delta_inputs) || public.hasil_koreksi_ringkas(p_session)
    -- D2-R (R-f, R-h): the attempt ordinal fixed at the start, and the result's governed purpose as captured
    || jsonb_build_object('percobaan_ke', v_s.percobaan_ke, 'bersertifikasi', v_s.bersertifikasi);
  -- D2-R (R-h, 74a; Sharon §7.2): a certifying result's per_domain carries its sections without a number, and what to
  -- read again comes from the server as codes (tujuan_ulang), never computed by a page from a per-objective score
  if v_s.bersertifikasi then
    v_out := v_out || jsonb_build_object(
      'per_domain', coalesce((select jsonb_object_agg(e.key, '{}'::jsonb) from jsonb_each(coalesce(v_r.per_domain, '{}'::jsonb)) e), '{}'::jsonb),
      'tujuan_ulang', to_jsonb(public.tujuan_ulang_sesi(p_session)));
  end if;

  if v_s.mode = 'PRE_TEST' then
    -- diagnostic only. No verdict, no gate banner, nothing to render as a mark.
    return v_out || jsonb_build_object('diagnostik', true);
  end if;

  -- AR-C row 5b (C-R5-1; Sharon D5B-2): a Uji Penguasaan the record does not count says so, and nothing else: no verdict,
  -- mark, figure or list. After the Pemetaan Awal's own return above (Sharon Q1: the Pemetaan Awal is not in 5b).
  -- L-134: set aside by an integrity review, and the reader may not review it (never why); asked first
  if public.sesi_disisihkan_bagi_saya(p_session) then
    return jsonb_build_object('diagnostik', false, 'keadaan', 'TIDAK_DIHITUNG', 'percobaan_ke', v_s.percobaan_ke);
  end if;
  -- not an official sitting (outside official_sessions), in a school that is not synthetic by declaration (ruling (a))
  if not exists (select 1 from public.official_sessions o where o.id = p_session)
     and not (select i.is_synthetic from public.institutions i where i.id = v_s.institution_id) then
    return jsonb_build_object('diagnostik', false, 'keadaan', 'TANPA_HASIL_RESMI', 'percobaan_ke', v_s.percobaan_ke);
  end if;

  -- D-088(b): the mark sealed on this attempt, and no other. None sealed: no verdict, never a guessed one.
  v_min := v_s.pass_mark;
  return v_out || jsonb_build_object(
    'diagnostik', false,
    'keadaan', 'RESMI',   -- AR-C row 5b: the record counts this result
    'gerbang_keselamatan', v_r.safety_gate_passed,
    -- INV-10: the gate is independent of the score and can refuse alone.
    'lulus', case when v_min is null then null
                  else (v_r.safety_gate_passed and v_r.mastery >= v_min) end,
    'ambang', v_min,
    -- Z K-01 (Sharon's Q1): the objectives of the must-be-right items this result missed, from this same result row
    -- (graded by the key that row was computed with); [] when its gate passed. Never on a pre-test (returned above).
    'tujuan_gerbang', to_jsonb(public.tujuan_gerbang_terlewat(v_r.id)),
    -- CORRECTED IN PLACE (undeployed; Z3-A): the same objectives' codes, which is how the learner's own reading map and
    -- per_domain name them (a learner cannot read learning_objectives by id), so «Pelajari lagi» can list them
    'tujuan_gerbang_kode', coalesce((select to_jsonb(array_agg(lo.code order by lo.code collate "C"))
                                       from public.learning_objectives lo
                                      where lo.id = any (public.tujuan_gerbang_terlewat(v_r.id))), '[]'::jsonb));
end $function$;

revoke all on function public.session_outcome(uuid) from public, anon;
grant execute on function public.session_outcome(uuid) to authenticated, service_role;

do $$
declare v_src text := (select prosrc from pg_proc where oid = 'public.session_outcome(uuid)'::regprocedure);
  v_mode int; v_sisih int; v_resmi int;
begin
  v_mode := position('v_s.mode = ''PRE_TEST''' in v_src);
  v_sisih := position('sesi_disisihkan_bagi_saya(p_session)' in v_src);
  v_resmi := position('official_sessions' in v_src);
  if v_mode = 0 or v_sisih < v_mode or v_resmi < v_sisih then
    raise exception 'AR-C row 5b: session_outcome does not ask, on a Uji Penguasaan only, the set-aside (L-134) before the official boundary';
  end if;
  if v_src !~ '''diagnostik'', false, ''keadaan'', ''TIDAK_DIHITUNG'', ''percobaan_ke'', v_s\.percobaan_ke\)'
     or v_src !~ '''diagnostik'', false, ''keadaan'', ''TANPA_HASIL_RESMI'', ''percobaan_ke'', v_s\.percobaan_ke\)' then
    raise exception 'AR-C row 5b: a new state carries more or less than diagnostik, keadaan and percobaan_ke (D5B-2)';
  end if;
  -- Sharon's ruling (a), condition 4: the school's declaration is read from institutions, for the sitting's own school
  if v_src !~ 'and not \(select i\.is_synthetic from public\.institutions i where i\.id = v_s\.institution_id\)' then
    raise exception 'AR-C row 5b: the official boundary does not read is_synthetic from institutions for the sitting''s own school';
  end if;
  if v_src !~ '''keadaan'', ''RESMI''' then
    raise exception 'AR-C row 5b: the official result does not say keadaan RESMI';
  end if;
  if v_src !~ 'hasil_murid_id\(p_session\)' or v_src !~ 'tujuan_gerbang_terlewat' then
    raise exception 'AR-C row 5b: session_outcome lost its result in force (C1w) or its gate objectives (Z K-01)';
  end if;
  if not has_function_privilege('authenticated', 'public.session_outcome(uuid)', 'execute')
     or not has_function_privilege('service_role', 'public.session_outcome(uuid)', 'execute')
     or has_function_privilege('anon', 'public.session_outcome(uuid)', 'execute') then
    raise exception 'AR-C row 5b: session_outcome grants are not authenticated and service_role only (ADR-0021)';
  end if;
end $$;
