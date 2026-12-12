-- AR-79 · E7 (C-8, L-71): a teacher and a head of department RAISE a wrong answer key; only the school administrator
-- decides. A raise changes no key, proposes no key and shows no content.
--
-- THE FAULT: ajukan_koreksi_kunci is the owner's act (CAN_PUBLISH in the owning school). The people who SEE a wrong key
-- (the class's teacher, the head of department, whose learners sat the question) had no door, so a wrong key waited for
-- someone to notice it from the other side.
--
-- THE CURE (Sharon's E7 binding, E7-CONTENT-CHECKLIST items 1 to 12; Addendum 1):
--   * key_reports: ONE open report per (item, reporting school). key_report_raises: one row per (report, reporter) with
--     the closed reason and the optional note (0 to 300). Both INSTITUTION_SCOPED, RLS on, NO client grant, written and
--     read only through the functions below. The note lives only in a raise row and only the reporting school reads it.
--   * WHO MAY RAISE (kunci_pelapor_sekolah, the one authority): the TEACHER (EDUCATOR over the class's place) of a class
--     that presented the question in at least one FINISHED sitting (SUBMITTED or FINALIZED), and a HEAD OF DEPARTMENT of
--     that class's school. Nobody else: not a learner, not another class's teacher, not an administrator.
--   * NO ORACLE: the raise authorises FIRST. A missing, unpresented or unreachable question, a learner, a stranger and a
--     signed-out caller all meet the SAME refusal (REPORT_NOT_ALLOWED), before the reason or the note is looked at.
--   * WHAT CROSSES A SCHOOL: the owner of OWNED content reads the report in its own school's section (reporter, reason,
--     note: the same school). The owner of DISTRIBUTED content reads, per question, a count of reports from other
--     schools and the four closed reasons with counts: no school, no reporter, no note (kunci_laporan_masuk).
--   * THE WAITING COUNT (one authority: menunggu_saya, kind «koreksi»): ONE per question with an open report, for the
--     content owner's decider only (koreksi_pemilik), whichever schools raised it. A RECEIVING school's own report adds
--     nothing to its own admin's count (that admin cannot decide the key).
--   * A raise is not a proposal: ajukan_koreksi_kunci still refuses a teacher. When the owner proposes a correction of
--     the question, its open reports become PROPOSED (kunci_laporan_diajukan, called by ajukan_koreksi_kunci); the
--     owner may also dismiss them with a closed code (kunci_laporan_tolak). Every raise and every change is audited
--     with codes and ids only, never the note.
--   * L1-F4: the reporter column is guarded (an insert naming an anonymised person is refused). Anonymising a reporter
--     blocks nothing and leaves no name in an owner-visible row (the owner's read carries no name at all).
--
-- Refusals are PR230 with the code in DETAIL (laporan_tolak). ADR-0021: every function is revoked from PUBLIC, anon and
-- service_role; the five client functions are executable by authenticated alone.

create or replace function public.laporan_tolak(p_code text)
returns void language plpgsql set search_path = public, pg_temp as $$
begin
  raise exception using
    errcode = 'PR230',
    detail  = p_code,
    message = case p_code
      when 'REPORT_NOT_ALLOWED'      then 'a wrong key is reported by the teacher of a class that sat the question, or by a head of department of that school'
      when 'REPORT_REASON_INVALID'   then 'the reason is one of the four closed reasons'
      when 'REPORT_NOTE_TOO_LONG'    then 'the note is at most 300 characters'
      when 'REPORT_DAILY_CAP'        then 'a person reports at most 20 questions in a day'
      when 'REPORT_DISMISSAL_INVALID' then 'a dismissal is one of the closed codes'
      when 'REPORT_TOO_MANY'         then 'the reporter''s state is read for at most 500 questions at a time'
      else 'the report could not be saved' end;
end $$;
revoke all on function public.laporan_tolak(text) from public, anon, authenticated, service_role;

-- ═══════════════════════════════════════════════════════════ the tables
-- created_at is the clock's own time, not the transaction's: the latest report of a school on a question is read by it, and two reports made in one
-- transaction must still order (a proposal's and the raise after it)
create table public.key_reports (
  id                   uuid primary key default gen_random_uuid(),
  institution_id       uuid not null references public.institutions(id),
  owner_institution_id uuid not null references public.institutions(id),
  item_id              uuid not null references public.items(id),
  status               text not null default 'OPEN' check (status in ('OPEN', 'PROPOSED', 'DISMISSED')),
  dismissal_code       text check (dismissal_code in ('KEY_STANDS', 'OTHER')),
  correction_id        uuid references public.key_corrections(id),
  created_at           timestamptz not null default clock_timestamp(),
  decided_at           timestamptz,
  constraint key_reports_dismissal check ((status = 'DISMISSED') = (dismissal_code is not null)),
  constraint key_reports_decided check ((status = 'OPEN') = (decided_at is null))
);
create unique index key_reports_satu_terbuka on public.key_reports (item_id, institution_id) where status = 'OPEN';
create index key_reports_pemilik on public.key_reports (owner_institution_id) where status = 'OPEN';
alter table public.key_reports enable row level security;
revoke all on table public.key_reports from public, anon, authenticated, service_role;
comment on table public.key_reports is
  'E7: a wrong-key report of one question by one reporting school (institution_id); open once per (item, school). Read only through functions.';

create table public.key_report_raises (
  id                 uuid primary key default gen_random_uuid(),
  report_id          uuid not null references public.key_reports(id),
  institution_id     uuid not null references public.institutions(id),
  reporter_person_id uuid not null references public.persons(id),
  reason_code        text not null check (reason_code in ('KEY_WRONG', 'MANY_RIGHT', 'NONE_RIGHT', 'UNCLEAR')),
  note               text check (note is null or char_length(note) <= 300),
  created_at         timestamptz not null default clock_timestamp(),
  unique (report_id, reporter_person_id)
);
create index key_report_raises_pelapor on public.key_report_raises (reporter_person_id, created_at);
alter table public.key_report_raises enable row level security;
revoke all on table public.key_report_raises from public, anon, authenticated, service_role;
comment on table public.key_report_raises is
  'E7: one reporter''s raise on a report: the closed reason and the optional note (0 to 300). The note is read only by the reporting school.';

insert into public.record_class_registry values
  ('key_reports', 'INSTITUTION_SCOPED', 'E7: a wrong-key report of one question by one reporting school; read through functions only'),
  ('key_report_raises', 'INSTITUTION_SCOPED', 'E7: a reporter''s raise (closed reason, optional note) on a wrong-key report; append-only; read through functions only')
on conflict do nothing;

-- the reporter is a person attached to a row: an anonymised person is given nothing new (L1-F4)
insert into public.orang_lampiran (tabel, kolom, kelas, alasan) values
  ('key_report_raises', 'reporter_person_id', 'DIJAGA', 'a raise names its reporter and may carry a note about a learner; refused for an anonymised person')
on conflict do nothing;
create trigger _l1f4_key_report_raises_reporter_person_id before insert on public.key_report_raises
  for each row execute function public.orang_lampiran_jaga('reporter_person_id', 'person');

-- a raise is history; a report only ever leaves OPEN, once
create trigger key_report_raises_append_only before update or delete on public.key_report_raises
  for each row execute function public.c1w_tambahan_saja();

create or replace function public.key_reports_guard() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op = 'DELETE' then raise exception 'a key report is kept, never deleted'; end if;
  if old.status <> 'OPEN' then raise exception 'a decided key report is not rewritten'; end if;
  if new.id <> old.id or new.institution_id <> old.institution_id or new.owner_institution_id <> old.owner_institution_id
     or new.item_id <> old.item_id or new.created_at <> old.created_at or new.status = 'OPEN' then
    raise exception 'a key report changes only by being proposed or dismissed';
  end if;
  return new;
end $$;
revoke all on function public.key_reports_guard() from public, anon, authenticated, service_role;
create trigger key_reports_guard before update or delete on public.key_reports
  for each row execute function public.key_reports_guard();

-- ═══════════════════════════════════════════════════════════ who may raise: the one authority
-- The reporting school of p_person for p_item, or null. The teacher of a class that presented the question in a
-- finished sitting (an EDUCATOR role whose place covers the class), or a head of department of the class's school.
create or replace function public.kunci_pelapor_sekolah(p_person uuid, p_item uuid)
returns uuid language sql stable security definer set search_path = public, pg_temp as $$
  select s.institution_id
    from public.presented_items pi
    join public.assessment_sessions s on s.id = pi.session_id
   where p_person is not null and p_item is not null
     and pi.item_id = p_item
     and s.status in ('SUBMITTED', 'FINALIZED')
     and coalesce(s.class_node_id, s.cohort_node_id) is not null
     and not public.session_is_professional(s.id)
     and exists (select 1 from public.role_assignments ra
                  where ra.person_id = p_person and ra.revoked_at is null
                    and now() >= ra.valid_from and now() < ra.valid_until
                    and ((ra.role = 'EDUCATOR' and ra.scope_node_id is not null
                          and (select o.jalur from public.org_nodes o where o.id = coalesce(s.class_node_id, s.cohort_node_id))
                              @> array[ra.scope_node_id])
                         or (ra.role = 'HEAD_OF_DEPARTMENT' and ra.institution_id = s.institution_id)))
   order by s.institution_id limit 1
$$;
revoke all on function public.kunci_pelapor_sekolah(uuid, uuid) from public, anon, authenticated, service_role;

-- ═══════════════════════════════════════════════════════════ the raise
create or replace function public.kunci_laporan_kirim(p_item uuid, p_sebab text, p_catatan text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id(); v_inst uuid; v_owner uuid; v_report uuid; v_baru boolean;
        v_sebab text := btrim(coalesce(p_sebab, '')); v_catatan text := nullif(btrim(coalesce(p_catatan, '')), '');
        v_raise uuid;
begin
  -- AUTHORISE FIRST: the same refusal for a missing question, an unpresented one, a learner, a stranger, no one signed in
  v_inst := public.kunci_pelapor_sekolah(v_me, p_item);
  if v_me is null or v_inst is null then perform public.laporan_tolak('REPORT_NOT_ALLOWED'); end if;
  if v_sebab not in ('KEY_WRONG', 'MANY_RIGHT', 'NONE_RIGHT', 'UNCLEAR') then perform public.laporan_tolak('REPORT_REASON_INVALID'); end if;
  if char_length(v_catatan) > 300 then perform public.laporan_tolak('REPORT_NOTE_TOO_LONG'); end if;
  -- the daily cap is counted under the person's own lock, so two raises at once cannot both pass the twentieth
  perform pg_advisory_xact_lock(hashtextextended('key_report_raise:' || v_me::text, 0));
  if (select count(*) from public.key_report_raises x where x.reporter_person_id = v_me and x.created_at > now() - interval '24 hours') >= 20 then
    perform public.laporan_tolak('REPORT_DAILY_CAP');
  end if;
  select i.institution_id into v_owner from public.items i where i.id = p_item;
  insert into public.key_reports (institution_id, owner_institution_id, item_id)
  values (v_inst, v_owner, p_item)
  on conflict (item_id, institution_id) where status = 'OPEN' do nothing
  returning id into v_report;
  v_baru := v_report is not null;
  if v_report is null then
    select r.id into v_report from public.key_reports r where r.item_id = p_item and r.institution_id = v_inst and r.status = 'OPEN';
  end if;
  insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code, note)
  values (v_report, v_inst, v_me, v_sebab, v_catatan)
  on conflict (report_id, reporter_person_id) do nothing
  returning id into v_raise;
  if v_raise is not null then
    perform public.audit_write('key_report.raised', 'key_reports', v_report::text, v_inst,
      jsonb_build_object('report', v_report, 'item', p_item, 'reason', v_sebab, 'new_report', v_baru));
  end if;
  return jsonb_build_object('ok', true, 'baru', v_baru, 'sudah', v_raise is null);
end $$;
revoke all on function public.kunci_laporan_kirim(uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function public.kunci_laporan_kirim(uuid, text, text) to authenticated;

-- The reporter's own state for the questions a page shows: ONE row per question the caller may report (no oracle: nothing
-- for any other question), saying whether the material is the reporter's school's own (`milik`) and the LATEST report of
-- the reporter's school on it (`status` OPEN, PROPOSED or DISMISSED, with the dismissal `kode`), or no state at all. At
-- most 500 questions a call: more is refused (REPORT_TOO_MANY), never answered empty or cut; the page asks in chunks.
create or replace function public.kunci_laporan_saya(p_items uuid[])
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id();
begin
  if v_me is null then return '[]'::jsonb; end if;
  if cardinality(coalesce(p_items, '{}')) > 500 then perform public.laporan_tolak('REPORT_TOO_MANY'); end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('item', x.item, 'milik', i.institution_id = x.sekolah,
             'status', r.status, 'kode', r.dismissal_code,
             'dari_saya', exists (select 1 from public.key_report_raises w where w.report_id = r.id and w.reporter_person_id = v_me)))
      from (select u.item, public.kunci_pelapor_sekolah(v_me, u.item) as sekolah
              from (select distinct v as item from unnest(coalesce(p_items, '{}')) v) u) x
      join public.items i on i.id = x.item
      left join lateral (select k.* from public.key_reports k where k.item_id = x.item and k.institution_id = x.sekolah
                          order by k.created_at desc, k.id desc limit 1) r on true
     where x.sekolah is not null), '[]'::jsonb);
end $$;
revoke all on function public.kunci_laporan_saya(uuid[]) from public, anon, authenticated, service_role;
grant execute on function public.kunci_laporan_saya(uuid[]) to authenticated;

-- ═══════════════════════════════════════════════════════════ the reading school's own reports
-- The reports of the schools the caller ADMINISTERS (CAN_PUBLISH through a role inside the school), as the reporting
-- school: reporter, reason, note. Nothing through the content tables, so a receiving school's admin reads it too.
-- Anyone else (a head of department, a teacher, a learner, a stranger) gets the empty answer.
create or replace function public.kunci_laporan_sekolah()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id();
begin
  if v_me is null then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'laporan', w.report_id, 'angkat', w.id, 'sekolah', (select n.name from public.institutions n where n.id = r.institution_id),
             'milik', r.owner_institution_id = r.institution_id,
             'item', case when r.owner_institution_id = r.institution_id then r.item_id end,
             'course', case when r.owner_institution_id = r.institution_id then public.soal_kursus(r.item_id) end,
             'pelapor', case when p.anonymized_at is null then p.display_name end,
             'sebab', w.reason_code, 'catatan', w.note, 'pada', w.created_at,
             'status', r.status, 'kode', r.dismissal_code)
           order by (r.status <> 'OPEN'), w.created_at, w.id)
      from public.key_report_raises w
      join public.key_reports r on r.id = w.report_id and (r.status = 'OPEN' or r.decided_at > now() - interval '30 days')
      join public.persons p on p.id = w.reporter_person_id
     where public.peran_tenant_punya(v_me, 'CAN_PUBLISH', r.institution_id)), '[]'::jsonb);
