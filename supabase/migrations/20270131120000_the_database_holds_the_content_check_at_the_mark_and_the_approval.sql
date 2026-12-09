-- E2a · the DATABASE holds the content check at the mark, at the approval, at the seal and at the publication (L-124, L-143;
-- Sharon's B8 binding and her HIGH test). Until now only the screen ran the check before «Tandai lolos pemeriksaan»; a person
-- calling langkah_konten, or updating courses.status through the data API, marked a package that had never been checked, or
-- that carried an open ERROR, and the reviewer's approval read the mark as «checked» (Z-UX's probe: five places red on main).
--
-- THE ONE ROOT CAUSE: the rule «the package is marked only after a completed check of its current content, and approved, sealed and
-- published only if a check run again finds no open ERROR» was held by the screen, not by the database.
--
--   (1) content_check_runs: one row each time a check function finishes, written ONLY inside the database (no client grant), with the
--       content hash the check ran on. A client cannot write a run id, a hash or a result.
--   (2) content_hash(course): the ONE definition of «the package as it is now»: the chapter, its modules, lessons, questions,
--       options (keys and rationales included), its non-ad-hoc assessment definitions, and the number of generated drafts still
--       undecided; every column except the status, the review bookkeeping and the measured statistics (status, reviewed_by_person_id,
--       reviewed_at, updated_at, empirical_difficulty, empirical_discrimination, empirical_evidence_count).
--       An edit to any of them, or a draft added, makes the earlier run stale.
--   (3) validate_course_content and run_mcq_quality: each records its run (patched in place, same signature and rights). Their work
--       is also available without the caller's capability as content_check_validate / content_check_mcq (internal), so the
--       approval, which belongs to a reviewer who need not be a drafter, can run the check again itself.
--   (4) content_check_assert(course, from, to): the ONE rule. It is called by enforce_content_status, the status guard every path
--       goes through (langkah_konten, a direct UPDATE through the data API, a release step), for a signed-in person's change of a
--       COURSE's status:
--         to VALIDATED   a run of both checks on the current content, else CONTENT_CHECK_NOT_RUN or CONTENT_MARK_STALE; and no open
--                        ERROR, else CONTENT_CHECK_ERRORS
--         to IN_REVIEW   the same run; and no generated draft undecided (PR220 AI_BELUM_DITERIMA: langkah_konten's own gate, moved
--                        here unchanged so a direct UPDATE meets it too; langkah_konten no longer holds a second copy)
--         to APPROVED    the mark still holds (else CONTENT_MARK_STALE, CONTENT_CHECK_NOT_RUN), then the check is RUN AGAIN here, and an
--                        open ERROR refuses (CONTENT_APPROVE_CHECK_ERRORS), whatever the mark says
--         to FROZEN      the check run again; an open ERROR refuses (CONTENT_SEAL_CHECK_ERRORS)
--         to PUBLISHED   the check run again; an open ERROR refuses (CONTENT_PUBLISH_CHECK_ERRORS)
--       The course row is locked FOR UPDATE before the hash is read, inside the caller's transaction (no time-of-check/time-of-use).
--   Marks that exist today (VALIDATED, IN_REVIEW, APPROVED) have no run: they count as stale at their next edge (the author runs the
--   check again; nothing is silently trusted). A change with no signed-in person (a migration, a seed, the database owner) is not
--   asked, nor is the key-correction path, ONLY on the correction's own authority (koreksi_kunci_berwenang: a CONFIRMED correction
--   decided by this person in this transaction, naming this course; whose content two people confirmed), never on a session setting. FROZEN and released content is not touched; the migration writes no data.
--   The approval's re-run needs no new word for an acknowledged finding: an ERROR is never acknowledged (acknowledge_finding refuses
--   it, and the finding columns are not writable by an author: the probe's B4 cases are green on main and pinned in E2A-D05).

create table public.content_check_runs (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  institution_id uuid not null,
  kind text not null check (kind in ('CONTENT', 'MCQ')),
  content_hash text not null,
  run_by_person_id uuid,
  run_at timestamptz not null default now(),
  open_errors integer not null check (open_errors >= 0)
);
create index content_check_runs_course on public.content_check_runs (course_id, kind, run_at desc);
alter table public.content_check_runs enable row level security;
revoke all on table public.content_check_runs from public, anon, authenticated, service_role;
insert into public.record_class_registry values
  ('content_check_runs', 'INSTITUTION_SCOPED',
   'E2a: one row each time a content check finishes, written only inside the database, with the content hash it ran on; read only by the database''s own status guard');

