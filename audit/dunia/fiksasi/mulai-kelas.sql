-- Ruling 79 audit, «Mulai» walk (Z-UX). Class 8M in SMP Cendekia with W3's chapter, its own teacher, and seven
-- synthetic learners, so that changing one assignment under a drawn «Mulai» touches no other walk's people.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;

do $$
declare k8m uuid; w3 jsonb := dunia.ambil('w3.bab')::jsonb; m jsonb; i int;
begin
  perform dunia.jaga();
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (dunia.ambil('smp.sekolah')::uuid, dunia.ambil('smp.ang8')::uuid, 'CLASS', '8M', dunia.ambil('smp.ta')::uuid)
  returning id into k8m;
  insert into public.classes (node_id, subject, status) values (k8m, 'Matematika', 'ACTIVE');
  perform dunia.simpan('smp.kelas8m', k8m::text);
  perform dunia.staf('mulai.guru', 'guru8m.cendekia@dunia.pintar.test', 'Sintetis-Guru8M-61!', 'Galuh Anindita', 'EDUCATOR', k8m);
  m := dunia.berikan(w3, 'smp.kelas8m', 'smp.admin', 'mulai.bab');
  for i in 1..7 loop
    perform dunia.murid_email('mulai.m' || i, 'mulai.m' || i || '@dunia.pintar.test', 'Sintetis-Mulai' || i || '-62!',
      (array['Ayu Lestari','Bagas Nugroho','Citra Dewi','Damar Setiawan','Eka Putri','Fajar Hidayat','Gita Maharani'])[i],
      'smp.sekolah', 'smp.ta', 'smp.prog', array['smp.ang8', 'smp.kelas8m'], 'smp.admin', true);
  end loop;
  -- m2, m3, m5 have finished the Pemetaan Awal, so their «Mulai» is the Uji Penguasaan's
  foreach i in array array[2, 3, 5] loop
    perform dunia.duduk('mulai.m' || i, (m ->> 'pa')::uuid);
  end loop;
end $$;
