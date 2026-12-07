-- Ruling 79's audit world, fixture ARD3-kisi (AR-D3: a MIXED-TEST class shows no chapter «Pemahaman» or «Kenaikan»; Bob 7 Dec 18:01Z).
-- Applied AFTER ard2-kisi (muat.sh --fiksasi ard2-kisi, then --fiksasi ard3-kisi): it adds two classes to AR-D2's Angkatan and
-- gives them AR-D2's two chapters (ard2.bab_a «Bangun Datar», ard2.bab_b «Pola Bilangan»). New rows only; nothing written past a guard;
-- every sitting is sat through the product's own functions, as the learner (dunia.duduk).
--   8X  6 learners: chapter A on v1 (3) + v2 (3) = MIXED; chapter B on its v1 only = SINGLE-TEST
--       → the class has a mixed chapter AND a single-test chapter (Bob's ruling: its class-level Pemahaman, Kenaikan and the
--         before→after pair are WITHHELD, never recomputed from the clean chapter; chapter B's row KEEPS its figure, chapter A's is withheld)
--   8Y  5 learners: chapter A on v1, chapter B on v1: TWO chapters, each on ONE test
--       → the cross-chapter MUST-NOT-CHANGE case: its class-level figure stays exactly as on main (whether it should be withheld is
--         an open question for the owner; AR-D3 does not change it)
-- Teachers: ard3.guru8x, ard3.guru8y. Learners ard3.m01..m11 (synthetic). The sittings of AR-D2's classes are not touched.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;

do $$
declare
  kls text; k uuid; i int; m text; s uuid; aa uuid; sal text[];
  nama text[] := array['Alif Maulana','Bunga Citra','Candra Wijaya','Dinda Aprilia','Erik Saputra','Farah Dilla',       -- 8X (6)
                       'Galih Pratama','Hani Rahmawati','Irfan Hakim','Jihan Safira','Kevin Aditya'];                  -- 8Y (5)
  kelas_nama text[] := array['8x','8x','8x','8x','8x','8x','8y','8y','8y','8y','8y'];
  a jsonb; b jsonb; ax jsonb; bx jsonb; ay jsonb; by_ jsonb; u jsonb;
  stem jsonb := $j${
    "KL1-P1": "Persegi panjang 8 cm × 5 cm. Kelilingnya?", "KL1-P2": "Persegi panjang 10 cm × 4 cm. Kelilingnya?",
    "KL2-P1": "Persegi panjang 6 cm × 3 cm. Luasnya?",     "KL2-P2": "Persegi panjang 9 cm × 2 cm. Luasnya?"
  }$j$;
  -- each learner's wrong answer on chapter A's Uji Penguasaan («-» none), and whether they miss chapter B's
  salah_a text[] := array['KL1-P1','-','KL2-P1','-','KL1-P2','-', '-','KL2-P2','-','KL1-P1','-'];
  salah_b boolean[] := array[true,false,false,true,false,false, false,true,false,false,true];
