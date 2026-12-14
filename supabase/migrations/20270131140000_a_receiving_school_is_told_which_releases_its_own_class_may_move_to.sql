-- E4a rebuild · a receiving school may ask which releases its OWN class's assignment may move to, and why not
-- (Sharon, E4A-RECEIVER-READ-DESIGN-RULING, 9 Dec).
--
-- THE CAUSE: the release move is the assignment's school's act, on content the school owns or holds by distribution. A school that
-- RECEIVES canonical content cannot read the owner's courses or releases (courses_select and plp_releases_select are the owner's
-- CAN_DRAFT), so its screen could not list the targets. NO POLICY IS WIDENED here. A narrow definer read answers instead.
--
--   (1) release_move_target_reason(course, school, release): the ONE target rule, internal, no client role. NULL when the move would
--       take this release for an assignment of this course in this school; otherwise which part fails, in the order the move
--       checks them: UNKNOWN_RELEASE, NOT_IN_LINEAGE (the release's course is not in the assignment's course lineage), then
--       NOT_OWNED_OR_DISTRIBUTED (the school neither owns the release nor holds it by an ACTIVE release_distributions row), then
--       NOT_PUBLISHED (Sharon: a class is moved only onto a PUBLISHED release; the move did not check it before, and now refuses
--       with a refusal the screen never offers because the read lists published releases only).
--   (2) move_learning_assignment_release and release_move_readiness are patched in place to ASK that rule instead of holding two
--       more copies of it. The move keeps both of its refusal messages word for word; nothing else in either changes.
--   (3) release_move_options(assignment): the read. It AUTHORISES FIRST (a signed-in person, the assignment ACTIVE, CAN_ASSIGN_LEARNING
--       in the ASSIGNMENT's institution); every other caller, and a missing or other school's assignment, gets the SAME empty answer.
--       Per candidate release (PUBLISHED, in the lineage, owned or distributed to the assignment's school, not the one it is on) it
--       returns ONLY: the release id, its version_label, its published_at and E3a's readiness codes. No course title, no owner school,
--       no count, no content, no finding, no other school's class.
--
-- No data is written. Forward-only. The read is granted to authenticated alone; the rule reaches no client role.

create or replace function public.release_move_target_reason(p_course uuid, p_school uuid, p_release uuid)
returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_target record;
begin
  select r.id, r.institution_id, r.course_id, r.status into v_target from public.plp_releases r where r.id = p_release;
  if v_target.id is null then return 'UNKNOWN_RELEASE'; end if;
  if not exists (select 1 from public.course_lineage_chain(p_course) c where c.course_id = v_target.course_id) then
    return 'NOT_IN_LINEAGE';
  end if;
  if not (v_target.institution_id = p_school or public.release_is_distributed_to(p_release, p_school)) then
    return 'NOT_OWNED_OR_DISTRIBUTED';
  end if;
  if v_target.status <> 'PUBLISHED' then return 'NOT_PUBLISHED'; end if;   -- Sharon: a class is moved only onto a release that is published
  return null;
end $$;
revoke all on function public.release_move_target_reason(uuid, uuid, uuid) from public, anon, authenticated, service_role;

do $e4a$
declare v text; w text;
begin
  v := pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure);
  w := replace(v, $o$v_target record; v_ok boolean;$o$, $n$v_target record; v_ok boolean; v_why text;$n$);
  if w = v then raise exception 'E4a: the move does not declare where it did'; end if;
  v := w;
  w := replace(v, $o$  if not exists (select 1 from public.course_lineage_chain(a.course_id) c
                  where c.course_id = v_target.course_id) then
    raise exception
      'the target release is not another release of this course or of a course in its lineage';
  end if;$o$, $n$  -- E4a: the target rule is ONE (release_move_target_reason), asked here, by release_move_readiness and by release_move_options
  v_why := public.release_move_target_reason(a.course_id, a.institution_id, p_to_release);
  if v_why = 'NOT_IN_LINEAGE' then
    raise exception using detail = 'RELEASE_MOVE_TARGET_UNAVAILABLE',
      message = 'the target release is not another release of this course or of a course in its lineage';
  end if;$n$);
  if w = v then raise exception 'E4a: the move does not hold its lineage check where it did'; end if;
  v := w;
  w := replace(v, $o$  v_ok := (v_target.institution_id = a.institution_id)
       or public.release_is_distributed_to(p_to_release, a.institution_id);
  if not v_ok then
    raise exception
      'the target release belongs to another institution and is not canonical content distributed to this one';
  end if;$o$, $n$  if v_why = 'NOT_OWNED_OR_DISTRIBUTED' then
    raise exception using detail = 'RELEASE_MOVE_TARGET_UNAVAILABLE',
      message = 'the target release belongs to another institution and is not canonical content distributed to this one';
  end if;
  if v_why = 'NOT_PUBLISHED' then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_TARGET_UNAVAILABLE',
      message = 'the target release is not published';
  end if;$n$);
  if w = v then raise exception 'E4a: the move does not hold its owner check where it did'; end if;
  execute w;

  v := pg_get_functiondef('public.release_move_readiness(uuid,uuid)'::regprocedure);
  w := replace(v, $o$  select r.id, r.institution_id, r.course_id into v_target from public.plp_releases r where r.id = p_to_release;
  if v_target.id is null
     or not exists (select 1 from public.course_lineage_chain(a.course_id) c where c.course_id = v_target.course_id)
     or not (v_target.institution_id = a.institution_id or public.release_is_distributed_to(p_to_release, a.institution_id)) then
    return '[]'::jsonb;
  end if;$o$, $n$  if public.release_move_target_reason(a.course_id, a.institution_id, p_to_release) is not null then
    return '[]'::jsonb;
  end if;$n$);
  if w = v then raise exception 'E4a: release_move_readiness does not hold its target check where it did'; end if;
  execute w;
end $e4a$;

create or replace function public.release_move_options(p_assignment uuid)
returns table (release_id uuid, version_label text, published_at timestamptz, codes text[])
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare a record;
begin
  select la.id, la.institution_id, la.course_id, la.plp_release_id, la.status into a
    from public.learning_assignments la where la.id = p_assignment;
  -- authorise first, with the move's own capability in the ASSIGNMENT's school: the same empty answer for every other reader
  if a.id is null or public.current_person_id() is null or a.status <> 'ACTIVE'
     or not public.can_in_institution('CAN_ASSIGN_LEARNING', a.institution_id) then
    return;
  end if;
  return query
    select r.id, r.version_label, r.published_at,
           coalesce((select array_agg(z.code order by z.ord)
                       from (select b.code, min(b.ord) as ord from public.release_move_blockers(p_assignment, r.id) b group by b.code) z),
                    array[]::text[])
      from public.plp_releases r
     where r.status = 'PUBLISHED' and r.id <> a.plp_release_id
       and public.release_move_target_reason(a.course_id, a.institution_id, r.id) is null
     order by r.published_at, r.id;
end $$;
revoke all on function public.release_move_options(uuid) from public, anon, authenticated, service_role;
grant execute on function public.release_move_options(uuid) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('release_move_options', 'STAFF',
  'E4a: the releases an ACTIVE assignment of the reader''s own school may be moved to, with the move''s own refusal codes, for a school that '
  || 'receives canonical content and cannot read the owner''s releases. Authorises first with CAN_ASSIGN_LEARNING in the assignment''s school and '
  || 'answers every other reader the same empty set. Returns only the release id, version_label, published_at and the codes. The move still decides.',
  'CAPABILITY', 'CAN_ASSIGN_LEARNING');

-- the grants and the shared rule, asserted by name
do $$
declare f text;
begin
  foreach f in array array['public.release_move_target_reason(uuid,uuid,uuid)', 'public.release_move_options(uuid)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE'
                  and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role'))
                       or (f like '%target_reason%' and x.grantee = (select oid from pg_roles where rolname = 'authenticated')))) then
      raise exception 'E4a: % is reachable by a role it must not reach', f;
    end if;
    if not exists (select 1 from pg_proc p where p.oid = f::regprocedure and p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
      raise exception 'E4a: % is not security definer with a pinned search_path', f;
    end if;
  end loop;
  if not has_function_privilege('authenticated', 'public.release_move_options(uuid)', 'execute') then
    raise exception 'E4a: release_move_options is not granted to authenticated';
  end if;
  if position('release_move_target_reason' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0
     or position('release_move_target_reason' in pg_get_functiondef('public.release_move_readiness(uuid,uuid)'::regprocedure)) = 0
     or position('release_move_target_reason' in pg_get_functiondef('public.release_move_options(uuid)'::regprocedure)) = 0 then
    raise exception 'E4a: the move, the readiness and the options do not all ask the one target rule';
  end if;
end $$;
