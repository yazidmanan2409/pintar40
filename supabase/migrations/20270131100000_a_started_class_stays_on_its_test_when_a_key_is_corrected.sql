-- KC1 · a confirmed answer-key correction moves only the assignments nobody has started (owner's rule, 7 Dec 2026).
--
-- THE ONE ROOT CAUSE: tegaskan_koreksi_kunci called koreksi_kunci_pindah for EVERY active assignment over the corrected
-- question, with no «not started» check; the check existed only in move_learning_assignment_release (RELEASE_MOVE_STARTED).
-- So a class part-way through a test was moved to the corrected release, and its later learners sat another test than
-- their classmates (Z-UX's P4 chain: one chapter, two definitions in one class).
--
-- THE RULE: a class that has started stays on its current release (its own test); a class that has not started moves to the
-- corrected release. Every sitting in every class is scored with the CORRECTED key, exactly as before: this migration does not
-- touch koreksi_kunci_saat_selesai, hitung_ulang_koreksi_kunci or the recalculation (guarded by KC1-D04).
--
--   (1) assignment_has_started(uuid): the ONE predicate. It is move_learning_assignment_release's own «RELEASE_MOVE_STARTED»
--       test, moved out unchanged (any session on the learning assignment or on any of its assessment assignments, any status:
--       a PRE-only start counts). The move and the correction both call it, so the two cannot drift. Internal: no client role.
--   (2) move_learning_assignment_release: its inline test replaced by the helper, in place; the refusal (PR060,
--       RELEASE_MOVE_STARTED, its message) is unchanged byte for byte.
--   (3) koreksi_kunci_pindah: restated from 20270115110000 with the check after the assignment's row lock; a started
--       assignment is SKIPPED (returns null), never refused: a refusal would fail the whole confirmation for the whole school.
--       The lock is the one a starting sitting waits on (assessment_sessions_release_is_its_course FOR KEY SHARE), so a start
--       that races the correction is either seen here or lands on the corrected release.
--   (4) tegaskan_koreksi_kunci: patched in place (its live text carries 20270117140000's change): a skip is never silent. The
--       confirmation's outcome (key_corrections.outcome, the audit row key_correction.confirmed, the returned jsonb) carries
--       penugasan_dilewati (the count) and daftar_dilewati (the assignment, its class, reason STARTED) for the assignments of the
--       corrected content's OWN school; the assignments of OTHER schools are ONE TOTAL in that jsonb (no per-school count, no school,
--       no class: the same shape for one other school or ten). Each school still learns its OWN skips (Sharon, 8 Dec): its notice row
--       (key_correction_notices.assignment_ids_dilewati, institution-scoped, append-only) and its own audit row
--       (key_correction.school_notified, and one LEARNING_RELEASE_LEFT row per skipped assignment, each carrying that school's
--       institution_id and the reason STARTED) name them; pemberitahuan_koreksi_kunci returns the
--       names of that school's own skipped classes to that school's own administrator only.
--
-- No data is written. Forward-only. Every function created or restated is revoked from the client roles by name and asserted.

-- (1) the one predicate
create or replace function public.assignment_has_started(p_assignment uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.assessment_sessions s
                  where s.learning_assignment_id = p_assignment
                     or s.assessment_assignment_id in (select aa.id from public.assessment_assignments aa
                                                        where aa.learning_assignment_id = p_assignment))
$$;
revoke all on function public.assignment_has_started(uuid) from public, anon, authenticated, service_role;
comment on function public.assignment_has_started(uuid) is
  'KC1: true once any sitting (any status) exists under the learning assignment or any of its assessment assignments. The one test behind RELEASE_MOVE_STARTED and behind a key correction leaving a started class on its test.';

-- (2) the move uses it; its refusal stays byte for byte
do $kc1$
declare v text; w text;
begin
  v := pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure);
  w := replace(v, $o$  if exists (select 1 from public.assessment_sessions s
              where s.learning_assignment_id = p_assignment
                 or s.assessment_assignment_id in (select aa.id from public.assessment_assignments aa
                                                    where aa.learning_assignment_id = p_assignment)) then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_STARTED',$o$,
$n$  if public.assignment_has_started(p_assignment) then
    raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_STARTED',$n$);
  if w = v then raise exception 'KC1: move_learning_assignment_release does not carry the started test where it did'; end if;
  execute w;
end $kc1$;

-- (3) the correction's move: a started assignment is skipped
create or replace function public.koreksi_kunci_pindah(p_assignment uuid, p_to_release uuid, p_correction uuid)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare a public.learning_assignments; v_target public.plp_releases; v_aa record; v_def public.assessment_definitions;
        v_cycle jsonb := '{}'::jsonb; v_repoint jsonb := '[]'::jsonb; v_left int; v_moved int; v_id uuid; k public.key_corrections;
begin
  select * into k from public.key_corrections where id = p_correction;
  select * into a from public.learning_assignments where id = p_assignment for update;
  -- KC1: a class that has started stays on its test. SKIPPED, never refused (the confirmation must not fail for the school);
  -- the caller records the skip. The row lock above is what a starting sitting waits on.
  if public.assignment_has_started(p_assignment) then return null; end if;
  select * into v_target from public.plp_releases where id = p_to_release;
  for v_aa in
    select aa.id, aa.assessment_definition_id as from_def, d.mode
      from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id
     where aa.learning_assignment_id = p_assignment and d.mode in ('PRE_TEST', 'POST_TEST') order by d.mode
  loop
    v_def := public.release_cycle_definition(p_to_release, v_aa.mode);
    if v_def.id is null then perform public.koreksi_tolak('CORRECTION_NOT_READY'); end if;
    update public.assessment_assignments set assessment_definition_id = v_def.id where id = v_aa.id;
    v_cycle := v_cycle || jsonb_build_object(case v_aa.mode when 'PRE_TEST' then 'pre_test' else 'post_test' end, v_def.id);
    v_repoint := v_repoint || jsonb_build_object('mode', v_aa.mode, 'from', v_aa.from_def, 'to', v_def.id);
  end loop;
  select count(distinct s.person_id) into v_left from public.assessment_sessions s
   where s.learning_assignment_id = p_assignment and s.plp_release_id = a.plp_release_id;
  select count(distinct m.enrollment_id) into v_moved from public.memberships m
   where m.node_id = a.node_id and m.valid_to is null
     and not exists (select 1 from public.assessment_sessions s where s.learning_assignment_id = p_assignment and s.enrollment_id = m.enrollment_id);
  insert into public.learning_assignment_release_moves (learning_assignment_id, institution_id, from_release_id, to_release_id,
    reason, moved_by_person_id, learners_moved, learners_left_in_place)
  values (p_assignment, a.institution_id, a.plp_release_id, p_to_release, 'Koreksi kunci jawaban: ' || k.reason,
          public.current_person_id(), v_moved, v_left)
  returning id into v_id;
  update public.learning_assignments
     set plp_release_id = p_to_release, course_id = v_target.course_id, learning_cycle = coalesce(learning_cycle, '{}'::jsonb) || v_cycle
   where id = p_assignment;
  perform public.audit_write('LEARNING_RELEASE_MOVED', 'learning_assignments', p_assignment::text, a.institution_id,
    jsonb_build_object('from_release', a.plp_release_id, 'to_release', p_to_release, 'from_course', a.course_id,
                       'to_course', v_target.course_id, 'learners_moved', v_moved, 'learners_left_in_place', v_left,
                       'cycle', v_repoint, 'reason', 'Koreksi kunci jawaban: ' || k.reason, 'by_key_correction', k.id));
  return v_id;
end $$;
revoke all on function public.koreksi_kunci_pindah(uuid, uuid, uuid) from public, anon, authenticated, service_role;

-- a school's own skips, kept with its notice (append-only: written once, at the confirmation)
alter table public.key_correction_notices add column assignment_ids_dilewati uuid[] not null default '{}';

-- (4) the confirmation records and returns every skip
do $kc1$
declare v text; w text;
begin
  v := pg_get_functiondef('public.tegaskan_koreksi_kunci(uuid)'::regprocedure);
  w := replace(v, $o$d record; v_ditarik boolean;$o$, $n$d record; v_lewat jsonb := '[]'::jsonb; v_lewat_n int := 0; v_lewat_sekolah jsonb := '{}'::jsonb; v_ai uuid; v_ditarik boolean;$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not declare where it did'; end if;
  v := w;
  w := replace(v, $o$      perform public.koreksi_kunci_pindah(la.id, v_rel, p_correction);
      v_pindah := v_pindah + 1;$o$,
$n$      if public.koreksi_kunci_pindah(la.id, v_rel, p_correction) is null then
        -- KC1: a started class stays on its test; the skip is counted, and listed for the corrected content's own school
        v_lewat_n := v_lewat_n + 1;
        select x.institution_id into v_ai from public.learning_assignments x where x.id = la.id;
        v_lewat_sekolah := jsonb_set(v_lewat_sekolah, array[v_ai::text], coalesce(v_lewat_sekolah -> v_ai::text, '[]'::jsonb) || to_jsonb(la.id));
        perform public.audit_write('LEARNING_RELEASE_LEFT', 'learning_assignments', la.id::text, v_ai,
          jsonb_build_object('by_key_correction', k.id, 'reason', 'STARTED', 'class', (select x.node_id from public.learning_assignments x where x.id = la.id)));
        if exists (select 1 from public.learning_assignments x where x.id = la.id and x.institution_id = k.institution_id) then
          v_lewat := v_lewat || jsonb_build_object('penugasan', la.id, 'alasan', 'STARTED',
                       'kelas', (select x.node_id from public.learning_assignments x where x.id = la.id));
        end if;
      else
        v_pindah := v_pindah + 1;
      end if;$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not move assignments where it did'; end if;
  v := w;
  w := replace(v, $o$'sesi_terbuka', v_n_buka, 'penugasan_dipindah', v_pindah,$o$,
                  $n$'sesi_terbuka', v_n_buka, 'penugasan_dipindah', v_pindah, 'penugasan_dilewati', v_lewat_n, 'daftar_dilewati', v_lewat,$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not write its outcome where it did'; end if;
  v := w;
  -- each school learns its OWN skips: the notice loop covers a school with skips and no recalculated sitting, and the notice row
  -- and the school's audit row carry them
  w := replace(v, $o$for v_inst in select (jsonb_object_keys(v_sekolah))::uuid loop$o$,
    $n$for v_inst in select t.x::uuid from (select jsonb_object_keys(v_sekolah) union select jsonb_object_keys(v_lewat_sekolah)) t(x) loop$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not loop over the schools where it did'; end if;
  v := w;
  w := replace(v, $o$insert into public.key_correction_notices (key_correction_id, institution_id, session_ids, certificate_review_ids)
    values (p_correction, v_inst, array(select (jsonb_array_elements_text(v_sekolah -> v_inst::text))::uuid), v_reviews);$o$,
    $n$insert into public.key_correction_notices (key_correction_id, institution_id, session_ids, certificate_review_ids, assignment_ids_dilewati)
    values (p_correction, v_inst, array(select (jsonb_array_elements_text(v_sekolah -> v_inst::text))::uuid), v_reviews,
            array(select (jsonb_array_elements_text(v_lewat_sekolah -> v_inst::text))::uuid));$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not write the notice where it did'; end if;
  v := w;
  w := replace(v, $o$'sittings', jsonb_array_length(v_sekolah -> v_inst::text),$o$,
    $n$'sittings', coalesce(jsonb_array_length(v_sekolah -> v_inst::text), 0), 'assignments_skipped', coalesce(jsonb_array_length(v_lewat_sekolah -> v_inst::text), 0),$n$);
  if w = v then raise exception 'KC1: tegaskan_koreksi_kunci does not audit the notice where it did'; end if;
  execute w;
end $kc1$;

-- (5) the school's own notice names its own skipped classes, to its own administrator only (the reader's own authority is unchanged)
do $kc1$
declare v text; w text;
begin
  v := pg_get_functiondef('public.pemberitahuan_koreksi_kunci(uuid)'::regprocedure);
  w := replace(v, $o$'jumlah_sesi', cardinality(n.session_ids),$o$,
    $n$'jumlah_sesi', cardinality(n.session_ids), 'jumlah_dilewati', cardinality(n.assignment_ids_dilewati),
             'kelas_dilewati', coalesce((select jsonb_agg(o.name order by o.name) from public.learning_assignments x join public.org_nodes o on o.id = x.node_id
                                          where x.id = any (n.assignment_ids_dilewati) and x.institution_id = p_institution), '[]'::jsonb),$n$);
  if w = v then raise exception 'KC1: pemberitahuan_koreksi_kunci does not carry its counts where it did'; end if;
  execute w;
end $kc1$;

-- the grants, asserted by name: an internal helper and the restated functions reach no client role
do $$
declare f text;
begin
  foreach f in array array['public.assignment_has_started(uuid)', 'public.koreksi_kunci_pindah(uuid,uuid,uuid)'] loop
    if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
                where p.oid = f::regprocedure and x.privilege_type = 'EXECUTE'
                  and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'authenticated', 'service_role')))) then
      raise exception 'KC1: % is reachable by a client role', f;
    end if;
  end loop;
  if position('assignment_has_started' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0
     or position('RELEASE_MOVE_STARTED' in pg_get_functiondef('public.move_learning_assignment_release(uuid,uuid,text)'::regprocedure)) = 0
     or position('assignment_has_started' in pg_get_functiondef('public.koreksi_kunci_pindah(uuid,uuid,uuid)'::regprocedure)) = 0
     or position('daftar_dilewati' in pg_get_functiondef('public.tegaskan_koreksi_kunci(uuid)'::regprocedure)) = 0
     or position('kelas_dilewati' in pg_get_functiondef('public.pemberitahuan_koreksi_kunci(uuid)'::regprocedure)) = 0 then
    raise exception 'KC1: a function does not carry the started rule';
  end if;
  if not has_function_privilege('authenticated', 'public.pemberitahuan_koreksi_kunci(uuid)', 'execute') then
    raise exception 'KC1: pemberitahuan_koreksi_kunci lost its grant to authenticated';
  end if;
  if not has_function_privilege('authenticated', 'public.tegaskan_koreksi_kunci(uuid)', 'execute') then
    raise exception 'KC1: tegaskan_koreksi_kunci lost its grant to authenticated';
  end if;
end $$;
