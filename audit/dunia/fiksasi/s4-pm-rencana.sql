-- Ruling 79's audit world, fixture s4-pm-rencana (S4 day-one leader-surface check and /pemeliharaan's staff words). Applied mid-walk; product functions as Admin PINTAR. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r record;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.schedule_maintenance(true, '{}'::uuid[], now(), now() + interval '60 minutes', 'Sintetis: pesan pemeliharaan untuk dicek.', 'Sintetis: alasan pemeliharaan', false, '{}'::uuid[], null);
  perform dunia.sebagai(null);
end $$;
