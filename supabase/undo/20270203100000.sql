-- Undo of 20270203100000 (an answer is recorded with what it was chosen over). Run by hand, never by the migration
-- runner, together with the app build that does not send p_dilihat and p_sendiri.
-- ONLY UNDER THE CONDITIONS OF THE RELEASE: no assessment open and none able to start until database and app are both
-- back (a platform maintenance window); database and app go back together or neither does.
--
-- record_answer is restored to its previous signature and body. session_answers is restored to its previous signature
-- and KEEPS returning the counted row only: answers kept uncounted while the migration was live stay in the table as
-- evidence and must not be read back as the learner's answer. No row is changed or removed: answer_bases (why a row
-- was not counted) stays, unread.
drop function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode, uuid, timestamptz[]);
drop function public.session_uncounted(uuid);
delete from public.client_rpc_registry where function_name = 'session_uncounted';

create function public.record_answer(
  p_presented_item uuid, p_client_seq integer, p_jawaban jsonb,
  p_client_asserted_at timestamptz default now(),
  p_receipt_mode public.receipt_mode default 'LIVE')
returns table (response_id uuid, outcome text)
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_session uuid; v_item uuid; v_type public.item_type;
  v_ok boolean; v_reason text; v_value jsonb; v_label text; v_labels text[];
  v_deadline timestamptz; v_grace integer; v_mode public.receipt_mode; v_scorable boolean;
  v_rid uuid; v_out text;
begin
  select p.session_id, p.item_id into v_session, v_item
    from public.presented_items p where p.id = p_presented_item;
  if v_session is null then raise exception 'unknown presented item %', p_presented_item; end if;
  perform public.pengerjaan_gerbang(v_session, 'ANSWER');   -- A1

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

  select r.response_id, r.outcome into v_rid, v_out
    from public.submit_response(p_presented_item, p_client_seq, v_value,
                                p_client_asserted_at, v_mode, v_scorable) r;

  response_id := v_rid;
  outcome := case when v_scorable then v_out else v_out || '+retained_unscored' end;
  return next;
end $$;

revoke all on function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode) from public, anon, authenticated;
grant execute on function public.record_answer(uuid, integer, jsonb, timestamptz, public.receipt_mode) to authenticated, service_role;

drop function public.session_answers(uuid);

create function public.session_answers(p_session uuid)
returns table (presented_item_id uuid, client_seq integer, posisi jsonb, received_at timestamptz)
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
           c.received_at
      from public.presented_items p
      join lateral (select r.id, r.presented_item_id, r.client_seq, r.value, r.received_at from public.responses r
                     where r.presented_item_id = p.id and r.is_final
                     order by r.generasi desc, r.client_seq desc limit 1) c on true
     where p.session_id = p_session
     order by p.position;
end $$;

revoke all on function public.session_answers(uuid) from public, anon, authenticated;
grant execute on function public.session_answers(uuid) to authenticated, service_role;
