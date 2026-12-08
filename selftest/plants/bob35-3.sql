-- bob35-3 — A STARTED CYCLE IS MOVED. A learner's pre-test and post-test can come from two releases.
do $d$
declare orig text; src text;
begin
  orig := pg_get_functiondef('public.move_learning_assignment_release(uuid, uuid, text)'::regprocedure);
  -- RESTATED (KC1, then E3a): the started test is the one predicate assignment_has_started, asked through the one rule
  -- (release_move_blockers); the defect is the move no longer refusing on it
  src := replace(orig, $p$  if v_bk = 'RELEASE_MOVE_STARTED' then$p$, $p$  if false then$p$);
  if src = orig then raise exception 'the plant did not reach its clause'; end if;
  execute src;
end $d$;
