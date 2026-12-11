-- E4d (the receiver-read sweep): two screens read the nine content tables directly, and those tables are readable only under CAN_DRAFT in the OWNER's
-- school (their SELECT policies are one rule), so a school that only RECEIVES a release reached nothing there while its own content worked.
--
--   (1) ulang_bahan(p_penugasan): the Ulang page («Minta murid membaca ulang») needs the chapter's title and lessons and to know that the assessment is the
--       chapter's Uji Penguasaan. Its page read the assessment's definition, the course and its lessons straight from the tables, so a class on distributed
--       content got the refusal page. This read answers it. It authorises FIRST with what the act asks (request_lesson_review: CAN_ASSIGN_LEARNING over the
--       class) and answers every other caller, and every missing or other-mode object, the same NULL. It returns the chapter's title and its lessons' ids
--       and titles, in order: never an item, a stem, an option, a key, the owner's name, a count or a reason.
--   (2) asesmen_ringkas(p_penugasan[]): the same cause on the class's running-assessment list and the progress page: an assessment assignment's title, mode,
--       question count and whether it is ad hoc were embedded from assessment_definitions, so for a class on distributed content they came back empty (a blank
--       title and no mode). This read gives exactly those four fields to staff over the class (CAN_ASSIGN_LEARNING or CAN_VIEW_LEARNER_ROSTER, what keadaan_terbitan
--       asks of staff), and omits every assignment of any other caller: the same empty answer. Never an item, a stem, an option or an owner fact.
--   (3) keadaan_terbitan(p_learning_assignment) is patched in place: it says WHERE the class's move is made (`tempat`: STUDIO when the class's school owns the
--       release, PUSTAKA when it holds it by distribution), decided here by who holds the release, and `kursus_kepala` (the owner's newest package) is
--       returned only to the owner's own school, so a receiver is never handed an owner fact.
--
-- Data change: none. No policy is widened and no table is granted.

create or replace function public.ulang_bahan(p_penugasan uuid)
returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare aa public.assessment_assignments; d public.assessment_definitions; la public.learning_assignments; c public.courses;
begin
  select * into aa from public.assessment_assignments where id = p_penugasan;
  -- authorise first, with what the act asks (request_lesson_review), over the assessment's own class: the same NULL for every other reader and object
  if aa.id is null or public.current_person_id() is null or aa.learning_assignment_id is null
     or not public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id) then
    return null;
  end if;
  select * into d from public.assessment_definitions where id = aa.assessment_definition_id;
  if d.id is null or d.mode::text <> 'POST_TEST' then return null; end if;
  select * into la from public.learning_assignments where id = aa.learning_assignment_id;
  if la.id is null then return null; end if;
  select * into c from public.courses where id = la.course_id;
  return jsonb_build_object(
    'judul', c.title,
    'pelajaran', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'judul', l.title) order by m.ordinal, l.ordinal)
                             from public.modules m join public.lessons l on l.module_id = m.id
                            where m.course_id = la.course_id), '[]'::jsonb));
end $$;
revoke all on function public.ulang_bahan(uuid) from public, anon, authenticated, service_role;
grant execute on function public.ulang_bahan(uuid) to authenticated;
comment on function public.ulang_bahan(uuid) is
  'E4d: the chapter title and lesson titles of a class''s Uji Penguasaan, for the Ulang page. Authorises first with CAN_ASSIGN_LEARNING over the class; NULL for every other caller and object.';

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('ulang_bahan', 'STAFF',
  'E4d: the chapter title and its lessons'' ids and titles for the Ulang page, read for a class on the school''s own content or on distributed content alike. '
  || 'It authorises first with CAN_ASSIGN_LEARNING over the class (what request_lesson_review asks) and answers every other caller the same NULL. No item, key or owner fact.',
  'CAPABILITY', 'CAN_ASSIGN_LEARNING');

