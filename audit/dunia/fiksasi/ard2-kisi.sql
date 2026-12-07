-- Ruling 79's audit world (track 3c), fixture ARD2-kisi (AR-D2: the class x topic grid compares only what is comparable;
-- design docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md on ar79/ar-d2; Bob 7 Dec 08:33Z: prepare the walk's preconditions):
-- a per-journey fixture, applied to the world as loaded (muat.sh --fiksasi ard2-kisi), never part of the shared world.
--
-- SMP Cendekia gets five new classes of grade 8 and 24 synthetic learners, and two chapters, each written by the
-- author, reviewed, published and given through the product's own path (dunia.bab). Every definition beyond the first is
-- made by the AUTHOR through the product's own save_assessment_definition while the chapter is a draft; every sitting is
-- sat through the product's own functions, as the learner (dunia.duduk). NOTHING IS WRITTEN PAST A GUARD.
--
-- Chapter A «Bangun Datar» (KL-1, KL-2 on lesson 1; the code KL-3 on BOTH lessons, on two objectives: the ambiguous
-- code). Its Uji Penguasaan has THREE definitions, all in one release, all covering the same objectives:
--   v1   «Uji Penguasaan — Bangun Datar» version 1 (course-level)                       → «Tes ?» versi 1
--   v2   the same title, version 2 (the author raised its attempt limit: the product's next version)  → versi 2
--   mod  «Uji Modul — Bangun Datar» version 1 (module-level): a SECOND «versi 1», a different test
--   8C   5 learners on v1                     → a figure (one test, one version)
--   8D   5 learners on v2                     → a figure; with 8C, a row whose figures differ in VERSION
--   8E   5 learners on mod                    → a figure; with 8C, two «versi 1» that are DIFFERENT tests (letters)
--   8F   3 learners on v1 + 3 on v2 = 6       → MIXED at or above the minimum: on main a combined percentage (the
--                                              fault); after AR-D2 withheld, «Lebih dari satu tes»
--   KL-3 in every class                      → on main resolved to the FIRST objective («limit 1») and aligned across
--                                              classes (the fault); after AR-D2 an unidentified topic, its own row
--   school (smp.kepala, KomposisiSekolah)    → every class cell >= 5, so on main the school figure for KL-1/KL-2 pools
--                                              three definitions (the fault); after AR-D2 withheld 'definitions'
-- Chapter B «Pola Bilangan» (PB-1, PB-2), v1 and v2, in its own release, so its small cell cannot hold back chapter A's
-- school rows:
--   8G   2 learners on v1 + 2 on v2 = 4      → MIXED BELOW the minimum: a plain dash and the existing «n of m» words
--                                              only; nothing anywhere says «more than one test» (the precedence)
-- Teachers: guru8f (8F's class report: the mixed topic), guru8g (8G's: the small mixed topic).
-- Captures labelled «keadaan fiksasi: kisi kelas x topik dengan dua versi, tes campuran dan kode ganda (sintetis)».
-- STATED LIMITS (for BACA.txt): every sitting is finished at load time, so every date is the load day (the local-day
-- rule at midnight is unit-level, ARD2 test 2c); one school only (the other school's grid is not in this fixture).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;

do $$
declare
  kls text; k uuid; i int; nama text[] := array[
    'Agus Wicaksono','Bella Anggraini','Cahyo Nugroho','Dewi Lestari','Eko Prasetya',          -- 8C
    'Fajar Ramadhani','Gita Permatasari','Hendra Gunawan','Indah Puspita','Joko Santoso',      -- 8D
    'Kartika Sari','Lukman Hakim','Maya Safitri','Nanda Pratiwi','Oki Setiawan',               -- 8E
    'Putri Handayani','Qori Amalia','Reza Firmansyah','Sari Wulandari','Taufik Hidayat','Umi Kalsum', -- 8F
    'Vina Oktaviani','Wahyu Saputra','Yusuf Maulana','Zahra Nabila'];                         -- 8G (4) + spare
  kelas_dari int[] := array[1,1,1,1,1, 2,2,2,2,2, 3,3,3,3,3, 4,4,4,4,4,4, 5,5,5,5];
  kelas_nama text[] := array['8C','8D','8E','8F','8G'];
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
  if dunia.ambil('smp.kepala') is null or dunia.ambil('smp.ang8') is null then
    raise exception 'ARD2-kisi: SMP Cendekia''s world is not loaded';
  end if;

  -- five classes of grade 8, each with its subject
  foreach kls in array kelas_nama loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('smp.sekolah')::uuid, dunia.ambil('smp.ang8')::uuid, 'CLASS', kls, dunia.ambil('smp.ta')::uuid)
    returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ard2.kelas' || lower(kls), k::text);
  end loop;
  perform dunia.staf('ard2.guru8f', 'guru8f.cendekia@dunia.pintar.test', 'Sintetis-CendekiaGuru8F-61!', 'Rina Kusumawati', 'EDUCATOR', dunia.ambil('ard2.kelas8f')::uuid);
  perform dunia.staf('ard2.guru8g', 'guru8g.cendekia@dunia.pintar.test', 'Sintetis-CendekiaGuru8G-62!', 'Teguh Wibisono', 'EDUCATOR', dunia.ambil('ard2.kelas8g')::uuid);

  -- the learners (synthetic names; emails on the world's own test domain)
  for i in 1 .. 25 loop
    perform dunia.murid_email('ard2.m' || lpad(i::text, 2, '0'), 'ard2.m' || lpad(i::text, 2, '0') || '@dunia.pintar.test',
                              'Sintetis-Ard2M' || lpad(i::text, 2, '0') || '-8!', nama[i], 'smp.sekolah', 'smp.ta', 'smp.prog',
                              array['smp.ang8', 'ard2.kelas' || lower(kelas_nama[kelas_dari[i]])], 'smp.admin', true);
  end loop;

  -- Chapter A: written by 8A's teacher (an author of the school), reviewed by the head of department, given to 8C
  a := dunia.bab($j${
    "sekolah": "smp.sekolah", "kelas": "ard2.kelas8c", "ta": "smp.ta",
    "penulis": "smp.guru8a", "peninjau": "smp.wakasek", "admin": "smp.admin",
    "mapel": "Matematika", "jenjang": "SMP", "tingkat": "Kelas 8", "judul": "Bangun Datar",
    "batas": 60, "batas_alasan": "Batas ketuntasan SMP Cendekia (dunia audit AR-D2)",
    "pelajaran": [
      {"judul": "Persegi Panjang dan Persegi", "ringkas": "Keliling dan luas persegi panjang serta persegi.",
       "isi": "## Keliling dan luas\n\nKeliling persegi panjang adalah 2 × (panjang + lebar); luasnya panjang × lebar."},
      {"judul": "Segitiga", "ringkas": "Luas segitiga adalah setengah alas kali tinggi.",
       "isi": "## Luas segitiga\n\nLuas segitiga adalah ½ × alas × tinggi."}
    ],
    "salah_konsep": [
      ["CDK-KEL", "Keliling tertukar dengan luas", "Mengalikan sisi saat diminta keliling.", "Keliling menjumlahkan semua sisi."],
      ["CDK-LUAS", "Luas tertukar dengan keliling", "Menjumlahkan sisi saat diminta luas.", "Luas mengalikan panjang dan lebar."],
      ["CDK-SETENGAH", "Lupa setengah", "Luas segitiga dihitung alas × tinggi.", "Luas segitiga adalah setengah alas kali tinggi."]
    ],
    "tujuan": [
      {"pel": 1, "kode": "KL-1", "pernyataan": "Menghitung keliling persegi panjang."},
      {"pel": 1, "kode": "KL-2", "pernyataan": "Menghitung luas persegi panjang."},
      {"pel": 1, "kode": "KL-3", "alias": "KL-3a", "pernyataan": "Menghitung keliling persegi."},
      {"pel": 2, "kode": "KL-3", "alias": "KL-3b", "pernyataan": "Menghitung luas segitiga."}
    ],
    "soal": [
      {"pel": 1, "tujuan": "KL-1", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Persegi panjang 4 cm × 3 cm. Kelilingnya?",
       "arah": "Jumlahkan semua sisi.", "petunjuk": "Ada dua panjang dan dua lebar.",
       "op": [["A", "14 cm", true, "2 × (4 + 3).", null], ["B", "12 cm", false, "Itu luasnya.", "CDK-KEL"], ["C", "7 cm", false, "Baru setengah keliling.", "CDK-KEL"], ["D", "24 cm", false, "Dikali dua lagi.", "CDK-KEL"]]},
      {"pel": 1, "tujuan": "KL-2", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Persegi panjang 5 cm × 2 cm. Luasnya?",
       "arah": "Kalikan panjang dan lebar.", "petunjuk": "Panjang kali lebar.",
       "op": [["A", "10 cm²", true, "5 × 2.", null], ["B", "14 cm²", false, "Itu kelilingnya.", "CDK-LUAS"], ["C", "7 cm²", false, "Dijumlahkan.", "CDK-LUAS"], ["D", "20 cm²", false, "Dikali dua lagi.", "CDK-LUAS"]]},
      {"pel": 1, "tujuan": "KL-3a", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Persegi bersisi 3 cm. Kelilingnya?",
       "arah": "Empat sisi sama panjang.", "petunjuk": "4 × sisi.",
       "op": [["A", "12 cm", true, "4 × 3.", null], ["B", "9 cm", false, "Itu luasnya.", "CDK-KEL"], ["C", "6 cm", false, "Hanya dua sisi.", "CDK-KEL"], ["D", "3 cm", false, "Hanya satu sisi.", "CDK-KEL"]]},
      {"pel": 2, "tujuan": "KL-3b", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Segitiga alas 4 cm, tinggi 2 cm. Luasnya?",
       "arah": "Setengah alas kali tinggi.", "petunjuk": "½ × 4 × 2.",
       "op": [["A", "4 cm²", true, "½ × 4 × 2.", null], ["B", "8 cm²", false, "Lupa setengah.", "CDK-SETENGAH"], ["C", "6 cm²", false, "Dijumlahkan.", "CDK-SETENGAH"], ["D", "2 cm²", false, "Dibagi dua lagi.", "CDK-SETENGAH"]]},
      {"pel": 1, "tujuan": "KL-1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Persegi panjang 8 cm × 5 cm. Kelilingnya?",
       "arah": "Jumlahkan semua sisi.", "petunjuk": "2 × (8 + 5).",
       "op": [["A", "26 cm", true, "2 × 13.", null], ["B", "40 cm", false, "Itu luasnya.", "CDK-KEL"], ["C", "13 cm", false, "Baru setengah.", "CDK-KEL"], ["D", "52 cm", false, "Dikali dua lagi.", "CDK-KEL"]]},
      {"pel": 1, "tujuan": "KL-1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.5, "stem": "Persegi panjang 10 cm × 4 cm. Kelilingnya?",
       "arah": "Jumlahkan semua sisi.", "petunjuk": "2 × (10 + 4).",
       "op": [["A", "28 cm", true, "2 × 14.", null], ["B", "40 cm", false, "Itu luasnya.", "CDK-KEL"], ["C", "14 cm", false, "Baru setengah.", "CDK-KEL"], ["D", "56 cm", false, "Dikali dua lagi.", "CDK-KEL"]]},
      {"pel": 1, "tujuan": "KL-2", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Persegi panjang 6 cm × 3 cm. Luasnya?",
       "arah": "Kalikan panjang dan lebar.", "petunjuk": "6 × 3.",
       "op": [["A", "18 cm²", true, "6 × 3.", null], ["B", "9 cm²", false, "Dijumlahkan.", "CDK-LUAS"], ["C", "18 cm", false, "Satuannya salah.", "CDK-LUAS"], ["D", "36 cm²", false, "Dikali dua lagi.", "CDK-LUAS"]]},
      {"pel": 1, "tujuan": "KL-2", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.5, "stem": "Persegi panjang 9 cm × 2 cm. Luasnya?",
       "arah": "Kalikan panjang dan lebar.", "petunjuk": "9 × 2.",
       "op": [["A", "18 cm²", true, "9 × 2.", null], ["B", "11 cm²", false, "Dijumlahkan.", "CDK-LUAS"], ["C", "22 cm²", false, "Itu kelilingnya.", "CDK-LUAS"], ["D", "36 cm²", false, "Dikali dua lagi.", "CDK-LUAS"]]},
      {"pel": 1, "tujuan": "KL-3a", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Persegi bersisi 7 cm. Kelilingnya?",
       "arah": "Empat sisi sama panjang.", "petunjuk": "4 × 7.",
       "op": [["A", "28 cm", true, "4 × 7.", null], ["B", "49 cm", false, "Itu luasnya.", "CDK-KEL"], ["C", "14 cm", false, "Hanya dua sisi.", "CDK-KEL"], ["D", "7 cm", false, "Hanya satu sisi.", "CDK-KEL"]]},
      {"pel": 2, "tujuan": "KL-3b", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Segitiga alas 10 cm, tinggi 6 cm. Luasnya?",
       "arah": "Setengah alas kali tinggi.", "petunjuk": "½ × 10 × 6.",
       "op": [["A", "30 cm²", true, "½ × 60.", null], ["B", "60 cm²", false, "Lupa setengah.", "CDK-SETENGAH"], ["C", "16 cm²", false, "Dijumlahkan.", "CDK-SETENGAH"], ["D", "15 cm²", false, "Dibagi dua lagi.", "CDK-SETENGAH"]]}
    ],
    "batas_percobaan": 2,
    "up_lain": [
      {"kunci": "v2", "dari": "up", "payload": {"attempt_limit": 3}},
      {"kunci": "mod", "dari": null, "lingkup": "modul", "payload": {"title": "Uji Modul — Bangun Datar", "mode": "POST_TEST",
        "bank_type": "TEST", "item_count": 6, "passing_rules": {"mastery_min": 0.6}, "hesitation_window_seconds": 25,
        "shuffle_policy": "ITEMS_AND_OPTIONS", "allows_pause": true, "offline_tolerant": true, "late_sync_grace_seconds": 120,
        "attempt_limit": 2, "safety_critical_minimum": 0}}
    ],
    "simpan": "ard2.bab_a"
  }$j$::jsonb);

  -- the same chapter given to 8D (on v2), 8E (on the module test) and 8F (on v1, and a second Uji Penguasaan on v2),
  -- by the school admin, as dunia.berikan gives a chapter
  perform dunia.berikan(a || jsonb_build_object('def_up', a -> 'lain' ->> 'v2'), 'ard2.kelas8d', 'smp.admin', 'ard2.bab_a8d');
  perform dunia.berikan(a || jsonb_build_object('def_up', a -> 'lain' ->> 'mod'), 'ard2.kelas8e', 'smp.admin', 'ard2.bab_a8e');
  a8 := dunia.berikan(a, 'ard2.kelas8f', 'smp.admin', 'ard2.bab_a8f');
  perform dunia.sebagai('smp.admin');
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
  values (dunia.ambil('smp.sekolah')::uuid, (a -> 'lain' ->> 'v2')::uuid, (a8 ->> 'tugas')::uuid, dunia.ambil('ard2.kelas8f')::uuid,
          dunia.ambil('smp.ta')::uuid, now() - interval '1 day', now() + interval '180 days',
          ((dunia.ambil('smp.admin'))::jsonb ->> 'person')::uuid, now())
  returning id into aa;
  foreach m in array array['SCHEDULED','OPEN'] loop
    update public.assessment_assignments set status = m::public.assessment_assignment_status where id = aa;
  end loop;
  perform dunia.sebagai(null);
  perform dunia.simpan('ard2.up8f_v2', aa::text);

  -- the sittings: each learner sits the Pemetaan Awal first, then their class's Uji Penguasaan
  for i in 1 .. 21 loop
    m := 'ard2.m' || lpad(i::text, 2, '0');
    b := case kelas_dari[i] when 1 then a
                            when 2 then dunia.ambil('ard2.bab_a8d')::jsonb
                            when 3 then dunia.ambil('ard2.bab_a8e')::jsonb
                            else a8 end;
    perform dunia.duduk(m, (b ->> 'pa')::uuid);
    select array_agg(stem ->> x) into sal from unnest(salah_a[i:i]) x where x <> '-';
    s := dunia.duduk(m, case when kelas_dari[i] = 4 and i >= 19 then aa else (b ->> 'up')::uuid end, coalesce(sal, '{}'));
    perform dunia.simpan(m || '.sesi', s::text);
  end loop;

  -- Chapter B, in its own release: given to 8G, on v1 and v2 (two learners each)
  b := dunia.bab($j${
    "sekolah": "smp.sekolah", "kelas": "ard2.kelas8g", "ta": "smp.ta",
    "penulis": "smp.guru8a", "peninjau": "smp.wakasek", "admin": "smp.admin",
    "mapel": "Matematika", "jenjang": "SMP", "tingkat": "Kelas 8", "judul": "Pola Bilangan",
    "batas": 60, "batas_alasan": "Batas ketuntasan SMP Cendekia (dunia audit AR-D2)",
    "pelajaran": [{"judul": "Barisan Aritmetika", "ringkas": "Setiap suku bertambah dengan beda yang sama.",
                   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."}],
    "salah_konsep": [["CDK-BEDA", "Beda salah dihitung", "Beda dihitung dari suku pertama saja.", "Kurangkan dua suku yang berurutan."]],
    "tujuan": [{"pel": 1, "kode": "PB-1", "pernyataan": "Menentukan beda barisan aritmetika."},
               {"pel": 1, "kode": "PB-2", "pernyataan": "Menentukan suku berikutnya."}],
    "soal": [
      {"pel": 1, "tujuan": "PB-1", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Beda barisan 1, 3, 5, 7 adalah?",
       "arah": "Kurangkan dua suku berurutan.", "petunjuk": "3 − 1.",
       "op": [["A", "2", true, "3 − 1.", null], ["B", "1", false, "Itu suku pertama.", "CDK-BEDA"], ["C", "3", false, "Itu suku kedua.", "CDK-BEDA"], ["D", "4", false, "Dua beda.", "CDK-BEDA"]]},
      {"pel": 1, "tujuan": "PB-2", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.3, "stem": "Suku berikutnya dari 2, 4, 6 adalah?",
       "arah": "Tambahkan bedanya.", "petunjuk": "6 + 2.",
       "op": [["A", "8", true, "6 + 2.", null], ["B", "7", false, "Ditambah satu.", "CDK-BEDA"], ["C", "10", false, "Ditambah empat.", "CDK-BEDA"], ["D", "12", false, "Dikali dua.", "CDK-BEDA"]]},
      {"pel": 1, "tujuan": "PB-1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Beda barisan 2, 5, 8, 11 adalah?",
       "arah": "Kurangkan dua suku berurutan.", "petunjuk": "5 − 2.",
       "op": [["A", "3", true, "5 − 2.", null], ["B", "2", false, "Itu suku pertama.", "CDK-BEDA"], ["C", "5", false, "Itu suku kedua.", "CDK-BEDA"], ["D", "6", false, "Dua beda.", "CDK-BEDA"]]},
      {"pel": 1, "tujuan": "PB-2", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4, "stem": "Suku berikutnya dari 4, 9, 14 adalah?",
       "arah": "Tambahkan bedanya.", "petunjuk": "14 + 5.",
       "op": [["A", "19", true, "14 + 5.", null], ["B", "18", false, "Ditambah empat.", "CDK-BEDA"], ["C", "24", false, "Ditambah sepuluh.", "CDK-BEDA"], ["D", "15", false, "Ditambah satu.", "CDK-BEDA"]]}
    ],
    "batas_percobaan": 2,
    "up_lain": [{"kunci": "v2", "dari": "up", "payload": {"attempt_limit": 3}}],
    "simpan": "ard2.bab_b"
  }$j$::jsonb);
  perform dunia.sebagai('smp.admin');
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
  values (dunia.ambil('smp.sekolah')::uuid, (b -> 'lain' ->> 'v2')::uuid, (b ->> 'tugas')::uuid, dunia.ambil('ard2.kelas8g')::uuid,
          dunia.ambil('smp.ta')::uuid, now() - interval '1 day', now() + interval '180 days',
          ((dunia.ambil('smp.admin'))::jsonb ->> 'person')::uuid, now())
  returning id into aa;
  foreach m in array array['SCHEDULED','OPEN'] loop
    update public.assessment_assignments set status = m::public.assessment_assignment_status where id = aa;
  end loop;
  perform dunia.sebagai(null);
  perform dunia.simpan('ard2.up8g_v2', aa::text);
  for i in 22 .. 25 loop
    m := 'ard2.m' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, (b ->> 'pa')::uuid);
    s := dunia.duduk(m, case when i >= 24 then aa else (b ->> 'up')::uuid end,
                     case when i in (22, 24) then array['Beda barisan 2, 5, 8, 11 adalah?'] else '{}' end);
    perform dunia.simpan(m || '.sesi', s::text);
  end loop;

  -- THE PRECONDITIONS, against what the product recorded (a world that cannot show the fault fails here)
  declare want text := '8C:5:1:{1} 8D:5:1:{2} 8E:5:1:{1} 8F:6:2:{1,2} 8G:4:2:{1,2}'; got text;
  begin
    select string_agg(o.name || ':' || count(distinct s.person_id) || ':' || count(distinct s.assessment_definition_id) || ':'
                      || (array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version))::text, ' ' order by o.name)
      into got
      from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
     where s.mode = 'POST_TEST' and s.finalized_at is not null and o.name in ('8C','8D','8E','8F','8G')
       and o.institution_id = dunia.ambil('smp.sekolah')::uuid
     group by o.name;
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
  raise notice 'dunia: ARD2-kisi (8C v1, 8D v2, 8E module test, 8F mixed 3+3, 8G mixed 2+2; KL-3 on two objectives)';
end $$;
