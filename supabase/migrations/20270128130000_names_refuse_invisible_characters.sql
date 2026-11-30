-- AR-79 · AR-B L-151 (Sharon's J8-L151-L149-ACCESS.md cabe37ed and pre-review B6; her 05:51Z character set; Daisy's
-- ARB-KATA §L-151). A NAME IS TEXT A PERSON CAN READ.
--
-- A name is printed on reports, cards and certificates and read aloud by staff. A bidi override (U+202E) or a
-- zero-width character can make one name print as another, and a control character can break a line. Until now
-- persons.display_name had a length CHECK only, nama_kanonik refused [[:cntrl:]] only, and the intake trimmed.
--
--   1. nama_bersih(text): ONE pattern, Sharon's set: C0 + DEL, C1, U+061C, U+200E/F, U+202A-E, U+2066-9, U+200B-D,
--      U+2060, U+FEFF, U+00AD, U+180E, U+2028/9. persons_display_name_bersih holds it for every writer (about thirty
--      write persons); nama_kanonik and import_row_problems say the same before anything is stored.
--   2. Digits or markup («Citra 123 <b>») are not refused: names are names. They are FLAGGED at intake
--      (nama_perlu_periksa), listed in the preview, and «Catat» is held (NAMES_UNCHECKED) until the admin's
--      «Nama ini benar» (import_benarkan_nama, audited import.name_confirmed). Every renderer keeps the name as text.
--
-- Step 0 (Sharon B6): a stored name failing the pattern stops this migration with a count and no name; the owner
-- decides. Locally 0 of 239. Staging's count is Bob's, before the merge.

-- ---------------------------------------------------------------------------
-- 0. Step 0.
-- ---------------------------------------------------------------------------
do $$
declare v_gagal bigint;
begin
  select count(*) into v_gagal from public.persons
   where display_name ~ ('[' || chr(1) || '-' || chr(31) || chr(127) || chr(128) || '-' || chr(159) || chr(1564) || chr(8206) || chr(8207)
       || chr(8234) || '-' || chr(8238) || chr(8294) || '-' || chr(8297) || chr(8203) || '-' || chr(8205)
       || chr(8288) || chr(65279) || chr(173) || chr(6158) || chr(8232) || chr(8233) || ']');
  if v_gagal > 0 then
    raise exception 'L-151 step 0: % stored name(s) carry an invisible or control character; the owner decides before this runs', v_gagal;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. The one pattern, and the column that keeps it.
-- ---------------------------------------------------------------------------
create or replace function public.nama_bersih(p text)
returns boolean language sql immutable parallel safe set search_path = public, pg_temp as $$
  select p is null or p !~ ('[' || chr(1) || '-' || chr(31) || chr(127) || chr(128) || '-' || chr(159) || chr(1564) || chr(8206) || chr(8207)
       || chr(8234) || '-' || chr(8238) || chr(8294) || '-' || chr(8297) || chr(8203) || '-' || chr(8205)
       || chr(8288) || chr(65279) || chr(173) || chr(6158) || chr(8232) || chr(8233) || ']')
$$;
revoke all on function public.nama_bersih(text) from public, anon;
-- the CHECK runs as whoever writes persons; the function reads nothing
grant execute on function public.nama_bersih(text) to authenticated, service_role;

alter table public.persons add constraint persons_display_name_bersih check (public.nama_bersih(display_name));

-- nama_kanonik (20261112100000), restated: the same rule, so a rename refuses what the column would
create or replace function public.nama_kanonik(p text)
returns text
language sql immutable set search_path = public, pg_temp as $$
  select case when v = '' or length(v) > 200 or v ~ '[[:cntrl:]]' or not public.nama_bersih(v) then null else v end
    from (select btrim(regexp_replace(coalesce(p, ''), '[[:space:]]+', ' ', 'g')) as v) x
