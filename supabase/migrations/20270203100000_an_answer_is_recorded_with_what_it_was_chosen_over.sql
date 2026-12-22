-- An answer is recorded with what it was chosen over.
--
-- record_answer takes two new things: the id of the counted answer its sender had seen (p_dilihat), and the time stamps
-- of the sender's own earlier choices for the question (p_sendiri; p_client_asserted_at is the stamp of this one).
--   * An answer counts only if no answer of the question counts yet, or the counted one is p_dilihat, or its stamp is one
--     of p_sendiri or this request's own. Stamps identify, they never order; an empty stamp matches nothing.
--   * Otherwise it is kept as evidence and not counted (is_final false, as an answer past the late window already is), and
--     the reply says «+superseded».
--   * A caller that states nothing (p_sendiri null: a page loaded before this change) replaces no counted answer: PR008,
--     nothing written.
--   * A number already held is answered first, as before, for every caller: the same answer is acknowledged (and the reply
--     says whether that row counts now), another answer is PR001.
--   * An answer that would count is numbered above the counted one (PR001, as a taken number already is), so every reader
--     that orders by number alone agrees with the scorer.
-- session_answers returns the one counted row of each question, chosen as scoring chooses it, with its id.
-- WHY A ROW IS NOT COUNTED is written when it is stored (answer_bases, no client grant) and read by
-- session_uncounted: TERLAMBAT (past the late window; every uncounted row stored before this change is one), DITOLAK
-- (chosen over an answer that was no longer the counted one), DIGANTI_SENDIRI (the same, and the sender's own later
-- choice, which names it, counts). Nothing already stored is changed.
--
-- UNCHANGED: who may write (the gate, ownership, controller, holds, ended sittings), the deadline and late window, how
-- scoring picks the counted answer, every stored row, attempts, submit_response.
-- ENGINE: unchanged; scoring, the final-answer rule, the deadline and the late window are as before. CATALOGUE: unchanged.
-- UNDONE BY: supabase/undo/20270203100000.sql. The app that sends p_dilihat and p_sendiri goes and comes back with it.

create table if not exists public.answer_bases (
  response_id uuid primary key references public.responses (id) on delete cascade,
  session_id uuid not null references public.assessment_sessions (id) on delete cascade,
  refused boolean not null,
  own_stamps timestamptz[] not null default '{}');
create index if not exists answer_bases_session on public.answer_bases (session_id);
alter table public.answer_bases enable row level security;
revoke all on public.answer_bases from public, anon, authenticated;

drop function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode);

create function public.record_answer(
  p_presented_item uuid, p_client_seq integer, p_jawaban jsonb,
  p_client_asserted_at timestamptz default now(),
  p_receipt_mode public.receipt_mode default 'LIVE',
  p_dilihat uuid default null,
  p_sendiri timestamptz[] default null)
returns table (response_id uuid, outcome text)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_session uuid; v_item uuid; v_type public.item_type;
  v_ok boolean; v_reason text; v_value jsonb; v_label text; v_labels text[];
  v_deadline timestamptz; v_grace integer; v_mode public.receipt_mode; v_scorable boolean;
  v_rid uuid; v_out text;
  v_counted public.responses; v_counts boolean; v_taken boolean; v_row public.responses;
