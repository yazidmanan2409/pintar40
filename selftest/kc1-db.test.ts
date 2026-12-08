/**
 * KC1 · a confirmed answer-key correction moves only the assignments nobody has started (owner's rule, 7 Dec 2026;
 * migration 20270131100000). One root cause: tegaskan_koreksi_kunci moved EVERY active assignment over the corrected question
 * (koreksi_kunci_pindah had no «not started» check), so a class part-way through a test was moved and its later learners sat
 * another test than their classmates (Z-UX's P4 chain). Red first: on the pre-change schema D01 and D02 fail.
 *
 * One world, by product calls over the C1W harness, rolled back: class A (a learner has FINISHED the Pemetaan Awal, another has
 * an OPEN one: A has started), class B of the same school (nobody has started), the same release given to both. The correction is
 * proposed by the school administrator and confirmed by the head of department.
 *
 *   KC1-D01  the started class stays on its release, its definitions and its record; the class that has not started moves
 *   KC1-D02  a skip is never silent: the outcome, the audit row and the returned result carry penugasan_dilewati and the list
 *            (assignment, class, reason STARTED), listed for the corrected content's own school
 *   KC1-D03  the move's refusal is unchanged (PR060 RELEASE_MOVE_STARTED, same text) and uses the same predicate
 *   KC1-D04  scoring is unchanged: every sitting in every class is scored with the CORRECTED key (guards: unfinished at the
 *            correction and finished after, in the skipped class; started after, in the skipped class and in the moved class). A
 *            sitting open at the correction makes its assignment started, so «open at the correction, in a moved class» cannot exist
 *   KC1-D05  the helper and the restated move reach no client role; the predicate is the one RELEASE_MOVE_STARTED reads
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, S, langkah, lakukan, paksa, item, ajukan, simpanKoreksi, tegaskan } from "./c1w.test";
import { psql } from "./bob26.test";

const X = item("p1", "Pertanyaan awal nomor 1");
/** count | not superseded | the result in force's mastery, for a sitting kept under c1.<s> */
const ringkas = (s: string) =>
  `select count(*) || '|' || count(*) filter (where not exists (select 1 from public.assessment_results x where x.supersedes_result_id = r.id))
          || '|' || (select r2.mastery from public.assessment_results r2 where r2.id = public.hasil_terkini_id(${G(s)}))
     from public.assessment_results r where r.session_id = ${G(s)}`;
/** a function of the schema, changed in place inside the world (a plant): the text must be found */
const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);

type Tanam = { fn: string; dari: string; jadi: string };
const PINDAH = "public.koreksi_kunci_pindah(uuid,uuid,uuid)";
const GERAK = "public.move_learning_assignment_release(uuid,uuid,text)";
const TEGAS = "public.tegaskan_koreksi_kunci(uuid)";
const P_SKIP: Tanam = { fn: PINDAH, dari: "if public.assignment_has_started(p_assignment) then return null; end if;", jadi: "" };
// RESTATED (E3a): the move reads KC1's predicate through the one rule (release_move_blockers); the defect is the move no longer asking it
const P_GERAK: Tanam = { fn: GERAK, dari: "if v_bk = 'RELEASE_MOVE_STARTED' then", jadi: "if false then" };
const P_DAFTAR_SEMUA: Tanam = { fn: TEGAS, dari: "and x.institution_id = k.institution_id)", jadi: "and true)" };
const P_DAFTAR: Tanam = { fn: TEGAS, dari: "'daftar_dilewati', v_lewat,", jadi: "'daftar_dilewati', '[]'::jsonb," };

