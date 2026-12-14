/**
 * AR-D2 · a figure compares only what is comparable (docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md §3, §3a, §5, §7;
 * migration 20270130110000), red first. Each test builds its own world in ONE transaction that is rolled back, from the
 * seeded wp2_school sitting (selftest.bob37_learner copies it per learner), with objectives of its own (ARD2-T1, -T2,
 * -AMB in new lessons of the template definition's module) so no seeded result reaches a row. A second definition is
 * a copy of the template's (taught content is immutable once sealed, so it is written with session_replication_role
 * = replica, as other worlds do). Every plant is a text replacement in the function as the catalogue deparses it,
 * executed in the same transaction, and must make the same check fail.
 *
 * The class calculator, calc_class_topic_mastery:
 *   ARD2-D01  a mixed cell at the minimum: union facts only, mean, test_key null, withheld 'definitions'; plant: averages anyway
 *   ARD2-D02  one definition: below the minimum every new key is null; at it, set, test_key = the definition
 *   ARD2-D03  PRECEDENCE: a 4-learner cell on two definitions says nothing new; plant: withheld decided before the minimum
 *   ARD2-D04  the LOCAL day (Asia/Jakarta): 23:30Z is the next day, 03:00Z the same; plant: a UTC cast
 *   ARD2-D05  the conservative limit, both calculators: 5 on one test plus 1 on another is withheld whole
 *   ARD2-D06  a 5-learner cell split 3 + 2: every key and value pinned, no per-version number
 *   ARD2-D07  one definition above the minimum: every existing key byte-identical to the unrestated function's output
 *   ARD2-D08  an ambiguous code (two objectives, one code) is unidentified; plant: «the first» (limit 1) again
 *   ARD2-D09  the shape: exactly 13 keys; test_key equal on one definition, different on two both «version 1» sharing
 *             an objective, null wherever the mean is; the seeded sittings' recorded version equals the definition's
 *   ARD2-D10  a forged ad-hoc POST_TEST definition reaches no cell; plant: the predicate removed
 *   ARD2-D11  grants: no client role, PUBLIC included, may execute either calculator
 * The school calculator, calc_institution_competency_outcomes:
 *   ARD2-S01  S1/S1b: three classes on ONE test pool exactly as the unrestated function; plant: withholding by class count
 *   ARD2-S02  S2/S1b: two and three classes on TWO tests are withheld 'definitions'; plant: averages anyway
 *   ARD2-S03  S3/S3b: a small mixed row says only 'learners', with no new key; plant: 'definitions' decided first
 *   ARD2-S04  S4: a small class cell is 'class'; a mover is 'moved', never 'definitions'; a pure mixed row is never
 *             'moved'; plant: the old fallthrough on the mean
 *   ARD2-S05  §7.1: every existing withheld row ('learners', 'class', 'moved') and every shown row is byte-identical to
 *             the unrestated function's output, the whole envelope
 *   ARD2-S06  S5: an ambiguous code is unidentified, keyed by code; plant: limit 1
 *   ARD2-S07  S6: a forged ad-hoc POST_TEST definition reaches no row; plant: the predicate removed
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { psql } from "./bob26.test";

/** A script through stdin (psql -f -), so \\gset can carry a world's ids from one statement to the next. */
function skrip(sql: string): string {
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-qAt", "-f", "-", process.env.SUPABASE_DB_URL!], { input: sql, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`psql: ${(r.stderr || "").trim().split("\n").filter((l) => /ERROR|PLANT/.test(l)).join(" | ") || (r.stderr || "").trim().slice(-300)}`);
  return r.stdout;
}

const KELAS = "calc_class_topic_mastery";
const SEKOLAH = "calc_institution_competency_outcomes";
const KUNCI_KELAS = ["objective_id", "code", "competency", "title", "mean_score", "needed", "learners",
  "versions", "definitions", "first_final", "last_final", "test_key", "withheld"].sort();
const KUNCI_SEKOLAH = ["objective_id", "code", "competency", "title", "mean_score", "needed", "learners", "withheld"].sort();

