/**
 * AR-D3 · a chapter figure never combines the results of more than one test (Sharon O1; migration 20270130120000), red
 * first. The worlds are AR-D2's (a rolled-back transaction, learners copied from the seeded sitting); every plant is a
 * text replacement in the function as the catalogue deparses it and must make the same check fail.
 *
 *   ARD3-D01  chapter_mastery: a cell at the minimum on two tests is withheld 'definitions' and shows no mean; plant: averages anyway
 *   ARD3-D02  chapter_mastery: PRECEDENCE: a cell below the minimum on two tests says only what it said before (no new key)
 *   ARD3-D03  one test: chapter_mastery, comprehension and net_gain are byte-identical to the unrestated functions
 *   ARD3-D04  comprehension: one mixed chapter withholds the whole figure, 'definitions' with the chapter count; a
 *             cell below the minimum is still 'subgroup'; plant: averages anyway
 *   ARD3-D05  net_gain: one pre and one post test per chapter shows; two post tests, or two pre tests, withhold; plant: averages anyway
 *   ARD3-D06  a forged ad-hoc POST_TEST definition reaches no chapter cell (all three); plant: the predicate removed
 *   ARD3-D08  the follower kenaikan_awal_akhir answers nothing unless the reader's own Kenaikan is ok, so a mixed class gets no
 *             before→after pair; plant: the gate taken out is seen by the same read
 *   ARD3-D09  Z-UX's three cases at once: a class with one mixed chapter and one clean chapter has its class-level figure
 *             withheld (not recomputed from the clean chapter) while the clean chapter's own row keeps its figure; a class
 *             across two chapters each on its own single test is byte-identical to the unrestated functions;
 *             plants: the class guard taken out, the row guard taken out
 *   ARD3-D10  the school's Kenaikan, same pairs and same helper: 1 pre + 1 post across classes shows and equals the unrestated
 *             function; 1 pre + 2 post and 2 pre + 1 post withhold 'definitions'; plant: averages anyway
 *   ARD3-D11  the closure (F06-P08): the restated calculators read through no helper function and only declared relations; plant: a helper called
 *   ARD3-M01  OBSERVATION (Sharon's integrity question, read-only, not an AR-D3 change): does class.misconceptions count the answers of a
 *             sitting that is not OFFICIAL? One seeded answer is given a misconception in a rolled-back world; the figure is read
 *             while the sitting is OFFICIAL (it counts it: the control) and again after it is marked PREVIEW (it does not). The
 *             test pins what was observed, so a later change in either direction is seen and the sweep is updated
 *   ARD3-D12  Sharon's 18:36Z condition: kenaikan_awal_akhir called DIRECTLY, as the class's own teacher, answers ZERO rows for a mixed-test
 *             class and one row for a single-test class; the withheld class.net_gain's status is not 'ok'; plant: the function's
 *             gate on the reader's own Kenaikan taken out
 *   ARD3-D13  Z-UX's product-only path (19:51Z), by product calls: a key correction (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci
 *             by the head of department) moves the class to a NEW release of the same chapter; the finished sittings stay on the first. The
 *             class's Pemahaman and Kenaikan are withheld 'definitions' (the chapter is its lineage, counted across releases); a class
 *             without the correction is unchanged; plants: the lineage taken out of each figure
 *   ARD3-D14  the lineage key (Sharon's condition a): a course with no supersedes is its own root; two corrections in a row (R1 → R2 → R3) reach the
 *             root and the chapter is mixed; a cyclic chain ends (never loops); plant: the depth of the walk cut to one step
 *   ARD3-D07  grants: none of the three is executable by any client role, PUBLIC included
 */
import { Checks, type SelfTest } from "./lib";
import { dunia, lama, denganTanaman, j } from "./ard2-db.test";

const BAB = "calc_class_chapter_mastery";
const PEMAHAMAN = "calc_class_comprehension";
const KENAIKAN = "calc_class_net_gain";
const SEKOLAH = "calc_institution_net_gain";
const T = "'2026-11-02 03:00:00+00'";
const ADA = (v: Record<string, unknown>, jalur: string): unknown => jalur.split(".").reduce<unknown>((a, k) => (a as Record<string, unknown> | null)?.[k], v);

/** The one chapter row of the world's class, whatever its other rows. */
const baris = (env: unknown): Record<string, unknown> | undefined => ((env as { value?: Record<string, unknown>[] })?.value ?? [])[0];

