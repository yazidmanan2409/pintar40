-- Ruling 79's audit world (track 3c), fixture J3-disisihkan (AR-C row 5b, TIDAK_DIHITUNG: Bob 01:39Z, Daisy's recapture):
-- a per-journey fixture, applied to the world already loaded (muat.sh --fiksasi j3-disisihkan), never part of the shared
-- world.
--   Sinta's certifying Uji Penguasaan (j3.sesi, «Belum lulus.») is SET ASIDE by an integrity review: Made Wirawan
--   (w14.kaprodi, head of department, CAN_REVIEW_INTEGRITY over 8K) files an override OFFICIAL -> SYNTHETIC, the row
--   an integrity review writes (evidence_class_overrides, L-134). To Sinta and her teacher the sitting then reads «not
--   countable» (sesi_disisihkan_bagi_saya), with no reason, reviewer or review named: row 5b's TIDAK_DIHITUNG.
--   THROUGH THE PRODUCT'S OWN WRITE PATH (the insert its RLS and enforce_evidence_override admit for that reviewer); no
--   guard is disabled. The integrity signal and its review record are not created: only the override the screens read.
--   Captures labelled «keadaan fiksasi: pengerjaan disisihkan oleh tinjauan integritas (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('j3.sesi')::uuid; v public.evidence_class;
begin
  perform dunia.jaga();
  perform dunia.sebagai('w14.kaprodi');
  insert into public.evidence_class_overrides (session_id, to_class, reason)
  values (s, 'SYNTHETIC', 'Sintetis: tinjauan integritas dunia audit (fiksasi j3-disisihkan).');
  perform dunia.sebagai(null);
  v := public.effective_evidence_class(s);
  if v <> 'SYNTHETIC' then raise exception 'J3-disisihkan: the sitting reads % after the override', v; end if;
  raise notice 'dunia: J3-disisihkan (Sinta''s certifying sitting set aside by an integrity review)';
end $$;
