-- Ruling 79's audit world, fixture DUA-SEKOLAH (Bob, 8 Dec 05:07Z): a reusable two-school world, made by product calls, for E3a's no-oracle check
-- and later cross-school batches. Applied on the base world (needs pintar.admin1, the SYSTEM_ADMIN).
-- The product cannot let one school distribute to another (release_distributions: only a PLATFORM_CANONICAL tenant's release is distributable,
-- OD-4), so the faithful shape is: PINTAR Kurikulum Nasional (canonical) authors, reviews and publishes ONE chapter («Barisan Bilangan Kanon»,
-- KC1's content), and grants it by grant_release_distribution to two schools:
--   A  SMP Sintetis Rajawali: admin, head of department, teacher; classes 8A (a learner has sat the Pemetaan Awal: STARTED) and 8B (nobody: NOT STARTED)
--   B  SMP Sintetis Merpati:  the same shape
-- Each school sets its own pass mark (set_school_pass_mark) and assigns the release to both classes through assign_release.
-- Canonical staff: kanon.penulis (author), kanon.kaprodi (head of department, the reviewer: can open Studio and confirm a correction), kanon.admin (publishes).
-- Keys: ds.bab (kursus, rilis, def_pa, def_up), ds.{a,b}.{sekolah,ta,kelas (8A),kelas8b,dep}, ds.{a,b}.{admin,kaprodi,guru,murid1,murid2},
--       ds.{a,b}.tugas8a/.tugas8b (learning_assignment, pre_assignment, post_assignment as assign_release returns them).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare
  kanon uuid; dep uuid; c jsonb; s text; inst uuid; k2 uuid; r jsonb; n int;
begin
  perform dunia.jaga();
  select id into kanon from public.institutions where tenant_kind = 'PLATFORM_CANONICAL' order by created_at limit 1;
  if kanon is null then raise exception 'DUA-SEKOLAH: no PLATFORM_CANONICAL tenant'; end if;
  perform dunia.simpan('kanon.sekolah', kanon::text);
  -- the canonical tenant's own year and department (the builder's spec asks for both; nothing is assigned in it)
  insert into public.academic_periods (institution_id, name, starts_on, ends_on)
  values (kanon, dunia.ta_nama(), dunia.ta_mulai(), dunia.ta_selesai()) returning id into k2;
  perform dunia.simpan('kanon.ta', k2::text);
  insert into public.org_nodes (institution_id, parent_id, kind, name) values (kanon, kanon, 'FACULTY', 'Kurikulum') returning id into dep;
  insert into public.org_nodes (institution_id, parent_id, kind, name) values (kanon, dep, 'DEPARTMENT', 'Matematika') returning id into dep;
  perform dunia.simpan('kanon.dep', dep::text);
  perform dunia.staf('kanon.penulis', 'penulis.kanon@dunia.pintar.test', 'Sintetis-KanonPenulis-11!', 'Wulan Sasmita', 'EDUCATOR', dep);
  perform dunia.staf('kanon.kaprodi', 'kaprodi.kanon@dunia.pintar.test', 'Sintetis-KanonKaprodi-12!', 'Bagus Hartono', 'HEAD_OF_DEPARTMENT', dep);
  perform dunia.staf('kanon.admin', 'admin.kanon@dunia.pintar.test', 'Sintetis-KanonAdmin-13!', 'Dina Lestari', 'INSTITUTION_ADMIN', kanon);

  c := dunia.bab($j${
 "sekolah": "kanon.sekolah",
 "kelas": "kanon.dep", "tanpa_kelas": true,
 "ta": "kanon.ta",
 "penulis": "kanon.penulis",
 "peninjau": "kanon.kaprodi",
 "admin": "kanon.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Barisan Bilangan Kanon",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit KC1)",
 "pelajaran": [
  {
   "judul": "Barisan Aritmetika Awal",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDD",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PD-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PD-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PD-1",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Beda barisan 1, 3, 5, 7 adalah?",
   "arah": "Kurangkan dua suku berurutan.",
   "petunjuk": "3 − 1.",
   "op": [
    [
     "A",
     "1",
     false,
     "Itu suku pertama.",
     "CDK-BEDD"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDD"
    ],
    [
     "C",
     "2",
     true,
     "3 − 1.",
     null
    ],
    [
     "D",
     "4",
     false,
     "Dua beda.",
     "CDK-BEDD"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PD-2",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Suku berikutnya dari 2, 4, 6 adalah?",
   "arah": "Tambahkan bedanya.",
   "petunjuk": "6 + 2.",
   "op": [
    [
     "A",
     "7",
     false,
     "Ditambah satu.",
     "CDK-BEDD"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDD"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDD"
    ],
    [
     "D",
     "8",
     true,
     "6 + 2.",
     null
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PD-1",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Beda barisan 2, 5, 8, 11 adalah?",
   "arah": "Kurangkan dua suku berurutan.",
   "petunjuk": "5 − 2.",
   "op": [
    [
     "A",
     "3",
     true,
     "5 − 2.",
     null
    ],
    [
     "B",
     "2",
     false,
     "Itu suku pertama.",
     "CDK-BEDD"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDD"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDD"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PD-2",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Suku berikutnya dari 4, 9, 14 adalah?",
   "arah": "Tambahkan bedanya.",
   "petunjuk": "14 + 5.",
   "op": [
    [
     "A",
     "18",
     false,
     "Ditambah empat.",
     "CDK-BEDD"
    ],
    [
     "B",
     "19",
     true,
     "14 + 5.",
     null
    ],
    [
     "C",
     "24",
     false,
     "Ditambah sepuluh.",
     "CDK-BEDD"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDD"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PD-2",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.5,
   "stem": "Suku berikutnya dari 7, 11, 15 adalah?",
   "arah": "Tambahkan bedanya.",
   "petunjuk": "15 + 4.",
   "op": [
    [
     "A",
     "16",
     false,
     "Ditambah satu.",
     "CDK-BEDD"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDD"
    ],
    [
     "C",
     "19",
     true,
     "15 + 4.",
     null
    ],
    [
     "D",
     "30",
     false,
     "Dikali dua.",
     "CDK-BEDD"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "ds.bab"
}$j$::jsonb);

  -- the two schools, each with 8A and 8B, an admin, a head of department, a teacher and two learners (one per class)
  foreach s in array array['a', 'b'] loop
    inst := dunia.sekolah('ds.' || s, case s when 'a' then 'SMP Sintetis Rajawali' else 'SMP Sintetis Merpati' end,
                          'dunia-smp-' || case s when 'a' then 'rajawali' else 'merpati' end, case s when 'a' then 'RJW' else 'MRP' end,
                          'Asia/Jakarta', 'SMP', 'Kelas 8', '8A');
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (inst, dunia.ambil('ds.' || s || '.ang')::uuid, 'CLASS', '8B', dunia.ambil('ds.' || s || '.ta')::uuid) returning id into k2;
    insert into public.classes (node_id, subject, status) values (k2, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ds.' || s || '.kelas8b', k2::text);
    perform dunia.staf('ds.' || s || '.admin', 'admin.ds' || s || '@dunia.pintar.test', 'Sintetis-Ds' || upper(s) || 'Admin-21!',
                       case s when 'a' then 'Rudi Hartanto' else 'Sri Wahyuni' end, 'INSTITUTION_ADMIN', inst);
    perform dunia.staf('ds.' || s || '.kaprodi', 'kaprodi.ds' || s || '@dunia.pintar.test', 'Sintetis-Ds' || upper(s) || 'Kaprodi-22!',
                       case s when 'a' then 'Yusuf Maulana' else 'Ani Kurniasih' end, 'HEAD_OF_DEPARTMENT', dunia.ambil('ds.' || s || '.dep')::uuid);
    perform dunia.staf('ds.' || s || '.guru', 'guru.ds' || s || '@dunia.pintar.test', 'Sintetis-Ds' || upper(s) || 'Guru-23!',
                       case s when 'a' then 'Lina Marlina' else 'Joko Susilo' end, 'EDUCATOR', dunia.ambil('ds.' || s || '.kelas')::uuid);
    for n in 1 .. 2 loop
      perform dunia.murid_email('ds.' || s || '.murid' || n, 'murid' || n || '.ds' || s || '@dunia.pintar.test', 'Sintetis-Ds' || upper(s) || 'Murid' || n || '-24!',
                                case s || n when 'a1' then 'Arif Nugroho' when 'a2' then 'Bunga Lestari' when 'b1' then 'Cahya Ramadhan' else 'Dinda Puspita' end,
                                'ds.' || s || '.sekolah', 'ds.' || s || '.ta', 'ds.' || s || '.prog',
                                array['ds.' || s || '.ang', case n when 1 then 'ds.' || s || '.kelas' else 'ds.' || s || '.kelas8b' end], 'ds.' || s || '.admin', true);
    end loop;

    -- the platform grants the canonical release to the school (SYSTEM_ADMIN)
    perform dunia.sebagai('pintar.admin1');
    perform public.grant_release_distribution((c ->> 'rilis')::uuid, inst, 'Distribusi dunia audit (dua sekolah, sintetis)');
    -- the school sets its own pass mark and assigns the release to both classes, as its admin
    perform dunia.sebagai('ds.' || s || '.admin');
    perform public.set_school_pass_mark(inst, (c ->> 'kursus')::uuid, 70, 'Batas ketuntasan sekolah (dunia audit, dua sekolah)');
    r := public.assign_release((c ->> 'rilis')::uuid, dunia.ambil('ds.' || s || '.kelas')::uuid, now() - interval '1 day', now() + interval '180 days');
    perform dunia.simpan('ds.' || s || '.tugas8a', r::text);
    r := public.assign_release((c ->> 'rilis')::uuid, dunia.ambil('ds.' || s || '.kelas8b')::uuid, now() - interval '1 day', now() + interval '180 days');
    perform dunia.simpan('ds.' || s || '.tugas8b', r::text);
    perform dunia.sebagai(null);
    -- 8A has STARTED: its learner sits the Pemetaan Awal; 8B has not
    perform dunia.duduk('ds.' || s || '.murid1', (dunia.ambil('ds.' || s || '.tugas8a')::jsonb ->> 'pre_assignment')::uuid);
  end loop;

  -- the world's own checks: two ACTIVE grants, four assignments on the canonical release, sittings only in the two 8A classes
  if (select count(*) from public.release_distributions where plp_release_id = (c ->> 'rilis')::uuid and status = 'ACTIVE') <> 2 then
    raise exception 'DUA-SEKOLAH: expected two active distributions';
  end if;
  if (select count(*) from public.learning_assignments where plp_release_id = (c ->> 'rilis')::uuid) <> 4 then
    raise exception 'DUA-SEKOLAH: expected four assignments on the canonical release';
  end if;
  if (select count(distinct s2.institution_id) from public.assessment_sessions s2
        join public.assessment_assignments aa on aa.id = s2.assessment_assignment_id
        join public.learning_assignments la on la.id = aa.learning_assignment_id
       where la.plp_release_id = (c ->> 'rilis')::uuid) <> 2 then
    raise exception 'DUA-SEKOLAH: expected sittings in both schools';
  end if;
  raise notice 'dunia: DUA-SEKOLAH: canonical chapter granted to Rajawali and Merpati; 8A started, 8B not, in each';
end $$;
