-- Ruling 79's audit world (track 3c), fixture W9-tanpa-batas (AR-C, «how this sitting ends»: L-47, L-118, L-119; Sharon
-- 05:27Z, berbatas_waktu = authoritative_deadline is not null): a per-journey fixture, applied to the world already
-- loaded (muat.sh --fiksasi w9-tanpa-batas), never part of the shared world.
--   Galih's open Uji Penguasaan (W9) becomes UNTIMED: its assignment has no close (closes_at null, which the schema
--   allows) and the sitting no authoritative_deadline. Every assignment in the shared world has a close, so without
--   this fixture no untimed sitting exists to show that «Tambah waktu» is never offered on one.
--   The assignment's close is an ordinary update. The sitting's deadline is A FIXTURE-ONLY STATE, WRITTEN PAST TODAY'S
--   GUARD, exactly as w9-tenggat: assessment_sessions_a1_state is disabled ON THE TABLE FOR THIS ONE UPDATE and enabled
--   again at once; the fixture fails unless it is. Captures labelled «keadaan fiksasi: pengerjaan tanpa batas waktu».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('w9.sesi')::uuid; aa uuid; n int;
begin
  perform dunia.jaga();
  select assessment_assignment_id into aa from public.assessment_sessions where id = s;
  if aa is null then raise exception 'W9-tanpa-batas: Galih''s sitting has no assignment'; end if;
  update public.assessment_assignments set closes_at = null where id = aa;
  alter table public.assessment_sessions disable trigger assessment_sessions_a1_state;
  update public.assessment_sessions set authoritative_deadline = null
   where id = s and status in ('CREATED', 'IN_PROGRESS', 'PAUSED');
  get diagnostics n = row_count;
  alter table public.assessment_sessions enable trigger assessment_sessions_a1_state;
  if n <> 1 then raise exception 'W9-tanpa-batas: Galih''s sitting is not open (% row)', n; end if;
  if (select tgenabled from pg_trigger where tgrelid = 'public.assessment_sessions'::regclass and tgname = 'assessment_sessions_a1_state') <> 'O' then
    raise exception 'W9-tanpa-batas: the state guard is not enabled again';
  end if;
  raise notice 'dunia: W9-tanpa-batas (Galih''s sitting untimed)';
end $$;
