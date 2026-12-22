-- Ruling 79's audit world, fixture s4-pm-tempat (S4 spec E2): a PLANNED maintenance on one school only (the school of a waiting management decision), starting now,
-- by Admin PINTAR through the product's own schedule_maintenance. That school's writes are refused while it runs. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare inst uuid;
begin
  perform dunia.jaga();
  select institution_id into inst from public.management_decisions where state in ('AWAITING_REVIEW', 'UNDER_REVIEW') order by 1 limit 1;
  if inst is null then raise exception 's4-pm-tempat: no waiting decision'; end if;
  perform dunia.sebagai('pintar.admin1');
  perform public.schedule_maintenance(false, array[inst], now(), now() + interval '30 minutes', 'Sintetis: pemeliharaan satu sekolah.', 'Sintetis: alasan pemeliharaan', false, '{}'::uuid[], null);
  perform dunia.sebagai(null);
end $$;
