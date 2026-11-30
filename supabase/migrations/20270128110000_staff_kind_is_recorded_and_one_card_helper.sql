-- AR-79 · AR-B L-154 / L-155 (Sharon's pre-review B7, J12-L155-STAFF-CARD.md, her pre-build answer 7; Daisy's ARB-KATA
-- staff lines). STAFF-NESS IS RECORDED ON THE SERVER, AND ONE HELPER DECIDES A CLASS CARD.
--
-- Until now a class card was refused only to a person holding a live staff role (memegang_peran_staf). A teacher
-- entered through the intake before any role, or whose role had lapsed, read as a learner: Aktivasi offered a card,
-- the counts called them a learner without a class, and placement took them. Now:
--
--   1. person_kind_records, append-only: STAFF or LEARNER, with the school, who, when, the source (INTAKE or
--      RECLASSIFIED) and, for a reclassification, its reason. Clients read nothing from it directly.
--   2. import_open(p_institution, p_rows, p_staf default false): «Ini daftar guru atau staf» reaches the server and
--      is kept on the job (import_jobs.staf); import_preview reads it back ('staf'); import_advance records each person
--      it makes or links as STAFF and audits person.kind_recorded.
--   3. reklasifikasi_orang(p_person, p_kind, p_reason): CAN_PROVISION_PEOPLE at the person's school, a reason required,
--      audited person.kind_reclassified. The one way back to a card for a person recorded as staff or who held a role.
--   4. boleh_kartu_kelas(p_person) = no live staff role (memegang_peran_staf, a future-dated one included) AND
--      (the latest record is a reclassification to LEARNER, OR never any staff role and the latest record is not STAFF).
--      A lapsed role (expired or revoked) is never card-eligible by itself (Sharon answer 7; F23-C07's flip, stated).
--   5. The twelve card-context functions read the helper and nothing else: the DB boundary (accounts_card_is_learners,
--      CARD_FOR_STAFF kept), activation, reissue, placement (PLACE_STAFF kept), re-enrolment, the counts and the
--      Aktivasi lists. Each is restated from its live definition with only that call and its message changed;
--      CREATE OR REPLACE keeps its grants.
--   6. staf_menunggu_peran(p_school): what Aktivasi's staff lines and readiness read: each staff person of the school
--      with no live role, TANPA_PERAN (never a role) or BERAKHIR with the role's end.
--
-- Email activation before a role stays allowed (Sharon answer 7).

-- ---------------------------------------------------------------------------
-- 0. Step 0: no class-card account belongs to a person who ever held a staff role. Under the old rule such a card was
--    allowed once the role lapsed; under the new one it would lose its sign-in. Stop and report instead.
-- ---------------------------------------------------------------------------
do $$
declare v_n int;
begin
  select count(*) into v_n from public.accounts a
   where a.kind = 'CLASSROOM_CARD'
     and exists (select 1 from public.role_assignments ra where ra.person_id = a.person_id);
  if v_n > 0 then
    raise exception 'L-155 step 0: % class-card account(s) belong to a person who held a staff role; the owner decides each before this migration', v_n;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. The record.
-- ---------------------------------------------------------------------------
create table public.person_kind_records (
  id             uuid primary key default gen_random_uuid(),
  person_id      uuid not null references public.persons(id),
  institution_id uuid not null references public.institutions(id),
  kind           text not null check (kind in ('STAFF', 'LEARNER')),
  source         text not null check (source in ('INTAKE', 'RECLASSIFIED')),
  reason         text,
  recorded_by    uuid references public.persons(id),
  recorded_at    timestamptz not null default clock_timestamp(),
  constraint person_kind_records_reason check ((source = 'RECLASSIFIED') = (reason is not null and btrim(reason) <> ''))
);
create index person_kind_records_person_idx on public.person_kind_records (person_id, recorded_at desc);
alter table public.person_kind_records enable row level security;
revoke all on table public.person_kind_records from public, anon, authenticated;
create trigger person_kind_records_append_only before update or delete on public.person_kind_records
  for each row execute function public.c1w_tambahan_saja();

insert into public.record_class_registry (table_name, portability, note) values
  ('person_kind_records', 'INSTITUTION_SCOPED', 'L-155: a school''s record that a person is staff, or was reclassified a learner');

-- L1-F4's registry (Sharon C155-2): an anonymised person is given nothing new, and a kind record with a reason is new
-- personal data, so person_id is guarded like every standing column; recorded_by is an actor
insert into public.orang_lampiran (tabel, kolom, kelas, alasan) values
  ('person_kind_records', 'person_id', 'DIJAGA', 'standing (Sharon C155-2): a kind record, and a reclassification''s free-text reason, is new personal data'),
  ('person_kind_records', 'recorded_by', 'BEBAS', 'an actor record: the administrator who recorded or reclassified the person');

create trigger _l1f4_person_kind_records_person_id before insert on public.person_kind_records
  for each row execute function public.orang_lampiran_jaga('person_id', 'person');

alter table public.import_jobs add column staf boolean not null default false;

-- ---------------------------------------------------------------------------
-- 2. The helpers (internal; no client executes them).
-- ---------------------------------------------------------------------------
create or replace function public.catat_jenis_orang(p_person uuid, p_school uuid, p_kind text, p_source text, p_reason text)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare v_id uuid;
begin
  if p_kind = 'STAFF' and exists (select 1 from public.accounts a where a.person_id = p_person and a.kind = 'CLASSROOM_CARD') then
    raise exception using errcode = '42501', detail = 'KIND_CARD_HOLDER',
      message = 'this person holds a class card and is not recorded as staff (CR-91, L-155)';
  end if;
  insert into public.person_kind_records (person_id, institution_id, kind, source, reason, recorded_by)
  values (p_person, p_school, p_kind, p_source, nullif(btrim(coalesce(p_reason, '')), ''), public.current_person_id())
  returning id into v_id;
  perform public.audit_write(case p_source when 'INTAKE' then 'person.kind_recorded' else 'person.kind_reclassified' end,
                             'persons', p_person::text, p_school,
                             jsonb_build_object('kind', p_kind, 'source', p_source, 'record_id', v_id)
                             || case when p_reason is null then '{}'::jsonb else jsonb_build_object('reason', btrim(p_reason)) end);
  return v_id;
end $$;
revoke all on function public.catat_jenis_orang(uuid, uuid, text, text, text) from public, anon, authenticated, service_role;

create or replace function public.boleh_kartu_kelas(p_person uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  -- L-155: a class card is for a person with no live staff role who is either reclassified a learner by an audited
  -- act, or never held a staff role and is not recorded as staff; «a role» is a STAFF role (Sharon C155-1). role_assignments
  -- refuses a STUDENT row (role_assignments_role_check); the filter states the binding where it is read
  with akhir as (select r.kind, r.source from public.person_kind_records r
                  where r.person_id = p_person order by r.recorded_at desc, r.id desc limit 1)
  select not public.memegang_peran_staf(p_person)
     and (exists (select 1 from akhir where akhir.kind = 'LEARNER' and akhir.source = 'RECLASSIFIED')
          or (not exists (select 1 from public.role_assignments ra where ra.person_id = p_person and ra.role <> 'STUDENT')
              and not exists (select 1 from akhir where akhir.kind = 'STAFF')))
$$;
revoke all on function public.boleh_kartu_kelas(uuid) from public, anon, authenticated;

-- Sharon C155-1: memegang_peran_staf reads a STAFF role, the same way (restated from its live definition; only the filter
-- is added)
create or replace function public.memegang_peran_staf(p_person uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  -- any staff role not revoked and not yet expired, a future-dated one included: a card cannot be issued now and
  -- the grant take effect later
  select exists (select 1 from public.role_assignments ra
                  where ra.person_id = p_person and ra.role <> 'STUDENT' and ra.revoked_at is null and now() < ra.valid_until)
$$;
revoke all on function public.memegang_peran_staf(uuid) from public, anon;

-- ---------------------------------------------------------------------------
-- 3. The intake carries the staff choice.
-- ---------------------------------------------------------------------------
drop function public.import_open(uuid, jsonb);
create function public.import_open(p_institution uuid, p_rows jsonb, p_staf boolean default false)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare v_me uuid; v_job uuid; v_n int;
begin
  v_me := public.current_person_id();
  if v_me is null or p_institution is null or jsonb_typeof(p_rows) <> 'array' then
    raise exception 'opening an import takes an institution and an array of normalized rows';
  end if;
  if not public.can_on_node('CAN_PROVISION_PEOPLE', p_institution) then
    raise exception 'bulk provisioning is for an institution administrator of this school';
  end if;

  -- L-155: «Ini daftar guru atau staf» is kept with the job; every person it provisions is recorded STAFF
  insert into public.import_jobs (institution_id, created_by_person_id, staf) values (p_institution, v_me, coalesce(p_staf, false))
  returning import_jobs.id into v_job;

  insert into public.import_rows (job_id, ordinal, payload)
  select v_job, r.ord, r.val from jsonb_array_elements(p_rows) with ordinality as r(val, ord);
  get diagnostics v_n = row_count;

  update public.import_jobs set row_count = v_n where import_jobs.id = v_job;
  -- NOTHING IS PROVISIONED BY UPLOADING. The job is DRAFT and every row is
  -- PENDING; no person, identity, membership or role exists yet.
  return v_job;
end $$;
revoke all on function public.import_open(uuid, jsonb, boolean) from public, anon;
grant execute on function public.import_open(uuid, jsonb, boolean) to authenticated, service_role;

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
    'staf', j.staf);
end $function$;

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

-- ---------------------------------------------------------------------------
-- 4. The reclassification.
-- ---------------------------------------------------------------------------
create or replace function public.reklasifikasi_orang(p_person uuid, p_kind text, p_reason text)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare v_school uuid;
begin
  if p_kind is null or p_kind not in ('STAFF', 'LEARNER') then
    raise exception using errcode = '22023', detail = 'KIND_UNKNOWN', message = 'a person is reclassified as STAFF or LEARNER';
  end if;
  if nullif(btrim(coalesce(p_reason, '')), '') is null then
    raise exception using errcode = '22023', detail = 'KIND_REASON_REQUIRED', message = 'a reclassification names its reason';
  end if;
  -- Sharon C155-2: an anonymised person is given nothing new, and answers exactly as an unknown id (L1-F4)
  if not exists (select 1 from public.persons p where p.id = p_person and p.anonymized_at is null) then
    raise exception using errcode = 'PR040', detail = 'PERSON_UNKNOWN', message = 'no such person';
  end if;
  select ii.institution_id into v_school from public.institutional_identities ii
   where ii.person_id = p_person and public.can_on_node('CAN_PROVISION_PEOPLE', ii.institution_id)
   order by ii.institution_id limit 1;
  if v_school is null then
    raise exception using errcode = '42501', detail = 'KIND_NOT_ALLOWED',
      message = 'a reclassification is for an administrator who provisions people at this person''s school';
  end if;
  return public.catat_jenis_orang(p_person, v_school, p_kind, 'RECLASSIFIED', p_reason);
end $$;
revoke all on function public.reklasifikasi_orang(uuid, text, text) from public, anon, service_role;
grant execute on function public.reklasifikasi_orang(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. What Aktivasi's staff lines and readiness read.
-- ---------------------------------------------------------------------------
create or replace function public.staf_menunggu_peran(p_school uuid)
returns table (person_id uuid, display_name text, institutional_id text, keadaan text, berakhir timestamptz)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if p_school is null or not (public.is_system_admin() or public.can_on_node('CAN_PROVISION_PEOPLE', p_school)) then
    raise exception using errcode = '42501', detail = 'STAFF_LIST_NOT_ALLOWED',
      message = 'the staff waiting for a role are read by an administrator who provisions people at this school';
  end if;
  return query
    select p.id, p.display_name, ii.institutional_id,
           case when x.berakhir is null then 'TANPA_PERAN' else 'BERAKHIR' end, x.berakhir
      from public.institutional_identities ii
      join public.persons p on p.id = ii.person_id
      cross join lateral (select max(least(ra.valid_until, coalesce(ra.revoked_at, ra.valid_until))) as berakhir
                            from public.role_assignments ra where ra.person_id = p.id and ra.role <> 'STUDENT') x
     where ii.institution_id = p_school
       and p.anonymized_at is null
       and not public.memegang_peran_staf(p.id)
       and not public.boleh_kartu_kelas(p.id)
     order by p.display_name, ii.institutional_id;
end $$;
revoke all on function public.staf_menunggu_peran(uuid) from public, anon, service_role;
grant execute on function public.staf_menunggu_peran(uuid) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('reklasifikasi_orang', 'STAFF',
   'L-155: reclassify a person of the caller''s school as STAFF or LEARNER, with a reason, audited person.kind_reclassified; '
   || 'the one way back to a class card for a person recorded as staff or who held a staff role.',
   'CAPABILITY', 'CAN_PROVISION_PEOPLE'),
  ('staf_menunggu_peran', 'STAFF',
   'L-155: the school''s staff with no live role (TANPA_PERAN, or BERAKHIR with the role''s end), for Aktivasi''s staff lines '
   || 'and readiness. Read only.',
   'CAPABILITY', 'CAN_PROVISION_PEOPLE')
on conflict (function_name) do update
   set exposure = excluded.exposure, note = excluded.note,
       authorization_kind = excluded.authorization_kind,
       authorization_requirement = excluded.authorization_requirement;

-- ---------------------------------------------------------------------------
-- 6. The twelve card-context functions, restated onto the helper.
-- ---------------------------------------------------------------------------
-- accounts_card_is_learners
CREATE OR REPLACE FUNCTION public.accounts_card_is_learners()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if new.kind = 'CLASSROOM_CARD' and not public.boleh_kartu_kelas(new.person_id) then
    raise exception using errcode = '42501', detail = 'CARD_FOR_STAFF',
      message = 'a class card is for learners only: this person is recorded as staff or has held a staff role (CR-91, L-155)';
  end if;
  return new;
end $function$;

-- authorize_account_activation
CREATE OR REPLACE FUNCTION public.authorize_account_activation(p_person uuid, p_kind text, p_email text, p_card_number text DEFAULT NULL::text)
 RETURNS TABLE(display_name text, institution_id uuid)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_actor uuid; v_name text; v_inst uuid; v_email text;
begin
  v_actor := public.current_person_id();
  if v_actor is null then raise exception 'no person in this session'; end if;
  select ii.institution_id into v_inst from public.institutional_identities ii
   where ii.person_id = p_person and public.can_on_node('CAN_PROVISION_PEOPLE', ii.institution_id)
     and public.sekolah_memegang(p_person, ii.institution_id)   -- SI-D03: the school holds the person now
   limit 1;
  if v_inst is null and not public.is_system_admin() then
    raise exception 'activating an account requires CAN_PROVISION_PEOPLE in the person''s institution';
  end if;
  select p.display_name into v_name from public.persons p where p.id = p_person;
  if v_name is null then raise exception 'unknown person'; end if;
  if p_kind not in ('EMAIL', 'CLASSROOM_CARD') then
    raise exception 'an account is EMAIL or CLASSROOM_CARD, not %', p_kind;
  end if;
  v_email := lower(btrim(coalesce(p_email, '')));
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'an account needs a valid email address';
  end if;
  if (p_kind = 'CLASSROOM_CARD') <> (p_card_number is not null)
     or (p_card_number is not null and p_card_number !~ '^[0-9]{10}$') then
    raise exception 'a classroom card account names its ten-digit card, and only a card account does';
  end if;
  if exists (select 1 from public.accounts a where a.person_id = p_person) then
    raise exception 'this person already has an account';
  end if;
  -- CR-91 (D-145(a)): a class card is a learner's alone. Refused before any grant is written.
  if p_kind = 'CLASSROOM_CARD' and not public.boleh_kartu_kelas(p_person) then
    raise exception using errcode = '42501', detail = 'CARD_FOR_STAFF',
      message = 'a class card is for learners only: this person is recorded as staff or has held a staff role, and activates with email (CR-91, L-155)';
  end if;
  insert into public.account_activation_grants (email, person_id, kind, card_number, institution_id, authorized_by,
                                                authorized_role)
  values (v_email, p_person, p_kind::public.account_kind, p_card_number, v_inst, v_actor,
          public.audit_actor_role(v_inst));
  -- D-093 T3: no audit row here. This is an intention; 'account.activated' is written when the account exists.
  display_name := v_name; institution_id := v_inst; return next;
end;
$function$;

-- authorize_card_reissue
CREATE OR REPLACE FUNCTION public.authorize_card_reissue(p_person uuid, p_reason text, p_new_card text)
 RETURNS TABLE(auth_user_id uuid, display_name text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare v_actor uuid := public.current_person_id(); v_inst uuid; v_akun public.accounts; v_nama text;
begin
  if v_actor is null then
    raise exception using errcode = '42501', message = 'no person in this session';
  end if;
  select ii.institution_id into v_inst from public.institutional_identities ii
   where ii.person_id = p_person and public.can_on_node('CAN_PROVISION_PEOPLE', ii.institution_id)
     and public.sekolah_memegang(p_person, ii.institution_id)   -- SI-D03: the school holds the person now
   limit 1;
  if v_inst is null and not public.is_system_admin() then
    raise exception using errcode = '42501', message = 're-issuing a card requires CAN_PROVISION_PEOPLE in the learner''s school';
  end if;
  if p_reason is null or p_reason not in ('HILANG', 'RUSAK') then
    raise exception using errcode = 'PR040', detail = 'REASON_INVALID', message = 'a re-issue says why: HILANG or RUSAK';
  end if;
  if p_new_card is null or p_new_card !~ '^[0-9]{10}$' then
    raise exception using errcode = '22023', message = 'authorize_card_reissue: a ten-digit card number';
  end if;
  -- L1-F2 (the engineer's search after Sharon's review of e27f4a77): the person row before the account row
  perform 1 from public.persons where id = p_person for share;
  select a.* into v_akun from public.accounts a where a.person_id = p_person and a.kind = 'CLASSROOM_CARD' for update;
  if v_akun.id is null then
    raise exception using errcode = 'PR040', detail = 'CARD_NOT_FOUND', message = 'this person has no class card to re-issue';
  end if;
  -- CR-91 (D-145(a)): never a card for a person who holds a staff role (the account invariant should make this
  -- unreachable; it is refused here by name all the same)
  if not public.boleh_kartu_kelas(p_person) then
    raise exception using errcode = '42501', detail = 'CARD_FOR_STAFF',
      message = 'a class card is for learners only: this person is recorded as staff or has held a staff role (CR-91, L-155)';
  end if;
  if exists (select 1 from public.accounts a where a.card_number = p_new_card)
     or exists (select 1 from public.card_reissues r where r.new_card_number = p_new_card
                   and r.consumed_at is null and r.expires_at > clock_timestamp()) then
    raise exception using errcode = 'PR040', detail = 'CARD_NUMBER_TAKEN', message = 'that card number is taken';
  end if;
  select p.display_name into v_nama from public.persons p where p.id = p_person;
  delete from public.card_reissues r where r.account_id = v_akun.id and r.consumed_at is null;
  insert into public.card_reissues (person_id, account_id, old_card_number, new_card_number, reason, institution_id,
                                    authorized_by, authorized_role, expires_at)
  values (p_person, v_akun.id, v_akun.card_number, p_new_card, p_reason, v_inst, v_actor,
          public.audit_actor_role(v_inst), clock_timestamp() + interval '2 minutes');
  insert into public.password_write_permits (auth_user_id, purpose, expires_at)
  values (v_akun.auth_user_id, 'CARD_REISSUE', clock_timestamp() + interval '1 minute')
  on conflict (auth_user_id) do update set purpose = excluded.purpose, expires_at = excluded.expires_at;
  -- D-093 T3: no audit row here. This is an intention; 'account.card_reissued' is written when Auth moves the card.
  auth_user_id := v_akun.auth_user_id; display_name := v_nama; return next;
end;
$function$;

-- daftarkan_kembali
CREATE OR REPLACE FUNCTION public.daftarkan_kembali(p_person uuid, p_institution uuid, p_kind text, p_reason text, p_kelas uuid, p_enrollment uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_reason text := nullif(btrim(coalesce(p_reason, '')), ''); old record; v_period uuid; v_prog uuid;
        v_kelas uuid; k record; v_new uuid; v_status public.enrollment_status; v_corrects uuid;
begin
  if p_person is null or p_institution is null or not public.has_scope('INSTITUTION_ADMIN', p_institution) then
    raise exception using errcode = '42501',
      message = 're-enrolling a learner needs INSTITUTION_ADMIN of the school they come back to';
  end if;
  if p_kind is null or p_kind not in ('CORRECTION', 'RETURN') then
    raise exception using errcode = 'PR070', detail = 'ENROL_KIND_INVALID',
      message = 'a re-enrolment is a correction of a mistaken ending or a return';
  end if;
  if v_reason is null or char_length(v_reason) > 300 then
    raise exception using errcode = 'PR070', detail = 'ENROL_REASON_REQUIRED', message = 'a reason of at most 300 characters is required';
  end if;
  -- the person's row serialises this against a transfer, a new number or another re-enrolment of them
  perform 1 from public.persons where persons.id = p_person for update;
  -- L1-F4: an anonymised person is answered as an id that names no one
  if exists (select 1 from public.persons where persons.id = p_person and persons.anonymized_at is not null) then
    raise exception using errcode = 'PR070', detail = 'PLACE_NOT_THIS_SCHOOL', message = 'this person is not recorded at this school';
  end if;
  -- recorded at this school: its number, or an enrolment there (both kinds need an earlier enrolment here anyway)
  if not exists (select 1 from public.institutional_identities ii
                  where ii.person_id = p_person and ii.institution_id = p_institution)
     and not exists (select 1 from public.enrollments e where e.person_id = p_person and e.institution_id = p_institution) then
    raise exception using errcode = 'PR070', detail = 'PLACE_NOT_THIS_SCHOOL', message = 'this person is not recorded at this school';
  end if;
  if not public.boleh_kartu_kelas(p_person) then
    raise exception using errcode = 'PR070', detail = 'PLACE_STAFF', message = 'a person recorded as staff or who has held a staff role is not enrolled as a learner (L-155)';
  end if;

  if p_kind = 'CORRECTION' then
    select e.id, e.status, e.academic_period_id, e.programme_id, e.created_at, ap.ends_on into old
      from public.enrollments e left join public.academic_periods ap on ap.id = e.academic_period_id
     where e.id = p_enrollment and e.person_id = p_person and e.institution_id = p_institution;
    if old.id is null then
      raise exception using errcode = 'PR070', detail = 'ENROL_NOT_CORRECTABLE', message = 'no such enrolment of this learner at this school';
    end if;
    if old.status <> 'ENDED' then
      raise exception using errcode = 'PR070', detail = 'ENROL_NOT_ENDED', message = 'this enrolment has not ended; there is nothing to correct';
    end if;
    -- CORRECTED IN PLACE (undeployed; Sharon F5): a correction reopens the ending's own year, so it is offered only
    -- while that year runs; after it the learner comes back as a RETURN, into a Kelas of the year they return to
    if old.ends_on is not null and old.ends_on < public.hari_sekolah(p_institution) then
      raise exception using errcode = 'PR070', detail = 'ENROL_YEAR_CLOSED',
        message = 'the school year of this ending has closed; the learner comes back as a return';
    end if;
  end if;
  if exists (select 1 from public.enrollments e where e.person_id = p_person and e.institution_id <> p_institution
               and e.status in ('PENDING', 'ACTIVE')) then
    raise exception using errcode = 'PR070', detail = 'PLACE_ELSEWHERE',
      message = 'this learner is enrolled at another school; they come back through a transfer';
  end if;
  if exists (select 1 from public.enrollments e where e.person_id = p_person and e.institution_id = p_institution
               and e.status in ('PENDING', 'ACTIVE')) then
    raise exception using errcode = 'PR070', detail = 'ENROL_ALREADY_LIVE', message = 'this learner is already enrolled at this school';
  end if;

  if p_kind = 'CORRECTION' then
    -- only an ending this function recorded, not yet corrected, and still the person's latest enrolment here
    if not exists (select 1 from public.audit_log a where a.target_table = 'enrollments' and a.target_id = old.id::text
                     and a.action = 'enrollment.ended_with_reason')
       or exists (select 1 from public.audit_log a where a.action = 'enrollment.reopened' and a.summary ->> 'corrects' = old.id::text)
       or exists (select 1 from public.enrollments e where e.person_id = p_person and e.institution_id = p_institution
                    and e.id <> old.id and e.created_at > old.created_at) then
      raise exception using errcode = 'PR070', detail = 'ENROL_NOT_CORRECTABLE',
        message = 'only the latest ending recorded with a reason at this school, not yet corrected, can be corrected';
    end if;
    v_period := old.academic_period_id; v_prog := old.programme_id; v_corrects := old.id;
    -- the same Kelas, where it is still active
    select m.node_id into v_kelas from public.memberships m join public.org_nodes n on n.id = m.node_id
     where m.enrollment_id = old.id and m.close_reason = 'ENROLLMENT_ENDED' and n.kind = 'CLASS' and n.is_active
     order by m.valid_to desc nulls last limit 1;
    if p_kelas is not null then v_kelas := p_kelas; end if;
  else
    if not public.murid_sudah_keluar(p_person, p_institution) then
      raise exception using errcode = 'PR070', detail = 'ENROL_NOT_DEPARTED',
        message = 'this person has never been enrolled at this school; they are placed, not re-enrolled';
    end if;
    if p_kelas is null then
      raise exception using errcode = 'PR070', detail = 'PLACE_NOT_A_KELAS', message = 'a returning learner is placed in an active Kelas';
    end if;
    v_kelas := p_kelas;
    -- the year of the chosen Kelas; its programme below. CORRECTED IN PLACE (Sharon F4): the fallback programme is
    -- that of their latest enrolment here that was not cancelled
    select e.programme_id into v_prog from public.enrollments e
     where e.person_id = p_person and e.institution_id = p_institution and e.status <> 'CANCELLED'
     order by e.created_at desc limit 1;
  end if;

  if v_kelas is not null then
    select n.id, n.kind, n.is_active, n.institution_id, n.academic_period_id, n.member_kind, n.jalur into k
      from public.org_nodes n where n.id = v_kelas;
    if k.id is null or k.kind <> 'CLASS' or not k.is_active or k.institution_id <> p_institution
       or coalesce(k.member_kind, 'LEARNER') <> 'LEARNER'
       or (p_kind = 'CORRECTION' and k.academic_period_id is distinct from v_period) then
      raise exception using errcode = 'PR070', detail = 'PLACE_NOT_A_KELAS', message = 'a learner is placed in an active Kelas of this school';
    end if;
    if p_kind = 'RETURN' then v_period := k.academic_period_id; end if;
    -- CORRECTED IN PLACE (undeployed; Sharon F4): the learner's programme is the one the Kelas sits under, where it
    -- sits under one (a return, or a correction into a Kelas the administrator chose)
    if p_kind = 'RETURN' or p_kelas is not null then
      v_prog := coalesce((select p.id from public.org_nodes p where p.id = any(k.jalur) and p.kind = 'PROGRAMME'
                           order by array_position(k.jalur, p.id) desc limit 1), v_prog);
    end if;
  end if;
  if v_period is null then
    raise exception using errcode = 'PR070', detail = 'PLACE_NO_YEAR', message = 'the school has no academic year for this Kelas';
  end if;

  -- ACTIVE once the person has activated an account, as an imported learner becomes; PENDING until then
  v_status := case when exists (select 1 from public.accounts a where a.person_id = p_person
                                  and not exists (select 1 from public.account_setup st
                                                   where st.account_id = a.id and st.state = 'REQUIRED'))
                   then 'ACTIVE' else 'PENDING' end;
  begin
    insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
    values (p_person, p_institution, v_period, v_prog, v_status) returning id into v_new;
  exception when unique_violation then
    raise exception using errcode = 'PR070', detail = 'ENROL_ALREADY_LIVE', message = 'this learner is already enrolled at this school';
  end;
  if v_kelas is not null then
    insert into public.memberships (enrollment_id, node_id, academic_period_id) values (v_new, v_kelas, v_period);
  end if;

  perform public.audit_write('enrollment.reopened', 'enrollments', v_new::text, p_institution,
    jsonb_build_object('person_id', p_person, 'kind', p_kind, 'reason', v_reason, 'corrects', v_corrects, 'node_id', v_kelas,
                       'academic_period_id', v_period));
  return v_new;
end;
$function$;

-- kartu_bukan_staf
CREATE OR REPLACE FUNCTION public.kartu_bukan_staf()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- the caller's own person (current_person_id: one account per person), never an argument
  select not exists (select 1 from public.accounts a
                      where a.person_id = public.current_person_id() and a.kind = 'CLASSROOM_CARD'
                        and not public.boleh_kartu_kelas(a.person_id))
$function$;

-- kelas_dikecualikan_kartu
CREATE OR REPLACE FUNCTION public.kelas_dikecualikan_kartu(p_classes uuid[])
 RETURNS TABLE(node_id uuid, alasan text, jumlah integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  with kelas as (
    select n.id, n.institution_id from public.org_nodes n
     where n.id = any (coalesce(p_classes, '{}'::uuid[])) and n.kind = 'CLASS'
       and public.menunggu_akun_boleh(n.institution_id)
  ), anggota as (
    select distinct m.node_id, e.person_id
      from public.memberships m
      join kelas k on k.id = m.node_id
      join public.enrollments e on e.id = m.enrollment_id and e.status in ('PENDING', 'ACTIVE')
     where m.valid_to is null
  ), alasan as (
    select a.node_id,
           case when exists (select 1 from public.accounts x where x.person_id = a.person_id) then 'AKUN'
                when not public.boleh_kartu_kelas(a.person_id) then 'STAF' end as alasan
      from anggota a
    union all
    select k.id, 'PENDATAAN'
      from kelas k
      join public.import_rows ir on nullif(ir.payload ->> 'node_id', '') = k.id::text and ir.state = 'PENDING'
      join public.import_jobs j on j.id = ir.job_id and j.institution_id = k.institution_id
                               and j.state not in ('DRAFT', 'COMPLETED', 'FAILED')
     where coalesce(nullif(ir.payload ->> 'role', ''), 'STUDENT') = 'STUDENT'
       and not exists (select 1 from anggota a where a.node_id = k.id and a.person_id::text = ir.payload ->> 'person_id')
  )
  select x.node_id, x.alasan, count(*)::integer from alasan x where x.alasan is not null
   group by x.node_id, x.alasan
$function$;

-- kelas_menunggu_akun_anggota
CREATE OR REPLACE FUNCTION public.kelas_menunggu_akun_anggota(p_sekolah uuid, p_kelas uuid)
 RETURNS TABLE(node_id uuid, institution_id uuid, person_id uuid, display_name text, institutional_id text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select distinct m.node_id, n.institution_id, p.id, p.display_name, ii.institutional_id
    from public.memberships m
    join public.org_nodes n on n.id = m.node_id and n.kind = 'CLASS'
    join public.enrollments e on e.id = m.enrollment_id and e.status in ('PENDING', 'ACTIVE')
    join public.persons p on p.id = e.person_id
    join public.institutional_identities ii on ii.person_id = p.id and ii.institution_id = n.institution_id
   where m.valid_to is null
     and (p_kelas is null or m.node_id = p_kelas)
     and (p_sekolah is null or n.institution_id = p_sekolah)
     and not exists (select 1 from public.accounts a where a.person_id = p.id)
     and public.boleh_kartu_kelas(p.id)
     and public.menunggu_akun_boleh(n.institution_id)
$function$;

-- murid_keluar
CREATE OR REPLACE FUNCTION public.murid_keluar(p_sekolah uuid)
 RETURNS TABLE(person_id uuid, display_name text, institutional_id text, enrollment_id uuid, end_reason text, ended_at timestamp with time zone, reason_code text, bisa_dikoreksi boolean, di_sekolah_lain boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if p_sekolah is null or not public.has_scope('INSTITUTION_ADMIN', p_sekolah) then
    raise exception using errcode = '42501', message = 'the learners who left a school are its INSTITUTION_ADMIN''s to read';
  end if;
  return query
  select p.id, p.display_name, ii.institutional_id, e.id, e.end_reason::text, e.valid_to,
         (select a.summary ->> 'reason_code' from public.audit_log a where a.target_table = 'enrollments'
           and a.target_id = e.id::text and a.action = 'enrollment.ended_with_reason' order by a.at desc limit 1),
         exists (select 1 from public.audit_log a where a.target_table = 'enrollments' and a.target_id = e.id::text
                   and a.action = 'enrollment.ended_with_reason')
           and not exists (select 1 from public.audit_log a where a.action = 'enrollment.reopened' and a.summary ->> 'corrects' = e.id::text)
           -- CORRECTED IN PLACE (undeployed; Sharon F5): only while the ending's school year runs
           and coalesce((select ap.ends_on from public.academic_periods ap where ap.id = e.academic_period_id)
                          >= public.hari_sekolah(p_sekolah), true),
         exists (select 1 from public.enrollments x where x.person_id = p.id and x.institution_id <> p_sekolah
                   and x.status in ('PENDING', 'ACTIVE'))
    from public.persons p
    join lateral (select e2.* from public.enrollments e2 where e2.person_id = p.id and e2.institution_id = p_sekolah
                   order by e2.created_at desc limit 1) e on true
    left join public.institutional_identities ii on ii.person_id = p.id and ii.institution_id = p_sekolah
   where public.murid_sudah_keluar(p.id, p_sekolah)
     and p.anonymized_at is null   -- L1-F4
     and public.boleh_kartu_kelas(p.id)
   order by e.valid_to desc nulls last, p.display_name
   limit 200;
end;
$function$;

-- murid_tanpa_kelas
CREATE OR REPLACE FUNCTION public.murid_tanpa_kelas(p_sekolah uuid)
 RETURNS TABLE(person_id uuid, display_name text, institutional_id text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select p.id, p.display_name, ii.institutional_id
    from public.institutional_identities ii
    join public.persons p on p.id = ii.person_id
   where ii.institution_id = p_sekolah
     and public.menunggu_akun_boleh(p_sekolah)
     and public.boleh_kartu_kelas(p.id)
     -- the lifecycle: neither a learner who left this school nor one enrolled elsewhere is offered here
     and not public.murid_sudah_keluar(p.id, p_sekolah)
     and not exists (select 1 from public.enrollments x where x.person_id = p.id and x.institution_id <> p_sekolah
                       and x.status in ('PENDING', 'ACTIVE'))
     and not exists (
       select 1 from public.enrollments e
         join public.memberships m on m.enrollment_id = e.id and m.valid_to is null
        where e.person_id = p.id and e.institution_id = p_sekolah
          and e.status in ('PENDING', 'ACTIVE') and e.valid_to is null)
   order by p.display_name, p.id
   limit 200
$function$;

-- persons_awaiting_account
CREATE OR REPLACE FUNCTION public.persons_awaiting_account()
 RETURNS TABLE(person_id uuid, display_name text, institutional_id text, institution_id uuid, boleh_kartu boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select p.id, p.display_name, ii.institutional_id, ii.institution_id, public.boleh_kartu_kelas(p.id)
    from public.institutional_identities ii
    join public.persons p on p.id = ii.person_id
   where not exists (select 1 from public.accounts a where a.person_id = p.id)
     and (public.is_system_admin() or public.can_on_node('CAN_PROVISION_PEOPLE', ii.institution_id))
   order by ii.institution_id, p.display_name
$function$;

-- persons_awaiting_account_page
CREATE OR REPLACE FUNCTION public.persons_awaiting_account_page(p_sekolah uuid DEFAULT NULL::uuid, p_cari text DEFAULT NULL::text, p_hal integer DEFAULT 1)
 RETURNS TABLE(person_id uuid, display_name text, institutional_id text, institution_id uuid, boleh_kartu boolean, total bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_dari integer := (greatest(coalesce(p_hal, 1), 1) - 1) * 20;
  v_cari text := nullif(btrim(coalesce(p_cari, '')), '');
  v_pola text;
begin
  v_pola := case when v_cari is null then null
                 else replace(replace(replace(v_cari, '\', '\\'), '%', '\%'), '_', '\_') end;
  return query
    select p.id, p.display_name, ii.institutional_id, ii.institution_id, public.boleh_kartu_kelas(p.id),
           count(*) over ()
      from public.institutional_identities ii
      join public.persons p on p.id = ii.person_id
     where not exists (select 1 from public.accounts a where a.person_id = p.id)
       and public.menunggu_akun_boleh(ii.institution_id)
       and (p_sekolah is null or ii.institution_id = p_sekolah)
       and (v_pola is null or p.display_name ilike '%' || v_pola || '%' or ii.institutional_id ilike '%' || v_pola || '%')
     order by p.display_name, ii.institutional_id, p.id
     offset v_dari limit 20;
end $function$;

-- tempatkan_murid
CREATE OR REPLACE FUNCTION public.tempatkan_murid(p_person uuid, p_kelas uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare v_k record; v_period uuid; v_enr uuid; v_m uuid;
begin
  if p_person is null or p_kelas is null then
    raise exception using errcode = '22023', detail = 'PLACE_INPUT_INCOMPLETE', message = 'a person and a Kelas are both required';
  end if;
  select n.id, n.kind, n.is_active, n.institution_id, n.academic_period_id, n.member_kind into v_k
    from public.org_nodes n where n.id = p_kelas;
  if v_k.id is null or not public.can_on_node('CAN_PROVISION_PEOPLE', p_kelas) then
    raise exception using errcode = '42501', message = 'placing a learner requires CAN_PROVISION_PEOPLE over the Kelas';
  end if;
  -- a professional-learning Kelas holds participants, never learners (D-069)
  if v_k.kind <> 'CLASS' or not v_k.is_active or coalesce(v_k.member_kind::text, 'LEARNER') <> 'LEARNER' then
    raise exception using errcode = 'PR070', detail = 'PLACE_NOT_A_KELAS', message = 'a learner is placed in an active Kelas';
  end if;
  if not exists (select 1 from public.institutional_identities ii
                  where ii.person_id = p_person and ii.institution_id = v_k.institution_id) then
    raise exception using errcode = 'PR070', detail = 'PLACE_NOT_THIS_SCHOOL', message = 'this person is not recorded at this school';
  end if;
  if not public.boleh_kartu_kelas(p_person) then
    raise exception using errcode = 'PR070', detail = 'PLACE_STAFF', message = 'a person recorded as staff or who has held a staff role is not placed as a learner (L-155)';
  end if;
  -- the lifecycle (owner, 9 Nov; demonstration finding 8): a learner enrolled at another school joins this one only by
  -- a transfer, and one who left this school is not placed back from here
  if exists (select 1 from public.enrollments e where e.person_id = p_person and e.institution_id <> v_k.institution_id
               and e.status in ('PENDING', 'ACTIVE')) then
    raise exception using errcode = 'PR070', detail = 'PLACE_ELSEWHERE', message = 'this learner is enrolled at another school';
  end if;
  if public.murid_sudah_keluar(p_person, v_k.institution_id) then
    raise exception using errcode = 'PR070', detail = 'PLACE_DEPARTED', message = 'this learner is no longer enrolled at this school';
  end if;
  if exists (select 1 from public.enrollments e
               join public.memberships m on m.enrollment_id = e.id and m.valid_to is null
              where e.person_id = p_person and e.institution_id = v_k.institution_id
                and e.status in ('PENDING', 'ACTIVE') and e.valid_to is null) then
    raise exception using errcode = 'PR070', detail = 'PLACE_ALREADY_PLACED', message = 'this learner already has a place; Pindah moves them';
  end if;

  -- the Kelas's own year, as import_advance reads it
  v_period := coalesce(v_k.academic_period_id,
                       (select ap.id from public.academic_periods ap
                         where ap.institution_id = v_k.institution_id order by ap.created_at desc limit 1));
  if v_period is null then
    raise exception using errcode = 'PR070', detail = 'PLACE_NO_YEAR', message = 'the school has no academic year for this Kelas';
  end if;

  select e.id into v_enr from public.enrollments e
   where e.person_id = p_person and e.institution_id = v_k.institution_id and e.academic_period_id = v_period
     and e.status in ('PENDING', 'ACTIVE') and e.valid_to is null
   order by e.created_at limit 1;
  if v_enr is null then
    insert into public.enrollments (person_id, institution_id, academic_period_id, status)
    values (p_person, v_k.institution_id, v_period, 'PENDING') returning id into v_enr;
  end if;
  insert into public.memberships (enrollment_id, node_id, academic_period_id)
  values (v_enr, p_kelas, v_period) returning id into v_m;

  perform public.audit_write('LEARNER_PLACED', 'memberships', v_m::text, v_k.institution_id,
                             jsonb_build_object('person_id', p_person, 'node_id', p_kelas, 'enrollment_id', v_enr));
  return v_m;
end;
$function$;

-- ADR-0021 (F06-S01): every function this migration restates revokes EXECUTE from PUBLIC here. None granted it to PUBLIC
-- before (each keeps its own grants: CREATE OR REPLACE leaves them as they were); this states it in the same migration.
revoke all on function public.import_preview(uuid) from public, anon;
revoke all on function public.import_advance(uuid, integer) from public, anon;
revoke all on function public.accounts_card_is_learners() from public, anon;
revoke all on function public.authorize_account_activation(uuid, text, text, text) from public, anon;
revoke all on function public.authorize_card_reissue(uuid, text, text) from public, anon;
revoke all on function public.daftarkan_kembali(uuid, uuid, text, text, uuid, uuid) from public, anon;
revoke all on function public.kartu_bukan_staf() from public, anon;
revoke all on function public.kelas_dikecualikan_kartu(uuid[]) from public, anon;
revoke all on function public.kelas_menunggu_akun_anggota(uuid, uuid) from public, anon;
revoke all on function public.murid_keluar(uuid) from public, anon;
revoke all on function public.murid_tanpa_kelas(uuid) from public, anon;
revoke all on function public.persons_awaiting_account() from public, anon;
revoke all on function public.persons_awaiting_account_page(uuid, text, integer) from public, anon;
revoke all on function public.tempatkan_murid(uuid, uuid) from public, anon;

-- ---------------------------------------------------------------------------
-- 7. Checks.
-- ---------------------------------------------------------------------------
do $$
declare bad text;
begin
  select string_agg(p.proname, ', ' order by p.proname) into bad
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname not in ('memegang_peran_staf', 'boleh_kartu_kelas')
     and p.prosrc like '%memegang_peran_staf(%' and p.proname <> 'staf_menunggu_peran';
  if bad is not null then
    raise exception 'L-155: still reading memegang_peran_staf for a card: %', bad;
  end if;
  if has_function_privilege('authenticated', 'public.boleh_kartu_kelas(uuid)', 'execute')
     or has_function_privilege('authenticated', 'public.catat_jenis_orang(uuid, uuid, text, text, text)', 'execute')
     or has_table_privilege('authenticated', 'public.person_kind_records', 'select')
     or not has_function_privilege('authenticated', 'public.import_open(uuid, jsonb, boolean)', 'execute')
     or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                 where n.nspname = 'public' and p.proname = 'import_open' and p.pronargs <> 3) then
    raise exception 'L-155: the helper, the record or the intake''s grants are not as intended';
  end if;
end $$;
