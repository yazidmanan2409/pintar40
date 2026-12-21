-- Ruling 79's audit world, fixture S3a-kelas2: two more teacher-class states, applied after the base world AND after
-- s3a-kelas (muat.sh --fiksasi s3a-kelas2). Per-journey fixture, never part of the shared world. SYNTHETIC data only.
-- Same school («Sekolah Sintetis Siklus») and educator (siklus-guru@synthetic.pintar.test) as s3a-kelas.sql.
--   S3a Pengembangan      (s3a2.pengembangan)      a professional-learning CLASS (org_nodes.learning_context =
--                         PROFESSIONAL_DEVELOPMENT), 3 participants, ONE open assignment (s3a2.pengembangan.penugasan),
--                         one participant with a submitted sitting
--   S3a Kosong bertugas   (s3a2.kosong_bertugas)   a CLASS with a classes row, NO membership, ONE OPEN assignment
--                         (s3a2.kosong_bertugas.penugasan), same pre-test definition as s3a-kelas.sql
-- Participant keys: s3a2.murid.pengembangan.<n>. Idempotent: a second run does nothing (it stops at the key
-- s3a2.kosong_bertugas, written last).
set local app.seed_intent = 'synthetic';

-- a CLASS (academic or professional-learning) with a classes row and siklus-guru as EDUCATOR
create function pg_temp.s3a2_kelas(p_key text, p_nama text, p_guru uuid, p_pd boolean) returns uuid language plpgsql as $$
declare inst uuid; per uuid; par uuid; k uuid;
begin
  select n.institution_id, n.academic_period_id, n.parent_id into inst, per, par
    from public.org_nodes n join public.institutions i on i.id = n.institution_id
   where i.slug like 'synth-siklus-%' and n.kind = 'CLASS' and n.name = '5S' order by n.created_at desc limit 1;
  if p_pd then
    -- written past the triggers as selftest/a1-layar.test.ts does: a professional-learning place; jalur copied from a sibling class
    set local session_replication_role = replica;
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id, learning_context, jalur)
    select inst, par, 'CLASS', p_nama, per, 'PROFESSIONAL_DEVELOPMENT', s.jalur
      from public.org_nodes s where s.institution_id = inst and s.kind = 'CLASS' and s.name = '5S'
     order by s.created_at desc limit 1 returning id into k;
    update public.org_nodes set jalur = array_replace(jalur, (select s.id from public.org_nodes s where s.institution_id = inst
      and s.kind = 'CLASS' and s.name = '5S' order by s.created_at desc limit 1), k) where id = k;
    set local session_replication_role = origin;
  else
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (inst, par, 'CLASS', p_nama, per) returning id into k;
  end if;
  insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
  insert into public.role_assignments (person_id, role, scope_node_id, valid_until)
  values (p_guru, 'EDUCATOR', k, now() + interval '10 years');
  perform dunia.simpan(p_key, k::text);
  return k;
end $$;

-- a synthetic learner enrolled and placed in the class, signed-in-ready; stored under s3a2.murid.<tag>.<n>
create function pg_temp.s3a2_murid(p_kelas uuid, p_tag text, p_n int) returns text language plpgsql as $$
declare inst uuid; per uuid; prog uuid; u uuid; p uuid; a uuid; e uuid; nama text; mail text; kunci text;
begin
  select n.institution_id, n.academic_period_id into inst, per from public.org_nodes n where n.id = p_kelas;
  select e2.programme_id into prog from public.enrollments e2
   where e2.institution_id = inst and e2.programme_id is not null order by e2.created_at limit 1;
  nama := 'Murid S3a2 ' || initcap(replace(p_tag, '_', ' ')) || ' ' || p_n;
  mail := 's3a2-' || replace(p_tag, '_', '-') || '-' || p_n || '@synthetic.pintar.test';
  kunci := 's3a2.murid.' || p_tag || '.' || p_n;
  u := dunia.auth_user(mail, 'Sintetis-S3a2Murid-44!', nama, null);
  select id, person_id into a, p from public.accounts where auth_user_id = u;
  update public.persons set display_name = nama where id = p;
  update public.account_setup set state = 'COMPLETE', completed_at = now(), password_set_at = now(), name_confirmed_at = now()
   where account_id = a;
  insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
  values (p, inst, per, prog, 'ACTIVE') returning id into e;
  -- a professional-learning place takes staff only (D-070(c)), so the participant's membership is written past the triggers
  set local session_replication_role = replica;
  insert into public.memberships (enrollment_id, node_id, academic_period_id) values (e, p_kelas, per);
  set local session_replication_role = origin;
  perform dunia.simpan(kunci, jsonb_build_object('email', mail, 'password', 'Sintetis-S3a2Murid-44!', 'nama', nama,
                                                 'person', p, 'auth', u)::text);
  return kunci;
end $$;

-- (the product starts a sitting only through a learning assignment, so the professional-learning class gets one too)
-- the seed's Pemetaan Awal given to the class (a learning assignment cloned from the seed class's, then an assessment
-- assignment), written past the triggers as selftest/a1-layar.test.ts does; status and window as asked
create function pg_temp.s3a2_tugas(p_kelas uuid, p_status text, p_buka timestamptz, p_tutup timestamptz) returns uuid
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
declare guru uuid; k uuid; aa uuid; n int; s uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('s3a2.kosong_bertugas') is not null then raise notice 'S3a-kelas2: already loaded, nothing done'; return; end if;
  if dunia.ambil('s3a.dua_peran') is null then raise exception 'S3a-kelas2: load s3a-kelas first'; end if;
  select a.person_id into guru from public.accounts a join auth.users u on u.id = a.auth_user_id
   where u.email = 'siklus-guru@synthetic.pintar.test';
  if guru is null then raise exception 'S3a-kelas2: the learning-cycle seed is not loaded'; end if;

  -- A. professional learning: 3 participants, one open assignment, participant 1 has submitted
  k := pg_temp.s3a2_kelas('s3a2.pengembangan', 'S3a Pengembangan', guru, true);
  for n in 1..3 loop perform pg_temp.s3a2_murid(k, 'pengembangan', n); end loop;
  aa := pg_temp.s3a2_tugas(k, 'OPEN', now() - interval '1 day', now() + interval '30 days');
  perform dunia.simpan('s3a2.pengembangan.penugasan', aa::text);
  s := dunia.duduk('s3a2.murid.pengembangan.1', aa);

  -- B. zero students WITH an assignment: a CLASS with a classes row, no membership, one open assignment (written last)
  k := pg_temp.s3a2_kelas('s3a2.kosong_bertugas', 'S3a Kosong bertugas', guru, false);
  aa := pg_temp.s3a2_tugas(k, 'OPEN', now() - interval '1 day', now() + interval '30 days');
  perform dunia.simpan('s3a2.kosong_bertugas.penugasan', aa::text);
end $$;
