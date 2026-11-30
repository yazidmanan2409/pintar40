-- AR-79 · AR-B L-127 (Sharon's pre-review B5; her 21:35Z confirmation and amendment; her pre-build addition: NIS gets
-- RLS at the database; Daisy's ARB-KATA L-127 keys). WHO IS A DUPLICATE AT INTAKE. A name is never identity.
--
-- Until now import_validate refused every second row with the same name («kembar», keyed on lower(name)|person_id):
-- two different children called Siti Aminah could not be entered, and NIS and birth date were stored nowhere. Now:
--
--   1. person_nis: the school's NIS for its person, unique in the school, never matched across schools, never a
--      sign-in. RLS: read only by those who provision people at that school; written only by the intake.
--   2. The staged row may carry «nis» and «lahir» (YYYY-MM-DD). import_row_problems refuses a birth date that is not a
--      date, an over-long NIS, and a NIS the school already holds for a person (the same NIS is the same person).
--   3. import_validate, over each pair of rows that share a name or a NIS:
--        - the same NIS: refused, naming both rows (kembar {a, b, nis});
--        - the same in every mapped column: refused (sama_persis {a, b});
--        - a different NIS on both, or a different birth date on both: different people, nothing to do;
--        - otherwise a possible duplicate, a pair: LAHIR (the same birth date) or TANPA (nothing tells them apart).
--          (Case decision, ruling 117: a row with a NIS and a namesake without one cannot be told apart, so a pair.)
--      Two rows linking the same existing person stay refused as before.
--   4. import_pasangan holds each pair and the admin's choice; import_putuskan_pasangan records it, audited
--      (import.pair_decided): BERBEDA («Dua orang berbeda») keeps both rows; SAMA («Orang yang sama: hapus baris {b}»)
--      deletes ONLY that import row (row_count follows). No person is merged or deleted (Sharon's amendment).
--   5. import_confirm («Catat») is refused PAIRS_UNDECIDED until every pair has a choice.
--   6. import_advance records the row's NIS for its person; import_preview lists the pairs and how many still need a
--      choice.
-- NIS appears nowhere else: not the certificate, the public check, the card, other learners' views or any export.

-- ---------------------------------------------------------------------------
-- 1. The school's NIS.
-- ---------------------------------------------------------------------------
create table public.person_nis (
  person_id      uuid not null references public.persons(id),
  institution_id uuid not null references public.institutions(id),
  nis            text not null check (btrim(nis) = nis and length(nis) between 1 and 32),
  recorded_by    uuid references public.persons(id),
  recorded_at    timestamptz not null default clock_timestamp(),
  primary key (person_id, institution_id),
  constraint person_nis_one_per_school unique (institution_id, nis)
);
alter table public.person_nis enable row level security;
revoke all on table public.person_nis from public, anon, authenticated;
grant select on table public.person_nis to authenticated;
-- Sharon: shown only to that school's intake and admin staff, at the database
create policy person_nis_select on public.person_nis for select to authenticated
  using (public.can_on_node('CAN_PROVISION_PEOPLE', institution_id));

insert into public.record_class_registry (table_name, portability, note) values
  ('person_nis', 'INSTITUTION_SCOPED', 'L-127: a school''s NIS for its learner; never matched across schools'),
  ('import_pasangan', 'INSTITUTION_SCOPED', 'L-127: an intake''s possible-duplicate pairs and the admin''s choices');
-- L1-F4's registry: a NIS is new personal data (guarded); the actors are records of an act
insert into public.orang_lampiran (tabel, kolom, kelas, alasan) values
  ('person_nis', 'person_id', 'DIJAGA', 'standing: a school''s NIS for this person is new personal data'),
  ('person_nis', 'recorded_by', 'BEBAS', 'an actor record: the administrator whose intake recorded the NIS'),
  ('import_pasangan', 'decided_by', 'BEBAS', 'an actor record: the administrator who chose for a pair');
create trigger _l1f4_person_nis_person_id before insert on public.person_nis
  for each row execute function public.orang_lampiran_jaga('person_id', 'person');

-- ---------------------------------------------------------------------------
-- 2. The pairs and their choices.
-- ---------------------------------------------------------------------------
create table public.import_pasangan (
  job_id      uuid not null references public.import_jobs(id) on delete cascade,
  a           int not null,
  b           int not null,
  jenis       text not null check (jenis in ('LAHIR', 'TANPA')),
  keputusan   text check (keputusan in ('BERBEDA', 'SAMA')),
  decided_by  uuid references public.persons(id),
  decided_at  timestamptz,
  primary key (job_id, a, b),
  check (a < b),
  check ((keputusan is null) = (decided_at is null) and (keputusan is null) = (decided_by is null))
);
alter table public.import_pasangan enable row level security;
revoke all on table public.import_pasangan from public, anon, authenticated;

create or replace function public.import_pasangan_daftar(p_job uuid)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'a', p.a, 'b', p.b, 'jenis', p.jenis, 'keputusan', p.keputusan,
           'nama', btrim(ra.payload ->> 'display_name'), 'tanggal', nullif(btrim(coalesce(ra.payload ->> 'lahir', '')), ''))
           order by p.a, p.b), '[]'::jsonb)
    from public.import_pasangan p
    join public.import_rows ra on ra.job_id = p.job_id and ra.ordinal = p.a
   where p.job_id = p_job
