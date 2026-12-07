-- Ruling 79's audit world (track 3c), fixture ARD-dua-asesmen (AR-D; Bob 7 Dec 04:16Z: the two-step route must account for
-- the count when a teacher's waiting decisions sit in TWO assessments): a per-journey fixture, applied AFTER ard-menunggu
-- (muat.sh --fiksasi ard-menunggu, then --fiksasi ard-dua-asesmen), never part of the shared world.
--   ard-menunggu leaves Galih's continue request on W3's Uji Penguasaan (lanjut, for 8A's teacher). Here Hana Wirawan
--   (j2.murid, 8A, no sitting on W3's Pemetaan Awal) starts that Pemetaan Awal and answers one question (dunia.duduk: the
--   product's start_learning_session and record_answer, as her); then Admin PINTAR (pintar.admin1) suspends her account,
--   which holds her open sitting in the same transaction, and lifts the suspension: the sitting stays held, its release
--   8A's teacher's decision (lepas). So 8A's teacher has one waiting decision in EACH of two assessments.
--   Every act through the product's own functions, as its actor. NOTHING IS WRITTEN PAST A GUARD. Captures labelled
--   «keadaan fiksasi: keputusan menunggu guru di dua asesmen (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid := ((dunia.ambil('j2.murid'))::jsonb ->> 'person')::uuid; w3 jsonb := dunia.ambil('w3.bab')::jsonb; s uuid; r record;
begin
  perform dunia.jaga();
  s := dunia.duduk('j2.murid', (w3 ->> 'pa')::uuid, '{}', 1);
  perform dunia.sebagai('pintar.admin1');
  perform public.tangguhkan_akun(p, 'ADMINISTRATIVE', 'Sintetis: penangguhan sementara (dunia audit AR-D).');
  perform public.aktifkan_kembali_akun(p, 'Sintetis: penangguhan selesai (dunia audit AR-D).');
  perform dunia.sebagai(null);
  select status::text as st, frozen_at, unfrozen_at into r from public.assessment_sessions where id = s;
  if r.st not in ('CREATED', 'IN_PROGRESS', 'PAUSED') or r.frozen_at is null or r.unfrozen_at is not null then
    raise exception 'ARD-dua-asesmen: Hana''s sitting is not open and held after the lift (status %, frozen %, unfrozen %)', r.st, r.frozen_at, r.unfrozen_at;
  end if;
  if (select lanjut_diminta_pada from public.assessment_sessions where id = dunia.ambil('w9.sesi')::uuid) is null then
    raise exception 'ARD-dua-asesmen: Galih''s continue request (ard-menunggu) is not there: apply ard-menunggu first';
  end if;
  perform dunia.simpan('ard.sesi_dua', s::text);
  raise notice 'dunia: ARD-dua-asesmen (8A''s teacher: Galih''s continue request on the Uji Penguasaan, Hana''s held sitting on the Pemetaan Awal)';
end $$;
