-- d2r-19 — AR-A ruling 112 UNDONE (Sharon a223bb3c): hasil_koreksi_saya's fact 2 drops the OFFICIAL guard, so after an
-- integrity override lowers the sitting's evidence the learner reads «Belum lulus» beside a passing count.
do $d$ declare orig text; src text; begin
  orig := pg_get_functiondef('public.hasil_koreksi_saya(uuid)'::regprocedure);
  src := replace(orig, $r$case when public.effective_evidence_class(p_session) = 'OFFICIAL' then public.sertifikat_hasil_lulus(p_session) end$r$,
                       $r$public.sertifikat_hasil_lulus(p_session)$r$);
  if src = orig then raise exception 'the plant did not reach the OFFICIAL guard'; end if;
  execute src;
end $d$;
