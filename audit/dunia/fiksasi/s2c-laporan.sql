-- S2a early walk (Z-UX, 17 Dec; Second Eye's «Laporan masalah» move form): fixture S2C-laporan, applied to the base world, never part of the shared world.
--   SMP Cendekia's teacher (smp.guru8a) files ONE problem report through the product's own function (submit_support_report), stopping the class first, so that Konfigurasi's «Laporan masalah»
--   (the school administrator's page and the platform's) lists a report with «Ubah» for its next step. Synthetic text. Key s2c.laporan (the report id).
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r jsonb; n int;
begin
  perform dunia.jaga();
  perform dunia.sebagai('smp.guru8a');
  r := public.submit_support_report('/mengajar', null, 'Sintetis: membuka kelas 8A', 'Daftar murid terbuka', 'Halaman kosong (uji S2a)', true, null, null);
  perform dunia.sebagai(null);
  select count(*) into n from public.support_reports;
  if n < 1 then raise exception 'S2C-laporan: no report was recorded'; end if;
  perform dunia.simpan('s2c.laporan', coalesce(r ->> 'id', r::text));
  raise notice 'dunia: S2C-laporan (one problem report from SMP Cendekia''s teacher, the class stopped)';
end $$;