$$;
revoke all on function public.nama_kanonik(text) from public, anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. The intake's row check, restated from 20270128120000.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.import_row_problems(p_institution uuid, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_bad jsonb := '[]'::jsonb; v_name text; v_lahir text; v_nis text; v_node uuid; v_role text; v_person uuid;
        v_kind public.org_kind; v_active boolean;
begin
  v_name := btrim(coalesce(p_payload ->> 'display_name', ''));
  begin v_node := nullif(p_payload ->> 'node_id', '')::uuid;
  exception when others then v_bad := v_bad || to_jsonb('node_id is not a uuid'::text); end;
  begin v_person := nullif(p_payload ->> 'person_id', '')::uuid;
  exception when others then v_bad := v_bad || to_jsonb('person_id is not a uuid'::text); end;
  v_role := nullif(p_payload ->> 'role', '');

  if v_name = '' or length(v_name) > 200 then
    v_bad := v_bad || to_jsonb('display_name is missing or too long'::text);
  elsif not public.nama_bersih(v_name) then
    -- L-151: the same rule the column keeps (persons_display_name_bersih), said before anything is recorded
    v_bad := v_bad || to_jsonb('display_name contains invisible or control characters'::text);
  end if;

  -- L-127: the birth date, when given, is a date written YYYY-MM-DD; the NIS, when given, is short and is not already
  -- the school's record of another person (the same NIS at the same school is the same person: Sharon B5)
  v_lahir := nullif(btrim(coalesce(p_payload ->> 'lahir', '')), '');
  if v_lahir is not null then
    begin
      if v_lahir !~ '^\d{4}-\d{2}-\d{2}$' or to_char(v_lahir::date, 'YYYY-MM-DD') <> v_lahir then
        raise exception 'not a date';
      end if;
    exception when others then
      v_bad := v_bad || to_jsonb('birth date is not a date (YYYY-MM-DD)'::text);
    end;
  end if;
  v_nis := nullif(btrim(coalesce(p_payload ->> 'nis', '')), '');
  if v_nis is not null and length(v_nis) > 32 then
    v_bad := v_bad || to_jsonb('NIS is too long'::text);
  -- Sharon C127-1: «already recorded» is said of ANOTHER person's NIS; a registered learner linked with their own NIS is
  -- refused below by the one true reason (they already hold an identity here), not twice
  elsif v_nis is not null and exists (select 1 from public.person_nis n where n.institution_id = p_institution and n.nis = v_nis
                                         and n.person_id is distinct from v_person) then
    v_bad := v_bad || to_jsonb('this NIS is already recorded at this school'::text);
  end if;

  -- An existing person may be named only if this caller can already see them;
  -- otherwise a uuid probe becomes an existence oracle. NO MATCHING IS DONE:
  -- PINTAR never decides on its own that two people at two schools are one
  -- person, and this is the line where that temptation would live.
  if v_person is not null then
    if not exists (select 1 from public.persons p where p.id = v_person and p.anonymized_at is null)   -- L1-F4: as unknown
       or not public.person_visible_to_me(v_person) then
      v_bad := v_bad || to_jsonb('person_id is not a person you may name'::text);
    elsif exists (select 1 from public.institutional_identities ii
                   where ii.person_id = v_person and ii.institution_id = p_institution) then
      v_bad := v_bad || to_jsonb('this person already holds an institutional identity here'::text);
    end if;
  end if;

  if v_node is not null then
    select n.kind, n.is_active into v_kind, v_active from public.org_nodes n
     where n.id = v_node and n.institution_id = p_institution;
    if v_kind is null then
      v_bad := v_bad || to_jsonb('node_id is not an organizational node of this institution'::text);
    elsif not public.can_on_node('CAN_PROVISION_PEOPLE', v_node) then
      v_bad := v_bad || to_jsonb('node_id is outside your provisioning scope'::text);
    elsif (v_role is null or v_role = 'STUDENT')
          and (v_kind not in ('CLASS', 'COHORT') or not v_active) then
      -- M5a. A learner is placed through a membership, and a membership
      -- exists only in a Kelas or a Tingkat. Said here, before anything is
      -- provisioned, instead of by a database sentence at provisioning.
      v_bad := v_bad || to_jsonb('a learner is placed in an active Kelas or Tingkat'::text);
    end if;
  end if;

  if v_role is not null then
    if not exists (select 1 from unnest(enum_range(null::public.app_role)) e where e::text = v_role) then
      v_bad := v_bad || to_jsonb('role is not a role this platform has'::text);
    elsif v_role in ('SYSTEM_ADMIN', 'INSTITUTION_ADMIN') then
      v_bad := v_bad || to_jsonb('this role is not granted by bulk provisioning'::text);
    elsif v_role <> 'STUDENT' then
      -- BOB-10 (M5b, interim). Recording a staff row takes the learner's path
      -- first: a row with a place is enrolled there and made a member before
      -- its role is granted. In a Kelas that turns a teacher into a student of
      -- the class; in a Bagian the membership is refused at recording with
      -- the database's own words. Until the intake has a staff path, a staff
      -- row is refused here, before anything exists, with a reason.
      v_bad := v_bad || to_jsonb('a staff row is not recorded by the bulk intake yet'::text);
    elsif v_node is null then
      v_bad := v_bad || to_jsonb('a role needs an organizational node to be scoped to'::text);
    end if;
  end if;
  return v_bad;
