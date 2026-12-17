-- UNIT 19 (the owner approved it; Sharon's spec, 17 Dec): WHO MAY START A SITTING, ASKED OF THE DATABASE ITSELF.
-- start_learning_session asks may_start_assessment first and raises «cannot start this assessment: <REASON> (INV-27)» for
-- a refusal. Until now no executed test held three of its answers by the database's own words: another class's assignment
-- (NO_ACTIVE_MEMBERSHIP), another school's (NO_ACTIVE_ENROLMENT) and a suspended learner's own (PERSON_SUSPENDED). The
-- screens hold them by reading; this holds them by running the start as the signed-in learner (role authenticated, never
-- the service role), each case in its own block, always rolled back, on the bootstrap tenant.
--
-- An assignment belongs to a class or cohort node, not to a named learner: «another learner's assignment» is the
-- assignment of a node the caller has no active membership under.
--
--   U19-K00  the control: the learner's own valid assignment starts one sitting
--   U19-K01  the assignment of a class of the same school the learner is not in: NO_ACTIVE_MEMBERSHIP
--   U19-K02  the assignment of another school: NO_ACTIVE_ENROLMENT
--   U19-K03  the learner suspended, on their own valid assignment: PERSON_SUSPENDED
--   U19-K04  after each refusal no sitting row exists for the learner and the assignment, nor for any other person on it; and
--            the refusal's words carry no id, no name of the other class and no name of the other school
--
-- Each refusal is asserted by its exact words: «cannot start this assessment: <REASON> (INV-27)».
-- Reuses fable39's helpers (selftest.f39_luncur, f39_note); no change to supabase/.

create schema if not exists selftest;

create or replace function selftest.run_u19()
returns table (id text, area text, ok boolean, detail text)
language plpgsql set search_path = public, pg_temp as $u19$
declare
  SISWA constant text := 'boot-siswa@bootstrap.pintar.test';
  v_probs jsonb := '{}'::jsonb;
  v_case text; f record; v_aa uuid; v_person uuid; v_enrol uuid; v_own uuid;
  v_other uuid; v_other_name text; v_beta uuid; v_beta_name text; v_bkelas uuid;
  v_msg text; v_want text; v_n integer; v_n_other integer; v_first boolean;
begin
  foreach v_case in array array['U19-K00', 'U19-K01', 'U19-K02', 'U19-K03'] loop
    begin
      perform selftest.as_owner();
      select * into f from selftest.boot_fixture();
      select a.person_id into v_person from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = SISWA;
      select e.id into v_enrol from public.enrollments e where e.person_id = v_person and e.institution_id = f.inst and e.status = 'ACTIVE'
       order by e.created_at desc limit 1;
      if v_enrol is null then raise exception 'the bootstrap learner has no live enrolment'; end if;
      v_aa := selftest.f39_luncur(null);
      select aa.node_id into v_own from public.assessment_assignments aa where aa.id = v_aa;
      v_other_name := null; v_beta_name := null;

      if v_case = 'U19-K01' then
        select n.id, n.name into v_other, v_other_name from public.org_nodes n
         where n.institution_id = f.inst and n.kind = 'CLASS' and n.id <> v_own
           and not exists (select 1 from public.memberships m join public.org_nodes o on o.id = m.node_id
                            where m.enrollment_id = v_enrol and m.valid_to is null and (o.id = n.id or n.id = any (o.jalur)))
         order by n.created_at, n.id limit 1;
        if v_other is null then raise exception 'the fixture has no second class of the same school'; end if;
        update public.assessment_assignments x set node_id = v_other where x.id = v_aa;
        v_want := 'cannot start this assessment: NO_ACTIVE_MEMBERSHIP (INV-27)';
      elsif v_case = 'U19-K02' then
        select i.id, i.name into v_beta, v_beta_name from public.institutions i where i.slug like 'synth-beta-%' limit 1;
        select n.id, n.name into v_bkelas, v_other_name from public.org_nodes n where n.institution_id = v_beta and n.kind = 'CLASS' order by n.created_at, n.id limit 1;
        if v_bkelas is null then raise exception 'the fixture has no other school with a class'; end if;
        -- the assignment of another school, written with the table's triggers off for this one statement (the block is rolled back): the
        -- assignment guard itself refuses to make such a row (content of another institution), so the start's own answer is the only gate under test
        alter table public.assessment_assignments disable trigger user;
        update public.assessment_assignments x set institution_id = v_beta, node_id = v_bkelas where x.id = v_aa;
        alter table public.assessment_assignments enable trigger user;
        v_want := 'cannot start this assessment: NO_ACTIVE_ENROLMENT (INV-27)';
      elsif v_case = 'U19-K03' then
        insert into public.person_suspensions (person_id, category, started_by, started_at)
        values (v_person, 'ADMINISTRATIVE', (select p.id from public.persons p where p.id <> v_person order by p.id limit 1), now());
        v_want := 'cannot start this assessment: PERSON_SUSPENDED (INV-27)';
      end if;

      perform selftest.as_user(SISWA);
      v_msg := null;
      begin
        perform public.start_learning_session(v_aa);
      exception when others then v_msg := sqlerrm;
      end;
      perform selftest.as_owner();
      select count(*) into v_n from public.assessment_sessions s where s.person_id = v_person and s.assessment_assignment_id = v_aa;
      select count(*) into v_n_other from public.assessment_sessions s where s.assessment_assignment_id = v_aa and s.person_id <> v_person;

      if v_case = 'U19-K00' then
        if v_msg is not null then v_probs := selftest.f39_note(v_probs, v_case, 'the learner could not start their own valid assignment: ' || v_msg);
        elsif v_n <> 1 then v_probs := selftest.f39_note(v_probs, v_case, format('the start made %s sitting(s), not one', v_n)); end if;
      else
        if v_msg is distinct from v_want then
          v_probs := selftest.f39_note(v_probs, v_case, format('the refusal is «%s», expected «%s»', coalesce(v_msg, 'no refusal: the start succeeded'), v_want));
        end if;
        -- U19-K04, per case: no sitting for the learner and the assignment, none for anyone else on it, and no one named in the words
        if v_n <> 0 then v_probs := selftest.f39_note(v_probs, 'U19-K04', format('%s: %s sitting(s) exist for the learner on the refused assignment', v_case, v_n)); end if;
        if v_n_other <> 0 then v_probs := selftest.f39_note(v_probs, 'U19-K04', format('%s: %s sitting(s) exist for another person on the refused assignment', v_case, v_n_other)); end if;
        if v_msg ~* '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' then
          v_probs := selftest.f39_note(v_probs, 'U19-K04', v_case || ': the refusal carries an id: ' || v_msg);
        end if;
        if v_other_name is not null and position(v_other_name in coalesce(v_msg, '')) > 0 then
          v_probs := selftest.f39_note(v_probs, 'U19-K04', v_case || ': the refusal names the other class: ' || v_msg);
        end if;
        if v_beta_name is not null and position(v_beta_name in coalesce(v_msg, '')) > 0 then
          v_probs := selftest.f39_note(v_probs, 'U19-K04', v_case || ': the refusal names the other school: ' || v_msg);
        end if;
      end if;

      raise exception 'U19_UNDO';
    exception when others then
      perform selftest.as_owner();
      if sqlerrm <> 'U19_UNDO' then v_probs := selftest.f39_note(v_probs, v_case, 'the probe itself failed: ' || left(sqlerrm, 200)); end if;
    end;
  end loop;

  for id, area in values
    ('U19-K00', 'unit 19 -- the control: a learner starts their own valid assignment, one sitting'),
    ('U19-K01', 'unit 19 -- the assignment of a class of the same school the learner is not in: NO_ACTIVE_MEMBERSHIP'),
    ('U19-K02', 'unit 19 -- the assignment of another school: NO_ACTIVE_ENROLMENT'),
    ('U19-K03', 'unit 19 -- a suspended learner on their own valid assignment: PERSON_SUSPENDED'),
    ('U19-K04', 'unit 19 -- a refused start writes no sitting for anyone, and its words name no id, class or school') loop
    if v_probs ? id then
      ok := false;
      detail := format('%s problem(s): %s', jsonb_array_length(v_probs -> id),
                       (select string_agg(x, '; ') from jsonb_array_elements_text(v_probs -> id) x));
    else
      ok := true;
      detail := case id
        when 'U19-K00' then 'start_learning_session, run as the signed-in learner (role authenticated), starts one sitting on the learner''s own valid assignment'
        when 'U19-K01' then 'on the assignment of another class of the same school (the learner holds no active membership under it) the start raises «cannot start this assessment: NO_ACTIVE_MEMBERSHIP (INV-27)»'
        when 'U19-K02' then 'on the assignment of another school the start raises «cannot start this assessment: NO_ACTIVE_ENROLMENT (INV-27)»'
        when 'U19-K03' then 'the learner suspended, on their own valid assignment, the start raises «cannot start this assessment: PERSON_SUSPENDED (INV-27)»'
        else 'after each of the three refusals no sitting exists for the learner or for anyone else on that assignment, and the words carry no id, no class name and no school name'
      end;
    end if;
    return next;
  end loop;
  id := 'U19-DONE'; area := 'unit 19 reached its end'; ok := true; detail := 'done';
  return next;
end $u19$;
revoke all on function selftest.run_u19() from public;
