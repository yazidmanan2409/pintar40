-- Ruling 79's audit world, fixture PINDAH-E5: applied to the BASE world (it holds W16: Flamboyan (A) with Qori's open transfer, Kenari (B)). Three transfers to read on the
-- Perpindahan list: Qori's (REQUESTED: nothing to carry out), Rangga's (AUTHORIZED, source usable: «Jalankan»), Sekar's (AUTHORIZED, then her enrolment at A closes: the receiving school
-- is told only that it cannot be carried out; the sending school the true cause). Requested by A's admin, accepted by B's admin through the product's own calls; the one
-- closing is the harness's hand (A's enrolment of Sekar set ENDED, as a rollover or the learner leaving does). Keys: e5.t_req, e5.t_ok, e5.t_closed.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare a uuid; b uuid; e uuid; t uuid; k text; n int;
begin
  perform dunia.jaga();
  if dunia.ambil('w16.transfer') is null then raise exception 'PINDAH-E5: the W16 world is not loaded'; end if;
  a := dunia.ambil('w16a.sekolah')::uuid; b := dunia.ambil('w16b.sekolah')::uuid;
  perform dunia.simpan('e5.t_req', dunia.ambil('w16.transfer'));
  foreach k in array array['ok', 'closed'] loop
    n := case k when 'ok' then 2 else 3 end;
    select en.id into e from public.enrollments en
     where en.person_id = ((dunia.ambil('w16.murid' || n))::jsonb ->> 'person')::uuid and en.institution_id = a and en.status = 'ACTIVE';
    perform dunia.sebagai('w16a.admin');
    perform public.transfer_minta(e, b, 'Pindah (dunia audit E5, ' || k || ')');
    perform dunia.sebagai(null);
    select id into t from public.transfers where from_enrollment_id = e and status = 'REQUESTED';
    perform dunia.sebagai('w16b.admin');
    perform public.transfer_terima(t, dunia.ambil('w16b.ta')::uuid, dunia.ambil('w16b.prog')::uuid, dunia.ambil('w16b.kelas')::uuid);
    perform dunia.sebagai(null);
    if (select status from public.transfers where id = t) <> 'AUTHORIZED' then raise exception 'PINDAH-E5: the % transfer is not AUTHORIZED', k; end if;
    perform dunia.simpan('e5.t_' || k, t::text);
    if k = 'closed' then update public.enrollments set status = 'ENDED', end_reason = 'COMPLETED', valid_to = now() where id = e; end if;
  end loop;
  raise notice 'dunia: PINDAH-E5: Qori REQUESTED, Rangga AUTHORIZED and usable, Sekar AUTHORIZED with her enrolment at Flamboyan ended';
end $$;