begin
  select p.session_id, p.item_id into v_session, v_item
    from public.presented_items p where p.id = p_presented_item;
  if v_session is null then raise exception 'unknown presented item %', p_presented_item; end if;
  perform public.pengerjaan_gerbang(v_session, 'ANSWER');   -- A1

  if coalesce(cardinality(p_sendiri), 0) > 50 then
    raise exception 'an answer names at most 50 earlier choices of its own';
  end if;

  select s.authoritative_deadline, coalesce(d.late_sync_grace_seconds, 0)
    into v_deadline, v_grace
    from public.assessment_sessions s
    join public.assessment_definitions d on d.id = s.assessment_definition_id
   where s.id = v_session;

  if v_deadline is null or now() <= v_deadline then
    v_mode := case when p_receipt_mode = 'REPLAYED' then 'REPLAYED' else 'LIVE' end;
    v_scorable := true;
  elsif now() <= v_deadline + make_interval(secs => v_grace) then
    v_mode := 'LATE_SYNC';
    v_scorable := true;
  else
    v_mode := 'LATE_SYNC';
    v_scorable := false;
  end if;

  if v_scorable and (v_deadline is null or now() <= v_deadline) then
    select c.ok, c.reason into v_ok, v_reason from public.may_continue_session(v_session) c;
    if not v_ok then
      raise exception 'this session accepts no further answers: %', v_reason
        using errcode = 'PR002', detail = v_reason;
    end if;
  else
    if (select s.status from public.assessment_sessions s where s.id = v_session) = 'TERMINATED' then
      raise exception 'this session was ended and accepts no submission' using errcode = 'PR002';
    end if;
    if not public.session_is_mine(v_session) then
      raise exception 'this session belongs to someone else' using errcode = 'PR002';
    end if;
  end if;

  if (select s.status from public.assessment_sessions s where s.id = v_session) = 'CREATED' then
    update public.assessment_sessions set status = 'IN_PROGRESS' where id = v_session;
  end if;

  select i.item_type into v_type from public.items i where i.id = v_item;

  if v_type = 'MCQ_SINGLE' then
    if jsonb_typeof(p_jawaban -> 'posisi') <> 'number' then
      raise exception 'MCQ_SINGLE expects {"posisi": n}';
    end if;
    select d.label into v_label from public.option_display_order(v_session, v_item) d
     where d.display_position = (p_jawaban ->> 'posisi')::integer;
    if v_label is null then raise exception 'no option at display position %', p_jawaban ->> 'posisi'; end if;
    v_value := jsonb_build_object('pilihan', v_label);

  elsif v_type = 'MCQ_MULTI' then
    if jsonb_typeof(p_jawaban -> 'posisi') <> 'array' then
      raise exception 'MCQ_MULTI expects {"posisi": [n, ...]}';
    end if;
    select array_agg(d.label order by d.label collate "C") into v_labels
      from public.option_display_order(v_session, v_item) d
     where d.display_position in (
       select x::integer from jsonb_array_elements_text(p_jawaban -> 'posisi') x);
    if coalesce(array_length(v_labels, 1), 0)
       <> (select count(distinct x) from jsonb_array_elements_text(p_jawaban -> 'posisi') x) then
      raise exception 'one or more display positions do not exist on this item';
    end if;
    v_value := jsonb_build_object('pilihan', to_jsonb(coalesce(v_labels, '{}'::text[])));

  else
    raise exception 'item type % has no learner answer path in this phase (OD-8)', v_type;
  end if;

  -- the counted answer of this question, read under the sitting's row lock (the gate above holds it)
  select r.* into v_counted from public.responses r
   where r.presented_item_id = p_presented_item and r.is_final
   order by r.generasi desc, r.client_seq desc limit 1;

  -- a number already held goes straight to submit_response: a repeat is acknowledged, another answer is «number taken»
  v_taken := exists (select 1 from public.responses r
                      where r.presented_item_id = p_presented_item and r.client_seq = p_client_seq);

  -- coalesce: an empty stamp on either side is no match, never «unknown»
  v_counts := v_counted.id is null
              or coalesce(v_counted.id = p_dilihat, false)
              or coalesce(v_counted.client_asserted_at = any (p_sendiri), false)
              or coalesce(v_counted.client_asserted_at = p_client_asserted_at, false);

  -- the same answer under the same number but another stamp is another choice, not a repeat of this request: «number
  -- taken», so it is renumbered and judged, never acknowledged in place of a row it is not
  if v_scorable and v_taken and p_sendiri is not null and exists (
       select 1 from public.responses r
        where r.presented_item_id = p_presented_item and r.client_seq = p_client_seq
          and r.value_digest = public.content_digest(v_value::text) and r.client_asserted_at is distinct from p_client_asserted_at
          and r.id is distinct from v_counted.id) then
    raise exception 'client_seq % already holds another choice for this item', p_client_seq
      using errcode = 'PR001',
            detail = (select max(r.client_seq)::text from public.responses r where r.presented_item_id = p_presented_item);
  end if;

  if v_scorable and not v_taken then
    if not v_counts and p_sendiri is null then
      raise exception 'a later answer of this question counts, and this request does not say it was seen'
        using errcode = 'PR008';
    end if;
    if v_counts and v_counted.id is not null and p_client_seq < v_counted.client_seq then
      raise exception 'client_seq % is below the counted answer of this question', p_client_seq
        using errcode = 'PR001',
              detail = (select max(r.client_seq)::text from public.responses r where r.presented_item_id = p_presented_item);
    end if;
  end if;

  select r.response_id, r.outcome into v_rid, v_out
    from public.submit_response(p_presented_item, p_client_seq, v_value,
                                p_client_asserted_at, v_mode, v_scorable and v_counts) r;

  if v_out = 'RECORDED' then
    insert into public.answer_bases (response_id, session_id, refused, own_stamps)
    values (v_rid, v_session, v_scorable and not v_counts, coalesce(p_sendiri, '{}'));
  end if;

  -- the reply says whether that row counts now
  select r.* into v_row from public.responses r where r.id = v_rid;
  response_id := v_rid;
  outcome := case
    when v_rid = (select r.id from public.responses r
                   where r.presented_item_id = p_presented_item and r.is_final
                   order by r.generasi desc, r.client_seq desc limit 1) then v_out
    when not v_row.is_final and v_deadline is not null and v_row.received_at > v_deadline + make_interval(secs => v_grace)
      then v_out || '+retained_unscored'
    else v_out || '+superseded' end;
  return next;