begin
  perform dunia.jaga();
  if dunia.ambil('ard2.ang') is null or dunia.ambil('ard2.bab_a') is null or dunia.ambil('ard2.bab_b') is null then
    raise exception 'ARD3-kisi: ard2-kisi is not loaded (apply it first)';
  end if;
  a := dunia.ambil('ard2.bab_a')::jsonb; b := dunia.ambil('ard2.bab_b')::jsonb;
  foreach kls in array array['8x','8y'] loop
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', upper(kls) || ' (dunia)', dunia.ambil('boot.ta')::uuid)
    returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.simpan('ard3.kelas' || kls, k::text);
  end loop;
  perform dunia.staf('ard3.guru8x', 'guru8x.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8X-71!', 'Andri Setiawan', 'EDUCATOR', dunia.ambil('ard3.kelas8x')::uuid);
  perform dunia.staf('ard3.guru8y', 'guru8y.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8Y-72!', 'Winda Lestari', 'EDUCATOR', dunia.ambil('ard3.kelas8y')::uuid);
  for i in 1 .. 11 loop
    perform dunia.murid_email('ard3.m' || lpad(i::text, 2, '0'), 'ard3.m' || lpad(i::text, 2, '0') || '@dunia.pintar.test',
                              'Sintetis-Ard3M' || lpad(i::text, 2, '0') || '-8!', nama[i], 'boot.sekolah', 'boot.ta', 'w18.prog',
                              array['ard2.ang', 'ard3.kelas' || kelas_nama[i]], 'w14.admin', true);
  end loop;

  -- both chapters given to both classes by the school admin, as the product gives a chapter
  ax := dunia.berikan(a, 'ard3.kelas8x', 'w14.admin', 'ard3.bab_a8x');
  bx := dunia.berikan(b, 'ard3.kelas8x', 'w14.admin', 'ard3.bab_b8x');
  ay := dunia.berikan(a, 'ard3.kelas8y', 'w14.admin', 'ard3.bab_a8y');
  by_ := dunia.berikan(b, 'ard3.kelas8y', 'w14.admin', 'ard3.bab_b8y');
  -- 8X's chapter A also carries v2 of its Uji Penguasaan (a second assignment, as 8V's): that chapter is MIXED in this class
  perform dunia.sebagai('w14.admin');
  insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id,
    academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
  values (dunia.ambil('boot.sekolah')::uuid, (a -> 'lain' ->> 'v2')::uuid, (ax ->> 'tugas')::uuid, dunia.ambil('ard3.kelas8x')::uuid,
          dunia.ambil('boot.ta')::uuid, now() - interval '1 day', now() + interval '180 days',
          ((dunia.ambil('w14.admin'))::jsonb ->> 'person')::uuid, now())
  returning id into aa;
  foreach m in array array['SCHEDULED','OPEN'] loop
    update public.assessment_assignments set status = m::public.assessment_assignment_status where id = aa;
  end loop;
  perform dunia.sebagai(null);
  perform dunia.simpan('ard3.up8x_v2', aa::text);

  -- the sittings: Pemetaan Awal then Uji Penguasaan, chapter A then chapter B
  for i in 1 .. 11 loop
    m := 'ard3.m' || lpad(i::text, 2, '0');
    u := case when i <= 6 then ax else ay end;
    perform dunia.duduk(m, (u ->> 'pa')::uuid);
    select array_agg(stem ->> x) into sal from unnest(salah_a[i:i]) x where x <> '-';
    s := dunia.duduk(m, case when i between 4 and 6 then aa else (u ->> 'up')::uuid end, coalesce(sal, '{}'));
    perform dunia.simpan(m || '.sesi_a', s::text);
    u := case when i <= 6 then bx else by_ end;
    perform dunia.duduk(m, (u ->> 'pa')::uuid);
    s := dunia.duduk(m, (u ->> 'up')::uuid, case when salah_b[i] then array['Beda barisan 2, 5, 8, 11 adalah?'] else '{}' end);
    perform dunia.simpan(m || '.sesi_b', s::text);
  end loop;

  -- THE PRECONDITIONS, against what the product recorded: 8X's chapter A is mixed (3 on v1 + 3 on v2) and chapter B single-test;
  -- 8Y has two chapters, each on one definition and one version
  declare got text;
  begin
    select string_agg(x.kelas || '/' || x.bab || ':' || x.n || ':' || x.defs || ':' || x.vers::text, ' ' order by x.kelas, x.bab) into got
      from (select replace(o.name, ' (dunia)', '') as kelas, c.title as bab, count(distinct s.person_id) as n,
                   count(distinct s.assessment_definition_id) as defs,
                   array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version) as vers
              from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
              join public.assessment_assignments x on x.id = s.assessment_assignment_id
              join public.learning_assignments la on la.id = x.learning_assignment_id
              join public.courses c on c.id = la.course_id
             where s.mode = 'POST_TEST' and s.finalized_at is not null and o.name in ('8X (dunia)', '8Y (dunia)')
             group by o.name, c.title) x;
    if got is distinct from '8X/Bangun Datar:6:2:{1,2} 8X/Pola Bilangan:6:1:{1} 8Y/Bangun Datar:5:1:{1} 8Y/Pola Bilangan:5:1:{1}' then
      raise exception 'ARD3-kisi: precondition: finished Uji Penguasaan sittings per class and chapter are «%»', got;
    end if;
  end;
  raise notice 'dunia: ARD3-kisi (8X: chapter A mixed 3+3, chapter B single-test; 8Y: two chapters, each on one test)';
end $$;

