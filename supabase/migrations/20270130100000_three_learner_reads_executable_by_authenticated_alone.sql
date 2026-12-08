-- Service-account correction (Sharon, HARDENING-SERVICE-ROLE-SWEEP.md, Low; the owner's conditional approval 02:36Z, both
-- conditions established by Sharon 02:55Z). Same family as 322-G1 and 319-S1.
--
-- Three learner reads answer as the person asking (auth.uid() inside), and no caller uses them with the service account:
--   my_cycle_state(uuid)            20270128160000 recreated it and revoked from public and anon only, so Supabase's
--                                   default execute for service_role came back with it;
--   session_outcome(uuid)           20270128180000 granted authenticated and service_role;
--   daftar_pengerjaan(uuid, uuid)   20270128190000 granted authenticated and service_role.
-- The rule is explicit lockdown (ADR-0021): a client function is executable by authenticated alone.
--
-- Grants only: no body is restated, and no earlier migration or its assert is edited (they ran in order before this).
-- DDL only; it writes no data. client_rpc_registry is unchanged.

revoke execute on function public.my_cycle_state(uuid) from service_role, anon, public;
revoke execute on function public.session_outcome(uuid) from service_role, anon, public;
revoke execute on function public.daftar_pengerjaan(uuid, uuid) from service_role, anon, public;
grant execute on function public.my_cycle_state(uuid) to authenticated;
grant execute on function public.session_outcome(uuid) to authenticated;
grant execute on function public.daftar_pengerjaan(uuid, uuid) to authenticated;

do $$
declare
  f text;
begin
  foreach f in array array['public.my_cycle_state(uuid)', 'public.session_outcome(uuid)', 'public.daftar_pengerjaan(uuid, uuid)'] loop
    if not has_function_privilege('authenticated', f, 'execute') then
      raise exception 'service-account correction: % is not executable by authenticated', f;
    end if;
    if has_function_privilege('service_role', f, 'execute') then
      raise exception 'service-account correction: service_role can still execute %', f;
    end if;
    if has_function_privilege('anon', f, 'execute') then
      raise exception 'service-account correction: anon can execute %', f;
    end if;
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE') then
      raise exception 'service-account correction: PUBLIC can execute %', f;
    end if;
  end loop;
end $$;
