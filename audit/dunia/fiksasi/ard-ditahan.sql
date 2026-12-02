-- Ruling 79's audit world (track 3c), fixture ARD-ditahan (AR-D, C-4: a HELD sitting waits for its teacher; Bob 06:58Z,
-- Daisy ARD-KATA 5de9a6f8 §2 menunggu.guru.lepas, §8 check 1): a per-journey fixture, applied to the world already
-- loaded (muat.sh --fiksasi ard-ditahan), never part of the shared world. Apply it on a fresh world (not after
-- ard-menunggu: that fixture's continue request is on the same sitting).
--   Admin PINTAR (pintar.admin1, a system admin) suspends Galih's account (tangguhkan_akun: his open Uji Penguasaan,
--   W9, is held in the same transaction, frozen_cause ACCOUNT_SUSPENDED) and then lifts the suspension
--   (aktifkan_kembali_akun). The sitting STAYS held: releasing it is the class's teacher's decision (smp.guru8a), so
--   «Atur» says atur.meta.ditahan_menunggu and «Menunggu Anda» must count it.
--   Both acts through the product's own functions, as their actor. NOTHING IS WRITTEN PAST A GUARD. Captures labelled
--   «keadaan fiksasi: pengerjaan ditahan, menunggu keputusan guru (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid := ((dunia.ambil('w9.murid'))::jsonb ->> 'person')::uuid; s uuid := dunia.ambil('w9.sesi')::uuid; r record;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.tangguhkan_akun(p, 'ADMINISTRATIVE', 'Sintetis: penangguhan sementara (dunia audit AR-D).');
  perform public.aktifkan_kembali_akun(p, 'Sintetis: penangguhan selesai (dunia audit AR-D).');
  perform dunia.sebagai(null);
  select status::text as st, frozen_at, unfrozen_at, frozen_cause::text as sebab into r from public.assessment_sessions where id = s;
  if r.st not in ('CREATED', 'IN_PROGRESS', 'PAUSED') or r.frozen_at is null or r.unfrozen_at is not null then
    raise exception 'ARD-ditahan: Galih''s sitting is not open and held after the lift (status %, frozen %, unfrozen %)', r.st, r.frozen_at, r.unfrozen_at;
  end if;
  if public.orang_ditangguhkan(p) then raise exception 'ARD-ditahan: Galih is still suspended'; end if;
  perform dunia.simpan('ard.sesi_ditahan', s::text);
  raise notice 'dunia: ARD-ditahan (Galih''s open Uji Penguasaan held by a suspension that is lifted; the release waits for 8A''s teacher)';
end $$;
