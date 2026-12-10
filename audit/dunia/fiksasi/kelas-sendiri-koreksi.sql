-- Ruling 79's audit world, fixture KELAS-SENDIRI-KOREKSI: applied to the BASE world (no other fixture needed). The school's OWN package (W14's «bab» of the
-- bootstrap school) is corrected by the product's two-person path (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci by the head of
-- department), which makes a corrected release R2 a minute after the original. A new class 9Z (nobody started it) is then assigned: assign_release takes the
-- NEWEST release (R2), and the WORLD BUILDER sets that one assignment back to R1 (one guarded update; the guard is enabled again), because after a key
-- correction the product moves every not-started class, so no product path leaves one on R1. The owner's admin (w14.admin) then has a not-started class
-- with a move target on /studio/paket/<course>. Keys: own.r1, own.r2, own.kelas, own.tugas (learning_assignment), own.kursus.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare c jsonb := dunia.ambil('w14.bab')::jsonb; soal uuid := (dunia.ambil('w14.soal_salah_kunci'))::text::uuid; kk jsonb; t jsonb; k9 uuid; r jsonb; la uuid; inst uuid := (dunia.ambil('boot.sekolah'))::text::uuid;
begin
  perform dunia.jaga();
  perform dunia.sebagai('w14.admin');
  kk := public.ajukan_koreksi_kunci(soal, array['B'], 'Sintetis: kunci soal ini dikoreksi (dunia audit, kelas sendiri).');
  perform pg_sleep(61);
  perform dunia.sebagai('w14.kaprodi');
  t := public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  perform dunia.simpan('own.r1', c ->> 'rilis'); perform dunia.simpan('own.r2', t ->> 'terbitan_koreksi'); perform dunia.simpan('own.kursus', c ->> 'kursus');
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (inst, dunia.ambil('boot.ang')::uuid, 'CLASS', '9Z', dunia.ambil('boot.ta')::uuid) returning id into k9;
  insert into public.classes (node_id, subject, status) values (k9, 'Matematika', 'ACTIVE');
  perform dunia.simpan('own.kelas', k9::text);
  perform dunia.sebagai('w14.admin');
  r := public.assign_release((t ->> 'terbitan_koreksi')::uuid, k9, now() - interval '1 day', now() + interval '180 days');
  perform dunia.sebagai(null);
  la := (r ->> 'learning_assignment')::uuid;
  alter table public.learning_assignments disable trigger learning_assignments_release_pin;
  update public.learning_assignments set plp_release_id = (c ->> 'rilis')::uuid where id = la and plp_release_id = (t ->> 'terbitan_koreksi')::uuid;
  alter table public.learning_assignments enable trigger learning_assignments_release_pin;
  if not found then raise exception 'KELAS-SENDIRI-KOREKSI: the class 9Z assignment could not be set back to R1'; end if;
  perform dunia.simpan('own.tugas', la::text);
  raise notice 'dunia: KELAS-SENDIRI-KOREKSI: R2 %, a not-started class 9Z on R1', t ->> 'terbitan_koreksi';
end $$;
