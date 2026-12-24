-- E4b1 and E4b4: ONE rule says why a release cannot be made available to a class, asked by the press and by the page; and a class holds ONE
-- release of a line at a time, in the database.
--
-- The refusals of assign_release were inline, so the Siapkan page could only find out by pressing, and it kept its own copy of one of them (the
-- chapter's line, from the school's own `courses` rows: wrong for distributed content, which the school cannot read). The rule «a class already given a
-- release of a chapter's line is not offered that line again» was kept by the screen alone, so a direct call could give one class two releases of one
-- line, which the move (E3a, KC1), the chapter figures (AR-D3) and the screen all assume cannot happen.
--
--   (1) assign_line_held(class, release): the one line rule, internal. True when the class holds, DRAFT or ACTIVE (the states ASSIGN_EXISTS counts), a
--       DIFFERENT release of the same line root (kursus_akar, the bounded walk of supersedes_course_id). An ENDED or WITHDRAWN assignment does not hold it.
--   (2) assign_release_blockers(class, release, from, until): the ONE rule. Every refusal assign_release raises, as (ord, code), in the order the press
--       raises them, plus ASSIGN_LINE_HELD (new) and ASSIGN_EXPOSED_CONTENT (D-183: the rule the insert trigger asks, so the page can say it first; the
--       trigger stays as the backstop). Internal, no client role.
--   (3) assign_readiness(class, release): the read the page uses. CODES ONLY. It authorises FIRST (CAN_ASSIGN_LEARNING in the class's school, and a
--       release the school owns or holds by distribution) and answers every other reader, and every missing object, the same empty list. It adds nothing a
--       caller would not learn by pressing. The press still decides.
--   (4) assign_release is patched in place (from pg_get_functiondef): it asks (2) instead of holding its own copy of the checks, and it takes an advisory
--       transaction lock on the (class, line root) pair in the ONE function that writes the assignment, so two concurrent assignments of releases of one
--       line to one class cannot both pass the check; a different class or a different line is not blocked.
--       The class-row lock it took before is replaced by that lock (it would have blocked a different line of the same class).
--   (5) assign_refuse learns the two new codes' messages. Existing data is not rewritten: the rule guards new assignments only.
-- Data change: none.

create or replace function public.assign_line_held(p_node uuid, p_release uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1
      from public.learning_assignments la
      join public.plp_releases held on held.id = la.plp_release_id
      join public.plp_releases want on want.id = p_release
     where la.node_id = p_node
       and la.status in ('DRAFT', 'ACTIVE')
       and la.plp_release_id <> p_release
       and public.kursus_akar(held.course_id) = public.kursus_akar(want.course_id))
$$;
revoke all on function public.assign_line_held(uuid, uuid) from public, anon, authenticated, service_role;
comment on function public.assign_line_held(uuid, uuid) is
  'E4b4: true when the class holds, DRAFT or ACTIVE, a different release of the same line root as this release. The one line rule: asked by assign_release_blockers.';

