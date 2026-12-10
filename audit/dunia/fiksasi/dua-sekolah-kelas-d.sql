-- Ruling 79's audit world, fixture DUA-SEKOLAH-KELAS-D: applied AFTER dua-sekolah, dua-sekolah-koreksi and dua-sekolah-kelas-c. In each school a new class 8D
-- that holds NO release (so the corrected release can be made available to it), and the school's teacher (guru) teaches 8C and 8D as well as 8A, so
-- Siapkan can be opened for a class that holds the canonical line (8A started, 8C not started) and for one that holds none (8D).
-- Keys: ds.{a,b}.kelas8d.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s text; inst uuid; k4 uuid; k3 uuid; pr uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.a.kelas8c') is null then raise exception 'DUA-SEKOLAH-KELAS-D: dua-sekolah-kelas-c is not loaded (apply it first)'; end if;
  foreach s in array array['a', 'b'] loop
    inst := dunia.ambil('ds.' || s || '.sekolah')::uuid;
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (inst, dunia.ambil('ds.' || s || '.ang')::uuid, 'CLASS', '8D', dunia.ambil('ds.' || s || '.ta')::uuid) returning id into k4;
    insert into public.classes (node_id, subject, status) values (k4, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ds.' || s || '.kelas8d', k4::text);
    k3 := dunia.ambil('ds.' || s || '.kelas8c')::uuid;
    pr := ((dunia.ambil('ds.' || s || '.guru'))::jsonb ->> 'person')::uuid;
    insert into public.role_assignments (person_id, role, scope_node_id, valid_until) values (pr, 'EDUCATOR', k3, now() + interval '10 years'), (pr, 'EDUCATOR', k4, now() + interval '10 years');
  end loop;
  raise notice 'dunia: DUA-SEKOLAH-KELAS-D: a class 8D that holds nothing in each school; the teacher teaches 8A, 8C and 8D';
end $$;
