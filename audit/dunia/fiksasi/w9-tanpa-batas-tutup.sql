-- Ruling 79's audit world (track 3c), fixture W9-tanpa-batas-tutup (AR-C row 5c, Daisy ARC-KATA 1367341f; Bob 01:28Z): a
-- per-journey fixture, applied to the world already loaded (muat.sh --fiksasi w9-tanpa-batas-tutup), never part of the
-- shared world. The sibling of w9-tanpa-batas.
--   Galih's open Uji Penguasaan (W9) becomes UNTIMED (no authoritative_deadline) while its assignment KEEPS its schedule
--   close (closes_at, about 180 days out in the world): the untimed-with-a-close case, where the teacher's «Atur» says
--   atur.tanpa_batas («Tanpa batas waktu · jadwal ditutup {tanggal}») and never «Tambah waktu». (w9-tanpa-batas nulls
--   the close too: the no-close case, atur.tanpa_batas_polos.)
--   A FIXTURE-ONLY STATE, WRITTEN PAST TODAY'S GUARD, exactly as w9-tanpa-batas: assessment_sessions_a1_state is
--   disabled ON THE TABLE FOR THIS ONE UPDATE and enabled again at once; the fixture fails unless it is. Captures
--   labelled «keadaan fiksasi: pengerjaan tanpa batas waktu, jadwal tetap ditutup».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('w9.sesi')::uuid; n int;
begin
  perform dunia.jaga();
  if (select a.closes_at from public.assessment_sessions x join public.assessment_assignments a on a.id = x.assessment_assignment_id where x.id = s) is null then
    raise exception 'W9-tanpa-batas-tutup: the assignment has no close to keep';
  end if;
  alter table public.assessment_sessions disable trigger assessment_sessions_a1_state;
  update public.assessment_sessions set authoritative_deadline = null
   where id = s and status in ('CREATED', 'IN_PROGRESS', 'PAUSED');
  get diagnostics n = row_count;
  alter table public.assessment_sessions enable trigger assessment_sessions_a1_state;
  if n <> 1 then raise exception 'W9-tanpa-batas-tutup: Galih''s sitting is not open (% row)', n; end if;
  if (select tgenabled from pg_trigger where tgrelid = 'public.assessment_sessions'::regclass and tgname = 'assessment_sessions_a1_state') <> 'O' then
    raise exception 'W9-tanpa-batas-tutup: the state guard is not enabled again';
  end if;
  raise notice 'dunia: W9-tanpa-batas-tutup (Galih''s sitting untimed, the schedule''s close kept)';
end $$;
