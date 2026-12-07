-- Ruling 79's audit world (track 3c), fixture J3-pemetaan-campur (AR-C row 5, C-5 + L-59: Second Eye 20:49Z, for
-- Daisy's captures): a per-journey fixture, applied to the world already loaded (muat.sh --fiksasi j3-pemetaan-campur),
-- never part of the shared world.
--   Every Pemetaan Awal in the world is answered all-correct, so every Pemetaan Awal card is KUAT, and row 5 hides
--   KUAT beside a certifying result: no capture can show the mixed view. This adds ONE new learner to J3's class
--   «8K (dunia)» at the bootstrap: Dimas Pratama (j3.murid_campur), by email, activated.
--     - Pemetaan Awal: 1 of 3 right. CDK8-1 is right (KUAT); CDK8-2 «Berapakah x jika x + 5 = 12?» and CDK8-3
--       «Umur Rani …» are wrong (not KUAT).
--     - Uji Penguasaan: all 6 right, the must-be-right one included: a CERTIFYING «Lulus.» (OFFICIAL evidence), the
--       opposite of Sinta's certifying «Belum lulus.» on the same chapter.
--   Everything goes through the product's own functions (start_learning_session, record_answer, finish), as in part
--   13. NOTHING IS WRITTEN PAST A GUARD: no trigger is disabled. Captures labelled «keadaan fiksasi: murid tambahan
--   dengan Pemetaan Awal campuran (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare j3 jsonb := dunia.ambil('j3.bab')::jsonb; s_pa uuid; s_up uuid; r record;
begin
  perform dunia.jaga();
  perform dunia.murid_email('j3.murid_campur', 'dimas.pratama.campur@dunia.pintar.test', 'Sintetis-DimasC-91!', 'Dimas Pratama',
                            'boot.sekolah', 'boot.ta', 'boot.prog', array['j23.ang', 'j3.kelas'], 'w14.admin', true);
  s_pa := dunia.duduk('j3.murid_campur', (j3 ->> 'pa')::uuid,
                      array['Berapakah x jika x + 5 = 12?',
                            'Umur Rani 3 tahun lebih tua dari Sita yang berumur s tahun. Umur Rani 15 tahun. Persamaannya?']);
  s_up := dunia.duduk('j3.murid_campur', (j3 ->> 'up')::uuid);
  perform dunia.simpan('j3.sesi_campur_pa', s_pa::text);
  perform dunia.simpan('j3.sesi_campur', s_up::text);
  -- the state's own checks
  if public.effective_evidence_class(s_up) <> 'OFFICIAL' then raise exception 'J3-campur: the Uji Penguasaan is not OFFICIAL'; end if;
  select mastery, safety_gate_passed into r from public.assessment_results where session_id = s_up and supersedes_result_id is null;
  if r.mastery is distinct from 1 or r.safety_gate_passed is distinct from true then
    raise exception 'J3-campur: the Uji Penguasaan is not 6 of 6 with the gate passed (mastery %, gate %)', r.mastery, r.safety_gate_passed;
  end if;
  select mastery into r from public.assessment_results where session_id = s_pa and supersedes_result_id is null;
  if r.mastery is null or r.mastery >= 0.5 then raise exception 'J3-campur: the Pemetaan Awal is not 1 of 3 (mastery %)', r.mastery; end if;
  raise notice 'dunia: J3-pemetaan-campur (Dimas Pratama in 8K: Pemetaan Awal 1 of 3, Uji Penguasaan 6 of 6, certifying)';
end $$;
