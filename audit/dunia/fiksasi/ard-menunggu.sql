-- Ruling 79's audit world (track 3c), fixture ARD-menunggu (AR-D, C-4: «Menunggu Anda» covers every decision a person
-- owns; Bob 06:25Z, Daisy ARD-KATA 5de9a6f8 §8): a per-journey fixture, applied to the world already loaded
-- (muat.sh --fiksasi ard-menunggu), never part of the shared world.
--   Three decisions wait, each for its own owner, each made through the product's own function, as its asker:
--     1. a CONTINUE REQUEST for the teacher of 8A (smp.guru8a): Galih (w9.murid) asks, from a second session of his
--        own (a new device: a session id that is not the one his open Uji Penguasaan is bound to), to continue it
--        (minta_izin_lanjut). It waits for the class's teacher (izinkan_lanjut, CAN_MANAGE_SITTINGS).
--     2. a RETAKE REQUEST for the approver: Sinta's teacher (j3.guru) asks for one more attempt at the Uji Penguasaan
--        Sinta sat (minta_percobaan), as W7a does, and it is LEFT PENDING: the head of department (w14.kaprodi,
--        putuskan_percobaan) has not decided it.
--     3. a KEY CORRECTION for the second person: the school admin (w14.admin) proposes the correction J7 makes
--        (ajukan_koreksi_kunci on w14.soal_salah_kunci, key B), LEFT PENDING: the head of department confirms it in
--        J7, and here nobody has. The proposer can never confirm it, so it never waits «for» them.
--   NOTHING IS WRITTEN PAST A GUARD: no trigger is disabled, no row is written by hand. Captures labelled «keadaan
--   fiksasi: tiga keputusan menunggu pemiliknya (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare u text; s uuid := dunia.ambil('w9.sesi')::uuid; pada timestamptz; r jsonb; req uuid; k jsonb;
begin
  perform dunia.jaga();
  -- 1. Galih, on a second session of his own (the product reads the session id from his token, as sesi_saya does)
  u := (dunia.ambil('w9.murid'))::jsonb ->> 'auth';
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated',
    'session_id', md5('dunia-sesi-kedua:' || u)::uuid)::text, true);
  perform set_config('request.jwt.claim.sub', u, true);
  pada := public.minta_izin_lanjut(s);
  perform dunia.sebagai(null);
  if pada is null or (select lanjut_diminta_pada from public.assessment_sessions where id = s) is null then
    raise exception 'ARD-menunggu: Galih''s continue request was not recorded';
  end if;
  -- 2. the retake request, pending
  perform dunia.sebagai('j3.guru');
  r := public.minta_percobaan(dunia.ambil('j3.sesi')::uuid, 'Sinta sudah belajar ulang soal yang wajib benar (dunia audit AR-D).');
  perform dunia.sebagai(null);
  req := (r ->> 'id')::uuid;
  if req is null or (r ->> 'ok')::boolean is not true then raise exception 'ARD-menunggu: no retake request was recorded (%)', r; end if;
  -- 3. the key correction, pending
  perform dunia.sebagai('w14.admin');
  k := public.ajukan_koreksi_kunci(dunia.ambil('w14.soal_salah_kunci')::uuid, array['B'],
                                   '7 × 8 = 56; kuncinya tertulis 54 (pilihan A). Dunia audit AR-D.');
  perform dunia.sebagai(null);
  if (k ->> 'ok')::boolean is not true then raise exception 'ARD-menunggu: no key correction was proposed (%)', k; end if;
  if (select status::text from public.key_corrections where id = (k ->> 'koreksi')::uuid) <> 'PENDING' then
    raise exception 'ARD-menunggu: the key correction is not pending';
  end if;
  perform dunia.simpan('ard.sesi_lanjut', s::text);
  perform dunia.simpan('ard.permintaan', req::text);
  perform dunia.simpan('ard.koreksi', k ->> 'koreksi');
  raise notice 'dunia: ARD-menunggu (a continue request for 8A''s teacher, a retake request and a key correction pending)';
end $$;
