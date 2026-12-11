-- E5 (L-38; Sharon's E5 rulings 1 to 4, C-3): an AUTHORIZED transfer whose SENDING enrolment has closed (a rollover ended it, or the learner left) is refused by
-- transfer_execute with PR040 / TRANSFER_SOURCE_CLOSED (20270123150000), to whoever presses. Either school may press (CAN_AUTHORIZE_TRANSFER on the sending OR the
-- receiving institution), so the RECEIVING school learned that the sender's enrolment closed, and why a transfer fails revealed the sender's own record.
--
--   (1) transfer_source_usable(p_transfer): the ONE place of «the source enrolment is still usable» (PENDING or ACTIVE). Internal, no client role. transfer_execute
--       and the codes-only read below both ask it; the rule is held nowhere else.
--   (1b) transfer_caller_is_sender(p_transfer): the ONE expression of «which side is this caller»: the caller holds CAN_AUTHORIZE_TRANSFER over the SENDING
--       institution (so a caller who holds both is the sender's). Internal, no client role; transfer_execute and transfer_actions both ask it, so the two cannot
--       disagree about a side, and no argument names one.
--   (2) transfer_execute is patched in place (its grants and signature unchanged): it asks (1). The refusal is decided INSIDE the database from the caller's own
--       authority: a caller with authority over the SENDING institution (which includes one who holds both) gets PR040 / TRANSFER_SOURCE_CLOSED with the message as
--       today; a caller with authority over the RECEIVING institution only gets PR040 / TRANSFER_NOT_EXECUTABLE with a message that carries none of the sender's
--       facts. Nothing is written in either case. No argument names a side.
--   (3) transfer_actions(p_transfer): CODES ONLY, for the page: what the caller may do with an AUTHORIZED transfer: TRANSFER_EXECUTABLE, or, when the source is not
--       usable, the caller's own side's code (TRANSFER_SOURCE_CLOSED for the sending side, TRANSFER_NOT_EXECUTABLE for the receiving side). It authorises FIRST with
--       what transfer_execute asks; a stranger, a learner, another school's admin and a missing transfer get the same empty answer. No count, name, date or reason.
-- Existing data is not rewritten. The words are the app's (galat.transfer_source_closed, unchanged; galat.transfer_tak_dapat_dijalankan, new).

create or replace function public.transfer_source_usable(p_transfer uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.transfers t join public.enrollments e on e.id = t.from_enrollment_id
                  where t.id = p_transfer and e.status in ('PENDING', 'ACTIVE'))
$$;
revoke all on function public.transfer_source_usable(uuid) from public, anon, authenticated, service_role;
comment on function public.transfer_source_usable(uuid) is
  'E5: the one place of «the source enrolment of this transfer is still usable». Asked by transfer_execute and transfer_actions; no client role.';

create or replace function public.transfer_caller_is_sender(p_transfer uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.transfers t
                  where t.id = p_transfer and public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id))
$$;
revoke all on function public.transfer_caller_is_sender(uuid) from public, anon, authenticated, service_role;
comment on function public.transfer_caller_is_sender(uuid) is
  'E5: the one expression of which side the caller is: authority over the SENDING institution (a caller holding both is the sender''s). Asked by transfer_execute and transfer_actions; no client role.';

create or replace function public.transfer_actions(p_transfer uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare t public.transfers;
begin
  select * into t from public.transfers where id = p_transfer;
  -- authorise first, with what transfer_execute asks: the same empty answer for every other caller and for a missing transfer
  if t.id is null or public.current_person_id() is null
     or not (public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.to_institution_id) or public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id)) then
    return '[]'::jsonb;
  end if;
  if t.status <> 'AUTHORIZED' then return '[]'::jsonb; end if;
  if public.transfer_source_usable(t.id) then return '["TRANSFER_EXECUTABLE"]'::jsonb; end if;
  -- the side is the caller's own authority, never an argument: the sending side (or both) is told the true cause, the receiving side only that it cannot be carried out
  if public.transfer_caller_is_sender(t.id) then return '["TRANSFER_SOURCE_CLOSED"]'::jsonb; end if;
  return '["TRANSFER_NOT_EXECUTABLE"]'::jsonb;
