-- Ruling 79's audit world, fixture GURU-DUA-SEKOLAH: applied AFTER dua-sekolah-kelas-d and smp-terima-kanon. One teacher («dua.guru») of TWO schools: class 8A of the base
-- world's SMP Sintetis Cendekia (which holds the school's OWN chapter) and class 8C of Merpati (which holds the canonical chapter) (ds.b). distributed_releases() returns the rows of ALL the caller's schools, so the home of one school must not
-- suggest content distributed to the other only (E4d, Sharon's checklist points 11-16). Key: dua.guru.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare pr uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.b.kelas8c') is null or dunia.ambil('smp.terima') is null then raise exception 'GURU-DUA-SEKOLAH: dua-sekolah-kelas-d and smp-terima-kanon are not loaded (apply them first)'; end if;
  perform dunia.staf('dua.guru', 'guru.dua@dunia.pintar.test', 'Sintetis-GuruDua-27!', 'Guru Dua Sekolah', 'EDUCATOR', dunia.ambil('smp.kelas8a')::uuid);
  pr := ((dunia.ambil('dua.guru'))::jsonb ->> 'person')::uuid;
  insert into public.role_assignments (person_id, role, scope_node_id, valid_until) values (pr, 'EDUCATOR', dunia.ambil('ds.b.kelas8c')::uuid, now() + interval '10 years');
  raise notice 'dunia: GURU-DUA-SEKOLAH: a teacher of SMP Cendekia (8A) and Merpati (8C)';
end $$;
