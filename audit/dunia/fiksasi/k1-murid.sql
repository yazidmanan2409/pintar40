-- AR-F/G/H K1 (the «kamu» register): six synthetic learners for the before/after walk, agreed with Second Eye (15 Dec). Applied after the base world.
-- The rule (Daisy, fbb8ef4b, owner's affirmative-evidence rule): «kamu» only when the school's name, or the learner's own Tingkat name, carries an SD word, neither carries a contrary word, and every placement
-- parses to grade 1-6. Keys: k1.sd (kamu) · k1.sek, k1.smp, k1.sdsmp, k1.dua (Anda) · k1.kartu (a class card with no enrolment: Anda).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid; ang8 uuid; k8 uuid; ta uuid; prog uuid; p uuid; u uuid;
begin
  perform dunia.jaga();
  -- 1 SD: «SD …», Kelas 5  → kamu
  s := dunia.sekolah('k1sd', 'SD Sintetis Cendana', 'dunia-sd-cendana', 'CDN', 'Asia/Jakarta', 'Sekolah Dasar', 'Kelas 5', '5A');
  perform dunia.staf('k1sd.admin', 'admin.cendana@dunia.pintar.test', 'Sintetis-CendanaAdmin-71!', 'Wati Handayani', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.sd', 'murid.sd@dunia.pintar.test', 'Sintetis-K1Sd-72!', 'Bima Kurniawan', 'k1sd.sekolah', 'k1sd.ta', 'k1sd.prog', array['k1sd.ang', 'k1sd.kelas'], 'k1sd.admin', true);
  -- 5 two disagreeing placements: the same SD school's Kelas 5 AND a Kelas 8 (a synthetic contradiction) → Anda
  ta := dunia.ambil('k1sd.ta')::uuid; prog := dunia.ambil('k1sd.prog')::uuid;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, prog, 'COHORT', 'Kelas 8 — ' || dunia.ta_nama(), ta) returning id into ang8;
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (s, ang8, 'CLASS', '8A', ta) returning id into k8;
  insert into public.classes (node_id, subject, status) values (k8, 'Matematika', 'ACTIVE');
  perform dunia.simpan('k1sd.ang8', ang8::text); perform dunia.simpan('k1sd.kelas8', k8::text);
  perform dunia.murid_email('k1.dua', 'murid.dua@dunia.pintar.test', 'Sintetis-K1Dua-73!', 'Citra Anggraini', 'k1sd.sekolah', 'k1sd.ta', 'k1sd.prog', array['k1sd.ang', 'k1sd.kelas', 'k1sd.ang8', 'k1sd.kelas8'], 'k1sd.admin', true);
  -- 2 «Sekolah …», Kelas 5, no SD word → Anda
  s := dunia.sekolah('k1sek', 'Sekolah Sintetis Harapan', 'dunia-sekolah-harapan', 'HRP', 'Asia/Jakarta', 'Sekolah', 'Kelas 5', '5A');
  perform dunia.staf('k1sek.admin', 'admin.harapan@dunia.pintar.test', 'Sintetis-HarapanAdmin-74!', 'Dedi Setiawan', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.sek', 'murid.sek@dunia.pintar.test', 'Sintetis-K1Sek-75!', 'Dewi Pertiwi', 'k1sek.sekolah', 'k1sek.ta', 'k1sek.prog', array['k1sek.ang', 'k1sek.kelas'], 'k1sek.admin', true);
  -- 3 «SMP …», Kelas 2 → Anda
  s := dunia.sekolah('k1smp', 'SMP Sintetis Mawar', 'dunia-smp-mawar', 'MWR', 'Asia/Jakarta', 'SMP', 'Kelas 2', '2A');
  perform dunia.staf('k1smp.admin', 'admin.mawar@dunia.pintar.test', 'Sintetis-MawarAdmin-76!', 'Eko Prasetyo', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.smp', 'murid.smp@dunia.pintar.test', 'Sintetis-K1Smp-77!', 'Fajar Nugraha', 'k1smp.sekolah', 'k1smp.ta', 'k1smp.prog', array['k1smp.ang', 'k1smp.kelas'], 'k1smp.admin', true);
  -- 4 «SD-SMP …» (both words), Kelas 5 → Anda
  s := dunia.sekolah('k1sdsmp', 'SD-SMP Sintetis Bersatu', 'dunia-sdsmp-bersatu', 'BST', 'Asia/Jakarta', 'SD-SMP', 'Kelas 5', '5A');
  perform dunia.staf('k1sdsmp.admin', 'admin.bersatu@dunia.pintar.test', 'Sintetis-BersatuAdmin-78!', 'Gita Permata', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.sdsmp', 'murid.sdsmp@dunia.pintar.test', 'Sintetis-K1Sdsmp-79!', 'Hadi Wijaya', 'k1sdsmp.sekolah', 'k1sdsmp.ta', 'k1sdsmp.prog', array['k1sdsmp.ang', 'k1sdsmp.kelas'], 'k1sdsmp.admin', true);
  -- 7 K1-r4's matching cases: a LOWERCASE primary abbreviation (does not match) → Anda; an SD school with a contrary word in lowercase («smp») → Anda
  s := dunia.sekolah('k1sdk', 'sd Sintetis Pelita', 'dunia-sd-pelita', 'PLT', 'Asia/Jakarta', 'Sekolah Dasar', 'Kelas 5', '5A');
  perform dunia.staf('k1sdk.admin', 'admin.pelita@dunia.pintar.test', 'Sintetis-PelitaAdmin-81!', 'Joko Santoso', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.sdkecil', 'murid.sdkecil@dunia.pintar.test', 'Sintetis-K1Sdk-82!', 'Kiki Amelia', 'k1sdk.sekolah', 'k1sdk.ta', 'k1sdk.prog', array['k1sdk.ang', 'k1sdk.kelas'], 'k1sdk.admin', true);
  s := dunia.sekolah('k1sdl', 'SD Sintetis smp Nusantara', 'dunia-sd-nusantara', 'NSN', 'Asia/Jakarta', 'Sekolah Dasar', 'Kelas 5', '5A');
  perform dunia.staf('k1sdl.admin', 'admin.nusantara@dunia.pintar.test', 'Sintetis-NusantaraAdmin-83!', 'Lukman Hakim', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.sdlawan', 'murid.sdlawan@dunia.pintar.test', 'Sintetis-K1Sdl-84!', 'Mira Safitri', 'k1sdl.sekolah', 'k1sdl.ta', 'k1sdl.prog', array['k1sdl.ang', 'k1sdl.kelas'], 'k1sdl.admin', true);
  -- 8 Bob's «Kelas 1» case (16 Dec 01:03Z), as the journey's S7 builds it: an «SD Sintetis …» school whose COHORT is named exactly «Kelas 1» (no «— TA» suffix) with a CLASS «Kelas 1A» under it → kamu
  s := dunia.sekolah('k1sd1', 'SD Sintetis Kenanga', 'dunia-sd-kenanga', 'KNG', 'Asia/Jakarta', 'Sekolah Dasar', 'Kelas 1', 'Kelas 1A');
  update public.org_nodes set name = 'Kelas 1' where id = dunia.ambil('k1sd1.ang')::uuid;
  perform dunia.staf('k1sd1.admin', 'admin.kenanga@dunia.pintar.test', 'Sintetis-KenangaAdmin-85!', 'Nina Kartika', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.kelas1', 'murid.kelas1@dunia.pintar.test', 'Sintetis-K1Kelas1-86!', 'Oki Firmansyah', 'k1sd1.sekolah', 'k1sd1.ta', 'k1sd1.prog', array['k1sd1.ang', 'k1sd1.kelas'], 'k1sd1.admin', true);
  -- 9 Daisy's «Kelas 7» case (16 Dec 01:08Z): an «SMP Sintetis …» school whose COHORT is named exactly «Kelas 7» (no «— TA» suffix), CLASS «Kelas 7A» → Anda, and its own tour
  s := dunia.sekolah('k1smp7', 'SMP Sintetis Teratai', 'dunia-smp-teratai', 'TRT', 'Asia/Jakarta', 'SMP', 'Kelas 7', 'Kelas 7A');
  update public.org_nodes set name = 'Kelas 7' where id = dunia.ambil('k1smp7.ang')::uuid;
  perform dunia.staf('k1smp7.admin', 'admin.teratai@dunia.pintar.test', 'Sintetis-TerataiAdmin-87!', 'Putri Anggun', 'INSTITUTION_ADMIN', s);
  perform dunia.murid_email('k1.smp7', 'murid.smp7@dunia.pintar.test', 'Sintetis-K1Smp7-88!', 'Rina Maharani', 'k1smp7.sekolah', 'k1smp7.ta', 'k1smp7.prog', array['k1smp7.ang', 'k1smp7.kelas'], 'k1smp7.admin', true);
  -- 6 a class card with no enrolment → Anda
  insert into public.persons (display_name) values ('Indra Kartu Tanpa Kelas') returning id into p;
  perform dunia.sebagai('k1sd.admin');
  perform public.issue_institutional_id(p, dunia.ambil('k1sd.sekolah')::uuid);
  perform public.authorize_account_activation(p, 'CLASSROOM_CARD', dunia.kartu_email('9100000001'), '9100000001');
  perform dunia.sebagai(null);
  u := dunia.auth_kartu('9100000001', '482915', 'Indra Kartu Tanpa Kelas');
  update public.account_setup set state = 'COMPLETE', completed_at = now(), password_set_at = now(), name_confirmed_at = now()
   where account_id = (select id from public.accounts where auth_user_id = u);
  perform dunia.simpan('k1.kartu', jsonb_build_object('nama', 'Indra Kartu Tanpa Kelas', 'kartu', '9100000001', 'pin', '482915', 'person', p)::text);
  raise notice 'dunia: K1: ten learners (SD, Sekolah, SMP, SD-SMP, two placements, a card with no enrolment, lowercase «sd», SD with a lowercase «smp»)';
end $$;