end $function$;
revoke all on function public.import_row_problems(uuid, jsonb) from public, anon;

-- ---------------------------------------------------------------------------
-- 3. Names flagged for a human: digits or markup.
-- ---------------------------------------------------------------------------
create or replace function public.nama_perlu_periksa(p text)
returns boolean language sql immutable parallel safe set search_path = public, pg_temp as $$
  select coalesce(p, '') ~ '[][0-9<>{}()=@#$%^&*_|\\/~+;:"!?`]'
$$;
revoke all on function public.nama_perlu_periksa(text) from public, anon, authenticated;

create table public.import_nama_benar (
  job_id        uuid not null,
  ordinal       int not null,
  confirmed_by  uuid references public.persons(id),
  confirmed_at  timestamptz not null default now(),
  primary key (job_id, ordinal),
  -- a row «hapus baris»'d by a pair choice takes its check with it
  foreign key (job_id, ordinal) references public.import_rows(job_id, ordinal) on delete cascade
);
alter table public.import_nama_benar enable row level security;
revoke all on table public.import_nama_benar from public, anon, authenticated;
insert into public.record_class_registry (table_name, portability, note) values
  ('import_nama_benar', 'INSTITUTION_SCOPED', 'L-151: an intake''s flagged names the admin confirmed as written');
insert into public.orang_lampiran (tabel, kolom, kelas, alasan) values
  ('import_nama_benar', 'confirmed_by', 'BEBAS', 'an actor record: the administrator who confirmed a flagged name');

create or replace function public.import_nama_tanda_daftar(p_job uuid)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'ordinal', r.ordinal, 'nama', btrim(r.payload ->> 'display_name'),
           'dikonfirmasi', exists (select 1 from public.import_nama_benar b where b.job_id = r.job_id and b.ordinal = r.ordinal))
           order by r.ordinal), '[]'::jsonb)
    from public.import_rows r
   where r.job_id = p_job and public.nama_perlu_periksa(r.payload ->> 'display_name')
$$;
revoke all on function public.import_nama_tanda_daftar(uuid) from public, anon, authenticated;

create or replace function public.import_nama_sisa(p_job uuid)
returns int language sql stable security definer set search_path = public, pg_temp as $$
  select count(*)::int from public.import_rows r
   where r.job_id = p_job and public.nama_perlu_periksa(r.payload ->> 'display_name')
     and not exists (select 1 from public.import_nama_benar b where b.job_id = r.job_id and b.ordinal = r.ordinal)