end $$;
revoke all on function public.kunci_laporan_sekolah() from public, anon, authenticated, service_role;
grant execute on function public.kunci_laporan_sekolah() to authenticated;

-- ═══════════════════════════════════════════════════════════ the owner's counts
-- For the questions of the schools the caller decides for (koreksi_pemilik): the open reports from OTHER schools as
-- counts and the four closed reasons with counts. No school, no reporter, no note, ever.
create or replace function public.kunci_laporan_masuk()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id();
begin
  if v_me is null then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'item', g.item_id, 'course', public.soal_kursus(g.item_id),
             'paket', (select c.title from public.courses c where c.id = public.soal_kursus(g.item_id)),
             'sekolah', g.n_sekolah, 'laporan', g.n_laporan,
             'sebab', jsonb_build_object('KEY_WRONG', g.k1, 'MANY_RIGHT', g.k2, 'NONE_RIGHT', g.k3, 'UNCLEAR', g.k4),
             'tertua', g.tertua) order by g.tertua, g.item_id)
      from (select r.item_id, r.owner_institution_id,
                   count(distinct r.id) as n_sekolah, count(w.id) as n_laporan,
                   count(w.id) filter (where w.reason_code = 'KEY_WRONG') as k1,
                   count(w.id) filter (where w.reason_code = 'MANY_RIGHT') as k2,
                   count(w.id) filter (where w.reason_code = 'NONE_RIGHT') as k3,
                   count(w.id) filter (where w.reason_code = 'UNCLEAR') as k4,
                   min(r.created_at) as tertua
              from public.key_reports r
              join public.key_report_raises w on w.report_id = r.id
             where r.status = 'OPEN' and r.institution_id <> r.owner_institution_id
               /* e7:masuk-pemilik */ and public.koreksi_pemilik(v_me, r.owner_institution_id)
             group by r.item_id, r.owner_institution_id) g), '[]'::jsonb);
