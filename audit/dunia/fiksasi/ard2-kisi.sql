-- Ruling 79's audit world (track 3c), fixture ARD2-kisi (AR-D2: the class x topic grid compares only what is comparable;
-- design docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md on ar79/ar-d2; Bob 7 Dec 08:33Z: prepare the walk's preconditions):
-- a per-journey fixture, applied to the world as loaded (muat.sh --fiksasi ard2-kisi), never part of the shared world.
--
-- WHERE: the dev/CI bootstrap tenant (boot.sekolah), beside W18: the grid and the school report read OFFICIAL evidence
-- only, and only that tenant's sittings are OFFICIAL (SMP Cendekia's are SYNTHETIC, so a world there cannot show the
-- fault). Bob's W14 conditions hold: new rows only; 99-periksa.sql's fingerprint of the seeded rows is untouched.
-- A new Angkatan «Kelas 8 (dunia AR-D2)» under W18's programme gets five classes «8S (dunia)» … «8W (dunia)», 25 synthetic
-- learners, and two chapters, each written by the
-- author, reviewed, published and given through the product's own path (dunia.bab). Every definition beyond the first is
-- made by the AUTHOR through the product's own save_assessment_definition while the chapter is a draft; every sitting is
-- sat through the product's own functions, as the learner (dunia.duduk). NOTHING IS WRITTEN PAST A GUARD.
--
-- Chapter A «Bangun Datar» (KL-1, KL-2 on lesson 1; the code KL-3 on BOTH lessons, on two objectives: the ambiguous
-- code). Its Uji Penguasaan has THREE definitions, all in one release, all covering the same objectives:
--   v1   «Uji Penguasaan — Bangun Datar» version 1 (course-level)                       → «Tes ?» versi 1
--   v2   the same title, version 2 (the author raised its attempt limit: the product's next version)  → versi 2
--   mod  «Uji Modul — Bangun Datar» version 1 (module-level): a SECOND «versi 1», a different test
--   8S   5 learners on v1                     → a figure (one test, one version)
--   8T   5 learners on v2                     → a figure; with 8S, a row whose figures differ in VERSION
--   8U   5 learners on mod                    → a figure; with 8S, two «versi 1» that are DIFFERENT tests (letters)
--   8V   3 learners on v1 + 3 on v2 = 6       → MIXED at or above the minimum: on main a combined percentage (the
--                                              fault); after AR-D2 withheld, «Lebih dari satu tes»
--   KL-3 in every class                      → on main resolved to the FIRST objective («limit 1») and aligned across
--                                              classes (the fault); after AR-D2 an unidentified topic, its own row
--   school (w18.dekan, KomposisiSekolah)     → 21 learners (>= 10), every class cell >= 5, so on main the school figure for KL-1/KL-2 pools
--                                              three definitions (the fault); after AR-D2 withheld 'definitions'
-- Chapter B «Pola Bilangan» (PB-1, PB-2), v1 and v2, in its own release, so its small cell cannot hold back chapter A's
-- school rows:
--   8W   2 learners on v1 + 2 on v2 = 4      → MIXED BELOW the minimum: a plain dash and the existing «n of m» words
--                                              only; nothing anywhere says «more than one test» (the precedence)
-- Teachers (each class evidence page /mengajar/[kelas]/bukti has its reader): ard2.guru8s, ard2.guru8t, ard2.guru8u,
-- ard2.guru8v (8V's class report: the mixed topic), ard2.guru8w (8W's: the small mixed topic). Author
-- w18.guru, reviewer w18.kaprodi, admin w14.admin (W18's and W14's staff).
-- Captures labelled «keadaan fiksasi: kisi kelas x topik dengan dua versi, tes campuran dan kode ganda (sintetis)».
-- STATED LIMITS (for BACA.txt): every sitting is finished at load time, so every date is the load day (the local-day
-- rule at midnight is unit-level, ARD2 test 2c); one school only (the other school's grid is not in this fixture).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;

do $$
declare
  kls text; k uuid; i int; nama text[] := array[
    'Agus Wicaksono','Bella Anggraini','Cahyo Nugroho','Dewi Lestari','Eko Prasetya',          -- 8S
    'Fajar Ramadhani','Gita Permatasari','Hendra Gunawan','Indah Puspita','Joko Santoso',      -- 8T
    'Kartika Sari','Lukman Hakim','Maya Safitri','Nanda Pratiwi','Oki Setiawan',               -- 8U
    'Putri Handayani','Qori Amalia','Reza Firmansyah','Sari Wulandari','Taufik Hidayat','Umi Kalsum', -- 8V
    'Vina Oktaviani','Wahyu Saputra','Yusuf Maulana','Zahra Nabila'];                         -- 8W (4) + spare
  kelas_dari int[] := array[1,1,1,1,1, 2,2,2,2,2, 3,3,3,3,3, 4,4,4,4,4,4, 5,5,5,5];
  kelas_nama text[] := array['8S','8T','8U','8V','8W'];
  a jsonb; b jsonb; a8 jsonb; aa uuid; la uuid; m text;
  -- each learner's wrong answers on chapter A's Uji Penguasaan (so the cells differ, and a mix is not an average by luck)
  salah_a text[][] := array[
    array['KL1-P1','-','-'], array['KL2-P1','-','-'], array['-','-','-'], array['KL3B-P','-','-'], array['KL1-P2','KL2-P2','-'],
    array['-','-','-'], array['-','-','-'], array['KL1-P1','-','-'], array['-','-','-'], array['KL3A-P','-','-'],
    array['KL1-P1','KL1-P2','KL2-P1'], array['KL2-P2','-','-'], array['KL1-P1','KL3A-P','-'], array['-','-','-'], array['KL2-P1','KL3B-P','-'],
    array['-','-','-'], array['KL1-P1','-','-'], array['KL2-P1','KL2-P2','-'], array['-','-','-'], array['KL1-P2','-','-'], array['KL3A-P','KL3B-P','-']];
  stem jsonb := $j${
    "KL1-P1": "Persegi panjang 8 cm × 5 cm. Kelilingnya?", "KL1-P2": "Persegi panjang 10 cm × 4 cm. Kelilingnya?",
    "KL2-P1": "Persegi panjang 6 cm × 3 cm. Luasnya?",     "KL2-P2": "Persegi panjang 9 cm × 2 cm. Luasnya?",
    "KL3A-P": "Persegi bersisi 7 cm. Kelilingnya?",          "KL3B-P": "Segitiga alas 10 cm, tinggi 6 cm. Luasnya?"
  }$j$;
  sal text[]; s uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('w18.dekan') is null or dunia.ambil('w18.prog') is null then
    raise exception 'ARD2-kisi: the bootstrap tenant''s W18 part of the world is not loaded';
  end if;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('w18.prog')::uuid, 'COHORT', 'Kelas 8 (dunia AR-D2)', dunia.ambil('boot.ta')::uuid)
  returning id into k;
  perform dunia.simpan('ard2.ang', k::text);

  -- five classes of grade 8, each with its subject
  foreach kls in array kelas_nama loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', kls || ' (dunia)', dunia.ambil('boot.ta')::uuid)
    returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ard2.kelas' || lower(kls), k::text);
  end loop;
  perform dunia.staf('ard2.guru8v', 'guru8v.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8V-61!', 'Rina Kusumawati', 'EDUCATOR', dunia.ambil('ard2.kelas8v')::uuid);
  perform dunia.staf('ard2.guru8w', 'guru8w.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8W-62!', 'Teguh Wibisono', 'EDUCATOR', dunia.ambil('ard2.kelas8w')::uuid);
  perform dunia.staf('ard2.guru8s', 'guru8s.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8S-63!', 'Sri Rahayu', 'EDUCATOR', dunia.ambil('ard2.kelas8s')::uuid);
  perform dunia.staf('ard2.guru8t', 'guru8t.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8T-64!', 'Bayu Aji', 'EDUCATOR', dunia.ambil('ard2.kelas8t')::uuid);
  perform dunia.staf('ard2.guru8u', 'guru8u.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8U-65!', 'Lina Marlina', 'EDUCATOR', dunia.ambil('ard2.kelas8u')::uuid);

  -- the learners (synthetic names; emails on the world's own test domain)
  for i in 1 .. 25 loop
    perform dunia.murid_email('ard2.m' || lpad(i::text, 2, '0'), 'ard2.m' || lpad(i::text, 2, '0') || '@dunia.pintar.test',
                              'Sintetis-Ard2M' || lpad(i::text, 2, '0') || '-8!', nama[i], 'boot.sekolah', 'boot.ta', 'w18.prog',
                              array['ard2.ang', 'ard2.kelas' || lower(kelas_nama[kelas_dari[i]])], 'w14.admin', true);
  end loop;

  -- Chapter A: written by W18's teacher (w18.guru), reviewed by W18's head of department, given to 8S
  a := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "ard2.kelas8s",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Bangun Datar",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit AR-D2)",
 "pelajaran": [
  {
   "judul": "Persegi Panjang dan Persegi",
   "ringkas": "Keliling dan luas persegi panjang serta persegi.",
   "isi": "## Keliling dan luas\n\nKeliling persegi panjang adalah 2 × (panjang + lebar); luasnya panjang × lebar."
  },
  {
   "judul": "Segitiga",
   "ringkas": "Luas segitiga adalah setengah alas kali tinggi.",
   "isi": "## Luas segitiga\n\nLuas segitiga adalah ½ × alas × tinggi."
  }
 ],
 "salah_konsep": [
  [
   "CDK-KEL",
   "Keliling tertukar dengan luas",
   "Mengalikan sisi saat diminta keliling.",
   "Keliling menjumlahkan semua sisi."
  ],
  [
   "CDK-LUAS",
   "Luas tertukar dengan keliling",
   "Menjumlahkan sisi saat diminta luas.",
   "Luas mengalikan panjang dan lebar."
  ],
  [
   "CDK-SETENGAH",
   "Lupa setengah",
   "Luas segitiga dihitung alas × tinggi.",
   "Luas segitiga adalah setengah alas kali tinggi."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "KL-1",
   "pernyataan": "Menghitung keliling persegi panjang."
  },
  {
   "pel": 1,
   "kode": "KL-2",
   "pernyataan": "Menghitung luas persegi panjang."
  },
  {
   "pel": 1,
   "kode": "KL-3",
   "alias": "KL-3a",
   "pernyataan": "Menghitung keliling persegi."
  },
  {
   "pel": 2,
   "kode": "KL-3",
   "alias": "KL-3b",
   "pernyataan": "Menghitung luas segitiga."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "KL-1",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Persegi panjang 4 cm × 3 cm. Kelilingnya?",
   "arah": "Jumlahkan semua sisi.",
   "petunjuk": "Ada dua panjang dan dua lebar.",
   "op": [
    [
     "A",
     "14 cm",
     true,
     "2 × (4 + 3).",
     null
    ],
    [
     "B",
     "12 cm",
     false,
     "Itu luasnya.",
     "CDK-KEL"
    ],
    [
     "C",
     "7 cm",
     false,
     "Baru setengah keliling.",
     "CDK-KEL"
    ],
    [
     "D",
     "24 cm",
     false,
     "Dikali dua lagi.",
     "CDK-KEL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-2",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Persegi panjang 5 cm × 2 cm. Luasnya?",
   "arah": "Kalikan panjang dan lebar.",
   "petunjuk": "Panjang kali lebar.",
   "op": [
    [
     "A",
     "14 cm²",
     false,
     "Itu kelilingnya.",
     "CDK-LUAS"
    ],
    [
     "B",
     "10 cm²",
     true,
     "5 × 2.",
     null
    ],
    [
     "C",
     "7 cm²",
     false,
     "Dijumlahkan.",
     "CDK-LUAS"
    ],
    [
     "D",
     "20 cm²",
     false,
     "Dikali dua lagi.",
     "CDK-LUAS"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-3a",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Persegi bersisi 3 cm. Kelilingnya?",
   "arah": "Empat sisi sama panjang.",
   "petunjuk": "4 × sisi.",
   "op": [
    [
     "A",
     "9 cm",
     false,
     "Itu luasnya.",
     "CDK-KEL"
    ],
    [
     "B",
     "6 cm",
     false,
     "Hanya dua sisi.",
     "CDK-KEL"
    ],
    [
     "C",
     "12 cm",
     true,
     "4 × 3.",
     null
    ],
    [
     "D",
     "3 cm",
     false,
     "Hanya satu sisi.",
     "CDK-KEL"
    ]
   ]
  },
  {
   "pel": 2,
   "tujuan": "KL-3b",
   "peran": "PRE_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.3,
   "stem": "Segitiga alas 4 cm, tinggi 2 cm. Luasnya?",
   "arah": "Setengah alas kali tinggi.",
   "petunjuk": "½ × 4 × 2.",
   "op": [
    [
     "A",
     "8 cm²",
     false,
     "Lupa setengah.",
     "CDK-SETENGAH"
    ],
    [
     "B",
     "6 cm²",
     false,
     "Dijumlahkan.",
     "CDK-SETENGAH"
    ],
    [
     "C",
     "2 cm²",
     false,
     "Dibagi dua lagi.",
     "CDK-SETENGAH"
    ],
    [
     "D",
     "4 cm²",
     true,
     "½ × 4 × 2.",
     null
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-1",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Persegi panjang 8 cm × 5 cm. Kelilingnya?",
   "arah": "Jumlahkan semua sisi.",
   "petunjuk": "2 × (8 + 5).",
   "op": [
    [
     "A",
     "26 cm",
     true,
     "2 × 13.",
     null
    ],
    [
     "B",
     "40 cm",
     false,
     "Itu luasnya.",
     "CDK-KEL"
    ],
    [
     "C",
     "13 cm",
     false,
     "Baru setengah.",
     "CDK-KEL"
    ],
    [
     "D",
     "52 cm",
     false,
     "Dikali dua lagi.",
     "CDK-KEL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-1",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.5,
   "stem": "Persegi panjang 10 cm × 4 cm. Kelilingnya?",
   "arah": "Jumlahkan semua sisi.",
   "petunjuk": "2 × (10 + 4).",
   "op": [
    [
     "A",
     "40 cm",
     false,
     "Itu luasnya.",
     "CDK-KEL"
    ],
    [
     "B",
     "28 cm",
     true,
     "2 × 14.",
     null
    ],
    [
     "C",
     "14 cm",
     false,
     "Baru setengah.",
     "CDK-KEL"
    ],
    [
     "D",
     "56 cm",
     false,
     "Dikali dua lagi.",
     "CDK-KEL"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-2",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Persegi panjang 6 cm × 3 cm. Luasnya?",
   "arah": "Kalikan panjang dan lebar.",
   "petunjuk": "6 × 3.",
   "op": [
    [
     "A",
     "9 cm²",
     false,
     "Dijumlahkan.",
     "CDK-LUAS"
    ],
    [
     "B",
     "18 cm",
     false,
     "Satuannya bukan satuan luas.",
     "CDK-LUAS"
    ],
    [
     "C",
     "18 cm²",
     true,
     "6 × 3.",
     null
    ],
    [
     "D",
     "36 cm²",
     false,
     "Dikali dua lagi.",
     "CDK-LUAS"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-2",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.5,
   "stem": "Persegi panjang 9 cm × 2 cm. Luasnya?",
   "arah": "Kalikan panjang dan lebar.",
   "petunjuk": "9 × 2.",
   "op": [
    [
     "A",
     "11 cm²",
     false,
     "Dijumlahkan.",
     "CDK-LUAS"
    ],
    [
     "B",
     "22 cm²",
     false,
     "Itu kelilingnya.",
     "CDK-LUAS"
    ],
    [
     "C",
     "36 cm²",
     false,
     "Dikali dua lagi.",
     "CDK-LUAS"
    ],
    [
     "D",
     "18 cm²",
     true,
     "9 × 2.",
     null
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "KL-3a",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Persegi bersisi 7 cm. Kelilingnya?",
   "arah": "Empat sisi sama panjang.",
   "petunjuk": "4 × 7.",
   "op": [
    [
     "A",
     "28 cm",
     true,
     "4 × 7.",
     null
    ],
    [
     "B",
     "49 cm",
     false,
     "Itu luasnya.",
     "CDK-KEL"
    ],
    [
     "C",
     "14 cm",
     false,
     "Hanya dua sisi.",
     "CDK-KEL"
    ],
    [
     "D",
     "7 cm",
     false,
     "Hanya satu sisi.",
     "CDK-KEL"
    ]
   ]
  },
  {
   "pel": 2,
   "tujuan": "KL-3b",
   "peran": "POST_TEST",
   "tipe": "MCQ_SINGLE",
   "d": 0.4,
   "stem": "Segitiga alas 10 cm, tinggi 6 cm. Luasnya?",
   "arah": "Setengah alas kali tinggi.",
   "petunjuk": "½ × 10 × 6.",
   "op": [
    [
     "A",
     "60 cm²",
     false,
     "Lupa setengah.",
     "CDK-SETENGAH"
    ],
    [
     "B",
     "30 cm²",
     true,
     "½ × 60.",
     null
    ],
    [
     "C",
     "16 cm²",
     false,
     "Dijumlahkan.",
     "CDK-SETENGAH"
    ],
    [
     "D",
     "15 cm²",
     false,
     "Dibagi dua lagi.",
     "CDK-SETENGAH"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "up_lain": [
  {
   "kunci": "v2",
   "dari": "up",
   "payload": {
    "attempt_limit": 3
   }
  },
  {
   "kunci": "mod",
   "dari": null,
   "lingkup": "modul",
   "payload": {
    "title": "Uji Modul — Bangun Datar",
    "mode": "POST_TEST",
    "bank_type": "TEST",
    "item_count": 6,
    "passing_rules": {
     "mastery_min": 0.6
    },
    "hesitation_window_seconds": 25,
    "shuffle_policy": "ITEMS_AND_OPTIONS",
    "allows_pause": true,
    "offline_tolerant": true,
    "late_sync_grace_seconds": 120,
    "attempt_limit": 2,
    "safety_critical_minimum": 0
   }
  }
 ],
 "simpan": "ard2.bab_a"
}$j$::jsonb);

  -- the same chapter given to 8T (on v2), 8U (on the module test) and 8V (on v1, and a second Uji Penguasaan on v2),
  -- by the school admin, as dunia.berikan gives a chapter
  perform dunia.berikan(a || jsonb_build_object('def_up', a -> 'lain' ->> 'v2'), 'ard2.kelas8t', 'w14.admin', 'ard2.bab_a8t');
  perform dunia.berikan(a || jsonb_build_object('def_up', a -> 'lain' ->> 'mod'), 'ard2.kelas8u', 'w14.admin', 'ard2.bab_a8u');
  a8 := dunia.berikan(a, 'ard2.kelas8v', 'w14.admin', 'ard2.bab_a8v');
  perform dunia.sebagai('w14.admin');
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
  values (dunia.ambil('boot.sekolah')::uuid, (a -> 'lain' ->> 'v2')::uuid, (a8 ->> 'tugas')::uuid, dunia.ambil('ard2.kelas8v')::uuid,
          dunia.ambil('boot.ta')::uuid, now() - interval '1 day', now() + interval '180 days',
          ((dunia.ambil('w14.admin'))::jsonb ->> 'person')::uuid, now())
  returning id into aa;
  foreach m in array array['SCHEDULED','OPEN'] loop
    update public.assessment_assignments set status = m::public.assessment_assignment_status where id = aa;
  end loop;
  perform dunia.sebagai(null);
  perform dunia.simpan('ard2.up8v_v2', aa::text);

  -- the sittings: each learner sits the Pemetaan Awal first, then their class's Uji Penguasaan
  for i in 1 .. 21 loop
    m := 'ard2.m' || lpad(i::text, 2, '0');
    b := case kelas_dari[i] when 1 then a
                            when 2 then dunia.ambil('ard2.bab_a8t')::jsonb
                            when 3 then dunia.ambil('ard2.bab_a8u')::jsonb
                            else a8 end;
    perform dunia.duduk(m, (b ->> 'pa')::uuid);
    select array_agg(stem ->> x) into sal from unnest(salah_a[i:i]) x where x <> '-';
    s := dunia.duduk(m, case when kelas_dari[i] = 4 and i >= 19 then aa else (b ->> 'up')::uuid end, coalesce(sal, '{}'));
    perform dunia.simpan(m || '.sesi', s::text);
  end loop;

  -- Chapter B, in its own release: given to 8W, on v1 and v2 (two learners each)
  b := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "ard2.kelas8w",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Pola Bilangan",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit AR-D2)",
 "pelajaran": [
  {
   "judul": "Barisan Aritmetika",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDA",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PB-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PB-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PB-1",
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
     "CDK-BEDA"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDA"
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
     "CDK-BEDA"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PB-2",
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
     "CDK-BEDA"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDA"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDA"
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
   "tujuan": "PB-1",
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
     "CDK-BEDA"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDA"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDA"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PB-2",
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
     "CDK-BEDA"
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
     "CDK-BEDA"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDA"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PB-2",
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
     "CDK-BEDA"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDA"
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
     "CDK-BEDA"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "up_lain": [
  {
   "kunci": "v2",
   "dari": "up",
   "payload": {
    "attempt_limit": 3
   }
  }
 ],
 "simpan": "ard2.bab_b"
}$j$::jsonb);
  perform dunia.sebagai('w14.admin');
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
  values (dunia.ambil('boot.sekolah')::uuid, (b -> 'lain' ->> 'v2')::uuid, (b ->> 'tugas')::uuid, dunia.ambil('ard2.kelas8w')::uuid,
          dunia.ambil('boot.ta')::uuid, now() - interval '1 day', now() + interval '180 days',
          ((dunia.ambil('w14.admin'))::jsonb ->> 'person')::uuid, now())
  returning id into aa;
  foreach m in array array['SCHEDULED','OPEN'] loop
    update public.assessment_assignments set status = m::public.assessment_assignment_status where id = aa;
  end loop;
  perform dunia.sebagai(null);
  perform dunia.simpan('ard2.up8w_v2', aa::text);
  for i in 22 .. 25 loop
    m := 'ard2.m' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, (b ->> 'pa')::uuid);
    s := dunia.duduk(m, case when i >= 24 then aa else (b ->> 'up')::uuid end,
                     case when i in (22, 24) then array['Beda barisan 2, 5, 8, 11 adalah?'] else '{}' end);
    perform dunia.simpan(m || '.sesi', s::text);
  end loop;

  -- THE PRECONDITIONS, against what the product recorded (a world that cannot show the fault fails here)
  declare want text := '8S:5:1:{1} 8T:5:1:{2} 8U:5:1:{1} 8V:6:2:{1,2} 8W:4:2:{1,2}'; got text;
  begin
    select string_agg(x.kelas || ':' || x.n || ':' || x.defs || ':' || x.vers::text, ' ' order by x.kelas) into got
      from (select replace(o.name, ' (dunia)', '') as kelas, count(distinct s.person_id) as n, count(distinct s.assessment_definition_id) as defs,
                   array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version) as vers
              from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
             where s.mode = 'POST_TEST' and s.finalized_at is not null and o.parent_id = dunia.ambil('ard2.ang')::uuid
             group by o.name) x;
    if got is distinct from want then
      raise exception 'ARD2-kisi: precondition: finished Uji Penguasaan sittings per class are «%», not «%»', got, want;
    end if;
  end;
  if (select count(*) from public.learning_objectives lo join public.lessons l on l.id = lo.lesson_id
       where l.module_id = (a ->> 'modul')::uuid and lo.code = 'KL-3') <> 2 then
    raise exception 'ARD2-kisi: precondition: the code KL-3 is not on two objectives of chapter A';
  end if;
  if (select count(distinct x) from unnest(array[(a ->> 'def_up')::uuid, (a -> 'lain' ->> 'v2')::uuid, (a -> 'lain' ->> 'mod')::uuid]) x
       join public.assessment_definitions d on d.id = x where d.mode = 'POST_TEST') <> 3 then
    raise exception 'ARD2-kisi: precondition: chapter A does not hold three Uji Penguasaan definitions';
  end if;
  -- what the GRID counts (metric_evaluate as the head of school; keys that exist before and after AR-D2): each class's
  -- KL-1 cell holds the learners stated, 8W reads 4 (below the class minimum, no cells), KL-3 reaches every chapter-A class, and the school's KL-1
  -- row holds all 21 (so on a head before AR-D2 it shows a pooled figure over three definitions)
  declare d jsonb; want text := '8S:5 8T:5 8U:5 8V:6 8W:have4'; got text := ''; kls text; c text;
  begin
    perform dunia.sebagai('w18.dekan');
    foreach kls in array array['8S','8T','8U','8V','8W'] loop
      c := case kls when '8W' then 'PB-1' else 'KL-1' end;
      d := public.metric_evaluate('class.topic_mastery', dunia.ambil('ard2.kelas' || lower(kls))::uuid, dunia.ambil('boot.sekolah')::uuid);
      -- 8W (4 learners) is below the class minimum: the envelope carries no cells, only «have» of «needed»
      got := got || case when got = '' then '' else ' ' end || kls || ':'
             || coalesce((select e ->> 'learners' from jsonb_array_elements(d -> 'value') e where e ->> 'code' = c limit 1),
                         case when d ->> 'status' = 'below_minimum' then 'have' || (d ->> 'have') end, 'none');
      if kls <> '8W' and not jsonb_path_exists(d, '$.value[*] ? (@.code == "KL-3")') then
        raise exception 'ARD2-kisi: precondition: KL-3 does not reach %''s grid cells', kls;
      end if;
    end loop;
    if got <> want then
      raise exception 'ARD2-kisi: precondition: the grid counts «%», not «%» (is the evidence OFFICIAL?)', got, want;
    end if;
    d := public.metric_evaluate('institution.competency_outcomes', dunia.ambil('boot.sekolah')::uuid, dunia.ambil('boot.sekolah')::uuid);
    if not jsonb_path_exists(d, '$.value[*] ? (@.code == "KL-1" && @.learners == 21)') then
      raise exception 'ARD2-kisi: precondition: the school''s KL-1 row does not hold 21 learners';
    end if;
    perform dunia.sebagai(null);
  end;
  raise notice 'dunia: ARD2-kisi (8S v1, 8T v2, 8U module test, 8V mixed 3+3, 8W mixed 2+2; KL-3 on two objectives)';
end $$;