/** The world's helpers, created inside the transaction (pg_temp), so the rollback takes them too. */
export const DUNIA = `
create temp table c on commit drop as select * from selftest.wp2_school();
create temp table w (k text primary key, v uuid) on commit drop;
insert into w select 'd1', s.assessment_definition_id from public.assessment_sessions s where s.id = (select sess_a from c);
create function pg_temp.salin(p_tabel text, p_dari uuid, p_ubah jsonb) returns uuid language plpgsql as $f$
declare v uuid := gen_random_uuid(); begin
  set local session_replication_role = replica;
  execute format('insert into public.%1$I select (jsonb_populate_record(null::public.%1$I, to_jsonb(x) || $1)).* from public.%1$I x where x.id = $2', p_tabel)
    using p_ubah || jsonb_build_object('id', v), p_dari;
  set local session_replication_role = origin;
  return v; end $f$;
create function pg_temp.definisi(p_ver int, p_judul text, p_kursus boolean, p_ad_hoc boolean) returns uuid language sql as $f$
  select pg_temp.salin('assessment_definitions', (select v from w where k = 'd1'),
    jsonb_build_object('version', p_ver, 'title', p_judul, 'is_ad_hoc', p_ad_hoc)
    || case when p_kursus then jsonb_build_object('module_id', null, 'course_id',
         (select mo.course_id from public.modules mo join public.assessment_definitions ad on ad.module_id = mo.id where ad.id = (select v from w where k = 'd1')))
       else '{}'::jsonb end) $f$;
create function pg_temp.pelajaran(p_ord int) returns uuid language sql as $f$
  select pg_temp.salin('lessons', (select l.id from public.lessons l join public.assessment_definitions ad on ad.module_id = l.module_id
                                     where ad.id = (select v from w where k = 'd1') order by l.ordinal limit 1),
    jsonb_build_object('ordinal', p_ord, 'title', 'Pelajaran AR-D2 ' || p_ord)) $f$;
create function pg_temp.tujuan(p_kode text, p_pelajaran uuid) returns uuid language sql as $f$
  select pg_temp.salin('learning_objectives', (select o.id from public.learning_objectives o where o.code = 'MTK5-P1' limit 1),
    jsonb_build_object('code', p_kode, 'lesson_id', p_pelajaran, 'statement', 'Tujuan ' || p_kode)) $f$;
insert into w values ('L1', pg_temp.pelajaran(901)), ('L2', pg_temp.pelajaran(902));
insert into w values ('T1', pg_temp.tujuan('ARD2-T1', (select v from w where k = 'L1'))),
                     ('T2', pg_temp.tujuan('ARD2-T2', (select v from w where k = 'L1'))),
                     ('A1', pg_temp.tujuan('ARD2-AMB', (select v from w where k = 'L1'))),
                     ('A2', pg_temp.tujuan('ARD2-AMB', (select v from w where k = 'L2')));
create function pg_temp.kelas(p_nama text) returns uuid language plpgsql as $f$
declare v uuid; begin
  insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
  select c.inst, s.cohort_node_id, 'CLASS', p_nama, n.academic_period_id
    from c, public.assessment_sessions s, public.org_nodes n where s.id = c.sess_a and n.id = s.cohort_node_id
  returning org_nodes.id into v;
  return v; end $f$;
create function pg_temp.murid(p_kelas uuid, p_def uuid, p_selesai timestamptz, p_kode text[], p_nilai numeric) returns uuid language plpgsql as $f$
declare v uuid; begin
  v := selftest.bob37_learner((select sess_a from c), p_kelas, 'Murid AR-D2',
         (select jsonb_object_agg(k, jsonb_build_object('benar', 1, 'total', 1, 'penguasaan', p_nilai)) from unnest(p_kode) k));
  set local session_replication_role = replica;
  update public.assessment_sessions
     set assessment_definition_id = p_def, assessment_definition_version = (select version from public.assessment_definitions where id = p_def),
         started_at = p_selesai - interval '2 hours', submitted_at = p_selesai - interval '1 hour', finalized_at = p_selesai,
         created_at = p_selesai - interval '2 hours'
   where id = v;
  set local session_replication_role = origin;
  return v; end $f$;
create function pg_temp.murid_n(p_kelas uuid, p_def uuid, p_selesai timestamptz, p_n int, p_kode text[], p_nilai numeric) returns void language plpgsql as $f$
begin for i in 1..p_n loop perform pg_temp.murid(p_kelas, p_def, p_selesai, p_kode, p_nilai); end loop; end $f$;
-- a learner who sat earlier in another class of the same release: a mover (the school calculator's 'moved')
create function pg_temp.pindah(p_sesi uuid, p_kelas uuid, p_selesai timestamptz) returns void language plpgsql as $f$
declare v uuid; begin
  v := pg_temp.salin('assessment_sessions', p_sesi, jsonb_build_object('class_node_id', p_kelas, 'started_at', p_selesai - interval '2 hours',
         'submitted_at', p_selesai - interval '1 hour', 'finalized_at', p_selesai, 'created_at', p_selesai - interval '2 hours'));
  perform pg_temp.salin('assessment_results', (select r.id from public.assessment_results r where r.session_id = p_sesi limit 1),
         jsonb_build_object('session_id', v, 'computed_at', p_selesai));
end $f$;
create function pg_temp.d(k text) returns uuid language sql as $f$ select v from w where w.k = d.k $f$;
create function pg_temp.kls(p_kelas uuid, p_fn text default 'calc_class_topic_mastery') returns jsonb language plpgsql as $f$
declare v jsonb; begin
  perform set_config('pintar.metric_boundary_node', (select inst from c)::text, true);
  execute format('select public.%I($1, $2, public.current_metric_catalogue())', p_fn) into v using p_kelas, (select inst from c);
  perform set_config('pintar.metric_boundary_node', '', true);
  return v; end $f$;
create function pg_temp.skl(p_fn text default 'calc_institution_competency_outcomes') returns jsonb language plpgsql as $f$
declare v jsonb; begin
  perform set_config('pintar.metric_boundary_node', (select inst from c)::text, true);
  execute format('select public.%I($1, $1, public.current_metric_catalogue())', p_fn) into v using (select inst from c);
  perform set_config('pintar.metric_boundary_node', '', true);
  -- only this world's rows (its own objectives' codes)
  return jsonb_build_object('value', coalesce((select jsonb_agg(e order by e ->> 'code') from jsonb_array_elements(v -> 'value') e where e ->> 'code' like 'ARD2-%'), '[]'::jsonb));
end $f$;
create function pg_temp.tanam(p_fn text, p_dari text, p_jadi text) returns void language plpgsql as $f$
declare o text; s text; begin
  o := pg_get_functiondef(('public.' || p_fn || '(uuid, uuid, text)')::regprocedure);
  s := replace(o, p_dari, p_jadi);
  if s = o then raise exception 'PLANT_MISSED in %: %', p_fn, left(p_dari, 80); end if;
  execute s; end $f$;
`;

