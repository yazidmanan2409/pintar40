-- Ruling 79's audit world, fixture S1-pindah (S1-r1, Z-UX, 16 Dec): a per-journey fixture applied after the base world (muat.sh --fiksasi s1-pindah). The harness's hand exactly as dunia.bab publishes a release
-- (status steps by the actors of record), nothing written past a guard. It gives the course of chapter «Deret Bilangan Satu» (kc3.bab_f, bootstrap tenant, classes 8N1 and 8N2 given release 1.0.0; apply AFTER kc3-kisi) a SECOND published release 1.1.0,
-- so that release_move_options(assignment) has a target and «Pindahkan» on /studio/paket/<course> (w14.admin) has something to choose; a refusal of the form can then be about the target chosen (R1).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w jsonb; kursus uuid; inst uuid; rel uuid; k text; p_penulis uuid; p_peninjau uuid; n int;
begin
  perform dunia.jaga();
  if dunia.ambil('kc3.bab_f') is null then raise exception 'S1-pindah: kc3-kisi is not loaded'; end if;
  w := dunia.ambil('kc3.bab_f')::jsonb; kursus := (w ->> 'kursus')::uuid; inst := dunia.ambil('boot.sekolah')::uuid;
  p_penulis := (dunia.ambil('w18.guru')::jsonb ->> 'person')::uuid; p_peninjau := (dunia.ambil('w18.kaprodi')::jsonb ->> 'person')::uuid;
  insert into public.plp_releases (institution_id, course_id, version_label, author_person_id) values (inst, kursus, '1.1.0', p_penulis) returning id into rel;
  foreach k in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop
    update public.plp_releases set status = k::public.content_status where id = rel;
  end loop;
  perform dunia.sebagai('w18.kaprodi');
  update public.plp_releases set status = 'APPROVED', reviewed_by_person_id = p_peninjau where id = rel;
  update public.plp_releases set status = 'FROZEN' where id = rel;
  perform dunia.sebagai('w14.admin');
  update public.plp_releases set status = 'PUBLISHED' where id = rel;
  perform dunia.sebagai(null);
  select count(*) into n from public.plp_releases where course_id = kursus and status = 'PUBLISHED';
  if n < 2 then raise exception 'S1-pindah: want two published releases, got %', n; end if;
  perform dunia.simpan('s1.rilis_kedua', rel::text);
  raise notice 'dunia: S1-pindah (course % has % published releases)', kursus, n;
end $$;