$$;
revoke all on function public.import_nama_sisa(uuid) from public, anon, authenticated;

create or replace function public.import_benarkan_nama(p_job uuid, p_ordinal int)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare j public.import_jobs; v_nama text;
begin
  j := public.import_job_for_admin(p_job);
  if j.state not in ('DRAFT', 'AWAITING_CONFIRMATION') then
    raise exception using errcode = 'P0001', detail = 'NAME_JOB_CONFIRMED', message = 'this import has been confirmed; its names are settled';
  end if;
  select r.payload ->> 'display_name' into v_nama from public.import_rows r
   where r.job_id = p_job and r.ordinal = p_ordinal for update;
  if not found or not public.nama_perlu_periksa(v_nama) then
    raise exception using errcode = 'P0001', detail = 'NAME_NOT_FLAGGED', message = 'NAME_NOT_FLAGGED: this row''s name is not flagged';
  end if;
  insert into public.import_nama_benar (job_id, ordinal, confirmed_by)
  values (p_job, p_ordinal, public.current_person_id())
  on conflict (job_id, ordinal) do nothing;
  if found then
    -- the act, never the name
    perform public.audit_write('import.name_confirmed', 'import_jobs', p_job::text, j.institution_id,
      jsonb_build_object('ordinal', p_ordinal));
  end if;
  return jsonb_build_object('ok', true, 'ordinal', p_ordinal, 'nama_sisa', public.import_nama_sisa(p_job));
end $$;
revoke all on function public.import_benarkan_nama(uuid, int) from public, anon, service_role;
grant execute on function public.import_benarkan_nama(uuid, int) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('import_benarkan_nama', 'STAFF',
   'L-151: the school admin confirms a name flagged for digits or markup is written as meant («Nama ini benar»); '
   || 'audited import.name_confirmed; «Catat» waits for every flagged name.',
   'CAPABILITY', 'CAN_PROVISION_PEOPLE')
on conflict (function_name) do update
   set exposure = excluded.exposure, note = excluded.note,
       authorization_kind = excluded.authorization_kind,
       authorization_requirement = excluded.authorization_requirement;

