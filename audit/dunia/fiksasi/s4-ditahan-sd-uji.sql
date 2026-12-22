-- Ruling 79's audit world, fixture S4-ditahan-sd-uji: the same primary-school learner's HELD UJI PENGUASAAN (the Pemetaan Awal is sat whole first, as the product requires). A per-journey fixture, applied to the
-- world already loaded (muat.sh --fiksasi s4-ditahan-sd), never part of the shared world. SYNTHETIC only.
-- The learner is the seed's own 5S learner (supabase/seed/learning_cycle.sql, siklus-email). Every act is a product function as its actor:
-- the learner sits the Pemetaan Awal whole, opens the Uji Penguasaan and answers one question (dunia.duduk, p_berhenti 1); Admin PINTAR suspends the account
-- (tangguhkan_akun: the open sitting is held) and lifts the suspension (aktifkan_kembali_akun). The sitting stays held for the teacher.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid; ua uuid; aa uuid; s uuid; r record; adm uuid; aadm uuid; tingkat uuid; uji uuid;
begin
  perform dunia.jaga();
  if dunia.ambil('s4.sesi_ditahan') is not null then raise notice 'already loaded, nothing done'; return; end if;
  select a.person_id, u.id into p, ua from auth.users u join public.accounts a on a.auth_user_id = u.id where u.email = 'siklus-email@synthetic.pintar.test';
  perform dunia.simpan('sd.murid', jsonb_build_object('email', 'siklus-email@synthetic.pintar.test', 'person', p, 'auth', ua)::text);
  select x.id into aa from public.assessment_assignments x
    join public.assessment_definitions d on d.id = x.assessment_definition_id
    join public.org_nodes n on n.id = x.node_id
    join public.institutions i on i.id = n.institution_id
   where i.name = 'Sekolah Sintetis Siklus' and n.name = '5S' and d.title like 'Pemetaan Awal%' and x.status::text = 'OPEN' limit 1;
  if aa is null then raise exception 'S4-ditahan-sd-uji: no open Pemetaan Awal for 5S'; end if;
  -- the product calls a learner «SD» only on affirmative evidence in a name (src/lib/tahap-belajar.ts): the school admin renames the Tingkat, by the product's own function
  select a.person_id, u.id into adm, aadm from auth.users u join public.accounts a on a.auth_user_id = u.id where u.email = 'siklus-admin@synthetic.pintar.test';
  perform dunia.simpan('s4.admin', jsonb_build_object('email', 'siklus-admin@synthetic.pintar.test', 'person', adm, 'auth', aadm)::text);
  select n.parent_id into tingkat from public.org_nodes n join public.institutions i on i.id = n.institution_id where i.name = 'Sekolah Sintetis Siklus' and n.name = '5S';
  perform dunia.sebagai('s4.admin');
  perform public.rename_school_node(tingkat, 'Kelas 5 SD');
  perform dunia.sebagai(null);
  select x.id into uji from public.assessment_assignments x
    join public.assessment_definitions d on d.id = x.assessment_definition_id
    join public.org_nodes n on n.id = x.node_id
    join public.institutions i on i.id = n.institution_id
   where i.name = 'Sekolah Sintetis Siklus' and n.name = '5S' and d.title like 'Uji Penguasaan%' and x.status::text = 'OPEN' limit 1;
  if uji is null then raise exception 'S4-ditahan-sd-uji: no open Uji Penguasaan for 5S'; end if;
  perform dunia.simpan('sd.penugasan', uji::text);
  perform dunia.duduk('sd.murid', aa);
  s := dunia.duduk('sd.murid', uji, '{}', 1);
  perform dunia.sebagai('pintar.admin1');
  perform public.tangguhkan_akun(p, 'ADMINISTRATIVE', 'Sintetis: penangguhan sementara (dunia audit S4).');
  perform public.aktifkan_kembali_akun(p, 'Sintetis: penangguhan selesai (dunia audit S4).');
  perform dunia.sebagai(null);
  select status::text as st, frozen_at, unfrozen_at into r from public.assessment_sessions where id = s;
  if r.st not in ('CREATED', 'IN_PROGRESS', 'PAUSED') or r.frozen_at is null or r.unfrozen_at is not null then
    raise exception 'S4-ditahan-sd-uji: the sitting is not open and held (status %, frozen %, unfrozen %)', r.st, r.frozen_at, r.unfrozen_at;
  end if;
  perform dunia.simpan('s4.sesi_ditahan', s::text);
end $$;
