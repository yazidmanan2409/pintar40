-- Ruling 79's audit world (track 3c), fixture L166-minta-tunggu (AR-C, L-166, L6 «a stale queue»: Bob 6 Dec 22:57Z, Daisy's
-- second stale-page case): a per-journey fixture, applied to the world already loaded, never part of the shared world.
--   Sinta (j3.murid_resmi, J3's chapter, attempt limit 1, used, «Belum lulus») is at the limit; her teacher (j3.guru) asks
--   for one more attempt (minta_percobaan) and the request is LEFT PENDING, for the approver's queue. Through the
--   product's own function, as its actor; NOTHING IS WRITTEN PAST A GUARD.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r jsonb;
begin
  perform dunia.jaga();
  perform dunia.sebagai('j3.guru');
  r := public.minta_percobaan(dunia.ambil('j3.sesi')::uuid, 'Sinta belajar ulang soal yang wajib benar (dunia audit L-166, L6).');
  perform dunia.sebagai(null);
  if (r ->> 'id') is null or (r ->> 'ok')::boolean is not true then raise exception 'L166-minta-tunggu: no request was recorded (%)', r; end if;
  perform dunia.simpan('l166.permintaan_tunggu', r ->> 'id');
  raise notice 'dunia: L166-minta-tunggu (Sinta''s retake requested by her teacher, pending)';
end $$;
