-- Ruling 79's audit world, fixture S1-tinjau (S1-r1, Z-UX, 16 Dec): a per-journey fixture applied to the world already loaded (muat.sh --fiksasi s1-tinjau), never part of the shared world.
-- It leaves, in the dev/CI bootstrap tenant (boot.sekolah, author w18.guru, reviewer of record w18.kaprodi, admin w14.admin):
--   (1) ONE package «Pecahan Senilai Sintetis» IN REVIEW (status IN_REVIEW): built as the world builds every chapter (dunia.bab, stage «draf» as an upload leaves it, then the status steps
--       STRUCTURED, VALIDATED, IN_REVIEW by the harness's hand exactly as dunia.bab does before approval), so that the reviewer (not the author) finds the note box (CatatanPeninjau) and
--       «Kembalikan» on /studio/paket/<course>, and the package in the review queue /studio/tinjau. Key s1.tinjau (kursus ...).
--   (2) TWO questions of the bootstrap tenant at question-health state SIGNAL_RAISED: the product computes the states (recompute_question_health, as the reviewer w18.kaprodi), then the harness
--       sets two of them to OBSERVING and then SIGNAL_RAISED by its hand, the two allowed steps, as selftest/db/fable05.sql does (updates on question_health): so that «Catat» on /studio/bank is drawn for the reviewer. Disclosed in every
--       record that uses it. Keys s1.kesehatan_a, s1.kesehatan_b.
-- Synthetic. Apply after the base world (and any of the kc worlds).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w jsonb; k text; modul uuid; kursus uuid; pel uuid[]; a uuid; b uuid; n int;
begin
  perform dunia.jaga();
  if dunia.ambil('boot.sekolah') is null then raise exception 'S1-tinjau: the bootstrap tenant is not loaded'; end if;
  w := dunia.bab($j${
    "sekolah": "boot.sekolah", "kelas": "boot.kelas9a", "ta": "boot.ta",
    "penulis": "w18.guru", "peninjau": "w18.kaprodi", "admin": "w14.admin",
    "mapel": "Matematika", "jenjang": "SMP", "tingkat": "Kelas 9", "judul": "Pecahan Senilai Sintetis", "batas": 60,
    "pelajaran": [{"judul": "Perkalian", "ringkas": "Perkalian adalah penjumlahan berulang.",
                   "isi": "## Perkalian sebagai penjumlahan berulang\n\n7 × 8 berarti 8 dijumlahkan sebanyak 7 kali.\n\n## Sifat pertukaran\n\n7 × 8 sama dengan 8 × 7."}],
    "salah_konsep": [["S1T-TAMBAH", "Dijumlahkan, bukan dikalikan", "Kedua bilangan dijumlahkan.", "Ingat: perkalian adalah penjumlahan berulang."],
                     ["S1T-HAFAL", "Fakta perkalian tertukar", "Hasil perkalian di sebelahnya dipakai.", "Hitung ulang dengan penjumlahan berulang."]],
    "tujuan": [{"pel": 1, "kode": "S1T-K1", "pernyataan": "Menghitung hasil perkalian dua bilangan satu angka."}],
    "soal": [
      {"pel": 1, "tujuan": "S1T-K1", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.2,
       "stem": "Hitung 3 × 4?", "arah": "Jumlahkan 4 sebanyak 3 kali.", "petunjuk": "4 + 4 + 4.",
       "op": [["A", "12", true, "4 + 4 + 4 = 12.", null], ["B", "7", false, "Itu 3 + 4.", "S1T-TAMBAH"],
              ["C", "16", false, "Itu 4 × 4.", "S1T-HAFAL"], ["D", "9", false, "Itu 3 × 3.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4,
       "stem": "Hitung 7 × 8?", "arah": "Jumlahkan 8 sebanyak 7 kali.", "petunjuk": "7 × 8 sama dengan 8 × 7.",
       "op": [["A", "54", true, "Hasil perkalian 7 dan 8.", null], ["B", "56", false, "Hitung ulang penjumlahannya.", "S1T-HAFAL"],
              ["C", "15", false, "Itu 7 + 8.", "S1T-TAMBAH"], ["D", "63", false, "Itu 7 × 9.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Hitung 6 × 5?", "arah": "Jumlahkan 5 sebanyak 6 kali.", "petunjuk": "5 + 5 + 5 + 5 + 5 + 5.",
       "op": [["A", "11", false, "Itu 6 + 5.", "S1T-TAMBAH"], ["B", "30", true, "Enam kali lima.", null],
              ["C", "35", false, "Itu 7 × 5.", "S1T-HAFAL"], ["D", "25", false, "Itu 5 × 5.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Hitung 9 × 3?", "arah": "Jumlahkan 9 sebanyak 3 kali.", "petunjuk": "9 + 9 + 9.",
       "op": [["A", "27", true, "9 + 9 + 9 = 27.", null], ["B", "12", false, "Itu 9 + 3.", "S1T-TAMBAH"],
              ["C", "24", false, "Itu 8 × 3.", "S1T-HAFAL"], ["D", "36", false, "Itu 9 × 4.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Hitung 4 × 8?", "arah": "Jumlahkan 8 sebanyak 4 kali.", "petunjuk": "8 + 8 + 8 + 8.",
       "op": [["A", "12", false, "Itu 4 + 8.", "S1T-TAMBAH"], ["B", "28", false, "Itu 4 × 7.", "S1T-HAFAL"],
              ["C", "32", true, "Empat kali delapan.", null], ["D", "36", false, "Itu 4 × 9.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Hitung 5 × 7?", "arah": "Jumlahkan 7 sebanyak 5 kali.", "petunjuk": "7 + 7 + 7 + 7 + 7.",
       "op": [["A", "35", true, "Lima kali tujuh.", null], ["B", "12", false, "Itu 5 + 7.", "S1T-TAMBAH"],
              ["C", "30", false, "Itu 5 × 6.", "S1T-HAFAL"], ["D", "40", false, "Itu 5 × 8.", "S1T-HAFAL"]]},
      {"pel": 1, "tujuan": "S1T-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Hitung 8 × 2?", "arah": "Jumlahkan 2 sebanyak 8 kali.", "petunjuk": "Atau 8 + 8.",
       "op": [["A", "10", false, "Itu 8 + 2.", "S1T-TAMBAH"], ["B", "16", true, "8 + 8 = 16.", null],
              ["C", "18", false, "Itu 9 × 2.", "S1T-HAFAL"], ["D", "14", false, "Itu 7 × 2.", "S1T-HAFAL"]]}
    ],
    "tahap": "draf", "batas_percobaan": 2, "simpan": "s1.tinjau"
  }$j$::jsonb);
  kursus := (w ->> 'kursus')::uuid; modul := (w ->> 'modul')::uuid;
  select array_agg(x::uuid) into pel from jsonb_array_elements_text(w -> 'pelajaran') x;
  -- one question whose correct option is much longer than its distractors, so that the product's own check (run_mcq_quality, as the author) raises a quality finding
  -- (CORRECT_OPTION_LENGTH_IMBALANCE): the reviewer then finds the finding group and its note forms on the package page. The option text is set by the harness's hand while the package is still a draft.
  update public.item_options set body = 'Dua puluh empat potong kue dibagi sama banyak ke enam kotak, sehingga setiap kotak berisi empat potong kue.'
   where is_correct and item_id = (select i.id from public.items i where i.lesson_id = any (pel) order by i.id limit 1);
  foreach k in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop
    update public.courses set status = k::public.content_status where id = kursus;
    update public.modules set status = k::public.content_status where course_id = kursus;
    update public.lessons set status = k::public.content_status where module_id = modul;
    update public.items set status = k::public.content_status where lesson_id = any (pel);
  end loop;
  perform dunia.sebagai('w18.guru');
  perform public.run_mcq_quality(kursus);
  perform dunia.sebagai(null);
  if not exists (select 1 from public.mcq_quality_findings where course_id = kursus) then raise exception 'S1-tinjau: no quality finding was raised'; end if;
  if (select status::text from public.courses where id = kursus) <> 'IN_REVIEW' then raise exception 'S1-tinjau: the package is not in review'; end if;
  -- question health: the product computes, the harness sets two states (as fable05.sql)
  perform dunia.sebagai('w18.kaprodi');
  perform public.recompute_question_health(dunia.ambil('boot.sekolah')::uuid);
  perform dunia.sebagai(null);
  select i.item_id into a from public.question_health i order by i.item_id limit 1;
  select i.item_id into b from public.question_health i order by i.item_id desc limit 1;
  update public.question_health set state = 'OBSERVING' where item_id in (a, b);
  update public.question_health set state = 'SIGNAL_RAISED' where item_id in (a, b);
  get diagnostics n = row_count;
  if n <> 2 then raise exception 'S1-tinjau: want two SIGNAL_RAISED items, got %', n; end if;
  perform dunia.simpan('s1.kesehatan_a', a::text); perform dunia.simpan('s1.kesehatan_b', b::text);
  raise notice 'dunia: S1-tinjau (package in review: %, two questions at SIGNAL_RAISED)', kursus;
end $$;
