/**
 * AR-79 · AR-C, L-166, migration 322, Sharon's 08:15Z terms (her ARC-BUILD.md; summarised to Second Eye 08:08Z):
 * A PASS ENDS THE CYCLE. Executed against the migrations, each case rolled back, on the human_evaluation seed's
 * peraga-siswa and her teacher peraga-guru.
 *
 *   ARC-L1664  (Sharon's exact cases, her 08:13Z text)
 *              10. a grant APPROVED before the result in force was computed, unused, with a pass in force → the learner
 *                  is refused PASSED_IN_FORCE (the grant lapses: izin_belum_dipakai counts a grant only if it was
 *                  decided after the in-force result's computed_at). The setup dates the grant an hour before the
 *                  result, the same predicate as «approved, then sat and passed» without sitting a paper in SQL;
 *              10f. the bound is the pass's alone: a grant decided before a FAIL in force stays live (helper and list true);
 *              11. the teacher's minta_percobaan after a pass, at 2 of 2 and at 1 of 2, is refused PASSED_IN_FORCE;
 *                  with the result in force not a pass and the attempts used up it is accepted as before;
 *              12. daftar_pengerjaan (as the teacher): in 10's state her izin_belum_dipakai is false, and the column
 *                  equals the one helper for EVERY row in the class (also in 13b's state, where it is true); its new
 *                  lulus_berlaku says the pass in force (true in 10, false with a fail in force), for tindakanUntuk and
 *                  Daisy's kesempatan.gugur_lulus (ARC-L1667);
 *              13. a fail in force; the teacher requests and the approver approves (the product's own path); then a
 *                  governed key correction makes the result in force a pass → PASSED_IN_FORCE (the earlier grant lapses);
 *              13b. a grant row inserted by the setup, decided after the in-force pass (no product route makes one) → ok
 *                  (the dormant clause: a future governed route needs no may_start change);
 *              14. (Second Eye's finding 08:22Z; Sharon round 3 ruled (b), Daisy's lapse) a request still PENDING when
 *                  the pass lands lapses, derived (no write, no new status): the approver's queue leaves it out, and
 *                  both APPROVE and DECLINE are refused PASSED_IN_FORCE; 14s and 14g: once the pass is set aside, or
 *                  corrected to a fail, it is back in the queue and decidable; 14d (Sharon 09:10Z (ii), O-322-1): a
 *                  sealed pass beside a LOWER ordinary recalculation is still the pass in force (D14), so the request
 *                  lapses and may_start refuses.
 *              D322-1 (Sharon 08:27Z): the school admin (CAN_MANAGE_SITTINGS without CAN_VIEW_LEARNER_RESULT) reads
 *                  lulus_berlaku null, and her request, approval or decline after a pass is refused with the
 *                  generic SITTING_NOT_ALLOWED, never PASSED_IN_FORCE; her queue leaves it out too.
 *              10p (Sharon Q-322-1): a grant on a Pemetaan Awal assignment of the same chapter stays live while the Uji
 *                  Penguasaan pass is in force (the bound is the Uji Penguasaan's alone); plant: the bound for every mode.
 *              322-G1: minta_percobaan and putuskan_percobaan keep their bases' grants (authenticated, never service_role);
 *                  plant: service_role granted.
 *              Plants, each caught: the computed_at bound removed (10); minta's pass check removed (11); daftar's own
 *              inline copy of the grant test put back (12); the decide's pass check removed (14); decline left allowed
 *              after a pass (14); the queue's pass filter removed (14).
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { BATAS, GAGAL, IZIN, R, S, SISWA, LAIN } from "./arc-l166-db.test";

const GURU = "peraga-guru@evaluasi.pintar.test";
/** Sharon D322-1: the school admin manages sittings (CAN_MANAGE_SITTINGS) but may not view a learner's result */
const ADMIN = "peraga-admin@evaluasi.pintar.test";
/** the same grant as ARC-L1663's, decided an hour before the result in force was computed */
const IZIN_SEBELUM = `insert into public.attempt_requests (id, institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, requested_at, reason, status, decided_by_person_id, decided_at)
  select '00000000-0000-4000-8000-000000001664'::uuid, s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${LAIN(0)},
         r.computed_at - interval '2 hours', 'ARC-L1664 izin sebelum lulus (uji)', 'APPROVED', ${LAIN(1)}, r.computed_at - interval '1 hour'
    from public.assessment_sessions s join public.assessment_results r on r.id = ${R} where s.id = ${S};`;

