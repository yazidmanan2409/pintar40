-- S2b preparation (Z-UX): fixture S2B-keputusan-bootstrap, applied AFTER s1-terbuka (it leaves open Uji Penguasaan sittings of Bootstrap learners, keys s1.t01 to s1.t03), never part of the shared world.
--   The same chain ard-integritas and ard-keputusan make at SMP Cendekia, here at PINTAR Bootstrap, so a management decision exists in ANOTHER SCHOOL than SMP Cendekia's: the learner of an open sitting asks from a
--   second session to continue (minta_izin_lanjut); the class's teacher allows it (izinkan_lanjut); the learner continues there (lanjutkan_di_sini), which records a RECONNECT integrity signal; a head of department
--   refers it to management (refer_integrity_signal), which raises a decision for the head of school (w18.dekan). Which teacher and which head of department stand over the sitting is found by trying the world's
--   candidates in turn (the first the product accepts). It serves Sharon's S2B-F3: a decision of ANOTHER school pressed from SMP Cendekia's card must look exactly like a nonexistent id and a decided one.
--   Every act through the product's own function, as its actor; NOTHING IS WRITTEN PAST A GUARD. Keys: s2b.bs_sesi, s2b.bs_keputusan.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid; u text; sig uuid; d uuid; k text; ok boolean; n int;
  kedua constant text := 'dunia-sesi-kedua:';
begin
  perform dunia.jaga();
  s := (select a.id from public.assessment_sessions a where a.finalized_at is null and a.mode = 'POST_TEST'
          and a.institution_id = (select id from public.institutions where name like 'PINTAR Boot%') order by a.id limit 1);
  if s is null then raise exception 'S2B-keputusan-bootstrap: no open sitting at Bootstrap: apply s1-terbuka first'; end if;
  select (f.v::jsonb ->> 'auth') into u from dunia.fakta f where f.v like '{%' and (f.v::jsonb ->> 'person')::uuid = (select person_id from public.assessment_sessions where id = s) limit 1;
  if u is null then raise exception 'S2B-keputusan-bootstrap: the sitting''s learner has no world key'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated', 'session_id', md5(kedua || u)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', u, true);
  perform public.minta_izin_lanjut(s);
  ok := false;
  foreach k in array array['w14.guru', 'w18.guru', 'j2.guru', 'j3.guru'] loop
    exit when ok;
    begin
      perform dunia.sebagai(k);
      perform public.izinkan_lanjut(s, 'Sintetis: perangkat murid diganti (dunia audit S2b).');
      ok := true;
    exception when others then ok := false; end;
  end loop;
  if not ok then raise exception 'S2B-keputusan-bootstrap: no teacher of the world may allow this sitting'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated', 'session_id', md5(kedua || u)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', u, true);
  perform public.lanjutkan_di_sini(s);
  perform dunia.sebagai(null);
  select g.id into sig from public.integrity_signals g where g.session_id = s and not public.integrity_signal_decided(g.id) limit 1;
  if sig is null then raise exception 'S2B-keputusan-bootstrap: no undecided integrity signal on the sitting'; end if;
  ok := false;
  foreach k in array array['w14.kaprodi', 'w18.kaprodi'] loop
    exit when ok;
    begin
      perform dunia.sebagai(k);
      d := public.refer_integrity_signal(sig, 'Sintetis: dirujuk ke pimpinan sekolah (dunia audit S2b).');
      ok := true;
    exception when others then ok := false; end;
  end loop;
  perform dunia.sebagai(null);
  if not ok then raise exception 'S2B-keputusan-bootstrap: no head of department of the world may refer the signal'; end if;
  perform dunia.sebagai('w18.dekan');
  select coalesce(sum(x.n), 0) into n from public.menunggu_saya() x where x.jenis = 'keputusan';
  perform dunia.sebagai(null);
  if n < 1 then raise exception 'S2B-keputusan-bootstrap: w18.dekan reads % keputusan row(s)', n; end if;
  perform dunia.simpan('s2b.bs_sesi', s::text);
  perform dunia.simpan('s2b.bs_keputusan', d::text);
  raise notice 'dunia: S2B-keputusan-bootstrap (a RECONNECT observation at Bootstrap referred to management: a decision waits for the head of school)';
end $$;
