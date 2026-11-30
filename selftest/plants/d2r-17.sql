-- d2r-17 — AR-A R1 UNDONE (Sharon ARA-VERIFY-9e4c2f7d): hasil_koreksi_saya's fact 2 restates the pass rule inline (the
-- mode, the gate, the mark) instead of sertifikat_hasil_lulus, so a sitting without official evidence still reads «Lulus».
do $d$ declare orig text; src text; begin
  orig := pg_get_functiondef('public.hasil_koreksi_saya(uuid)'::regprocedure);
  src := replace(orig, $r$'lulus', case when public.effective_evidence_class(p_session) = 'OFFICIAL' then public.sertifikat_hasil_lulus(p_session) end,$r$,
    $r$'lulus', case when s.mode = 'POST_TEST' and s.pass_mark is not null and v_kini.id is not null then coalesce(v_kini.safety_gate_passed, false) and v_kini.mastery >= s.pass_mark end,$r$);
  if src = orig then raise exception 'the plant did not reach fact 2'; end if;
  execute src;
end $d$;
