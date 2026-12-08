-- Ruling 79's audit world, fixture KC3-kisi (KC1 sentences for Daisy, Sharon 04:58Z / Bob 04:58Z): applied AFTER ard2-kisi, kc1-kisi and kc2-kisi. Product calls only for every correction.
-- A SECOND school admin (kc3.admin2, the same role as w14.admin) so a correction can be proposed by one and CONFIRMED by the other, which is what shows the confirmation step with its button.
--   chapter «Deret Bilangan Satu» (8N1, 8N2: 8N1's learner sat both tests, 8N2's only the Pemetaan Awal: both STARTED): a correction proposed by admin2 and LEFT PENDING → the confirmation step
--   chapter «Deret Bilangan Dua»   (8O1, 8O2: the same shape): a correction proposed by admin2, confirmed by w14.admin → ZERO results to recalculate and TWO skipped classes: the school notice with ONLY skipped classes, the result with several
--   chapter «Deret Bilangan Tiga»  (8P1: nobody has started): a correction confirmed the same way → the result with NO skipped assignment (the line absent)
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare
  c jsonb; k uuid; m text; item uuid; kb text; kk jsonb; nm text[] := array['Sari Dewanti','Tono Wibisono','Umar Fadli','Vivi Ramadhani'];
  procedure_dummy int;