create or replace function public.assign_release_blockers(p_node uuid, p_release uuid, p_from timestamptz, p_until timestamptz)
returns table (ord int, code text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  r public.plp_releases; n public.org_nodes; d_pre public.assessment_definitions; d_post public.assessment_definitions;
  v_pre_n int; v_post_n int; v_post_free int;
begin
  select * into r from public.plp_releases where id = p_release;
  select * into n from public.org_nodes where id = p_node;
  if r.id is null or n.id is null then return; end if;
  if n.kind not in ('CLASS', 'COHORT') or not n.is_active or n.academic_period_id is null then
    return query select 1, 'ASSIGN_CLASS_INVALID'::text;
  end if;
  if r.status <> 'PUBLISHED' then return query select 2, 'ASSIGN_RELEASE_NOT_PUBLISHED'::text; end if;
  if p_until is not null and p_until <= coalesce(p_from, now()) then return query select 3, 'ASSIGN_WINDOW_INVALID'::text; end if;
  if exists (select 1 from public.learning_assignments la
              where la.plp_release_id = r.id and la.node_id = n.id and la.status in ('DRAFT', 'ACTIVE')) then
    return query select 4, 'ASSIGN_EXISTS'::text;
  end if;
  if public.assign_line_held(n.id, r.id) then return query select 5, 'ASSIGN_LINE_HELD'::text; end if;

  d_pre := public.release_cycle_definition(r.id, 'PRE_TEST');
  if d_pre.id is null then return query select 6, 'ASSIGN_PRE_TEST_MISSING'::text; end if;
  d_post := public.release_cycle_definition(r.id, 'POST_TEST');
  if d_post.id is null then return query select 7, 'ASSIGN_POST_TEST_MISSING'::text; end if;

  if d_pre.id is not null then
    select count(*) into v_pre_n from public.eligible_items_for_definition(d_pre.id);
    if v_pre_n < d_pre.item_count then return query select 8, 'ASSIGN_PRE_TEST_TOO_SHORT'::text; end if;
  end if;
  if d_post.id is not null then
    select count(*) into v_post_n from public.eligible_items_for_definition(d_post.id);
    if v_post_n < d_post.item_count then return query select 9, 'ASSIGN_POST_TEST_TOO_SHORT'::text; end if;
  end if;
  if d_pre.id is not null and d_post.id is not null then
    select count(*) into v_post_free
      from public.eligible_items_for_definition(d_post.id) e
     where e.item_id not in (select p.item_id from public.eligible_items_for_definition(d_pre.id) p)
       and (e.parallel_group is null
            or e.parallel_group not in (select p.parallel_group from public.eligible_items_for_definition(d_pre.id) p
                                         where p.parallel_group is not null));
    if v_post_free < d_post.item_count then return query select 10, 'ASSIGN_CYCLE_OVERLAP'::text; end if;
  end if;
  -- D-183, the rule refuse_exposed_assignment asks at the insert: last, as the press reaches it last
  if public.real_assessment_possible(n.institution_id) and (
       (d_pre.id is not null and public.course_is_exposed(coalesce(d_pre.course_id, (select m.course_id from public.modules m where m.id = d_pre.module_id))))
    or (d_post.id is not null and public.course_is_exposed(coalesce(d_post.course_id, (select m.course_id from public.modules m where m.id = d_post.module_id))))) then
    return query select 11, 'ASSIGN_EXPOSED_CONTENT'::text;
  end if;
end $$;
revoke all on function public.assign_release_blockers(uuid, uuid, timestamptz, timestamptz) from public, anon, authenticated, service_role;
comment on function public.assign_release_blockers(uuid, uuid, timestamptz, timestamptz) is
  'E4b1 and E4b4: the ONE rule of every refusal assign_release raises, as (ord, code) in the press''s order. Asked by the press and by assign_readiness.';

create or replace function public.assign_readiness(p_node uuid, p_release uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare n record; r record;
begin
  select o.id, o.institution_id into n from public.org_nodes o where o.id = p_node;
  select x.id, x.institution_id into r from public.plp_releases x where x.id = p_release;
  -- authorise first, with the press's own capability in the class's school, on a release the school owns or holds by distribution:
  -- the same empty answer for every other reader and every missing object (no existence oracle)
  if n.id is null or r.id is null or public.current_person_id() is null
     or not public.can_in_institution('CAN_ASSIGN_LEARNING', n.institution_id)
     or (r.institution_id <> n.institution_id and not public.release_is_distributed_to(r.id, n.institution_id)) then
    return '[]'::jsonb;
  end if;
  return coalesce((select jsonb_agg(z.code order by z.ord)
                     from (select b.code, min(b.ord) as ord from public.assign_release_blockers(p_node, p_release, null, null) b group by b.code) z), '[]'::jsonb);
end $$;
revoke all on function public.assign_readiness(uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.assign_readiness(uuid, uuid) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('assign_readiness', 'STAFF',
  'E4b1 and E4b4: the codes assign_release would refuse a release with for a class (ASSIGN_LINE_HELD, ASSIGN_EXISTS, ASSIGN_EXPOSED_CONTENT, ...), for the '
  || 'Siapkan page, read from the same rule as the press (assign_release_blockers). Codes only; it authorises first with CAN_ASSIGN_LEARNING in the class''s '
  || 'school and answers every other reader the same empty list. The press still decides at the moment of pressing.', 'CAPABILITY', 'CAN_ASSIGN_LEARNING');

-- the press asks the one rule, and takes the (class, line root) lock where the assignment is written
do $e4b$
declare v text; w text; v_a int; v_b int;
begin
  v := pg_get_functiondef('public.assign_release(uuid,uuid,timestamptz,timestamptz)'::regprocedure);
  w := replace(v, $o$v_la uuid; v_pre uuid; v_post uuid; v_from timestamptz;$o$, $n$v_la uuid; v_pre uuid; v_post uuid; v_from timestamptz; v_code text;$n$);
  if w = v then raise exception 'E4b: assign_release does not declare where it did'; end if;
  v := w;
  v_a := position($o$  if n.kind not in ('CLASS', 'COHORT')$o$ in v);
  v_b := position($o$perform public.assign_refuse('ASSIGN_CYCLE_OVERLAP'); end if;$o$ in v);
  if v_a = 0 or v_b = 0 or v_b < v_a then raise exception 'E4b: assign_release does not hold its refusals where it did'; end if;
  v_b := v_b + length($o$perform public.assign_refuse('ASSIGN_CYCLE_OVERLAP'); end if;$o$);
  w := substr(v, 1, v_a - 1)
    || $n$  -- E4b1 and E4b4: the (class, line root) pair is serialised HERE, in the one function that writes the assignment, so two concurrent
  -- assignments of releases of one line to one class cannot both pass the check below (a different class or line is not blocked)
  perform pg_advisory_xact_lock(hashtextextended(n.id::text || ':' || public.kursus_akar(r.course_id)::text, 0));
  -- ONE rule asks every refusal (assign_release_blockers); the page reads the same rule through assign_readiness
  select b.code into v_code from public.assign_release_blockers(n.id, r.id, p_from, p_until) b order by b.ord limit 1;
  if v_code is not null then perform public.assign_refuse(v_code); end if;
  v_from := coalesce(p_from, now());
  d_pre := public.release_cycle_definition(r.id, 'PRE_TEST');
  d_post := public.release_cycle_definition(r.id, 'POST_TEST');$n$
    || substr(v, v_b);
  execute w;

  v := pg_get_functiondef('public.assign_refuse(text)'::regprocedure);
  w := replace(v, $o$      else 'the assignment could not be made' end;$o$,
    $n$      when 'ASSIGN_LINE_HELD'             then 'this class already holds another release of the same lesson: move that assignment instead'
      when 'ASSIGN_EXPOSED_CONTENT'       then 'this lesson''s assessment questions were publicly exposed and cannot be given as a real assessment (D-183)'
      else 'the assignment could not be made' end;$n$);
  if w = v then raise exception 'E4b: assign_refuse does not end where it did'; end if;
  execute w;
end $e4b$;

-- the grants and the asked rule, asserted by name
do $$
declare f text;
begin
  foreach f in array array['public.assign_line_held(uuid,uuid)', 'public.assign_release_blockers(uuid,uuid,timestamptz,timestamptz)', 'public.assign_readiness(uuid,uuid)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE'
                  and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role'))
                       or (f not like '%readiness%' and x.grantee = (select oid from pg_roles where rolname = 'authenticated')))) then
      raise exception 'E4b: % is reachable by a role it must not reach', f;
    end if;
    if not exists (select 1 from pg_proc p where p.oid = f::regprocedure and p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
      raise exception 'E4b: % is not security definer with a pinned search_path', f;
    end if;
  end loop;
  if not has_function_privilege('authenticated', 'public.assign_readiness(uuid,uuid)', 'execute') then
    raise exception 'E4b: assign_readiness is not granted to authenticated';
  end if;
  if position('assign_release_blockers' in pg_get_functiondef('public.assign_release(uuid,uuid,timestamptz,timestamptz)'::regprocedure)) = 0
     or position('pg_advisory_xact_lock' in pg_get_functiondef('public.assign_release(uuid,uuid,timestamptz,timestamptz)'::regprocedure)) = 0
     or position('ASSIGN_PRE_TEST_MISSING' in pg_get_functiondef('public.assign_release(uuid,uuid,timestamptz,timestamptz)'::regprocedure)) > 0 then
    raise exception 'E4b: assign_release does not ask the one rule under the lock, or still holds a copy of it';
  end if;
end $$;
