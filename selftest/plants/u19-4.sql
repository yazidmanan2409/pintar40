-- u19-4 — start_learning_session with its refusal UNDONE: the answer of may_start_assessment is read and ignored, so the sitting is
-- written although the start was refused.
do $$
declare
  v text := pg_get_functiondef('public.start_learning_session(uuid)'::regprocedure);
  a text := 'if not v_ok then raise exception ''cannot start this assessment: % (INV-27)'', v_reason; end if;';
begin
  if (length(v) - length(replace(v, a, ''))) / length(a) <> 1 then raise exception 'u19-4: the refusal is not found exactly once'; end if;
  execute replace(v, a, 'if false and not v_ok then raise exception ''cannot start this assessment: % (INV-27)'', v_reason; end if;');
end $$;