begin
  perform dunia.jaga();
  if dunia.ambil('kc2.kelas8m1') is null then raise exception 'KC3-kisi: kc2-kisi is not loaded'; end if;
  perform dunia.staf('kc3.admin2', 'admin2.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootAdmin2-82!', 'Rizal Hakim', 'INSTITUTION_ADMIN', dunia.ambil('boot.sekolah')::uuid);
  foreach m in array array['8N1','8N2','8O1','8O2','8P1'] loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', m || ' (dunia)', dunia.ambil('boot.ta')::uuid) returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.simpan('kc3.kelas' || lower(m), k::text);
  end loop;
  perform dunia.murid_email('kc3.n1', 'kc3.n1@dunia.pintar.test', 'Sintetis-Kc3N1-8!', nm[1], 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'kc3.kelas8n1'], 'w14.admin', true);
  perform dunia.murid_email('kc3.n2', 'kc3.n2@dunia.pintar.test', 'Sintetis-Kc3N2-8!', nm[2], 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'kc3.kelas8n2'], 'w14.admin', true);
  perform dunia.murid_email('kc3.o1', 'kc3.o1@dunia.pintar.test', 'Sintetis-Kc3O1-8!', nm[3], 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'kc3.kelas8o1'], 'w14.admin', true);
  perform dunia.murid_email('kc3.o2', 'kc3.o2@dunia.pintar.test', 'Sintetis-Kc3O2-8!', nm[4], 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'kc3.kelas8o2'], 'w14.admin', true);

  -- chapter F: two started classes, correction PENDING (proposed by admin2)
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "kc3.kelas8n1",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Deret Bilangan Satu",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit KC1 kalimat)",
 "pelajaran": [
  {
   "judul": "Deret Bilangan Satu (pelajaran)",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDJ",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PJ-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PJ-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PJ-1",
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
     "CDK-BEDJ"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDJ"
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
     "CDK-BEDJ"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PJ-2",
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
     "CDK-BEDJ"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDJ"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDJ"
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
   "tujuan": "PJ-1",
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
     "CDK-BEDJ"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDJ"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDJ"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PJ-2",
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
     "CDK-BEDJ"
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
     "CDK-BEDJ"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDJ"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PJ-2",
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
     "CDK-BEDJ"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDJ"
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
     "CDK-BEDJ"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "kc3.bab_f"
}$j$::jsonb);
  perform dunia.berikan(c, 'kc3.kelas8n2', 'w14.admin', 'kc3.bab_f8n2');
  perform dunia.duduk('kc3.n1', (c ->> 'pa')::uuid); perform dunia.duduk('kc3.n1', (c ->> 'up')::uuid);   -- 8N1 has a finished Uji Penguasaan (the confirmation says how many results it recalculates); 8N2 only the Pemetaan Awal
  perform dunia.duduk('kc3.n2', (dunia.ambil('kc3.bab_f8n2')::jsonb ->> 'pa')::uuid);
  select i.id into item from public.items i join public.lessons l on l.id = i.lesson_id join public.modules mo on mo.id = l.module_id where mo.course_id = (c ->> 'kursus')::uuid and i.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  select o.label into kb from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('kc3.admin2');
  kk := public.ajukan_koreksi_kunci(item, array[kb], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1, menunggu penegasan, dua kelas sudah mulai).');
  perform dunia.sebagai(null);
  perform dunia.simpan('kc3.koreksi_menunggu', kk ->> 'koreksi');

  -- chapter G: two started classes, ZERO finished sittings of the question, confirmed by the other admin
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "kc3.kelas8o1",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Deret Bilangan Dua",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit KC1 kalimat)",
 "pelajaran": [
  {
   "judul": "Deret Bilangan Dua (pelajaran)",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDK",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PK-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PK-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PK-1",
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
     "CDK-BEDK"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDK"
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
     "CDK-BEDK"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PK-2",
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
     "CDK-BEDK"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDK"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDK"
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
   "tujuan": "PK-1",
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
     "CDK-BEDK"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDK"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDK"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PK-2",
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
     "CDK-BEDK"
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
     "CDK-BEDK"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDK"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PK-2",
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
     "CDK-BEDK"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDK"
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
     "CDK-BEDK"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "kc3.bab_g"
}$j$::jsonb);
  perform dunia.berikan(c, 'kc3.kelas8o2', 'w14.admin', 'kc3.bab_g8o2');
  perform dunia.duduk('kc3.o1', (c ->> 'pa')::uuid);
  perform dunia.duduk('kc3.o2', (dunia.ambil('kc3.bab_g8o2')::jsonb ->> 'pa')::uuid);
  select i.id into item from public.items i join public.lessons l on l.id = i.lesson_id join public.modules mo on mo.id = l.module_id where mo.course_id = (c ->> 'kursus')::uuid and i.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  select o.label into kb from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('kc3.admin2');
  kk := public.ajukan_koreksi_kunci(item, array[kb], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1, tidak ada hasil, dua kelas sudah mulai).');
  perform dunia.sebagai('w14.admin');
  perform public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  perform dunia.simpan('kc3.koreksi_hanya_dilewati', kk ->> 'koreksi');

  -- chapter H: nobody has started: the correction moves the class and skips nothing
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "kc3.kelas8p1",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Deret Bilangan Tiga",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit KC1 kalimat)",
 "pelajaran": [
  {
   "judul": "Deret Bilangan Tiga (pelajaran)",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDL",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PL-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PL-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PL-1",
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
     "CDK-BEDL"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDL"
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
     "CDK-BEDL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PL-2",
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
     "CDK-BEDL"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDL"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDL"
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
   "tujuan": "PL-1",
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
     "CDK-BEDL"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDL"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PL-2",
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
     "CDK-BEDL"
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
     "CDK-BEDL"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PL-2",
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
     "CDK-BEDL"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDL"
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
     "CDK-BEDL"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "kc3.bab_h"
}$j$::jsonb);
  select i.id into item from public.items i join public.lessons l on l.id = i.lesson_id join public.modules mo on mo.id = l.module_id where mo.course_id = (c ->> 'kursus')::uuid and i.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  select o.label into kb from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('kc3.admin2');
  kk := public.ajukan_koreksi_kunci(item, array[kb], 'Sintetis: kunci soal ini dikoreksi (dunia audit KC1, tidak ada kelas yang sudah mulai).');
  perform dunia.sebagai('w14.admin');
  perform public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  perform dunia.simpan('kc3.koreksi_tanpa_dilewati', kk ->> 'koreksi');
  raise notice 'dunia: KC3-kisi (pending with two started classes; confirmed with only skipped classes; confirmed with none skipped)';
end $$;
