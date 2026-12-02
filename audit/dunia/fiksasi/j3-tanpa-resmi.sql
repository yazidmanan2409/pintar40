-- Ruling 79's audit world (track 3c), fixture J3-tanpa-resmi (AR-C row 5b, TANPA_HASIL_RESMI: Bob 01:39Z, Daisy's
-- recapture): a per-journey fixture, applied to the world already loaded (muat.sh --fiksasi j3-tanpa-resmi), never part
-- of the shared world.
--   A NEW learner in J3's 8K at the bootstrap, Putri Anjani (j3.murid_pratinjau), sits the chapter's Pemetaan Awal and
--   Uji Penguasaan (all right) with the PREVIEW evidence context set (app.evidence_context = 'preview'): the class
--   derive_evidence_class gives her sittings is PREVIEW, outside official_sessions, in a school that is NOT is_synthetic
--   (the bootstrap tenant): row 5b's TANPA_HASIL_RESMI (Sharon's scope ruling (a)).
--   Through the product's own functions (start_learning_session, record_answer, finish); the evidence class only ever
--   moves down (evidence_class_min), so no guard is disabled. A preview context on a learner's own sitting is a
--   fixture-only way to reach the state. Captures labelled «keadaan fiksasi: pengerjaan pratinjau, bukan bukti resmi (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare j3 jsonb := dunia.ambil('j3.bab')::jsonb; s_pa uuid; s_up uuid;
begin
  perform dunia.jaga();
  if (select i.is_synthetic from public.institutions i where i.id = dunia.ambil('boot.sekolah')::uuid) then
    raise exception 'J3-tanpa-resmi: the bootstrap school is synthetic, so the state cannot arise there';
  end if;
  perform dunia.murid_email('j3.murid_pratinjau', 'putri.anjani.pratinjau@dunia.pintar.test', 'Sintetis-PutriP-92!', 'Putri Anjani',
                            'boot.sekolah', 'boot.ta', 'boot.prog', array['j23.ang', 'j3.kelas'], 'w14.admin', true);
  perform set_config('app.evidence_context', 'preview', true);
  s_pa := dunia.duduk('j3.murid_pratinjau', (j3 ->> 'pa')::uuid);
  s_up := dunia.duduk('j3.murid_pratinjau', (j3 ->> 'up')::uuid);
  perform set_config('app.evidence_context', '', true);
  perform dunia.simpan('j3.sesi_pratinjau', s_up::text);
  if public.effective_evidence_class(s_up) <> 'PREVIEW' then
    raise exception 'J3-tanpa-resmi: the sitting is % (not PREVIEW)', public.effective_evidence_class(s_up);
  end if;
  if exists (select 1 from public.official_sessions o where o.id = s_up) then raise exception 'J3-tanpa-resmi: the sitting is official'; end if;
  raise notice 'dunia: J3-tanpa-resmi (Putri Anjani in 8K: a PREVIEW sitting in a school that is not synthetic)';
end $$;
