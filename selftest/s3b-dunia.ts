/**
 * AR-79 · S3b · THE LEGITIMATE PROFESSIONAL-LEARNING PARTICIPANT (Sharon's ruling S3B-PD-FIXTURE-RULING, 21 Dec).
 * A real PD participant is an EXISTING staff member (a Guru) placed in a professional-learning Kelas through public.enrol_for_professional_learning, as the bob43 and c12 tests do.
 * A school learner can never be in a PD Kelas (place_learner refuses it, D-069), so nothing here puts a learner there, and nothing here uses session_replication_role or any bypass:
 *   - a NEW Guru with an account of their own (the cycle's own Guru holds an academic enrolment and the product refuses a second purpose, PD_OTHER_PURPOSE);
 *   - a professional-learning Bagian, Programme, Cohort and Kelas inserted as the bob43 test inserts them (learning_context on the department);
 *   - a PD course, release, module and lesson, and a learning assignment in the PD Kelas, activated as the release writer (as bob43 does);
 *   - the Guru enrolled by the school's admin through the product's own function.
 * The Kelas is named «Kelas PD A1 …» so the callers' bersihkan() removes it with its assignments, sittings, memberships and role grants: a Kelas left
 * behind held an OPEN Pemetaan Awal in the cycle's school that another test could pick up (A2B-SP2).
 */
import { spawnSync } from "node:child_process";
import { lit, psql } from "./bob26.test";
import type { Dunia } from "./a1-layar.test";

export const ADMIN_SIKLUS = { identitas: "siklus-admin@synthetic.pintar.test" };
export const guruPeserta = (tag: string) => ({ identitas: `s3b-guru-${tag}@synthetic.pintar.test`, password: `Sintetis-S3bGuru-${tag}!` });
export type PesertaPd = { pd: string; la: string; kursus: string; rilis: string; pelajaran: string; pid: string; uid: string } | string;

