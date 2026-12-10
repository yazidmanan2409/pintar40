-- Ruling 79's audit world, fixture DUA-SEKOLAH-KOREKSI: applied AFTER dua-sekolah. The canonical chapter's answer key is corrected by the product's
-- two-person path (ajukan_koreksi_kunci by the canonical admin, tegaskan_koreksi_kunci by the canonical head of department), after each school's
-- 8A learner has also sat the Uji Penguasaan. With KC1 the two STARTED 8A classes stay on the original release R1 and the two NOT-STARTED 8B
-- classes move to the correction release R2, so the package page's «Koreksi» section has assignments from TWO schools: the state the
-- no-oracle check needs. The fixture asserts no placement (the walk reads it). Keys: ds.r1, ds.r2, ds.koreksi.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare c jsonb; s text; item uuid; kunci_baru text; kk jsonb; t jsonb;
begin
  perform dunia.jaga();
  if dunia.ambil('ds.bab') is null then raise exception 'DUA-SEKOLAH-KOREKSI: dua-sekolah is not loaded (apply it first)'; end if;
  c := dunia.ambil('ds.bab')::jsonb;
  foreach s in array array['a', 'b'] loop
    perform dunia.duduk('ds.' || s || '.murid1', (dunia.ambil('ds.' || s || '.tugas8a')::jsonb ->> 'post_assignment')::uuid);
  end loop;
  select it.id into item from public.items it join public.lessons l on l.id = it.lesson_id join public.modules m on m.id = l.module_id
   where m.course_id = (c ->> 'kursus')::uuid and it.stem = 'Beda barisan 2, 5, 8, 11 adalah?' limit 1;
  if item is null then raise exception 'DUA-SEKOLAH-KOREKSI: the question to correct is not in the chapter'; end if;
  select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
  perform dunia.sebagai('kanon.admin');
  kk := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (dunia audit, dua sekolah).');
  -- Daisy's note (10 Dec): the corrected release is stamped at least a minute after the original, so the stamps of the two read differently
  perform pg_sleep(61);
  perform dunia.sebagai('kanon.kaprodi');
  t := public.tegaskan_koreksi_kunci((kk ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  perform dunia.simpan('ds.koreksi', kk ->> 'koreksi');
  perform dunia.simpan('ds.r1', c ->> 'rilis');
  perform dunia.simpan('ds.r2', t ->> 'terbitan_koreksi');
  raise notice 'dunia: DUA-SEKOLAH-KOREKSI: correction release %', t ->> 'terbitan_koreksi';
end $$;
