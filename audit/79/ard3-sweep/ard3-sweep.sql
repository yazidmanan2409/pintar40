-- ARD3 sweep (Sharon 19:13Z): can the PRODUCT, by calls alone, put sittings of two definitions in one class's chapter cell?
-- Local stack only. Read-only in effect: every probe runs in a sub-block that is rolled back; nothing is committed.
-- World: the audit world + fixture ard2-kisi, on main's migrations (18e238b9). The chains under test use only the product's
-- own functions as the personas who may call them (dunia.sebagai). Setup (a learner) uses the world's helper, stated where it is used.
\set ON_ERROR_STOP on
set client_min_messages = notice;

create or replace function pg_temp.ev(p_metric text, p_node uuid, p_who text default 'w18.dekan') returns text language plpgsql as $$
declare v jsonb;
begin
  perform dunia.sebagai(p_who);
  v := public.metric_evaluate(p_metric, p_node, dunia.ambil('boot.sekolah')::uuid);
  perform dunia.sebagai(null);
  return left(v::text, 900);
exception when others then perform dunia.sebagai(null); return 'ERR ' || sqlstate || ' ' || sqlerrm;
end $$;

do $$
declare
  A jsonb := dunia.ambil('ard2.bab_a')::jsonb;
  rel uuid := (A ->> 'rilis')::uuid; kur uuid := (A ->> 'kursus')::uuid; inst uuid := dunia.ambil('boot.sekolah')::uuid;
  k8v uuid := dunia.ambil('ard2.kelas8v')::uuid; k8w uuid := dunia.ambil('ard2.kelas8w')::uuid; k8s uuid := dunia.ambil('ard2.kelas8s')::uuid;
  r jsonb; msg text; det text; n int;
begin
  raise notice '== BASELINE (the world as built: 8V mixed, direct-SQL assignment) ==';
  raise notice 'B0 8V chapter_mastery %', pg_temp.ev('class.chapter_mastery', k8v);
  raise notice 'B0 8V comprehension  %', pg_temp.ev('class.comprehension', k8v);
  raise notice 'B0 8V net_gain       %', pg_temp.ev('class.net_gain', k8v);

  raise notice '== P1 re-assign after a new version ==';
  -- a) a new version of the POST_TEST on a published chapter
  begin
    perform dunia.sebagai('w18.guru');
    perform public.save_assessment_definition(null, jsonb_build_object('institution_id', inst, 'course_id', kur, 'mode', 'POST_TEST',
      'title', 'Uji Penguasaan — Bangun Datar', 'item_count', 3, 'bank_type', 'TEST'));
    raise notice 'P1a: a new version WAS created (unexpected)';
  exception when others then perform dunia.sebagai(null); raise notice 'P1a new version of the POST_TEST on the published chapter: REFUSED % | %', sqlstate, sqlerrm; end;
  -- b) changing an interpretive field of the existing definition (this would be a new version)
  begin
    perform dunia.sebagai('w18.guru');
    perform public.save_assessment_definition((A ->> 'def_up')::uuid, jsonb_build_object('attempt_limit', 5));
    raise notice 'P1b: the existing definition WAS changed (unexpected)';
  exception when others then perform dunia.sebagai(null); raise notice 'P1b change an interpretive field of v1 on the published chapter: REFUSED % | %', sqlstate, sqlerrm; end;
  -- c) the same release to the same class
  begin
    perform dunia.sebagai('w14.admin');
    perform public.assign_release(rel, k8v, null, null);
    raise notice 'P1c: assigned twice (unexpected)';
  exception when others then perform dunia.sebagai(null); raise notice 'P1c assign_release(same release, same class 8V): REFUSED % | detail % | %', sqlstate, coalesce((select 1),0), sqlerrm; end;
  -- d) the same release to a second class: which definitions does it resolve to?
  begin
    perform dunia.sebagai('w14.admin');
    r := public.assign_release(rel, k8w, null, null);
    perform dunia.sebagai(null);
    raise notice 'P1d assign_release(release A, 8W): %', r;
    raise notice 'P1d the definitions it resolved to: %', (select string_agg(d.title || ' v' || d.version || ' ' || d.mode || ' ' || coalesce('course', 'module'), ' | ' order by d.mode)
        from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id
       where aa.learning_assignment_id = (r ->> 'learning_assignment')::uuid);
    raise notice 'P1d the release''s approved POST definitions (course-level first, newest version first): %',
        (select string_agg(d.title || ' v' || d.version || case when d.course_id is null then ' (module)' else ' (course)' end, ' > ' order by (d.course_id is null), d.version desc)
           from public.assessment_definitions d join public.plp_releases x on x.id = rel
          where d.mode = 'POST_TEST' and d.status = 'APPROVED' and not d.is_ad_hoc and (d.course_id = x.course_id or d.module_id in (select m.id from public.modules m where m.course_id = x.course_id)));
    raise notice 'P1d the definition 8V holds (direct-SQL assignment): %', (select string_agg(distinct d.title || ' v' || d.version, ' | ') from public.assessment_assignments aa
        join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.node_id = k8v and d.mode = 'POST_TEST');
    raise exception using errcode = 'P0001', message = 'ROLLBACK_P1';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK_P1' then raise notice 'P1d REFUSED % | %', sqlstate, sqlerrm; end if; end;

  raise notice '== P2 withdraw then re-assign ==';
  raise notice 'P2 product functions that end or withdraw a learning assignment: %', (select coalesce(string_agg(p.proname, ', '), 'none') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosrc ilike '%learning_assignments%' and (p.prosrc ilike '%set status = ''WITHDRAWN''%' or p.prosrc ilike '%set status = ''ENDED''%' or p.prosrc ilike '%status = ''WITHDRAWN''%') and p.proname not like '%trigger%'
        and p.prokind = 'f' and has_function_privilege('authenticated', p.oid, 'execute'));
  begin
    perform dunia.sebagai('w14.admin');
    perform public.withdraw_release(rel, 'sweep probe: withdraw the release to see what happens to its assignments');
    perform dunia.sebagai(null);
    raise notice 'P2a withdraw_release as the school admin (CAN_PUBLISH): accepted';
    raise notice 'P2a assignments of the release after the withdrawal: %', (select string_agg(la.status::text || ' x' || c, ', ') from (select la.status, count(*) c from public.learning_assignments la where la.plp_release_id = rel group by la.status) la);
    begin
      perform dunia.sebagai('w14.admin'); perform public.assign_release(rel, k8w, null, null);
      raise notice 'P2b assigned a withdrawn release (unexpected)';
    exception when others then perform dunia.sebagai(null); raise notice 'P2b assign_release(withdrawn release, 8W): REFUSED % | %', sqlstate, sqlerrm; end;
    raise exception using errcode = 'P0001', message = 'ROLLBACK_P2';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK_P2' then raise notice 'P2a withdraw_release as the school admin (CAN_PUBLISH): REFUSED % | %', sqlstate, sqlerrm; end if; end;
