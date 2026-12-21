-- Ruling 79's audit world, fixture S3b-nama: after W14's certificates are issued (terbitkan.mjs), the platform admin corrects the name of one holder
-- (Ratih) through the product's own function, so that her certificate's record differs and «Terbitkan ulang» is offered. SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid := ((dunia.ambil('w14.murid_terbit'))::jsonb ->> 'person')::uuid;
begin
  perform dunia.jaga();
  perform dunia.sebagai('pintar.admin1');
  perform public.correct_person_name(p, 'Ratih Kusuma Dewi', 'Sintetis: nama pemegang diperbaiki (dunia audit S3b).');
  perform dunia.sebagai(null);
end $$;