/** The unrestated function (20270111100000), created under another name inside the transaction, for byte-identity. */
export function lama(fn: string): string {
  const src = readFileSync(join(__dirname, "..", "supabase", "migrations", "20270111100000_a_chapter_written_in_studio_names_its_topics.sql"), "utf8");
  const awal = src.indexOf(`CREATE OR REPLACE FUNCTION public.${fn}(`);
  const akhir = src.indexOf("\nEND;", awal);
  if (awal < 0 || akhir < 0) throw new Error(`the unrestated ${fn} was not found in 20270111100000`);
  return src.slice(awal, akhir + 5).replaceAll(fn, `${fn}_lama`) + "\n";
}

type Hasil = { ok: true; v: Record<string, unknown> } | { ok: false; err: string };
/** One world: the body builds it and ends with `select 'R|' || <jsonb>::text;`. Always rolled back. */
export function dunia(body: string, tanam?: [string, string, string][]): Hasil {
  const plants = (tanam ?? []).map(([fn, a, b]) => `select pg_temp.tanam('${fn}', $a$${a}$a$, $b$${b}$b$);`).join("\n");
  try {
    const out = skrip(`begin;\n${DUNIA}\n${plants}\n${body}\nrollback;`);
    const line = out.split("\n").find((l) => l.startsWith("R|"));
    if (!line) return { ok: false, err: `no result line: ${out.slice(-300)}` };
    return { ok: true, v: JSON.parse(line.slice(2)) };
  } catch (e) {
    return { ok: false, err: (e as Error).message };
  }
}

type El = Record<string, unknown>;
const el = (env: unknown, code: string): El | undefined =>
  ((env as { value?: El[] })?.value ?? []).find((e) => e.code === code);
const kunci = (e: El | undefined) => (e ? Object.keys(e).sort().join(",") : "none");
export const j = (x: unknown) => JSON.stringify(x);
const BARU = ["versions", "definitions", "first_final", "last_final", "test_key", "withheld"];
const tanpaBaru = (e: El | undefined) => e && Object.fromEntries(Object.entries(e).filter(([k]) => !BARU.includes(k)));

// The plants, each the deparsed fragment it replaces (pg_get_functiondef of the restated functions)
const P = {
  rataSaja: [KELAS, "WHERE (x.met AND (x.definitions = 1))) AS mean_score", "WHERE x.met) AS mean_score"],
  sebelumMinimum: [KELAS, "WHERE (x.met AND (x.definitions > 1))) AS withheld", "WHERE (x.definitions > 1)) AS withheld"],
  utc: [KELAS, "AT TIME ZONE 'Asia/Jakarta'::text", "AT TIME ZONE 'UTC'::text"],
  limitKelas: [KELAS, "HAVING (count(DISTINCT o.id) = 1)) AS objective_id", "HAVING true) AS objective_id"],
  adHocKelas: [KELAS, "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))", "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE OR true))"],
  hitungKelas: [SEKOLAH, "count(DISTINCT t.def) AS definitions", "count(DISTINCT t.class_node_id) AS definitions"],
  rataSekolah: [SEKOLAH, "WHERE (s.definitions = 1)) AS mean_score", "WHERE true) AS mean_score"],
  definitionsDulu: [SEKOLAH, "'withheld', COALESCE(( SELECT 'learners'::text AS text",
    "'withheld', COALESCE(( SELECT 'definitions'::text AS text WHERE (x.definitions > 1)), ( SELECT 'learners'::text AS text"],
  pindahLama: [SEKOLAH, "WHERE (x.mean_pre IS NULL)), ( SELECT 'definitions'::text AS text", "WHERE (x.mean_score IS NULL)), ( SELECT 'definitions'::text AS text"],
  limitSekolah: [SEKOLAH, "HAVING (count(DISTINCT o.id) = 1)) AS objective_id", "HAVING true) AS objective_id"],
  adHocSekolah: [SEKOLAH, "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE))", "WHERE (adx.id = s.assessment_definition_id)) IS NOT TRUE OR true))"],
} satisfies Record<string, [string, string, string]>;

