-- Ruling 79's audit world, fixture E2a-kisi (AR-E E2a: the database does not enforce the content check at mark, approve and publish). Applied AFTER ard2-kisi.
-- One package «Barisan Geometri Awal» as an UPLOAD leaves it (INGESTED, the author's to edit and submit: dunia.bab "tahap": "draf"), whose Uji Penguasaan question
-- «Beda barisan 2, 5, 8, 11 adalah?» carries a rationale that says «Jawaban ini salah.» (a coaching ERROR finding once the checks run). Nothing is advanced here:
-- the probe (audit/79/e2a-sonde/e2a-sonde.sql) walks the edges as the signed-in persons, by the product's own functions and the data API.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$ declare c jsonb; begin
  perform dunia.jaga();
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "ard2.kelas8w",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Barisan Geometri Awal",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit E2a)",
 "pelajaran": [
  {
   "judul": "Barisan Geometri Awal",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDE",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PE-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PE-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PE-1",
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
     "CDK-BEDE"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDE"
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
     "CDK-BEDE"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PE-2",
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
     "CDK-BEDE"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDE"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDE"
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
   "tujuan": "PE-1",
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
     "Jawaban ini salah.",
     "CDK-BEDE"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDE"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDE"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PE-2",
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
     "CDK-BEDE"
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
     "CDK-BEDE"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDE"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PE-2",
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
     "CDK-BEDE"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDE"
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
     "CDK-BEDE"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "e2a.bab",
 "tahap": "draf"
}$j$::jsonb);
  raise notice 'dunia: E2a-kisi (a draft package, course %)', c ->> 'kursus';
end $$;