const KASUS: Record<string, string> = {
  k10: BATAS(2) + IZIN_SEBELUM,
  // the bound is the pass's alone (Bob 08:17Z «lapses when the learner passes»): a grant decided before a FAIL in force
  // (a recomputation, or one transaction's clock) stays live
  k10f: BATAS(1) + GAGAL + IZIN_SEBELUM,
  k13b: BATAS(2) + IZIN,
  m11: BATAS(2) + `update public.assessment_definitions set attempt_limit = 1 where id = (select assessment_definition_id from public.assessment_sessions where id = ${S});`,
  m11a: BATAS(2),
  m11b: BATAS(1) + GAGAL,
  m11adm: BATAS(1),
};
/** who reads the list and asks for the attempt (the teacher unless named) */
const STAF: Record<string, string> = { m11adm: ADMIN };
/** Sharon's 13: the corrected pass, as a governed key correction (the same insert ARC-L1663's case 5b uses) */
const KOREKSI_GAGAL = `insert into public.assessment_results (id, session_id, institution_id, person_id, evidence_class, engine_version, scoring_policy_version, mastery, safety_gate_passed, supersedes_result_id, recomputation_reason)
  select '00000000-0000-4000-8000-0000000d1664'::uuid, r.session_id, r.institution_id, r.person_id, r.evidence_class, r.engine_version, r.scoring_policy_version, 0.20, true, r.id, 'ARC-L1664 koreksi ke belum lulus (uji)'
    from public.assessment_results r where r.id = ${R};
  insert into public.assessment_result_bases (result_id, session_id, institution_id, key_correction_id, supersedes_result_id, basis)
  select '00000000-0000-4000-8000-0000000d1664'::uuid, r.session_id, r.institution_id, gen_random_uuid(), r.supersedes_result_id, '{}'::jsonb
    from public.assessment_results r where r.id = '00000000-0000-4000-8000-0000000d1664'::uuid;`;
const KOREKSI_LULUS = `insert into public.assessment_results (id, session_id, institution_id, person_id, evidence_class, engine_version, scoring_policy_version, mastery, safety_gate_passed, supersedes_result_id, recomputation_reason)
  select '00000000-0000-4000-8000-0000000c1664'::uuid, r.session_id, r.institution_id, r.person_id, r.evidence_class, r.engine_version, r.scoring_policy_version, 1.0, true, r.id, 'ARC-L1664 koreksi kunci (uji)'
    from public.assessment_results r where r.id = ${R};
  insert into public.assessment_result_bases (result_id, session_id, institution_id, key_correction_id, supersedes_result_id, basis)
  select '00000000-0000-4000-8000-0000000c1664'::uuid, r.session_id, r.institution_id, gen_random_uuid(), r.supersedes_result_id, '{}'::jsonb
    from public.assessment_results r where r.id = '00000000-0000-4000-8000-0000000c1664'::uuid;`;

/**
 * Sharon Q-322-1 (09:40Z): the pass bound is the Uji Penguasaan's alone. A grant on another mode's assignment of the same
 * chapter (here a Pemetaan Awal, built in the transaction as a copy of her own sitting, its result stamped after the
 * grant) stays live while her Uji Penguasaan pass is in force. Answers «lulus_berlaku|izin_belum_dipakai», rolled back.
 */
