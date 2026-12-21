-- Ruling 79's audit world, fixture S3b-pd: a professional-learning (PD) class a participant can sit a real assessment in,
-- applied after the base world (muat.sh --fiksasi s3b-pd). Per-journey fixture, never part of the shared world. SYNTHETIC only.
-- Replaces s3a-kelas2's PD class, whose learners, membership and sitting were written past the product (no longer allowed).
-- School «Sekolah Sintetis Siklus» (supabase/seed/learning_cycle.sql); its seed release cannot be assigned (assign_readiness says
-- assign_cycle_overlap: its pre-test and post-test draw from the same untagged question set), so the fixture adds ONE more chapter.
--
-- WHAT IS WRITTEN DIRECTLY (content only, through dunia.bab, which walks learning_cycle.sql's own lifecycle): the chapter «Pola
--   Bilangan PD»: its course, module, lesson, objectives, misconception, ITEMS and OPTIONS, the two assessment definitions; the
--   approval, freeze and publish as the reviewer (siklus-kaprodi) and school admin (siklus-admin), the author being siklus-guru.
--   Its questions are tagged items.cycle_role as the product's import tags them, so the Pemetaan Awal draws only PRE_TEST ones and
--   the Uji Penguasaan only POST_TEST ones: no overlap. The course is made PROFESSIONAL_DEVELOPMENT (its context is fixed once frozen)
--   by a trigger that exists only while the chapter is built, inside this one transaction. Nothing else is direct: no assignment, enrolment, role, node or sitting.
-- WHAT IS A PRODUCT FUNCTION, as siklus-admin (set local role authenticated, jwt claims as PostgREST sets them): set_school_pass_mark,
--   create_bagian, create_tingkat, create_kelas, grant_role (siklus-guru EDUCATOR on the class), enrol_for_professional_learning
--   (siklus-kaprodi, an existing staff person), assign_release (the published chapter to the class).
--
-- Keys: s3b.pd.kelas (the PD class node), s3b.pd.release (the published release), s3b.pd.peserta_email (the participant's
-- sign-in address; the password is the seed's), s3b.pd.penugasan (learning assignment, pre and post assessment assignments as
-- assign_release returns them), s3b.pd.kursus. Idempotent: a second run does nothing (it stops at s3b.pd.penugasan, written last).
set local app.seed_intent = 'synthetic';

-- one question: four options of one length, the right one at p_benar, the others naming the school's misconception
create function pg_temp.s3b_soal(p_peran text, p_tujuan text, p_d numeric, p_stem text, p_arah text, p_petunjuk text,
                                 p_benar int, p_nilai text[]) returns jsonb language sql as $$
  select jsonb_build_object('pel', 1, 'tujuan', p_tujuan, 'peran', p_peran, 'tipe', 'MCQ_SINGLE', 'd', p_d, 'stem', p_stem,
    'arah', p_arah, 'petunjuk', p_petunjuk,
    'op', (select jsonb_agg(jsonb_build_array(chr(64 + i), p_nilai[i], i = p_benar,
                                              case when i = p_benar then 'Cara yang benar.' else 'Langkah ini keliru.' end,
                                              case when i = p_benar then null else 'PD3B-KELIRU' end) order by i)
             from generate_series(1, 4) i));
$$;

do $$
declare
  inst uuid; per uuid; th text; adm uuid; guru uuid; hod uuid; ua uuid; ug uuid; uh uuid;
  c jsonb; spec jsonb; b uuid; t uuid; k uuid; la jsonb; rel uuid; kursus uuid; inb jsonb;
begin
  perform dunia.jaga();
  if dunia.ambil('s3b.pd.penugasan') is not null then raise notice 'S3b-pd: already loaded, nothing done'; return; end if;
  select i.id into inst from public.institutions i where i.slug like 'synth-siklus-%' order by i.created_at desc limit 1;
  if inst is null then raise exception 'S3b-pd: the learning-cycle seed is not loaded'; end if;
  select ap.id into per from public.academic_periods ap where ap.institution_id = inst order by ap.starts_on limit 1;
  select extract(year from ap.starts_on)::int || '/' || (extract(year from ap.starts_on)::int + 1) into th
    from public.academic_periods ap where ap.id = per;
  select a.person_id, u.id into adm, ua from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-admin@synthetic.pintar.test';
  select a.person_id, u.id into guru, ug from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-guru@synthetic.pintar.test';
  select a.person_id, u.id into hod, uh from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-kaprodi@synthetic.pintar.test';
  if adm is null or guru is null or hod is null then raise exception 'S3b-pd: the learning-cycle staff are not loaded'; end if;

  -- the seed's people named in the world's facts (no password stored here; the seed's own, in the selftests)
  perform dunia.simpan('s3b.sekolah', inst::text);
  perform dunia.simpan('s3b.ta', per::text);
  perform dunia.simpan('s3b.admin', jsonb_build_object('email', 'siklus-admin@synthetic.pintar.test', 'person', adm, 'auth', ua)::text);
  perform dunia.simpan('s3b.guru',  jsonb_build_object('email', 'siklus-guru@synthetic.pintar.test',  'person', guru, 'auth', ug)::text);
  perform dunia.simpan('s3b.kaprodi', jsonb_build_object('email', 'siklus-kaprodi@synthetic.pintar.test', 'person', hod, 'auth', uh)::text);

  -- A. the chapter: four Pemetaan Awal questions and four Uji Penguasaan questions, none shared, none in a parallel group
  spec := jsonb_build_object(
    'sekolah', 's3b.sekolah', 'kelas', null, 'tanpa_kelas', true, 'ta', 's3b.ta',
    'penulis', 's3b.guru', 'peninjau', 's3b.kaprodi', 'admin', 's3b.admin',
    'mapel', 'Matematika', 'jenjang', 'SD', 'tingkat', 'Pengembangan Guru', 'judul', 'Pola Bilangan PD',
    'batas', 60, 'batas_alasan', 'Batas ketuntasan sekolah (dunia audit S3b)', 'batas_percobaan', 2,
    'pelajaran', jsonb_build_array(jsonb_build_object('judul', 'Pola yang bertambah tetap',
      'ringkas', 'Setiap suku bertambah dengan beda yang sama.', 'isi', E'## Beda yang sama\n\nPada 3, 6, 9, 12, bedanya 3.')),
    'salah_konsep', jsonb_build_array(jsonb_build_array('PD3B-KELIRU', 'Beda salah dihitung', 'Beda dihitung dari satu suku saja.',
      'Kurangkan dua suku yang berurutan.')),
    'tujuan', jsonb_build_array(
      jsonb_build_object('pel', 1, 'kode', 'PD3B-1', 'pernyataan', 'Menentukan beda suatu pola bilangan.'),
      jsonb_build_object('pel', 1, 'kode', 'PD3B-2', 'pernyataan', 'Menentukan suku berikutnya dari suatu pola.')),
    'soal', jsonb_build_array(
      pg_temp.s3b_soal('PRE_TEST', 'PD3B-1', 0.3, 'Beda pola 2, 5, 8, 11 adalah?', 'Kurangkan dua suku berurutan.', 'Suku kedua dikurangi suku pertama.', 3, array['2 ini', '5 ini', '3 ini', '4 ini']),
      pg_temp.s3b_soal('PRE_TEST', 'PD3B-2', 0.4, 'Suku berikutnya dari 4, 8, 12 adalah?', 'Tambahkan bedanya.', 'Cari bedanya dahulu.', 1, array['16 ini', '14 ini', '20 ini', '18 ini']),
      pg_temp.s3b_soal('PRE_TEST', 'PD3B-1', 0.5, 'Beda pola 10, 17, 24, 31 adalah?', 'Kurangkan dua suku berurutan.', 'Suku kedua dikurangi suku pertama.', 4, array['6 ini', '8 ini', '9 ini', '7 ini']),
      pg_temp.s3b_soal('PRE_TEST', 'PD3B-2', 0.6, 'Suku berikutnya dari 1, 6, 11, 16 adalah?', 'Tambahkan bedanya.', 'Cari bedanya dahulu.', 2, array['20 ini', '21 ini', '22 ini', '19 ini']),
      pg_temp.s3b_soal('POST_TEST', 'PD3B-1', 0.4, 'Beda pola 7, 12, 17, 22 adalah?', 'Kurangkan dua suku berurutan.', 'Suku kedua dikurangi suku pertama.', 2, array['4 ok', '5 ok', '6 ok', '7 ok']),
      pg_temp.s3b_soal('POST_TEST', 'PD3B-2', 0.5, 'Suku berikutnya dari 5, 9, 13 adalah?', 'Tambahkan bedanya.', 'Cari bedanya dahulu.', 4, array['16 ok', '15 ok', '18 ok', '17 ok']),
      pg_temp.s3b_soal('POST_TEST', 'PD3B-1', 0.6, 'Beda pola 3, 11, 19, 27 adalah?', 'Kurangkan dua suku berurutan.', 'Suku kedua dikurangi suku pertama.', 1, array['8 ok', '9 ok', '7 ok', '6 ok']),
      pg_temp.s3b_soal('POST_TEST', 'PD3B-2', 0.7, 'Suku berikutnya dari 2, 9, 16 adalah?', 'Tambahkan bedanya.', 'Cari bedanya dahulu.', 3, array['24 ok', '25 ok', '23 ok', '22 ok'])),
    'simpan', 's3b.pd.bab');
  -- the chapter is professional-learning material (BOB-43: material is given only to a place of its own learning_context), and a
  -- course's context is fixed once it is frozen; dunia.bab makes ACADEMIC courses, so while it builds this one chapter a trigger
  -- sets the context as the course is inserted, as create_course(.., 'PROFESSIONAL_DEVELOPMENT') would. Dropped again below.
  create function dunia.s3b_kursus_pd() returns trigger language plpgsql as $f$
  begin new.learning_context := 'PROFESSIONAL_DEVELOPMENT'; return new; end $f$;
  create trigger s3b_kursus_pd before insert on public.courses for each row
    when (new.title = 'Pola Bilangan PD') execute function dunia.s3b_kursus_pd();
  c := dunia.bab(spec);
  drop trigger s3b_kursus_pd on public.courses;
  drop function dunia.s3b_kursus_pd();
  rel := (c ->> 'rilis')::uuid; kursus := (c ->> 'kursus')::uuid;

  -- B. everything below is a product function, called as siklus-admin as PostgREST would (role authenticated, the token's claims)
  perform dunia.sebagai('s3b.admin');
  set local role authenticated;
  perform public.set_school_pass_mark(inst, kursus, 60, 'Batas ketuntasan sekolah (dunia audit S3b)');
  b := public.create_bagian(inst, 'Pengembangan Guru S3b', true);
  t := public.create_tingkat(b, 'Guru S3b', th);
  k := public.create_kelas(t, 'Kelas PD S3b', th);
  perform public.grant_role(guru, 'EDUCATOR', k, now() + interval '1 year');
  inb := public.enrol_for_professional_learning(hod, k);
  la := public.assign_release(rel, k, now() - interval '1 day', now() + interval '180 days');
  reset role;
  perform dunia.sebagai(null);

  perform dunia.simpan('s3b.pd.kursus', kursus::text);
  perform dunia.simpan('s3b.pd.release', rel::text);
  perform dunia.simpan('s3b.pd.kelas', k::text);
  perform dunia.simpan('s3b.pd.peserta_email', 'siklus-kaprodi@synthetic.pintar.test');
  perform dunia.simpan('s3b.pd.penugasan', la::text);
end $$;