// The helper the worlds add: a learner's earlier PRE_TEST on another definition, lower than the post
const PRA = `
create function pg_temp.pra(p_kelas uuid, p_def uuid, p_n int, p_post uuid, p_rilis uuid default null) returns void language plpgsql as $f$
declare v uuid; s uuid; begin
  for i in 1..p_n loop
    v := pg_temp.murid(p_kelas, p_post, ${T}::timestamptz, array['X'], 0.7);
    s := pg_temp.salin('assessment_sessions', v, jsonb_build_object('mode', 'PRE_TEST', 'assessment_definition_id', p_def,
           'assessment_definition_version', (select version from public.assessment_definitions where id = p_def),
           'started_at', ${T}::timestamptz - interval '30 days', 'submitted_at', ${T}::timestamptz - interval '30 days' + interval '1 hour',
           'finalized_at', ${T}::timestamptz - interval '30 days' + interval '1 hour', 'created_at', ${T}::timestamptz - interval '30 days'));
    perform pg_temp.salin('assessment_results', (select r.id from public.assessment_results r where r.session_id = v limit 1),
           jsonb_build_object('session_id', s, 'mastery', 0.2, 'computed_at', ${T}::timestamptz - interval '30 days' + interval '1 hour'));
    if p_rilis is not null then
      set local session_replication_role = replica;
      update public.assessment_sessions set plp_release_id = p_rilis where id in (v, s);
      set local session_replication_role = origin;
    end if;
  end loop;
end $f$;
`;
const KELAS_BARU = `select pg_temp.kelas('K1') as k \\gset`;
const D2 = `insert into w values ('d2', pg_temp.definisi(2, 'AR-D3 test dua', false, false));`;

const P = {
  babRata: [BAB, "AND (x.definitions = 1))))", "AND true)))"],
  babDulu: [BAB, "AND (x.definitions > 1))), '{}'::jsonb)", "OR (x.definitions > 1))), '{}'::jsonb)"],
  pemahamanRata: [PEMAHAMAN, "FROM mixed) = 0", "FROM mixed) >= 0"],
  kenaikanRata: [KENAIKAN, "FROM mixed) = 0", "FROM mixed) >= 0"],
  adHoc: [PEMAHAMAN, "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))", "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE OR true))"],
  adHocBab: [BAB, "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))", "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE OR true))"],
  adHocKenaikan: [KENAIKAN, "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))", "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE OR true))"],
} satisfies Record<string, [string, string, string]>;