const H1 = "'2026-11-02 03:00:00+00'";   // 10:00 in Jakarta, 2 November
const H5 = "'2026-11-05 03:00:00+00'";
const MALAM = "'2026-11-02 23:30:00+00'"; // 06:30 in Jakarta, 3 November

/** A world, then the same world with a plant: the check must pass on the first and fail on the second. */
export function denganTanaman(c: Checks, nama: string, body: string, plant: [string, string, string], cek: (v: Record<string, unknown>) => string | null) {
  const asli = dunia(body);
  if (!asli.ok) { c.expect(false, `${nama}: the world failed: ${asli.err}`); return; }
  const salah = cek(asli.v);
  c.expect(salah === null, `${nama}: ${salah}`);
  const t = dunia(body, [plant]);
  if (!t.ok) { c.expect(false, `${nama}: the planted world failed: ${t.err}`); return; }
  c.expect(cek(t.v) !== null, `${nama}: the plant «${plant[1].slice(0, 60)}…» passes the check (it proves nothing): ${j(t.v).slice(0, 300)}`);
}

export const ard2DbTests: SelfTest[] = [
  {
    id: "ARD2-D01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('K1') as k \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 3, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${H5}, 3, array['ARD2-T1'], 0.8);
select 'R|' || pg_temp.kls(:'k')::text;`;
      denganTanaman(c, "a mixed cell (3 + 3 learners, versions 1 and 2)", body, P.rataSaja, (v) => {
        const e = el(v, "ARD2-T1");
        const want = { mean_score: null, learners: 6, needed: 5, versions: [1, 2], definitions: 2, first_final: "2026-11-02", last_final: "2026-11-05", test_key: null, withheld: "definitions" };
        const got = e && Object.fromEntries(Object.keys(want).map((k) => [k, e[k]]));
        return j(got) === j(want) ? null : `ARD2-T1 is ${j(e)}, expected ${j(want)} (union facts only, no figure)`;
      });
      return c.verdict("a cell behind which two definitions stand, at the minimum, shows no figure: withheld 'definitions', versions [1,2], 2 definitions, the local days 2 Nov – 5 Nov, no test_key; a calculator that averages anyway is caught");
    },
  },
  {
    id: "ARD2-D02",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 4, array['ARD2-T1'], 0.6);
select pg_temp.kls(:'k') as empat \\gset
select pg_temp.murid(:'k', pg_temp.d('d1'), ${H5}, array['ARD2-T1'], 0.6);
select 'R|' || jsonb_build_object('empat', :'empat'::jsonb, 'lima', pg_temp.kls(:'k'), 'd1', pg_temp.d('d1'))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict(""); }
      const empat = el(r.v.empat, "ARD2-T1"), lima = el(r.v.lima, "ARD2-T1");
      c.expect(empat !== undefined && BARU.every((k) => empat[k] === null) && empat.mean_score === null && empat.learners === 4,
        `four learners on one test: every new key must be null with the mean: ${j(empat)}`);
      c.expect(lima !== undefined && lima.mean_score === 0.6 && j(lima.versions) === "[1]" && lima.definitions === 1
        && lima.first_final === "2026-11-02" && lima.last_final === "2026-11-05" && lima.test_key === r.v.d1 && lima.withheld === null,
        `five learners on one test: the figure with its version, one definition, its days and test_key = the definition: ${j(lima)}`);
      return c.verdict(`one test: 4 learners carry no new key (${j(empat?.withheld)}), 5 carry version [1], 1 definition, 2 Nov – 5 Nov and the definition's test_key`);
    },
  },
  {
    id: "ARD2-D03",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('K1') as k \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 2, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${H5}, 2, array['ARD2-T1'], 0.8);
