-- S2b preparation (Z-UX): fixture S2B-pendataan, applied to the BASE world (it holds W16: SMP Sintetis Flamboyan (A, code FLB, four numbers issued) and Kenari (B, code KNR, none issued)), never part of the shared world.
--   One preparation job at Flamboyan, opened and checked the way the intake does (import_open, then import_validate) by Flamboyan's administrator (w16a.admin): seven invented rows whose
--   names and numbers make the screen show what S2b's walks need: two rows with the same name and no number (a pair to decide: «Sama» / «Berbeda»), two with the same number,
--   one with a bad date, one with no name. Nothing is provisioned (the job stays DRAFT; nothing is confirmed): the confirm and pilot-check forms are walked on it, a refusal there is the
--   state's. Kenari's code stays changeable for the school-code form (F1), no fixture needed: w16b.admin.
--   Every act through the product's own function, as its actor; NOTHING IS WRITTEN PAST A GUARD. Keys: s2b.pekerjaan (the job id), s2b.sekolah (Flamboyan's id).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare a uuid; j uuid; n int; rows jsonb;
begin
  perform dunia.jaga();
  if dunia.ambil('w16.transfer') is null then raise exception 'S2B-pendataan: the W16 world is not loaded'; end if;
  a := dunia.ambil('w16a.sekolah')::uuid;
  rows := jsonb_build_array(
    jsonb_build_object('display_name', 'Citra Sintetis S2b', 'node_id', a, 'role', 'STUDENT'),
    jsonb_build_object('display_name', 'Citra Sintetis S2b', 'node_id', a, 'role', 'STUDENT'),
    jsonb_build_object('display_name', 'Dewi Sintetis S2b', 'node_id', a, 'role', 'STUDENT', 'nis', 'S2B-0001'),
    jsonb_build_object('display_name', 'Eko Sintetis S2b', 'node_id', a, 'role', 'STUDENT', 'nis', 'S2B-0001'),
    jsonb_build_object('display_name', 'Fajar Sintetis S2b', 'node_id', a, 'role', 'STUDENT', 'lahir', '2019-02-30'),
    jsonb_build_object('display_name', '', 'node_id', a, 'role', 'STUDENT'),
    jsonb_build_object('display_name', 'Gita Sintetis S2b', 'node_id', a, 'role', 'STUDENT'));
  perform dunia.sebagai('w16a.admin');
  j := public.import_open(a, rows);
  perform public.import_validate(j);
  perform dunia.sebagai(null);
  select row_count into n from public.import_jobs where id = j;
  if n <> 7 then raise exception 'S2B-pendataan: the job holds % rows, not 7', n; end if;
  perform dunia.simpan('s2b.pekerjaan', j::text);
  perform dunia.simpan('s2b.sekolah', a::text);
  raise notice 'dunia: S2B-pendataan (a DRAFT preparation job of seven rows at Flamboyan: a pair by name, a number twice, a bad date, a missing name)';
end $$;