-- ---------------------------------------------------------------------------
-- 4. «Catat» and the preview, restated from 20270128120000.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.import_confirm(p_job uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare j public.import_jobs; v_me uuid; v_bad int := 0; r record; v_next public.import_job_state;
begin
  j := public.import_job_for_admin(p_job);
  v_me := public.current_person_id();

  -- §26. DOUBLE-CLICK IS ONE CONFIRMATION. Answered first, so a second click
  -- neither re-confirms nor errors.
  if j.state <> 'AWAITING_CONFIRMATION' then
    if j.confirmed_at is not null then
      return jsonb_build_object('job_id', p_job, 'state', j.state, 'already_confirmed', true);
    end if;
    raise exception 'this import has not been validated, so there is nothing to confirm';
  end if;

  -- L-127 (Sharon B5): «Catat» is held until every possible-duplicate pair has the admin's choice
  if exists (select 1 from public.import_pasangan p where p.job_id = p_job and p.keputusan is null) then
    raise exception using errcode = 'P0001', detail = 'PAIRS_UNDECIDED',
      message = format('PAIRS_UNDECIDED: %s same-name pair(s) still need a choice',
                       (select count(*) from public.import_pasangan p where p.job_id = p_job and p.keputusan is null));
  end if;

  -- L-151: «Catat» is also held until every flagged name (digits or markup) has the admin's «Nama ini benar»
  if public.import_nama_sisa(p_job) > 0 then
    raise exception using errcode = 'P0001', detail = 'NAMES_UNCHECKED',
      message = format('NAMES_UNCHECKED: %s flagged name(s) still need a check', public.import_nama_sisa(p_job));
  end if;

  -- §20. REVALIDATE ON THE WORLD AS IT IS NOW. A preview taken ten minutes
  -- ago is not authority: a node may have moved, a grant may have been
  -- revoked, somebody else may have provisioned the same person.
  for r in select ir.ordinal, ir.payload from public.import_rows ir
            where ir.job_id = p_job and ir.state = 'PENDING' loop
    if jsonb_array_length(public.import_row_problems(j.institution_id, r.payload)) > 0 then
      v_bad := v_bad + 1;
    end if;
  end loop;
  if v_bad > 0 then
    raise exception '% row(s) no longer pass validation, whatever an earlier preview said', v_bad;
  end if;

  v_next := case when j.row_count > public.import_pilot_threshold()
                 then 'PILOT_IMPORTING'::public.import_job_state
                 else 'IMPORTING'::public.import_job_state end;
  update public.import_jobs
     set state = v_next, confirmed_by_person_id = v_me, confirmed_at = now()
   where import_jobs.id = p_job;

  perform public.audit_write('import.confirmed', 'import_jobs', p_job::text, j.institution_id,
    jsonb_build_object('row_count', j.row_count,
                       'pilot_required', j.row_count > public.import_pilot_threshold()));
  return jsonb_build_object('job_id', p_job, 'state', v_next, 'row_count', j.row_count,
    'pilot_required', j.row_count > public.import_pilot_threshold());
end $function$;
revoke all on function public.import_confirm(uuid) from public, anon;

CREATE OR REPLACE FUNCTION public.import_preview(p_job uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare j public.import_jobs; v_new int; v_linked int; v_roles jsonb;
begin
  j := public.import_job_for_admin(p_job);
  select count(*) filter (where ir.payload ->> 'person_id' is null),
         count(*) filter (where ir.payload ->> 'person_id' is not null)
    into v_new, v_linked
    from public.import_rows ir where ir.job_id = p_job;
  select coalesce(jsonb_object_agg(k, c), '{}'::jsonb) into v_roles from (
    select coalesce(ir.payload ->> 'role', 'STUDENT') as k, count(*) as c
      from public.import_rows ir where ir.job_id = p_job group by 1) x;

  return jsonb_build_object(
    'job_id', p_job, 'state', j.state, 'row_count', j.row_count,
    'new_persons', v_new, 'existing_persons_linked', v_linked,
    'institutional_ids_to_assign', j.row_count,
    -- SAID OUT LOUD, because it is the thing an administrator is most likely
    -- to assume wrongly about a screen that says "provision 1,000 people".
    'accounts_activated', 0,
    'by_role', v_roles,
    'pilot_required', j.row_count > public.import_pilot_threshold(),
    'pilot_size', public.import_pilot_size(),
    -- L-155: the intake's staff choice, as the server holds it
    'staf', j.staf,
    -- L-127: the possible duplicates and their choices, and how many still need one («Catat» is held until 0)
    'pasangan', public.import_pasangan_daftar(p_job),
    'pasangan_sisa', (select count(*) from public.import_pasangan p where p.job_id = p_job and p.keputusan is null),
    -- L-151: the names flagged for digits or markup, each with the admin's check, and how many still need one
    'nama_tanda', public.import_nama_tanda_daftar(p_job),
    'nama_sisa', public.import_nama_sisa(p_job));
end $function$;
revoke all on function public.import_preview(uuid) from public, anon;

-- ---------------------------------------------------------------------------
-- 5. Checks.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'persons_display_name_bersih' and convalidated)
     or public.nama_bersih('Rina' || chr(8238) || 'Sari') or not public.nama_bersih('Siti Nur''aini')
     or public.nama_kanonik('Rina' || chr(8203) || 'Sari') is not null
     or not public.nama_perlu_periksa('Citra 123 <b>') or public.nama_perlu_periksa('Ni Made Ayu-Sari')
     or has_table_privilege('authenticated', 'public.import_nama_benar', 'select') then
    raise exception 'L-151: the name rule is not in place as intended';
  end if;
end $$;