select 'R|' || pg_temp.kls(:'k')::text;`;
      denganTanaman(c, "a 4-learner cell on two tests (precedence)", body, P.sebelumMinimum, (v) => {
        const e = el(v, "ARD2-T1");
        if (!e) return "the cell is missing";
        if (e.mean_score !== null || e.learners !== 4) return `the mean must be withheld for the existing reason (4 < 5): ${j(e)}`;
        const bocor = BARU.filter((k) => e[k] !== null);
        return bocor.length ? `below the minimum a new key says something (${bocor.join(", ")}): ${j(e)}` : null;
      });
      return c.verdict("below the minimum a cell on two tests says nothing new: every AR-D2 key null, recognisable only as learners < needed; deciding 'definitions' before the minimum is caught");
    },
  },
  {
    id: "ARD2-D04",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 4, array['ARD2-T1'], 0.6);
select pg_temp.murid(:'k', pg_temp.d('d1'), ${MALAM}, array['ARD2-T1'], 0.6);
select 'R|' || pg_temp.kls(:'k')::text;`;
      denganTanaman(c, "the local day", body, P.utc, (v) => {
        const e = el(v, "ARD2-T1");
        return e?.first_final === "2026-11-02" && e?.last_final === "2026-11-03" ? null
          : `03:00Z must be 2 Nov and 23:30Z 3 Nov in Jakarta: ${j(e && { first_final: e.first_final, last_final: e.last_final })}`;
      });
      return c.verdict("a sitting finalised at 23:30Z carries the next local day (3 Nov, Asia/Jakarta) and one at 03:00Z the same day; a UTC cast is caught");
    },
  },
  {
    id: "ARD2-D05",
    requires: ["db"],
    run: async () => {
      // KNOWN CONSERVATIVE LIMIT (Sharon accepts it for 4.1, ARD2-DESIGN §7.2): 5 learners on one test plus 1 on another
      // is n 6 and the whole cell (or school row) is withheld. A stand-alone figure for the larger part would expose the
      // stray learner, so this is the intended answer, pinned for both calculators.
      const c = new Checks();
      const r = dunia(`select pg_temp.kelas('K1') as k \\gset
select pg_temp.kelas('K2') as k2 \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1'], 0.6);
select pg_temp.murid(:'k', pg_temp.d('d2'), ${H5}, array['ARD2-T1'], 0.9);
select pg_temp.murid_n(:'k2', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1'], 0.6);
select 'R|' || jsonb_build_object('kelas', pg_temp.kls(:'k'), 'sekolah', pg_temp.skl())::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict(""); }
      const k = el(r.v.kelas, "ARD2-T1"), s = el(r.v.sekolah, "ARD2-T1");
      c.expect(k?.mean_score === null && k?.withheld === "definitions" && k?.learners === 6, `the class: 5 + 1 must be withheld whole: ${j(k)}`);
      c.expect(s?.mean_score === null && s?.withheld === "definitions" && s?.learners === 11, `the school: 10 + 1 must be withheld whole: ${j(s)}`);
      return c.verdict("the conservative limit holds in both calculators: 5 + 1 (class) and 10 + 1 (school) on two tests are withheld whole, 'definitions'");
    },
  },
  {
    id: "ARD2-D06",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`select pg_temp.kelas('K1') as k \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 3, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d2'), ${H5}, 2, array['ARD2-T1'], 0.8);
select 'R|' || jsonb_build_object('v', pg_temp.kls(:'k'), 't1', pg_temp.d('T1'))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict(""); }
      const e = el(r.v.v, "ARD2-T1");
      const want = { code: "ARD2-T1", competency: "Tujuan ARD2-T1", definitions: 2, first_final: "2026-11-02", last_final: "2026-11-05", learners: 5,
        mean_score: null, needed: 5, objective_id: r.v.t1, test_key: null, title: null, versions: [1, 2], withheld: "definitions" };
      const sorted = (o: unknown) => o && j(Object.fromEntries(Object.entries(o as El).sort(([a], [b]) => a.localeCompare(b))));
      c.expect(sorted(e) === sorted(want),
        `a 3 + 2 cell must hold exactly the union facts (no per-version count, mean or date): ${j(e)}`);
      return c.verdict(`a 5-learner cell split 3 + 2 holds exactly ${kunci(e)}: versions [1,2], 2 definitions, 2 Nov – 5 Nov, and no per-version number`);
    },
  },
  {
    id: "ARD2-D07",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`${lama(KELAS)}
select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 3, array['ARD2-T1', 'ARD2-T2'], 0.6);
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H5}, 3, array['ARD2-T1'], 0.75);
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H5}, 1, array['ARD2-TANPA'], 0.75);  -- no objective has this code: unidentified in both
select 'R|' || jsonb_build_object('baru', pg_temp.kls(:'k'), 'lama', pg_temp.kls(:'k', '${KELAS}_lama'))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict(""); }
      const baru = (r.v.baru as { value: El[]; sample: number }), lamaV = (r.v.lama as { value: El[]; sample: number });
      const a = j(baru.value.map(tanpaBaru)), b = j(lamaV.value);
      c.expect(baru.value.length === 3 && a === b && baru.sample === lamaV.sample,
        `on one test every existing key must be byte-identical to the unrestated function's: ${a} vs ${b} (sample ${baru.sample} vs ${lamaV.sample})`);
      c.expect(el(baru, "ARD2-T1")?.definitions === 1 && el(baru, "ARD2-T2")?.definitions === null,
        `T1 (6 learners) carries its keys, T2 (3 learners) none: ${j(baru.value.map((e) => [e.code, e.definitions]))}`);
      // the ambiguous code is left out here on purpose: the unrestated function resolves it to «the first» (ARD2-D08)
      return c.verdict(`on one test the existing keys, order and sample are byte-identical to the unrestated function's (${baru.value.length} rows: a figure, a below-minimum row and an unidentified one)`);
    },
  },
  {
    id: "ARD2-D08",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('K1') as k \\gset
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 5, array['ARD2-AMB'], 0.6);
select 'R|' || pg_temp.kls(:'k')::text;`;
      denganTanaman(c, "an ambiguous code", body, P.limitKelas, (v) => {
        const e = el(v, "ARD2-AMB");
        return e && e.objective_id === null && e.competency === "ARD2-AMB" ? null : `two objectives with one code must leave the cell unidentified, never «the first»: ${j(e)}`;
      });
      return c.verdict("a code held by two objectives of the definition's scope resolves to unidentified (objective_id null, named by its code), never the first; restoring limit 1 is caught");
    },
  },
  {
    id: "ARD2-D09",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = dunia(`select pg_temp.kelas('K1') as k \\gset
