-- bob04-8 — A LESSON WITHOUT A PRE-TEST IS ASSIGNED. The pre-test check is gone.
do $d$
declare orig text; src text;
begin
  orig := pg_get_functiondef('public.assign_release_blockers(uuid, uuid, timestamp with time zone, timestamp with time zone)'::regprocedure);
  src := replace(orig, $p$  if d_pre.id is null then return query select 6, 'ASSIGN_PRE_TEST_MISSING'::text; end if;$p$, $p$  null;$p$);
  if src = orig then raise exception 'the plant did not reach its clause'; end if;
  execute src;
end $d$;
