-- Ruling 79's audit world (track 3c), fixture L166-izin-lewat (AR-C, L-166, the lapsed grant; Second Eye 09:01Z, the same
-- path as Sharon's case 13): a per-journey fixture, applied to the world already loaded (muat.sh --fiksasi
-- l166-izin-lewat), never part of the shared world.
--   Sinta (j3.murid_resmi, J3's chapter, attempt limit 1, used, «Belum lulus»: only the must-be-right question
--   «Berapakah x jika 2x + 3 = 11?» wrong) is at the limit. Her teacher (j3.guru) requests one more attempt
--   (minta_percobaan); the head of department (w14.kaprodi) approves it (putuskan_percobaan). Before she uses it, she
--   PASSES: the school admin (w14.admin) proposes a key correction making the option she chose the key of that question
--   (ajukan_koreksi_kunci), and the head of department confirms it (tegaskan_koreksi_kunci), which recalculates her
--   result in the same transaction (fail → pass). The grant is left unused at the pass.
--   Every act through the product's own function, as its actor. NOTHING IS WRITTEN PAST A GUARD. Captures labelled
--   «keadaan fiksasi: kesempatan tambahan disetujui, murid lulus sebelum memakainya (sintetis)».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid := dunia.ambil('j3.sesi')::uuid; r jsonb; req uuid; item uuid; pilih text; k jsonb; m numeric; g boolean;
begin
  perform dunia.jaga();
  -- the request and its approval
  perform dunia.sebagai('j3.guru');
  r := public.minta_percobaan(s, 'Sinta belajar ulang soal yang wajib benar (dunia audit L-166).');
  perform dunia.sebagai(null);
  req := (r ->> 'id')::uuid;
  if req is null or (r ->> 'ok')::boolean is not true then raise exception 'L166-izin-lewat: no request was recorded (%)', r; end if;
  perform dunia.sebagai('w14.kaprodi');
  perform public.putuskan_percobaan(req, true, 'Disetujui: sudah belajar ulang (dunia audit L-166).');
  perform dunia.sebagai(null);
  -- the option she chose on the must-be-right question, read from her own sitting's record
  select p.item_id, x.value ->> 'pilihan' into item, pilih
    from public.responses x
    join public.presented_items p on p.id = x.presented_item_id
    join public.items i on i.id = p.item_id
   where x.session_id = s and i.stem = 'Berapakah x jika 2x + 3 = 11?' and x.is_final
   order by x.received_at desc limit 1;
  if item is null or pilih is null then raise exception 'L166-izin-lewat: her answer to the must-be-right question was not found'; end if;
  -- the governed correction: proposed by the school admin, confirmed by the head of department
  perform dunia.sebagai('w14.admin');
  k := public.ajukan_koreksi_kunci(item, array[pilih], 'Sintetis: kunci soal ini dikoreksi (dunia audit L-166).');
  perform dunia.sebagai('w14.kaprodi');
  perform public.tegaskan_koreksi_kunci((k ->> 'koreksi')::uuid);
  perform dunia.sebagai(null);
  -- the state's own checks: she passes now, and the grant is approved and unused
  select mastery, safety_gate_passed into m, g from public.assessment_results x where x.session_id = s
     and not exists (select 1 from public.assessment_results y where y.supersedes_result_id = x.id);
  if g is not true then raise exception 'L166-izin-lewat: after the correction her result in force does not pass the gate (mastery %, gate %)', m, g; end if;
  perform dunia.simpan('l166.permintaan_lewat', req::text);
  perform dunia.simpan('l166.koreksi_lewat', k ->> 'koreksi');
  raise notice 'dunia: L166-izin-lewat (Sinta''s retake approved, then a confirmed key correction: mastery %, gate %)', m, g;
end $$;
