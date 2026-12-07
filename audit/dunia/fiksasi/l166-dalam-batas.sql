-- Ruling 79's audit world (track 3c), fixture L166-dalam-batas (AR-C, L-166: the owner's ruling 07:43Z via Bob, «retakes
-- within the limit without approval until passing; no voluntary retake after a pass»): a per-journey fixture, applied
-- to the world already loaded (muat.sh --fiksasi l166-dalam-batas), never part of the shared world.
--   W14's chapter (w14.bab, published, attempt limit 2 on its definition) gains ONE new learner in 9A at the bootstrap,
--   Wahyu Saputra (l166.murid), by email, activated. He sits the Pemetaan Awal, then the Uji Penguasaan with every
--   question wrong: «Belum lulus», 1 of 2 attempts used, no request and no approval anywhere. Under L-166 his second
--   attempt is his to start, on every surface, with no approval.
--   Everything through the product's own functions (start_learning_session, record_answer, finish), as in part 13.
--   NOTHING IS WRITTEN PAST A GUARD. Captures labelled «keadaan fiksasi: murid belum lulus, 1 dari 2 kesempatan
--   (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare w jsonb := dunia.ambil('w14.bab')::jsonb; s uuid; r record; batas int; dipakai int; orang uuid;
begin
  perform dunia.jaga();
  orang := dunia.murid_email('l166.murid', 'wahyu.saputra.l166@dunia.pintar.test', 'Sintetis-WahyuS-93!', 'Wahyu Saputra',
                             'boot.sekolah', 'boot.ta', 'boot.prog', array['boot.ang', 'boot.kelas9a'], 'w14.admin', true);
  perform dunia.duduk('l166.murid', (w ->> 'pa')::uuid);
  s := dunia.duduk('l166.murid', (w ->> 'up')::uuid,
                   array['Berapakah 7 × 8?', 'Berapakah 6 × 5?', 'Berapakah 9 × 3?', 'Berapakah 4 × 8?', 'Berapakah 5 × 7?', 'Berapakah 8 × 2?']);
  perform dunia.simpan('l166.sesi', s::text);
  -- the state's own checks
  select mastery into r from public.assessment_results where session_id = s and supersedes_result_id is null;
  if r.mastery is null or r.mastery >= 0.5 then raise exception 'L166-dalam-batas: the Uji Penguasaan is not below the target (mastery %)', r.mastery; end if;
  select d.attempt_limit into batas from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id
   where aa.id = (w ->> 'up')::uuid;
  dipakai := public.percobaan_terpakai(orang, (w ->> 'up')::uuid);
  if batas is distinct from 2 or dipakai is distinct from 1 then
    raise exception 'L166-dalam-batas: not 1 of 2 attempts used (% of %)', dipakai, batas;
  end if;
  raise notice 'dunia: L166-dalam-batas (Wahyu Saputra in 9A: Uji Penguasaan below the target, 1 of 2 attempts used)';
end $$;
