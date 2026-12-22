-- Ruling 79 audit, session-ended walk (Z-UX): a primary-school learner able to start the Uji Penguasaan. The seed's 5S
-- learner (Sekolah Sintetis Siklus) finishes the Pemetaan Awal through the product; the school admin renames the
-- Tingkat so the product calls the learner SD (src/lib/tahap-belajar.ts).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid; ua uuid; aa uuid; uji uuid; adm uuid; aadm uuid; g uuid; ag uuid; tingkat uuid; sek uuid;
begin
  perform dunia.jaga();
  select a.person_id, u.id into p, ua from auth.users u join public.accounts a on a.auth_user_id = u.id where u.email = 'siklus-email@synthetic.pintar.test';
  perform dunia.simpan('sd.murid', jsonb_build_object('email', 'siklus-email@synthetic.pintar.test', 'person', p, 'auth', ua)::text);
  select a.person_id, u.id into adm, aadm from auth.users u join public.accounts a on a.auth_user_id = u.id where u.email = 'siklus-admin@synthetic.pintar.test';
  perform dunia.simpan('s4.admin', jsonb_build_object('email', 'siklus-admin@synthetic.pintar.test', 'person', adm, 'auth', aadm)::text);
  select a.person_id, u.id into g, ag from auth.users u join public.accounts a on a.auth_user_id = u.id where u.email = 'siklus-guru@synthetic.pintar.test';
  perform dunia.simpan('s4.guru', jsonb_build_object('email', 'siklus-guru@synthetic.pintar.test', 'person', g, 'auth', ag)::text);
  select n.parent_id, n.institution_id into tingkat, sek from public.org_nodes n join public.institutions i on i.id = n.institution_id where i.name = 'Sekolah Sintetis Siklus' and n.name = '5S';
  perform dunia.sebagai('s4.admin');
  perform public.rename_school_node(tingkat, 'Kelas 5 SD');
  perform dunia.sebagai(null);
  select x.id into aa from public.assessment_assignments x join public.assessment_definitions d on d.id = x.assessment_definition_id join public.org_nodes n on n.id = x.node_id
   where n.institution_id = sek and n.name = '5S' and d.title like 'Pemetaan Awal%' and x.status::text = 'OPEN' limit 1;
  select x.id into uji from public.assessment_assignments x join public.assessment_definitions d on d.id = x.assessment_definition_id join public.org_nodes n on n.id = x.node_id
   where n.institution_id = sek and n.name = '5S' and d.title like 'Uji Penguasaan%' and x.status::text = 'OPEN' limit 1;
  if aa is null or uji is null then raise exception 'keluar-sd: 5S has no open Pemetaan Awal / Uji Penguasaan'; end if;
  perform dunia.duduk('sd.murid', aa);
  perform dunia.simpan('keluar.sd', jsonb_build_object('uji', uji, 'tugas', (select learning_assignment_id from public.assessment_assignments where id = uji))::text);
end $$;
