-- Ruling 79's audit world (track 3c), fixture L166-lulus (AR-C, L-166, L5/L6 «the pass lands while a page is open»: Bob 6 Dec
-- 22:57Z): a per-journey fixture, applied to the world already loaded WHILE a teacher's «Atur» or an approver's queue is
-- open in the walk's browser, never part of the shared world.
--   Sinta (j3.murid_resmi) PASSES: the school admin (w14.admin) proposes a key correction making the option she chose
--   the key of the must-be-right question «Berapakah x jika 2x + 3 = 11?» (ajukan_koreksi_kunci), and the head of
--   department (w14.kaprodi) confirms it (tegaskan_koreksi_kunci), which recalculates her result in the same
--   transaction (fail -> pass), as in l166-izin-lewat. NOTHING IS WRITTEN PAST A GUARD.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('j3.sesi')::uuid; item uuid; pilih text; k jsonb; g boolean;
begin
  perform dunia.jaga();
  select p.item_id, x.value ->> 'pilihan' into item, pilih
    from public.responses x
    join public.presented_items p on p.id = x.presented_item_id
    join public.items i on i.id = p.item_id
   where x.session_id = s and i.stem = 'Berapakah x jika 2x + 3 = 11?' and x.is_final
   order by x.received_at desc limit 1;
  if item is null or pilih is null then raise exception 'L166-lulus: her answer to the must-be-right question was not found'; end if;
  perform dunia.sebagai('w14.admin');
  k := public.ajukan_koreksi_kunci(item, array[pilih], 'Sintetis: kunci soal ini dikoreksi (dunia audit L-166, L5/L6).');
  perform dunia.sebagai('w14.kaprodi');
  perform public.tegaskan_koreksi_kunci((k ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  select safety_gate_passed into g from public.assessment_results x where x.session_id = s
     and not exists (select 1 from public.assessment_results y where y.supersedes_result_id = x.id);
  if g is not true then raise exception 'L166-lulus: after the correction her result in force does not pass the gate'; end if;
  raise notice 'dunia: L166-lulus (Sinta passes by a confirmed key correction)';
end $$;