function dunia(tanaman: Tanam[]): string[] {
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1');`,
    // class B of the same school; the same release is given to it; nobody has started there
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas KC1 B ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = current_setting('c1.kelas')::uuid;`,
    `perform set_config('c1.kelas_b', (select n.id::text from public.org_nodes n where n.name = 'Kelas KC1 B ' || current_setting('c1.tag')), true);`,
    lakukan("guru", `select set_config('c1.pb_la', x ->> 'learning_assignment', true), set_config('c1.pb_pre', x ->> 'pre_assignment', true)
                       from public.assign_release(${G("p1_rel")}, ${G("kelas_b")}, now(), null) x`),
    // class A has started: m1 finished the Pemetaan Awal (PRE only), m2 has one open
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    `perform pg_temp.c1_murid('m2'); perform pg_temp.c1_duduk('m2', ${G("p1_pre")}, true, false, 's2');`,
    // THREE SCHOOLS (Sharon, 8 Dec): A (the content's owner: classes A and B above), B (the harness's other school) and C (the bootstrap
    // school) each hold a class that has started the same release: fixtures past the guards, as the harness does for what a product
    // path cannot reach here (a class of another school over this release)
    ...[["kb", "lain_inst"], ["kc", "boot"]].flatMap(([n, inst]) => [
      `perform set_config('c1.${n}_node', gen_random_uuid()::text, true); perform set_config('c1.${n}_la', gen_random_uuid()::text, true); perform set_config('c1.${n}_ses', gen_random_uuid()::text, true);`,
      paksa(`insert into public.org_nodes (id, institution_id, parent_id, kind, name, academic_period_id)
               select current_setting('c1.${n}_node')::uuid, current_setting('c1.${inst}')::uuid,
                      (select o.id from public.org_nodes o where o.institution_id = current_setting('c1.${inst}')::uuid and o.kind = 'INSTITUTION'),
                      'CLASS', 'Kelas KC1 ${n} ' || current_setting('c1.tag'), n.academic_period_id
                 from public.org_nodes n where n.id = current_setting('c1.kelas')::uuid`),
      paksa(`insert into public.learning_assignments select (jsonb_populate_record(a, jsonb_build_object('id', current_setting('c1.${n}_la'), 'institution_id', current_setting('c1.${inst}'),
               'node_id', current_setting('c1.${n}_node')))).* from public.learning_assignments a where a.id = current_setting('c1.p1_la')::uuid`),
      paksa(`insert into public.assessment_sessions select (jsonb_populate_record(s, jsonb_build_object('id', current_setting('c1.${n}_ses'), 'institution_id', current_setting('c1.${inst}'),
               'learning_assignment_id', current_setting('c1.${n}_la'), 'class_node_id', current_setting('c1.${n}_node')))).* from public.assessment_sessions s where s.id = current_setting('c1.s1')::uuid`),
    ]),
    `perform pg_temp.c1_murid('m6'); perform pg_temp.c1_murid('m5');`,
    paksa(`update public.memberships set node_id = current_setting('c1.kelas_b')::uuid where enrollment_id in
             (select e.id from public.enrollments e where e.person_id = current_setting('c1.p_m5')::uuid)`),
    langkah("mulai", null, `select public.assignment_has_started(${G("p1_la")}) || '|' || public.assignment_has_started(${G("pb_la")}) || '|' || public.assignment_has_started(${G("kb_la")}) || '|' || public.assignment_has_started(${G("kc_la")})`),
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    langkah("aju", "admin", `${ajukan(X, "B")} is not null`),
    simpanKoreksi("k1", X, "B"),
    langkah("tegas", "kadep", tegaskan("k1")),
    // D01: class A stays, class B moves
    langkah("a", null, `select (la.plp_release_id = k.release_id) || '|' || (select count(*) from public.learning_assignment_release_moves m where m.learning_assignment_id = la.id)
         || '|' || ((select aa.assessment_definition_id from public.assessment_assignments aa where aa.id = ${G("p1_pre")})
                    = (select s.assessment_definition_id from public.assessment_sessions s where s.id = ${G("s1")}))
         from public.learning_assignments la, public.key_corrections k where la.id = ${G("p1_la")} and k.id = ${G("k1")}`),
    langkah("b", null, `select (la.plp_release_id = k.corrected_release_id) || '|' || (select count(*) from public.learning_assignment_release_moves m where m.learning_assignment_id = la.id)
         from public.learning_assignments la, public.key_corrections k where la.id = ${G("pb_la")} and k.id = ${G("k1")}`),
    // D02: the skip is recorded and returned
    langkah("hasil", null, `select (o ->> 'penugasan_dipindah') || '|' || (o ->> 'penugasan_dilewati') || '|' || jsonb_array_length(o -> 'daftar_dilewati')
         || '|' || (o -> 'daftar_dilewati' -> 0 ->> 'alasan') || '|' || ((o -> 'daftar_dilewati' -> 0 ->> 'penugasan')::uuid = ${G("p1_la")})
         || '|' || ((o -> 'daftar_dilewati' -> 0 ->> 'kelas')::uuid = ${G("kelas")})
         from (select outcome o from public.key_corrections where id = ${G("k1")}) z`),
    langkah("audit", null, `select (l.summary -> 'outcome' ->> 'penugasan_dilewati') || '|' || jsonb_array_length(l.summary -> 'outcome' -> 'daftar_dilewati')
         from public.audit_log l where l.action = 'key_correction.confirmed' and l.target_id = ${G("k1")}::text`),
    // D06: other schools' skips are ONE TOTAL for the confirmer; each school reads its own, only its own
    langkah("fuga", null, `select (position(${S("kb_la")} in o::text) > 0) || '|' || (position(${S("kc_la")} in o::text) > 0) || '|' || (position(${S("kb_node")} in o::text) > 0)
         || '|' || (position(${S("kc_node")} in o::text) > 0) || '|' || (position(${S("lain_inst")} in o::text) > 0) || '|' || (position(${S("boot")} in o::text) > 0)
         from (select outcome o from public.key_corrections where id = ${G("k1")}) z`),
    langkah("fuga_dampak", "kadep", `select (position(${S("kb_la")} in x::text) > 0) || '|' || (position(${S("kb_node")} in x::text) > 0) || '|' || (position(${S("lain_inst")} in x::text) > 0)
         from public.koreksi_kunci_dampak(${G("k1")}) x`),
    `v := v || jsonb_build_object('fuga_hasil', (position(current_setting('c1.kb_la') in (v ->> 'tegas')) > 0)::text || '|' || (position(current_setting('c1.kb_node') in (v ->> 'tegas')) > 0)::text
       || '|' || (position(current_setting('c1.lain_inst') in (v ->> 'tegas')) > 0)::text || '|' || (position(current_setting('c1.kc_la') in (v ->> 'tegas')) > 0)::text);`,
    langkah("sendiri", "admin", `select (x -> 0 ->> 'jumlah_dilewati') || '|' || ((x -> 0 -> 'kelas_dilewati' ->> 0) = (select o.name from public.org_nodes o where o.id = ${G("kelas")}))
         from public.pemberitahuan_koreksi_kunci(${G("inst")}) x`),
    langkah("lain", "lain", `select jsonb_array_length(x) || '|' || (x -> 0 ->> 'jumlah_dilewati') || '|' || ((x -> 0 -> 'kelas_dilewati' ->> 0) = 'Kelas KC1 kb ' || current_setting('c1.tag'))
         || '|' || (position(${S("kc_node")} in x::text) > 0) || '|' || (position('Kelas KC1 kc' in x::text) > 0)
         from public.pemberitahuan_koreksi_kunci(${G("lain_inst")}) x`),
    langkah("boot", "badmin", `select jsonb_array_length(x) || '|' || (x -> 0 ->> 'jumlah_dilewati') || '|' || ((x -> 0 -> 'kelas_dilewati' ->> 0) = 'Kelas KC1 kc ' || current_setting('c1.tag'))
         || '|' || (position('Kelas KC1 kb' in x::text) > 0)
         from public.pemberitahuan_koreksi_kunci(${G("boot")}) x`),
    langkah("lain_baca_boot", "lain", `select public.pemberitahuan_koreksi_kunci(${G("boot")})::text`),
    langkah("kadep_baca_lain", "kadep", `select public.pemberitahuan_koreksi_kunci(${G("lain_inst")})::text`),
    langkah("audit_lain", "kadep", `select count(*) from public.audit_log l where l.institution_id in (${G("lain_inst")}, ${G("boot")})`),
    langkah("audit_b", null, `select count(*) || '|' || coalesce(max((l.summary ->> 'assignments_skipped')::int), -1) from public.audit_log l
         where l.action = 'key_correction.school_notified' and l.institution_id = ${G("lain_inst")} and l.target_id = ${G("k1")}::text`),
    langkah("izin_kiri", null, `select (select count(*) from public.audit_log l where l.action = 'LEARNING_RELEASE_LEFT' and l.institution_id = ${G("lain_inst")} and l.target_id = ${S("kb_la")})
         || '|' || (select count(*) from public.audit_log l where l.action = 'LEARNING_RELEASE_LEFT' and l.institution_id = ${G("boot")} and l.target_id = ${S("kc_la")})
         || '|' || (select count(*) from public.audit_log l where l.action = 'LEARNING_RELEASE_LEFT' and l.institution_id = ${G("inst")} and l.target_id = ${S("p1_la")})
         || '|' || (select count(*) from public.audit_log l where l.action = 'LEARNING_RELEASE_LEFT' and l.target_id in (${S("kb_la")}, ${S("kc_la")}) and l.institution_id = ${G("inst")})`),
    langkah("catatan_b", null, `select cardinality(n.assignment_ids_dilewati) || '|' || (n.assignment_ids_dilewati = array[${G("kb_la")}])
         from public.key_correction_notices n where n.key_correction_id = ${G("k1")} and n.institution_id = ${G("lain_inst")}`),
    // D03: the move's refusal, by the same predicate
    `perform set_config('c1.rel2', (select k.corrected_release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    langkah("gerak", "guru", `select public.move_learning_assignment_release(${G("p1_la")}, ${G("rel2")}, 'uji KC1')::text`),
    // D04: scoring guards. The open sitting finishes after the correction; a learner starts after it, in each class
    langkah("terbuka", "m2", `select public.finish_my_session(${G("s2")}) is not null`),
    `perform pg_temp.c1_duduk('m6', ${G("p1_pre")}, true, true, 's6');`,
    `perform pg_temp.c1_duduk('m5', ${G("pb_pre")}, true, true, 's5');`,
    langkah("s2", null, ringkas("s2")),
    langkah("s6", null, `select (s.plp_release_id = k.release_id) || '|' || (select count(*) from public.presented_items p where p.session_id = s.id and p.item_id = k.corrected_item_id) || '|' || (${ringkas("s6")})
         from public.assessment_sessions s, public.key_corrections k where s.id = ${G("s6")} and k.id = ${G("k1")}`),
    langkah("s5", null, `select (s.plp_release_id = k.corrected_release_id) || '|' || (select count(*) from public.presented_items p where p.session_id = s.id and p.item_id = k.corrected_item_id) || '|' || (${ringkas("s5")})
         from public.assessment_sessions s, public.key_corrections k where s.id = ${G("s5")} and k.id = ${G("k1")}`),
  ];
}

const memo = new Map<string, Record<string, string>>();
function lari(c: Checks, repoRoot: string, kunci: string, tanaman: Tanam[]): Record<string, string> | null {
  const ada = memo.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, dunia(tanaman));
  if (m) memo.set(kunci, m);
  return m;
}

