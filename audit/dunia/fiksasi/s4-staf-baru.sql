-- Ruling 79's audit world, fixture S4-staf-baru (Sharon, 22 Dec: a STAFF account set-up walked to its card). A new teacher of 8A who has not set up their account: the person, their school ID
-- and teaching role and the authorisation to activate are the product's own functions as the school admin; the sign-in user is linked by that authorisation (as dunia.murid_email). SYNTHETIC only.
do $$ begin perform set_config('app.seed_intent', 'synthetic', true); end $$;
do $$
declare p uuid; u uuid; st text;
begin
  perform dunia.jaga();
  insert into public.persons (display_name) values ('Sintetis Guru Baru') returning id into p;
  perform dunia.sebagai('smp.admin');
  perform public.issue_institutional_id(p, dunia.ambil('smp.sekolah')::uuid);
  perform public.grant_role(p, 'EDUCATOR', dunia.ambil('smp.kelas8a')::uuid, now() + interval '1 year');
  perform public.authorize_account_activation(p, 'EMAIL', 'guru.baru.s4@dunia.pintar.test', null);
  perform dunia.sebagai(null);
  u := dunia.auth_user('guru.baru.s4@dunia.pintar.test', 'Sintetis-GuruBaru-S4-72!', 'Sintetis Guru Baru', null);
  select s.state into st from public.account_setup s join public.accounts a on a.id = s.account_id where a.auth_user_id = u and a.person_id = p;
  if st is null or st = 'COMPLETE' then raise exception 'S4-staf-baru: the account is not waiting for set-up (state %)', st; end if;
end $$;
