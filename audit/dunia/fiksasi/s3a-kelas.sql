-- Ruling 79's audit world, fixture S3a-kelas: a per-journey fixture applied after the base world
-- (muat.sh --fiksasi s3a-kelas), never part of the shared world. SYNTHETIC data only.
-- The S3a walk (teacher pages /mengajar/**) needs teacher classes in every state, all taught by the cycle school's
-- educator siklus-guru@synthetic.pintar.test (school «Sekolah Sintetis Siklus», seeded by supabase/seed/learning_cycle.sql).
-- It adds seven CLASS nodes beside the seed's class «5S» (each with a classes row and an EDUCATOR role for siklus-guru):
--   S3a Tanpa tugas     (s3a.tanpa_tugas)   3 learners, NO assessment assignment
--   S3a Dijadwalkan     (s3a.dijadwalkan)   3 learners, one assignment stored SCHEDULED, opens_at in the future
--   S3a Dibuka belum ada(s3a.dibuka_belum)  3 learners, one OPEN assignment, nobody has submitted
--   S3a Dibuka semua    (s3a.dibuka_semua)  3 learners, one OPEN assignment, all 3 submitted
--   S3a Ditutup         (s3a.ditutup)       3 learners, one CLOSED assignment (window passed), 2 of 3 submitted
--   S3a Kosong          (s3a.kosong)        a CLASS with a classes row and NO membership
--   S3a Dua peran       (s3a.dua_peran)     2 learners; siklus-kaprodi (head of department) is ALSO its EDUCATOR
-- Learners sit through the product's own path (dunia.duduk: start_learning_session, record_answer, finish_my_session).
-- Learner keys: s3a.murid.<state>.<n> (as dunia.staf stores a person: email, password, nama, person, auth).
-- Idempotent: a second run does nothing (it stops at the key s3a.kosong).
set local app.seed_intent = 'synthetic';

-- a CLASS under the seed class's cohort, with its classes row and siklus-guru (or p_guru) as its EDUCATOR
create function pg_temp.s3a_kelas(p_key text, p_nama text, p_guru uuid) returns uuid language plpgsql as $$
declare inst uuid; per uuid; par uuid; k uuid;
begin
  select n.institution_id, n.academic_period_id, n.parent_id into inst, per, par
    from public.org_nodes n join public.institutions i on i.id = n.institution_id
   where i.slug like 'synth-siklus-%' and n.kind = 'CLASS' and n.name = '5S' order by n.created_at desc limit 1;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (inst, par, 'CLASS', p_nama, per) returning id into k;
  insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
  insert into public.role_assignments (person_id, role, scope_node_id, valid_until)
  values (p_guru, 'EDUCATOR', k, now() + interval '10 years');
  perform dunia.simpan(p_key, k::text);
  return k;
end $$;

-- a synthetic learner enrolled and placed in the class, signed-in-ready; stored under s3a.murid.<tag>.<n>
create function pg_temp.s3a_murid(p_kelas uuid, p_tag text, p_n int) returns text language plpgsql as $$
declare inst uuid; per uuid; prog uuid; u uuid; p uuid; a uuid; e uuid; nama text; mail text; kunci text;
begin
  select n.institution_id, n.academic_period_id into inst, per from public.org_nodes n where n.id = p_kelas;
  select e2.programme_id into prog from public.enrollments e2
   where e2.institution_id = inst and e2.programme_id is not null order by e2.created_at limit 1;
  nama := 'Murid S3a ' || initcap(replace(p_tag, '_', ' ')) || ' ' || p_n;
  mail := 's3a-' || replace(p_tag, '_', '-') || '-' || p_n || '@synthetic.pintar.test';
  kunci := 's3a.murid.' || p_tag || '.' || p_n;
  u := dunia.auth_user(mail, 'Sintetis-S3aMurid-44!', nama, null);
  select id, person_id into a, p from public.accounts where auth_user_id = u;
  update public.persons set display_name = nama where id = p;
  update public.account_setup set state = 'COMPLETE', completed_at = now(), password_set_at = now(), name_confirmed_at = now()
   where account_id = a;
  insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
  values (p, inst, per, prog, 'ACTIVE') returning id into e;
  insert into public.memberships (enrollment_id, node_id, academic_period_id) values (e, p_kelas, per);
  perform dunia.simpan(kunci, jsonb_build_object('email', mail, 'password', 'Sintetis-S3aMurid-44!', 'nama', nama,
                                                 'person', p, 'auth', u)::text);
  return kunci;
end $$;

-- the seed's Pemetaan Awal given to the class (a learning assignment cloned from the seed class's, then an assessment
-- assignment), written past the triggers as selftest/a1-layar.test.ts does; status and window as asked
create function pg_temp.s3a_tugas(p_kelas uuid, p_status text, p_buka timestamptz, p_tutup timestamptz) returns uuid
language plpgsql as $$
declare la uuid; aa uuid; src uuid; per uuid;
begin
  select n.academic_period_id into per from public.org_nodes n where n.id = p_kelas;
  select x.id into src from public.assessment_assignments x join public.institutions i on i.id = x.institution_id
   join public.assessment_definitions d on d.id = x.assessment_definition_id
   where i.slug like 'synth-siklus-%' and d.mode = 'PRE_TEST' order by x.created_at desc limit 1;
  set local session_replication_role = replica;
  insert into public.learning_assignments (institution_id, plp_release_id, course_id, node_id, academic_period_id, status,
                                           assigned_at, available_from, available_until, learning_cycle)
  select y.institution_id, y.plp_release_id, y.course_id, p_kelas, per, 'ACTIVE', now(), now() - interval '10 days',
         now() + interval '60 days', y.learning_cycle
    from public.learning_assignments y join public.assessment_assignments x on x.learning_assignment_id = y.id
   where x.id = src returning id into la;
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, status, assigned_by_person_id, assigned_at, pass_mark, pass_mark_source, school_pass_mark_id)
  select x.institution_id, x.assessment_definition_id, la, p_kelas, per, p_buka, p_tutup, p_status::public.assessment_assignment_status,
         x.assigned_by_person_id, now(), x.pass_mark, x.pass_mark_source, x.school_pass_mark_id
    from public.assessment_assignments x where x.id = src returning id into aa;
  set local session_replication_role = origin;
  return aa;
end $$;

do $$
declare
  guru uuid; kaprodi uuid; k uuid; aa uuid; n int; s uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('s3a.kosong') is not null then raise notice 'S3a-kelas: already loaded, nothing done'; return; end if;
  select a.person_id into guru from public.accounts a join auth.users u on u.id = a.auth_user_id
   where u.email = 'siklus-guru@synthetic.pintar.test';
  select a.person_id into kaprodi from public.accounts a join auth.users u on u.id = a.auth_user_id
   where u.email = 'siklus-kaprodi@synthetic.pintar.test';
  if guru is null or kaprodi is null then raise exception 'S3a-kelas: the learning-cycle seed is not loaded'; end if;

  -- 1. nothing assigned: learners, no assessment assignment
  k := pg_temp.s3a_kelas('s3a.tanpa_tugas', 'S3a Tanpa tugas', guru);
  for n in 1..3 loop perform pg_temp.s3a_murid(k, 'tanpa_tugas', n); end loop;

  -- 2. scheduled: stored SCHEDULED (as the product's quick assessment stores it), opens in the future
  k := pg_temp.s3a_kelas('s3a.dijadwalkan', 'S3a Dijadwalkan', guru);
  for n in 1..3 loop perform pg_temp.s3a_murid(k, 'dijadwalkan', n); end loop;
  aa := pg_temp.s3a_tugas(k, 'SCHEDULED', now() + interval '3 days', now() + interval '33 days');
  perform dunia.simpan('s3a.dijadwalkan.penugasan', aa::text);

  -- 3. open, nobody has submitted
  k := pg_temp.s3a_kelas('s3a.dibuka_belum', 'S3a Dibuka belum ada', guru);
  for n in 1..3 loop perform pg_temp.s3a_murid(k, 'dibuka_belum', n); end loop;
  aa := pg_temp.s3a_tugas(k, 'OPEN', now() - interval '1 day', now() + interval '30 days');
  perform dunia.simpan('s3a.dibuka_belum.penugasan', aa::text);

  -- 4. open, all three submitted
  k := pg_temp.s3a_kelas('s3a.dibuka_semua', 'S3a Dibuka semua', guru);
  for n in 1..3 loop perform pg_temp.s3a_murid(k, 'dibuka_semua', n); end loop;
  aa := pg_temp.s3a_tugas(k, 'OPEN', now() - interval '1 day', now() + interval '30 days');
  perform dunia.simpan('s3a.dibuka_semua.penugasan', aa::text);
  for n in 1..3 loop s := dunia.duduk('s3a.murid.dibuka_semua.' || n, aa); end loop;

  -- 5. closed with submissions: two of three sit while it is open, then the window is moved into the past and it is CLOSED
  k := pg_temp.s3a_kelas('s3a.ditutup', 'S3a Ditutup', guru);
  for n in 1..3 loop perform pg_temp.s3a_murid(k, 'ditutup', n); end loop;
  aa := pg_temp.s3a_tugas(k, 'OPEN', now() - interval '1 day', now() + interval '30 days');
  perform dunia.simpan('s3a.ditutup.penugasan', aa::text);
  for n in 1..2 loop s := dunia.duduk('s3a.murid.ditutup.' || n, aa); end loop;
  set local session_replication_role = replica;
  update public.assessment_assignments set status = 'CLOSED', opens_at = now() - interval '10 days',
         closes_at = now() - interval '1 day' where id = aa;
  set local session_replication_role = origin;

  -- 6. zero students: a CLASS with a classes row, no membership
  k := pg_temp.s3a_kelas('s3a.kosong', 'S3a Kosong', guru);

  -- 7. both roles: the head of department is ALSO an EDUCATOR on this class (not the seed class)
  k := pg_temp.s3a_kelas('s3a.dua_peran', 'S3a Dua peran', guru);
  for n in 1..2 loop perform pg_temp.s3a_murid(k, 'dua_peran', n); end loop;
  insert into public.role_assignments (person_id, role, scope_node_id, valid_until)
  values (kaprodi, 'EDUCATOR', k, now() + interval '10 years');
end $$;

-- the keys that mark the fixture as loaded must be last: s3a.kosong is written inside the block above before the
-- both-roles class, so check the whole set here
do $$ begin
  if dunia.ambil('s3a.dua_peran') is null then raise exception 'S3a-kelas: incomplete'; end if;
end $$;
