-- bob35-4 — A TARGET WITH NO CYCLE DEFINITION IS MOVED TO. The cycle silently keeps the old definition.
-- RESTATED (E3a): the refusal now comes from the one rule (release_move_blockers) the move asks before the loop; the defect is the
-- move no longer refusing on it AND the loop skipping the assignment whose target has no definition, as the old plant did.
do $d$
declare orig text; src text; mid text;
begin
  orig := pg_get_functiondef('public.move_learning_assignment_release(uuid, uuid, text)'::regprocedure);
  mid := replace(orig, $p$  if v_bk = 'RELEASE_MOVE_NO_CYCLE_DEFINITION' then$p$, $p$  if false then$p$);
  if mid = orig then raise exception 'the plant did not reach its clause'; end if;
  src := replace(mid, $p$    v_def := public.release_cycle_definition(p_to_release, v_aa.mode);$p$,
                      $p$    v_def := public.release_cycle_definition(p_to_release, v_aa.mode);
    if v_def.id is null then continue; end if;$p$);
  if src = mid then raise exception 'the plant did not reach its loop'; end if;
  execute src;
end $d$;