end $$;

revoke all on function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode, uuid, timestamptz[])
  from public, anon, authenticated;
grant execute on function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode, uuid, timestamptz[])
  to authenticated, service_role;

drop function public.session_answers(uuid);

create function public.session_answers(p_session uuid)
returns table (presented_item_id uuid, client_seq integer, posisi jsonb, received_at timestamptz, response_id uuid)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.session_is_mine(p_session) then
    raise exception 'this session belongs to someone else';
  end if;
  -- D2-R (R-h; Sharon's condition 2): on a certifying sitting, its learner's own answers are read only while it is open
  -- (to resume it); once it is finished, its result is counts only, by every route
  if exists (select 1 from public.assessment_sessions s where s.id = p_session and s.bersertifikasi
              and s.status not in ('CREATED', 'IN_PROGRESS', 'PAUSED')) then
    raise exception using errcode = 'PR081', detail = 'RESULT_COUNTS_ONLY',
      message = 'a certifying result discloses counts only: the answers of a finished sitting are not shown';
  end if;
  return query
    select c.presented_item_id, c.client_seq,
           case when jsonb_typeof(c.value -> 'pilihan') = 'array'
                then (select coalesce(jsonb_agg(d.display_position order by d.display_position), '[]'::jsonb)
                        from public.option_display_order(p_session, p.item_id) d
                       where d.label in (select x from jsonb_array_elements_text(c.value -> 'pilihan') x))
                else (select to_jsonb(d.display_position)
                        from public.option_display_order(p_session, p.item_id) d
                       where d.label = (c.value ->> 'pilihan'))
           end,
           c.received_at, c.id
      from public.presented_items p
      join lateral (select r.id, r.presented_item_id, r.client_seq, r.value, r.received_at from public.responses r
                     where r.presented_item_id = p.id and r.is_final
                     order by r.generasi desc, r.client_seq desc limit 1) c on true
     where p.session_id = p_session
     order by p.position;
end $$;

revoke all on function public.session_answers(uuid) from public, anon, authenticated;
grant execute on function public.session_answers(uuid) to authenticated, service_role;

-- each uncounted row of the caller's own sitting, and why
create or replace function public.session_uncounted(p_session uuid)
returns table (presented_item_id uuid, sebab text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if not public.session_is_mine(p_session) then
    raise exception 'this session belongs to someone else';
  end if;
  return query
    select r.presented_item_id,
           case when not coalesce(b.refused, false) then 'TERLAMBAT'
                when exists (select 1 from public.responses c join public.answer_bases cb on cb.response_id = c.id
                              where c.presented_item_id = r.presented_item_id and c.is_final
                                and r.client_asserted_at = any (cb.own_stamps)) then 'DIGANTI_SENDIRI'
                else 'DITOLAK' end
      from public.responses r left join public.answer_bases b on b.response_id = r.id
     where r.session_id = p_session and not r.is_final;
end $$;

revoke all on function public.session_uncounted(uuid) from public, anon, authenticated;
grant execute on function public.session_uncounted(uuid) to authenticated, service_role;

insert into public.client_rpc_registry (function_name, exposure, note) values
  ('session_uncounted', 'LEARNER', 'why each stored answer of the caller''s own sitting that is not counted is not; no answer, key or score')
on conflict (function_name) do nothing;

do $$
declare v_fn regprocedure := 'public.record_answer(uuid,integer,jsonb,timestamptz,public.receipt_mode,uuid,timestamptz[])'::regprocedure;
begin
  if (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('record_answer', 'session_answers')) <> 2 then
    raise exception 'there must be one record_answer and one session_answers: an older form left beside them is the uncorrected path';
  end if;
  if not has_function_privilege('authenticated', v_fn, 'execute') or has_function_privilege('anon', v_fn, 'execute')
     or not has_function_privilege('authenticated', 'public.session_answers(uuid)', 'execute')
     or has_function_privilege('anon', 'public.session_answers(uuid)', 'execute') then
    raise exception 'the two functions do not have the grants they had';
  end if;
  if has_table_privilege('authenticated', 'public.answer_bases', 'select') or has_function_privilege('anon', 'public.session_uncounted(uuid)', 'execute') then
    raise exception 'why a row is not counted is read only through session_uncounted, by its own learner';
  end if;
  if position('pengerjaan_gerbang' in pg_get_functiondef(v_fn)) = 0 then
    raise exception 'record_answer lost its gate';
  end if;
end $$;