export function pesertaPd(d: Dunia, tag: string): PesertaPd {
  const P = guruPeserta(tag);
  const r = psql(`
    do $$ declare v_u uuid; v_p uuid; v_pb uuid; v_pp uuid; v_pt uuid; v_pk uuid; v_fac uuid; v_i uuid; v_per uuid; v_c uuid; v_rel uuid; v_m uuid; v_l uuid; v_la uuid; begin
      perform set_config('app.seed_intent', 'synthetic', true);
      select la.institution_id, la.academic_period_id into v_i, v_per from public.learning_assignments la where la.id = ${lit(d.la)};
      v_u := gen_random_uuid();
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
      values (v_u, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${lit(P.identitas)}, extensions.crypt(${lit(P.password)}, extensions.gen_salt('bf', 4)), now(), '{"provider":"email","providers":["email"]}', jsonb_build_object('display_name', 'Guru Peserta ${tag}'), now(), now(), '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), v_u, v_u::text, jsonb_build_object('sub', v_u::text, 'email', ${lit(P.identitas)}, 'email_verified', true), 'email', now(), now(), now());
      select a.person_id into v_p from public.accounts a where a.auth_user_id = v_u;
      update public.persons set display_name = 'Guru Peserta ${tag}' where id = v_p;
      insert into public.person_usernames (person_id, username) values (v_p, 'uji.s3b.${tag}') on conflict do nothing;
      insert into public.person_pins (person_id, pin_hash) values (v_p, extensions.crypt('2817', extensions.gen_salt('bf', 6))) on conflict do nothing;
      update public.account_setup set state = 'COMPLETE', completed_at = now(), password_set_at = now(), name_confirmed_at = now() where account_id = (select a.id from public.accounts a where a.auth_user_id = v_u);
      insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until) values (v_p, 'EDUCATOR', ${lit(d.kelas)}, ${lit(d.inst)}, now() - interval '1 day', now() + interval '365 days');
      select id into v_fac from public.org_nodes where institution_id = v_i and kind = 'FACULTY' limit 1;
      insert into public.org_nodes (institution_id, parent_id, kind, name, learning_context) values (v_i, v_fac, 'DEPARTMENT', 'Pengembangan S3b ${tag}', 'PROFESSIONAL_DEVELOPMENT') returning id into v_pb;
      insert into public.org_nodes (institution_id, parent_id, kind, name) values (v_i, v_pb, 'PROGRAMME', 'Reguler') returning id into v_pp;
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (v_i, v_pp, 'COHORT', 'Guru S3b ${tag}', v_per) returning id into v_pt;
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (v_i, v_pt, 'CLASS', 'Kelas PD A1 S3b ${tag}', v_per) returning id into v_pk;
      insert into public.courses (institution_id, subject, stage, grade_label, title, learning_context) values (v_i, 'Pengembangan', 'Guru', '-', 'Strategi S3b', 'PROFESSIONAL_DEVELOPMENT') returning id into v_c;
      insert into public.plp_releases (institution_id, course_id, version_label) values (v_i, v_c, '1.0.0') returning id into v_rel;
      insert into public.modules (course_id, institution_id, ordinal, title) values (v_c, v_i, 1, 'Bab 1 S3b') returning id into v_m;
      insert into public.lessons (module_id, institution_id, ordinal, title) values (v_m, v_i, 1, 'Pelajaran 1 S3b') returning id into v_l;
      perform selftest.pass_mark(v_i, v_c);
      insert into public.learning_assignments (institution_id, plp_release_id, course_id, node_id, academic_period_id) values (v_i, v_rel, v_c, v_pk, v_per) returning id into v_la;
      perform set_config('s3b.o', concat_ws('|', v_pk, v_la, v_c, v_rel, v_l, v_p, v_u), false);
    end $$;
    begin; select selftest.as_user(${lit(ADMIN_SIKLUS.identitas)}); select selftest.as_release_writer();
    update public.learning_assignments set status = 'ACTIVE' where id = (split_part(current_setting('s3b.o'), '|', 2))::uuid; commit;
    select current_setting('s3b.o');`).split("\n").pop() ?? "";
  const [pd, la, kursus, rilis, pelajaran, pid, uid] = r.split("|");
  if (!uid || !/^[0-9a-f-]{36}$/.test(la ?? "")) return `the participant's fixture was not made: ${r.slice(0, 300)}`;
  // the enrolment is the product's own function, called as the school's admin
  const e = psql(`begin; select selftest.as_user(${lit(ADMIN_SIKLUS.identitas)}); select public.enrol_for_professional_learning(${lit(pid!)}::uuid, ${lit(pd!)}::uuid); commit;`);
  if (!/"enrollment_status": "ACTIVE"/.test(e)) return `the product's own enrolment did not answer ACTIVE: ${e.slice(0, 300)}`;
  return { pd: pd!, la: la!, kursus: kursus!, rilis: rilis!, pelajaran: pelajaran!, pid: pid!, uid: uid! };
}

/**
 * S3B-U12: the participant's class given a REAL assessment cycle, so the participant can sit it through the product's own functions.
 * Content setup (a copy of the cycle's chapter into a professional-learning course, its two definitions, the lifecycle, the release,
 * the assignments) is walked as supabase/seed/learning_cycle.sql walks it: the author, the reviewer who is not the author, the admin;
 * nothing is created that the product would refuse, no replica role, no trigger drop. The participant's enrolment, sittings, answers and
 * finishing are NOT made here: the test makes them through the product (start_learning_session, record_answer, ...).
 */
