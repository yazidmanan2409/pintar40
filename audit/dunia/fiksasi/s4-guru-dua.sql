-- Ruling 79's audit world, fixture S4-guru-dua (S4-UNIT-SPEC row D: the class stop's «kelas_lain» line). Two cases, both through the product's own grant_role as the school admin:
--   A  smp.guru8a also teaches 8B (a teacher of two classes);
--   B  smp.guru8b also holds Kepala departemen at 8B's department (a teacher with another role). SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare ga uuid := ((dunia.ambil('smp.guru8a'))::jsonb ->> 'person')::uuid; gb uuid := ((dunia.ambil('smp.guru8b'))::jsonb ->> 'person')::uuid; dep uuid;
begin
  perform dunia.jaga();
  with recursive naik as (
    select id, parent_id, kind::text as kind from public.org_nodes where id = dunia.ambil('smp.kelas8b')::uuid
    union all select n.id, n.parent_id, n.kind::text from public.org_nodes n join naik on n.id = naik.parent_id where n.id <> naik.id
  ) select id into dep from naik where kind = 'DEPARTMENT' limit 1;
  if dep is null then raise exception 'S4-guru-dua: no department above 8B'; end if;
  perform dunia.sebagai('smp.admin');
  perform public.grant_role(ga, 'EDUCATOR', dunia.ambil('smp.kelas8b')::uuid, now() + interval '1 year');
  perform public.grant_role(gb, 'HEAD_OF_DEPARTMENT', dep, now() + interval '1 year');
  perform dunia.sebagai(null);
end $$;