-- the generated drafts no educator has kept or removed yet: ai_draf_belum_diputuskan's own count, without its caller's capability (the
-- status guard asks it for a reviewer too); internal
create or replace function public.content_drafts_pending(p_course uuid) returns integer
language sql stable security definer set search_path = public, pg_temp as $$
  select count(*)::integer
    from public.ai_asal_soal a
    join public.items i on i.id = a.item_id
    join public.lessons l on l.id = i.lesson_id
    join public.modules md on md.id = l.module_id
   where md.course_id = p_course
     and coalesce((select p.keputusan from public.ai_penerimaan p where p.item_id = a.item_id
                    order by p.pada desc, p.id desc limit 1), '') not in ('ACCEPTED', 'EDITED')
$$;
revoke all on function public.content_drafts_pending(uuid) from public, anon, authenticated, service_role;

-- (2) the package as it is now
create or replace function public.content_hash(p_course uuid) returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select md5(coalesce(string_agg(x.j, E'\n' order by x.k, x.id), ''))
    from (
      select 'a' k, c.id, (to_jsonb(c) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text j
        from public.courses c where c.id = p_course
      union all
      select 'b', m.id, (to_jsonb(m) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text
        from public.modules m where m.course_id = p_course
      union all
      select 'c', l.id, (to_jsonb(l) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text
        from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = p_course
      union all
      select 'd', i.id, (to_jsonb(i) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text
        from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id = p_course
      union all
      select 'e', o.id, (to_jsonb(o) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text
        from public.item_options o join public.items i on i.id = o.item_id join public.lessons l on l.id = i.lesson_id
        join public.modules m on m.id = l.module_id where m.course_id = p_course
      union all
      select 'f', d.id, (to_jsonb(d) - 'status' - 'reviewed_by_person_id' - 'reviewed_at' - 'updated_at' - 'empirical_difficulty' - 'empirical_discrimination' - 'empirical_evidence_count')::text
        from public.assessment_definitions d
       where not d.is_ad_hoc and (d.course_id = p_course or d.module_id in (select m.id from public.modules m where m.course_id = p_course))
      union all
      select 'g', p_course, public.content_drafts_pending(p_course)::text
    ) x
$$;
revoke all on function public.content_hash(uuid) from public, anon, authenticated, service_role;

-- (3) the checks record their run; their work is also reachable without the caller's capability, for the approval's re-run
do $e2a$
declare v text; w text;
begin
  v := pg_get_functiondef('public.validate_course_content(uuid)'::regprocedure);
  w := replace(v, $o$  select count(*) into n from public.coaching_findings where course_id = p_course;
  return n;$o$, $n$  select count(*) into n from public.coaching_findings where course_id = p_course;
  insert into public.content_check_runs (course_id, institution_id, kind, content_hash, run_by_person_id, open_errors)
  values (p_course, v_inst, 'CONTENT', public.content_hash(p_course), public.current_person_id(),
          (select count(*) from public.coaching_findings cf where cf.course_id = p_course and cf.severity = 'ERROR' and cf.acknowledged_at is null));
  return n;$n$);
  if w = v then raise exception 'E2a: validate_course_content does not end where it did'; end if;
  execute w;
  -- the same work with no capability test (the status guard's re-run at approval, seal and publication)
  v := pg_get_functiondef('public.validate_course_content(uuid)'::regprocedure);
  w := replace(v, 'FUNCTION public.validate_course_content(p_course uuid)', 'FUNCTION public.content_check_validate(p_course uuid)');
  if w = v then raise exception 'E2a: validate_course_content has no header to copy'; end if;
  v := w;
  w := replace(v, $o$  if not public.can_in_institution('CAN_DRAFT', v_inst) then
    raise exception 'validating course content requires CAN_DRAFT in the owning institution';
  end if;
$o$, '');
  if w = v then raise exception 'E2a: validate_course_content has no capability test to leave out'; end if;
  execute w;

  v := pg_get_functiondef('public.run_mcq_quality(uuid)'::regprocedure);
  w := replace(v, $o$  select count(*) into n from public.mcq_quality_findings where course_id = p_course;
  return n;$o$, $n$  select count(*) into n from public.mcq_quality_findings where course_id = p_course;
  insert into public.content_check_runs (course_id, institution_id, kind, content_hash, run_by_person_id, open_errors)
  values (p_course, v_inst, 'MCQ', public.content_hash(p_course), public.current_person_id(),
          (select count(*) from public.mcq_quality_findings qf where qf.course_id = p_course and qf.severity = 'ERROR' and qf.acknowledged_at is null));
  return n;$n$);
  if w = v then raise exception 'E2a: run_mcq_quality does not end where it did'; end if;
  execute w;
  v := pg_get_functiondef('public.run_mcq_quality(uuid)'::regprocedure);
  w := replace(v, 'FUNCTION public.run_mcq_quality(p_course uuid)', 'FUNCTION public.content_check_mcq(p_course uuid)');
  if w = v then raise exception 'E2a: run_mcq_quality has no header to copy'; end if;
  v := w;
  w := replace(v, $o$  if not public.can_in_institution('CAN_DRAFT', v_inst) then
    raise exception 'running the MCQ quality pass requires CAN_DRAFT in the owning institution';
  end if;
$o$, '');
  if w = v then raise exception 'E2a: run_mcq_quality has no capability test to leave out'; end if;
  execute w;
end $e2a$;
revoke all on function public.content_check_validate(uuid) from public, anon, authenticated, service_role;
revoke all on function public.content_check_mcq(uuid) from public, anon, authenticated, service_role;

-- (4) the one rule. The re-run takes its verdict and leaves nothing behind: it runs in a sub-transaction rolled back after the count.
create or replace function public.content_check_assert(p_course uuid, p_from public.content_status, p_to public.content_status)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hash text; v_has_run boolean; v_fresh boolean; v_errors integer;
begin
  if p_to not in ('VALIDATED', 'IN_REVIEW', 'APPROVED', 'FROZEN', 'PUBLISHED') then return; end if;
  perform 1 from public.courses c where c.id = p_course for update;   -- the hash is read under the course's lock
  if p_to in ('VALIDATED', 'IN_REVIEW', 'APPROVED') then
    v_hash := public.content_hash(p_course);
    select exists (select 1 from public.content_check_runs r where r.course_id = p_course) into v_has_run;
    select (exists (select 1 from public.content_check_runs r where r.course_id = p_course and r.kind = 'CONTENT' and r.content_hash = v_hash)
        and exists (select 1 from public.content_check_runs r where r.course_id = p_course and r.kind = 'MCQ' and r.content_hash = v_hash)) into v_fresh;
    -- the mark (the author's own step) is told to run the check; the submit and the approval, after a mark, that the mark is stale
    if not v_fresh then
      if v_has_run and p_to <> 'VALIDATED' then raise exception 'the package changed after its content check, so the mark no longer holds (%)', p_to; end if;
      raise exception 'the content check has not been run on the package as it is now (%)', p_to;
    end if;
  end if;
  -- the submit's generated-draft gate, moved here from langkah_konten so ONE place holds it for every path; its refusal is unchanged
  -- (PR220 AI_BELUM_DITERIMA, the same words)
  if p_to = 'IN_REVIEW' and public.content_drafts_pending(p_course) > 0 then
    raise exception using errcode = 'PR220', detail = 'AI_BELUM_DITERIMA',
      message = 'every AI-generated draft in the package must be kept or removed by an educator before it is submitted';
  end if;
  if p_to = 'VALIDATED' then
    select (select count(*) from public.coaching_findings f where f.course_id = p_course and f.severity = 'ERROR' and f.acknowledged_at is null)
         + (select count(*) from public.mcq_quality_findings f where f.course_id = p_course and f.severity = 'ERROR' and f.acknowledged_at is null) into v_errors;
    if v_errors > 0 then raise exception 'the content check found errors that must be fixed before the package is marked as passed'; end if;
  end if;
  if p_to in ('APPROVED', 'FROZEN', 'PUBLISHED') then
    -- the check is RUN AGAIN here, by the database, whatever the mark says. It runs inside a sub-transaction that is rolled back once
    -- the ERRORs are counted: the stored findings (and the reviewer's acknowledged warnings) and the run record are left exactly as
    -- they were; only the verdict is taken
    begin
      perform public.content_check_validate(p_course);
      perform public.content_check_mcq(p_course);
      select (select count(*) from public.coaching_findings f where f.course_id = p_course and f.severity = 'ERROR' and f.acknowledged_at is null)
           + (select count(*) from public.mcq_quality_findings f where f.course_id = p_course and f.severity = 'ERROR' and f.acknowledged_at is null) into v_errors;
      raise exception 'E2A_ROLLBACK' using errcode = 'P0001';
    exception when others then
      if sqlerrm <> 'E2A_ROLLBACK' then raise; end if;
    end;
    if v_errors > 0 then
      raise exception using message = case p_to
        when 'APPROVED' then 'the content check, run again at approval, found errors that must be fixed'
        when 'FROZEN' then 'the content check, run again when the release is sealed, found errors that must be fixed'
        else 'the content check, run again before publishing, found errors that must be fixed' end;
    end if;
  end if;
end $$;
revoke all on function public.content_check_assert(uuid, public.content_status, public.content_status) from public, anon, authenticated, service_role;

-- langkah_konten's generated-draft gate now lives in content_check_assert (one place for every path); its copy is taken out
do $e2a$
declare v text; w text;
begin
  v := pg_get_functiondef('public.langkah_konten(uuid,text)'::regprocedure);
  w := replace(v, $o$  if v_ke = 'IN_REVIEW' and public.ai_draf_belum_diputuskan(p_course) > 0 then
    raise exception using errcode = 'PR220', detail = 'AI_BELUM_DITERIMA',
      message = 'every AI-generated draft in the package must be kept or removed by an educator before it is submitted';
  end if;
$o$, $n$  -- E2a (20270131120000): the generated-draft gate is held by the status guard (content_check_assert), for every path
$n$);
  if w = v then raise exception 'E2a: langkah_konten does not hold its draft gate where it did'; end if;
  execute w;
end $e2a$;

-- the status guard asks it, for a signed-in person's change of a course's status
do $e2a$
declare v text; w text;
begin
  v := pg_get_functiondef('public.enforce_content_status()'::regprocedure);
  w := replace(v, $o$    end if;
  end if;

  if new.author_person_id is distinct from old.author_person_id then$o$, $n$    end if;

    -- E2a: the database holds the content check (content_check_assert), for a signed-in person's change of a course's status; a
    -- change with no person (a migration, a seed, the owner) is not asked. The key-correction path is exempt ONLY on the correction's own
    -- authority (koreksi_kunci_berwenang: a CONFIRMED correction, decided by this person in this transaction, naming this course),
    -- never because a session setting is non-empty (Sharon's F1 on c5ab6cbe)
    if tg_table_name = 'courses' and public.current_person_id() is not null
       and not public.koreksi_kunci_berwenang('courses', to_jsonb(new)) then
      perform public.content_check_assert(new.id, old.status, new.status);
    end if;
  end if;

  if new.author_person_id is distinct from old.author_person_id then$n$);
  if w = v then raise exception 'E2a: enforce_content_status does not end its status block where it did'; end if;
  execute w;
end $e2a$;

-- (5) what the Studio says beside the mark: whether the check still holds on the package as it is now. A read for the people who
-- work on the package (CAN_DRAFT or CAN_REVIEW in its school); anyone else, and an unknown package, gets null. Codes only.
create or replace function public.content_check_state(p_course uuid) returns text
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_inst uuid; v_hash text;
begin
  select c.institution_id into v_inst from public.courses c where c.id = p_course;
  if v_inst is null or public.current_person_id() is null
     or not (public.can_in_institution('CAN_DRAFT', v_inst) or public.can_in_institution('CAN_REVIEW', v_inst)) then
    return null;
  end if;
  v_hash := public.content_hash(p_course);
  if exists (select 1 from public.content_check_runs r where r.course_id = p_course and r.kind = 'CONTENT' and r.content_hash = v_hash)
     and exists (select 1 from public.content_check_runs r where r.course_id = p_course and r.kind = 'MCQ' and r.content_hash = v_hash) then
    return 'FRESH';
  end if;
  return case when exists (select 1 from public.content_check_runs r where r.course_id = p_course) then 'STALE' else 'NONE' end;
end $$;
revoke all on function public.content_check_state(uuid) from public, anon, authenticated, service_role;
grant execute on function public.content_check_state(uuid) to authenticated;
insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('content_check_state', 'STAFF',
  'E2a: whether the content check still holds on the package as it is now (FRESH, STALE or NONE), for the Studio''s line beside the mark; '
  || 'CAN_DRAFT or CAN_REVIEW in the package''s school, null for anyone else. Codes only.', 'CAPABILITY', 'CAN_DRAFT');

do $$
declare f text;
begin
  foreach f in array array['public.content_hash(uuid)', 'public.content_drafts_pending(uuid)', 'public.content_check_validate(uuid)', 'public.content_check_mcq(uuid)',
                           'public.content_check_assert(uuid,public.content_status,public.content_status)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE'
                  and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'authenticated', 'service_role')))) then
      raise exception 'E2a: % is reachable by a client role', f;
    end if;
  end loop;
  if has_table_privilege('authenticated', 'public.content_check_runs', 'SELECT,INSERT,UPDATE,DELETE')
     or has_table_privilege('service_role', 'public.content_check_runs', 'SELECT,INSERT,UPDATE,DELETE') then
    raise exception 'E2a: a client role holds a grant on content_check_runs';
  end if;
  if position('content_check_assert' in pg_get_functiondef('public.enforce_content_status()'::regprocedure)) = 0
     or position('content_check_runs' in pg_get_functiondef('public.validate_course_content(uuid)'::regprocedure)) = 0
     or position('content_check_runs' in pg_get_functiondef('public.run_mcq_quality(uuid)'::regprocedure)) = 0 then
    raise exception 'E2a: the status guard or a check does not carry the rule';
  end if;
  if not has_function_privilege('authenticated', 'public.validate_course_content(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.run_mcq_quality(uuid)', 'execute') then
    raise exception 'E2a: a check lost its grant to authenticated';
  end if;
end $$;
