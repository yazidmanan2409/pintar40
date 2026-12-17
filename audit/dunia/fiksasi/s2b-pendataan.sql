-- S2b preparation (Z-UX): fixture S2B-pendataan, applied to the BASE world (it holds W16: SMP Sintetis Flamboyan (A, code FLB, four numbers issued) and Kenari (B, code KNR, none issued)), never part of the shared world.
--   One preparation job at Flamboyan, opened and checked the way the intake does (import_open, then import_validate) by Flamboyan's administrator (w16a.admin): two jobs of invented rows whose
--   names and numbers make the screen show what S2b's walks need: two rows with the same name and no number (a pair to decide: «Sama» / «Berbeda»), two with the same number,
--   one with a bad date, one with no name. Nothing is provisioned (the job stays DRAFT; nothing is confirmed): the confirm and pilot-check forms are walked on it, a refusal there is the
--   state's. Kenari's code stays changeable for the school-code form (F1), no fixture needed: w16b.admin.
--   Every act through the product's own function, as its actor; NOTHING IS WRITTEN PAST A GUARD. Keys: s2b.pekerjaan (the job id), s2b.sekolah (Flamboyan's id).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare a uuid; kl uuid; j uuid; n int; rows jsonb;
begin
  perform dunia.jaga();
  if dunia.ambil('w16.transfer') is null then raise exception 'S2B-pendataan: the W16 world is not loaded'; end if;
  a := dunia.ambil('w16a.sekolah')::uuid; kl := dunia.ambil('w16a.kelas')::uuid;
  -- the rows sit in Flamboyan's class (a student is placed in an active Kelas or Tingkat)
  -- job 1 (the older): rows that need correcting: a number twice, a bad date, a missing name (the intake says nothing is recorded until every row reads)
  rows := jsonb_build_array(
    jsonb_build_object('display_name', 'Dewi Sintetis S2b', 'node_id', kl, 'role', 'STUDENT', 'nis', 'S2B-0001'),
    jsonb_build_object('display_name', 'Eko Sintetis S2b', 'node_id', kl, 'role', 'STUDENT', 'nis', 'S2B-0001'),
    jsonb_build_object('display_name', 'Fajar Sintetis S2b', 'node_id', kl, 'role', 'STUDENT', 'lahir', '2019-02-30'),
    jsonb_build_object('display_name', '', 'node_id', kl, 'role', 'STUDENT'));
  perform dunia.sebagai('w16a.admin');
  j := public.import_open(a, rows);
  perform public.import_validate(j);
  perform dunia.simpan('s2b.pekerjaan_salah', j::text);
  -- job 2 (the latest): rows that read: two of the same name, one with a birth date and one without (the intake cannot tell them apart: a pair to decide); a name with a digit in it (to be confirmed as right) («Sama» / «Berbeda»)
  rows := jsonb_build_array(
    jsonb_build_object('display_name', 'Citra Sintetis Dua', 'node_id', kl, 'role', 'STUDENT', 'lahir', '2019-03-14'),
    jsonb_build_object('display_name', 'Citra Sintetis Dua', 'node_id', kl, 'role', 'STUDENT'),
    jsonb_build_object('display_name', 'Gita Sintetis S2b', 'node_id', kl, 'role', 'STUDENT'));
  j := public.import_open(a, rows);
  perform public.import_validate(j);
  perform dunia.sebagai(null);
  select row_count into n from public.import_jobs where id = j;
  if n <> 3 then raise exception 'S2B-pendataan: the job holds % rows, not 3', n; end if;
  perform dunia.simpan('s2b.pekerjaan', j::text);
  perform dunia.simpan('s2b.sekolah', a::text);
  raise notice 'dunia: S2B-pendataan (two DRAFT preparation jobs at Flamboyan: one to correct (a number twice, a bad date, a missing name), the latest with a pair by name and a name to confirm)';
end $$;