export const ard3DbTests: SelfTest[] = [
  {
    id: "ARD3-D01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `${D2}\n${KELAS_BARU}
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${T}, 3, array['X'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${T}, 2, array['X'], 0.6);
select 'R|' || pg_temp.kls(:'k', '${BAB}')::text;`;
      denganTanaman(c, "ARD3-D01 a 5-learner chapter on two tests", body, P.babRata, (v) => {
        const b = baris(v);
        if (!b) return `no chapter row: ${j(v)}`;
        if (b.mean_mastery !== null) return `a mixed chapter shows a mean: ${j(b)}`;
        if (b.withheld !== "definitions") return `withheld is ${j(b.withheld)}, not 'definitions': ${j(b)}`;
        return b.learners === 5 ? null : `learners ${b.learners}, not 5`;
      });
      return c.verdict("a chapter at the minimum on two tests shows no mean and says 'definitions'; the plant that averages anyway is seen");
    },
  },
  {
    id: "ARD3-D02",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `${D2}\n${KELAS_BARU}
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${T}, 2, array['X'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${T}, 2, array['X'], 0.6);
select 'R|' || pg_temp.kls(:'k', '${BAB}')::text;`;
      denganTanaman(c, "ARD3-D02 a 4-learner chapter on two tests", body, P.babDulu, (v) => {
        const b = baris(v);
        if (!b) return `no chapter row: ${j(v)}`;
        if (b.mean_mastery !== null) return `a 4-learner chapter shows a mean: ${j(b)}`;
        return "withheld" in b ? `a chapter below the minimum says ${j(b.withheld)} (it must say nothing new)` : null;
      });
      return c.verdict("below the minimum nothing new is said; the plant that decides 'definitions' first is seen");
    },
  },
  {
    id: "ARD3-D03",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`${lama(BAB)}\n${lama(PEMAHAMAN)}\n${lama(KENAIKAN)}\n${PRA}\n${KELAS_BARU}
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d1'));
select 'R|' || jsonb_build_object(
  'bab', pg_temp.kls(:'k', '${BAB}'), 'bab0', pg_temp.kls(:'k', '${BAB}_lama'),
  'pem', pg_temp.kls(:'k', '${PEMAHAMAN}'), 'pem0', pg_temp.kls(:'k', '${PEMAHAMAN}_lama'),
  'ken', pg_temp.kls(:'k', '${KENAIKAN}'), 'ken0', pg_temp.kls(:'k', '${KENAIKAN}_lama'))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict("-"); }
      for (const [a, b, n] of [["bab", "bab0", "chapter_mastery"], ["pem", "pem0", "comprehension"], ["ken", "ken0", "net_gain"]] as const) {
        c.expect(j(r.v[a]) === j(r.v[b]), `${n} on one test is not byte-identical: ${j(r.v[a])} vs ${j(r.v[b])}`);
      }
      c.expect(ADA(r.v, "ken.value") !== null, `the net gain on one pre and one post test is not shown: ${j(r.v.ken)}`);
      return c.verdict("on one pre test and one post test all three figures equal the unrestated functions, net gain shown");
    },
  },
  {
    id: "ARD3-D04",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const mixed = `${D2}\n${KELAS_BARU}
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${T}, 3, array['X'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${T}, 2, array['X'], 0.6);
select 'R|' || pg_temp.kls(:'k', '${PEMAHAMAN}')::text;`;
      denganTanaman(c, "ARD3-D04 Pemahaman over a mixed chapter", mixed, P.pemahamanRata, (v) => {
        if (v.value !== null) return `a mixed chapter draws a figure: ${j(v)}`;
        const w = v.withheld as Record<string, unknown> | undefined;
        return w?.reason === "definitions" && w.chapters === 1 && v.sample === 5 ? null : `withheld/sample wrong: ${j(v)}`;
      });
      const small = dunia(`${D2}\n${KELAS_BARU}
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${T}, 2, array['X'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${T}, 2, array['X'], 0.6);
select 'R|' || pg_temp.kls(:'k', '${PEMAHAMAN}')::text;`);
      c.expect(small.ok && ADA(small.v, "withheld.reason") === "subgroup", `a 4-learner mixed chapter must still say 'subgroup': ${j(small)}`);
      return c.verdict("a mixed chapter withholds the whole Pemahaman as 'definitions'; below the minimum it is still 'subgroup'");
    },
  },
  {
    id: "ARD3-D05",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const mundur = (pra: string, pasca: string) => `${D2}\ninsert into w values ('d3', pg_temp.definisi(3, 'AR-D3 test tiga', false, false));\n${PRA}\n${KELAS_BARU}
select pg_temp.pra(:'k', pg_temp.d('${pra}'), 3, pg_temp.d('${pasca}'));
select pg_temp.pra(:'k', pg_temp.d('${pra === "d1" ? "d1" : "d3"}'), 2, pg_temp.d('${pasca === "d1" ? "d1" : "d2"}'));
select 'R|' || pg_temp.kls(:'k', '${KENAIKAN}')::text;`;
      const satu = dunia(mundur("d1", "d1"));
      c.expect(satu.ok && typeof satu.v.value === "number", `one pre and one post test must show: ${j(satu)}`);
      denganTanaman(c, "ARD3-D05 two post tests", mundur("d1", "d1").replace(`pg_temp.d('d1'), 2, pg_temp.d('d1')`, `pg_temp.d('d1'), 2, pg_temp.d('d2')`), P.kenaikanRata, (v) =>
        v.value === null && ADA(v, "withheld.reason") === "definitions" ? null : `two post tests draw a gain: ${j(v)}`);
      const dua = dunia(mundur("d1", "d1").replace(`pg_temp.d('d1'), 2, pg_temp.d('d1')`, `pg_temp.d('d3'), 2, pg_temp.d('d1')`));
      c.expect(dua.ok && dua.v.value === null && ADA(dua.v, "withheld.reason") === "definitions", `two pre tests draw a gain: ${j(dua)}`);
      return c.verdict("one pre and one post test show; two post tests or two pre tests are withheld 'definitions'; the plant is seen");
    },
  },
  {
    id: "ARD3-D06",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `insert into w values ('adhoc', pg_temp.definisi(2, 'AR-D3 ad hoc', false, true));\n${KELAS_BARU}
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${T}, 5, array['X'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('adhoc'), ${T}, 3, array['X'], 0.6);
select 'R|' || jsonb_build_object('bab', pg_temp.kls(:'k', '${BAB}'), 'pem', pg_temp.kls(:'k', '${PEMAHAMAN}'))::text;`;
      denganTanaman(c, "ARD3-D06 chapter_mastery with ad hoc", body, P.adHocBab, (v) => {
        const b = baris(v.bab);
        return b && b.learners === 5 && typeof b.mean_mastery === "number" && !("withheld" in b) ? null : `an ad-hoc sitting reached the chapter: ${j(v.bab)}`;
      });
      denganTanaman(c, "ARD3-D06 comprehension with ad hoc", body, P.adHoc, (v) =>
        v.pem && (v.pem as Record<string, unknown>).sample === 5 && typeof (v.pem as Record<string, unknown>).value === "number" ? null : `an ad-hoc sitting reached Pemahaman: ${j(v.pem)}`);
      const kn = `insert into w values ('adhoc', pg_temp.definisi(2, 'AR-D3 ad hoc', false, true));\n${PRA}\n${KELAS_BARU}
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('adhoc'));
select 'R|' || pg_temp.kls(:'k', '${KENAIKAN}')::text;`;
      denganTanaman(c, "ARD3-D06 net_gain with ad hoc posts", kn, P.adHocKenaikan, (v) =>
        v.value === null && ADA(v, "sample") === 0 ? null : `an ad-hoc post sitting reached Kenaikan: ${j(v)}`);
      return c.verdict("a forged ad-hoc POST_TEST reaches no chapter cell (all three); the plants that remove the predicate are seen");
    },
  },
  {
    id: "ARD3-D07",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`select 'R|' || jsonb_build_object('hak', (select jsonb_agg(f || ':' || has_function_privilege('authenticated', 'public.' || f || '(uuid, uuid, text)', 'execute')::text
   || has_function_privilege('service_role', 'public.' || f || '(uuid, uuid, text)', 'execute')::text || has_function_privilege('anon', 'public.' || f || '(uuid, uuid, text)', 'execute')::text
   || exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = ('public.' || f || '(uuid, uuid, text)')::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE')::text)
   from unnest(array['${BAB}', '${PEMAHAMAN}', '${KENAIKAN}', '${SEKOLAH}']) f))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict("-"); }
      for (const h of r.v.hak as string[]) c.expect(/:falsefalsefalsefalse$/.test(h), `a client role can execute: ${h}`);
      return c.verdict("none of the four calculators is executable by authenticated, service_role, anon or PUBLIC");
    },
  },
  {
    id: "ARD3-D08",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const gerbang = "metric_evaluate('class.net_gain', p_class, v_inst) ->> 'status'";
      const r = dunia(`select 'R|' || jsonb_build_object('def', pg_get_functiondef('public.kenaikan_awal_akhir(uuid)'::regprocedure))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict("-"); }
      const def = String(r.v.def);
      const ada = (d: string) => d.includes(gerbang) && /is distinct from 'ok' then\s+return;/.test(d);
      c.expect(ada(def), "kenaikan_awal_akhir no longer answers nothing unless the reader's own Kenaikan is «ok»");
      c.expect(!ada(def.replace(gerbang, "'ok'")), "the plant (the gate taken out) is not seen by the same read: it proves nothing");
      return c.verdict("kenaikan_awal_akhir is gated on the reader's own Kenaikan, which a mixed class no longer has (D05); the plant is seen");
    },
  },
  {
    id: "ARD3-D09",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // a second chapter (a release of its own), and learners placed in it
      const DUA_BAB = `${D2}
-- a SECOND CHAPTER is a course of its own (its own lineage): a release copied inside the same course would be the same chapter
insert into w values ('c2', pg_temp.salin('courses', (select pr.course_id from public.plp_releases pr where pr.id = (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c))), jsonb_build_object('title', 'Bab kedua AR-D3', 'supersedes_course_id', null)));
insert into w values ('r2', pg_temp.salin('plp_releases', (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)), jsonb_build_object('version_label', '9.9.9', 'course_id', (select v from w where k = 'c2'))));
create function pg_temp.murid_bab(p_kelas uuid, p_def uuid, p_n int, p_rilis uuid) returns void language plpgsql as $f$
declare v uuid; begin
  for i in 1..p_n loop
    v := pg_temp.murid(p_kelas, p_def, ${T}::timestamptz, array['X'], 0.6);
    set local session_replication_role = replica;
    update public.assessment_sessions set plp_release_id = p_rilis where id = v;
    set local session_replication_role = origin;
  end loop; end $f$;`;
      const campur = `${DUA_BAB}
select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_bab(:'k', pg_temp.d('d1'), 3, (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)));
select pg_temp.murid_bab(:'k', pg_temp.d('d2'), 2, (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)));
select pg_temp.murid_bab(:'k', pg_temp.d('d1'), 5, pg_temp.d('r2'));
select 'R|' || jsonb_build_object('bab', pg_temp.kls(:'k', '${BAB}'), 'pem', pg_temp.kls(:'k', '${PEMAHAMAN}'), 'r2', pg_temp.d('r2'))::text;`;
      const cek = (v: Record<string, unknown>): string | null => {
        const rows = ((v.bab as { value?: Record<string, unknown>[] })?.value ?? []);
        const bersih = rows.find((r) => r.plp_release_id === v.r2);
        const campurRow = rows.find((r) => r.plp_release_id !== v.r2);
        if (rows.length !== 2 || !bersih || !campurRow) return `not two chapter rows: ${j(rows)}`;
        if (typeof bersih.mean_mastery !== "number" || "withheld" in bersih) return `the clean chapter lost its figure or says withheld: ${j(bersih)}`;
        if (campurRow.mean_mastery !== null || campurRow.withheld !== "definitions") return `the mixed chapter is not withheld: ${j(campurRow)}`;
        const pem = v.pem as Record<string, unknown>;
        if (pem.value !== null || ADA(pem, "withheld.reason") !== "definitions" || ADA(pem, "withheld.chapters") !== 1) return `the class figure is not withheld (or is recomputed from the clean chapter): ${j(pem)}`;
        return null;
      };
      const asli = dunia(campur);
      if (!asli.ok) c.expect(false, `the world failed: ${asli.err}`);
      else {
        c.expect(cek(asli.v) === null, `${cek(asli.v)}`);
        for (const plant of [P.pemahamanRata, P.babRata] as [string, string, string][]) {
          const t = dunia(campur, [plant]);
          c.expect(!t.ok || cek(t.v) !== null, `the plant «${plant[1]}» passes the check: it proves nothing`);
        }
      }
      // a class across two chapters, each on its own single test: exactly the unrestated functions
      const bersih2 = dunia(`${lama(BAB)}\n${lama(PEMAHAMAN)}\n${DUA_BAB}
select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_bab(:'k', pg_temp.d('d1'), 5, (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)));
select pg_temp.murid_bab(:'k', pg_temp.d('d2'), 5, pg_temp.d('r2'));
select 'R|' || jsonb_build_object('bab', pg_temp.kls(:'k', '${BAB}'), 'bab0', pg_temp.kls(:'k', '${BAB}_lama'), 'pem', pg_temp.kls(:'k', '${PEMAHAMAN}'), 'pem0', pg_temp.kls(:'k', '${PEMAHAMAN}_lama'))::text;`);
      if (!bersih2.ok) c.expect(false, `the clean world failed: ${bersih2.err}`);
      else {
        c.expect(j(bersih2.v.bab) === j(bersih2.v.bab0), `chapter_mastery over two single-test chapters differs from the unrestated: ${j(bersih2.v.bab)} vs ${j(bersih2.v.bab0)}`);
        c.expect(j(bersih2.v.pem) === j(bersih2.v.pem0) && typeof (bersih2.v.pem as Record<string, unknown>).value === "number", `Pemahaman over two single-test chapters differs from the unrestated or is withheld: ${j(bersih2.v.pem)}`);
      }
      return c.verdict("a mixed chapter withholds the class figure while the clean chapter keeps its row; two single-test chapters are byte-identical; both plants are seen");
    },
  },
  {
    id: "ARD3-D10",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      
      // the school's figure over this world's learners alone is not separable from the seeded sittings, so each world is
      // read against its own baseline, the same world with every sitting on one pre and one post test
      const dunia3 = (pra1: [string, string], pra2: [string, string], tanam?: [string, string, string][]) => dunia(`${lama(SEKOLAH)}\n${D2}
insert into w values ('d3', pg_temp.definisi(3, 'AR-D3 test tiga', false, false));\n${PRA}
select pg_temp.kelas('K1') as k1 \\gset
select pg_temp.kelas('K2') as k2 \\gset
select pg_temp.pra(:'k1', pg_temp.d('${pra1[0]}'), 5, pg_temp.d('${pra1[1]}'));
select pg_temp.pra(:'k2', pg_temp.d('${pra2[0]}'), 5, pg_temp.d('${pra2[1]}'));
select 'R|' || jsonb_build_object('x', pg_temp.kls((select inst from c), '${SEKOLAH}'), 'x0', pg_temp.kls((select inst from c), '${SEKOLAH}_lama'))::text;`, tanam);
      const satu = dunia3(["d1", "d1"], ["d1", "d1"]);
      if (!satu.ok) c.expect(false, `the world failed: ${satu.err}`);
      else {
        c.expect(j(satu.v.x) === j(satu.v.x0), `1 pre + 1 post differs from the unrestated function: ${j(satu.v.x)} vs ${j(satu.v.x0)}`);
        c.expect(typeof (satu.v.x as Record<string, unknown>).value === "number", `1 pre + 1 post across classes does not show: ${j(satu.v.x)}`);
      }
      for (const [nama, a, b] of [["1 pre + 2 post", ["d1", "d1"], ["d1", "d2"]], ["2 pre + 1 post", ["d1", "d1"], ["d3", "d1"]]] as const) {
        const w = dunia3([...a], [...b]);
        const cek = (v: Record<string, unknown>) => { const x = v.x as Record<string, unknown>; return x.value === null && ADA(x, "withheld.reason") === "definitions" ? null : `${nama} draws a figure: ${j(x)}`; };
        if (!w.ok) { c.expect(false, `${nama}: the world failed: ${w.err}`); continue; }
        c.expect(cek(w.v) === null, `${cek(w.v)}`);
        const t = dunia3([...a], [...b], [[SEKOLAH, "FROM mixed) = 0", "FROM mixed) >= 0"]]);
        c.expect(!t.ok || cek(t.v) !== null, `${nama}: the plant passes the check: it proves nothing`);
      }
      return c.verdict("the school's Kenaikan: 1 pre + 1 post shows and equals the unrestated function; 1 + 2 and 2 + 1 are withheld; the plant is seen");
    },
  },
  {
    id: "ARD3-D11",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // a calculator may call no helper function (assert_metric_closure, F06-P08): the lineage walk and the mixed rule are inline
      const lees = `select 'R|' || (select jsonb_build_object('ok', m.ok, 'detail', m.detail) from public.assert_metric_closure() m)::text;`;
      const base = dunia(lees);
      c.expect(base.ok && base.v.ok === true, `the closure does not hold on the migrated schema: ${base.ok ? j(base.v) : base.err}`);
      for (const fn of [PEMAHAMAN, KENAIKAN, SEKOLAH]) {
        const t = dunia(lees, [[fn, "u.depth < 64", "u.depth < 64 AND public.course_lineage_root(u.course_id) IS NOT NULL"]]);
        c.expect(t.ok && t.v.ok === false && /undeclared helper/.test(String(t.v.detail)), `the plant (${fn} calling a helper function) is not refused by the closure: ${t.ok ? j(t.v).slice(0, 200) : t.err}`);
      }
      return c.verdict("the closure holds for the restated calculators (no helper function, only declared relations); a helper call planted in each is refused");
    },
  },
  {
    id: "ARD3-M01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`create temp table m on commit drop as
  select r.id as resp, s.id as sesi, s.class_node_id as kelas, p.item_id from public.academic_responses r
    join public.assessment_sessions s on s.id = r.session_id join public.presented_items p on p.id = r.presented_item_id
   where s.evidence_class = 'OFFICIAL' order by r.id limit 1;
set local session_replication_role = replica;
insert into public.misconception_taxonomy (code, institution_id, label, description, remediation) values ('ARD3-MC', (select inst from c), 'ARD3', 'ARD3', 'ARD3');
update public.item_options o set is_correct = false, misconception_code = 'ARD3-MC'
 where o.item_id = (select item_id from m) and o.label = any(public.pilihan_dipilih((select value from public.academic_responses where id = (select resp from m))));
set local session_replication_role = origin;
create temp table antara (v jsonb) on commit drop;
insert into antara select pg_temp.kls((select kelas from m), 'calc_class_misconceptions');
set local session_replication_role = replica;
update public.assessment_sessions set evidence_class = 'PREVIEW' where id = (select sesi from m);
set local session_replication_role = origin;
select 'R|' || jsonb_build_object('officially', (select v from antara), 'preview', pg_temp.kls((select kelas from m), 'calc_class_misconceptions'))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict("-"); }
      const patterns = (e: unknown) => Number(ADA(e as Record<string, unknown>, "withheld.count") ?? 0);
      c.expect(patterns(r.v.officially) === 1, `the control failed: with the sitting OFFICIAL the figure does not see the planted misconception: ${j(r.v.officially)}`);
      c.expect(patterns(r.v.preview) === 0 && ADA(r.v.preview as Record<string, unknown>, "sample") === 0, `OBSERVATION CHANGED: after the sitting is marked PREVIEW the figure reads ${j(r.v.preview)}, no longer nothing: it counts a non-official sitting, so it goes to Sharon and the owner; update ARD3-SWEEP.md`);
      return c.verdict("OBSERVED: class.misconceptions does not count the answers of a sitting marked PREVIEW (the only change between the two reads is its evidence class)");
    },
  },
  {
    id: "ARD3-D12",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const dunia4 = (kelasIsi: string, tanam?: [string, string, string][]) => dunia(`${D2}\n${PRA}
select (select cls_a from c) as k, (select edu_u from c) as eu, (select inst from c) as i \\gset
${kelasIsi}
select selftest.as_user_uid(:'eu');
select 'R|' || jsonb_build_object('rows', (select count(*) from public.kenaikan_awal_akhir(:'k')),
  'status', public.metric_evaluate('class.net_gain', :'k', :'i') ->> 'status')::text;`, tanam);
      const campur = `select pg_temp.pra(:'k', pg_temp.d('d1'), 3, pg_temp.d('d1'));\nselect pg_temp.pra(:'k', pg_temp.d('d1'), 3, pg_temp.d('d2'));`;
      const satu = `select pg_temp.pra(:'k', pg_temp.d('d1'), 6, pg_temp.d('d1'));`;
      const sat = dunia4(satu);
      if (!sat.ok) c.expect(false, `the single-test world failed: ${sat.err}`);
      else c.expect(sat.v.rows === 1 && sat.v.status === "ok", `the control: a single-test class must give the teacher one row and an ok Kenaikan: ${j(sat.v)}`);
      const cek = (v: Record<string, unknown>) => v.rows === 0 && v.status !== "ok" ? null : `the pair is answered (rows ${v.rows}) or Kenaikan reads ${j(v.status)}: ${j(v)}`;
      const mix = dunia4(campur);
      if (!mix.ok) c.expect(false, `the mixed world failed: ${mix.err}`);
      else {
        c.expect(cek(mix.v) === null, `${cek(mix.v)}`);
        c.expect(mix.v.status === "below_minimum", `a withheld class.net_gain does not read below_minimum: ${j(mix.v.status)}`);
      }
      // the plant: the gate on the reader's own Kenaikan taken out; the same world must now answer the pair
      const t = dunia4(campur, [["kenaikan_awal_akhir", "IF (v_ok IS DISTINCT FROM 'ok'::text)", "IF false"]]);
      c.expect(!t.ok || cek(t.v) !== null, `the plant (the gate taken out) passes the check: ${t.ok ? j(t.v) : t.err}`);
      return c.verdict("called directly as the class's teacher, kenaikan_awal_akhir answers no row for a mixed-test class (status below_minimum) and one row for a single-test class; the plant is seen");
    },
  },
  {
    id: "ARD3-D13",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const kapan = (koreksi: boolean) => `${PRA}
select (select cls_a from c) as k, (select adm_u from c) as au, (select hod_u from c) as hu \\gset
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d1'));
${koreksi ? `select p.item_id as item from public.presented_items p join public.assessment_sessions s on s.id = p.session_id where s.institution_id = (select inst from c) limit 1 \\gset
select o.label as kb from public.item_options o where o.item_id = :'item' and not o.is_correct order by o.label limit 1 \\gset
select selftest.as_user_uid(:'au');
select (public.ajukan_koreksi_kunci(:'item'::uuid, array[:'kb'], 'ARD3 key correction by product calls') ->> 'koreksi') as kor \\gset
select selftest.as_user_uid(:'hu');
select (public.tegaskan_koreksi_kunci(:'kor'::uuid) ->> 'terbitan_koreksi') as r2 \\gset
select selftest.as_owner();
select (select id from public.release_cycle_definition(:'r2'::uuid, 'POST_TEST')) as dp2 \\gset
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, :'dp2'::uuid, :'r2'::uuid);` : ""}
select 'R|' || jsonb_build_object('pem', pg_temp.kls(:'k', '${PEMAHAMAN}'), 'ken', pg_temp.kls(:'k', '${KENAIKAN}'),
  'rilis', (select count(distinct plp_release_id) from public.assessment_sessions where class_node_id = :'k'),
  'defs', (select count(distinct assessment_definition_id) from public.assessment_sessions where class_node_id = :'k' and mode = 'POST_TEST' and finalized_at is not null))::text;`;
      const cek = (v: Record<string, unknown>): string | null => {
        const pem = v.pem as Record<string, unknown>, ken = v.ken as Record<string, unknown>;
        if (Number(v.rilis) < 2 || Number(v.defs) < 2) return `the chain did not put the class on two releases and two tests: ${j(v)}`;
        if (pem.value !== null || ADA(pem, "withheld.reason") !== "definitions") return `Pemahaman is drawn over the old and the corrected release: ${j(pem)}`;
        return ken.value === null && ADA(ken, "withheld.reason") === "definitions" ? null : `Kenaikan is drawn over the old and the corrected release: ${j(ken)}`;
      };
      const w = dunia(kapan(true));
      if (!w.ok) c.expect(false, `the product chain failed: ${w.err}`);
      else {
        c.expect(cek(w.v) === null, `${cek(w.v)}`);
        for (const [fn, nama] of [[PEMAHAMAN, "Pemahaman"], [KENAIKAN, "Kenaikan"]] as const) {
          const t = dunia(kapan(true), [[fn, "u.depth < 64", "u.depth < 0"]]);
          c.expect(!t.ok || cek(t.v) !== null, `the plant (${nama}: the lineage walk cut, so a corrected release is another chapter) passes the check: it proves nothing: ${t.ok ? j(t.v) : t.err}`);
        }
      }
      const sans = dunia(kapan(false));
      if (!sans.ok) c.expect(false, `the control world failed: ${sans.err}`);
      else c.expect(typeof (sans.v.pem as Record<string, unknown>).value === "number" && typeof (sans.v.ken as Record<string, unknown>).value === "number",
        `a class with no correction must still draw both figures: ${j(sans.v)}`);
      return c.verdict("after a key correction by product calls the class sits on two releases and two tests of one chapter: Pemahaman and Kenaikan are withheld 'definitions'; with no correction both are drawn; both plants are seen");
    },
  },
  {
    id: "ARD3-D14",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const mundur = (isi: string) => `${PRA}
select (select cls_a from c) as k \\gset
select (select pr.course_id from public.plp_releases pr where pr.id = (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c))) as c1 \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D3 test dua lineage', false, false));
${isi}
select 'R|' || pg_temp.kls(:'k', '${PEMAHAMAN}')::text;`;
      const rantai = mundur(`insert into w values ('c2', pg_temp.salin('courses', :'c1'::uuid, jsonb_build_object('title', 'Bab ARD3 koreksi satu', 'supersedes_course_id', :'c1'::uuid)));
insert into w values ('c3', pg_temp.salin('courses', :'c1'::uuid, jsonb_build_object('title', 'Bab ARD3 koreksi dua', 'supersedes_course_id', (select v from w where k = 'c2'))));
insert into w values ('r3', pg_temp.salin('plp_releases', (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)), jsonb_build_object('version_label', '9.9.8', 'course_id', (select v from w where k = 'c3'))));
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d1'));
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d2'), pg_temp.d('r3'));`);
      const siklus = mundur(`insert into w values ('c4', pg_temp.salin('courses', :'c1'::uuid, jsonb_build_object('title', 'Bab ARD3 siklus a')));
insert into w values ('c5', pg_temp.salin('courses', :'c1'::uuid, jsonb_build_object('title', 'Bab ARD3 siklus b', 'supersedes_course_id', (select v from w where k = 'c4'))));
set local session_replication_role = replica;
update public.courses set supersedes_course_id = (select v from w where k = 'c5') where id = (select v from w where k = 'c4');
set local session_replication_role = origin;
insert into w values ('r4', pg_temp.salin('plp_releases', (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)), jsonb_build_object('version_label', '9.9.7', 'course_id', (select v from w where k = 'c4'))));
insert into w values ('r5', pg_temp.salin('plp_releases', (select s.plp_release_id from public.assessment_sessions s where s.id = (select sess_a from c)), jsonb_build_object('version_label', '9.9.6', 'course_id', (select v from w where k = 'c5'))));
set local statement_timeout = 8000;
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d1'));
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d1'), pg_temp.d('r4'));
select pg_temp.pra(:'k', pg_temp.d('d1'), 5, pg_temp.d('d2'), pg_temp.d('r5'));`);
      const cek = (v: Record<string, unknown>): string | null =>
        v.value === null && ADA(v, "withheld.reason") === "definitions" ? null : `drawn as one figure over two tests of one chapter: ${j(v)}`;
      // (1) two corrections in a row: R1 (the original) and R3 (supersedes R2's course, which supersedes the original's) are ONE chapter
      const w = dunia(rantai);
      if (!w.ok) c.expect(false, `the chain world failed: ${w.err}`);
      else c.expect(cek(w.v) === null, `R1 -> R2 -> R3: ${cek(w.v)}`);
      const t = dunia(rantai, [[PEMAHAMAN, "u.depth < 64", "u.depth < 1"]]);
      c.expect(!t.ok || cek(t.v) !== null, `the plant (the walk cut to one step) passes the check: it proves nothing: ${t.ok ? j(t.v) : t.err}`);
      // (2) a cyclic chain ends (a statement timeout would fail the world) and, with no root, is withheld rather than drawn
      const y = dunia(siklus);
      if (!y.ok) c.expect(false, `the cyclic chain did not end or failed: ${y.err}`);
      else c.expect(cek(y.v) === null, `a cyclic chain: ${cek(y.v)}`);
      return c.verdict("two corrections in a row reach the root and the chapter is mixed; a cyclic chain ends and is withheld; the plant is seen");
    },
  },
];
