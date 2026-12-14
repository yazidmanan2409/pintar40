-- E4c (button #7): the review of a certificate says BEFORE «Konfirmasi berlaku» is pressed that the result in force no longer passes.
--
-- putuskan_tinjauan_sertifikat refuses CONFIRMED on such a result (PR190 CERT_REVIEW_RESULT_NO_LONGER_PASSES, 20270125100000), so the
-- screen offered a button the database would refuse. The queue read now carries the answer, from the SAME rule function the refusal
-- asks (sertifikat_hasil_lulus), so the read and the press cannot drift apart. The read changes in place: one more key per row,
-- `hasil_masih_lulus`, a boolean. (Not `lulus`: that word, in the screens, is a learner's verdict, which the repository's
-- D5B-1 rule reads only beside its state; this is the certifying rule's own answer on the result in force.) Nothing else about the read changes: who may call it, what each row says, its grants.
--
-- It adds nothing the reader does not already hold: the row already carries the result in force's mastery (`sesudah`) and the
-- sitting's mark (`target`), and the refusal at press time already says the result no longer passes. The press stays the authority.
-- Data change: none.

do $e4c$
declare v text; w text;
begin
  v := pg_get_functiondef('public.tinjauan_sertifikat_antrean(uuid)'::regprocedure);
  w := replace(v, $o$             'target', (select ss.pass_mark from public.assessment_sessions ss where ss.id = v.session_id)) order by v.opened_at, v.id)$o$,
                  $n$             'target', (select ss.pass_mark from public.assessment_sessions ss where ss.id = v.session_id),
             'hasil_masih_lulus', public.sertifikat_hasil_lulus(v.session_id)) order by v.opened_at, v.id)$n$);
  if w = v then raise exception 'E4c: tinjauan_sertifikat_antrean does not hold the row it was to extend'; end if;
  execute w;
end $e4c$;

-- the grants are the read's own and unchanged, and the read carries the new key: an assertion, not a statement
do $$
begin
  if has_function_privilege('anon', 'public.tinjauan_sertifikat_antrean(uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.tinjauan_sertifikat_antrean(uuid)', 'execute') then
    raise exception 'E4c: the review queue read changed its grants';
  end if;
  if position('hasil_masih_lulus' in pg_get_functiondef('public.tinjauan_sertifikat_antrean(uuid)'::regprocedure)) = 0 then
    raise exception 'E4c: the review queue read does not carry hasil_masih_lulus';
  end if;
end $$;
