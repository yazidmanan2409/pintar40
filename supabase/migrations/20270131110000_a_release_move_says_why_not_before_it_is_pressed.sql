-- E3a · the shared «may do / why not» read, with ONE first user: Studio's «Koreksi» (move_learning_assignment_release).
--
-- THE ONE ROOT CAUSE: a screen decided whether to offer an action from its own reasoning, not from the refusal rules the
-- database applies when the action is pressed (C-7). The pattern reused (no new framework) is publish_readiness: a read that
-- returns the action's own refusal codes, and the action applying the same rule.
--
--   (1) release_move_blockers(assignment, target): the ONE rule, internal, no client role. It returns the refusals of the move
--       that the reader can act on, in the order the move raises them: RELEASE_MOVE_STARTED (assignment_has_started, KC1's one
--       predicate) and RELEASE_MOVE_NO_CYCLE_DEFINITION (the target has no approved PRE_TEST or POST_TEST definition).
--   (2) move_learning_assignment_release: patched in place to read the rule instead of holding two copies of it. Its refusals keep
--       their SQLSTATE (PR060), detail and message text; the authority, the row lock and every other refusal are untouched.
--   (3) release_move_readiness(assignment, target): the read the page uses. CODES ONLY (never a count or a name). It authorises
--       first, with the move's own capability (CAN_ASSIGN_LEARNING in the owning school) AND the move's own target rules (a release
--       of this assignment's lineage that the school owns or holds); anyone else, and any missing assignment or release, gets the
--       SAME empty answer, so it is not an oracle for what exists. Sol's qualification stands: the move still decides at the moment of
--       pressing, and a refusal then is the same code.
--
-- No data is written. Forward-only. The read is granted to authenticated alone; the rule reaches no client role.

create or replace function public.release_move_blockers(p_assignment uuid, p_to_release uuid)
returns table (ord int, code text, detail text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if public.assignment_has_started(p_assignment) then
    return query select 1, 'RELEASE_MOVE_STARTED'::text, null::text;
  end if;
  return query
    select 2 + (row_number() over (order by d.mode))::int, 'RELEASE_MOVE_NO_CYCLE_DEFINITION'::text, d.mode::text
      from public.assessment_assignments aa
      join public.assessment_definitions d on d.id = aa.assessment_definition_id
     where aa.learning_assignment_id = p_assignment and d.mode in ('PRE_TEST', 'POST_TEST')
       and (public.release_cycle_definition(p_to_release, d.mode)).id is null
     order by d.mode;
end $$;
revoke all on function public.release_move_blockers(uuid, uuid) from public, anon, authenticated, service_role;

do $e3a$
declare v text; w text;
begin
  v := pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure);
  w := replace(v, $o$v_aa record; v_def public.assessment_definitions;$o$, $n$v_aa record; v_bk text; v_bd text; v_def public.assessment_definitions;$n$);
  if w = v then raise exception 'E3a: move_learning_assignment_release does not declare where it did'; end if;
  v := w;
  w := replace(v, $o$  if public.assignment_has_started(p_assignment) then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_STARTED',
      message = 'a learner has already started this assignment, so its release is not moved: a correction after a start is a new assignment (INV-24)';
  end if;$o$, $n$  -- E3a: the move's two actionable refusals come from the ONE rule the page's read also asks (release_move_blockers)
  select b.code, b.detail into v_bk, v_bd from public.release_move_blockers(p_assignment, p_to_release) b order by b.ord limit 1;
  if v_bk = 'RELEASE_MOVE_STARTED' then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_STARTED',
      message = 'a learner has already started this assignment, so its release is not moved: a correction after a start is a new assignment (INV-24)';
  end if;
  if v_bk = 'RELEASE_MOVE_NO_CYCLE_DEFINITION' then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_NO_CYCLE_DEFINITION',
      message = format('the target release has no approved %s definition, so the cycle cannot move with it', v_bd);
  end if;$n$);
  if w = v then raise exception 'E3a: move_learning_assignment_release does not refuse a started assignment where it did'; end if;
  v := w;
  w := replace(v, $o$    if v_def.id is null then
      raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_NO_CYCLE_DEFINITION',
        message = format('the target release has no approved %s definition, so the cycle cannot move with it', v_aa.mode);
    end if;
$o$, '');
  if w = v then raise exception 'E3a: move_learning_assignment_release does not refuse a missing definition where it did'; end if;
  execute w;
end $e3a$;

create or replace function public.release_move_readiness(p_assignment uuid, p_to_release uuid)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare a record; v_target record;
begin
  select la.id, la.institution_id, la.course_id, la.status into a from public.learning_assignments la where la.id = p_assignment;
  -- authorise first, with the move's own capability; the same empty answer for every reader who may not ask, and for an
  -- assignment, a release or a target the move would not take (no existence oracle)
  if a.id is null or public.current_person_id() is null or a.status <> 'ACTIVE'
     or not public.can_in_institution('CAN_ASSIGN_LEARNING', a.institution_id) then
    return '[]'::jsonb;
  end if;
  select r.id, r.institution_id, r.course_id into v_target from public.plp_releases r where r.id = p_to_release;
  if v_target.id is null
     or not exists (select 1 from public.course_lineage_chain(a.course_id) c where c.course_id = v_target.course_id)
     or not (v_target.institution_id = a.institution_id or public.release_is_distributed_to(p_to_release, a.institution_id)) then
    return '[]'::jsonb;
  end if;
  return coalesce((select jsonb_agg(z.code order by z.ord)
                     from (select b.code, min(b.ord) as ord from public.release_move_blockers(p_assignment, p_to_release) b group by b.code) z), '[]'::jsonb);
end $$;
revoke all on function public.release_move_readiness(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.release_move_readiness(uuid, uuid) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('release_move_readiness', 'STAFF',
  'E3a: the codes (RELEASE_MOVE_STARTED, RELEASE_MOVE_NO_CYCLE_DEFINITION) the move would refuse with, for the page''s «Koreksi» button, '
  || 'read from the same rule as the move (release_move_blockers). Codes only; it authorises first with CAN_ASSIGN_LEARNING and answers '
  || 'every other reader the same empty list. The move still decides at the moment of pressing.', 'CAPABILITY', 'CAN_ASSIGN_LEARNING');

-- the grants, asserted by name
do $$
declare f text;
begin
  foreach f in array array['public.release_move_blockers(uuid,uuid)', 'public.release_move_readiness(uuid,uuid)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE'
                  and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role'))
                       or (f like '%blockers%' and x.grantee = (select oid from pg_roles where rolname = 'authenticated')))) then
      raise exception 'E3a: % is reachable by a role it must not reach', f;
    end if;
    if not exists (select 1 from pg_proc p where p.oid = f::regprocedure and p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
      raise exception 'E3a: % is not security definer with a pinned search_path', f;
    end if;
  end loop;
  if not has_function_privilege('authenticated', 'public.release_move_readiness(uuid,uuid)', 'execute') then
    raise exception 'E3a: release_move_readiness is not granted to authenticated';
  end if;
  if position('release_move_blockers' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0
     or position('RELEASE_MOVE_STARTED' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0
     or position('RELEASE_MOVE_NO_CYCLE_DEFINITION' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0 then
    raise exception 'E3a: the move does not ask the rule';
  end if;
end $$;
