-- Ruling 79's audit world, fixture s4-pm-akhiri (S4 day-one leader-surface check and /pemeliharaan's staff words). Applied mid-walk; product functions as Admin PINTAR. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare r record;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  for r in select id from public.maintenance_windows where ended_at is null loop perform public.change_maintenance(r.id, 'AKHIRI', 'Sintetis: selesai (dunia audit S4)'); end loop;
  perform dunia.sebagai(null);
end $$;
