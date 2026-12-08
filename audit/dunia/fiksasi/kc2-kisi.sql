-- Ruling 79's audit world, fixture KC2-kisi (KC1 captures for Daisy's words, 8 Dec): applied AFTER ard2-kisi and kc1-kisi.
-- A second correction with SEVERAL skipped classes: chapter «Barisan Bilangan Lanjut» given to four classes of one school: 8M1, 8M2, 8M3 have started (one learner each: 8M1 sat both tests, 8M2 and 8M3 the Pemetaan Awal),
-- 8M4 has not. The correction (the product's two-person path) then skips three and moves one. Also one PENDING correction on chapter «Barisan Bilangan Awal» (a second question), left unconfirmed,
-- so the confirmer's preview exists. Nothing is written past a guard.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare c jsonb; k uuid; m text; i int; item uuid; kunci_baru text; kk jsonb; t jsonb; d jsonb := dunia.ambil('kc1.bab_d')::jsonb;
  nama text[] := array['Putra Mahendra','Qonita Aulia','Rendi Saputra'];
begin
  perform dunia.jaga();
  if dunia.ambil('kc1.kelas8k1') is null then raise exception 'KC2-kisi: kc1-kisi is not loaded'; end if;
  foreach m in array array['8M1','8M2','8M3','8M4'] loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', m || ' (dunia)', dunia.ambil('boot.ta')::uuid) returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.simpan('kc2.kelas' || lower(m), k::text);
  end loop;
  for i in 1 .. 3 loop
    perform dunia.murid_email('kc2.m0' || i, 'kc2.m0' || i || '@dunia.pintar.test', 'Sintetis-Kc2M0' || i || '-8!', nama[i], 'boot.sekolah', 'boot.ta', 'w18.prog',
                              array['ard2.ang', 'kc2.kelas8m' || i], 'w14.admin', true);
  end loop;
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "kc2.kelas8m1",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Barisan Bilangan Lanjut",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit KC1 kata)",
 "pelajaran": [
  {
   "judul": "Barisan Aritmetika Lanjut",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDF",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PF-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PF-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PF-1",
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
     "CDK-BEDF"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDF"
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
     "CDK-BEDF"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PF-2",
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
     "CDK-BEDF"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDF"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDF"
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
   "tujuan": "PF-1",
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
     "CDK-BEDF"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDF"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDF"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PF-2",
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
     "CDK-BEDF"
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
     "CDK-BEDF"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDF"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PF-2",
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
     "CDK-BEDF"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDF"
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
     "CDK-BEDF"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "kc2.bab_e"
}$j$::jsonb);
  perform dunia.berikan(c, 'kc2.kelas8m2', 'w14.admin', 'kc2.bab_e8m2');
  perform dunia.berikan(c, 'kc2.kelas8m3', 'w14.admin', 'kc2.bab_e8m3');
  perform dunia.berikan(c, 'kc2.kelas8m4', 'w14.admin', 'kc2.bab_e8m4');
  perform dunia.duduk('kc2.m01', (c ->> 'pa')::uuid); perform dunia.duduk('kc2.m01', (c ->> 'up')::uuid);
  perform dunia.duduk('kc2.m02', (dunia.ambil('kc2.bab_e8m2')::jsonb ->> 'pa')::uuid);
  perform dunia.duduk('kc2.m03', (dunia.ambil('kc2.bab_e8m3')::jsonb ->> 'pa')::uuid);
  select p.item_id into item from public.presented_items p join public.assessment_sessions ss on ss.id = p.session_id join public.items it on it.id = p.item_id
    where ss.mode = 'POST_TEST' and ss.class_node_id = dunia.ambil('kc2.kelas8m1')::uuid and it.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  if item is null then raise exception 'KC2-kisi: the question was not presented'; end if;
  select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('w14.admin');
  kk := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1, tiga kelas sudah mulai).');
  perform dunia.sebagai('w18.kaprodi');
  t := public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  perform dunia.simpan('kc2.koreksi_banyak', kk ->> 'koreksi');
  -- a PENDING correction on chapter «Barisan Bilangan Awal» (another question), left for the confirmer to read
  select i2.id into item from public.items i2 join public.lessons l on l.id = i2.lesson_id join public.modules mo on mo.id = l.module_id
    where mo.course_id = (select r.course_id from public.plp_releases r where r.id = (dunia.ambil('kc1.r2'))::uuid) and i2.stem = 'Suku berikutnya dari 4, 9, 14 adalah?' limit 1;
  if item is not null then
    select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
    perform dunia.sebagai('w14.admin');
    kk := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1, menunggu penegasan).');
    perform dunia.sebagai(null);
    perform dunia.simpan('kc2.koreksi_menunggu', kk ->> 'koreksi');
  end if;
  raise notice 'dunia: KC2-kisi (3 started classes skipped, 1 moved; pending: %)', dunia.ambil('kc2.koreksi_menunggu');
end $$;
