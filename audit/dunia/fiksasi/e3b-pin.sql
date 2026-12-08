-- Ruling 79's audit world, fixture E3B-pin (Bob 08:45Z: E3b, every PIN-recovery refusal carries «lupa.pin.reset_sekolah»). Two refusal states a walk
-- cannot reach in minutes, each made by the product's own calls:
--   e3b.belum   Wulan (w2.murid_baru, set-up NOT done) sets her personal PIN as herself (set_my_pin) and stops there: her PIN matches but her
--               account is not complete → recovery_by_pin NOT_ELIGIBLE → AKUN_BELUM_AKTIF
--   e3b.tangguh Rizky's (w5.murid) PINTAR ID is taken up the recovery ladder by the product's own recovery_by_pin, three wrong PINs a level; between
--               levels the lock's end is moved to the past (TIME MOVED FORWARD, as w10-kunci does), until the ladder is SUSPENDED → PIN_DITANGGUHKAN.
--               Captures labelled «keadaan fiksasi: kunci PIN dimajukan sampai ditangguhkan».
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare v_id text; n int; r record; lv int;
begin
  perform dunia.jaga();
  perform dunia.sebagai('w2.murid_baru');
  perform public.set_my_pin('6153');
  perform dunia.sebagai(null);
  perform dunia.simpan('e3b.belum.pin', '6153');
  select p.pintar_id into v_id from public.persons p where p.id = ((dunia.ambil('w5.murid'))::jsonb ->> 'person')::uuid;
  if v_id is null then raise exception 'E3B-pin: w5.murid has no PINTAR ID'; end if;
  perform dunia.simpan('e3b.tangguh.id', v_id);
  for n in 1 .. 12 loop
    select * into r from public.recovery_by_pin(v_id, '0000', encode(gen_random_bytes(32), 'hex'));
    select level into lv from public.recovery_ladder where typed_id = v_id;
    exit when lv >= 3;
    update public.recovery_ladder set locked_until = clock_timestamp() - interval '1 second' where typed_id = v_id and locked_until is not null;
  end loop;
  if lv is distinct from 3 then raise exception 'E3B-pin: the ladder did not reach SUSPENDED (level %)', lv; end if;
  raise notice 'dunia: E3B-pin: Wulan PIN set, set-up not done; % suspended after % wrong PINs', v_id, n;
end $$;
