-- Ruling 79's audit world (track 3c), fixture ARD-integritas (AR-D kind F, an integrity observation waiting for its
-- reviewer; Bob 06:58Z «prepare, don't wire in yet»; Daisy ARD-KATA 1281d695 menunggu.integritas; ARD-DESIGN §8 (b):
-- counted on boleh_atas_sesi(CAN_REVIEW_INTEGRITY) only, never with a reason, L-134): a per-journey fixture, applied
-- to the world already loaded (muat.sh --fiksasi ard-integritas), never part of the shared world. On a fresh world.
--   The observation is made the way the product makes one: Galih (w9.murid) asks from a second session of his own to
--   continue his open Uji Penguasaan (minta_izin_lanjut); 8A's teacher (smp.guru8a) allows it (izinkan_lanjut, with a
--   reason); Galih continues on that second session (lanjutkan_di_sini), which records a RECONNECT integrity signal on
--   the sitting. Nobody reviews it: it waits for SMP Cendekia's head of department, Lestari Handayani (smp.wakasek,
--   CAN_REVIEW_INTEGRITY). Every act through the product's own function, as its actor; NOTHING IS WRITTEN PAST A GUARD.
--   Captures labelled «keadaan fiksasi: satu catatan integritas menunggu tinjauan (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare u text; s uuid := dunia.ambil('w9.sesi')::uuid; n int;
  kedua constant text := 'dunia-sesi-kedua:';
begin
  perform dunia.jaga();
  u := (dunia.ambil('w9.murid'))::jsonb ->> 'auth';
  -- Galih, on his second session, asks
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated',
    'session_id', md5(kedua || u)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', u, true);
  perform public.minta_izin_lanjut(s);
  -- his teacher allows it
  perform dunia.sebagai('smp.guru8a');
  perform public.izinkan_lanjut(s, 'Sintetis: perangkat murid diganti (dunia audit AR-D).');
  -- Galih continues there: the product records the observation
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated',
    'session_id', md5(kedua || u)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', u, true);
  perform public.lanjutkan_di_sini(s);
  perform dunia.sebagai(null);
  select count(*) into n from public.integrity_signals g where g.session_id = s and not public.integrity_signal_decided(g.id);
  if n <> 1 then raise exception 'ARD-integritas: % undecided integrity signal(s) on Galih''s sitting, not 1', n; end if;
  perform dunia.simpan('ard.sesi_integritas', s::text);
  raise notice 'dunia: ARD-integritas (one RECONNECT observation on Galih''s sitting, waiting for SMP Cendekia''s head of department)';
end $$;