export type PesertaUji = { pd: string; la: string; kursus: string; rilis: string; pid: string; uid: string; pre: string; post: string; defPre: string; defPost: string };
/** psql whose refusal is read whole (the content setup names its own cause). */
function psqlPenuh(sql: string): string {
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-At", "-c", sql, process.env.SUPABASE_DB_URL!], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`psql: ${(r.stderr || "").trim().slice(0, 700)}`);
  return r.stdout.trim();
}
export function pesertaUji(d: Dunia, tag: string): PesertaUji | string {
  const P = guruPeserta(tag);
  const r = psqlPenuh(`
    do $$ declare v_u uuid; v_p uuid; v_pb uuid; v_pp uuid; v_pt uuid; v_pk uuid; v_fac uuid; v_i uuid; v_per uuid; v_c uuid; v_rel uuid; v_m uuid; v_la uuid;
                  s_c uuid; s_m uuid; r record; o record; it uuid; v_defpre uuid; v_defpost uuid; v_aapre uuid; v_aapost uuid;
                  p_guru uuid; p_hod uuid; p_admin uuid; u_hod uuid; u_admin uuid; u_guru uuid; t text; v_status text; v_blockers jsonb; begin
      perform set_config('app.seed_intent', 'synthetic', true);
      select la.institution_id, la.academic_period_id, la.course_id into v_i, v_per, s_c from public.learning_assignments la where la.id = ${lit(d.la)};
      select a.person_id, u.id into p_guru, u_guru from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-guru@synthetic.pintar.test';
      select a.person_id, u.id into p_hod, u_hod from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-kaprodi@synthetic.pintar.test';
      select a.person_id, u.id into p_admin, u_admin from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'siklus-admin@synthetic.pintar.test';
      -- the Guru who will be the participant: an account of their own
      v_u := gen_random_uuid();
      insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
      values (v_u, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', ${lit(P.identitas)}, extensions.crypt(${lit(P.password)}, extensions.gen_salt('bf', 4)), now(), '{"provider":"email","providers":["email"]}', jsonb_build_object('display_name', 'Guru Peserta ${tag}'), now(), now(), '', '', '', '');
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), v_u, v_u::text, jsonb_build_object('sub', v_u::text, 'email', ${lit(P.identitas)}, 'email_verified', true), 'email', now(), now(), now());
      select a.person_id into v_p from public.accounts a where a.auth_user_id = v_u;
      update public.persons set display_name = 'Guru Peserta ${tag}' where id = v_p;
      insert into public.person_usernames (person_id, username) values (v_p, 'uji.s3b.${tag}') on conflict do nothing;
      insert into public.person_pins (person_id, pin_hash) values (v_p, extensions.crypt('2817', extensions.gen_salt('bf', 6))) on conflict do nothing;
      update public.account_setup set state = 'COMPLETE', completed_at = now(), password_set_at = now(), name_confirmed_at = now() where account_id = (select a.id from public.accounts a where a.auth_user_id = v_u);
      insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until) values (v_p, 'EDUCATOR', ${lit(d.kelas)}, ${lit(d.inst)}, now() - interval '1 day', now() + interval '365 days');
      -- the professional-learning place
      select id into v_fac from public.org_nodes where institution_id = v_i and kind = 'FACULTY' limit 1;
      insert into public.org_nodes (institution_id, parent_id, kind, name, learning_context) values (v_i, v_fac, 'DEPARTMENT', 'Pengembangan S3b ${tag}', 'PROFESSIONAL_DEVELOPMENT') returning id into v_pb;
      insert into public.org_nodes (institution_id, parent_id, kind, name) values (v_i, v_pb, 'PROGRAMME', 'Reguler') returning id into v_pp;
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (v_i, v_pp, 'COHORT', 'Guru S3b ${tag}', v_per) returning id into v_pt;
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (v_i, v_pt, 'CLASS', 'Kelas PD A1 S3b ${tag}', v_per) returning id into v_pk;
      -- the content: the cycle's chapter, written again as a professional-learning course (the authoring is the author's, as the seed has it)
      insert into public.courses (institution_id, subject, stage, grade_label, title, learning_context, author_person_id)
      values (v_i, 'Pengembangan', 'Guru', '-', 'Strategi S3b ${tag}', 'PROFESSIONAL_DEVELOPMENT', p_guru) returning id into v_c;
      select id into s_m from public.modules where course_id = s_c and ordinal = 1;
      insert into public.modules (course_id, institution_id, ordinal, title, author_person_id) values (v_c, v_i, 1, 'Bab 1 S3b', p_guru) returning id into v_m;
      create temp table tl (lama uuid, baru uuid) on commit drop; create temp table tj (lama uuid, baru uuid) on commit drop;
      for r in select * from public.lessons where module_id = s_m order by ordinal loop
        insert into public.lessons (module_id, institution_id, ordinal, title, summary, body_markdown, worked_examples, media, source_version_id, page_citation, author_person_id)
        values (v_m, v_i, r.ordinal, r.title, r.summary, r.body_markdown, r.worked_examples, r.media, r.source_version_id, r.page_citation, p_guru) returning id into it;
        insert into tl values (r.id, it);
      end loop;
      for r in select lo.* from public.learning_objectives lo join tl on tl.lama = lo.lesson_id loop
        insert into public.learning_objectives (lesson_id, institution_id, code, statement, bloom, is_core)
        values ((select tl.baru from tl where tl.lama = r.lesson_id), v_i, r.code || '-PD-${tag}', r.statement, r.bloom, r.is_core) returning id into it;
        insert into tj values (r.id, it);
      end loop;
      for r in select i.* from public.items i join tl on tl.lama = i.lesson_id order by i.created_at loop
        insert into public.items (lesson_id, institution_id, item_type, bank_type, stem, stimulus, petunjuk, arah_berpikir, objective_ids, is_safety_critical, parallel_group, predicted_difficulty, source_version_id, page_citation, author_person_id)
        values ((select tl.baru from tl where tl.lama = r.lesson_id), v_i, r.item_type, r.bank_type, r.stem, r.stimulus, r.petunjuk, r.arah_berpikir,
                (select array_agg(tj.baru) from tj where tj.lama = any (r.objective_ids)), r.is_safety_critical, r.parallel_group, r.predicted_difficulty, r.source_version_id, r.page_citation, p_guru) returning id into it;
        insert into public.item_options (item_id, institution_id, label, body, is_correct, rationale, misconception_code)
        select it, v_i, label, body, is_correct, rationale, misconception_code from public.item_options where item_id = r.id;
      end loop;
      -- the two definitions: one attempt each (the participant has no second one), the post-test's pass rule as the cycle's
      insert into public.assessment_definitions (institution_id, module_id, title, mode, bank_type, item_count, difficulty_mix, safety_critical_minimum, passing_rules, hesitation_window_seconds, shuffle_policy, allows_pause, offline_tolerant, late_sync_grace_seconds, attempt_limit, author_person_id)
      select v_i, v_m, d.title || ' - PD ${tag}', d.mode, d.bank_type, d.item_count, d.difficulty_mix, d.safety_critical_minimum, d.passing_rules, d.hesitation_window_seconds, d.shuffle_policy, d.allows_pause, d.offline_tolerant, d.late_sync_grace_seconds, 1, p_guru
        from public.assessment_definitions d where d.module_id = s_m and d.mode = 'PRE_TEST' limit 1 returning id into v_defpre;
      insert into public.assessment_definitions (institution_id, module_id, title, mode, bank_type, item_count, difficulty_mix, safety_critical_minimum, passing_rules, hesitation_window_seconds, shuffle_policy, allows_pause, offline_tolerant, late_sync_grace_seconds, attempt_limit, author_person_id)
      select v_i, v_m, d.title || ' - PD ${tag}', d.mode, d.bank_type, d.item_count, d.difficulty_mix, d.safety_critical_minimum, d.passing_rules, d.hesitation_window_seconds, d.shuffle_policy, d.allows_pause, d.offline_tolerant, d.late_sync_grace_seconds, 1, p_guru
        from public.assessment_definitions d where d.module_id = s_m and d.mode = 'POST_TEST' limit 1 returning id into v_defpost;
      -- the lifecycle, as the seed walks it
      foreach t in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop
        update public.courses set status = t::public.content_status where id = v_c;
        update public.modules set status = t::public.content_status where course_id = v_c;
        update public.lessons set status = t::public.content_status where module_id = v_m;
        update public.items set status = t::public.content_status where lesson_id in (select id from public.lessons where module_id = v_m);
        update public.assessment_definitions set status = t::public.content_status where module_id = v_m;
      end loop;
      perform set_config('request.jwt.claims', json_build_object('sub', u_guru, 'role','authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', u_guru::text, true);
      perform public.validate_course_content(v_c); perform public.run_mcq_quality(v_c);
      perform set_config('request.jwt.claims', json_build_object('sub', u_hod, 'role','authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', u_hod::text, true);
      update public.courses set status='APPROVED', reviewed_by_person_id=p_hod where id = v_c;
      update public.modules set status='APPROVED', reviewed_by_person_id=p_hod where course_id = v_c;
      update public.lessons set status='APPROVED', reviewed_by_person_id=p_hod where module_id = v_m;
      update public.items set status='APPROVED', reviewed_by_person_id=p_hod where lesson_id in (select id from public.lessons where module_id = v_m);
      update public.assessment_definitions set status='APPROVED', reviewed_by_person_id=p_hod where module_id = v_m;
      perform public.validate_course_content(v_c); perform public.run_mcq_quality(v_c);
      select status, blockers into v_status, v_blockers from public.publish_readiness(v_c);
      if v_status <> 'READY' then raise exception 'PD fixture content is not publishable: %', v_blockers::text; end if;
      perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
      insert into public.plp_releases (institution_id, course_id, version_label, author_person_id) values (v_i, v_c, '1.0.0', p_guru) returning id into v_rel;
      foreach t in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop update public.plp_releases set status = t::public.content_status where id = v_rel; end loop;
      perform set_config('request.jwt.claims', json_build_object('sub', u_hod, 'role','authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', u_hod::text, true);
      update public.plp_releases set status='APPROVED', reviewed_by_person_id=p_hod where id = v_rel;
      update public.plp_releases set status='FROZEN' where id = v_rel;
      perform set_config('request.jwt.claims', json_build_object('sub', u_admin, 'role','authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', u_admin::text, true);
      update public.plp_releases set status='PUBLISHED' where id = v_rel;
      perform public.set_school_pass_mark(v_i, v_c, 60, 'Contoh lokal (S3b): batas ketuntasan sekolah contoh');
      insert into public.learning_assignments (institution_id, plp_release_id, course_id, node_id, academic_period_id, is_required, learning_cycle, assigned_by_person_id, assigned_at)
      values (v_i, v_rel, v_c, v_pk, v_per, true, jsonb_build_object('pre_test', v_defpre, 'post_test', v_defpost), p_admin, now()) returning id into v_la;
      update public.learning_assignments set status='ACTIVE' where id = v_la;
      insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id, academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
      values (v_i, v_defpre, v_la, v_pk, v_per, now() - interval '1 day', now() + interval '180 days', p_admin, now()) returning id into v_aapre;
      insert into public.assessment_assignments (institution_id, assessment_definition_id, learning_assignment_id, node_id, academic_period_id, opens_at, closes_at, assigned_by_person_id, assigned_at)
      values (v_i, v_defpost, v_la, v_pk, v_per, now() - interval '1 day', now() + interval '180 days', p_admin, now()) returning id into v_aapost;
      foreach t in array array['SCHEDULED','OPEN'] loop update public.assessment_assignments set status = t::public.assessment_assignment_status where id in (v_aapre, v_aapost); end loop;
      perform set_config('request.jwt.claims', '', true); perform set_config('request.jwt.claim.sub', '', true);
      perform set_config('s3b.o', concat_ws('|', v_pk, v_la, v_c, v_rel, v_p, v_u, v_aapre, v_aapost, v_defpre, v_defpost), false);
    end $$;
    select current_setting('s3b.o');`).split("\n").pop() ?? "";
  const [pd, la, kursus, rilis, pid, uid, pre, post, defPre, defPost] = r.split("|");
  if (!defPost || !/^[0-9a-f-]{36}$/.test(la ?? "")) return `the participant's cycle was not made: ${r.slice(0, 400)}`;
  const e = psql(`begin; select selftest.as_user(${lit(ADMIN_SIKLUS.identitas)}); select public.enrol_for_professional_learning(${lit(pid!)}::uuid, ${lit(pd!)}::uuid); commit;`);
  if (!/"enrollment_status": "ACTIVE"/.test(e)) return `the product's own enrolment did not answer ACTIVE: ${e.slice(0, 300)}`;
  return { pd: pd!, la: la!, kursus: kursus!, rilis: rilis!, pid: pid!, uid: uid!, pre: pre!, post: post!, defPre: defPre!, defPost: defPost! };
}
