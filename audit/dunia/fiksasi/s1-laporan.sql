-- Ruling 79's audit world, fixture S1-laporan (S1-r1 R2, Z-UX, 16 Dec): a per-journey fixture applied AFTER the world and s1-terbuka (muat.sh --fiksasi s1-laporan). PRODUCT CALLS ONLY.
-- One OPEN wrong-key report on W14's question «Berapakah 7 × 8?» raised by W14's teacher (w14.guru) through kunci_laporan_kirim, so that the school administrator
-- (w14.admin) finds «Tutup laporan» on /studio/tinjau, whose radio group `sebab` can be refused. Synthetic.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r jsonb; item uuid := dunia.ambil('w14.soal_salah_kunci')::uuid;
begin
  perform dunia.jaga();
  if item is null then raise exception 'S1-laporan: W14 is not loaded'; end if;
  perform dunia.sebagai('w14.guru');
  r := public.kunci_laporan_kirim(item, 'KEY_WRONG', 'Sintetis: kunci soal ini tampak keliru (audit S1).');
  perform dunia.sebagai(null);
  if (select count(*) from public.key_reports where item_id = item and status = 'OPEN') <> 1 then raise exception 'S1-laporan: no open report on the question'; end if;
  raise notice 'dunia: S1-laporan (one open report on «7 × 8»: %)', r;
end $$;
