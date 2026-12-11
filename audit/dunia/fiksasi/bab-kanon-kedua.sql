-- Ruling 79's audit world, fixture BAB-KANON-KEDUA: applied AFTER dua-sekolah and dua-sekolah-koreksi. A SECOND canonical chapter, «Pola Bilangan Kanon Kedua» (the same subject, stage and grade as
-- the first), built by the canonical tenant the way dua-sekolah builds the first, and distributed to Merpati (ds.b) ONLY. It lets a teacher of two schools (SMP and Merpati) show that the home of
-- one school never suggests the chapter distributed to the other only (E4d, Sharon's checklist point 13). Keys: ds.bab2 (kursus, rilis, ...), ds.bab2.terima (Merpati's distribution).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare c jsonb; d uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.r2') is null then raise exception 'BAB-KANON-KEDUA: dua-sekolah-koreksi is not loaded (apply both first)'; end if;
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
 "judul": "Pola Bilangan Kanon Kedua",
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
 "simpan": "ds.bab2"
}$j$::jsonb);
  perform dunia.sebagai('pintar.admin1');
  d := public.grant_release_distribution((c ->> 'rilis')::uuid, dunia.ambil('ds.b.sekolah')::uuid, 'Distribusi dunia audit (bab kedua, hanya Merpati, sintetis)');
  perform dunia.sebagai(null);
  perform dunia.simpan('ds.bab2.terima', d::text);
  raise notice 'dunia: BAB-KANON-KEDUA: the second canonical chapter granted to Merpati only';
end $$;
