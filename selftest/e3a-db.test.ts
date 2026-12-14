/**
 * E3a · the shared «may do / why not» read, with one first user: Studio's «Koreksi» (migration 20270131110000). The read
 * (release_move_readiness) returns the move's OWN refusal codes; the move (move_learning_assignment_release) asks the same rule
 * (release_move_blockers), so they cannot drift. Sol's qualification stands: the move still decides at the moment of pressing.
 *
 * One world by product calls over the C1W harness, rolled back: class A (a learner has started) and class B (nobody has) of one
 * school, one release R1; a confirmed key correction (KC1) leaves A on R1 and moves B to the corrected release R2.
 *
 *   E3A-D01  the read says what the move says, state by state: started, no approved definition in the target, and clean (empty)
 *   E3A-D02  no oracle, codes only: an outsider, a learner, a missing assignment and a missing release all get the same empty list;
 *            the answer holds strings only
 *   E3A-D03  grants: the read to authenticated alone, the rule to no client role, search_path pinned, registered
 *   E3A-D04  a stale offered state: a learner starts after the page asked; the press is refused with the SAME code the read now gives
 *   E3A-D05  plants: a read that ignores a started class and a move that does not ask the rule are each seen
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa, item, ajukan, simpanKoreksi, tegaskan } from "./c1w.test";
import { psql } from "./bob26.test";

const X = item("p1", "Pertanyaan awal nomor 1");
const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const LEPAS = "public.release_move_readiness(uuid,uuid)";
const GERAK = "public.move_learning_assignment_release(uuid,uuid,text)";

type Tanam = { fn: string; dari: string; jadi: string };
const P_BACA: Tanam = { fn: LEPAS, dari: "from public.release_move_blockers(p_assignment, p_to_release) b group by b.code", jadi: "from public.release_move_blockers(p_assignment, p_to_release) b where b.code <> 'RELEASE_MOVE_STARTED' group by b.code" };
const P_GERAK: Tanam = { fn: GERAK, dari: "if v_bk = 'RELEASE_MOVE_STARTED' then", jadi: "if false then" };

function dunia(tanaman: Tanam[]): string[] {
  const baca = (k: string, siapa: string | null, la: string, rel: string) =>
    langkah(k, siapa, `select public.release_move_readiness(${la}, ${rel})::text`);
  const gerak = (k: string, siapa: string, la: string, rel: string) =>
    langkah(k, siapa, `select public.move_learning_assignment_release(${la}, ${rel}, 'uji E3a')::text`);
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1');`,
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas E3a B ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = current_setting('c1.kelas')::uuid;`,
    `perform set_config('c1.kelas_b', (select n.id::text from public.org_nodes n where n.name = 'Kelas E3a B ' || current_setting('c1.tag')), true);`,
    lakukan("guru", `select set_config('c1.pb_la', x ->> 'learning_assignment', true), set_config('c1.pb_pre', x ->> 'pre_assignment', true)
                       from public.assign_release(${G("p1_rel")}, ${G("kelas_b")}, now(), null) x`),
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    `perform pg_temp.c1_murid('m5');`,
    paksa(`update public.memberships set node_id = current_setting('c1.kelas_b')::uuid where enrollment_id in
             (select e.id from public.enrollments e where e.person_id = current_setting('c1.p_m5')::uuid)`),
    langkah("aju", "admin", `${ajukan(X, "B")} is not null`),
    simpanKoreksi("k1", X, "B"),
    langkah("tegas", "kadep", tegaskan("k1")),
    `perform set_config('c1.rel2', (select k.corrected_release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    `perform set_config('c1.rel1', (select k.release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    // RESTATED (E4a, 20270131140000): a class is moved only onto a PUBLISHED release, so the old release R1 (superseded by the correction) is no
    // longer a target. Class B is put back on R1, as LEGACY data could hold it (the harness's hand, never a product path), and every
    // probe that used R1 as B's target now asks for R2, the published one. Nothing else in the steps changes.
    paksa(`update public.assessment_assignments x set assessment_definition_id = (select d1.id from public.assessment_definitions d1
             join public.assessment_definitions d2 on d2.mode = d1.mode where d2.id = x.assessment_definition_id
              and (d1.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel1')::uuid)
                   or d1.module_id in (select m.id from public.modules m where m.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel1')::uuid))))
           where x.learning_assignment_id = current_setting('c1.pb_la')::uuid`),
    paksa(`update public.learning_assignments set plp_release_id = current_setting('c1.rel1')::uuid,
             course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel1')::uuid)
           where id = current_setting('c1.pb_la')::uuid`),
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    // D01: A has started: the read and the press say the same code
    baca("a_baca", "guru", G("p1_la"), G("rel2")),
    gerak("a_gerak", "guru", G("p1_la"), G("rel2")),
    // B is clean toward R1 (the old release stays in the lineage): the read is empty
    baca("b_baca", "guru", G("pb_la"), G("rel2")),
    // the target has no approved POST_TEST definition: the same code from the read and the press
    paksa(`update public.assessment_definitions d set status = 'VALIDATED' where d.mode = 'POST_TEST' and d.course_id is not null
             and d.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel2')::uuid)`),
    paksa(`update public.assessment_definitions d set status = 'VALIDATED' where d.mode = 'POST_TEST'
             and d.module_id in (select m.id from public.modules m where m.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel2')::uuid))`),
    baca("b_baca_tanpa", "guru", G("pb_la"), G("rel2")),
    gerak("b_gerak_tanpa", "guru", G("pb_la"), G("rel2")),
    paksa(`update public.assessment_definitions d set status = 'APPROVED' where d.mode = 'POST_TEST' and d.status = 'VALIDATED'
             and (d.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel2')::uuid)
                  or d.module_id in (select m.id from public.modules m where m.course_id = (select r.course_id from public.plp_releases r where r.id = current_setting('c1.rel2')::uuid)))`),
    baca("b_baca_pulih", "guru", G("pb_la"), G("rel2")),
    // D02: no oracle, codes only
    baca("o_lain", "lain", G("p1_la"), G("rel2")),
    baca("o_murid", "m1", G("p1_la"), G("rel2")),
    baca("o_hilang_la", "guru", `gen_random_uuid()`, G("rel2")),
    baca("o_hilang_rilis", "guru", G("p1_la"), `gen_random_uuid()`),
    langkah("o_teks", "guru", `select bool_and(jsonb_typeof(e) = 'string') from jsonb_array_elements(public.release_move_readiness(${G("p1_la")}, ${G("rel2")})) e`),
    // D04: B is clean; a learner starts after the page asked; the press is refused with the code the read now gives
    baca("s_sebelum", "guru", G("pb_la"), G("rel2")),
    `perform pg_temp.c1_duduk('m5', ${G("pb_pre")}, true, false, 's5');`,
    gerak("s_gerak", "guru", G("pb_la"), G("rel2")),
    baca("s_sesudah", "guru", G("pb_la"), G("rel2")),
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

export const e3aDbTests: SelfTest[] = [
  {
    id: "E3A-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.tegas?.startsWith("ok:"), `the correction: ${m.tegas}`);
      c.expect(m.a_baca === 'ok:["RELEASE_MOVE_STARTED"]', `a started class: the read says STARTED: ${m.a_baca}`);
      c.expect(m.a_gerak === "PR060:RELEASE_MOVE_STARTED", `...and the press refuses with the same code: ${m.a_gerak}`);
      c.expect(m.b_baca === "ok:[]", `a clean class toward a release it may take: the read is empty: ${m.b_baca}`);
      c.expect(m.b_baca_tanpa === 'ok:["RELEASE_MOVE_NO_CYCLE_DEFINITION"]', `a target with no approved POST_TEST definition: the read says NO_CYCLE_DEFINITION: ${m.b_baca_tanpa}`);
      c.expect(m.b_gerak_tanpa === "PR060:RELEASE_MOVE_NO_CYCLE_DEFINITION", `...and the press refuses with the same code: ${m.b_gerak_tanpa}`);
      c.expect(m.b_baca_pulih === "ok:[]", `the definition approved again: the read is empty again: ${m.b_baca_pulih}`);
      return c.verdict("the read and the move say the same code in every state: started, no approved definition in the target, and clean");
    },
  },
  {
    id: "E3A-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      for (const k of ["o_lain", "o_murid", "o_hilang_la", "o_hilang_rilis"]) c.expect(m[k] === "ok:[]", `${k}: the same empty answer: ${m[k]}`);
      c.expect(m.o_teks === "ok:true", `the answer holds strings (codes) only: ${m.o_teks}`);
      return c.verdict("another school's administrator, a learner, a missing assignment and a missing release all get the same empty list; the answer is codes only");
    },
  },
  {
    id: "E3A-D03",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      for (const r of ["anon", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${LEPAS}', 'execute')`).trim() === "f", `${r} must not execute the read`);
      c.expect(psql(`select has_function_privilege('authenticated', '${LEPAS}', 'execute')`).trim() === "t", "authenticated executes the read");
      for (const f of [LEPAS, "public.release_move_blockers(uuid,uuid)"]) {
        c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0`).trim() === "0", `PUBLIC must not execute ${f}`);
        c.expect(psql(`select p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%') from pg_proc p where p.oid = '${f}'::regprocedure`).trim() === "t", `${f} is security definer with a pinned search_path`);
      }
      for (const r of ["anon", "authenticated", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', 'public.release_move_blockers(uuid,uuid)', 'execute')`).trim() === "f", `${r} must not execute the rule`);
      c.expect(psql(`select count(*) from public.client_rpc_registry where function_name = 'release_move_readiness' and authorization_requirement = 'CAN_ASSIGN_LEARNING'`).trim() === "1", "the read is registered with the move's capability");
      c.expect(psql(`select position('execute' in lower(prosrc)) = 0 from pg_proc where oid = '${LEPAS}'::regprocedure`).trim() === "t", "the read uses no dynamic SQL");
      return c.verdict("the read is granted to authenticated alone and registered; the rule reaches no client role; both pin their search_path and use no dynamic SQL");
    },
  },
  {
    id: "E3A-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.s_sebelum === "ok:[]", `before the start, the page's read is empty: ${m.s_sebelum}`);
      c.expect(m.s_gerak === "PR060:RELEASE_MOVE_STARTED", `a learner starts after the page asked; the press is refused: ${m.s_gerak}`);
      c.expect(m.s_sesudah === 'ok:["RELEASE_MOVE_STARTED"]', `the read now says the same code as the press: ${m.s_sesudah}`);
      return c.verdict("a stale offered state: after a learner starts, the press refuses with RELEASE_MOVE_STARTED and the read now says the same");
    },
  },
  {
    id: "E3A-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const p = lari(c, repoRoot, "p_baca", [P_BACA]);
      if (p) c.expect(p.a_baca === "ok:[]" && p.a_gerak === "PR060:RELEASE_MOVE_STARTED", `the plant (the read ignores a started class) is seen as a read that disagrees with the press: read ${p.a_baca}, press ${p.a_gerak}`);
      const g = lari(c, repoRoot, "p_gerak", [P_GERAK]);
      if (g) c.expect(g.a_gerak !== "PR060:RELEASE_MOVE_STARTED", `the plant (the move no longer asks the rule) passes the check: it proves nothing: ${g.a_gerak}`);
      return c.verdict("a read that ignores a started class disagrees with the press, and a move that does not ask the rule accepts a started class: both are seen");
    },
  },
];
