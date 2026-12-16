-- Ruling 79's audit world, fixture S1-terbuka (S1-r1, Z-UX, 16 Dec; Bob 05:11Z): a per-journey fixture applied to the world already loaded
-- (muat.sh --fiksasi s1-terbuka), never part of the shared world. PRODUCT CALLS ONLY: nothing is written past a guard.
-- Purpose: the key-correction REQUEST panel on /studio/paket/[course] (SoalKerja, step 2) draws «studio.kunci.dampak.terbuka»
-- only when sesi_terbuka > 0: sittings of the question with no result yet (CREATED, IN_PROGRESS, PAUSED, SUBMITTED, EXPIRED).
-- No other fixture leaves one. This one adds, to W14's chapter «Perkalian Bilangan Cacah» (class 9A, bootstrap school):
--   question A = «Berapakah 7 × 8?» (POST_TEST, the question W14's correction concerns): TWO learners each finish the Pemetaan Awal and leave the Uji Penguasaan IN_PROGRESS after one answer  -> sesi_terbuka = 2 (plural line)
--   question B = «Berapakah 3 × 4?» (PRE_TEST): ONE learner leaves the Pemetaan Awal IN_PROGRESS after its one answer                                                                     -> sesi_terbuka = 1 (singular line)
-- The persona who asks for the correction is the school admin w14.admin (CAN_PUBLISH; as in W14/J7). Page: /studio/paket/<course of w14.bab> with the lesson's
-- ?pelajaran=…&kunci=<question id>&langkah=2&baru=<another option>&alasan=<a reason of at least 10 characters> (the request form's own GET).
-- DO NOT combine with ard-menunggu (it leaves a correction on A pending). The three learners are synthetic.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w jsonb; item_a uuid; item_b uuid; n_a int; n_b int; s uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('w14.bab') is null then raise exception 'S1-terbuka: W14 is not loaded'; end if;
  w := dunia.ambil('w14.bab')::jsonb;
  perform dunia.murid_email('s1.t01', 's1.t01@dunia.pintar.test', 'Sintetis-S1T01-87!', 'Wulan Prameswari', 'boot.sekolah', 'boot.ta', 'boot.prog', array['boot.ang', 'boot.kelas9a'], 'w14.admin', true);
  perform dunia.murid_email('s1.t02', 's1.t02@dunia.pintar.test', 'Sintetis-S1T02-88!', 'Yoga Firmansyah', 'boot.sekolah', 'boot.ta', 'boot.prog', array['boot.ang', 'boot.kelas9a'], 'w14.admin', true);
  perform dunia.murid_email('s1.t03', 's1.t03@dunia.pintar.test', 'Sintetis-S1T03-89!', 'Zahra Kusumawati', 'boot.sekolah', 'boot.ta', 'boot.prog', array['boot.ang', 'boot.kelas9a'], 'w14.admin', true);
  -- A: two learners, the Pemetaan Awal finished, the Uji Penguasaan left open after one answer
  perform dunia.duduk('s1.t01', (w ->> 'pa')::uuid);
  s := dunia.duduk('s1.t01', (w ->> 'up')::uuid, '{}', 1); perform dunia.simpan('s1.sesi_terbuka_a1', s::text);
  perform dunia.duduk('s1.t02', (w ->> 'pa')::uuid);
  s := dunia.duduk('s1.t02', (w ->> 'up')::uuid, '{}', 1); perform dunia.simpan('s1.sesi_terbuka_a2', s::text);
  -- B: one learner, the Pemetaan Awal left open after its one answer
  s := dunia.duduk('s1.t03', (w ->> 'pa')::uuid, '{}', 1); perform dunia.simpan('s1.sesi_terbuka_b', s::text);
  select i.id into item_a from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id
    where m.course_id = (w ->> 'kursus')::uuid and i.stem = 'Berapakah 7 × 8?';
  select i.id into item_b from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id
    where m.course_id = (w ->> 'kursus')::uuid and i.stem = 'Berapakah 3 × 4?';
  if item_a is null or item_b is null then raise exception 'S1-terbuka: the two questions were not found in W14''s course'; end if;
  perform dunia.simpan('s1.soal_a', item_a::text); perform dunia.simpan('s1.soal_b', item_b::text);
  -- the check the page itself rests on: the product's own count of open sittings for a proposed key
  n_a := (public.koreksi_kunci_hitung_untuk(item_a, array['B']) ->> 'sesi_terbuka')::int;
  n_b := (public.koreksi_kunci_hitung_untuk(item_b, array['B']) ->> 'sesi_terbuka')::int;
  if n_a <> 2 or n_b <> 1 then raise exception 'S1-terbuka: open sittings are A=% (want 2) and B=% (want 1)', n_a, n_b; end if;
  raise notice 'dunia: S1-terbuka (A «7 × 8»: % open sittings, B «3 × 4»: % open sitting)', n_a, n_b;
end $$;
