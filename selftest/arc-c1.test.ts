/**
 * AR-79 · AR-C row 1, C-1: THE RESULT IN FORCE, ONE RULE (Sharon's C-1 conditions, COMMON-CAUSES §6 and her
 * pre-review C; her approval 22:40Z with two rulings: the helper is SECURITY INVOKER, and its callers are pinned).
 * Migration 20270128160000 (319). Red first.
 *
 *   ARC-C101  my_cycle_state, read by the learner on the seeded human-evaluation sitting (her one finalised Uji
 *             Penguasaan), each case in its own rolled-back transaction with a later sitting of the same Uji Penguasaan:
 *             the six columns keep their meaning (post_session is the latest BEGUN sitting) and two are appended,
 *             pre_in_force and post_in_force (the latest FINALIZED, Z V2's ordering). The pinned case: a retake open
 *             (IN_PROGRESS) after a finished attempt → post_session = the retake, post_status IN_PROGRESS,
 *             post_in_force = attempt 1; paused the same; a retake ended unfinished (TERMINATED) → post_session = the
 *             retake, post_in_force = attempt 1; a retake finalised later → both are the retake; none → both attempt 1.
 *             post_percobaan_ke (Sharon's ruling (a) on ARC-KATA §3's {m}, appended ninth) is the latest begun sitting's
 *             own ordinal: 2 with the retake open, the in-force ordinal with none, null with no sitting.
 *             pre_in_force is the learner's finalised Pemetaan Awal. Another learner asking for her assignment is
 *             refused (CYCLE_NOT_ASSIGNED): there is no person parameter.
 *   ARC-C102  the authority, structurally: sesi_berlaku(uuid, uuid, assessment_mode) exists, is SECURITY INVOKER
 *             (Sharon (a)), returns the sitting id (uuid), and no role among public, anon, authenticated and
 *             service_role may execute it; my_cycle_state returns the nine columns in order, is executable by
 *             authenticated and not anon, and is declared in client_rpc_registry; the functions whose body calls
 *             sesi_berlaku are exactly {hasil_belajar_sesi_orang, my_cycle_state} (Sharon (b)), and a third caller
 *             planted in a rolled-back transaction is found; both callers restate no FINALIZED ordering of their own.
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";

const SISWA = "peraga-siswa@evaluasi.pintar.test";
const GURU = "peraga-guru@evaluasi.pintar.test";

/** The learner's my_cycle_state with a later sitting of st added (null: none):
 *  post_session|post_status|post_in_force|pre_in_force|post_percobaan_ke. tanpa: her Uji Penguasaan sitting is taken away
 *  (handed to another person inside the rolled-back transaction), so she has none. */
