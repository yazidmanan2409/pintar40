-- u19-1 — may_start_assessment with its membership clause UNDONE: an assignment reaches a learner who holds no active membership
-- under its node (a class of the same school the learner is not in).
do $$
declare
  v text := pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure);
  a text := 'if not exists (select 1 from public.memberships m';
begin
  if (length(v) - length(replace(v, a, ''))) / length(a) <> 1 then raise exception 'u19-1: the membership clause is not found exactly once'; end if;
  execute replace(v, a, 'if false and not exists (select 1 from public.memberships m');
end $$;