end $$;
revoke all on function public.kunci_laporan_masuk() from public, anon, authenticated, service_role;
grant execute on function public.kunci_laporan_masuk() to authenticated;

-- ═══════════════════════════════════════════════════════════ the owner's decisions on the reports
-- the question and the versions before it: what a report of any of them is about
create or replace function public.kunci_laporan_garis(p_item uuid)
returns setof uuid language sql stable security definer set search_path = public, pg_temp as $$
  select x.item_id from public.soal_leluhur_sah(public.soal_ujung(p_item)) x
$$;
revoke all on function public.kunci_laporan_garis(uuid) from public, anon, authenticated, service_role;

-- called by ajukan_koreksi_kunci: the question's open reports become PROPOSED (the correction waits for its second person)
create or replace function public.kunci_laporan_diajukan(p_item uuid, p_correction uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare r record;
begin
  for r in update public.key_reports k set status = 'PROPOSED', correction_id = p_correction, decided_at = now()
            where k.status = 'OPEN' and k.item_id in (select public.kunci_laporan_garis(p_item))
        returning k.id, k.institution_id, k.item_id loop
    perform public.audit_write('key_report.proposed', 'key_reports', r.id::text, r.institution_id,
      jsonb_build_object('report', r.id, 'item', r.item_id, 'correction', p_correction));
  end loop;
end $$;
revoke all on function public.kunci_laporan_diajukan(uuid, uuid) from public, anon, authenticated, service_role;

-- the owner's decider dismisses a question's open reports with a closed code; the reporting school learns it as the outcome
create or replace function public.kunci_laporan_tolak(p_item uuid, p_kode text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id(); v_owner uuid; r record; n int := 0;
begin
  select i.institution_id into v_owner from public.items i where i.id = p_item;
  if v_me is null or v_owner is null or not public.koreksi_pemilik(v_me, v_owner) then
    perform public.laporan_tolak('REPORT_NOT_ALLOWED');
  end if;
  if p_kode is null or p_kode not in ('KEY_STANDS', 'OTHER') then perform public.laporan_tolak('REPORT_DISMISSAL_INVALID'); end if;
  for r in update public.key_reports k set status = 'DISMISSED', dismissal_code = p_kode, decided_at = now()
            where k.status = 'OPEN' and k.owner_institution_id = v_owner and k.item_id in (select public.kunci_laporan_garis(p_item))
        returning k.id, k.institution_id, k.item_id loop
    n := n + 1;
    perform public.audit_write('key_report.dismissed', 'key_reports', r.id::text, r.institution_id,
      jsonb_build_object('report', r.id, 'item', r.item_id, 'code', p_kode));
  end loop;
  return jsonb_build_object('ok', true, 'ditutup', n);
end $$;
revoke all on function public.kunci_laporan_tolak(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.kunci_laporan_tolak(uuid, text) to authenticated;

-- ═══════════════════════════════════════════════════════════ the proposal marks the reports (ajukan_koreksi_kunci, in place)
do $$
declare v_def text; v_old text := E'  return jsonb_build_object(''ok'', true, ''koreksi'', v_id, ''item'', v_t, ''kunci_lama''';
begin
  v_def := pg_get_functiondef('public.ajukan_koreksi_kunci(uuid,text[],text)'::regprocedure);
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then
    raise exception 'E7: ajukan_koreksi_kunci does not end where it did';
  end if;
  execute replace(v_def, v_old, E'  perform public.kunci_laporan_diajukan(v_t, v_id);\n' || v_old);
end $$;

-- ═══════════════════════════════════════════════════════════ the waiting count, kind «koreksi» (menunggu_saya, in place)
-- ONE per question with an open report, for the content owner's decider whichever school raised it (Addendum 1). A
-- receiving school's report is counted for its owner, never for the receiver.
do $$
declare v_def text; v_old text := E'    -- integritas: an observation with no review yet';
begin
  v_def := pg_get_functiondef('public.menunggu_saya()'::regprocedure);
  if (length(v_def) - length(replace(v_def, v_old, ''))) / length(v_old) <> 1 then
    raise exception 'E7: menunggu_saya has no integritas line where it had';
  end if;
  execute replace(v_def, v_old,
    E'    -- koreksi (E7): ONE per question with an open wrong-key report, for the content owner''s decider only\n'
 || E'    select ''koreksi'', min(r.created_at), r.owner_institution_id\n'
 || E'      from public.key_reports r\n'
 || E'     where r.status = ''OPEN'' /* e7:laporan-pemilik */ and public.koreksi_pemilik(v_me, r.owner_institution_id)\n'
 || E'     group by r.item_id, r.owner_institution_id\n'
 || E'    union all\n' || v_old);
end $$;

-- ═══════════════════════════════════════════════════════════ the client door
insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('kunci_laporan_kirim', 'STAFF',
   'E7 (C-8, L-71): a teacher of a class that sat the question in a finished sitting, or a head of department of that school, '
   || 'reports a wrong key (an EDUCATOR role over the class, or a HEAD_OF_DEPARTMENT role at its school): a closed reason and an optional note (0 to 300). Authorises first (kunci_pelapor_sekolah): the same '
   || 'refusal for every other caller and for a question they did not meet. Proposes no key, changes no key, returns no content. PR230.',
   'SCOPE', 'EDUCATOR'),
  ('kunci_laporan_saya', 'STAFF',
   'E7: for the questions a page shows, whether the caller''s school has an open report: only for questions the caller may report.',
   'SCOPE', 'EDUCATOR'),
  ('kunci_laporan_sekolah', 'STAFF',
   'E7: the reports of the schools the caller administers (CAN_PUBLISH through a role in the school), as the reporting school: '
   || 'reporter, reason, note. Not through the content tables; the empty answer for everyone else.',
   'CAPABILITY', 'CAN_PUBLISH'),
  ('kunci_laporan_masuk', 'STAFF',
   'E7: for the content the caller decides for (koreksi_pemilik), the open reports from OTHER schools as counts and the four closed '
   || 'reasons with counts: no school, no reporter, no note.',
   'CAPABILITY', 'CAN_PUBLISH'),
  ('kunci_laporan_tolak', 'STAFF',
   'E7: the content owner''s decider dismisses a question''s open reports with a closed code (KEY_STANDS, OTHER); audited.',
   'CAPABILITY', 'CAN_PUBLISH')
on conflict (function_name) do update set exposure = excluded.exposure, note = excluded.note,
  authorization_kind = excluded.authorization_kind, authorization_requirement = excluded.authorization_requirement;

-- ═══════════════════════════════════════════════════════════ what stands (the last block; a refusal here undoes the migration)
do $$
declare f text; r record;
begin
  foreach f in array array['kunci_laporan_kirim(uuid,text,text)', 'kunci_laporan_saya(uuid[])', 'kunci_laporan_sekolah()',
                           'kunci_laporan_masuk()', 'kunci_laporan_tolak(uuid,text)'] loop
    if not has_function_privilege('authenticated', 'public.' || f, 'execute')
       or has_function_privilege('anon', 'public.' || f, 'execute')
       or has_function_privilege('service_role', 'public.' || f, 'execute')
       or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                   where p.oid = ('public.' || f)::regprocedure and a.grantee = 0) then
      raise exception 'E7: % is not executable by authenticated alone', f;
    end if;
  end loop;
  foreach f in array array['laporan_tolak(text)', 'kunci_pelapor_sekolah(uuid,uuid)', 'kunci_laporan_garis(uuid)',
                           'kunci_laporan_diajukan(uuid,uuid)', 'key_reports_guard()'] loop
    if has_function_privilege('authenticated', 'public.' || f, 'execute') or has_function_privilege('anon', 'public.' || f, 'execute')
       or has_function_privilege('service_role', 'public.' || f, 'execute')
       or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                   where p.oid = ('public.' || f)::regprocedure and a.grantee = 0) then
      raise exception 'E7: % is reachable by a client role', f;
    end if;
  end loop;
  -- every function pins its search_path and no client function takes a school or a reporter as an argument
  for r in select p.proname, p.proconfig, pg_get_function_identity_arguments(p.oid) as args from pg_proc p
            where p.pronamespace = 'public'::regnamespace and (p.proname like 'kunci_laporan\_%' or p.proname = 'kunci_pelapor_sekolah') loop
    if r.proconfig is null or not exists (select 1 from unnest(r.proconfig) c where c like 'search_path=%') then
      raise exception 'E7: % has no pinned search_path', r.proname;
    end if;
    if r.args ~* '(institution|sekolah|person|pelapor|orang)' and r.proname <> 'kunci_pelapor_sekolah' then
      raise exception 'E7: % takes a school or a person as an argument', r.proname;
    end if;
  end loop;
  if (select count(*) from public.client_rpc_registry where function_name like 'kunci\_laporan\_%') <> 5 then
    raise exception 'E7: the five client functions are not registered once each';
  end if;
  if exists (select 1 from pg_tables t where t.schemaname = 'public' and t.tablename in ('key_reports', 'key_report_raises') and not t.rowsecurity)
     or has_table_privilege('authenticated', 'public.key_reports', 'select,insert,update,delete')
     or has_table_privilege('anon', 'public.key_reports', 'select,insert,update,delete')
     or has_table_privilege('service_role', 'public.key_reports', 'select,insert,update,delete')
     or has_table_privilege('authenticated', 'public.key_report_raises', 'select,insert,update,delete')
     or has_table_privilege('anon', 'public.key_report_raises', 'select,insert,update,delete')
     or has_table_privilege('service_role', 'public.key_report_raises', 'select,insert,update,delete') then
    raise exception 'E7: a report table is not under RLS with no client grant';
  end if;
  if (select count(*) from public.record_class_registry where table_name in ('key_reports', 'key_report_raises')
        and portability = 'INSTITUTION_SCOPED') <> 2 then
    raise exception 'E7: the report tables are not both INSTITUTION_SCOPED';
  end if;
  if position('kunci_laporan_diajukan' in pg_get_functiondef('public.ajukan_koreksi_kunci(uuid,text[],text)'::regprocedure)) = 0
     or position('e7:laporan-pemilik' in pg_get_functiondef('public.menunggu_saya()'::regprocedure)) = 0 then
    raise exception 'E7: ajukan_koreksi_kunci or menunggu_saya was not patched';
  end if;
end $$;
