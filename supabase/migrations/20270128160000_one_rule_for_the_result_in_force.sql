-- ---------------------------------------------------------------------------
-- AR-79 · AR-C row 1, C-1: THE RESULT IN FORCE, ONE RULE (Sharon's C-1 conditions, COMMON-CAUSES §6 and her
-- pre-review C; her approval 22:40Z with two rulings, recorded in ARC-BUILD.md). Writes no data.
--
--   * public.sesi_berlaku(person, learning assignment, mode): the sitting id of the result in force, the latest
--     FINALIZED sitting (Z V2's ordering: finalized_at desc nulls last, created_at desc). The id, never a value.
--     SECURITY INVOKER (Sharon (a)): its two callers are SECURITY DEFINER and authorise the person they pass, so it
--     reads with their rights; a stray future grant would run under the client's own RLS. Executable by no role.
--   * hasil_belajar_sesi_orang calls it instead of restating the rule (its shape, grants and registry row unchanged).
--   * my_cycle_state keeps its six columns and their meaning (the latest BEGUN sitting, the current attempt) and
--     appends pre_in_force and post_in_force (the result in force), then post_percobaan_ke (Sharon's ruling (a) on
--     ARC-KATA §3's {m}): the latest begun Uji Penguasaan sitting's own ordinal, a count only, so the result page can say
--     «Kesempatan ke-{m} sedang berjalan» without touching the open retake's id. Same own-assignment refusal, no person
--     parameter.
--     A TABLE return changes, so drop and create, with its grant and registry entry asserted.
--   * berlaku_murid_kelas(class, learner) (Sharon's ruling (b) on ARC-KATA §4, 01:02Z): the teacher's read of which of a
--     learner's finalised sittings in a class is in force, per assessment assignment and mode: each FINALIZED sitting's id
--     and percobaan_ke, whether it is the one sesi_berlaku names, and the sitting's captured purpose, bersertifikasi
--     (Sharon's ruling (a) on Daisy's fix 2, 02:56Z: the family of the teacher's verdict word, which the teacher already
--     knows from the assignment; through the same audience check). No scores, answers, timings, reasons or override
--     flags; the page joins it to the learner.result rows it already has. Authorised exactly as tujuan_belum_tercapai
--     (20270123130000): the reader holds a non-STUDENT learner.result audience role over this class and the learner is in
--     the class now; otherwise nothing. An overridden (not counted) sitting in force stays in force (L-134): nothing here
--     promotes an earlier attempt.
--   * The callers of sesi_berlaku are exactly these three (Sharon (b), widened by her §4 ruling); ARC-C102 pins it, with
--     a planted fourth caller.
-- ---------------------------------------------------------------------------

create function public.sesi_berlaku(p_person uuid, p_learning_assignment uuid, p_mode public.assessment_mode)
returns uuid
language sql stable security invoker set search_path = public, pg_temp
as $function$
  select s.id
    from public.assessment_sessions s
   where s.person_id = p_person and s.learning_assignment_id = p_learning_assignment
     and s.mode = p_mode and s.status = 'FINALIZED'
   order by s.finalized_at desc nulls last, s.created_at desc
   limit 1
$function$;
revoke all on function public.sesi_berlaku(uuid, uuid, public.assessment_mode) from public, anon, authenticated, service_role;

-- hasil_belajar_sesi_orang (Z V2, 20270123110000) with its `selesai` step replaced by the helper: the same rows,
-- the same shape, grants and registry row (create or replace keeps them).
create or replace function public.hasil_belajar_sesi_orang(p_person uuid)
 returns table(learning_assignment_id uuid, keadaan text, pre_session uuid, post_session uuid, ulang_berjalan boolean)
 language sql stable security definer set search_path to 'public', 'pg_temp'
as $function$
  with h as (
    -- my_learning_history's rows, for this person
    select la.id, la.status,
           exists (select 1 from public.enrollments e
                     join public.memberships m on m.enrollment_id = e.id and m.valid_to is null
                     join public.org_nodes n on n.id = m.node_id
                    where e.person_id = p_person and e.status = 'ACTIVE'
                      and (n.id = la.node_id or n.jalur @> array[la.node_id])) as kini
      from public.learning_assignments la
     where la.status in ('ACTIVE', 'ENDED', 'WITHDRAWN')
       and exists (select 1 from public.enrollments e
                     join public.memberships m on m.enrollment_id = e.id
                     join public.org_nodes n on n.id = m.node_id
                    where e.person_id = p_person
                      and m.academic_period_id is not distinct from la.academic_period_id
                      and (n.id = la.node_id or n.jalur @> array[la.node_id]))
  ),
  sesi as (
    select s.learning_assignment_id, s.mode, s.id, s.status, s.created_at
      from public.assessment_sessions s
     where s.person_id = p_person and s.learning_assignment_id in (select id from h)
       and s.mode in ('PRE_TEST', 'POST_TEST')
  ),
  -- the latest sitting of each test that was begun (for a chapter still under way)
  mulai as (
    select distinct on (x.learning_assignment_id, x.mode) x.*
      from sesi x order by x.learning_assignment_id, x.mode, x.created_at desc
  ),
  -- AR-C C-1: the result in force of each test, by the one rule (sesi_berlaku), whatever was begun or ended after it
  c0 as (
    select h.id, h.status, h.kini,
           public.sesi_berlaku(p_person, h.id, 'PRE_TEST') as pre_fin,
           public.sesi_berlaku(p_person, h.id, 'POST_TEST') as post_fin,
           exists (select 1 from mulai a where a.learning_assignment_id = h.id) as ada
      from h
  ),
  c as (
    select c0.*, (select x.created_at from sesi x where x.id = c0.post_fin) as post_fin_pada from c0
  ),
  k as (
    select c.*,
           case when c.post_fin is not null then 'SELESAI'
                when (c.status <> 'ACTIVE' or not c.kini) and c.pre_fin is not null then 'DITUTUP_AWAL'
                when c.status = 'ACTIVE' and c.kini and c.ada then 'BERJALAN'
           end as keadaan
      from c
  )
  select k.id, k.keadaan,
         case when k.keadaan in ('SELESAI', 'DITUTUP_AWAL') then k.pre_fin end,
         case when k.keadaan = 'SELESAI' then k.post_fin end,
         k.keadaan = 'SELESAI' and exists (
           select 1 from sesi x
            where x.learning_assignment_id = k.id and x.mode = 'POST_TEST'
              and x.status in ('CREATED', 'IN_PROGRESS', 'PAUSED') and x.created_at > k.post_fin_pada)
    from k where k.keadaan is not null
$function$;
-- ADR-0021 (F06-S01): a function written in a migration revokes EXECUTE from PUBLIC in that migration; as V2 left it
revoke all on function public.hasil_belajar_sesi_orang(uuid) from public, anon, authenticated, service_role;

-- my_cycle_state: the six columns and their meaning kept (the latest BEGUN sitting: the current attempt), the result in
-- force appended. Its body is the live one: 20270113150000 made it read my_learning_history() (a closed lesson's own
-- result stays readable, F38-W07), not my_learning_assignments(). Drop and create (a TABLE return changes), with the grant and the registry entry restated and asserted.
drop function public.my_cycle_state(uuid);
create function public.my_cycle_state(p_learning_assignment uuid)
returns table (pre_assignment uuid, pre_session uuid, pre_status public.session_status,
               post_assignment uuid, post_session uuid, post_status public.session_status,
               pre_in_force uuid, post_in_force uuid, post_percobaan_ke smallint)
language plpgsql stable security definer set search_path = public, pg_temp as $function$
declare v_person uuid;
begin
  v_person := public.current_person_id();
  if v_person is null
     or not exists (select 1 from public.my_learning_history() m
                     where m.learning_assignment_id = p_learning_assignment) then
    perform public.assign_refuse('CYCLE_NOT_ASSIGNED');
  end if;
  return query
  with aa as (
    select a.id, d.mode
      from public.assessment_assignments a
      join public.assessment_definitions d on d.id = a.assessment_definition_id
     where a.learning_assignment_id = p_learning_assignment
  ),
  latest as (
    select distinct on (s.mode) s.mode, s.id, s.status, s.percobaan_ke
      from public.assessment_sessions s
     where s.person_id = v_person and s.learning_assignment_id = p_learning_assignment
     order by s.mode, s.created_at desc
  )
  select (select id from aa where mode = 'PRE_TEST'),
         (select id from latest where mode = 'PRE_TEST'),
         (select status from latest where mode = 'PRE_TEST'),
         (select id from aa where mode = 'POST_TEST'),
         (select id from latest where mode = 'POST_TEST'),
         (select status from latest where mode = 'POST_TEST'),
         public.sesi_berlaku(v_person, p_learning_assignment, 'PRE_TEST'),
         public.sesi_berlaku(v_person, p_learning_assignment, 'POST_TEST'),
         (select percobaan_ke from latest where mode = 'POST_TEST');
end $function$;
revoke all on function public.my_cycle_state(uuid) from public, anon;
grant execute on function public.my_cycle_state(uuid) to authenticated;

update public.client_rpc_registry
   set note = 'where the learner is in the cycle: the current attempt of each test (the latest begun sitting, as before) '
           || 'and, AR-C C-1, the result in force of each (pre_in_force, post_in_force: the latest finalised sitting, '
           || 'by sesi_berlaku), as sitting ids, never values; and post_percobaan_ke, the current attempt''s own '
           || 'ordinal, a count only'
 where function_name = 'my_cycle_state';

-- berlaku_murid_kelas: the teacher's read of the result in force among a learner's finalised sittings in one class.
create function public.berlaku_murid_kelas(p_class uuid, p_learner uuid)
returns table (assessment_assignment_id uuid, mode public.assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean,
               bersertifikasi boolean, dapat_dihitung boolean)
language plpgsql stable security definer set search_path = public, pg_temp as $function$
declare
  v_me uuid; v_inst uuid; v_jalur uuid[]; v_cat text; v_aud public.app_role[];
begin
  v_me := public.current_person_id();
  if v_me is null or p_class is null or p_learner is null then return; end if;

  select n.institution_id, n.jalur into v_inst, v_jalur
    from public.org_nodes n where n.id = p_class and n.kind = 'CLASS';
  if v_inst is null then return; end if;

  -- the audiences the catalogue gives the learner's record, less the learner's own (as tujuan_belum_tercapai)
  v_cat := public.current_metric_catalogue();
  select array(select a from unnest(m.allowed_audiences) a where a <> 'STUDENT') into v_aud
    from public.metric_definitions m
   where m.catalogue_version = v_cat and m.metric_id = 'learner.result';
  if v_aud is null or cardinality(v_aud) = 0 then return; end if;

  -- the reader stands over THIS class
  if not exists (select 1 from public.role_assignments ra
                  where ra.person_id = v_me
                    and ra.revoked_at is null
                    and now() >= ra.valid_from and now() < ra.valid_until
                    and ra.role = any (v_aud)
                    and ra.scope_node_id is not null
                    and v_jalur @> array[ra.scope_node_id]) then
    return;
  end if;

  -- the learner is in this class now
  if not exists (select 1 from public.memberships m
                   join public.enrollments e on e.id = m.enrollment_id
                  where m.node_id = p_class and m.valid_to is null
                    and e.person_id = p_learner and e.institution_id = v_inst
                    and e.status in ('PENDING', 'ACTIVE')) then
    return;
  end if;

  return query
    select s.assessment_assignment_id, s.mode, s.id, s.percobaan_ke,
           s.id is not distinct from public.sesi_berlaku(p_learner, s.learning_assignment_id, s.mode),
           s.bersertifikasi,
           -- Sharon C-B2 (09:39Z): whether THIS sitting can be counted (an integrity review's set-aside, AR-B L-134), per
           -- sitting, so the teacher's label is the sitting's own and never the latest-begun row's
           not public.sesi_disisihkan_bagi_saya(s.id)
      from public.assessment_sessions s
     where s.person_id = p_learner
       and s.institution_id = v_inst
       and s.class_node_id = p_class
       and s.status = 'FINALIZED'
       -- Sharon C-B1 (09:39Z): only sittings in a learning context this reader may see: never a professional-learning
       -- release (as daftar_pengerjaan refuses one), and the same context rule the official views read
       and not exists (select 1 from public.learning_assignments la
                         where la.id = s.learning_assignment_id and public.release_is_professional(la.plp_release_id))
       and public.row_in_learning_context(s.plp_release_id)
     order by s.assessment_assignment_id, s.mode, s.finalized_at desc nulls last, s.created_at desc;
end $function$;
revoke all on function public.berlaku_murid_kelas(uuid, uuid) from public, anon;
grant execute on function public.berlaku_murid_kelas(uuid, uuid) to authenticated;

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('berlaku_murid_kelas', 'STAFF',
   'AR-C §4 (L-43, L-55): which of a learner''s finalised sittings in this class is the result in force (by sesi_berlaku), '
   || 'with each sitting''s id, own ordinal (percobaan_ke) and captured purpose (bersertifikasi, Sharon''s ruling (a) on '
   || 'Daisy''s fix 2: the verdict word''s family, which the teacher already knows from the assignment), and whether it can '
   || 'be counted (dapat_dihitung, never why; Sharon C-B2); no scores, answers, timings or reasons; academic learning '
   || 'context only, never a professional-learning sitting (Sharon C-B1). '
   || 'Nothing unless the reader holds a non-STUDENT learner.result audience role over the class and the learner is in it now.',
   'CAPABILITY', 'CAN_VIEW_LEARNER_RESULT');

-- ---------------------------------------------------------------------------
-- TERMINAL VERIFICATION (ADR-0014). Structural; selftest/arc-c1.test.ts (ARC-C101, ARC-C102) proves the behaviour.
-- ---------------------------------------------------------------------------
do $$
declare v_callers text;
begin
  if (select p.prosecdef from pg_proc p where p.oid = 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)'::regprocedure) then
    raise exception 'AR-C C-1: sesi_berlaku must be SECURITY INVOKER';
  end if;
  if has_function_privilege('anon', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute')
     or has_function_privilege('authenticated', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute')
     or has_function_privilege('service_role', 'public.sesi_berlaku(uuid, uuid, public.assessment_mode)', 'execute') then
    raise exception 'AR-C C-1: sesi_berlaku is executable by a client role';
  end if;
  select string_agg(p.proname, ',' order by p.proname) into v_callers
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ~ '\msesi_berlaku\s*\(' and p.proname <> 'sesi_berlaku';
  if v_callers is distinct from 'berlaku_murid_kelas,hasil_belajar_sesi_orang,my_cycle_state' then
    raise exception 'AR-C C-1: the callers of sesi_berlaku are %, not exactly berlaku_murid_kelas, hasil_belajar_sesi_orang and my_cycle_state', v_callers;
  end if;
  if not has_function_privilege('authenticated', 'public.my_cycle_state(uuid)', 'execute')
     or has_function_privilege('anon', 'public.my_cycle_state(uuid)', 'execute') then
    raise exception 'AR-C C-1: my_cycle_state''s grants moved';
  end if;
  if not exists (select 1 from public.client_rpc_registry where function_name = 'my_cycle_state' and note ~ 'post_in_force' and note ~ 'post_percobaan_ke') then
    raise exception 'AR-C C-1: my_cycle_state is not declared with the result in force';
  end if;
  if pg_get_functiondef('public.my_cycle_state(uuid)'::regprocedure) !~ 'public\.my_learning_history\(\)' then
    raise exception 'AR-C C-1: my_cycle_state no longer reads my_learning_history (a closed lesson''s result must stay readable)';
  end if;
  if has_function_privilege('authenticated', 'public.hasil_belajar_sesi_orang(uuid)', 'execute')
     or has_function_privilege('anon', 'public.hasil_belajar_sesi_orang(uuid)', 'execute') then
    raise exception 'AR-C C-1: hasil_belajar_sesi_orang became client-callable';
  end if;
  if pg_get_function_result('public.my_cycle_state(uuid)'::regprocedure) !~ 'post_status session_status, pre_in_force uuid, post_in_force uuid, post_percobaan_ke smallint\)$' then
    raise exception 'AR-C C-1: my_cycle_state does not keep its six columns and append the three (nine in all)';
  end if;
  -- Z V2's own assertion, restated: the summary still takes the latest FINALIZED sitting, now through the helper
  if pg_get_functiondef('public.hasil_belajar_sesi_orang(uuid)'::regprocedure) !~ 'sesi_berlaku\(p_person, h\.id, ''POST_TEST''\)' then
    raise exception 'AR-C C-1: hasil_belajar_sesi_orang no longer reads the result in force through sesi_berlaku';
  end if;
  -- §4: the teacher's read (Sharon's ruling (b)): SECDEF with a pinned search_path, no public or anon, authenticated,
  -- a STAFF/CAPABILITY registry row
  if not (select p.prosecdef and coalesce(array_to_string(p.proconfig, ',') ~ 'search_path=public, pg_temp', false)
            from pg_proc p where p.oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure) then
    raise exception 'AR-C §4: berlaku_murid_kelas must be SECURITY DEFINER with search_path pinned';
  end if;
  -- Sharon C-B1 and C-B2 (09:39Z): its rows are filtered by learning context and say per sitting whether they can be counted
  if (select p.prosrc from pg_proc p where p.oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)
     !~ 'not public\.sesi_disisihkan_bagi_saya\(s\.id\)' then
    raise exception 'AR-C C-B2: berlaku_murid_kelas does not ask sesi_disisihkan_bagi_saya of each sitting (L-134)';
  end if;
  if (select p.prosrc from pg_proc p where p.oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)
     !~ 'public\.release_is_professional\(la\.plp_release_id\)' or
     (select p.prosrc from pg_proc p where p.oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)
     !~ 'public\.row_in_learning_context\(s\.plp_release_id\)' then
    raise exception 'AR-C C-B1: berlaku_murid_kelas lists sittings outside the reader''s learning context';
  end if;
  if has_function_privilege('anon', 'public.berlaku_murid_kelas(uuid, uuid)', 'execute')
     or not has_function_privilege('authenticated', 'public.berlaku_murid_kelas(uuid, uuid)', 'execute')
     or exists (select 1 from aclexplode((select proacl from pg_proc where oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)) x
                 where x.grantee = 0) then
    raise exception 'AR-C §4: berlaku_murid_kelas''s grants are not authenticated only';
  end if;
  if not exists (select 1 from public.client_rpc_registry where function_name = 'berlaku_murid_kelas' and exposure = 'STAFF'
                    and authorization_kind = 'CAPABILITY' and authorization_requirement = 'CAN_VIEW_LEARNER_RESULT') then
    raise exception 'AR-C §4: berlaku_murid_kelas is not declared STAFF / CAPABILITY CAN_VIEW_LEARNER_RESULT';
  end if;
  if pg_get_function_result('public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)
       <> 'TABLE(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean, bersertifikasi boolean, dapat_dihitung boolean)' then
    raise exception 'AR-C §4: berlaku_murid_kelas returns more or other than ids, ordinals, the in-force mark, the captured purpose and whether it can be counted';
  end if;
end $$;