export const kc1DbTests: SelfTest[] = [
  {
    id: "KC1-D06",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.fuga === "ok:false|false|false|false|false|false", `the recorded outcome names no other school's assignment, class or school: ${m.fuga}`);
      c.expect(m.fuga_dampak === "ok:false|false|false", `the confirmer's reading of it names none either: ${m.fuga_dampak}`);
      c.expect(m.fuga_hasil === "false|false|false|false", `the confirmation's returned result names none either: ${m.fuga_hasil}`);
      c.expect(m.sendiri === "ok:1|true", `the content's own school's administrator reads its own skipped class by name: ${m.sendiri}`);
      c.expect(m.lain === "ok:1|1|true|false|false", `school B's administrator reads B's own skipped class by name and nothing of C: ${m.lain}`);
      c.expect(m.boot === "ok:1|1|true|false", `school C's administrator reads C's own skipped class by name and nothing of B: ${m.boot}`);
      c.expect(m.lain_baca_boot === "PR190:CORRECTION_NOT_ALLOWED", `B's administrator reading C's notice is refused: ${m.lain_baca_boot}`);
      c.expect(m.kadep_baca_lain === "PR190:CORRECTION_NOT_ALLOWED", `the confirmer reading B's notice is refused: ${m.kadep_baca_lain}`);
      c.expect(/^(ok:0|42501:)/.test(m.audit_lain ?? ""), `a direct read of B's and C's audit rows as the confirmer returns none: ${m.audit_lain}`);
      c.expect(m.audit_b === "ok:1|1", `school B's own audit row carries B's institution and its one skipped class: ${m.audit_b}`);
      c.expect(m.izin_kiri === "ok:1|1|1|0", `one LEARNING_RELEASE_LEFT audit row per skipped assignment, each under its own school's institution and none under another's: ${m.izin_kiri}`);
      c.expect(m.catatan_b === "ok:1|true", `school B's notice row keeps B's skipped assignment, nobody else's: ${m.catatan_b}`);
      const p = lari(c, repoRoot, "p_semua", [P_DAFTAR_SEMUA]);
      if (p) c.expect(p.fuga !== "ok:false|false|false|false|false|false", `the plant (every school's list returned to the confirmer) passes the check: it proves nothing: ${p.fuga}`);
      return c.verdict("the confirmer reads other schools' skips as one total and nothing else; each school's own administrator reads its own skipped classes by name, its own audit row carries them, and no one reads another school's; the plant that lists every school is seen");
    },
  },
  {
    id: "KC1-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.mulai === "ok:true|false|true|true", `the world: class A has started and class B has not: ${m.mulai}`);
      c.expect(m.tegas?.startsWith("ok:"), `the confirmation: ${m.tegas}`);
      c.expect(m.a === "ok:true|0|true", `the started class stays on its release, with no move record and the definition of its sittings: ${m.a}`);
      c.expect(m.b === "ok:true|1", `the class that has not started moves to the corrected release, with its move record: ${m.b}`);
      const p = lari(c, repoRoot, "p_skip", [P_SKIP]);
      if (p) c.expect(p.a !== "ok:true|0|true" || !(p.tegas ?? "").startsWith("ok:"), `the plant (the started check taken out of koreksi_kunci_pindah) passes the check: it proves nothing: ${p.a} / ${p.tegas}`);
      return c.verdict("after a confirmed correction the class that had started stays on its release, definitions and record, and the class that had not started moves; the plant is seen");
    },
  },
  {
    id: "KC1-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.hasil === "ok:1|3|1|STARTED|true|true", `the outcome counts one moved and THREE skipped (A, B, C) and lists only the content\'s own school\'s: its assignment, its class and the reason: ${m.hasil}`);
      c.expect(m.audit === "ok:3|1", `the audit row key_correction.confirmed carries the same (a total of three, one listed): ${m.audit}`);
      c.expect(/"penugasan_dilewati": 3/.test(m.tegas ?? ""), `the returned result carries the count: ${m.tegas}`);
      const p = lari(c, repoRoot, "p_daftar", [P_DAFTAR]);
      if (p) c.expect(p.hasil !== "ok:1|3|1|STARTED|true|true", `the plant (the list not written) passes the check: it proves nothing: ${p.hasil}`);
      return c.verdict("a skipped assignment is never silent: counted, listed (assignment, class, STARTED) in the outcome, the audit row and the result; the plant is seen");
    },
  },
  {
    id: "KC1-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.gerak === "PR060:RELEASE_MOVE_STARTED", `the move of the started class is refused as before: ${m.gerak}`);
      const raise = psql(`select position($t$raise exception using errcode = 'PR060', detail = 'RELEASE_MOVE_STARTED',
      message = 'a learner has already started this assignment, so its release is not moved: a correction after a start is a new assignment (INV-24)';$t$ in prosrc) > 0
        and position('release_move_blockers(p_assignment, p_to_release)' in prosrc) > 0
        and (select position('assignment_has_started(p_assignment)' in prosrc) > 0 from pg_proc where oid = 'public.release_move_blockers(uuid,uuid)'::regprocedure)
        from pg_proc where oid = '${GERAK}'::regprocedure`).trim();
      c.expect(raise === "t", `the refusal's SQLSTATE, detail and text are unchanged, and the move reads the shared predicate through the one rule: ${raise}`);
      const p = lari(c, repoRoot, "p_gerak", [P_GERAK]);
      if (p) c.expect(p.gerak !== "PR060:RELEASE_MOVE_STARTED", `the plant (the move no longer reads the predicate) passes the check: it proves nothing: ${p.gerak}`);
      return c.verdict("the move still refuses a started assignment with the same code and text, now by the one predicate the correction uses; the plant is seen");
    },
  },
  {
    id: "KC1-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.terbuka === "ok:true", `the sitting open at the correction is handed in afterwards: ${m.terbuka}`);
      c.expect(m.s2 === "ok:2|1|0.6667", `skipped class, unfinished at the correction: scored with the corrected key (a sealed result and the governed recalculation): ${m.s2}`);
      c.expect(m.s6 === "ok:true|0|2|1|0.6667", `skipped class, started after: it sits the OLD release and the old question, and is scored with the corrected key: ${m.s6}`);
      c.expect(m.s5 === "ok:true|1|1|1|1.0000", `moved class, started after: it sits the corrected release and question, scored with the corrected key: ${m.s5}`);
      return c.verdict("scoring is unchanged by KC1: the corrected key marks every sitting, in the skipped class (open at the correction, started after) and in the moved class (started after)");
    },
  },
  {
    id: "KC1-D05",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      for (const f of ["public.assignment_has_started(uuid)", PINDAH]) {
        for (const r of ["anon", "authenticated", "service_role"]) {
          c.expect(psql(`select has_function_privilege('${r}', '${f}', 'execute')`).trim() === "f", `${r} must not execute ${f}`);
        }
        c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0`).trim() === "0", `PUBLIC must not execute ${f}`);
      }
      c.expect(psql(`select has_function_privilege('authenticated', '${TEGAS}', 'execute')`).trim() === "t", "tegaskan_koreksi_kunci keeps its grant to authenticated (the confirmer's own call)");
      return c.verdict("the helper and the restated correction move reach no client role (anon, authenticated, service_role, PUBLIC)");
    },
  },
];
