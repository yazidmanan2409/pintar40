-- AR-79 · AR-B L-117 (Daisy's ARB-KATA §L-117; Sharon: the distinct line reveals nothing, the person at the screen
-- typed the three PINs themselves): SESI_BUKA SAYS WHY IT ENDED. Its BERAKHIR answer carries «alasan», one of a closed
-- pair: PIN_GAGAL (this session was ended by three wrong PINs) or LAIN (every other end: the 60 minutes, a sign-out).
-- Nothing else is added: no tries left, no account or lock state, no time. A TERKUNCI or BUKA answer is unchanged.
-- Only the service role executes it, as before (20261117100000).

create or replace function public.sesi_buka(p_sesi uuid, p_auth_user uuid, p_rahasia text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare r public.device_sessions; v_keadaan text; v_cocok boolean; v_hash text; v_person uuid;
begin
  select * into r from public.device_sessions s where s.session_id = p_sesi and s.auth_user_id = p_auth_user for update;
  if not found then
    return jsonb_build_object('keadaan', 'TANPA');
  end if;
  v_keadaan := public.sesi_keadaan(r, clock_timestamp());
  if v_keadaan = 'BERAKHIR' then
    if r.ended_at is null then perform public.sesi_akhiri_inti(p_sesi, 'KUNCI_HABIS'); end if;
    -- AR-B L-117: an end by three wrong PINs says so to the next try on it; every other end is LAIN
    return jsonb_build_object('keadaan', 'BERAKHIR', 'alasan', case when r.ended_reason = 'PIN_GAGAL' then 'PIN_GAGAL' else 'LAIN' end);
  end if;
  if v_keadaan = 'BUKA' then
    return jsonb_build_object('keadaan', 'BUKA');
  end if;
  if r.mode = 'CARD' then
    select u.encrypted_password into v_hash from auth.users u where u.id = p_auth_user;
    v_cocok := v_hash is not null and v_hash <> '' and coalesce(p_rahasia, '') <> ''
               and extensions.crypt(p_rahasia, v_hash) = v_hash;
  else
    select a.person_id into v_person from public.accounts a where a.auth_user_id = p_auth_user and a.kind = 'EMAIL';
    v_cocok := public.pin_matches(v_person, p_rahasia);
  end if;
  if v_cocok then
    update public.device_sessions set locked_at = null, failures = 0, last_activity_at = clock_timestamp()
     where session_id = p_sesi;
    perform public.audit_write('identity.session_resumed', 'auth.users', p_auth_user::text, null, jsonb_build_object('mode', r.mode));
    return jsonb_build_object('keadaan', 'BUKA');
  end if;
  if r.failures + 1 >= 3 then
    update public.device_sessions set failures = 3, locked_at = coalesce(locked_at, clock_timestamp()) where session_id = p_sesi;
    perform public.sesi_akhiri_inti(p_sesi, 'PIN_GAGAL');
    return jsonb_build_object('keadaan', 'BERAKHIR', 'alasan', 'PIN_GAGAL');
  end if;
  update public.device_sessions set failures = r.failures + 1, locked_at = coalesce(locked_at, r.last_activity_at + interval '5 minutes')
   where session_id = p_sesi;
  perform public.audit_write('identity.session_pin_wrong', 'auth.users', p_auth_user::text, null, jsonb_build_object('failures', r.failures + 1));
  return jsonb_build_object('keadaan', 'TERKUNCI', 'percobaan_sisa', 2 - r.failures);
end $function$;

revoke all on function public.sesi_buka(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.sesi_buka(uuid, uuid, text) to service_role;

-- verification: no client resumes a session; the answer's reason is the closed pair
do $$
declare v text := pg_get_functiondef('public.sesi_buka(uuid,uuid,text)'::regprocedure);
begin
  if has_function_privilege('authenticated', 'public.sesi_buka(uuid,uuid,text)', 'execute')
     or has_function_privilege('anon', 'public.sesi_buka(uuid,uuid,text)', 'execute') then
    raise exception 'L-117: a client can resume a session';
  end if;
  if position('''alasan'', ''PIN_GAGAL''' in v) = 0 or position('then ''PIN_GAGAL'' else ''LAIN'' end' in v) = 0 then
    raise exception 'L-117: sesi_buka does not say why it ended';
  end if;
end $$;