create function public.asesmen_ringkas(p_penugasan uuid[])
returns table (penugasan uuid, judul text, mode text, soal integer, adhoc boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  select aa.id, d.title, d.mode::text, d.item_count::integer, d.is_ad_hoc
    from public.assessment_assignments aa
    join public.assessment_definitions d on d.id = aa.assessment_definition_id
   where public.current_person_id() is not null
     and cardinality(coalesce(p_penugasan, '{}')) <= 500
     and aa.id = any (coalesce(p_penugasan, '{}'))
     and (public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id) or public.can_on_node('CAN_VIEW_LEARNER_ROSTER', aa.node_id))
$$;
revoke all on function public.asesmen_ringkas(uuid[]) from public, anon, authenticated, service_role;
grant execute on function public.asesmen_ringkas(uuid[]) to authenticated;
comment on function public.asesmen_ringkas(uuid[]) is
  'E4d: the title, mode, question count and ad-hoc flag of each given assessment assignment the caller is staff over (CAN_ASSIGN_LEARNING or CAN_VIEW_LEARNER_ROSTER over its class); every other assignment is omitted.';

insert into public.client_rpc_registry (function_name, exposure, note, authorization_kind, authorization_requirement)
values ('asesmen_ringkas', 'STAFF',
  'E4d: four fields (title, mode, question count, ad hoc) of the assessment assignments the caller is staff over, for the class''s running-assessment list and the progress page, '
  || 'on the school''s own content or distributed content alike. An assignment the caller has no staff capability over is omitted. No item, key or owner fact.',
  'CAPABILITY', 'CAN_ASSIGN_LEARNING');

do $e4d$
declare v text; w text;
begin
  v := pg_get_functiondef('public.keadaan_terbitan(uuid)'::regprocedure);
  w := replace(v, $o$    'kursus_kepala', case when r.replaced_by_release_id is not null then public.kursus_kepala(r.course_id) end);$o$,
    $n$    -- E4d: the owner's school is sent to the owner's package page, a school that holds the release by distribution to Pustaka; only the owner is handed
    -- the line's newest package (a receiver is never handed an owner fact)
    'tempat', case when r.institution_id = la.institution_id then 'STUDIO' else 'PUSTAKA' end,
    'kursus_kepala', case when r.replaced_by_release_id is not null and r.institution_id = la.institution_id then public.kursus_kepala(r.course_id) end);$n$);
  if w = v then raise exception 'E4d: keadaan_terbitan does not end where it did'; end if;
  execute w;
end $e4d$;

-- the grants, asserted by name
do $$
begin
  if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
              where p.oid = 'public.ulang_bahan(uuid)'::regprocedure and x.privilege_type = 'EXECUTE'
                and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role')))) then
    raise exception 'E4d: ulang_bahan is reachable by a role it must not reach';
  end if;
  if not has_function_privilege('authenticated', 'public.ulang_bahan(uuid)', 'execute') then
    raise exception 'E4d: ulang_bahan is not granted to authenticated';
  end if;
  if not exists (select 1 from pg_proc p where p.oid = 'public.ulang_bahan(uuid)'::regprocedure and p.prosecdef
                  and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%')) then
    raise exception 'E4d: ulang_bahan is not security definer with a pinned search_path';
  end if;
  if exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
              where p.oid = 'public.asesmen_ringkas(uuid[])'::regprocedure and x.privilege_type = 'EXECUTE'
                and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role')))) then
    raise exception 'E4d: asesmen_ringkas is reachable by a role it must not reach';
  end if;
  if not has_function_privilege('authenticated', 'public.asesmen_ringkas(uuid[])', 'execute') then
    raise exception 'E4d: asesmen_ringkas is not granted to authenticated';
  end if;
  if position('PUSTAKA' in pg_get_functiondef('public.keadaan_terbitan(uuid)'::regprocedure)) = 0 then
    raise exception 'E4d: keadaan_terbitan does not say where the move is made';
  end if;
end $$;
