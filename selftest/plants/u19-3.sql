-- u19-3 — may_start_assessment with its suspension line UNDONE: a suspended learner starts a sitting on their own valid assignment.
do $$
declare
  v text := pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure);
  a text := 'if public.orang_ditangguhkan(v_person) then ok := false; reason := ''PERSON_SUSPENDED'';';
begin
  if (length(v) - length(replace(v, a, ''))) / length(a) <> 1 then raise exception 'u19-3: the suspension line is not found exactly once'; end if;
  execute replace(v, a, 'if false and public.orang_ditangguhkan(v_person) then ok := false; reason := ''PERSON_SUSPENDED'';');
end $$;