-- 8Z: the P4-SHAPED class (Sharon's sweep 19:13Z, Bob 19:51Z): TWO RELEASES of one chapter, reached by the product's own calls only.
-- A third chapter «Pola Bilangan Lanjutan» (a copy of chapter B's shape, its own codes PC-1, PC-2, its own release) is given to 8Z. Five learners sit the Pemetaan Awal
-- and the Uji Penguasaan on release R1; a sixth sits only the Pemetaan Awal. Then a key correction after the sittings, by the product's two-person path
-- (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci by the head of department): it publishes a corrected release R2 and moves 8Z's
-- assignment onto it. Then the sixth learner sits her Uji Penguasaan (a pair across the two releases) and five more learners sit both tests, on R2.
-- Nothing is written past a guard; the only direct writes are the world's own setup (class, staff, learners, the chapter through dunia.bab).
-- The correction touches only this chapter's lineage, so AR-D2's and 8X/8Y's figures do not move.
do $$
declare
  c jsonb; i int; m text; s uuid; k uuid; item uuid; kunci_baru text; kk jsonb; t jsonb; r2 uuid; la uuid; aa_pre uuid; aa_post uuid; got text;
  nama text[] := array['Zaki Firmansyah','Zulaikha Putri','Yoga Pratama','Yuni Astuti','Xena Maharani','Wisnu Aji','Vera Lestari','Umar Hadi','Tika Wulandari','Satria Wibowo','Rina Marlina'];
begin
  perform dunia.jaga();
  if dunia.ambil('ard3.kelas8x') is null then raise exception 'ARD3-kisi 8Z: the first part of ard3-kisi did not run'; end if;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  values (dunia.ambil('boot.sekolah')::uuid, dunia.ambil('ard2.ang')::uuid, 'CLASS', '8Z (dunia)', dunia.ambil('boot.ta')::uuid) returning id into k;
  insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
  perform dunia.simpan('ard3.kelas8z', k::text);
  perform dunia.staf('ard3.guru8z', 'guru8z.bootstrap-dunia@dunia.pintar.test', 'Sintetis-BootGuru8Z-73!', 'Dwi Handoko', 'EDUCATOR', k);
  for i in 1 .. 11 loop
    perform dunia.murid_email('ard3.z' || lpad(i::text, 2, '0'), 'ard3.z' || lpad(i::text, 2, '0') || '@dunia.pintar.test',
                              'Sintetis-Ard3Z' || lpad(i::text, 2, '0') || '-8!', nama[i], 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard3.kelas8z'], 'w14.admin', true);
  end loop;
  c := dunia.bab($j${
 "sekolah": "boot.sekolah",
 "kelas": "ard3.kelas8z",
 "ta": "boot.ta",
 "penulis": "w18.guru",
 "peninjau": "w18.kaprodi",
 "admin": "w14.admin",
 "mapel": "Matematika",
 "jenjang": "SMP",
 "tingkat": "Kelas 8",
 "judul": "Pola Bilangan Lanjutan",
 "batas": 60,
 "batas_alasan": "Batas ketuntasan (dunia audit AR-D3)",
 "pelajaran": [
  {
   "judul": "Barisan Aritmetika Lanjutan",
   "ringkas": "Setiap suku bertambah dengan beda yang sama.",
   "isi": "## Beda yang sama\n\nPada 2, 5, 8, 11, bedanya 3."
  }
 ],
 "salah_konsep": [
  [
   "CDK-BEDC",
   "Beda salah dihitung",
   "Beda dihitung dari suku pertama saja.",
   "Kurangkan dua suku yang berurutan."
  ]
 ],
 "tujuan": [
  {
   "pel": 1,
   "kode": "PC-1",
   "pernyataan": "Menentukan beda barisan aritmetika."
  },
  {
   "pel": 1,
   "kode": "PC-2",
   "pernyataan": "Menentukan suku berikutnya."
  }
 ],
 "soal": [
  {
   "pel": 1,
   "tujuan": "PC-1",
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
     "CDK-BEDC"
    ],
    [
     "B",
     "3",
     false,
     "Itu suku kedua.",
     "CDK-BEDC"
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
     "CDK-BEDC"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PC-2",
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
     "CDK-BEDC"
    ],
    [
     "B",
     "10",
     false,
     "Ditambah empat.",
     "CDK-BEDC"
    ],
    [
     "C",
     "12",
     false,
     "Dikali dua.",
     "CDK-BEDC"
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
   "tujuan": "PC-1",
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
     "CDK-BEDC"
    ],
    [
     "C",
     "5",
     false,
     "Itu suku kedua.",
     "CDK-BEDC"
    ],
    [
     "D",
     "6",
     false,
     "Dua beda.",
     "CDK-BEDC"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PC-2",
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
     "CDK-BEDC"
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
     "CDK-BEDC"
    ],
    [
     "D",
     "15",
     false,
     "Ditambah satu.",
     "CDK-BEDC"
    ]
   ]
  },
  {
   "pel": 1,
   "tujuan": "PC-2",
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
     "CDK-BEDC"
    ],
    [
     "B",
     "22",
     false,
     "Ditambah tujuh.",
     "CDK-BEDC"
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
     "CDK-BEDC"
    ]
   ]
  }
 ],
 "batas_percobaan": 2,
 "simpan": "ard3.bab_c"
}$j$::jsonb);
  -- R1: five learners sit both; a sixth sits only the Pemetaan Awal
  for i in 1 .. 5 loop
    m := 'ard3.z' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, (c ->> 'pa')::uuid);
    s := dunia.duduk(m, (c ->> 'up')::uuid, case when i in (2, 4) then array['Beda barisan 2, 5, 8, 11 adalah?'] else '{}' end);
    perform dunia.simpan(m || '.sesi', s::text);
  end loop;
  perform dunia.duduk('ard3.z06', (c ->> 'pa')::uuid);
  -- the governed correction of one question of the Uji Penguasaan, after the sittings exist
  select p.item_id into item from public.presented_items p join public.assessment_sessions ss on ss.id = p.session_id
    join public.items it on it.id = p.item_id where ss.mode = 'POST_TEST' and ss.class_node_id = k and it.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  if item is null then raise exception 'ARD3-kisi 8Z: the question to correct was not presented'; end if;
  select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('w14.admin');
  kk := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (dunia audit AR-D3, kelas 8Z).');
  perform dunia.sebagai('w18.kaprodi');
  t := public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  r2 := (t ->> 'terbitan_koreksi')::uuid;
  select la.id into la from public.learning_assignments la where la.node_id = k and la.status = 'ACTIVE' limit 1;
  if (select la2.plp_release_id from public.learning_assignments la2 where la2.id = la) is distinct from r2 then
    raise exception 'ARD3-kisi 8Z: the correction did not move 8Z''s assignment onto the corrected release';
  end if;
  select aa.id into aa_pre from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'PRE_TEST';
  select aa.id into aa_post from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'POST_TEST';
  -- R2: the sixth learner sits her Uji Penguasaan (a pair across the two releases); five more sit both
  perform dunia.duduk('ard3.z06', aa_post);
  for i in 7 .. 11 loop
    m := 'ard3.z' || lpad(i::text, 2, '0');
    perform dunia.duduk(m, aa_pre);
    perform dunia.duduk(m, aa_post, case when i in (8, 10) then array['Suku berikutnya dari 2, 4, 6 adalah?'] else '{}' end);
  end loop;
  select string_agg(x.rel || ':' || x.n || ':' || x.v, ' ' order by x.rel) into got from (
    select (case when ss.plp_release_id = r2 then 'R2' else 'R1' end) as rel, count(distinct ss.person_id) as n,
           array_agg(distinct d.version order by d.version)::text as v
      from public.assessment_sessions ss join public.assessment_definitions d on d.id = ss.assessment_definition_id
     where ss.mode = 'POST_TEST' and ss.finalized_at is not null and ss.class_node_id = k group by 1) x;
  if got is distinct from 'R1:5:{1} R2:6:{3}' and got !~ '^R1:5:\{\d+\} R2:6:\{\d+\}$' then
    raise exception 'ARD3-kisi 8Z: precondition: finished Uji Penguasaan per release are «%»', got;
  end if;
  if (select count(distinct ss.plp_release_id) from public.assessment_sessions ss where ss.class_node_id = k and ss.mode = 'POST_TEST') <> 2 then
    raise exception 'ARD3-kisi 8Z: precondition: 8Z does not hold sittings on two releases';
  end if;
  perform dunia.simpan('ard3.r2_8z', r2::text);
  raise notice 'dunia: ARD3-kisi 8Z (P4-shaped: one chapter, two releases by a key correction; %)', got;
end $$;
