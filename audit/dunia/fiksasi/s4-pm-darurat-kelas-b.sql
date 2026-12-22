-- Ruling 79's audit world, fixture s4-pm-darurat-kelas-b (S4 day-one leader-surface check and /pemeliharaan's staff words). Applied mid-walk; product functions as Admin PINTAR. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r record;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.stop_pintar_now(false, array[dunia.ambil('smp.sekolah')::uuid], 'Sintetis: penghentian kelas (dunia audit S4)', 'HENTIKAN SEKARANG', array[dunia.ambil('smp.kelas8b')::uuid]);
  perform dunia.sebagai(null);
end $$;
