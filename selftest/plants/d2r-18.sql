-- d2r-18 — AR-A R2 UNDONE (Sharon ARA-VERIFY-9e4c2f7d): hasil_koreksi_saya's fact 3 is the latest review CONFIRMED alone,
-- so a certificate the one helper (sertifikat_dipersoalkan) questions still reads «tetap berlaku».
do $d$ declare orig text; src text; begin
  orig := pg_get_functiondef('public.hasil_koreksi_saya(uuid)'::regprocedure);
  src := replace(orig, 'and not coalesce(public.sertifikat_dipersoalkan(public.sertifikat_sesi_kini(p_session)), false)', '');
  if src = orig then raise exception 'the plant did not reach fact 3'; end if;
  execute src;
end $d$;
