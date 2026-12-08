-- bob35-3 — A STARTED CYCLE IS MOVED. A learner's pre-test and post-test can come from two releases.
do $d$
declare orig text; src text;
begin
  orig := pg_get_functiondef('public.move_learning_assignment_release(uuid, uuid, text)'::regprocedure);
  -- RESTATED (KC1): the started test is the one predicate assignment_has_started; the defect is the move no longer asking it
  src := replace(orig, $p$  if public.assignment_has_started(p_assignment) then$p$, $p$  if false and public.assignment_has_started(p_assignment) then$p$);
  if src = orig then raise exception 'the plant did not reach its clause'; end if;
  execute src;
end $d$;
