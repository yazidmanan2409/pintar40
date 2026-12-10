-- Ruling 79's audit world, fixture SMP-TERIMA-KANON: applied AFTER dua-sekolah and dua-sekolah-koreksi. The platform grants the corrected canonical release (R2, key
-- ds.r2) to the base world's SMP Sintetis Cendekia, which teaches its OWN chapters to Matematika SMP Kelas 8 (Ayu, class 8A): a school that has its own content AND now
-- receives a canonical chapter of the same subject, stage and grade (the case «the one thing» on the Mengajar home reads). Key: smp.terima (the distribution's id).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare d uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.r2') is null then raise exception 'SMP-TERIMA-KANON: dua-sekolah-koreksi is not loaded (apply both first)'; end if;
  perform dunia.sebagai('pintar.admin1');
  d := public.grant_release_distribution(dunia.ambil('ds.r2')::uuid, dunia.ambil('smp.sekolah')::uuid, 'Distribusi dunia audit (SMP Cendekia menerima bab kanonik, sintetis)');
  perform dunia.sebagai(null);
  perform dunia.simpan('smp.terima', d::text);
  raise notice 'dunia: SMP-TERIMA-KANON: the corrected canonical chapter granted to SMP Sintetis Cendekia';
end $$;
