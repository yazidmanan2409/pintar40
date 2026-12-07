-- Ruling 79's audit world (track 3c), fixture ARD-ditahan-tutup (AR-D; Bob 7 Dec 03:49Z, the builder 03:30Z, Sharon 02:55Z
-- Q1: A HELD SITTING OUTLIVES ITS WINDOW): a per-journey fixture, applied to a FRESH world (muat.sh --fiksasi
-- ard-ditahan-tutup), never part of the shared world.
--   As ard-ditahan: Admin PINTAR (pintar.admin1) suspends Galih's account, which holds his open Uji Penguasaan (W9) in the
--   same transaction, and lifts the suspension; the sitting stays held, its release the teacher's decision. Then the
--   assignment's WINDOW CLOSES: a state a window reaches in the product only by waiting, so it is A FIXTURE-ONLY STATE,
--   WRITTEN PAST TODAY'S GUARDS, exactly as the builder's own case (selftest ard-menunggu-db, D07): inside this one
--   transaction, with triggers off (session_replication_role = replica) for the two updates only, the assignment is put
--   CLOSED with closes_at 10 minutes ago and the sitting's deadline 5 minutes ago; triggers on again at once. Then the
--   product's own scheduled closer runs (pengerjaan_tutup_terjadwal), which skips a held sitting. The fixture fails
--   unless the assignment is CLOSED and Galih's sitting is still open and held afterwards. NOT released.
--   Captures labelled «keadaan fiksasi: pengerjaan ditahan pada penugasan yang jendelanya sudah tertutup (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid := ((dunia.ambil('w9.murid'))::jsonb ->> 'person')::uuid; s uuid := dunia.ambil('w9.sesi')::uuid;
        a uuid; r record; st text;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.tangguhkan_akun(p, 'ADMINISTRATIVE', 'Sintetis: penangguhan sementara (dunia audit AR-D).');
  perform public.aktifkan_kembali_akun(p, 'Sintetis: penangguhan selesai (dunia audit AR-D).');
  perform dunia.sebagai(null);
  select assessment_assignment_id into a from public.assessment_sessions where id = s;
  set local session_replication_role = replica;
  update public.assessment_assignments set status = 'CLOSED', closes_at = now() - interval '10 minutes' where id = a;
  update public.assessment_sessions set authoritative_deadline = now() - interval '5 minutes' where id = s;
  set local session_replication_role = origin;
  perform public.pengerjaan_tutup_terjadwal(5000);
  select status::text into st from public.assessment_assignments where id = a;
  select status::text as st, frozen_at, unfrozen_at into r from public.assessment_sessions where id = s;
  if st <> 'CLOSED' then raise exception 'ARD-ditahan-tutup: the assignment is % (CLOSED expected)', st; end if;
  if r.st not in ('CREATED', 'IN_PROGRESS', 'PAUSED') or r.frozen_at is null or r.unfrozen_at is not null then
    raise exception 'ARD-ditahan-tutup: Galih''s sitting is not open and held after the closer (status %, frozen %, unfrozen %)', r.st, r.frozen_at, r.unfrozen_at;
  end if;
  if public.orang_ditangguhkan(p) then raise exception 'ARD-ditahan-tutup: Galih is still suspended'; end if;
  perform dunia.simpan('ard.sesi_ditahan', s::text);
  perform dunia.simpan('ard.penugasan_tertutup', a::text);
  raise notice 'dunia: ARD-ditahan-tutup (Galih''s sitting held by a lifted suspension; its assignment''s window closed; not released)';
end $$;
