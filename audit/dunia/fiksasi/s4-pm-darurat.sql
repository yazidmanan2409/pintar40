-- Ruling 79's audit world, fixture s4-pm-darurat (S4 day-one leader-surface check and /pemeliharaan's staff words). Applied mid-walk; product functions as Admin PINTAR. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r record;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.stop_pintar_now(true, '{}'::uuid[], 'Sintetis: penghentian darurat (dunia audit S4)', 'HENTIKAN SEKARANG', '{}'::uuid[]);
  perform dunia.sebagai(null);
end $$;