select pg_temp.kelas('K2') as k2 \\gset
insert into w values ('d3', pg_temp.definisi(1, 'AR-D2 tingkat kursus', true, false));
select pg_temp.murid_n(:'k', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1', 'ARD2-T2'], 0.6);
select pg_temp.murid_n(:'k2', pg_temp.d('d3'), ${H1}, 5, array['ARD2-T1', 'ARD2-T2'], 0.6);
select pg_temp.murid_n(:'k2', pg_temp.d('d3'), ${H1}, 1, array['ARD2-AMB'], 0.6);
select 'R|' || jsonb_build_object('a', pg_temp.kls(:'k'), 'b', pg_temp.kls(:'k2'), 'd1', pg_temp.d('d1'), 'd3', pg_temp.d('d3'),
  'versi', (select count(*) from public.assessment_sessions s join public.assessment_definitions ad on ad.id = s.assessment_definition_id
             join public.modules mo on mo.id = coalesce(ad.module_id, (select m2.id from public.modules m2 where m2.course_id = ad.course_id limit 1))
            where ad.is_ad_hoc is not true and public.content_is_sealed(mo.course_id) and s.status = 'FINALIZED'
              and s.assessment_definition_version is distinct from ad.version))::text;`);
      if (!r.ok) { c.expect(false, `the world failed: ${r.err}`); return c.verdict(""); }
      const semua = [...(r.v.a as { value: El[] }).value, ...(r.v.b as { value: El[] }).value];
      const bentuk = semua.filter((e) => kunci(e) !== KUNCI_KELAS.join(","));
      c.expect(bentuk.length === 0, `every element holds exactly ${KUNCI_KELAS.join(",")}; these do not: ${j(bentuk.map(kunci))}`);
      // test 11: withheld is the enumerated set null | 'definitions'; a third value fails
      const asing = semua.filter((e) => e.withheld !== null && e.withheld !== "definitions");
      c.expect(asing.length === 0, `withheld outside null | 'definitions': ${j(asing.map((e) => e.withheld))}`);
      const bocor = semua.filter((e) => e.mean_score === null && e.test_key !== null);
      c.expect(bocor.length === 0, `test_key must be null wherever the mean is: ${j(bocor)}`);
      const a1 = el(r.v.a, "ARD2-T1"), a2 = el(r.v.a, "ARD2-T2"), b1 = el(r.v.b, "ARD2-T1");
      c.expect(a1?.test_key === r.v.d1 && a2?.test_key === r.v.d1, `two cells on one test carry the same test_key (${j([a1?.test_key, a2?.test_key])}, the definition ${r.v.d1})`);
      c.expect(b1?.test_key === r.v.d3 && b1?.test_key !== a1?.test_key && j(a1?.versions) === "[1]" && j(b1?.versions) === "[1]" && a1?.objective_id === b1?.objective_id,
        `a course-level and a module-level test, both «version 1», sharing one objective, differ in test_key: ${j([a1?.test_key, b1?.test_key, a1?.versions, b1?.versions])}`);
      c.expect(r.v.versi === 0, `every seeded non-ad-hoc sitting on a sealed course records its definition's version; ${r.v.versi} do not`);
      return c.verdict(`exactly 13 keys in every element; test_key equal on one test, different for two «version 1» tests on one objective, null with the mean; the seeded sittings' recorded version equals the definition's (${r.v.versi} differ)`);
    },
  },
  {
    id: "ARD2-D10",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('K1') as k \\gset
insert into w values ('ah', pg_temp.definisi(7, 'AR-D2 ad-hoc palsu', false, true));
select pg_temp.murid_n(:'k', pg_temp.d('ah'), ${H1}, 5, array['ARD2-T1'], 0.6);
select 'R|' || pg_temp.kls(:'k')::text;`;
      denganTanaman(c, "a forged ad-hoc POST_TEST definition", body, P.adHocKelas, (v) =>
        el(v, "ARD2-T1") === undefined ? null : `an ad-hoc definition's sittings reached a cell: ${j(el(v, "ARD2-T1"))}`);
      return c.verdict("five finished official sittings on a forged ad-hoc POST_TEST definition reach no cell; removing the predicate is caught");
    },
  },
  {
    id: "ARD2-D11",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      for (const fn of [KELAS, SEKOLAH]) {
        const f = `public.${fn}(uuid, uuid, text)`;
        const hak = psql(`select has_function_privilege('authenticated', '${f}', 'execute')::text || '|' || has_function_privilege('service_role', '${f}', 'execute')::text
          || '|' || has_function_privilege('anon', '${f}', 'execute')::text || '|'
          || exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0 and x.privilege_type = 'EXECUTE')::text`);
        c.expect(hak === "false|false|false|false", `${fn} (authenticated|service_role|anon|PUBLIC): ${hak}; it is reached only through metric_evaluate`);
      }
      return c.verdict("neither calculator is executable by authenticated, service_role, anon or PUBLIC: they are reached only through metric_evaluate");
    },
  },
  {
    id: "ARD2-S01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `${lama(SEKOLAH)}
select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.kelas('KC') as c3 \\gset
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1'], 0.7);
select pg_temp.murid_n(:'c3', pg_temp.d('d1'), ${H5}, 5, array['ARD2-T1'], 0.8);
select 'R|' || jsonb_build_object('baru', pg_temp.skl(), 'lama', pg_temp.skl('${SEKOLAH}_lama'))::text;`;
      denganTanaman(c, "three classes on one test", body, P.hitungKelas, (v) => {
        const b = el(v.baru, "ARD2-T1"), l = el(v.lama, "ARD2-T1");
        if (!b || b.mean_score !== 0.7 || b.withheld !== null) return `three classes on one test must pool (0.7 over 15): ${j(b)}`;
        return j(b) === j(l) ? null : `the pooled row must be byte-identical to the unrestated function's: ${j(b)} vs ${j(l)}`;
      });
      return c.verdict("pooling ACROSS CLASSES on one test stays: three classes on one definition give 0.7 over 15, byte-identical to the unrestated function; withholding by class count is caught");
    },
  },
  {
    id: "ARD2-S02",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.kelas('KC') as c3 \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T1', 'ARD2-T2'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d2'), ${H5}, 5, array['ARD2-T1', 'ARD2-T2'], 0.8);
