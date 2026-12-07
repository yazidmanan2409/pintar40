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
