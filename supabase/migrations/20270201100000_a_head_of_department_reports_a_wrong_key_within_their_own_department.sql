-- E7b (C-8, L-71; owner decision 12 Dec): a head of department reports a wrong key, and only within their own appointment.
--
-- Two pieces, the minimum (Sharon's marks of 13 Dec, E7B-DESIGN-MARKS.md; Bob's go of 13 Dec):
--
--   1. ONE HoD-scope expression, `kunci_hod_lingkup(person, node)`: «this person holds a LIVE HEAD_OF_DEPARTMENT role whose scope node is
--      an ancestor-or-equal of this node». management_scope_over_node admits a DEAN as well, so it is not the gate here. E7's
--      kunci_pelapor_sekolah gave a head of department the whole SCHOOL (`ra.institution_id = s.institution_id`, scope_node_id unread);
--      it now asks this helper, so the raise, the state read and the new list share ONE authority.
--   2. A NEW narrow read, `kunci_soal_lingkup(node, after)`: the questions presented in finished, academic sittings at or below the node,
--      each with its text, its options with the key in force, whether that key was corrected, and how many finished sittings presented it.
--      NOTHING about a learner, a sitting, a class, an answer, a count per option, a score, a time, a device, an integrity signal or Question
--      Health. teacher_question_evidence (learner-level, EDUCATOR-only) is not touched. And `kunci_soal_ringkas(node)`: two counts for the
--      node page (how many of the school's reported questions here, how many decided).
--
-- Authorise FIRST, one refusal (E7's PR230 REPORT_NOT_ALLOWED) for no node, a node outside the appointment, a DEAN, an EDUCATOR, an
-- administrator, a learner, nobody signed in, and a malformed cursor. The work per call is bounded: candidate questions are the items of the
-- courses the in-scope sittings were sat on; one page is at most 200 questions chosen by keyset BEFORE any per-question count; each count
-- is an index probe on presented_items_item_idx. A school-root head never scans every presented item on a page.

-- ═══════════════════════════════════════════════════════════ the one HoD-scope expression
create or replace function public.kunci_hod_lingkup(p_person uuid, p_node uuid)
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select p_person is not null and p_node is not null and exists (
    select 1 from public.role_assignments ra
      join public.org_nodes n on n.id = p_node and n.institution_id = ra.institution_id
     where ra.person_id = p_person and ra.role = 'HEAD_OF_DEPARTMENT'
       and ra.revoked_at is null and now() >= ra.valid_from and now() < ra.valid_until
       and ra.scope_node_id is not null and n.jalur @> array[ra.scope_node_id])
$$;
revoke all on function public.kunci_hod_lingkup(uuid, uuid) from public, anon, authenticated, service_role;
comment on function public.kunci_hod_lingkup(uuid, uuid) is
  'E7b: does this person hold a live HEAD_OF_DEPARTMENT role whose scope node is an ancestor-or-equal of this node. The one expression kunci_pelapor_sekolah and kunci_soal_lingkup both ask. Internal.';

-- ═══════════════════════════════════════════════════════════ who may raise: E7's authority, the head of department now bounded by the appointment
create or replace function public.kunci_pelapor_sekolah(p_person uuid, p_item uuid)
returns uuid language sql stable security definer set search_path = public, pg_temp as $$
  select s.institution_id
    from public.presented_items pi
    join public.assessment_sessions s on s.id = pi.session_id
   where p_person is not null and p_item is not null
     and pi.item_id = p_item
     and s.status in ('SUBMITTED', 'FINALIZED')
     and coalesce(s.class_node_id, s.cohort_node_id) is not null
     and not public.session_is_professional(s.id)
     and (exists (select 1 from public.role_assignments ra
                   where ra.person_id = p_person and ra.revoked_at is null
                     and now() >= ra.valid_from and now() < ra.valid_until
                     and ra.role = 'EDUCATOR' and ra.scope_node_id is not null
                     and (select o.jalur from public.org_nodes o where o.id = coalesce(s.class_node_id, s.cohort_node_id))
                         @> array[ra.scope_node_id])
          or public.kunci_hod_lingkup(p_person, coalesce(s.class_node_id, s.cohort_node_id)))
   order by s.institution_id limit 1
$$;
revoke all on function public.kunci_pelapor_sekolah(uuid, uuid) from public, anon, authenticated, service_role;

-- ═══════════════════════════════════════════════════════════ the read
-- Questions at or below p_node that the caller's school's finished sittings presented. THE PAGES are a keyset on the question's id ALONE (unique, so a
-- total order; the cursor is the id of the last question shown and the next page is everything after it): a report raised between two pages can neither
-- skip nor repeat a question, and a question never changes page. Within ONE page the questions the caller's school has reported come first.
-- The cursor p_after is that id: a malformed one is refused like every other non-case, and a well-formed one that names no question of the scope is only a position.
create or replace function public.kunci_soal_lingkup(p_node uuid, p_after text default null)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id(); v_school uuid; v_id uuid := '00000000-0000-0000-0000-000000000000';
        v_out jsonb; v_sit uuid[]; v_kursus uuid[];
begin
  -- AUTHORISE FIRST (before any read): one refusal for every non-case, a malformed cursor included
  if v_me is null or not public.kunci_hod_lingkup(v_me, p_node)
     or (p_after is not null and p_after !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') then
    perform public.laporan_tolak('REPORT_NOT_ALLOWED');
  end if;
  if p_after is not null then v_id := p_after::uuid; end if;
  select n.institution_id into v_school from public.org_nodes n where n.id = p_node;

  -- the in-scope finished, academic, counted sittings of the school at or below the node, and the courses they were sat on: read ONCE
  select coalesce(array_agg(s.id), '{}'), coalesce(array_agg(distinct r.course_id), '{}') into v_sit, v_kursus
    from public.assessment_sessions s
    join public.org_nodes pl on pl.id = coalesce(s.class_node_id, s.cohort_node_id)
    join public.plp_releases r on r.id = s.plp_release_id
   where s.institution_id = v_school and s.status in ('SUBMITTED', 'FINALIZED')
     and pl.jalur @> array[p_node]
     and not public.session_is_professional(s.id)
     and not public.sesi_disisihkan_bagi_saya(s.id);
  if cardinality(v_sit) = 0 then return jsonb_build_object('questions', '[]'::jsonb, 'next', null); end if;

  with sit as materialized (select u.id from unnest(v_sit) u(id)),
  kand as (                           -- candidate questions: the items of the courses those sittings were sat on
    select i.id as item_id
      from public.items i
      join public.lessons l on l.id = i.lesson_id
      join public.modules m on m.id = l.module_id
     where m.course_id = any (v_kursus)),
  halaman as materialized (           -- ONE PAGE, chosen before any per-question work: the first 201 after the cursor, by question id, that were presented
                                      -- in scope. Each candidate is PROBED through presented_items_item_idx, in id order, until 201 are found
    select k.item_id
      from kand k
     where k.item_id > v_id
       and exists (select 1 from public.presented_items p join sit on sit.id = p.session_id where p.item_id = k.item_id)
     order by k.item_id
     limit 201),
  isi_halaman as materialized (select h.item_id from (select item_id from halaman order by item_id limit 200) h),
  hitung as (                         -- how many in-scope finished sittings presented each question of the page: ONE grouped pass over the page's questions
    select p.item_id, count(*) as n
      from public.presented_items p
     where p.item_id in (select item_id from isi_halaman) and p.session_id = any (v_sit)
     group by p.item_id),
  sit_koreksi as materialized (       -- the sittings (rare) that carry a recorded key correction, found once
    select sit.id from sit where exists (select 1 from public.assessment_result_bases b where b.session_id = sit.id)),
  kunci_item as (                     -- the key in force for a question of the page, where a governed correction recorded one (as teacher_question_evidence reads it)
    select p.item_id, (jsonb_agg(to_jsonb(k.kunci) order by k.pada desc) filter (where k.kunci is not null)) -> 0 as kunci
      from public.presented_items p
      join sit_koreksi sk on sk.id = p.session_id
      cross join lateral public.kunci_berlaku_sesi(sk.id) k
     where p.item_id in (select item_id from isi_halaman) and k.item_id = p.item_id
     group by p.item_id),
  isi as (
    select h.item_id, hi.n as disajikan,
           case when exists (select 1 from public.key_reports kr where kr.institution_id = v_school and kr.item_id = h.item_id) then 0 else 1 end as rank,
           nullif(ki.kunci, to_jsonb(public.soal_kunci(h.item_id))) as kunci
      from isi_halaman h
      join hitung hi on hi.item_id = h.item_id
      left join kunci_item ki on ki.item_id = h.item_id)
  select jsonb_build_object(
           'questions', coalesce((
             select jsonb_agg(jsonb_build_object(
                      'item_id', q.item_id, 'stem', i.stem, 'stimulus', i.stimulus,
                      'options', (select coalesce(jsonb_agg(jsonb_build_object('label', o.label, 'body', o.body,
                                                                               'is_key', coalesce(q.kunci ? o.label, o.is_correct)) order by o.label), '[]'::jsonb)
                                    from public.item_options o where o.item_id = q.item_id),
                      'key_corrected', q.kunci is not null, 'presented', q.disajikan) order by q.rank, q.item_id)
               from isi q join public.items i on i.id = q.item_id), '[]'::jsonb),
           -- a 201st question existed: the cursor is the LAST question shown (the 200th), and the next page starts after it; else none
           'next', (select h.item_id::text from (select item_id from halaman order by item_id offset 199 limit 1) h
                     where (select count(*) from halaman) > 200))
    into v_out;
  return v_out;
end $$;
revoke all on function public.kunci_soal_lingkup(uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.kunci_soal_lingkup(uuid, text) to authenticated;
comment on function public.kunci_soal_lingkup(uuid, text) is
  'E7b: for a head of department, the questions presented in finished academic sittings at or below the node (within their live appointment): text, options with the key in force, key_corrected, presented. No learner, sitting, class, answer, option count, score, time, device, integrity or Question Health. One refusal (PR230 REPORT_NOT_ALLOWED) for every non-case.';

-- ═══════════════════════════════════════════════════════════ the node page's one line
-- How many questions here the caller's school has reported, and how many of those are decided (a report that left OPEN). Same gate, same refusal.
create or replace function public.kunci_soal_ringkas(p_node uuid)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_me uuid := public.current_person_id(); v_school uuid; v_out jsonb;
begin
  if v_me is null or not public.kunci_hod_lingkup(v_me, p_node) then perform public.laporan_tolak('REPORT_NOT_ALLOWED'); end if;
  select n.institution_id into v_school from public.org_nodes n where n.id = p_node;
  select jsonb_build_object('dilaporkan', count(*), 'diputuskan', count(*) filter (where r.status <> 'OPEN'))
    into v_out
    from (select distinct on (kr.item_id) kr.item_id, kr.status
            from public.key_reports kr
           where kr.institution_id = v_school
             and exists (select 1 from public.presented_items p
                           join public.assessment_sessions s on s.id = p.session_id
                           join public.org_nodes pl on pl.id = coalesce(s.class_node_id, s.cohort_node_id)
                          where p.item_id = kr.item_id and s.institution_id = v_school and s.status in ('SUBMITTED', 'FINALIZED')
                            and pl.jalur @> array[p_node] and not public.session_is_professional(s.id))
           order by kr.item_id, kr.created_at desc, kr.id desc) r;
  return v_out;
end $$;
revoke all on function public.kunci_soal_ringkas(uuid) from public, anon, authenticated, service_role;
grant execute on function public.kunci_soal_ringkas(uuid) to authenticated;
comment on function public.kunci_soal_ringkas(uuid) is
  'E7b: for a head of department, how many questions at or below the node their school has reported and how many are decided. Counts only; one refusal for every non-case.';

-- ═══════════════════════════════════════════════════════════ the client door
insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement) values
  ('kunci_soal_lingkup', 'STAFF',
   'E7b: a head of department (a live HEAD_OF_DEPARTMENT role whose scope node is an ancestor-or-equal of the node) reads the questions of finished academic sittings at or below the node: '
   || 'text, options with the key in force, key_corrected, how many sittings presented it; no learner, sitting, class, answer, option count or score. Authorises first; PR230 for every other caller.',
   'SCOPE', 'HEAD_OF_DEPARTMENT'),
  ('kunci_soal_ringkas', 'STAFF',
   'E7b: for the same head of department, how many questions at or below the node their school has reported and how many are decided; counts only; PR230 for every other caller.',
   'SCOPE', 'HEAD_OF_DEPARTMENT')
on conflict (function_name) do update set exposure = excluded.exposure, note = excluded.note,
  authorization_kind = excluded.authorization_kind, authorization_requirement = excluded.authorization_requirement;

-- ═══════════════════════════════════════════════════════════ what stands (the last block; a refusal here undoes the migration)
do $$
declare f text; r record;
begin
  foreach f in array array['kunci_soal_lingkup(uuid,text)', 'kunci_soal_ringkas(uuid)'] loop
    if not has_function_privilege('authenticated', 'public.' || f, 'execute')
       or has_function_privilege('anon', 'public.' || f, 'execute')
       or has_function_privilege('service_role', 'public.' || f, 'execute')
       or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                   where p.oid = ('public.' || f)::regprocedure and a.grantee = 0) then
      raise exception 'E7b: % is not executable by authenticated alone', f;
    end if;
  end loop;
  foreach f in array array['kunci_hod_lingkup(uuid,uuid)', 'kunci_pelapor_sekolah(uuid,uuid)'] loop
    if has_function_privilege('authenticated', 'public.' || f, 'execute') or has_function_privilege('anon', 'public.' || f, 'execute')
       or has_function_privilege('service_role', 'public.' || f, 'execute')
       or exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                   where p.oid = ('public.' || f)::regprocedure and a.grantee = 0) then
      raise exception 'E7b: % is reachable by a client role', f;
    end if;
  end loop;
  for r in select p.proname, p.proconfig, pg_get_function_identity_arguments(p.oid) as args from pg_proc p
            where p.pronamespace = 'public'::regnamespace and p.proname in ('kunci_hod_lingkup', 'kunci_soal_lingkup', 'kunci_soal_ringkas', 'kunci_pelapor_sekolah') loop
    if r.proconfig is null or not exists (select 1 from unnest(r.proconfig) c where c like 'search_path=%') then
      raise exception 'E7b: % has no pinned search_path', r.proname;
    end if;
    if r.args ~* '(institution|sekolah|person|pelapor|orang)' and r.proname not in ('kunci_hod_lingkup', 'kunci_pelapor_sekolah') then
      raise exception 'E7b: % takes a school or a person as an argument', r.proname;
    end if;
  end loop;
  if (select count(*) from public.client_rpc_registry where function_name in ('kunci_soal_lingkup', 'kunci_soal_ringkas')
        and authorization_kind = 'SCOPE' and authorization_requirement = 'HEAD_OF_DEPARTMENT') <> 2 then
    raise exception 'E7b: the two client functions are not registered once each';
  end if;
  -- the one access path the reads rely on exists already (asserted, never created here)
  if not exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'presented_items' and indexname = 'presented_items_item_idx') then
    raise exception 'E7b: presented_items_item_idx is missing';
  end if;
  -- the raise and the list share ONE authority: both ask the helper, and the old school-wide branch is gone
  if position('kunci_hod_lingkup' in pg_get_functiondef('public.kunci_pelapor_sekolah(uuid,uuid)'::regprocedure)) = 0
     or position('ra.institution_id = s.institution_id' in pg_get_functiondef('public.kunci_pelapor_sekolah(uuid,uuid)'::regprocedure)) > 0
     or position('kunci_hod_lingkup' in pg_get_functiondef('public.kunci_soal_lingkup(uuid,text)'::regprocedure)) = 0
     or position('kunci_hod_lingkup' in pg_get_functiondef('public.kunci_soal_ringkas(uuid)'::regprocedure)) = 0 then
    raise exception 'E7b: the raise and the reads do not share the one head-of-department expression';
  end if;
end $$;