end $$;

-- P3, P4, P5 in one chain: a key correction after sittings exist (the two-person path), with a learner whose Pemetaan Awal was sat BEFORE it
-- and whose Uji Penguasaan is sat AFTER it, and a learner who sits both after. Class 8S (5 learners, one test, v1) is the class.
do $$
declare
  A jsonb := dunia.ambil('ard2.bab_a')::jsonb; rel uuid := (A ->> 'rilis')::uuid; inst uuid := dunia.ambil('boot.sekolah')::uuid;
  k8s uuid := dunia.ambil('ard2.kelas8s')::uuid; ang uuid := dunia.ambil('ard2.ang')::uuid;
  item uuid; kunci_lama text; kunci_baru text; k jsonb; t jsonb; r2 uuid; la uuid; aa_pre uuid; aa_post uuid; s uuid; n int; rec record;
begin
  raise notice '== P4/P5 key correction after sittings, then sittings on both sides of it (class 8S) ==';
  raise notice 'P4 before: 8S chapter_mastery %', pg_temp.ev('class.chapter_mastery', k8s);
  begin
    -- setup, not under test: two more learners of 8S (the world's own helper)
    perform dunia.murid_email('swp.m1', 'swp.m1@dunia.pintar.test', 'Sintetis-SwpM1-8!', 'Rani Setyowati', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    perform dunia.murid_email('swp.m2', 'swp.m2@dunia.pintar.test', 'Sintetis-SwpM2-8!', 'Dimas Prakoso', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    perform dunia.murid_email('swp.m3', 'swp.m3@dunia.pintar.test', 'Sintetis-SwpM3-8!', 'Siti Aminah', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    perform dunia.murid_email('swp.m4', 'swp.m4@dunia.pintar.test', 'Sintetis-SwpM4-8!', 'Bima Santoso', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    perform dunia.murid_email('swp.m5', 'swp.m5@dunia.pintar.test', 'Sintetis-SwpM5-8!', 'Nadia Utami', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    perform dunia.murid_email('swp.m6', 'swp.m6@dunia.pintar.test', 'Sintetis-SwpM6-8!', 'Hadi Kurniawan', 'boot.sekolah', 'boot.ta', 'w18.prog', array['ard2.ang', 'ard2.kelas8s'], 'w14.admin', true);
    -- m1 sits the Pemetaan Awal BEFORE the correction (on the release as it stands)
    perform dunia.duduk('swp.m1', (A ->> 'pa')::uuid);
    -- the question to correct: one the learners saw on the Uji Penguasaan
    select p.item_id into item from public.presented_items p join public.assessment_sessions ss on ss.id = p.session_id
      join public.items i on i.id = p.item_id where ss.mode = 'POST_TEST' and ss.class_node_id = k8s and i.stem like 'Persegi panjang 8 cm%' limit 1;
    select o.label into kunci_lama from public.item_options o where o.item_id = item and o.is_correct limit 1;
    select o.label into kunci_baru from public.item_options o where o.item_id = item and not o.is_correct order by o.label limit 1;
    raise notice 'P4 correction target: key % -> %', kunci_lama, kunci_baru;
    perform dunia.sebagai('w14.admin');
    k := public.ajukan_koreksi_kunci(item, array[kunci_baru], 'Sintetis: kunci soal ini dikoreksi (sweep ARD3).');
    perform dunia.sebagai('w18.kaprodi');
    t := public.tegaskan_koreksi_kunci((k ->> 'koreksi')::uuid);
    perform dunia.sebagai(null);
    r2 := (t ->> 'terbitan_koreksi')::uuid;
    raise notice 'P4 confirmed: new release %, assignments moved %, sittings recalculated %', r2, t ->> 'penugasan_dipindah', t ->> 'dihitung_ulang';
    for rec in select c.name, la.plp_release_id, (la.plp_release_id = r2) as pada_r2,
                      (select string_agg(d.mode::text || ':' || d.title || ' v' || d.version, ' / ' order by d.mode) from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la.id) as def
                 from public.learning_assignments la join public.org_nodes c on c.id = la.node_id where c.parent_id = ang and c.name in ('8S (dunia)','8T (dunia)','8U (dunia)','8V (dunia)') order by c.name loop
      raise notice 'P4 after: % holds release % (on the correction: %) defs: %', rec.name, rec.plp_release_id, rec.pada_r2, rec.def;
    end loop;
    select la.id into la from public.learning_assignments la where la.node_id = k8s and la.status = 'ACTIVE' limit 1;
    select aa.id into aa_pre from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'PRE_TEST';
    select aa.id into aa_post from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = la and d.mode = 'POST_TEST';
    -- P5: m1 (PRE before) now sits the Uji Penguasaan; m2 sits both after
    s := dunia.duduk('swp.m1', aa_post);
    perform dunia.duduk('swp.m2', aa_pre); perform dunia.duduk('swp.m2', aa_post);
    perform dunia.duduk('swp.m3', aa_pre); perform dunia.duduk('swp.m3', aa_post, array['Persegi panjang 6 cm × 3 cm. Luasnya?']);
    perform dunia.duduk('swp.m4', aa_pre); perform dunia.duduk('swp.m4', aa_post);
    perform dunia.duduk('swp.m5', aa_pre); perform dunia.duduk('swp.m5', aa_post);
    perform dunia.duduk('swp.m6', aa_pre); perform dunia.duduk('swp.m6', aa_post);
    for rec in select ss.mode, ss.plp_release_id, d.title, d.version, count(*) n from public.assessment_sessions ss join public.assessment_definitions d on d.id = ss.assessment_definition_id
                where ss.class_node_id = k8s and ss.finalized_at is not null group by 1,2,3,4 order by 1,2 loop
      raise notice 'P5 8S sittings: % on release % (%) % v%: %', rec.mode, rec.plp_release_id, case when rec.plp_release_id = r2 then 'the correction' else 'the original' end, rec.title, rec.version, rec.n;
    end loop;
    raise notice 'P5 m1 PRE sat on release %, POST on release % (a pair across two releases: %)',
      (select ss.plp_release_id from public.assessment_sessions ss join public.enrollments e on e.id = ss.enrollment_id where ss.mode = 'PRE_TEST' and e.person_id = (dunia.ambil('swp.m1')::jsonb ->> 'person')::uuid),
      (select ss.plp_release_id from public.assessment_sessions ss where ss.id = s),
      (select (select ss.plp_release_id from public.assessment_sessions ss join public.enrollments e on e.id = ss.enrollment_id where ss.mode = 'PRE_TEST' and e.person_id = (dunia.ambil('swp.m1')::jsonb ->> 'person')::uuid) <> (select ss.plp_release_id from public.assessment_sessions ss where ss.id = s));
    raise notice 'P4 8S chapter_mastery  %', pg_temp.ev('class.chapter_mastery', k8s);
    raise notice 'P4 8S comprehension    %', pg_temp.ev('class.comprehension', k8s);
    raise notice 'P4 8S net_gain         %', pg_temp.ev('class.net_gain', k8s);
    raise notice 'P4 8S readiness        %', pg_temp.ev('class.readiness_distribution', k8s);
    raise notice 'P4 8S topic_mastery    %', pg_temp.ev('class.topic_mastery', k8s);
    raise notice 'P4 school net_gain     %', pg_temp.ev('institution.net_gain', inst);
    raise notice 'P4 cohort_comparison   %', pg_temp.ev('institution.cohort_comparison', ang);
    -- P3: a release move now, while sittings exist
    begin
      perform dunia.sebagai('w14.admin');
      perform public.move_learning_assignment_release(la, r2, 'sweep probe');
      raise notice 'P3 move_learning_assignment_release over sittings: ACCEPTED (unexpected)';
    exception when others then perform dunia.sebagai(null); raise notice 'P3 move_learning_assignment_release(8S, correction release) with sittings: REFUSED % | %', sqlstate, sqlerrm; end;
    raise exception using errcode = 'P0001', message = 'ROLLBACK_P4';
  exception when others then perform dunia.sebagai(null); if sqlerrm <> 'ROLLBACK_P4' then raise notice 'P4 chain stopped: % | %', sqlstate, sqlerrm; end if; end;
end $$;
