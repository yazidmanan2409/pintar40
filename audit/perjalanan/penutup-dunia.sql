-- FIXTURE for Bob's question 8 (22 Dec): the old year ends yesterday, a new year with 8N and 9M exists, the old
-- teacher also has 9M; 8M's chapter is open with no closing date; the learning-cycle school's year has ended too.
set app.seed_intent = 'synthetic';
do $$
declare s uuid := dunia.ambil('smp.sekolah')::uuid; prog uuid := dunia.ambil('smp.prog')::uuid; ta2 uuid; a8 uuid; a9 uuid; k8n uuid; k9m uuid;
        g uuid := (dunia.ambil('mulai.guru')::jsonb ->> 'person')::uuid; m jsonb := dunia.ambil('mulai.bab')::jsonb; la uuid;
begin
  perform dunia.jaga();
  -- the passing of time (a year's dates are append-only in the product): triggers off for these two updates only
  set local session_replication_role = replica;
  update public.academic_periods set ends_on = current_date - 1 where id = dunia.ambil('smp.ta')::uuid;
  set local session_replication_role = origin;
  insert into public.academic_periods (institution_id, name, starts_on, ends_on) values (s, 'TA 2027/2028', current_date, current_date + 340) returning id into ta2;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, prog, 'COHORT', 'Kelas 8 — TA 2027/2028', ta2) returning id into a8;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, prog, 'COHORT', 'Kelas 9 — TA 2027/2028', ta2) returning id into a9;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, a8, 'CLASS', '8N', ta2) returning id into k8n;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, a9, 'CLASS', '9M', ta2) returning id into k9m;
  insert into public.classes (node_id, subject, status) values (k8n, 'Matematika', 'ACTIVE'), (k9m, 'Matematika', 'ACTIVE');
  insert into public.role_assignments (person_id, role, scope_node_id, valid_until) values (g, 'EDUCATOR', k9m, now() + interval '1 year');
  update public.assessment_assignments set closes_at = null where learning_assignment_id = (m ->> 'tugas')::uuid;
  set local session_replication_role = replica;
  update public.academic_periods p set ends_on = current_date - 1 from public.institutions i where i.id = p.institution_id and i.slug like 'synth-siklus%';
  set local session_replication_role = origin;
  perform dunia.duduk('mulai.m1', (select id from public.assessment_assignments where learning_assignment_id = (m ->> 'tugas')::uuid and id <> (m ->> 'up')::uuid limit 1));
  perform dunia.duduk('mulai.m1', (m ->> 'up')::uuid);
  perform dunia.duduk('mulai.m2', (m ->> 'up')::uuid);
  perform dunia.duduk('mulai.m5', (m ->> 'up')::uuid, '{}', 2);
  perform dunia.simpan('tutup.kelas8n', k8n::text); perform dunia.simpan('tutup.kelas9m', k9m::text);
end $$;
