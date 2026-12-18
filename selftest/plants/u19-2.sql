-- u19-2 — may_start_assessment with its enrolment clause UNDONE: an assignment of another school reaches a learner who holds no
-- active enrolment at that school.
do $$
declare
  v text := pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure);
  a text := 'if v_enrol is null then ok := false; reason := ''NO_ACTIVE_ENROLMENT'';';
begin
  if (length(v) - length(replace(v, a, ''))) / length(a) <> 1 then raise exception 'u19-2: the enrolment clause is not found exactly once'; end if;
  execute replace(v, a, 'if false and v_enrol is null then ok := false; reason := ''NO_ACTIVE_ENROLMENT'';');
end $$;
