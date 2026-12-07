-- Ruling 79's audit world (track 3c), fixture ARD-keputusan (AR-D; Bob 7 Dec 06:06Z: each anchor AR-D links to needs a
-- reader whose count for that kind is non-zero): a per-journey fixture, applied AFTER ard-integritas (muat.sh --fiksasi
-- ard-integritas, then --fiksasi ard-keputusan), never part of the shared world.
--   ard-integritas leaves one undecided integrity observation on Galih's sitting, waiting for SMP Cendekia's head of
--   department (smp.wakasek, CAN_REVIEW_INTEGRITY). Here that reviewer REFERS it to management (refer_integrity_signal,
--   the product's own function, as smp.wakasek): the product raises a management decision (INTEGRITY_REFERRAL,
--   AWAITING_REVIEW), raised by the reviewer, so for the head of school (smp.kepala, who holds management scope over 8A)
--   it is one «keputusan» row, while the referrer's own count excludes it (CR-76).
--   Every act through the product's own functions, as its actor. NOTHING IS WRITTEN PAST A GUARD. Captures labelled
--   «keadaan fiksasi: satu keputusan manajemen menunggu kepala sekolah (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('w9.sesi')::uuid; sig uuid; d uuid; n int; r int;
begin
  perform dunia.jaga();
  select g.id into sig from public.integrity_signals g where g.session_id = s and not public.integrity_signal_decided(g.id) limit 1;
  if sig is null then raise exception 'ARD-keputusan: no undecided integrity signal on Galih''s sitting: apply ard-integritas first'; end if;
  perform dunia.sebagai('smp.wakasek');
  d := public.refer_integrity_signal(sig, 'Sintetis: dirujuk ke pimpinan sekolah (dunia audit AR-D).');
  perform dunia.sebagai(null);
  select count(*) into n from public.management_decisions m where m.state <> 'DECIDED';
  if n <> 1 then raise exception 'ARD-keputusan: % undecided management decision(s), not 1', n; end if;
  -- the head of school's reading holds the row; the referrer's own does not
  perform dunia.sebagai('smp.kepala');
  select coalesce(sum(x.n), 0) into r from public.menunggu_saya() x where x.jenis = 'keputusan';
  perform dunia.sebagai(null);
  if r <> 1 then raise exception 'ARD-keputusan: smp.kepala reads % keputusan row(s), not 1', r; end if;
  perform dunia.simpan('ard.keputusan', d::text);
  raise notice 'dunia: ARD-keputusan (the integrity observation referred to management: one decision waits for the head of school)';
end $$;
