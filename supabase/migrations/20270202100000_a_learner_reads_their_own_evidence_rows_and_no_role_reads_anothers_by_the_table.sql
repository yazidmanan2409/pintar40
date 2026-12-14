-- P1: least privilege on the DIRECT read of per-learner evidence (owner direction of 14 Dec: administrative authority alone does not confer
-- unrestricted access to individual students' answers; exceptional access is purpose-bound, authorised and audited).
-- READ-ACCESS-UNIT-PROPOSAL.md (accepted by Sharon with nine conditions), HOD-NARROW-READ-NOTE.md.
--
-- WHAT CHANGES. `presented_items_select` and `responses_select` (the one predicate, written out in each) admitted three arms:
--   1. the sitting's own learner;
--   2. a professional-learning sitting and the platform administrator (`is_system_admin()`);
--   3. an ACADEMIC sitting and a person holding BOTH CAN_REVIEW_INTEGRITY and CAN_VIEW_LEARNER_RESULT at the sitting's node.
-- Arm 3 is removed from BOTH policies. In a school it admitted a head of department; everywhere it admitted the platform administrator, who
-- meets every node. Arms 1 and 2 stay as they are: a learner reads their own rows, and the professional-learning arm is unchanged.
--
-- WHAT DOES NOT CHANGE. No grant: `authenticated` keeps table SELECT on both tables and the policy decides the rows (revoking the grant is a
-- separate decision). No function: the 30 definer functions that name `presented_items` and the 21 that name `responses` read as their owner and
-- never evaluate the policy; no screen and no `src/` code reads either table. The exceptional path is the one that exists:
-- `jawaban_untuk_pemeriksaan` (a role with CAN_REVIEW_INTEGRITY at the sitting's node, an academic sitting, an integrity observation still
-- undecided, a stated reason of 10 to 500 characters, an audit record). `assessment_sessions_select` and `integrity_signals_select` are untouched.
--
-- ONE AUTHORITY, TWO WRITTEN COPIES (Sharon's condition 1). A single named helper called by both policies was MEASURED first, on a world of
-- 103,218 presented items and 103,218 responses: an unfiltered read took about 10.1 s for a learner, a head over the school and the platform
-- administrator, over the 8 s bound of the `authenticated` role; the same predicate written inline took 64 to 67 ms (today's three-arm text: 67 to
-- 169 ms). So the predicate stays inline in each policy, and the two texts are asserted EQUAL apart from the table's name (below; and by P1-D04).
--
-- ONE TRANSACTION, FORWARD ONLY. Both policies are dropped and created in this one file, which the migration runner applies as one transaction,
-- so there is no instant at which either table has no policy; a failed assertion below rolls the whole file back. A reversal is a new migration;
-- none is deleted.

drop policy presented_items_select on public.presented_items;
create policy presented_items_select on public.presented_items for select to authenticated using (
  exists (select 1 from public.assessment_sessions s
           where s.id = presented_items.session_id
             and (s.person_id = public.current_person_id()
                  or (public.release_is_professional(s.plp_release_id) and public.is_system_admin()))));

drop policy responses_select on public.responses;
create policy responses_select on public.responses for select to authenticated using (
  exists (select 1 from public.assessment_sessions s
           where s.id = responses.session_id
             and (s.person_id = public.current_person_id()
                  or (public.release_is_professional(s.plp_release_id) and public.is_system_admin()))));

comment on policy presented_items_select on public.presented_items is
  'P1: the sitting''s own learner, or the platform administrator on a professional-learning sitting. No role at a node reads these rows by the table; the purpose-bound path is jawaban_untuk_pemeriksaan.';
comment on policy responses_select on public.responses is
  'P1: the sitting''s own learner, or the platform administrator on a professional-learning sitting. No role at a node reads these rows by the table; the purpose-bound path is jawaban_untuk_pemeriksaan.';

-- ═══════════════════════════════════════════════════════════ what stands (the last word)
do $$
declare t text; v_n integer; v_pi text; v_re text; v_roles text;
begin
  -- exactly one policy on each table, a SELECT for authenticated alone (no window, no second policy)
  foreach t in array array['presented_items', 'responses'] loop
    select count(*), string_agg(distinct p.roles::text, ',') into v_n, v_roles from pg_policies p where p.schemaname = 'public' and p.tablename = t;
    if v_n <> 1 or v_roles <> '{authenticated}' then
      raise exception 'P1: % has % policies for roles %, expected one for authenticated', t, v_n, v_roles;
    end if;
    if not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t and p.policyname = t || '_select' and p.cmd = 'SELECT') then
      raise exception 'P1: % has no %_select SELECT policy', t, t;
    end if;
    if not (select c.relrowsecurity from pg_class c where c.oid = ('public.' || t)::regclass) then
      raise exception 'P1: row security is off on %', t;
    end if;
  end loop;
  -- the two texts are the same predicate: equal once the table's own name is made the same
  select replace(p.qual, 'presented_items', 'T') into v_pi from pg_policies p where p.schemaname = 'public' and p.tablename = 'presented_items';
  select replace(p.qual, 'responses', 'T') into v_re from pg_policies p where p.schemaname = 'public' and p.tablename = 'responses';
  if v_pi is distinct from v_re then
    raise exception 'P1: the two policies are not one predicate: [%] against [%]', v_pi, v_re;
  end if;
  -- arm 3 is gone: neither text asks a capability of a node, and both keep the two arms
  if v_pi ~* '(can_on_node|CAN_REVIEW_INTEGRITY|CAN_VIEW_LEARNER_RESULT)' then
    raise exception 'P1: a policy still asks a capability at a node';
  end if;
  if position('current_person_id()' in v_pi) = 0 or position('is_system_admin()' in v_pi) = 0 or position('release_is_professional(' in v_pi) = 0 then
    raise exception 'P1: a policy lost the learner arm or the professional-learning arm';
  end if;
  -- the grants are as they were: authenticated SELECT only, anon and PUBLIC nothing
  foreach t in array array['presented_items', 'responses'] loop
    if not has_table_privilege('authenticated', 'public.' || t, 'SELECT')
       or has_table_privilege('authenticated', 'public.' || t, 'INSERT') or has_table_privilege('authenticated', 'public.' || t, 'UPDATE')
       or has_table_privilege('authenticated', 'public.' || t, 'DELETE')
       or has_table_privilege('anon', 'public.' || t, 'SELECT')
       or exists (select 1 from pg_class c, aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a where c.oid = ('public.' || t)::regclass and a.grantee = 0) then
      raise exception 'P1: the table grants of % are not as before (authenticated SELECT only)', t;
    end if;
  end loop;
  -- the exceptional path still exists and is still audited
  if to_regprocedure('public.jawaban_untuk_pemeriksaan(uuid,text)') is null
     or position('audit_write' in pg_get_functiondef('public.jawaban_untuk_pemeriksaan(uuid,text)'::regprocedure)) = 0 then
    raise exception 'P1: jawaban_untuk_pemeriksaan is missing or no longer writes its audit record';
  end if;
end $$;