end $$;
revoke all on function public.transfer_actions(uuid) from public, anon, authenticated, service_role;
grant execute on function public.transfer_actions(uuid) to authenticated;
comment on function public.transfer_actions(uuid) is
  'E5: the codes a transfer allows the caller (TRANSFER_EXECUTABLE, TRANSFER_SOURCE_CLOSED for the sending side, TRANSFER_NOT_EXECUTABLE for the receiving side). Authorises first with transfer_execute''s own rule; the same empty answer for everyone else; codes only.';

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('transfer_actions', 'STAFF',
  'E5: the codes an AUTHORIZED transfer allows the caller, for the transfers list: executable, or the caller''s own side''s refusal code (the sending side its true cause, the receiving side only that it cannot be carried out). '
  || 'It authorises first with CAN_AUTHORIZE_TRANSFER on either institution (what transfer_execute asks) and answers every other caller the same empty list. Codes only; no reason, date, count or name.',
  'CAPABILITY', 'CAN_AUTHORIZE_TRANSFER');

do $e5$
declare v text; w text;
begin
  v := pg_get_functiondef('public.transfer_execute(uuid)'::regprocedure);
  w := replace(v, $o$  if not exists (select 1 from public.enrollments e where e.id = t.from_enrollment_id and e.status in ('PENDING', 'ACTIVE')) then
    raise exception using errcode = 'PR040', detail = 'TRANSFER_SOURCE_CLOSED',
      message = 'the learner''s enrolment at the sending school has closed since the transfer was authorised';
  end if;$o$,
    $n$  -- E5: the rule is transfer_source_usable's, held nowhere else; WHO is told the cause is decided here from the caller's own authority (the sending side,
  -- or one who holds both, gets the true cause; the receiving side only that it cannot be carried out, with none of the sender's facts)
  if not public.transfer_source_usable(t.id) then
    if public.transfer_caller_is_sender(t.id) then
      raise exception using errcode = 'PR040', detail = 'TRANSFER_SOURCE_CLOSED',
        message = 'the learner''s enrolment at the sending school has closed since the transfer was authorised';
    end if;
    raise exception using errcode = 'PR040', detail = 'TRANSFER_NOT_EXECUTABLE',
      message = 'this transfer cannot be carried out';
  end if;$n$);
  if w = v then raise exception 'E5: transfer_execute does not hold its closed-source refusal where it did'; end if;
  execute w;
end $e5$;

-- the grants and the one rule, asserted BY NAME (Sharon's condition 4): the two internal helpers reach no client role at all (PUBLIC, anon, authenticated, service_role);
-- transfer_actions reaches authenticated alone
do $$
declare f text; r text;
begin
  foreach f in array array['public.transfer_source_usable(uuid)', 'public.transfer_caller_is_sender(uuid)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE' and x.grantee = 0) then
      raise exception 'E5: % is executable by PUBLIC', f;
    end if;
    foreach r in array array['anon', 'authenticated', 'service_role'] loop
      if has_function_privilege(r, f, 'execute') then raise exception 'E5: % is executable by %', f, r; end if;
    end loop;
    if not exists (select 1 from pg_proc p where p.oid = f::regprocedure and p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
      raise exception 'E5: % is not security definer with a pinned search_path', f;
    end if;
  end loop;
  f := 'public.transfer_actions(uuid)';
  if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE' and x.grantee = 0) then
    raise exception 'E5: % is executable by PUBLIC', f;
  end if;
  if has_function_privilege('anon', f, 'execute') or has_function_privilege('service_role', f, 'execute') then
    raise exception 'E5: % is executable by anon or service_role', f;
  end if;
  if not has_function_privilege('authenticated', f, 'execute') then raise exception 'E5: % is not granted to authenticated', f; end if;
  if not exists (select 1 from pg_proc p where p.oid = f::regprocedure and p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
    raise exception 'E5: % is not security definer with a pinned search_path', f;
  end if;
  if position('transfer_source_usable' in pg_get_functiondef('public.transfer_execute(uuid)'::regprocedure)) = 0
     or position('transfer_source_usable' in pg_get_functiondef('public.transfer_actions(uuid)'::regprocedure)) = 0
     or position('transfer_caller_is_sender' in pg_get_functiondef('public.transfer_execute(uuid)'::regprocedure)) = 0
     or position('transfer_caller_is_sender' in pg_get_functiondef('public.transfer_actions(uuid)'::regprocedure)) = 0
     or position($q$e.status in ('PENDING', 'ACTIVE')$q$ in pg_get_functiondef('public.transfer_execute(uuid)'::regprocedure)) > 0
     or position($q$if public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id) then$q$ in pg_get_functiondef('public.transfer_actions(uuid)'::regprocedure)) > 0
     or position($q$if public.can_on_node('CAN_AUTHORIZE_TRANSFER', t.from_institution_id) then$q$ in pg_get_functiondef('public.transfer_execute(uuid)'::regprocedure)) > 0 then
    raise exception 'E5: the closed-source rule and the side are not asked of their one helper each by both functions, or a copy of either is still held';
  end if;
end $$;
