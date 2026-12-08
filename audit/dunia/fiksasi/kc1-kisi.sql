-- Ruling 79's audit world, fixture KC1-kisi (KC1: a confirmed answer-key correction moves only assignments whose learners have not started;
-- owner 7 Dec 22:2xZ, scoring clarified 23:5xZ: a started class stays on its current release, every sitting in every class is scored with the CORRECTED key).
-- Applied AFTER ard2-kisi (it uses AR-D2's Angkatan, school and staff). One new chapter «Barisan Bilangan Awal» (own release, codes PD-1, PD-2), given to two classes:
--   8K1 (6 learners): five sit the Pemetaan Awal and the Uji Penguasaan on release R1; a sixth sits only the Pemetaan Awal  → a class whose learners HAVE started
--   8K2 (6 learners): the chapter is given and nobody has sat anything                                                      → a class whose learners have NOT started
-- Then the key correction, by the product's two-person path (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci by the head of department).
-- Then the sixth learner of 8K1 sits her Uji Penguasaan, and the six learners of 8K2 sit both tests, each on whatever test the product has put their class on.
-- The fixture asserts NO placement: where each class sits is what the walk reads (red on a build without KC1: 8K1 is moved onto the correction too).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare
  c jsonb; c2 jsonb; i int; m text; s uuid; k1 uuid; k2 uuid; item uuid; kunci_baru text; kk jsonb; t jsonb; r2 uuid; la uuid; aa_pre uuid; aa_post uuid;
  nama text[] := array['Anton Wijaya','Bella Safitri','Candra Putra','Dewi Anggun','Eka Prasetyo','Fitri Handayani','Gunawan Saputra','Hesti Rahayu','Indra Kusuma','Jeni Amalia','Kiki Permana','Lia Octaviani'];
begin
  perform dunia.jaga();
  if dunia.ambil('ard2.ang') is null then raise exception 'KC1-kisi: ard2-kisi is not loaded (apply it first)'; end if;
  foreach m in array array['8K1', '8K2'] loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', m || ' (dunia)', dunia.ambil('boot.ta')::uuid) returning id into k1;
    insert into public.classes (node_id, subject, status) values (k1, 'Matematika', 'ACTIVE');
    perform dunia.simpan('kc1.kelas' || lower(m), k1::text);
  end loop;
  k1 := dunia.ambil('kc1.kelas8k1')::uuid; k2 := dunia.ambil('kc1.kelas8k2')::uuid;
  perform dunia.staf('kc1.guru8k1', 'guru8k1.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8K1-74!', 'Hari Susanto', 'EDUCATOR', k1);
  perform dunia.staf('kc1.guru8k2', 'guru8k2.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8K2-75!', 'Maya Sari', 'EDUCATOR', k2);
  for i in 1 .. 12 loop
    perform dunia.murid_email('kc1.m' || lpad(i::text, 2, '0'), 'kc1.m' || lpad(i::text, 2, '0') || '@dunia.pintar.test',
                              'Sintetis-Kc1M' || lpad(i::text, 2, '0') || '-8!', nama[i], 'boot.sekolah', 'boot.ta', 'w18.prog',
                              array['ard2.ang', case when i <= 6 then 'kc1.kelas8k1' else 'kc1.kelas8k2' end], 'w14.admin', true);
  end loop;
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "kc1.kelas8k1",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Barisan Bilangan Awal",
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
 "simpan": "kc1.bab_d"
}$j$::jsonb);
  c2 := dunia.berikan(c, 'kc1.kelas8k2', 'w14.admin', 'kc1.bab_d8k2');
  -- 8K1: five sit both tests; the sixth sits only the Pemetaan Awal. 8K2: nobody has started.
  for i in 1 .. 5 loop
    m := 'kc1.m' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, (c ->> 'pa')::uuid);
    perform dunia.duduk(m, (c ->> 'up')::uuid, case when i in (2, 4) then array['Beda barisan 2, 5, 8, 11 adalah?'] else '{}' end);
  end loop;
  perform dunia.duduk('kc1.m06', (c ->> 'pa')::uuid);
  select p.item_id into item from public.presented_items p join public.assessment_sessions ss on ss.id = p.session_id
    join public.items it on it.id = p.item_id where ss.mode = 'POST_TEST' and ss.class_node_id = k1 and it.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  if item is null then raise exception 'KC1-kisi: the question to correct was not presented'; end if;
  select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('w14.admin');
  kk := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1).');
  perform dunia.sebagai('w18.kaprodi');
  t := public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  r2 := (t ->> 'terbitan_koreksi')::uuid;
  perform dunia.simpan('kc1.r2', r2::text);
  perform dunia.simpan('kc1.r1', (c ->> 'rilis'));
  -- the sittings AFTER the correction, on whichever test the product put each class on
  select la.id into la from public.learning_assignments la where la.node_id = k1 and la.status = 'ACTIVE' limit 1;
  select aa.id into aa_post from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'POST_TEST';
  perform dunia.duduk('kc1.m06', aa_post);
  select la.id into la from public.learning_assignments la where la.node_id = k2 and la.status = 'ACTIVE' limit 1;
  select aa.id into aa_pre from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'PRE_TEST';
  select aa.id into aa_post from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'POST_TEST';
  for i in 7 .. 12 loop
    m := 'kc1.m' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, aa_pre);
    perform dunia.duduk(m, aa_post, case when i in (8, 10) then array['Suku berikutnya dari 2, 4, 6 adalah?'] else '{}' end);
  end loop;
  raise notice 'dunia: KC1-kisi (8K1 started then corrected, 8K2 not started; the correction release %)', r2;
end $$;
