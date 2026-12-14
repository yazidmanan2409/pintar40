-- FABLE-01 database-layer selftest (doc 16 §4). Runner: psql (CI, local
-- stack) or the management channel. Creates a throwaway `selftest` schema,
-- runs every test as the real Postgres roles PostgREST uses
-- (`set local role authenticated` + `request.jwt.claims`), and returns one
-- row per manifest id. Mutating tests only touch synthetic tenants.
-- Never applied as a migration; never present in production.

create schema if not exists selftest;

-- BOB-19: what each schema-lint check must read is ONE list, shared with the
-- Konfigurasi health card: src/lib/kesehatan-skema.json. psql reads it here, when
-- this file is applied, from the repository root that every runner uses (npm
-- scripts, selftest/run.ts, CI). A missing or empty file fails the load: '' is
-- not jsonb. F01-T13 reads the table as the owner, before its role switch.
\set harapan_skema `cat src/lib/kesehatan-skema.json`
create table if not exists selftest.harapan_skema (v jsonb not null check (jsonb_typeof(v) = 'object'));
truncate selftest.harapan_skema;
insert into selftest.harapan_skema (v) values (:'harapan_skema'::jsonb);

create or replace function selftest.as_user(p_email text) returns void
language plpgsql set search_path = public, pg_temp as $$
declare v_uid uuid;
begin
  reset role;
  select id into v_uid from auth.users where email = p_email;
  if v_uid is null then raise exception 'persona % not found', p_email; end if;
  -- A3 (Sharon, 8df83c47): a real token always carries its Auth session id; the harness gives each person one, fixed, so
  -- repeated calls for one learner are one session (one device). A test that needs a second session, or none (S11),
  -- sets the claims itself. Harness only: no migration defines or calls this, or derives this id (A3-H01).
  perform set_config('request.jwt.claims', json_build_object('sub', v_uid, 'role', 'authenticated', 'email', p_email,
    'session_id', md5('selftest-sesi:' || v_uid::text)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', v_uid::text, true);
  set local role authenticated;
end $$;

-- 0085 made the validator, the MCQ quality pass and both ingestion entry points
-- capability-checked. Fixtures that drive them are authoring acts and now name
-- an actor, exactly as the seeds do. The platform SYSTEM_ADMIN is the honest
-- choice for a harness that walks several institutions: can_in_institution
-- treats SYSTEM_ADMIN as unscoped, so one persona covers every fixture tenant
-- without inventing a role assignment the product would not have.
create or replace function selftest.as_draft_author() returns void
language plpgsql set search_path = public, pg_temp as $$
begin
  perform selftest.as_user('sysadmin@synthetic.pintar.test');
end $$;

create or replace function selftest.as_anon() returns void
language plpgsql set search_path = public, pg_temp as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  perform set_config('request.jwt.claim.sub', '', true);
  set local role anon;
end $$;

create or replace function selftest.as_owner() returns void
language plpgsql set search_path = public, pg_temp as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
  perform set_config('request.jwt.claim.sub', '', true);
end $$;

-- D-088(b), BOB-49: a school gives a class an assessment only once it has set the lesson's pass mark
-- (assessment_assignments_the_pass_mark_is_sealed refuses it otherwise). A fixture that gives a class an
-- assessment sets the mark first, as the school's own setting -- a school_pass_marks row, set by the school's admin
-- where it has one -- so the seal under test is the one the product makes. 60 unless the fixture says otherwise;
-- setting the same mark again does nothing.
create or replace function selftest.pass_mark(p_inst uuid, p_course uuid, p_percent int default 60) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_root uuid; v_now public.school_pass_marks; v_by uuid;
begin
  v_root := public.course_lineage_root(p_course);
  if v_root is null then raise exception 'selftest.pass_mark: no course %', p_course; end if;
  v_now := public.school_pass_mark_current(p_inst, v_root);
  if v_now.id is not null and v_now.percent = p_percent then return; end if;
  select ra.person_id into v_by from public.role_assignments ra
   where ra.institution_id = p_inst and ra.role = 'INSTITUTION_ADMIN' and ra.revoked_at is null
   order by ra.created_at limit 1;
  if v_by is null then select p.id into v_by from public.persons p order by p.created_at limit 1; end if;
  insert into public.school_pass_marks (institution_id, course_id, percent, reason, set_by_person_id, supersedes_id)
  values (p_inst, v_root, p_percent, 'selftest fixture', v_by, v_now.id);
end $$;

-- The same, named by the assessment definition the fixture is about to give (its course, or its module's).
create or replace function selftest.pass_mark_def(p_inst uuid, p_def uuid, p_percent int default 60) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_course uuid;
begin
  select coalesce(d.course_id, m.course_id) into v_course
    from public.assessment_definitions d left join public.modules m on m.id = d.module_id where d.id = p_def;
  perform selftest.pass_mark(p_inst, v_course, p_percent);
end $$;

-- D-041 (BOB-03). Signed-in clients no longer write plp_releases: the release
-- functions do, as the table's owner, with the caller's identity. A suite that
-- drives a release through its lifecycle as a person does exactly that: the
-- person's claims stay, only the role is dropped for the one statement, so
-- every trigger (four-eyes, capability, freeze stamp, readiness) decides as it
-- would inside create_release or freeze_release. as_signed_in() returns to the
-- person's client role; an exception rolls the role back with its block.
-- Inside a SECURITY DEFINER fixture the statement already runs as the owner
-- and the role cannot change, so there both are no-ops.
create or replace function selftest.as_release_writer() returns void
language plpgsql set search_path = public, pg_temp as $$
begin
  reset role;
exception when others then
  if sqlerrm !~ 'security-definer' then raise; end if;
end $$;

create or replace function selftest.as_signed_in() returns void
language plpgsql set search_path = public, pg_temp as $$
begin
  set local role authenticated;
exception when others then
  if sqlerrm !~ 'security-definer' then raise; end if;
end $$;

-- T1: a school a fixture numbers gets a code (institutions.namespace) of its own. One school per call: a second call
-- runs as its own statement, so it sees the first school's code and cannot take it; two schools in ONE update read
-- the same snapshot and can both pick one code (institutions_namespace_unique, L1F4-K01..K08 on main 6671ab42).
-- Letters A-Z from the seed's md5 bytes; a school that already has a code keeps it.
create or replace function selftest.kode_sekolah(p_inst uuid, p_benih text) returns text
language plpgsql set search_path = public, pg_temp as $$
declare v text;
begin
  select i.namespace into v from public.institutions i where i.id = p_inst;
  if v is not null then return v; end if;
  select q.x into v from generate_series(1, 1000) g,
    lateral (select string_agg(chr(65 + get_byte(decode(md5(p_benih || ':' || g), 'hex'), k) % 26), '' order by k) x
               from generate_series(0, 2) k) q
   where not exists (select 1 from public.institutions t where upper(t.namespace) = q.x)
   order by g limit 1;
  if v is null then raise exception 'no free school code for seed %', p_benih; end if;
  update public.institutions set namespace = v where id = p_inst;
  return v;
end $$;

-- Privileges the harness needs on its own schema (CI-01). The helpers above
-- switch the session role (`set local role authenticated` / `anon`), so every
-- later `selftest.*` call in run_fable01() is made as that role, not as the
-- owner. Re-entering the schema therefore needs USAGE, and calling the helper
-- needs EXECUTE -- neither of which a clean database grants. Stated here so the
-- harness is self-contained instead of depending on privileges left behind in a
-- long-lived local stack. Scoped to the three role-switch helpers; the
-- run_fable01() entrypoint is closed to client roles at the end of this file.
-- Idempotent: re-running this file re-issues the same grants.
grant usage on schema selftest to authenticated, anon;
grant execute on function selftest.as_user(text), selftest.as_anon(), selftest.as_owner()
  to authenticated, anon;
grant execute on function selftest.pass_mark(uuid, uuid, int), selftest.pass_mark_def(uuid, uuid, int) to authenticated;

create or replace function selftest.run_fable01()
returns table (test_id text, invariant text, ok boolean, detail text)
language plpgsql set search_path = public, pg_temp as $$
declare
  alpha uuid; beta uuid; alpha_p1 uuid; alpha_p2 uuid; beta_p1 uuid;
  a_dept uuid; a_prog uuid; a_coh5 uuid; a_cls5a uuid; a_coh6 uuid; a_cls6b uuid; b_prog uuid; b_cls uuid;
  p_aadmin uuid; p_adean uuid; p_ahod uuid; p_aguru uuid; p_as1 uuid; p_as2 uuid; p_badmin uuid; p_bs1 uuid;
  e_as1 uuid; e_as2 uuid;
  n int; n2 int; b boolean; v_id uuid; v_t uuid; txt text; j jsonb; v_new_enr uuid; harapan jsonb;
  t0 timestamptz := clock_timestamp();
begin
  -- ---------------------------------------------------------------- fixtures
  perform selftest.as_owner();
  select i.id into alpha from public.institutions i where i.is_synthetic and i.slug like 'synth-alpha-%' order by i.created_at desc limit 1;
  select i.id into beta  from public.institutions i where i.is_synthetic and i.slug like 'synth-beta-%'  order by i.created_at desc limit 1;
  select id into alpha_p1 from public.academic_periods where institution_id = alpha and name = 'TA 2026/2027';
  select id into alpha_p2 from public.academic_periods where institution_id = alpha and name = 'TA 2027/2028';
  select id into beta_p1  from public.academic_periods where institution_id = beta;
  select id into a_dept  from public.org_nodes where institution_id = alpha and kind = 'DEPARTMENT';
  select id into a_prog  from public.org_nodes where institution_id = alpha and kind = 'PROGRAMME';
  select id into a_coh5  from public.org_nodes where institution_id = alpha and kind = 'COHORT' and academic_period_id = alpha_p1;
  select id into a_cls5a from public.org_nodes where institution_id = alpha and kind = 'CLASS' and name = '5A';
  select id into a_coh6  from public.org_nodes where institution_id = alpha and kind = 'COHORT' and academic_period_id = alpha_p2;
  select id into a_cls6b from public.org_nodes where institution_id = alpha and kind = 'CLASS' and name = '6B';
  select id into b_prog  from public.org_nodes where institution_id = beta and kind = 'PROGRAMME';
  select id into b_cls   from public.org_nodes where institution_id = beta and kind = 'CLASS';
  select a.person_id into p_aadmin from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'alpha-admin@synthetic.pintar.test';
  select a.person_id into p_adean  from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'alpha-dean@synthetic.pintar.test';
  select a.person_id into p_ahod   from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'alpha-hod@synthetic.pintar.test';
  select a.person_id into p_aguru  from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'alpha-guru@synthetic.pintar.test';
  select a.person_id into p_as1    from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'alpha-siswa-1@synthetic.pintar.test';
  select a.person_id into p_as2    from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'card-7001@cards.synthetic.pintar.test';
  select a.person_id into p_badmin from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'beta-admin@synthetic.pintar.test';
  select a.person_id into p_bs1    from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'beta-siswa-1@synthetic.pintar.test';
  select id into e_as1 from public.enrollments where person_id = p_as1 and institution_id = alpha and status = 'ACTIVE';
  select id into e_as2 from public.enrollments where person_id = p_as2 and institution_id = alpha and status = 'ACTIVE';

  -- F01-T01 harness smoke
  test_id := 'F01-T01'; invariant := 'harness'; ok := alpha is not null and beta is not null and p_as1 is not null and p_as2 is not null and e_as1 is not null;
  detail := format('alpha=%s beta=%s', alpha, beta); return next;

  -- F01-T02 INV-13 tenant isolation as alpha-admin
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  select count(*) into n from public.institutions where id = beta;
  select count(*) into n2 from public.org_nodes where institution_id = beta;
  select n + n2 + (select count(*) from public.academic_periods where institution_id = beta)
       + (select count(*) from public.enrollments where institution_id = beta)
       + (select count(*) from public.audit_log where institution_id = beta)
       + (select count(*) from public.persons where id = p_bs1)
       + (select count(*) from public.classes where node_id = b_cls)
       + (select count(*) from public.memberships where node_id = b_cls) into n;
  select count(*) into n2 from public.institutions where id = alpha;
  test_id := 'F01-T02'; invariant := 'INV-13'; ok := (n = 0 and n2 = 1); detail := format('beta rows visible=%s alpha visible=%s', n, n2); return next;

  -- F01-T03 student isolation as alpha-siswa-1
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  select count(*) into n from public.persons;                                  -- expect 1 (self)
  select count(*) into n2 from public.enrollments where person_id <> p_as1;    -- expect 0
  select n2 + (select count(*) from public.accounts where person_id <> p_as1)
            + (select count(*) from public.memberships m join public.enrollments e on e.id = m.enrollment_id where e.person_id <> p_as1)
            + (select count(*) from public.audit_log) + (select count(*) from public.role_assignments) into n2;
  test_id := 'F01-T03'; invariant := 'INV-13/doc05'; ok := (n = 1 and n2 = 0); detail := format('persons=%s other rows=%s', n, n2); return next;

  -- F01-T04 INV-16 anti-escalation
  ok := true; detail := '';
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  begin perform public.grant_role(p_as1, 'EDUCATOR', a_cls5a, now() + interval '1 day'); ok := false; detail := detail || 'student self-grant succeeded; ';
  exception when others then null; end;
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  begin perform public.grant_role(p_aguru, 'SYSTEM_ADMIN', null, now() + interval '1 day'); ok := false; detail := detail || 'inst-admin granted SYSTEM_ADMIN; ';
  exception when others then null; end;
  -- D-101 (2): a School Admin appoints another at the school itself (selftest/d101.test.ts); below it, or at
  -- another school, INSTITUTION_ADMIN stays out of their reach
  begin perform public.grant_role(p_aguru, 'INSTITUTION_ADMIN', a_dept, now() + interval '1 day'); ok := false; detail := detail || 'inst-admin granted INSTITUTION_ADMIN below the school; ';
  exception when others then null; end;
  begin perform public.grant_role(p_aguru, 'INSTITUTION_ADMIN', beta, now() + interval '1 day'); ok := false; detail := detail || 'inst-admin granted INSTITUTION_ADMIN at another school; ';
  exception when others then null; end;
  begin perform public.grant_role(p_aguru, 'EDUCATOR', b_cls, now() + interval '1 day'); ok := false; detail := detail || 'cross-tenant grant succeeded; ';
  exception when others then null; end;
  begin perform public.grant_role(p_aadmin, 'EDUCATOR', a_cls5a, now() + interval '1 day'); ok := false; detail := detail || 'admin self-grant succeeded; ';
  exception when others then null; end;
  begin
    v_id := public.grant_role(p_ahod, 'EDUCATOR', a_cls5a, now() + interval '1 day');
    select count(*) into n from public.audit_log where action = 'role.granted' and target_id = v_id::text and actor_person_id = p_aadmin;
    if n <> 1 then ok := false; detail := detail || format('legit grant audit rows=%s; ', n); end if;
    begin update public.role_assignments set valid_until = now() + interval '5 years' where id = v_id; ok := false; detail := detail || 'assignment mutated; ';
    exception when others then null; end;
    perform public.revoke_role(v_id, 'selftest: D-097');
    select count(*) into n from public.audit_log where action = 'role.revoked' and target_id = v_id::text;
    if n <> 1 then ok := false; detail := detail || format('revoke audit rows=%s; ', n); end if;
  exception when others then ok := false; detail := detail || 'legit grant failed: ' || sqlerrm || '; ';
  end;
  test_id := 'F01-T04'; invariant := 'INV-16/INV-18'; if ok then detail := 'all escalation paths refused; legit grant+revoke audited'; end if; return next;

  -- F01-T05 fail-closed primitives (Lesson 11)
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  b := public.has_scope(null, null) or public.can_on_node(null, null) or public.is_member_of_institution(null)
       or public.person_visible_to_me(null) or public.has_scope('EDUCATOR', gen_random_uuid()) or public.can_on_node('CAN_DRAFT', a_cls5a)
       or public.has_scope('STUDENT', beta);
  test_id := 'F01-T05'; invariant := 'Lesson 11'; ok := not b; detail := 'null/unknown/foreign input → false'; return next;

  -- F01-T06 INV-19 DEAN holds no capability, is read-only
  ok := true; detail := '';
  perform selftest.as_user('alpha-dean@synthetic.pintar.test');
  select count(*) into n from public.org_nodes where institution_id = alpha;
  if n = 0 then ok := false; detail := detail || 'dean cannot read own institution; '; end if;
  if public.can_on_node('CAN_DRAFT', alpha) or public.can_on_node('CAN_PUBLISH', alpha) or public.can_on_node('CAN_QUICK_ASSESSMENT', a_cls5a)
     or public.can_on_node('CAN_ASSIGN_LEARNING', a_cls5a) or public.can_on_node('CAN_AUTHORIZE_TRANSFER', alpha) then
    ok := false; detail := detail || 'dean has a capability; ';
  end if;
  begin perform public.grant_role(p_aguru, 'EDUCATOR', a_cls5a, now() + interval '1 day'); ok := false; detail := detail || 'dean granted a role; '; exception when others then null; end;
  begin insert into public.classes (node_id, subject) values (a_cls6b, 'x'); ok := false; detail := detail || 'dean inserted class; '; exception when others then null; end;
  begin update public.institutions set name = 'x' where id = alpha; get diagnostics n = row_count; if n > 0 then ok := false; detail := detail || 'dean updated institution; '; end if; exception when others then null; end;
  begin insert into public.enrollments (person_id, institution_id, academic_period_id, status) values (p_adean, alpha, alpha_p1, 'ACTIVE'); ok := false; detail := detail || 'dean enrolled; '; exception when others then null; end;
  test_id := 'F01-T06'; invariant := 'INV-19'; if ok then detail := 'dean reads; every write and capability refused'; end if; return next;

  -- F01-T07 educator scope (doc 05): sees own class members only
  perform selftest.as_user('alpha-guru@synthetic.pintar.test');
  select count(*) into n from public.persons where id in (p_as1, p_as2);
  select count(*) into n2 from public.persons where id in (p_bs1, p_badmin);
  b := public.has_scope('EDUCATOR', a_cls5a) and not public.has_scope('EDUCATOR', a_cls6b) and not public.has_scope('HEAD_OF_DEPARTMENT', a_cls5a)
       and public.can_on_node('CAN_QUICK_ASSESSMENT', a_cls5a) and not public.can_on_node('CAN_PUBLISH', a_cls5a);
  test_id := 'F01-T07'; invariant := 'doc 05'; ok := (n = 2 and n2 = 0 and b); detail := format('own learners=%s foreign=%s scope=%s', n, n2, b); return next;

  -- F01-T08 INV-23 period rollover (alpha-admin)
  ok := true; detail := '';
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  -- RESTATED (Sharon F6, ruling 3; 20270112190000): period_rollover is no longer a client endpoint, so the administrator's
  -- run is driven as the database's owner carrying the administrator's claims; its authority check still decides.
  reset role;
  begin
    n := public.period_rollover(alpha, alpha_p1, alpha_p2,
           jsonb_build_array(jsonb_build_object('from_node', a_coh5, 'to_node', a_coh6), jsonb_build_object('from_node', a_cls5a, 'to_node', a_cls6b)));
    select count(*) into n from public.memberships where enrollment_id = e_as1 and node_id = a_cls5a and valid_to is not null and close_reason = 'PERIOD_ROLLOVER';
    select count(*) into n2 from public.memberships where enrollment_id = e_as1 and node_id = a_cls6b and valid_to is null and academic_period_id = alpha_p2;
    if n <> 1 or n2 <> 1 then ok := false; detail := detail || format('closed=%s opened=%s; ', n, n2); end if;
    -- history: pick an instant strictly inside the closed 5A membership of e_as1
    select count(*) into n from public.members_of_node_at(a_cls5a,
      (select m.valid_from + (m.valid_to - m.valid_from) / 2 from public.memberships m
        where m.enrollment_id = e_as1 and m.node_id = a_cls5a and m.close_reason = 'PERIOD_ROLLOVER' order by m.valid_to desc limit 1));
    select count(*) into n2 from public.members_of_node_at(a_cls5a, now());
    if n < 1 or n2 <> 0 then ok := false; detail := detail || format('history before=%s after=%s; ', n, n2); end if;
    select count(*) into n from public.audit_log where action = 'period.rollover' and institution_id = alpha;
    if n < 1 then ok := false; detail := detail || 'no rollover audit; '; end if;
  exception when others then ok := false; detail := detail || sqlerrm;
  end;
  test_id := 'F01-T08'; invariant := 'INV-23'; if ok then detail := 'memberships closed+recreated; history answerable; audited'; end if; return next;

  -- F01-T09 append-only identity records (INV-23) as alpha-admin
  -- REPEATABLE (A2a change B, the sibling sweep): each probe of a seed row that a defect let through is recorded, then
  -- undone by the raise its own block catches, so a regression cannot commit a change to the seed's learner
  ok := true; detail := '';
  select id into v_id from public.memberships where enrollment_id = e_as1 and node_id = a_cls6b and valid_to is null;
  begin update public.memberships set node_id = a_cls5a where id = v_id; ok := false; detail := detail || 'membership node mutated; '; raise exception 'F01_UNDO' using errcode = 'PT901'; exception when others then null; end;
  begin delete from public.memberships where id = v_id; ok := false; detail := detail || 'membership deleted; '; raise exception 'F01_UNDO' using errcode = 'PT901'; exception when others then null; end;
  begin delete from public.enrollments where id = e_as1; ok := false; detail := detail || 'enrollment deleted; '; raise exception 'F01_UNDO' using errcode = 'PT901'; exception when others then null; end;
  begin update public.enrollments set institution_id = beta where id = e_as1; ok := false; detail := detail || 'enrollment re-parented; '; raise exception 'F01_UNDO' using errcode = 'PT901'; exception when others then null; end;
  perform selftest.as_owner();
  begin delete from public.persons where id = p_as1; ok := false; detail := detail || 'person deleted (owner); '; raise exception 'F01_UNDO' using errcode = 'PT901'; exception when others then null; end;
  select count(*) into n from information_schema.columns where table_schema='public' and table_name='persons' and column_name in ('institution_id','class_id','cohort_id','node_id');
  if n > 0 then ok := false; detail := detail || 'persons has institution/class column; '; end if;
  test_id := 'F01-T09'; invariant := 'INV-23'; if ok then detail := 'no overwrite/delete path exists'; end if; return next;

  -- F01-T10 INV-25 transfer alpha → beta for the card learner (p_as2)
  ok := true; detail := '';
  begin
    -- self-fixturing: (re-)enrol the card learner at alpha if no ACTIVE alpha enrollment exists (repeatable runs).
    -- RESTATED FOR THE LIFECYCLE CORRECTION (20270112160000; Sharon's D2, owner 9 Nov): written as the owner, as a fixture
    -- is; a School Admin no longer writes enrollments directly (F37-L01). No assertion changes.
    if e_as2 is null then
      insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
      values (p_as2, alpha, alpha_p2, a_prog, 'ACTIVE') returning id into e_as2;
    end if;
    -- repeatable runs, the other half: a prior run's transfer left the learner enrolled at beta in beta_p1, which the
    -- transfer below would meet ("already enrolled at the receiving school in that year"); ended first, by beta's
    -- own act (akhiri_pendaftaran, as beta's admin), never written directly
    for v_id in select e.id from public.enrollments e where e.person_id = p_as2 and e.institution_id = beta
                   and e.academic_period_id = beta_p1 and e.status in ('PENDING', 'ACTIVE') order by e.id loop
      perform selftest.as_user('beta-admin@synthetic.pintar.test');
      perform public.akhiri_pendaftaran(v_id, 'WITHDRAWN', 'F01-T10: a prior run''s transfer, ended to repeat it', null);
      perform selftest.as_owner();
    end loop;
    select count(*) into n2 from public.portable_visibility where person_id = p_as2 and institution_id = beta;  -- prior runs
    perform selftest.as_user('alpha-admin@synthetic.pintar.test');
    v_t := public.transfer_request(e_as2, beta, beta_p1, b_prog, 'pindah sekolah', '{"guardian_consent":"recorded-by-policy-hook"}'::jsonb);
    begin perform public.transfer_execute(v_t); ok := false; detail := detail || 'REQUESTED→EXECUTED skip allowed; '; exception when others then null; end;
    begin perform public.transfer_authorize(v_t); ok := false; detail := detail || 'requesting side self-authorized; '; exception when others then null; end;
    perform selftest.as_user('beta-admin@synthetic.pintar.test');
    select count(*) into n from public.persons where id = p_as2; if n2 = 0 and n <> 0 then ok := false; detail := detail || 'beta saw learner before transfer; '; end if;
    perform public.transfer_authorize(v_t, '{"receiving_ack":true}'::jsonb);
    v_new_enr := public.transfer_execute(v_t);
    select count(*) into n from public.persons where id = p_as2; if n <> 1 then ok := false; detail := detail || 'beta cannot see transferred learner; '; end if;
    select count(*) into n from public.enrollments where person_id = p_as2; if n < 2 then ok := false; detail := detail || format('portable enrollments visible=%s; ', n); end if;
    select count(*) into n from public.audit_log where institution_id = alpha; if n <> 0 then ok := false; detail := detail || 'beta reads alpha audit; '; end if;
    select count(*) into n from public.role_assignments where institution_id = alpha; if n <> 0 then ok := false; detail := detail || 'beta reads alpha role assignments; '; end if;
    perform selftest.as_owner();
    select institution_id into v_id from public.enrollments where id = e_as2;
    if v_id <> alpha then ok := false; detail := detail || 'historical enrollment re-parented; '; end if;
    select status::text into txt from public.enrollments where id = e_as2; if txt <> 'ENDED' then ok := false; detail := detail || 'sending enrollment not ENDED; '; end if;
    select count(*) into n from public.memberships where enrollment_id = e_as2 and valid_to is null; if n <> 0 then ok := false; detail := detail || 'open memberships remain at sender; '; end if;
    select count(*) into n from public.enrollments where id = v_new_enr and institution_id = beta and status = 'ACTIVE'; if n <> 1 then ok := false; detail := detail || 'receiving enrollment missing; '; end if;
    select count(*) into n from public.audit_log where target_id = v_t::text and action = 'transfer.executed'; if n < 2 then ok := false; detail := detail || format('transfer audit rows=%s; ', n); end if;
    begin update public.transfers set status = 'REQUESTED' where id = v_t; ok := false; detail := detail || 'closed transfer mutated (owner); '; exception when others then null; end;
    perform selftest.as_user('card-7001@cards.synthetic.pintar.test');
    select count(*) into n from public.transfers where id = v_t; if n <> 1 then ok := false; detail := detail || 'learner cannot see own transfer; '; end if;
  exception when others then ok := false; detail := detail || sqlerrm;
  end;
  test_id := 'F01-T10'; invariant := 'INV-25'; if ok then detail := 'portable visible, institution-scoped hidden, history intact, lifecycle enforced'; end if; return next;

  -- F01-T11 INV-18 audit append-only for every role incl. owner
  ok := true; detail := '';
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  begin update public.audit_log set action = 'x' where id = (select min(id) from public.audit_log); get diagnostics n = row_count; if n > 0 then ok := false; end if; exception when others then null; end;
  begin insert into public.audit_log (action, target_table) values ('x','x'); ok := false; detail := detail || 'student inserted audit; '; exception when others then null; end;
  perform selftest.as_user('sysadmin@synthetic.pintar.test');
  begin update public.audit_log set action = 'x' where id = (select min(id) from public.audit_log); ok := false; detail := detail || 'sysadmin updated audit; '; exception when others then null; end;
  begin delete from public.audit_log where id = (select min(id) from public.audit_log); ok := false; detail := detail || 'sysadmin deleted audit; '; exception when others then null; end;
  perform selftest.as_owner();
  begin update public.audit_log set action = 'x' where id = (select min(id) from public.audit_log); ok := false; detail := detail || 'owner updated audit; '; exception when others then null; end;
  begin delete from public.audit_log where id = (select min(id) from public.audit_log); ok := false; detail := detail || 'owner deleted audit; '; exception when others then null; end;
  select count(*) into n from public.audit_log where action in ('membership.created','membership.closed','enrollment.created','role.granted','transfer.executed','period.rollover');
  if n < 6 then ok := false; detail := detail || format('expected action coverage, got %s; ', n); end if;
  test_id := 'F01-T11'; invariant := 'INV-18'; if ok then detail := 'append-only for student, sysadmin and owner; actions covered'; end if; return next;

  -- F01-T12 INV-21 seed guard: no auth context + no intent → refused; production → refused even with intent
  ok := true; detail := '';
  perform selftest.as_owner();
  perform set_config('app.seed_intent', '', true);
  begin insert into public.role_assignments (person_id, role, scope_node_id, valid_until) values (p_aguru, 'EDUCATOR', a_cls6b, now() + interval '1 day');
        ok := false; detail := detail || 'unauthenticated grant without intent succeeded; ';
  exception when others then null; end;
  begin
    update public.platform_environment set environment = 'production';
    perform set_config('app.seed_intent', 'synthetic', true);
    begin insert into public.role_assignments (person_id, role, scope_node_id, valid_until) values (p_aguru, 'EDUCATOR', a_cls6b, now() + interval '1 day');
          ok := false; detail := detail || 'seed-style grant succeeded in production; ';
    exception when others then null; end;
    raise exception 'ROLLBACK_PROBE';
  exception when others then
    if sqlerrm <> 'ROLLBACK_PROBE' then ok := false; detail := detail || sqlerrm; end if;
  end;
  perform set_config('app.seed_intent', '', true);
  select environment into txt from public.platform_environment; if txt = 'production' then ok := false; detail := detail || 'environment left as production; '; end if;
  test_id := 'F01-T12'; invariant := 'INV-21'; if ok then detail := 'seed paths refused without intent and in production'; end if; return next;

  -- F01-T13 INV-15/36/14 schema lint via the SYSTEM_ADMIN RPC
  -- BOB-19: the expected values are src/lib/kesehatan-skema.json, loaded above
  -- and read here as the owner, the one list the Konfigurasi health card also
  -- judges by. Each check must read exactly its value. A key the lint does not
  -- return fails, and an empty list fails. The notes below say why the values
  -- are what they are.
  perform selftest.as_owner();
  select h.v into harapan from selftest.harapan_skema h;
  perform selftest.as_user('sysadmin@synthetic.pintar.test');
  j := public.platform_schema_lint();
  -- functions_without_search_path is new in 0035. The counter above it sees
  -- SECURITY DEFINER only, which is how sixteen SECURITY INVOKER functions
  -- drifted unpinned across two phases without this test noticing.
  -- added in 0036: a client-reachable SECDEF RPC with no exposure class, and
  -- the amended INV-20 raw-evidence grant boundary
  -- added in 0037: a LEARNER RPC that never reaches an ownership check, and
  -- a client-executable name carrying two signatures
  -- CHANGED TWICE IN FABLE-04, and back. 0048 granted the public
  -- verification projection to anon and this line asserted exactly 1;
  -- 0051 revoked it, because a projection that reports validity without
  -- checking a signature must not be an independent public answer. So the
  -- FABLE-01 property holds again unchanged: anon executes NOTHING. Two
  -- declared anon-reachable surfaces remain (the published view and the
  -- verification route), and both spellings of the route's HTTP path are
  -- counted separately so the pair is never folded away.
  -- RESTATED BY D-032 (BOB-14): the published lesson view is no longer
  -- public, so the verification route is the one declared surface, and no
  -- client role reads a view that runs as its owner.
  select coalesce(bool_and(j -> e.key is not distinct from e.value), false),
         string_agg(e.key, ', ' order by e.key) filter (where j -> e.key is distinct from e.value)
    into ok, txt
    from jsonb_each(harapan) e;
  test_id := 'F01-T13'; invariant := 'INV-14/15/36';
  detail := case when ok then j::text else 'not as expected: ' || coalesce(txt, 'no expected values') || '; ' || j::text end; return next;
  -- lint RPC is SYSTEM_ADMIN only
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  ok := false; begin j := public.platform_schema_lint(); exception when others then ok := true; end;
  test_id := 'F01-T13b'; invariant := 'INV-37'; detail := 'lint RPC refused to non-SYSTEM_ADMIN'; return next;

  -- F01-T14 storage: no client path to objects
  ok := true; detail := '';
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  begin insert into storage.objects (bucket_id, name, owner) values ('assets', 'probe/x.txt', auth.uid()); ok := false; detail := detail || 'authenticated inserted object; '; exception when others then null; end;
  begin select count(*) into n from storage.objects; if n > 0 then ok := false; detail := detail || 'authenticated listed objects; '; end if; exception when others then null; end;
  perform selftest.as_anon();
  begin select count(*) into n from storage.objects; if n > 0 then ok := false; detail := detail || 'anon listed objects; '; end if; exception when others then null; end;
  begin select count(*) into n from public.institutions; if n > 0 then ok := false; detail := detail || 'anon read institutions; '; end if; exception when others then null; end;
  begin select count(*) into n from public.persons; if n > 0 then ok := false; detail := detail || 'anon read persons; '; end if; exception when others then null; end;
  perform selftest.as_owner();
  test_id := 'F01-T14'; invariant := 'INV-15'; if ok then detail := 'no anon/authenticated storage or table path'; end if; return next;

  -- F01-T15 org hierarchy integrity
  ok := true; detail := '';
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  begin insert into public.org_nodes (institution_id, parent_id, kind, name) values (alpha, a_prog, 'CLASS', 'bad'); ok := false; detail := detail || 'CLASS under PROGRAMME accepted; '; exception when others then null; end;
  begin insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (alpha, b_prog, 'COHORT', 'bad', alpha_p1); ok := false; detail := detail || 'cross-tenant parent accepted; '; exception when others then null; end;
  begin insert into public.org_nodes (institution_id, parent_id, kind, name) values (alpha, a_prog, 'COHORT', 'bad'); ok := false; detail := detail || 'COHORT without period accepted; '; exception when others then null; end;
  begin delete from public.org_nodes where id = a_cls6b; ok := false; detail := detail || 'node deleted; '; exception when others then null; end;
  select count(*) into n from public.org_nodes where institution_id = alpha and (cardinality(jalur) = 0 or jalur[cardinality(jalur)] <> id or jalur[1] <> alpha);
  if n > 0 then ok := false; detail := detail || format('%s malformed paths; ', n); end if;
  perform selftest.as_owner();
  test_id := 'F01-T15'; invariant := 'doc 02 Organisation'; if ok then detail := 'chain enforced; paths well-formed; no delete'; end if; return next;

  -- F01-T16 classroom-card account shares the Person model
  perform selftest.as_user('card-7001@cards.synthetic.pintar.test');
  select count(*) into n from public.accounts where kind = 'CLASSROOM_CARD' and card_number = '7001' and person_id = public.current_person_id();
  select count(*) into n2 from public.my_profile where person_id = p_as2;
  test_id := 'F01-T16'; invariant := 'doc 02 Account'; ok := (n = 1 and n2 = 1); detail := format('card account=%s profile=%s', n, n2); return next;

  -- F01-T17 own profile update only
  -- RESTATED FOR BOB-26 (D-077(2), Yazid 30 Sep: "unrestricted self-edit is a
  -- defect: close it"). The name is governed identity data now, so a learner's
  -- own update of it is REFUSED (the column grant is gone), where it used to be
  -- asserted as allowed. What stays the learner's own is the photo; another
  -- person's row and anonymized_at stay out of reach, as before. The governed
  -- paths (activation's one confirmation, the platform admin's correction) are
  -- F18's, with the Ironman test.
  ok := true; detail := '';
  perform selftest.as_user('alpha-siswa-1@synthetic.pintar.test');
  begin
    update public.persons set display_name = 'Siswa Alpha Satu (sintetis, diubah)' where id = p_as1;
    ok := false; detail := detail || 'a learner still changed their own name directly; ';
  exception when insufficient_privilege then null; end;
  update public.persons set photo_path = photo_path where id = p_as1; get diagnostics n = row_count;
  if n <> 1 then ok := false; detail := detail || 'own photo update failed; '; end if;
  update public.persons set photo_path = photo_path where id = p_as2; get diagnostics n = row_count;
  if n <> 0 then ok := false; detail := detail || 'updated another person; '; end if;
  begin update public.persons set anonymized_at = now() where id = p_as1; ok := false; detail := detail || 'learner set anonymized_at; '; exception when others then null; end;
  perform selftest.as_owner();
  if (select display_name from public.persons where id = p_as1) is distinct from 'Siswa Alpha Satu (sintetis)' then
    ok := false; detail := detail || 'the learner''s name changed; ';
  end if;
  test_id := 'F01-T17'; invariant := 'doc 05 profile'; if ok then detail := 'own photo only; the name is governed (D-077), a direct update refused'; end if; return next;

  -- F01-T18 feature flags & platform config authority
  ok := true; detail := '';
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  begin insert into public.feature_flags (key, institution_id, enabled) values ('pilot.quick_assessment', alpha, true)
        on conflict (key, institution_id) do update set enabled = true; exception when others then ok := false; detail := detail || 'inst-admin cannot set own flag: ' || sqlerrm || '; '; end;
  begin insert into public.feature_flags (key, institution_id, enabled) values ('pilot.platform', null, true); ok := false; detail := detail || 'inst-admin set platform flag; '; exception when others then null; end;
  begin update public.platform_config set value = 'true'::jsonb where key = 'maintenance_mode'; get diagnostics n = row_count; if n > 0 then ok := false; detail := detail || 'inst-admin changed platform config; '; end if; exception when others then null; end;
  if not public.flag_enabled('pilot.quick_assessment', alpha) or public.flag_enabled('pilot.quick_assessment', beta) then ok := false; detail := detail || 'flag resolution wrong; '; end if;
  perform selftest.as_owner();
  test_id := 'F01-T18'; invariant := 'doc 16 §8 flags'; if ok then detail := 'institution-scoped flags only; platform config SYSTEM_ADMIN only'; end if; return next;

  -- F01-T19 INV-18 build SHA stamped from the request header (app server → PostgREST → audit_write)
  ok := true; detail := '';
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  perform set_config('app.build_sha', '', true);
  perform set_config('request.headers', '{"x-pintar-build":"f01c0ffee"}', true);
  begin
    insert into public.feature_flags (key, institution_id, enabled) values ('pilot.build_sha_probe', alpha, true)
      on conflict (key, institution_id) do update set enabled = not public.feature_flags.enabled;
  exception when others then ok := false; detail := detail || 'flag write failed: ' || sqlerrm || '; '; end;
  perform set_config('request.headers', '', true);
  perform selftest.as_owner();
  select build_sha into txt from public.audit_log where target_table = 'feature_flags' order by id desc limit 1;
  if txt is distinct from 'f01c0ffee' then ok := false; detail := detail || format('latest flag audit row build_sha=%s; ', coalesce(txt,'null')); end if;
  perform set_config('request.headers', '{"x-pintar-build":"not a sha"}', true);
  perform selftest.as_user('alpha-admin@synthetic.pintar.test');
  begin
    update public.feature_flags set enabled = not enabled where key = 'pilot.build_sha_probe' and institution_id = alpha;
  exception when others then ok := false; detail := detail || 'second flag write failed; '; end;
  perform set_config('request.headers', '', true);
  perform selftest.as_owner();
  select build_sha into txt from public.audit_log where target_table = 'feature_flags' order by id desc limit 1;
  if txt is not null then ok := false; detail := detail || format('malformed header stored as %s; ', txt); end if;
  test_id := 'F01-T19'; invariant := 'INV-18 build_sha'; if ok then detail := 'header SHA stamped; malformed header rejected'; end if; return next;

  -- F01-T20 BOB-18 (D-046): the learner-RPC assert gives its verdict in bounded
  -- time. It took 26.9 s on staging's 344 functions (one regex per pair of
  -- functions) against the 8 s statement_timeout, so the lint that runs it
  -- answered 500. Timed on this database's whole schema first, then the same
  -- verdict on four planted entry points, rolled back.
  perform selftest.as_owner();
  ok := true; detail := '';
  declare t1 timestamptz; ms numeric; v_ok boolean; v_detail text;
  begin
    t1 := clock_timestamp();
    select a.ok, a.detail into v_ok, v_detail from public.assert_learner_rpcs_are_guarded() a;
    ms := round(extract(epoch from clock_timestamp() - t1) * 1000);
    if not v_ok then ok := false; detail := detail || v_detail || '; '; end if;
    if ms > 2000 then ok := false; detail := detail || format('the assert took %s ms over %s functions; the bound is 2000 ms; ', ms,
      (select count(*) from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace where ns.nspname = 'public' and p.prokind = 'f')); end if;
    begin
      -- no ownership check anywhere
      execute $f$create function public.selftest_b18_tanpa(p uuid) returns int language plpgsql
        set search_path = public, pg_temp as $b$ begin return 1; end $b$ $f$;
      -- guarded two calls down
      execute $f$create function public.selftest_b18_tengah(p uuid) returns boolean language plpgsql
        set search_path = public, pg_temp as $b$ begin return public.session_is_mine(p); end $b$ $f$;
      execute $f$create function public.selftest_b18_rantai(p uuid) returns int language plpgsql
        set search_path = public, pg_temp as $b$ begin if not public.selftest_b18_tengah(p) then return 0; end if; return 1; end $b$ $f$;
      -- the checks named only in comments
      execute $f$create function public.selftest_b18_komentar(p uuid) returns int language plpgsql
        set search_path = public, pg_temp as $b$ begin
          -- session_is_mine(p)
          /* current_person_id() */
          return 1; end $b$ $f$;
      -- a longer word that begins with the check's name
      execute $f$create function public.selftest_b18_awalan(p uuid) returns int language plpgsql
        set search_path = public, pg_temp as $b$ declare current_person_id_lain uuid; begin current_person_id_lain := p; return 1; end $b$ $f$;
      insert into public.client_rpc_registry values
        ('selftest_b18_tanpa', 'LEARNER', 'planted'), ('selftest_b18_rantai', 'LEARNER', 'planted'),
        ('selftest_b18_komentar', 'LEARNER', 'planted'), ('selftest_b18_awalan', 'LEARNER', 'planted');
      select a.ok, a.detail into v_ok, v_detail from public.assert_learner_rpcs_are_guarded() a;
      raise exception 'F01_T20_ROLLBACK';
    exception when others then
      if sqlerrm <> 'F01_T20_ROLLBACK' then ok := false; detail := detail || 'plant failed: ' || sqlerrm || '; '; end if;
    end;
    if v_ok or v_detail is distinct from
       'LEARNER RPC(s) that never reach an ownership check: selftest_b18_awalan, selftest_b18_komentar, selftest_b18_tanpa' then
      ok := false; detail := detail || format('planted verdict %s: %s; ', v_ok, v_detail);
    end if;
    if ok then detail := format('the whole schema in %s ms; of four planted entry points, the one guarded two calls down passes '
      || 'and the unguarded one, the one naming the checks only in comments and the one using a longer word are named', ms); end if;
  end;
  test_id := 'F01-T20'; invariant := 'INV-09 / D-046'; return next;

  -- F01-T21 BOB-18 (D-046): Studio's one capability call answers what asking
  -- can_in_institution once per school and capability answers, for every
  -- synthetic persona. The reference asks about EVERY school, so a school the
  -- function's own candidate list left out would show here.
  perform selftest.as_owner();
  ok := true; detail := '';
  declare
    caps text[] := array['CAN_DRAFT','CAN_REVIEW','CAN_FREEZE_RELEASE','CAN_PUBLISH','CAN_ASSIGN_LEARNING',
                         'CAN_REVIEW_QUESTION_HEALTH','CAN_REVIEW_INTEGRITY','CAN_QUICK_ASSESSMENT'];
    semua uuid[]; v_email text; a jsonb; b jsonb; n_orang int := 0; n_isi int := 0;
  begin
    select array_agg(i.id order by i.id) into semua from public.institutions i;
    for v_email in select u.email from auth.users u where u.email like '%@synthetic.pintar.test' order by u.email loop
      perform selftest.as_user(v_email);
      select coalesce(jsonb_agg(jsonb_build_array(s.institution_id, s.capabilities) order by s.institution_id), '[]'::jsonb)
        into a from public.studio_capabilities(caps) s;
      select coalesce(jsonb_agg(jsonb_build_array(h.id, h.dipegang) order by h.id), '[]'::jsonb) into b
        from (select x.id, array_agg(c.cap order by c.nomor) as dipegang
                from unnest(semua) as x(id) cross join unnest(caps) with ordinality as c(cap, nomor)
               where public.can_in_institution(c.cap, x.id)
               group by x.id) h;
      n_orang := n_orang + 1;
      if jsonb_array_length(a) > 0 then n_isi := n_isi + 1; end if;
      if a is distinct from b then ok := false; detail := detail || format('%s: studio_capabilities %s, can_in_institution %s; ', v_email, a, b); end if;
    end loop;
    perform selftest.as_anon();
    begin
      perform 1 from public.studio_capabilities(caps);
      ok := false; detail := detail || 'anon called studio_capabilities; ';
    exception when insufficient_privilege then null; end;
    perform selftest.as_owner();
    if n_isi = 0 then ok := false; detail := detail || 'no persona holds a Studio capability, so this proves nothing; '; end if;
    if ok then detail := format('%s personas, %s holding a Studio capability: each gets exactly the schools and capabilities '
      || 'can_in_institution grants when asked about every school; anon cannot call it', n_orang, n_isi); end if;
  end;
  test_id := 'F01-T21'; invariant := 'INV-37 / D-046'; return next;

  -- F01-T22 BOB-18 (e): a grant is saved once. The platform admin grants a
  -- teacher Kaprodi of Alpha's Bagian, then presses again: refused, one
  -- standing grant. A revoke, an expiry or another place is a different grant.
  perform selftest.as_owner();
  ok := true; detail := '';
  declare g1 uuid; g2 uuid; n_aktif int; v_state text; v_msg text;
  begin
    begin
      perform selftest.as_user('sysadmin@synthetic.pintar.test');
      g1 := public.grant_role(p_aguru, 'HEAD_OF_DEPARTMENT', a_dept, now() + interval '30 days');
      begin
        g2 := public.grant_role(p_aguru, 'HEAD_OF_DEPARTMENT', a_dept, now() + interval '60 days');
        ok := false; detail := detail || 'a second identical grant was saved; ';
      exception when others then
        get stacked diagnostics v_state = returned_sqlstate, v_msg = message_text;
        if v_state <> '23505' or v_msg <> 'GRANT_ALREADY_ACTIVE' then
          ok := false; detail := detail || format('the second grant was refused with %s %s; ', v_state, v_msg);
        end if;
      end;
      perform selftest.as_owner();
      select count(*) into n_aktif from public.role_assignments
       where person_id = p_aguru and role = 'HEAD_OF_DEPARTMENT' and scope_node_id = a_dept
         and revoked_at is null and valid_until > now();
      if n_aktif <> 1 then ok := false; detail := detail || format('%s standing grants after two presses; ', n_aktif); end if;
      perform selftest.as_user('sysadmin@synthetic.pintar.test');
      -- another place is another grant
      perform public.grant_role(p_aguru, 'HEAD_OF_DEPARTMENT', a_cls5a, now() + interval '30 days');
      -- revoked, it may be granted again
      perform public.revoke_role(g1, 'selftest: D-097');
      perform public.grant_role(p_aguru, 'HEAD_OF_DEPARTMENT', a_dept, now() + interval '30 days');
      -- an expired grant does not stand (seeded rows may be dated; the owner writes one)
      perform selftest.as_owner();
      perform set_config('app.seed_intent', 'synthetic', true);
      perform set_config('request.jwt.claim.sub', '', true);
      perform set_config('request.jwt.claims', '', true);
      insert into public.role_assignments (person_id, role, scope_node_id, valid_from, valid_until)
      values (p_aguru, 'DEAN', a_dept, now() - interval '2 days', now() - interval '1 day');
      perform set_config('app.seed_intent', '', true);
      perform selftest.as_user('sysadmin@synthetic.pintar.test');
      perform public.grant_role(p_aguru, 'DEAN', a_dept, now() + interval '30 days');
      raise exception 'F01_T22_ROLLBACK';
    exception when others then
      if sqlerrm <> 'F01_T22_ROLLBACK' then ok := false; detail := detail || 'a grant that should stand was refused: ' || sqlerrm || '; '; end if;
    end;
    perform selftest.as_owner();
    if ok then detail := 'a second identical grant is refused 23505 GRANT_ALREADY_ACTIVE and one grant stands; the same '
      || 'role in another place, again after a revoke, and again after an expired one are each saved'; end if;
  end;
  test_id := 'F01-T22'; invariant := 'INV-16 / D-046'; return next;

  perform selftest.as_owner();
  test_id := 'F01-DONE'; invariant := '-'; ok := true; detail := format('elapsed %s ms', round(extract(epoch from clock_timestamp() - t0) * 1000)); return next;
end $$;

-- USAGE above opens the schema to the client roles, so close the entrypoint
-- behind it: run_fable01() is entered only over the owner connection (psql via
-- $SUPABASE_DB_URL -- npm run selftest:db and both CI db jobs). create or
-- replace resets the ACL to the PUBLIC default on first creation, so this runs
-- after it, every time.
revoke all on function selftest.run_fable01() from public;
