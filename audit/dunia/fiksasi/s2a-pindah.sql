-- Ruling 79's audit world, fixture S2A-pindah (S2a, Z-UX, 17 Dec; Bob 20:06Z): a per-journey fixture applied after the base world (muat.sh --fiksasi s2a-pindah), never part of the shared world.
-- A MOVABLE RELEASE, so that «Pindahkan» (release move, /studio/paket/<course> as w14.admin) can be pressed and refused (S1's named gap: the blank reason, a target that is unavailable):
--   a new class «9S2A (dunia)» of the bootstrap tenant with NO learner and no sitting, given a fresh chapter «Pecahan Sintetis Dua» on release 1.0.0 (dunia.bab, the world's own way), and then a SECOND
--   published release 1.1.0 of the same course (the status steps by the actors of record, as dunia.bab publishes). The class has not started (so the select and the button are enabled) and the course
--   has another published release with no blocker (so release_move_options returns a target). Self-checked at load through the product's own read.
--   Keys: s2a.bab (kursus, ...), s2a.kelas, s2a.rilis_kedua, s2a.penugasan.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w jsonb; k uuid; kursus uuid; inst uuid; rel uuid; st text; p_penulis uuid; p_peninjau uuid; n int; aa uuid; o int;
begin
  perform dunia.jaga();
  if dunia.ambil('w14.bab') is null then raise exception 'S2A-pindah: W14 is not loaded'; end if;
  inst := dunia.ambil('boot.sekolah')::uuid;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (inst, dunia.ambil('boot.ang')::uuid, 'CLASS', '9S2A (dunia)', dunia.ambil('boot.ta')::uuid) returning id into k;
  insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
  perform dunia.simpan('s2a.kelas', k::text);
  w := dunia.bab($j${
    "sekolah": "boot.sekolah", "kelas": "s2a.kelas", "ta": "boot.ta",
    "penulis": "w14.guru", "peninjau": "w14.kaprodi", "admin": "w14.admin",
    "mapel": "Matematika", "jenjang": "SMP", "tingkat": "Kelas 9", "judul": "Pecahan Sintetis Dua", "batas": 60,
    "pelajaran": [{"judul": "Perkalian", "ringkas": "Perkalian adalah penjumlahan berulang.",
                   "isi": "## Perkalian sebagai penjumlahan berulang\n\n7 × 8 berarti 8 dijumlahkan sebanyak 7 kali.\n\n## Sifat pertukaran\n\n7 × 8 sama dengan 8 × 7."}],
    "salah_konsep": [["S2P-TAMBAH", "Dijumlahkan, bukan dikalikan", "Kedua bilangan dijumlahkan.", "Ingat: perkalian adalah penjumlahan berulang."],
                     ["S2P-HAFAL", "Fakta perkalian tertukar", "Hasil perkalian di sebelahnya dipakai.", "Hitung ulang dengan penjumlahan berulang."]],
    "tujuan": [{"pel": 1, "kode": "S2P-K1", "pernyataan": "Menghitung hasil perkalian dua bilangan satu angka."}],
    "soal": [
      {"pel": 1, "tujuan": "S2P-K1", "peran": "PRE_TEST", "tipe": "MCQ_SINGLE", "d": 0.2,
       "stem": "Tentukan 3 × 4?", "arah": "Jumlahkan 4 sebanyak 3 kali.", "petunjuk": "4 + 4 + 4.",
       "op": [["A", "12", true, "4 + 4 + 4 = 12.", null], ["B", "7", false, "Itu 3 + 4.", "S2P-TAMBAH"],
              ["C", "16", false, "Itu 4 × 4.", "S2P-HAFAL"], ["D", "9", false, "Itu 3 × 3.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.4,
       "stem": "Tentukan 7 × 8?", "arah": "Jumlahkan 8 sebanyak 7 kali.", "petunjuk": "7 × 8 sama dengan 8 × 7.",
       "op": [["A", "54", true, "Hasil perkalian 7 dan 8.", null], ["B", "56", false, "Hitung ulang penjumlahannya.", "S2P-HAFAL"],
              ["C", "15", false, "Itu 7 + 8.", "S2P-TAMBAH"], ["D", "63", false, "Itu 7 × 9.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Tentukan 6 × 5?", "arah": "Jumlahkan 5 sebanyak 6 kali.", "petunjuk": "5 + 5 + 5 + 5 + 5 + 5.",
       "op": [["A", "11", false, "Itu 6 + 5.", "S2P-TAMBAH"], ["B", "30", true, "Enam kali lima.", null],
              ["C", "35", false, "Itu 7 × 5.", "S2P-HAFAL"], ["D", "25", false, "Itu 5 × 5.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Tentukan 9 × 3?", "arah": "Jumlahkan 9 sebanyak 3 kali.", "petunjuk": "9 + 9 + 9.",
       "op": [["A", "27", true, "9 + 9 + 9 = 27.", null], ["B", "12", false, "Itu 9 + 3.", "S2P-TAMBAH"],
              ["C", "24", false, "Itu 8 × 3.", "S2P-HAFAL"], ["D", "36", false, "Itu 9 × 4.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Tentukan 4 × 8?", "arah": "Jumlahkan 8 sebanyak 4 kali.", "petunjuk": "8 + 8 + 8 + 8.",
       "op": [["A", "12", false, "Itu 4 + 8.", "S2P-TAMBAH"], ["B", "28", false, "Itu 4 × 7.", "S2P-HAFAL"],
              ["C", "32", true, "Empat kali delapan.", null], ["D", "36", false, "Itu 4 × 9.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Tentukan 5 × 7?", "arah": "Jumlahkan 7 sebanyak 5 kali.", "petunjuk": "7 + 7 + 7 + 7 + 7.",
       "op": [["A", "35", true, "Lima kali tujuh.", null], ["B", "12", false, "Itu 5 + 7.", "S2P-TAMBAH"],
              ["C", "30", false, "Itu 5 × 6.", "S2P-HAFAL"], ["D", "40", false, "Itu 5 × 8.", "S2P-HAFAL"]]},
      {"pel": 1, "tujuan": "S2P-K1", "peran": "POST_TEST", "tipe": "MCQ_SINGLE", "d": 0.3,
       "stem": "Tentukan 8 × 2?", "arah": "Jumlahkan 2 sebanyak 8 kali.", "petunjuk": "Atau 8 + 8.",
       "op": [["A", "10", false, "Itu 8 + 2.", "S2P-TAMBAH"], ["B", "16", true, "8 + 8 = 16.", null],
              ["C", "18", false, "Itu 9 × 2.", "S2P-HAFAL"], ["D", "14", false, "Itu 7 × 2.", "S2P-HAFAL"]]}
    ],
    "batas_percobaan": 2, "simpan": "s2a.bab"
  }$j$::jsonb);
  kursus := (w ->> 'kursus')::uuid;
  p_penulis := (dunia.ambil('w14.guru')::jsonb ->> 'person')::uuid; p_peninjau := (dunia.ambil('w14.kaprodi')::jsonb ->> 'person')::uuid;
  insert into public.plp_releases (institution_id, course_id, version_label, author_person_id) values (inst, kursus, '1.1.0', p_penulis) returning id into rel;
  foreach st in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop
    update public.plp_releases set status = st::public.content_status where id = rel;
  end loop;
  perform dunia.sebagai('w14.kaprodi');
  update public.plp_releases set status = 'APPROVED', reviewed_by_person_id = p_peninjau where id = rel;
  update public.plp_releases set status = 'FROZEN' where id = rel;
  perform dunia.sebagai('w14.admin');
  update public.plp_releases set status = 'PUBLISHED' where id = rel;
  select la.id into aa from public.learning_assignments la where la.course_id = kursus and la.node_id = k and la.status = 'ACTIVE' limit 1;
  if aa is null then raise exception 'S2A-pindah: the class has no active assignment of the chapter'; end if;
  select count(*) into o from public.release_move_options(aa);
  perform dunia.sebagai(null);
  if o < 1 then raise exception 'S2A-pindah: release_move_options gave no target for the assignment'; end if;
  perform dunia.simpan('s2a.rilis_kedua', rel::text); perform dunia.simpan('s2a.penugasan', aa::text);
  raise notice 'dunia: S2A-pindah (assignment % can move to % target(s))', aa, o;
end $$;