function siklus(st: string | null, praSelesai = false, tanpa = false): string {
  const pra = !praSelesai ? "" : `
insert into public.assessment_sessions select (jsonb_populate_record(t, jsonb_build_object('id', (select id from t_baru), 'mode', 'PRE_TEST',
  'assessment_assignment_id', (select a.id from public.assessment_assignments a join public.assessment_definitions d on d.id = a.assessment_definition_id
    where a.learning_assignment_id = t.learning_assignment_id and d.mode = 'PRE_TEST' limit 1),
  'created_at', now() + interval '1 minute', 'finalized_at', now() + interval '2 minutes'))).* from t_s t;`;
  const hilang = !tanpa ? "" : `
update public.assessment_sessions set person_id = (select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id
  where u.email = ${lit(GURU)}) where id = (select id from t_s);`;
  // the retake carries its own ordinal (the trigger that sets it at the start does not run under replica): attempt 2
  const tambah = st === null ? "" : `
insert into public.assessment_sessions select (jsonb_populate_record(t, jsonb_build_object('id', (select id from t_baru), 'status', ${lit(st)},
  'percobaan_ke', coalesce(t.percobaan_ke, 1) + 1,
  'created_at', now() + interval '1 minute', 'started_at', now() + interval '1 minute',
  'submitted_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}, 'finalized_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}))).* from t_s t;`;
  const baris = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
create temp table t_baru on commit drop as select gen_random_uuid() as id;
create temp table t_pre on commit drop as select x.id from public.assessment_sessions x, t_s
  where x.person_id = t_s.person_id and x.learning_assignment_id = t_s.learning_assignment_id and x.mode = 'PRE_TEST' and x.status = 'FINALIZED'
  order by x.finalized_at desc nulls last, x.created_at desc limit 1;
create function pg_temp.nama(v text) returns text language sql stable as $$
  select case when v is null then 'NULL' when v = (select id::text from t_s) then 'asli' when v = (select id::text from t_baru) then 'baru' else v end $$;
create function pg_temp.pra(v text) returns text language sql stable as $$
  select case when v is null and not exists (select 1 from t_pre) then 'tiada' when v = (select id::text from t_pre) then 'pemetaan'
    when v = (select id::text from t_baru) then 'baru' else coalesce(v, 'NULL') end $$;
grant select on t_s, t_baru, t_pre to authenticated;
set local session_replication_role = replica;${tambah}${pra}${hilang}
set local session_replication_role = origin;
create temp table t_la on commit drop as select learning_assignment_id from t_s;
grant select on t_la to authenticated;
select selftest.as_user(${lit(SISWA)});
create temp table t_m on commit drop as select to_jsonb(c) as m from public.my_cycle_state((select learning_assignment_id from t_la)) c;
reset role;
select 'siklus|' || pg_temp.nama(m ->> 'post_session') || '|' || coalesce(m ->> 'post_status', 'NULL') || '|' || pg_temp.nama(m ->> 'post_in_force')
  || '|' || pg_temp.pra(m ->> 'pre_in_force') || '|' || coalesce(m ->> 'post_percobaan_ke', 'NULL') from t_m;
rollback;`).split("\n");
  return baris.find((b) => b.startsWith("siklus|"))?.slice(7) ?? "no row";
}

export const arcC1Tests: SelfTest[] = [
  {
    id: "ARC-C101",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const baca = (st: string | null) => { try { return siklus(st); } catch (e) { return `error: ${(e as Error).message}`; } };
      // pre_in_force: the seeded learner's own finalised Pemetaan Awal if she has one («pemetaan»), else none («tiada»);
      // and a finalised Pemetaan Awal planted beside it must become the one in force («baru»)
      const awal = baca(null).split("|")[3];
      // post_percobaan_ke (Sharon's ruling (a), ARC-KATA §3's {m}): the latest begun sitting's own ordinal; the seed's is 1
      c.expect(awal === "pemetaan" || awal === "tiada", `pre_in_force is not the learner's own finalised Pemetaan Awal (or none): ${awal}`);
      const kasus: Array<[string | null, string, string]> = [
        [null, `asli|FINALIZED|asli|${awal}|1`, "no later sitting: the attempt and the result in force are the same, and so is the ordinal (1)"],
        ["IN_PROGRESS", `baru|IN_PROGRESS|asli|${awal}|2`, "THE PINNED CASE: a retake open after a finished attempt: the test page resumes attempt 2, the result in force is attempt 1, the current attempt is «Kesempatan ke-2»"],
        ["PAUSED", `baru|PAUSED|asli|${awal}|2`, "a retake paused: still the current attempt (2); attempt 1 in force"],
        ["TERMINATED", `baru|TERMINATED|asli|${awal}|2`, "a retake ended unfinished: the latest begun is the retake (2); attempt 1 stays in force"],
        ["FINALIZED", `baru|FINALIZED|baru|${awal}|2`, "a retake finalised later: it is both the latest begun and the result in force (2)"],
      ];
      const lihat: string[] = [];
      const pra = (() => { try { return siklus(null, true); } catch (e) { return `error: ${(e as Error).message}`; } })();
      lihat.push(`a finalised Pemetaan Awal planted: ${pra}`);
      c.expect(pra === "asli|FINALIZED|asli|baru|1", `a finalised Pemetaan Awal planted beside the seed is not the one in force: ${pra} (expected asli|FINALIZED|asli|baru|1)`);
      const tiada = (() => { try { return siklus(null, false, true); } catch (e) { return `error: ${(e as Error).message}`; } })();
      lihat.push(`no Uji Penguasaan sitting: ${tiada}`);
      c.expect(tiada === `NULL|NULL|NULL|${awal}|NULL`, `with no Uji Penguasaan sitting, the attempt, the result in force and the ordinal are not all null: ${tiada} (expected NULL|NULL|NULL|${awal}|NULL)`);
      for (const [st, mau, apa] of kasus) {
        const dapat = baca(st);
        lihat.push(`${st ?? "none"}: ${dapat}`);
        c.expect(dapat === mau, `${apa}: ${dapat} (expected ${mau}; post_session|post_status|post_in_force|pre_in_force|post_percobaan_ke)`);
      }
      // no person parameter: another learner asking for her assignment is refused
      let tolak = "";
      try {
        tolak = psql(`begin;
select selftest.as_user(${lit(GURU)});
select 'x|' || count(*) from public.my_cycle_state((select s.learning_assignment_id from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.mode = 'POST_TEST' limit 1));
rollback;`);
      } catch (e) { tolak = (e as Error).message; }
      c.expect(/CYCLE_NOT_ASSIGNED|PR050|not assigned/i.test(tolak) || /^x\|0$/m.test(tolak) === false && /psql:/.test(tolak),
        `another person asking for the learner's assignment is not refused: ${tolak.slice(0, 200)}`);
      return c.verdict(`my_cycle_state read as the learner, each case rolled back (post_session|post_status|post_in_force|pre_in_force|post_percobaan_ke): ${lihat.join("; ")}; another person refused`);
    },
  },
  {
    id: "ARC-C102",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const q = (sql: string) => { try { return psql(sql); } catch (e) { return `error: ${(e as Error).message}`; } };
      const fungsi = q(`select coalesce((select p.prosecdef::text || '|' || format_type(p.prorettype, null) || '|'
          || has_function_privilege('anon', p.oid, 'execute') || has_function_privilege('authenticated', p.oid, 'execute')
          || has_function_privilege('service_role', p.oid, 'execute')
          || exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where x.grantee = 0 and x.privilege_type = 'EXECUTE')
        from pg_proc p where p.oid = to_regprocedure('public.sesi_berlaku(uuid, uuid, public.assessment_mode)')), 'MISSING')`);
      c.expect(fungsi === "false|uuid|falsefalsefalsefalse",
        `sesi_berlaku(uuid, uuid, assessment_mode) must exist, be SECURITY INVOKER, return the sitting id, and be executable by no client role or public: ${fungsi} (expected false|uuid|falsefalsefalsefalse: prosecdef|returns|anon,authenticated,service_role,public)`);
      const siklusTipe = q(`select coalesce((select pg_get_function_result(p.oid) || '|' || has_function_privilege('authenticated', p.oid, 'execute')
          || has_function_privilege('anon', p.oid, 'execute') || '|' || exists (select 1 from public.client_rpc_registry r where r.function_name = 'my_cycle_state')
        from pg_proc p where p.oid = to_regprocedure('public.my_cycle_state(uuid)')), 'MISSING')`);
      c.expect(siklusTipe === "TABLE(pre_assignment uuid, pre_session uuid, pre_status session_status, post_assignment uuid, post_session uuid, post_status session_status, pre_in_force uuid, post_in_force uuid, post_percobaan_ke smallint)|truefalse|true",
        `my_cycle_state keeps its six columns in order and appends pre_in_force, post_in_force and post_percobaan_ke (nine); executable by authenticated, not anon; declared: ${siklusTipe}`);
      const pemanggil = (tanam: boolean) => q(`begin;
${tanam ? "create function public.arc_c102_tanam(p uuid) returns uuid language sql stable as $f$ select public.sesi_berlaku(p, p, 'POST_TEST') $f$;" : ""}
select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prosrc ~ '\\msesi_berlaku\\s*\\(' and p.proname <> 'sesi_berlaku';
rollback;`).split("\n").filter((l) => l && !/^(BEGIN|CREATE FUNCTION|ROLLBACK)$/.test(l)).join("");
      const asli = pemanggil(false);
      c.expect(asli === "hasil_belajar_sesi_orang,my_cycle_state", `the callers of sesi_berlaku are exactly hasil_belajar_sesi_orang and my_cycle_state (Sharon (b)): ${asli}`);
      const tanam = pemanggil(true);
      c.expect(tanam === "arc_c102_tanam,hasil_belajar_sesi_orang,my_cycle_state", `planted: a third caller is found by the same read: ${tanam}`);
      const sendiri = q(`select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname in ('hasil_belajar_sesi_orang', 'my_cycle_state') and p.prosrc ~ 'status\\s*=\\s*''FINALIZED'''`);
      c.expect(sendiri === "", `a caller restates the FINALIZED rule instead of calling the helper: ${sendiri}`);
      return c.verdict(`sesi_berlaku: ${fungsi}; my_cycle_state: ${siklusTipe}; callers ${asli}, a planted third caller found (${tanam})`);
    },
  },
];
