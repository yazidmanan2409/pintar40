-- Ruling 79's audit world (track 3c), fixture W9-lewat-tenggat (AR-C, C-R3-G3; Sharon 09:02Z, Daisy 499d1ce1): a
-- per-journey fixture, applied to the world already loaded (muat.sh --fiksasi w9-lewat-tenggat), never part of the
-- shared world.
--   Galih's open Uji Penguasaan (W9) is put 30 seconds PAST its deadline, still open: the state between the deadline
--   and the closer, inside late_sync_grace_seconds, which a sitting reaches in the product only by waiting. The
--   player must read it on the server's clock (the past-deadline lock), whatever the browser's clock says.
--   A FIXTURE-ONLY STATE, WRITTEN PAST TODAY'S GUARD, exactly as w9-tenggat: the sitting's state guard
--   (assessment_sessions_a1_state) is disabled ON THE TABLE FOR THIS ONE UPDATE, inside the fixture's one transaction,
--   and enabled again at once; the fixture fails unless it is. Captures labelled «keadaan fiksasi: tenggat satu
--   pengerjaan sudah lewat, belum ditutup».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('w9.sesi')::uuid; n int;
begin
  perform dunia.jaga();
  alter table public.assessment_sessions disable trigger assessment_sessions_a1_state;
  update public.assessment_sessions set authoritative_deadline = now() - interval '30 seconds'
   where id = s and status in ('CREATED', 'IN_PROGRESS', 'PAUSED');
  get diagnostics n = row_count;
  alter table public.assessment_sessions enable trigger assessment_sessions_a1_state;
  if n <> 1 then raise exception 'W9-lewat-tenggat: Galih''s sitting is not open (% row)', n; end if;
  if (select tgenabled from pg_trigger where tgrelid = 'public.assessment_sessions'::regclass and tgname = 'assessment_sessions_a1_state') <> 'O' then
    raise exception 'W9-lewat-tenggat: the state guard is not enabled again';
  end if;
  perform dunia.simpan('w9.tenggat', (now() - interval '30 seconds')::text);
  raise notice 'dunia: W9-lewat-tenggat (Galih''s deadline 30 seconds ago, the sitting still open)';
end $$;
