-- ---------------------------------------------------------------------------
-- AR-79 · AR-C row 1, C-1: THE RESULT IN FORCE, ONE RULE (Sharon's C-1 conditions, COMMON-CAUSES §6 and her
-- pre-review C; her approval 22:40Z with two rulings, recorded in ARC-BUILD.md). Writes no data.
--
--   * public.sesi_berlaku(person, learning assignment, mode): the sitting id of the result in force, the latest
--     FINALIZED sitting (Z V2's ordering: finalized_at desc nulls last, created_at desc). The id, never a value.
--     SECURITY INVOKER (Sharon (a)): its two callers are SECURITY DEFINER and authorise the person they pass, so it
--     reads with their rights; a stray future grant would run under the client's own RLS. Executable by no role.
--   * hasil_belajar_sesi_orang calls it instead of restating the rule (its shape, grants and registry row unchanged).
--   * my_cycle_state keeps its six columns and their meaning (the latest BEGUN sitting, the current attempt) and
--     appends pre_in_force and post_in_force (the result in force). Same own-assignment refusal, no person parameter.
--     A TABLE return changes, so drop and create, with its grant and registry entry asserted.
--   * The callers of sesi_berlaku are exactly these two (Sharon (b)); ARC-C102 pins it, with a planted third caller.
-- ---------------------------------------------------------------------------

create function public.sesi_berlaku(p_person uuid, p_learning_assignment uuid, p_mode public.assessment_mode)
returns uuid
language sql stable security invoker set search_path = public, pg_temp
as $function$
  select s.id
    from public.assessment_sessions s
   where s.person_id = p_person and s.learning_assignment_id = p_learning_assignment
     and s.mode = p_mode and s.status = 'FINALIZED'
   order by s.finalized_at desc nulls last, s.created_at desc
   limit 1
$function$;
revoke all on function public.sesi_berlaku(uuid, uuid, public.assessment_mode) from public, anon, authenticated, service_role;

-- hasil_belajar_sesi_orang (Z V2, 20270123110000) with its `selesai` step replaced by the helper: the same rows,
-- the same shape, grants and registry row (create or replace keeps them).
create or replace function public.hasil_belajar_sesi_orang(p_person uuid)
 returns table(learning_assignment_id uuid, keadaan text, pre_session uuid, post_session uuid, ulang_berjalan boolean)
 language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
  with h as (
    -- my_learning_history's rows, for this person
    select la.id, la.status,
           exists (select 1 from public.enrollments e
                     join public.memberships m on m.enrollment_id = e.id and m.valid_to is null
                     join public.org_nodes n on n.id = m.node_id
                    where e.person_id = p_person and e.status = 'ACTIVE'
                      and (n.id = la.node_id or n.jalur @> array[la.node_id])) as kini
      from public.learning_assignments la
     where la.status in ('ACTIVE', 'ENDED', 'WITHDRAWN')
       and exists (select 1 from public.enrollments e
                     join public.memberships m on m.enrollment_id = e.id
                     join public.org_nodes n on n.id = m.node_id
                    where e.person_id = p_person
                      and m.academic_period_id is not distinct from la.academic_period_id
                      and (n.id = la.node_id or n.jalur @> array[la.node_id]))
  ),
  sesi as (
    select s.learning_assignment_id, s.mode, s.id, s.status, s.created_at
      from public.assessment_sessions s
     where s.person_id = p_person and s.learning_assignment_id in (select id from h)
       and s.mode in ('PRE_TEST', 'POST_TEST')
  ),
  -- the latest sitting of each test that was begun (for a chapter still under way)
  mulai as (
    select distinct on (x.learning_assignment_id, x.mode) x.*
      from sesi x order by x.learning_assignment_id, x.mode, x.created_at desc
  ),
  -- AR-C C-1: the result in force of each test, by the one rule (sesi_berlaku), whatever was begun or ended after it
  c0 as (
    select h.id, h.status, h.kini,
           public.sesi_berlaku(p_person, h.id, 'PRE_TEST') as pre_fin,
           public.sesi_berlaku(p_person, h.id, 'POST_TEST') as post_fin,
           exists (select 1 from mulai a where a.learning_assignment_id = h.id) as ada
      from h
  ),
  c as (
    select c0.*, (select x.created_at from sesi x where x.id = c0.post_fin) as post_fin_pada from c0
  ),
  k as (
    select c.*,
           case when c.post_fin is not null then 'SELESAI'
                when (c.status <> 'ACTIVE' or not c.kini) and c.pre_fin is not null then 'DITUTUP_AWAL'
                when c.status = 'ACTIVE' and c.kini and c.ada then 'BERJALAN'
           end as keadaan
      from c
  )
  select k.id, k.keadaan,
         case when k.keadaan in ('SELESAI', 'DITUTUP_AWAL') then k.pre_fin end,
         case when k.keadaan = 'SELESAI' then k.post_fin end,
         k.keadaan = 'SELESAI' and exists (
           select 1 from sesi x
            where x.learning_assignment_id = k.id and x.mode = 'POST_TEST'
              and x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and x.created_at > k.post_fin_pada)
    from k where k.keadaan is not null
$function$;
-- ADR-0021 (F06-S01): a function written in a migration revokes EXECUTE from PUBLIC in that migration; as V2 left it
revoke all on function public.hasil_belajar_sesi_orang(uuid) from public, anon, authenticated, service_role;

-- my_cycle_state: the six columns and their meaning kept (the latest BEGUN sitting: the current attempt), the result in
-- force appended. Its body is the live one: 20270113150000 made it read my_learning_history() (a closed lesson's own
-- result stays readable, F38-W07), not my_learning_assignments(). Drop and create (a TABLE return changes), with the grant and the registry entry restated and asserted.
drop function public.my_cycle_state(uuid);
create function public.my_cycle_state(p_learning_assignment uuid)
returns table (pre_assignment uuid, pre_session uuid, pre_status public.session_status,
               post_assignment uuid, post_session uuid, post_status public.session_status,
               pre_in_force uuid, post_in_force uuid)
language plpgsql stable security definer set search_path = public, pg_temp as $function$
declare v_person uuid;
begin
  v_person := public.current_person_id();
  if v_person is null
     or not exists (select 1 from public.my_learning_history() m
                     where m.learning_assignment_id = p_learning_assignment) then
    perform public.assign_refuse('CYCLE_NOT_ASSIGNED');
  end if;
  return query
  with aa as (
    select a.id, d.mode
      from public.assessment_assignments a
      join public.assessment_definitions d on d.id = a.assessment_definition_id
     where a.learning_assignment_id = p_learning_assignment
  ),
  latest as (
    select distinct on (s.mode) s.mode, s.id, s.status
      from public.assessment_sessions s
     where s.person_id = v_person and s.learning_assignment_id = p_learning_assignment
     order by s.mode, s.created_at desc
  )
  select (select id from aa where mode = 'PRE_TEST'),
         (select id from latest where mode = 'PRE_TEST'),
         (select status from latest where mode = 'PRE_TEST'),
         (select id from aa where mode = 'POST_TEST'),
         (select id from latest where mode = 'POST_TEST'),
         (select status from latest where mode = 'POST_TEST'),
         public.sesi_berlaku(v_person, p_learning_assignment, 'PRE_TEST'),
         public.sesi_berlaku(v_person, p_learning_assignment, 'POST_TEST');
end $function$;
revoke all on function public.my_cycle_state(uuid) from public, anon;
grant execute on function public.my_cycle_state(uuid) to authenticated;

update public.client_rpc_registry
   set note = 'where the learner is in the cycle: the current attempt of each test (the latest begun sitting, as before) '
           || 'and, AR-C C-1, the result in force of each (pre_in_force, post_in_force: the latest finalised sitting, '
           || 'by sesi_berlaku), as sitting ids, never values'
 where function_name = 'my_cycle_state';

-- ---------------------------------------------------------------------------
-- TERMINAL VERIFICATION (ADR-0014). Structural; selftest/arc-c1.test.ts (ARC-C101, ARC-C102) proves the behaviour.
-- ---------------------------------------------------------------------------
do $$
declare v_callers text;
begin
  if (select p.prosecdef from pg_proc p where p.oid = 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)'::regprocedure) then
    raise exception 'AR-C C-1: sesi_berlaku must be SECURITY INVOKER';
  end if;
  if has_function_privilege('anon', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute')
     or has_function_privilege('authenticated', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute')
     or has_function_privilege('service_role', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute') then
    raise exception 'AR-C C-1: sesi_berlaku is executable by a client role';
  end if;
  select string_agg(p.proname, ',' order by p.proname) into v_callers
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ~ '\msesi_berlaku\s*\(' and p.proname <> 'sesi_berlaku';
  if v_callers is distinct from 'hasil_belajar_sesi_orang,my_cycle_state' then
    raise exception 'AR-C C-1: the callers of sesi_berlaku are %, not exactly hasil_belajar_sesi_orang and my_cycle_state', v_callers;
  end if;
  if not has_function_privilege('authenticated', 'public.my_cycle_state(uuid)', 'execute')
     or has_function_privilege('anon', 'public.my_cycle_state(uuid)', 'execute') then
    raise exception 'AR-C C-1: my_cycle_state''s grants moved';
  end if;
  if not exists (select 1 from public.client_rpc_registry where function_name = 'my_cycle_state' and note ~ 'post_in_force') then
    raise exception 'AR-C C-1: my_cycle_state is not declared with the result in force';
  end if;
  if pg_get_functiondef('public.my_cycle_state(uuid)'::regprocedure) !~ 'public\.my_learning_history\(\)' then
    raise exception 'AR-C C-1: my_cycle_state no longer reads my_learning_history (a closed lesson''s result must stay readable)';
  end if;
  if has_function_privilege('authenticated', 'public.hasil_belajar_sesi_orang(uuid)', 'execute')
     or has_function_privilege('anon', 'public.hasil_belajar_sesi_orang(uuid)', 'execute') then
    raise exception 'AR-C C-1: hasil_belajar_sesi_orang became client-callable';
  end if;
  if pg_get_function_result('public.my_cycle_state(uuid)'::regprocedure) !~ 'post_status session_status, pre_in_force uuid, post_in_force uuid\)$' then
    raise exception 'AR-C C-1: my_cycle_state does not keep its six columns and append the two';
  end if;
  -- Z V2's own assertion, restated: the summary still takes the latest FINALIZED sitting, now through the helper
  if pg_get_functiondef('public.hasil_belajar_sesi_orang(uuid)'::regprocedure) !~ 'sesi_berlaku\(p_person, h\.id, ''POST_TEST''\)' then
    raise exception 'AR-C C-1: hasil_belajar_sesi_orang no longer reads the result in force through sesi_berlaku';
  end if;
end $$;