$$;
revoke all on function public.import_pasangan_daftar(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. The row's own checks.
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
-- 4. Validation: pairs, not names.
-- ---------------------------------------------------------------------------
create or replace function public.import_validate(p_job uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare j public.import_jobs; v_findings jsonb := '[]'::jsonb; r record; v_bad jsonb;
        v_extra jsonb := '{}'::jsonb; v_kembar jsonb := '[]'::jsonb; v_persis jsonb := '[]'::jsonb;
        p record; v_nx text; v_ny text; v_lx text; v_ly text; v_jenis text;
begin
  j := public.import_job_for_admin(p_job);
  if j.state not in ('DRAFT', 'AWAITING_CONFIRMATION') then
    raise exception 'this import has already been confirmed and cannot be validated again';
  end if;

  -- L-127 (Sharon B5): each pair of rows that shares a name or a NIS, once
  for p in
    select x.ordinal as a, y.ordinal as b, x.payload as px, y.payload as py
      from public.import_rows x
      join public.import_rows y on y.job_id = x.job_id and y.ordinal > x.ordinal
     where x.job_id = p_job
       and (lower(btrim(coalesce(x.payload ->> 'display_name', ''))) = lower(btrim(coalesce(y.payload ->> 'display_name', '')))
            or nullif(btrim(coalesce(x.payload ->> 'nis', '')), '') = nullif(btrim(coalesce(y.payload ->> 'nis', '')), ''))
     order by 1, 2
  loop
    v_nx := nullif(btrim(coalesce(p.px ->> 'nis', '')), '');
    v_ny := nullif(btrim(coalesce(p.py ->> 'nis', '')), '');
    if v_nx is not null and v_nx = v_ny then
      -- the same NIS is the same person: refused, naming both rows
      v_kembar := v_kembar || jsonb_build_object('a', p.a, 'b', p.b, 'nis', v_nx);
      v_extra := jsonb_set(v_extra, array[p.a::text], coalesce(v_extra -> p.a::text, '[]') || to_jsonb('the same NIS is on another row of this import'::text));
      v_extra := jsonb_set(v_extra, array[p.b::text], coalesce(v_extra -> p.b::text, '[]') || to_jsonb('the same NIS is on another row of this import'::text));
      continue;
    end if;
    if lower(btrim(coalesce(p.px ->> 'display_name', ''))) <> lower(btrim(coalesce(p.py ->> 'display_name', ''))) then
      continue;
    end if;
    if nullif(p.px ->> 'person_id', '') is not null and (p.px ->> 'person_id') = (p.py ->> 'person_id') then
      -- two rows naming the same existing person, as before
      v_extra := jsonb_set(v_extra, array[p.b::text], coalesce(v_extra -> p.b::text, '[]') || to_jsonb('duplicate row within this import'::text));
      continue;
    end if;
    if p.px = p.py then
      v_persis := v_persis || jsonb_build_object('a', p.a, 'b', p.b);
      v_extra := jsonb_set(v_extra, array[p.b::text], coalesce(v_extra -> p.b::text, '[]') || to_jsonb('every mapped column repeats another row of this import'::text));
      continue;
    end if;
    if v_nx is not null and v_ny is not null then continue; end if;          -- a different NIS: different people
    v_lx := nullif(btrim(coalesce(p.px ->> 'lahir', '')), '');
    v_ly := nullif(btrim(coalesce(p.py ->> 'lahir', '')), '');
    if v_lx is not null and v_ly is not null and v_lx <> v_ly then continue; end if;   -- different dates: different people
    v_jenis := case when v_lx is not null and v_lx = v_ly then 'LAHIR' else 'TANPA' end;
    insert into public.import_pasangan (job_id, a, b, jenis) values (p_job, p.a, p.b, v_jenis)
      on conflict (job_id, a, b) do nothing;
  end loop;

  for r in select ir.ordinal, ir.payload from public.import_rows ir
            where ir.job_id = p_job order by ir.ordinal loop
    v_bad := public.import_row_problems(j.institution_id, r.payload) || coalesce(v_extra -> r.ordinal::text, '[]'::jsonb);
    v_findings := v_findings || jsonb_build_object(
      'ordinal', r.ordinal, 'ok', jsonb_array_length(v_bad) = 0, 'problems', v_bad);
  end loop;

  -- VALIDATION MOVES THE JOB AND NOTHING ELSE. No person, no identity, no membership, no role. A possible duplicate is
  -- not a refusal: it waits for the admin's choice, and «Catat» (import_confirm) waits for every choice.
  if not exists (select 1 from jsonb_array_elements(v_findings) f where (f ->> 'ok')::boolean is false) then
    update public.import_jobs set state = 'AWAITING_CONFIRMATION' where import_jobs.id = p_job;
  end if;

  return jsonb_build_object('job_id', p_job, 'row_count', j.row_count,
    'ok', not exists (select 1 from jsonb_array_elements(v_findings) f where (f ->> 'ok')::boolean is false),
    'pilot_required', j.row_count > public.import_pilot_threshold(),
    'pilot_size', public.import_pilot_size(),
    'rows', v_findings,
    'kembar', v_kembar,
    'sama_persis', v_persis,
    'pasangan', public.import_pasangan_daftar(p_job));
end $$;
revoke all on function public.import_validate(uuid) from public, anon;

-- ---------------------------------------------------------------------------
-- 5. The admin's choice for a pair.
-- ---------------------------------------------------------------------------
create or replace function public.import_putuskan_pasangan(p_job uuid, p_a int, p_b int, p_keputusan text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare j public.import_jobs; v public.import_pasangan; v_hapus int;
begin
  j := public.import_job_for_admin(p_job);
  if j.state not in ('DRAFT', 'AWAITING_CONFIRMATION') then
    raise exception using errcode = 'P0001', detail = 'PAIR_JOB_CONFIRMED', message = 'this import has been confirmed; its pairs are settled';
  end if;
  if p_keputusan is null or p_keputusan not in ('BERBEDA', 'SAMA') then
    raise exception using errcode = '22023', detail = 'PAIR_CHOICE_INVALID', message = 'a pair is chosen as BERBEDA or SAMA';
  end if;
  select * into v from public.import_pasangan p where p.job_id = p_job and p.a = p_a and p.b = p_b for update;
  if v.job_id is null then
    raise exception using errcode = 'P0001', detail = 'PAIR_UNKNOWN', message = 'no such pair in this import';
  end if;
  if v.keputusan is not null then
    raise exception using errcode = 'P0001', detail = 'PAIR_DECIDED', message = 'this pair already has a choice';
  end if;
  update public.import_pasangan p
     set keputusan = p_keputusan, decided_by = public.current_person_id(), decided_at = now()
   where p.job_id = p_job and p.a = p_a and p.b = p_b;
  if p_keputusan = 'SAMA' then
    -- Sharon's amendment: «hapus baris {b}» removes only that import row; no person is merged or deleted
    delete from public.import_pasangan p where p.job_id = p_job and p.keputusan is null and (p.a = p_b or p.b = p_b);
    delete from public.import_rows r where r.job_id = p_job and r.ordinal = p_b and r.state = 'PENDING';
    -- Sharon N127-1: the count follows the delete itself
    get diagnostics v_hapus = row_count;
    update public.import_jobs set row_count = row_count - v_hapus where import_jobs.id = p_job;
  end if;
  perform public.audit_write('import.pair_decided', 'import_jobs', p_job::text, j.institution_id,
    jsonb_build_object('a', p_a, 'b', p_b, 'jenis', v.jenis, 'keputusan', p_keputusan));
  return jsonb_build_object('ok', true, 'a', p_a, 'b', p_b, 'keputusan', p_keputusan,
    'pasangan_sisa', (select count(*) from public.import_pasangan p where p.job_id = p_job and p.keputusan is null));
end $$;
revoke all on function public.import_putuskan_pasangan(uuid, int, int, text) from public, anon, service_role;
grant execute on function public.import_putuskan_pasangan(uuid, int, int, text) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('import_putuskan_pasangan', 'STAFF',
   'L-127: the school admin''s choice for a possible-duplicate pair in an intake: BERBEDA keeps both rows, SAMA removes '
   || 'only the second import row; audited import.pair_decided; «Catat» waits for every pair.',
   'CAPABILITY', 'CAN_PROVISION_PEOPLE')
on conflict (function_name) do update
   set exposure = excluded.exposure, note = excluded.note,
       authorization_kind = excluded.authorization_kind,
       authorization_requirement = excluded.authorization_requirement;

-- ---------------------------------------------------------------------------
-- 6. «Catat», the provisioning and the preview, restated from their live definitions.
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

CREATE OR REPLACE FUNCTION public.import_advance(p_job uuid, p_max_rows integer DEFAULT 25)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  j public.import_jobs; r record; v_limit int; v_done int := 0; v_failed int := 0;
  v_ceiling int; v_person uuid; v_id text; v_bad jsonb; v_period uuid; v_enr uuid;
  v_name text; v_node uuid; v_role text; v_pending int; v_pilot int;
begin
  j := public.import_job_for_admin(p_job);
  if j.state not in ('PILOT_IMPORTING', 'REMAINDER_IMPORTING', 'IMPORTING') then
    -- §36R. Nothing provisions from a job nobody confirmed, and nothing
    -- provisions past the pilot from a job nobody verified.
    raise exception 'this import is % and is not provisioning', j.state;
  end if;
  v_limit := greatest(1, least(coalesce(p_max_rows, 25), 200));

  -- §22. THE PILOT CEILING. While the pilot is running, ordinals above 50 do
  -- not exist as far as this function is concerned. It is a ceiling on WHICH
  -- rows may be touched, not a count of how many -- so an interrupted pilot
  -- resumes into the pilot and never leaks into the remainder.
  v_ceiling := case when j.state = 'PILOT_IMPORTING' then public.import_pilot_size()
                    else j.row_count end;

  for r in select ir.ordinal, ir.payload from public.import_rows ir
            where ir.job_id = p_job and ir.state = 'PENDING' and ir.ordinal <= v_ceiling
            order by ir.ordinal
            limit v_limit
            for update loop
    -- §21/§29. THE ATOMIC UNIT IS ONE ROW. A row provisions completely or not
    -- at all, and a row that fails does not take its neighbours with it.
    begin
      v_bad := public.import_row_problems(j.institution_id, r.payload);
      if jsonb_array_length(v_bad) > 0 then
        raise exception '%', v_bad ->> 0;
      end if;

      v_name := btrim(r.payload ->> 'display_name');
      v_node := nullif(r.payload ->> 'node_id', '')::uuid;
      v_role := nullif(r.payload ->> 'role', '');
      v_person := nullif(r.payload ->> 'person_id', '')::uuid;

      -- §30. A PERSON, AND NO ACCOUNT. Nothing here reaches an
      -- authentication table: the person exists institutionally and has
      -- activated nothing.
      if v_person is null then
        insert into public.persons (display_name) values (v_name) returning persons.id into v_person;
      end if;

      -- idempotent by construction: a person who already holds an identity
      -- here gets that one back rather than a second number
      v_id := public.issue_institutional_id(v_person, j.institution_id);

      -- L-155: an intake ticked «Ini daftar guru atau staf» records each person it makes or links as STAFF, with the
      -- school, who and when, audited; the card helper reads it
      if j.staf then
        perform public.catat_jenis_orang(v_person, j.institution_id, 'STAFF', 'INTAKE', null);
      end if;

      -- L-127: the row's NIS is the school's record of this person (unique in the school; a clash fails this row alone)
      if nullif(btrim(coalesce(r.payload ->> 'nis', '')), '') is not null then
        insert into public.person_nis (person_id, institution_id, nis, recorded_by)
        values (v_person, j.institution_id, btrim(r.payload ->> 'nis'), public.current_person_id());
      end if;

      if v_node is not null then
        -- M5a. The place's own year: a Kelas or Tingkat carries one, and a
        -- membership must match it.
        select coalesce(n.academic_period_id,
                        (select ap.id from public.academic_periods ap
                          where ap.institution_id = j.institution_id order by ap.created_at desc limit 1))
          into v_period from public.org_nodes n where n.id = v_node;
        if v_period is not null then
          insert into public.enrollments
            (person_id, institution_id, academic_period_id, programme_id, status)
          values (v_person, j.institution_id, v_period,
                  nullif(r.payload ->> 'programme_id', '')::uuid, 'PENDING')
          returning enrollments.id into v_enr;
          insert into public.memberships (enrollment_id, node_id, academic_period_id)
          values (v_enr, v_node, v_period);
        end if;
      end if;

      -- F-03. A LEARNER IS AUTHORIZED BY ENROLMENT, NOT BY A ROLE (doc 05). The
      -- validator accepts role STUDENT as "a learner", and so does this step
      -- now: the membership above IS the learner's authorization, and STUDENT
      -- is not a role a role assignment may carry.
      if v_role is not null and v_role <> 'STUDENT' then
        insert into public.role_assignments (person_id, role, scope_node_id, valid_until)
        values (v_person, v_role::public.app_role, v_node, now() + interval '1 year');
      end if;

      -- §6. THE COUNTER MOVES WITH THE WORK, NOT BEFORE IT. This row's state
      -- and its outcome columns are written together, inside the same
      -- subtransaction that did the work, and the CHECK on the table refuses
      -- to let them come apart.
      update public.import_rows
         set state = 'PROVISIONED', person_id = v_person, institutional_id = v_id,
             provisioned_at = now(), failure_reason = null
       where import_rows.job_id = p_job and import_rows.ordinal = r.ordinal;
      v_done := v_done + 1;
    exception when others then
      update public.import_rows
         set state = 'FAILED', failure_reason = left(sqlerrm, 300)
       where import_rows.job_id = p_job and import_rows.ordinal = r.ordinal;
      v_failed := v_failed + 1;
    end;
  end loop;

  -- WHERE THE JOB STANDS NOW, counted from rows rather than from a tally
  -- somebody incremented.
  select count(*) filter (where ir.state = 'PENDING' and ir.ordinal <= v_ceiling)
    into v_pending from public.import_rows ir where ir.job_id = p_job;

  if j.state = 'PILOT_IMPORTING' and v_pending = 0 then
    select count(*) filter (where ir.state = 'PROVISIONED') into v_pilot
      from public.import_rows ir
     where ir.job_id = p_job and ir.ordinal <= public.import_pilot_size();
    if v_pilot = public.import_pilot_size() then
      -- §22. STOP. The remaining rows are untouched and stay that way until a
      -- person says the 50 are right. Succeeding technically is exactly what
      -- a thousand wrong rows also do.
      update public.import_jobs set state = 'AWAITING_PILOT_VERIFICATION' where import_jobs.id = p_job;
      perform public.audit_write('import.pilot_completed', 'import_jobs', p_job::text, j.institution_id,
        jsonb_build_object('pilot_size', public.import_pilot_size(), 'row_count', j.row_count));
    else
      update public.import_jobs set state = 'FAILED',
             failure_reason = format('%s of the %s pilot rows could not be provisioned',
                                     public.import_pilot_size() - v_pilot, public.import_pilot_size())
       where import_jobs.id = p_job;
    end if;
  elsif j.state in ('IMPORTING', 'REMAINDER_IMPORTING') and v_pending = 0 then
    -- §29. NOT COMPLETED WHILE ANYTHING IS UNFINISHED.
    if exists (select 1 from public.import_rows ir where ir.job_id = p_job and ir.state = 'FAILED') then
      update public.import_jobs set state = 'FAILED',
             failure_reason = 'some rows could not be provisioned and need attention'
       where import_jobs.id = p_job;
    else
      update public.import_jobs set state = 'COMPLETED', completed_at = now()
       where import_jobs.id = p_job and import_jobs.state <> 'COMPLETED';
      perform public.audit_write('import.completed', 'import_jobs', p_job::text, j.institution_id,
        jsonb_build_object('row_count', j.row_count));
    end if;
  end if;

  return public.import_progress(p_job) || jsonb_build_object('provisioned_now', v_done,
                                                             'failed_now', v_failed);
end $function$;
revoke all on function public.import_advance(uuid, integer) from public, anon;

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
    'pasangan_sisa', (select count(*) from public.import_pasangan p where p.job_id = p_job and p.keputusan is null));
end $function$;
revoke all on function public.import_preview(uuid) from public, anon;

-- ---------------------------------------------------------------------------
-- 7. Checks.
-- ---------------------------------------------------------------------------
do $$
begin
  if has_table_privilege('authenticated', 'public.person_nis', 'insert')
     or has_table_privilege('authenticated', 'public.import_pasangan', 'select')
     or has_function_privilege('authenticated', 'public.import_pasangan_daftar(uuid)', 'execute')
     or not exists (select 1 from pg_policies where tablename = 'person_nis' and policyname = 'person_nis_select') then
    raise exception 'L-127: person_nis or import_pasangan is not guarded as intended';
  end if;
end $$;