export function jalankan10p(tanam = ""): string {
  const P = (x: string) => `'00000000-0000-4000-8000-0000001${x}'`;
  try {
    const out = psql(`begin;
${tanam}
create temp table t_s on commit drop as select s.* from public.assessment_sessions s where s.id = ${S};
set local session_replication_role = replica;
insert into public.assessment_definitions select (jsonb_populate_record(d, jsonb_build_object('id', ${P("0d10f")}, 'mode', 'PRE_TEST', 'lineage_root_definition_id', ${P("0d10f")}))).*
  from public.assessment_definitions d where d.id = (select assessment_definition_id from t_s);
insert into public.assessment_assignments select (jsonb_populate_record(aa, jsonb_build_object('id', ${P("0a10f")}, 'assessment_definition_id', ${P("0d10f")}))).*
  from public.assessment_assignments aa where aa.id = (select assessment_assignment_id from t_s);
insert into public.assessment_sessions select (jsonb_populate_record(x, jsonb_build_object('id', ${P("0510f")}, 'assessment_assignment_id', ${P("0a10f")}, 'assessment_definition_id', ${P("0d10f")}, 'mode', 'PRE_TEST'))).*
  from public.assessment_sessions x where x.id = (select id from t_s);
insert into public.assessment_results select (jsonb_populate_record(r, jsonb_build_object('id', ${P("0e10f")}, 'session_id', ${P("0510f")}, 'computed_at', now() + interval '1 hour'))).*
  from public.assessment_results r where r.id = ${R};
insert into public.attempt_requests (id, institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason, status, decided_by_person_id, decided_at)
  select ${P("aa10f")}, s.institution_id, s.person_id, ${P("0a10f")}, ${P("0510f")}, ${LAIN(0)}, 'ARC-L1664 10p (uji)', 'APPROVED', ${LAIN(1)}, now() from t_s s;
set local session_replication_role = origin;
select 'R|' || public.lulus_berlaku((select person_id from t_s), (select learning_assignment_id from t_s)) || '|' || public.izin_belum_dipakai((select person_id from t_s), ${P("0a10f")});
rollback;`);
    return /^R\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** Sharon 322-G1: the two acts keep their base grants, authenticated only (service_role never). Answers «minta|putuskan». */
export function bacaG1(tanam = ""): string {
  try {
    const out = psql(`begin;
${tanam}
select 'G|' || has_function_privilege('service_role', 'public.minta_percobaan(uuid,text)', 'execute') || '|' || has_function_privilege('service_role', 'public.putuskan_percobaan(uuid,boolean,text)', 'execute')
  || '|' || has_function_privilege('authenticated', 'public.minta_percobaan(uuid,text)', 'execute') || '|' || has_function_privilege('authenticated', 'public.putuskan_percobaan(uuid,boolean,text)', 'execute');
rollback;`);
    return /^G\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

export type Jawab1664 = { ms: string; minta: string; daftar: string; helper: string; beda?: string; lulus?: string };
const KAPRODI = "peraga-kaprodi@evaluasi.pintar.test";

export type Alur = { ms: string; setuju: string; tolak: string; antre?: string };
type KasusAlur = "a13" | "a14" | "a14adm" | "a14s" | "a14g" | "a14d";
/**
 * Sharon's 13 and the finding's 14, by the product's own acts in turn, rolled back: a fail in force at 1 of 1; the
 * teacher requests (minta_percobaan); for 13 the approver approves, then a governed correction makes it a pass; for 14
 * the pass lands while the request waits, then the approver tries to approve and (in a savepoint) to decline.
 */
export function jalankanAlur(kasus: KasusAlur, tanam = ""): Alur | string {
  const penyetuju = kasus === "a14adm" ? ADMIN : KAPRODI;
  const lulus13 = KOREKSI_LULUS;
  // Sharon round 3 (b): the pass lands while the request waits; for 14s it is then set aside (an override row), for 14g a
  // governed correction makes it a fail. The lapse is derived, so it must reverse itself in both
  const sesudah = kasus === "a14s"
    ? `insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
    select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-L1664 disisihkan setelah lulus (uji)', ${LAIN(0)} from public.assessment_sessions s where s.id = ${S};`
    : kasus === "a14g" ? KOREKSI_GAGAL
    // Sharon 09:10Z condition (ii), O-322-1: Z-K01-01's original world kept. A sealed pass, then a LOWER ordinary
    // recalculation (no governed basis row, stamped before its original). hasil_murid_id keeps the sealed original (D14,
    // 20270115110000), as the certificate decision does, so the pass is in force and the request lapses
    : kasus === "a14d" ? `insert into public.assessment_results select (jsonb_populate_record(r, jsonb_build_object('id', gen_random_uuid(), 'supersedes_result_id', r.id,
  'recomputation_reason', 'ARC-L1664 14d: an ordinary recalculation, lower (D14)', 'mastery', 0.1, 'safety_gate_passed', true,
  'computed_at', r.computed_at - interval '1 day'))).*
  from public.assessment_results r where r.id = ${R};` : "";
  const lulus14 = `update public.assessment_results set mastery = 1.0 where id = ${R};` + sesudah;
  try {
    const out = psql(`begin;
${tanam}
create temp table t_l on commit drop as
  select ${S} as s, s.assessment_assignment_id as aa from public.assessment_sessions s where s.id = ${S};
create temp table t_m (id uuid) on commit drop;
create temp table t_hasil (k text, v text) on commit drop;
grant select on t_l to authenticated; grant select, insert on t_m, t_hasil to authenticated;
set local session_replication_role = replica;
${BATAS(1)}${GAGAL}
set local session_replication_role = origin;
select selftest.as_user(${lit(GURU)});
insert into t_m select (public.minta_percobaan((select s from t_l), 'ARC-L1664 minta sebelum lulus (uji)')->>'id')::uuid;
${kasus === "a13" ? `select selftest.as_user(${lit(KAPRODI)});
insert into t_hasil select 'setuju', public.putuskan_percobaan((select id from t_m), true, null)->>'status';
insert into t_hasil values ('tolak', '-');
select selftest.as_owner();
set local session_replication_role = replica;
${lulus13}
set local session_replication_role = origin;` : `select selftest.as_owner();
set local session_replication_role = replica;
${lulus14}
set local session_replication_role = origin;
select selftest.as_user(${lit(penyetuju)});
-- the approver's own queue: is the request there to decide?
insert into t_hasil select 'antre', count(*)::text from public.percobaan_antrean((select s.institution_id from public.assessment_sessions s where s.id = (select s from t_l))) a
  where a.id = (select id from t_m);
do $x$ declare v_k text; v_s text; v_x text; begin
  -- each decision in its own savepoint and undone, so both are asked of the same waiting request; the answer is kept
  -- in a variable (a savepoint's rollback undoes rows, not variables) and recorded after
  foreach v_k in array array['setuju', 'tolak'] loop
    v_s := null;
    begin
      v_s := public.putuskan_percobaan((select id from t_m), v_k = 'setuju', 'ARC-L1664 murid sudah lulus (uji)')->>'status';
      raise exception using errcode = 'P0099', message = 'undo';
    exception when sqlstate 'P0099' then null;
      when others then get stacked diagnostics v_x = pg_exception_detail; v_s := 'tolak:' || coalesce(nullif(v_x, ''), sqlerrm);
    end;
    insert into t_hasil values (v_k, v_s);
  end loop;
end $x$;`}
select selftest.as_user(${lit(SISWA)});
insert into t_hasil select 'ms', (select e.ok::text || ':' || e.reason from public.may_start_assessment((select aa from t_l)) e);
select 'H|' || string_agg(k || '=' || coalesce(v, 'null'), '|' order by k) from t_hasil;
rollback;`);
    const m = /^H\|(.*)$/m.exec(out);
    if (!m) return `no answer: ${out.slice(0, 200)}`;
    const o = Object.fromEntries(m[1].split("|").map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]));
    return { ms: o.ms ?? "", setuju: o.setuju ?? "", tolak: o.tolak ?? "", antre: o.antre ?? "" };
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 260)}`; }
}

/** may_start as the learner; minta_percobaan and daftar_pengerjaan as her teacher; the helper as the owner. Rolled back. */
export function jalankan1664(kasus: string, tanam = ""): Jawab1664 | string {
  try {
    const out = psql(`begin;
${tanam}
set local session_replication_role = replica;
${KASUS[kasus]}
set local session_replication_role = origin;
create temp table t_l on commit drop as
  select ${S} as s, s.assessment_assignment_id as aa, coalesce(s.class_node_id, s.cohort_node_id) as k, s.person_id as p
    from public.assessment_sessions s where s.id = ${S};
create temp table t_hasil (k text, v text) on commit drop;
grant select on t_l to authenticated; grant select, insert on t_hasil to authenticated;
do $y$ begin
  execute 'insert into t_hasil select ''helper'', coalesce((select public.izin_belum_dipakai(p, aa)::text from t_l), ''ERR'')';
exception when undefined_function then insert into t_hasil values ('helper', 'ABSENT');
end $y$;
select selftest.as_user(${lit(SISWA)});
insert into t_hasil select 'ms', (select e.ok::text || ':' || e.reason from public.may_start_assessment((select aa from t_l)) e);
select selftest.as_user(${lit(STAF[kasus] ?? GURU)});
create temp table t_d on commit drop as select d.person_id, d.izin_belum_dipakai, case when to_jsonb(d) ? 'lulus_berlaku' then coalesce(to_jsonb(d) ->> 'lulus_berlaku', 'null') end as lulus from public.daftar_pengerjaan((select k from t_l), (select aa from t_l)) d;
insert into t_hasil select 'daftar', coalesce((select d.izin_belum_dipakai::text from t_d d where d.person_id = (select p from t_l)), 'NO_ROW');
insert into t_hasil select 'lulus', coalesce((select d.lulus from t_d d where d.person_id = (select p from t_l)), 'ABSENT');
do $x$ declare v_d text; begin
  perform public.minta_percobaan((select s from t_l), 'ARC-L1664 minta setelah hasil (uji)');
  insert into t_hasil values ('minta', 'ok');
exception when others then
  get stacked diagnostics v_d = pg_exception_detail;
  insert into t_hasil values ('minta', 'tolak:' || coalesce(nullif(v_d, ''), sqlerrm));
end $x$;
select selftest.as_owner();
do $z$ begin
  execute 'insert into t_hasil select ''beda'', count(*)::text || ''/'' || (select count(*) from t_d)::text from t_d d
             where d.izin_belum_dipakai is distinct from public.izin_belum_dipakai(d.person_id, (select aa from t_l))';
exception when undefined_function then insert into t_hasil values ('beda', 'ABSENT');
end $z$;
select 'H|' || string_agg(k || '=' || coalesce(v, 'null'), '|' order by k) from t_hasil;
rollback;`);
    const m = /^H\|(.*)$/m.exec(out);
    if (!m) return `no answer: ${out.slice(0, 160)}`;
    const o = Object.fromEntries(m[1].split("|").map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]));
    return { ms: o.ms ?? "", minta: o.minta ?? "", daftar: o.daftar ?? "", helper: o.helper ?? "", beda: o.beda ?? "", lulus: o.lulus ?? "" };
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** The faults of the cases as answered (empty: Sharon's terms hold). Exported for the plants. */
export function salah1664(j: Record<string, Jawab1664 | Alur | string>): string[] {
  const f: string[] = [];
  for (const [k, v] of Object.entries(j)) if (typeof v === "string") f.push(`${k}: ${v}`);
  if (f.length) return f;
  const g = (k: string) => j[k] as Jawab1664;
  const a = (k: string) => j[k] as Alur;
  if (g("k10").ms !== "false:PASSED_IN_FORCE") f.push(`10. a pass with a grant decided before it: may_start ${g("k10").ms} (expected false:PASSED_IN_FORCE; the grant lapses)`);
  if (g("k13b").ms !== "true:OK") f.push(`13b. a pass with a grant decided after it (setup insert): may_start ${g("k13b").ms} (expected true:OK)`);
  for (const [k, apa] of [["m11", "at 2 of 2"], ["m11a", "at 1 of 2"]] as const) {
    if (g(k).minta !== "tolak:PASSED_IN_FORCE") f.push(`11. the teacher's request after a pass ${apa}: ${g(k).minta} (expected tolak:PASSED_IN_FORCE)`);
  }
  if (g("m11b").minta !== "ok") f.push(`11. the teacher's request with no pass in force, attempts used up: ${g("m11b").minta} (expected ok)`);
  for (const [k, harap] of [["k10", "false"], ["k13b", "true"], ["k10f", "true"]] as const) {
    if (g(k).helper !== harap || g(k).daftar !== harap) f.push(`12. ${k}: daftar_pengerjaan says ${g(k).daftar}, the helper ${g(k).helper} (expected both ${harap})`);
    if (!/^0\/[1-9]/.test(g(k).beda ?? "")) f.push(`12. ${k}: daftar_pengerjaan and the helper differ on ${g(k).beda} rows of the class (expected 0 of at least 1)`);
  }
  // 12, the row's half (ARC-L1667 reads it): the list says whether a pass is in force, by the same lulus_berlaku
  for (const [k, harap] of [["k10", "true"], ["m11b", "false"]] as const) {
    if (g(k).lulus !== harap) f.push(`12. ${k}: daftar_pengerjaan's lulus_berlaku is ${g(k).lulus} (expected ${harap})`);
  }
  if (a("a13").setuju !== "APPROVED" || a("a13").ms !== "false:PASSED_IN_FORCE") f.push(`13. a grant by the product's path, then a correction to a pass: approve ${a("a13").setuju}, may_start ${a("a13").ms} (expected APPROVED, then false:PASSED_IN_FORCE)`);
  // Sharon round 3, ruled (b) (Daisy's lapse): a request waiting when the pass landed lapses, derived, and reverses itself
  if (a("a14").antre !== "0") f.push(`14. the approver's queue still holds a request whose learner has passed (${a("a14").antre})`);
  if (a("a14").setuju !== "tolak:PASSED_IN_FORCE") f.push(`14. approving a request that waited while the pass landed: ${a("a14").setuju} (expected tolak:PASSED_IN_FORCE)`);
  if (a("a14").tolak !== "tolak:PASSED_IN_FORCE") f.push(`14. declining that request: ${a("a14").tolak} (expected tolak:PASSED_IN_FORCE: it lapsed, nothing to decide)`);
  if (a("a14").ms !== "false:PASSED_IN_FORCE") f.push(`14. may_start after it: ${a("a14").ms} (expected false:PASSED_IN_FORCE)`);
  // 14d (Sharon 09:10Z (ii); O-322-1): a sealed pass with a lower ordinary recalculation is still a pass in force (D14)
  if (a("a14d").antre !== "0" || a("a14d").setuju !== "tolak:PASSED_IN_FORCE" || a("a14d").tolak !== "tolak:PASSED_IN_FORCE" || a("a14d").ms !== "false:PASSED_IN_FORCE") {
    f.push(`14d. a sealed pass beside a lower ordinary recalculation: queue ${a("a14d").antre}, approve ${a("a14d").setuju}, decline ${a("a14d").tolak}, may_start ${a("a14d").ms} (expected 0, refused, refused, PASSED_IN_FORCE: D14 keeps the sealed original)`);
  }
  for (const [k, apa] of [["a14s", "the pass set aside"], ["a14g", "the pass corrected to a fail"]] as const) {
    if (a(k).antre !== "1" || a(k).setuju !== "APPROVED" || a(k).tolak !== "DECLINED") {
      f.push(`14. with ${apa} the request does not return and stay decidable: queue ${a(k).antre}, approve ${a(k).setuju}, decline ${a(k).tolak} (expected 1, APPROVED, DECLINED)`);
    }
  }
  // Sharon D322-1: a reader who may not view the result is never told the verdict, by a column or a refusal
  if (g("m11adm").lulus !== "null") f.push(`D322-1. the school admin reads lulus_berlaku ${g("m11adm").lulus} (expected null: no CAN_VIEW_LEARNER_RESULT)`);
  if (g("m11adm").minta !== "tolak:SITTING_NOT_ALLOWED") f.push(`D322-1. the school admin's request after a pass: ${g("m11adm").minta} (expected the generic tolak:SITTING_NOT_ALLOWED)`);
  if (a("a14adm").setuju !== "tolak:SITTING_NOT_ALLOWED") f.push(`D322-1. the school admin approving after a pass: ${a("a14adm").setuju} (expected the generic tolak:SITTING_NOT_ALLOWED)`);
  if (a("a14adm").tolak !== "tolak:SITTING_NOT_ALLOWED") f.push(`D322-1. the school admin declining it: ${a("a14adm").tolak} (expected the generic tolak:SITTING_NOT_ALLOWED)`);
  if (a("a14adm").antre !== "0") f.push(`D322-1. the school admin's queue still holds it (${a("a14adm").antre})`);
  return f;
}

export const arcL166IzinTests: SelfTest[] = [
  {
    id: "ARC-L1664",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const j: Record<string, Jawab1664 | Alur | string> = { ...Object.fromEntries(Object.keys(KASUS).map((k) => [k, jalankan1664(k)])), a13: jalankanAlur("a13"), a14: jalankanAlur("a14"), a14adm: jalankanAlur("a14adm"), a14s: jalankanAlur("a14s"), a14g: jalankanAlur("a14g"), a14d: jalankanAlur("a14d") };
      const f = salah1664(j);
      c.expect(f.length === 0, f.join("; "));
      const lihat = Object.entries(j).map(([k, v]) => `${k} ${typeof v === "string" ? v.slice(0, 40) : Object.values(v).join("/")}`).join("; ");
      const def = (sig: string) => { try { return psql(`select pg_get_functiondef('${sig}'::regprocedure)`); } catch { return ""; } };
      const izin = def("public.izin_belum_dipakai(uuid,uuid)"), minta = def("public.minta_percobaan(uuid,text)"), daftar = def("public.daftar_pengerjaan(uuid,uuid)");
      const putus = def("public.putuskan_percobaan(uuid,boolean,text)");
      const tanaman: Array<[string, string, string, string[]]> = [
        ["the computed_at bound removed", izin, izin.replace(/and g\.decided_at <= r\.computed_at/, "and false"), ["k10"]],
        ["the bound applied without a pass", izin, izin.replace(/and public\.lulus_berlaku\(p_person, aa\.learning_assignment_id\)/, ""), ["k10f"]],
        ["minta's pass check removed", minta, minta.replace(/public\.lulus_berlaku\(s\.person_id, s\.learning_assignment_id\)/, "false"), ["m11"]],
        ["daftar's own inline grant test", daftar, daftar.replace(/public\.izin_belum_dipakai\(m\.pid, aa\.id\)/,
          "exists (select 1 from public.attempt_requests g where g.person_id = m.pid and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(aa.id)) and g.status = 'APPROVED' and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id))"), ["k10"]],
      ];
      const antre = def("public.percobaan_antrean(uuid)");
      tanaman.push(["the decide's pass check removed", putus, putus.replace(/public\.lulus_berlaku\(r\.person_id, v_la\)/, "false"), ["a14"]]);
      tanaman.push(["decline left allowed after a pass", putus, putus.replace(/if v_la is not null and public\.lulus_berlaku\(r\.person_id, v_la\) then/, "if p_setuju and v_la is not null and public.lulus_berlaku(r.person_id, v_la) then"), ["a14"]]);
      tanaman.push(["the queue keeps a lapsed request", antre, antre.replace(/and not public\.lulus_berlaku\([^\n]*\)/, ""), ["a14"]]);
      for (const [nama, asli, ubah, kasus] of tanaman) {
        if (!c.expect(asli.length > 0 && ubah !== asli, `plant «${nama}» could not be made (322's terms are not applied, or the body changed)`)) continue;
        const jj = { ...j, ...Object.fromEntries(kasus.map((k) => [k, k.startsWith("a") ? jalankanAlur(k as KasusAlur, `${ubah};`) : jalankan1664(k, `${ubah};`)])) };
        c.expect(salah1664(jj).length > 0, `plant «${nama}» passes the check (it proves nothing)`);
      }
      // Sharon Q-322-1: the bound is the Uji Penguasaan's alone
      const p10 = jalankan10p();
      c.expect(p10 === "true|true", `10p. a Pemetaan Awal grant decided before its own result, with the Uji Penguasaan pass in force: lulus_berlaku|izin ${p10} (expected true|true: the bound is the Uji Penguasaan's alone)`);
      const izinDef = def("public.izin_belum_dipakai(uuid,uuid)");
      const tanam10 = izinDef.replace(/\n\s*and d\.mode = 'POST_TEST'/, "");
      if (c.expect(izinDef !== "" && tanam10 !== izinDef, "plant «the bound for every mode» could not be made (Q-322-1 is not applied, or the body changed)")) {
        c.expect(jalankan10p(`${tanam10};`) !== "true|true", "plant «the bound for every mode» passes the check");
      }
      // Sharon 322-G1: no widening of the two acts' grants
      const g1 = bacaG1();
      c.expect(g1 === "false|false|true|true", `322-G1. service_role|service_role|authenticated|authenticated on minta_percobaan and putuskan_percobaan: ${g1} (expected false|false|true|true: the bases' grants)`);
      c.expect(bacaG1("grant execute on function public.minta_percobaan(uuid, text) to service_role;") !== "false|false|true|true", "plant «service_role granted» passes the check");
      return c.verdict(`a pass ends the cycle: a grant decided before the result in force lapses, the teacher's request after a pass is refused, and the list reads the one helper (${lihat}); seven plants caught`);
    },
  },
];
