-- S2a early walk (Z-UX, 17 Dec; Second Eye's «Menunjuk admin sekolah pertama»): fixture S2C-tanpa-admin, applied to the base world (it holds the W16 helper dunia.sekolah), never part of the shared world.
--   One new school, «Sekolah Sintetis Tanpa Admin» (namespace TNA), made the way W16's schools are, and NO Admin sekolah is appointed. In its context the platform administrator (pintar.admin1)
--   finds «Menunjuk admin sekolah pertama» on Peran & akses; the platform's two people who hold nothing and are recorded at no school are its candidates. Key s2c.sekolah.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare s uuid;
begin
  perform dunia.jaga();
  s := dunia.sekolah('s2c', 'Sekolah Sintetis Tanpa Admin', 'dunia-s2c-tanpa-admin', 'TNA', 'Asia/Jakarta', 'SMP', 'Kelas 7', '7A');
  if exists (select 1 from public.role_assignments r where r.institution_id = s and r.role = 'INSTITUTION_ADMIN') then raise exception 'S2C-tanpa-admin: the school has an administrator'; end if;
  raise notice 'dunia: S2C-tanpa-admin (a school with no Admin sekolah: Sekolah Sintetis Tanpa Admin)';
end $$;
