/**
 * AR-79 · S3b · THE LEGITIMATE PROFESSIONAL-LEARNING PARTICIPANT (Sharon's ruling S3B-PD-FIXTURE-RULING, 21 Dec).
 * A real PD participant is an EXISTING staff member (a Guru) placed in a professional-learning Kelas through public.enrol_for_professional_learning, as the bob43 and c12 tests do.
 * A school learner can never be in a PD Kelas (place_learner refuses it, D-069), so nothing here puts a learner there, and nothing here uses session_replication_role or any bypass:
 *   - a NEW Guru with an account of their own (the cycle's own Guru holds an academic enrolment and the product refuses a second purpose, PD_OTHER_PURPOSE);
 *   - a professional-learning Bagian, Programme, Cohort and Kelas inserted as the bob43 test inserts them (learning_context on the department);
 *   - a PD course, release, module and lesson, and a learning assignment in the PD Kelas, activated as the release writer (as bob43 does);
 *   - the Guru enrolled by the school's admin through the product's own function.
 */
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
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id) values (v_i, v_pt, 'CLASS', 'Kelas Guru S3b ${tag}', v_per) returning id into v_pk;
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
