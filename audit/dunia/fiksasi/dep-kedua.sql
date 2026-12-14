-- Ruling 79's audit world, fixture DEP-KEDUA: applied AFTER dua-sekolah. A SECOND department in Rajawali (ds.a) with its own head of department (ds.a.kaprodi2): the head of ANOTHER department
-- of the same school, who must not reach the first department's questions (E7b). Keys: ds.a.dep2, ds.a.kaprodi2.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare inst uuid; fak uuid; dep2 uuid;
begin
  perform dunia.jaga();
  inst := dunia.ambil('ds.a.sekolah')::uuid;
  select parent_id into fak from public.org_nodes where id = dunia.ambil('ds.a.dep')::uuid;
  insert into public.org_nodes (institution_id, parent_id, kind, name) values (inst, fak, 'DEPARTMENT', 'Departemen Kedua') returning id into dep2;
  perform dunia.simpan('ds.a.dep2', dep2::text);
  perform dunia.staf('ds.a.kaprodi2', 'kaprodi2.dsa@dunia.pintar.test', 'Sintetis-DsAKaprodi2-26!', 'Hendra Kusuma', 'HEAD_OF_DEPARTMENT', dep2);
  raise notice 'dunia: DEP-KEDUA: a second department and its head of department in Rajawali';
end $$;