select pg_temp.murid_n(:'c3', pg_temp.d('d1'), ${H5}, 5, array['ARD2-T2'], 0.7);
select 'R|' || pg_temp.skl()::text;`;
      denganTanaman(c, "classes on two tests", body, P.rataSekolah, (v) => {
        const t1 = el(v, "ARD2-T1"), t2 = el(v, "ARD2-T2");
        const ok = (e?: El) => e && e.mean_score === null && e.withheld === "definitions" && kunci(e) === KUNCI_SEKOLAH.join(",");
        return ok(t1) && ok(t2) ? null : `two classes (T1) and three classes split (T2) over two tests must be withheld 'definitions', no new key: ${j([t1, t2])}`;
      });
      return c.verdict("two classes on two tests (T1) and three classes split over two tests (T2) are withheld 'definitions', mean null, with no new key; a calculator that averages anyway is caught");
    },
  },
  {
    id: "ARD2-S03",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 2, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d2'), ${H5}, 2, array['ARD2-T1'], 0.8);
select 'R|' || pg_temp.skl()::text;`;
      denganTanaman(c, "a small row on two tests", body, P.definitionsDulu, (v) => {
        const e = el(v, "ARD2-T1");
        return e && e.withheld === "learners" && e.mean_score === null && e.learners === 4 && kunci(e) === KUNCI_SEKOLAH.join(",") ? null
          : `four learners on two tests must say only 'learners', with no new key: ${j(e)}`;
      });
      return c.verdict("a 4-learner school row on two tests says only its existing reason ('learners') and carries no new key; deciding 'definitions' first is caught");
    },
  },
  {
    id: "ARD2-S04",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // a small class cell, and a pure mixed row beside it (the plant must turn the mixed row into 'moved')
      const body = `select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.kelas('KF') as f \\gset
select pg_temp.kelas('KG') as g \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 6, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d2'), ${H5}, 4, array['ARD2-T1'], 0.8);
select pg_temp.murid_n(:'f', pg_temp.d('d1'), ${H1}, 5, array['ARD2-T2'], 0.6);
select pg_temp.murid_n(:'g', pg_temp.d('d2'), ${H5}, 5, array['ARD2-T2'], 0.8);
select 'R|' || pg_temp.skl()::text;`;
      denganTanaman(c, "a small class cell and a pure mixed row", body, P.pindahLama, (v) => {
        const t1 = el(v, "ARD2-T1"), t2 = el(v, "ARD2-T2");
        if (t1?.withheld !== "class") return `6 + 4 on two tests, the 4 a small class cell, must be 'class': ${j(t1)}`;
        return t2?.withheld === "definitions" ? null : `5 + 5 on two tests with no mover must be 'definitions', never 'moved': ${j(t2)}`;
      });
      // a mover: the mixed row is held by the mover first ('moved'), never 'definitions'
      const m = dunia(`select pg_temp.kelas('KC') as c3 \\gset
select pg_temp.kelas('KD') as dd \\gset
select pg_temp.kelas('KE') as e \\gset
insert into w values ('d2', pg_temp.definisi(2, 'AR-D2 versi 2', false, false));
select pg_temp.murid_n(:'c3', pg_temp.d('d1'), ${H5}, 5, array['ARD2-T2'], 0.6);
select pg_temp.murid_n(:'dd', pg_temp.d('d2'), ${H5}, 4, array['ARD2-T2'], 0.8);
select pg_temp.murid(:'dd', pg_temp.d('d2'), ${H5}, array['ARD2-T2'], 0.8) as pindahan \\gset
select pg_temp.pindah(:'pindahan', :'e', ${H1});
select 'R|' || pg_temp.skl()::text;`);
      if (!m.ok) c.expect(false, `the mover's world failed: ${m.err}`);
      else c.expect(el(m.v, "ARD2-T2")?.withheld === "moved", `a mixed row held by a mover must say 'moved' (decided first), not 'definitions': ${j(el(m.v, "ARD2-T2"))}`);
      return c.verdict("precedence by construction: a small class cell on two tests is 'class', a mover's row 'moved', a pure mixed row 'definitions' and never 'moved'; the old fallthrough on the mean is caught");
    },
  },
  {
    id: "ARD2-S05",
    requires: ["db"],
    run: async () => {
      // Sharon's build note 1 (04:28Z): the 'moved' fallthrough was re-expressed, so every existing withheld row and
      // every shown row is compared, whole envelope, with the unrestated function in the same world (one test each).
      const c = new Checks();
      const tanpaMover = dunia(`${lama(SEKOLAH)}
select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 6, array['ARD2-T1', 'ARD2-T2', 'ARD2-TANPA'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d1'), ${H5}, 4, array['ARD2-T1'], 0.8);
select pg_temp.murid_n(:'b', pg_temp.d('d1'), ${H5}, 5, array['ARD2-T2'], 0.7);
select 'R|' || jsonb_build_object('baru', pg_temp.skl(), 'lama', pg_temp.skl('${SEKOLAH}_lama'))::text;`);
      const denganMover = dunia(`${lama(SEKOLAH)}
select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H5}, 9, array['ARD2-T1'], 0.6);
select pg_temp.murid(:'a', pg_temp.d('d1'), ${H5}, array['ARD2-T1'], 0.6) as pindahan \\gset
select pg_temp.pindah(:'pindahan', :'b', ${H1});
select 'R|' || jsonb_build_object('baru', pg_temp.skl(), 'lama', pg_temp.skl('${SEKOLAH}_lama'))::text;`);
      const alasan: string[] = [];
      for (const [nama, r] of [["shown, 'learners' and 'class'", tanpaMover], ["'moved'", denganMover]] as const) {
        if (!r.ok) { c.expect(false, `${nama}: the world failed: ${r.err}`); continue; }
        c.expect(j(r.v.baru) === j(r.v.lama), `${nama}: the envelope differs from the unrestated function's: ${j(r.v.baru)} vs ${j(r.v.lama)}`);
        alasan.push(...((r.v.baru as { value: El[] }).value).map((e) => `${e.code}:${e.withheld ?? e.mean_score}`));
      }
      for (const w of ["learners", "class", "moved"]) c.expect(alasan.some((a) => a.endsWith(`:${w}`)), `the world holds no '${w}' row to compare (${alasan.join(", ")})`);
      return c.verdict(`on one test the whole school envelope is byte-identical to the unrestated function's, for a shown row and every existing withheld reason (${alasan.join(", ")})`);
    },
  },
  {
    id: "ARD2-S06",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
select pg_temp.murid_n(:'a', pg_temp.d('d1'), ${H1}, 5, array['ARD2-AMB'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('d1'), ${H1}, 5, array['ARD2-AMB'], 0.8);
select 'R|' || pg_temp.skl()::text;`;
      denganTanaman(c, "an ambiguous code at school level", body, P.limitSekolah, (v) => {
        const e = el(v, "ARD2-AMB");
        return e && e.objective_id === null && e.competency === "ARD2-AMB" ? null : `two objectives with one code must leave the row unidentified, keyed by code: ${j(e)}`;
      });
      return c.verdict("at school level a code held by two objectives is unidentified (objective_id null, keyed by its code); restoring limit 1 is caught");
    },
  },
  {
    id: "ARD2-S07",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const body = `select pg_temp.kelas('KA') as a \\gset
select pg_temp.kelas('KB') as b \\gset
insert into w values ('ah', pg_temp.definisi(7, 'AR-D2 ad-hoc palsu', false, true));
select pg_temp.murid_n(:'a', pg_temp.d('ah'), ${H1}, 5, array['ARD2-T1'], 0.6);
select pg_temp.murid_n(:'b', pg_temp.d('ah'), ${H1}, 5, array['ARD2-T1'], 0.6);
select 'R|' || pg_temp.skl()::text;`;
      denganTanaman(c, "a forged ad-hoc POST_TEST definition at school level", body, P.adHocSekolah, (v) =>
        el(v, "ARD2-T1") === undefined ? null : `an ad-hoc definition's sittings reached a school row: ${j(el(v, "ARD2-T1"))}`);
      return c.verdict("ten finished official sittings on a forged ad-hoc POST_TEST definition reach no school row; removing the predicate is caught");
    },
  },
];
