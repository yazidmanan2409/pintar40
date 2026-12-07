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
 *   ARC-C103  the teacher's read of the result in force (Sharon's §4 ruling (b), 01:02Z; L-43, L-55, L-134):
 *             berlaku_murid_kelas(class, learner) as the class's teacher: no retake → attempt 1 in force; THE PINNED CASE,
 *             a retake open → the open sitting is not listed, attempt 1 stays in force; a retake finalised → attempt 2 in
 *             force, attempt 1 earlier; the in-force attempt 2 overridden (not counted) → still in force by id and ordinal,
 *             attempt 1 never promoted; a reader with no non-STUDENT audience role (the learner herself) → nothing.
 *   ARC-C102  the authority, structurally: sesi_berlaku(uuid, uuid, assessment_mode) exists, is SECURITY INVOKER
 *             (Sharon (a)), returns the sitting id (uuid), and no role among public, anon, authenticated and
 *             service_role may execute it; my_cycle_state returns the nine columns in order, is executable by
 *             authenticated and by neither service_role (20270130100000) nor anon, and is declared in client_rpc_registry; the functions whose body calls
 *             sesi_berlaku are exactly {hasil_belajar_sesi_orang, my_cycle_state} (Sharon (b)), and a third caller
 *             planted in a rolled-back transaction is found; both callers restate no FINALIZED ordering of their own.
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { readFileSync } from "node:fs";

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
          || has_function_privilege('service_role', p.oid, 'execute') || has_function_privilege('anon', p.oid, 'execute') || '|'
          || exists (select 1 from public.client_rpc_registry r where r.function_name = 'my_cycle_state')
        from pg_proc p where p.oid = to_regprocedure('public.my_cycle_state(uuid)')), 'MISSING')`);
      c.expect(siklusTipe === "TABLE(pre_assignment uuid, pre_session uuid, pre_status session_status, post_assignment uuid, post_session uuid, post_status session_status, pre_in_force uuid, post_in_force uuid, post_percobaan_ke smallint)|truefalsefalse|true",
        `my_cycle_state keeps its six columns in order and appends pre_in_force, post_in_force and post_percobaan_ke (nine); executable by authenticated, not service_role, not anon; declared: ${siklusTipe}`);
      const pemanggil = (tanam: boolean) => q(`begin;
${tanam ? "create function public.arc_c102_tanam(p uuid) returns uuid language sql stable as $f$ select public.sesi_berlaku(p, p, 'POST_TEST') $f$;" : ""}
select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prosrc ~ '\\msesi_berlaku\\s*\\(' and p.proname <> 'sesi_berlaku';
rollback;`).split("\n").filter((l) => l && !/^(BEGIN|CREATE FUNCTION|ROLLBACK)$/.test(l)).join("");
      const asli = pemanggil(false);
      // RESTATED (Sharon's §4 ruling (b), 01:02Z): berlaku_murid_kelas is the third caller; the plant is the fourth
      // RESTATED again (AR-C L-166, migration 322; Sharon's 322 conditions and her 08:15Z term (1)): lulus_berlaku (the pass
      // in force) and izin_belum_dipakai (a grant counts only if decided after the result in force) read the sitting in
      // force by this helper, as required; five callers, and the plant is the sixth
      const PEMANGGIL = "berlaku_murid_kelas,hasil_belajar_sesi_orang,izin_belum_dipakai,lulus_berlaku,my_cycle_state";
      c.expect(asli === PEMANGGIL, `the callers of sesi_berlaku are exactly ${PEMANGGIL} (Sharon (b), §4; 322): ${asli}`);
      const tanam = pemanggil(true);
      c.expect(tanam === `arc_c102_tanam,${PEMANGGIL}`, `planted: a sixth caller is found by the same read: ${tanam}`);
      const sendiri = q(`select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname in ('hasil_belajar_sesi_orang', 'my_cycle_state', 'izin_belum_dipakai', 'lulus_berlaku') and p.prosrc ~ 'status\\s*=\\s*''FINALIZED'''`);
      c.expect(sendiri === "", `a caller restates the FINALIZED rule instead of calling the helper: ${sendiri}`);
      // WIDENED (Sharon, 01:29Z): protect the CHOICE, not the filter. None of the three callers picks a sitting of its own:
      // no ORDER BY … finalized_at … LIMIT 1 and no DISTINCT ON over sittings with a finalized ordering (berlaku_murid_kelas's
      // status = 'FINALIZED' listing filter is allowed). A LIMIT 1 choice planted into berlaku_murid_kelas must be caught.
      // RESTATED (Sharon's ruling (a), 02:56Z): the plant keeps the function's returned shape, now with bersertifikasi;
      // and again with dapat_dihitung (Sharon C-B2, 09:39Z), so create or replace is accepted and the same LIMIT 1 choice is planted
      const pilih = (tanam: boolean) => q(`begin;
${tanam ? `create or replace function public.berlaku_murid_kelas(p_class uuid, p_learner uuid)
returns table (assessment_assignment_id uuid, mode public.assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean,
               bersertifikasi boolean, dapat_dihitung boolean)
language sql stable security definer set search_path = public, pg_temp as $f$
  select s.assessment_assignment_id, s.mode, s.id, s.percobaan_ke, s.id is not distinct from public.sesi_berlaku(p_learner, s.learning_assignment_id, s.mode),
         s.bersertifikasi, true
    from public.assessment_sessions s where s.person_id = p_learner and s.status = 'FINALIZED'
   order by s.finalized_at desc nulls last limit 1 $f$;` : ""}
select 'pilih|' || coalesce(string_agg(p.proname, ',' order by p.proname), '') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname in ('berlaku_murid_kelas', 'hasil_belajar_sesi_orang', 'my_cycle_state', 'izin_belum_dipakai', 'lulus_berlaku')
   and (p.prosrc ~* 'order\\s+by[^;]*finalized_at[^;]*limit\\s+1' or p.prosrc ~* 'distinct\\s+on[^;]*order\\s+by[^;]*finalized_at');
rollback;`).split("\n").find((l) => l.startsWith("pilih|"))?.slice(6) ?? "no row";
      const pilihAsli = pilih(false), pilihTanam = pilih(true);
      c.expect(pilihAsli === "", `a caller of sesi_berlaku picks a sitting of its own (ORDER BY … finalized_at … LIMIT 1, or DISTINCT ON with a finalized ordering): ${pilihAsli}`);
      c.expect(pilihTanam === "berlaku_murid_kelas", `planted: a LIMIT 1 choice put into berlaku_murid_kelas is not caught: «${pilihTanam}»`);
      return c.verdict(`sesi_berlaku: ${fungsi}; my_cycle_state: ${siklusTipe}; callers ${asli}, a planted sixth caller found (${tanam}); no caller picks a sitting of its own, a planted LIMIT 1 choice caught (${pilihTanam})`);
    },
  },
  {
    id: "ARC-C103",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // the teacher's read, each case in its own rolled-back transaction beside the seeded learner's finalised Uji Penguasaan
      // (attempt 1): a later sitting of st (its own ordinal 2), optionally overridden (OFFICIAL → SYNTHETIC, «tidak dapat
      // dihitung»); read by `siapa` for the sitting's class and learner. Rows: nama|percobaan_ke|berlaku, in-force first.
      const baca = (st: string | null, timpa: boolean, siapa: string, bukanSertifikasi = false): string => {
        const tambah = st === null ? "" : `
insert into public.assessment_sessions select (jsonb_populate_record(t, jsonb_build_object('id', (select id from t_baru), 'status', ${lit(st)},
  'percobaan_ke', coalesce(t.percobaan_ke, 1) + 1,
  'created_at', now() + interval '1 minute', 'started_at', now() + interval '1 minute',
  'submitted_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}, 'finalized_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}))).* from t_s t;`;
        const ganti = !timpa ? "" : `
insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
  select (select id from t_baru), t.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C103 tidak dapat dihitung (uji)', t.person_id from t_s t;`;
        // a non-certifying sitting: the seeded attempt's captured purpose set false past its guard (Sharon's fix-2 ruling (a))
        const ubah = !bukanSertifikasi ? "" : `
update public.assessment_sessions set bersertifikasi = false where id = (select id from t_s);
update t_s set bersertifikasi = false;`;
        try {
          const keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
create temp table t_baru on commit drop as select gen_random_uuid() as id;
create function pg_temp.nama(v uuid) returns text language sql stable as $$
  select case when v = (select id from t_s) then 'asli' when v = (select id from t_baru) then 'baru' else v::text end $$;
grant select on t_s, t_baru to authenticated;
set local session_replication_role = replica;${ubah}${tambah}${ganti}
set local session_replication_role = origin;
select selftest.as_user(${lit(siapa)});
create temp table t_r on commit drop as select * from public.berlaku_murid_kelas((select class_node_id from t_s), (select person_id from t_s));
reset role;
select 'baris|' || coalesce(string_agg(pg_temp.nama(session_id) || ':' || coalesce(percobaan_ke::text, 'NULL') || ':' || berlaku || ':' || coalesce(bersertifikasi::text, 'NULL'), ',' order by berlaku desc, percobaan_ke desc), '')
  from t_r where mode = 'POST_TEST';
rollback;`);
          return keluar.split("\n").find((b) => b.startsWith("baris|"))?.slice(6) ?? `no row: ${keluar.slice(0, 200)}`;
        } catch (e) { return `error: ${(e as Error).message.slice(0, 300)}`; }
      };
      // each row also carries the sitting's captured purpose, bersertifikasi (Sharon's ruling (a) on Daisy's fix 2, 02:56Z),
      // so the teacher's row can say its verdict word first in the right family
      const kasus: Array<[string | null, boolean, string, string, string, boolean?]> = [
        [null, false, GURU, "asli:1:true:true", "the class's teacher, no retake: attempt 1 is in force, and it certifies"],
        [null, false, GURU, "asli:1:true:false", "a non-certifying in-force sitting: bersertifikasi false", true],
        ["IN_PROGRESS", false, GURU, "asli:1:true:true", "THE PINNED CASE: a retake open: the open sitting is not listed and attempt 1 stays in force"],
        ["FINALIZED", false, GURU, "baru:2:true:true,asli:1:false:true", "a retake finalised: attempt 2 is in force, attempt 1 is an earlier attempt"],
        ["FINALIZED", true, GURU, "baru:2:true:true,asli:1:false:true", "L-134, THE OVERRIDDEN IN-FORCE CASE: attempt 2 overridden («tidak dapat dihitung») stays in force by id and ordinal; attempt 1 is never promoted"],
        ["FINALIZED", false, SISWA, "", "a reader with no non-STUDENT audience role over the class (the learner herself): nothing"],
      ];
      const lihat: string[] = [];
      for (const [st, timpa, siapa, mau, apa, bukan] of kasus) {
        const dapat = baca(st, timpa, siapa, bukan === true);
        lihat.push(`${st ?? "none"}${timpa ? "+override" : ""}${bukan ? " non-certifying" : ""} as ${siapa === GURU ? "teacher" : "learner"}: «${dapat}»`);
        c.expect(dapat === mau, `${apa}: «${dapat}» (expected «${mau}»; sitting:percobaan_ke:berlaku:bersertifikasi)`);
      }
      // the exact shape (Sharon: «the exact shape in the terminal verification»): ids, ordinals, the in-force mark, the
      // captured purpose and whether the sitting can be counted (Sharon C-B2, 09:39Z), nothing more
      const bentuk = psql(`select pg_get_function_result('public.berlaku_murid_kelas(uuid, uuid)'::regprocedure)`);
      c.expect(bentuk === "TABLE(assessment_assignment_id uuid, mode assessment_mode, session_id uuid, percobaan_ke smallint, berlaku boolean, bersertifikasi boolean, dapat_dihitung boolean)",
        `berlaku_murid_kelas returns «${bentuk}», not ids, ordinals, the in-force mark, bersertifikasi and dapat_dihitung`);
      return c.verdict(`berlaku_murid_kelas read for the seeded learner's class, each case rolled back: ${lihat.join("; ")}`);
    },
  },
  {
    id: "ARC-C211",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // Daisy's R2-B, Sharon's ruling (03:33Z): «Tujuan pembelajaran yang belum tercapai» comes from the latest COUNTED
      // sitting; tujuan_belum_tercapai reads only official sittings, so an overridden one never feeds it. Each case rolled
      // back beside the seeded learner's finalised Uji Penguasaan (attempt 1, set below the mark on every objective): attempt 2 finalised later with every
      // objective mastered, overridden (OFFICIAL → SYNTHETIC) or not; read by the class's teacher.
      const baca = (kedua: boolean, timpa: boolean): string => {
        const tambah = !kedua ? "" : `
insert into public.assessment_sessions select (jsonb_populate_record(t, jsonb_build_object('id', (select id from t_baru),
  'percobaan_ke', coalesce(t.percobaan_ke, 1) + 1, 'created_at', now() + interval '1 minute', 'started_at', now() + interval '1 minute',
  'submitted_at', now() + interval '30 minutes', 'finalized_at', now() + interval '30 minutes'))).* from t_s t;
insert into public.assessment_results select (jsonb_populate_record(r, jsonb_build_object('id', gen_random_uuid(), 'session_id', (select id from t_baru),
  'computed_at', now() + interval '30 minutes', 'supersedes_result_id', null,
  'per_domain', (select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v) = 'object' then v || '{"penguasaan": 1}'::jsonb else v end), '{}'::jsonb)
                   from jsonb_each(coalesce(r.per_domain, '{}'::jsonb)) e(k, v))))).*
  from public.assessment_results r where r.session_id = (select id from t_s)
   and not exists (select 1 from public.assessment_results q where q.supersedes_result_id = r.id);`;
        const ganti = !timpa ? "" : `
insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
  select (select id from t_baru), t.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C211 tidak dapat dihitung (uji)', t.person_id from t_s t;`;
        try {
          const keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
create temp table t_baru on commit drop as select gen_random_uuid() as id;
grant select on t_s, t_baru to authenticated;
set local session_replication_role = replica;
-- attempt 1 below the mark on every objective (the seeded result is fully mastered, which would prove nothing)
update public.assessment_results r set per_domain = (select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v) = 'object' then v || '{"penguasaan": 0}'::jsonb else v end), '{}'::jsonb)
  from jsonb_each(coalesce(r.per_domain, '{}'::jsonb)) e(k, v)) where r.session_id = (select id from t_s);${tambah}${ganti}
set local session_replication_role = origin;
select selftest.as_user(${lit(GURU)});
create temp table t_r on commit drop as select * from public.tujuan_belum_tercapai((select class_node_id from t_s), (select person_id from t_s));
reset role;
select 'tujuan|' || coalesce(string_agg(objective_id::text, ',' order by objective_id), '') from t_r;
rollback;`);
          return keluar.split("\n").find((b) => b.startsWith("tujuan|"))?.slice(7) ?? `no row: ${keluar.slice(0, 200)}`;
        } catch (e) { return `error: ${(e as Error).message.slice(0, 300)}`; }
      };
      const dasar = baca(false, false), ditimpa = baca(true, true), tanam = baca(true, false);
      const n = (x: string) => (x === "" ? 0 : x.split(",").length);
      c.expect(!dasar.startsWith("error") && n(dasar) > 0, `attempt 1 alone lists no objective to study again (the case proves nothing): «${dasar}»`);
      c.expect(ditimpa === dasar, `an overridden later attempt changes the list (it fed «Tujuan yang belum tercapai»): «${ditimpa}» vs attempt 1's «${dasar}»`);
      // the plant: the same later attempt NOT overridden counts, and its mastered objectives leave the list (the test can see it)
      c.expect(tanam !== dasar && n(tanam) < n(dasar), `planted: the same later attempt counted does not change the list, so the test cannot tell (${n(tanam)} vs ${n(dasar)})`);
      return c.verdict(`tujuan_belum_tercapai as the class's teacher, rolled back: attempt 1 alone ${n(dasar)} objective(s); attempt 2 overridden ${n(ditimpa)} (unchanged); planted, attempt 2 counted ${n(tanam)}`);
    },
  },
  {
    id: "ARC-C111",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // Sharon 10:57Z (1): the deadline-to-close window applies to a TIMED sitting only, so the learner's own read says
      // whether the sitting is timed (berbatas_waktu = authoritative_deadline is not null, set at open), as the teacher's
      // daftar_pengerjaan already does; an untimed sitting's tenggat is the schedule's close and must not be read as one
      const baca = (batas: string): string => {
        try {
          const keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
grant select on t_s to authenticated;
set local session_replication_role = replica;
update public.assessment_sessions set authoritative_deadline = ${batas} where id = (select id from t_s);
set local session_replication_role = origin;
select selftest.as_user(${lit(SISWA)});
select 'baca|' || coalesce(public.pengerjaan_saya((select id from t_s)) ->> 'berbatas_waktu', 'NULL');
reset role;
rollback;`);
          return keluar.split("\n").find((b) => b.startsWith("baca|"))?.slice(5) ?? `no row: ${keluar.slice(0, 200)}`;
        } catch (e) { return `error: ${(e as Error).message.slice(0, 300)}`; }
      };
      const ya = baca("now() + interval '1 hour'"), tidak = baca("null");
      c.expect(ya === "true", `a timed sitting: pengerjaan_saya.berbatas_waktu is ${ya} (expected true)`);
      c.expect(tidak === "false", `an untimed sitting: pengerjaan_saya.berbatas_waktu is ${tidak} (expected false)`);
      const src = psql(`select prosrc from pg_proc where oid = 'public.pengerjaan_saya(uuid)'::regprocedure`);
      c.expect(/'berbatas_waktu', s\.authoritative_deadline is not null/.test(src), "pengerjaan_saya does not say berbatas_waktu from authoritative_deadline");
      return c.verdict(`pengerjaan_saya as the learner, rolled back: timed ${ya}, untimed ${tidak}; read from authoritative_deadline`);
    },
  },
  {
    id: "ARC-C104",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      // Sharon C-B1 and C-B2 (09:39Z, 319 amended in place): berlaku_murid_kelas lists only sittings in a learning context
      // its reader may see (no professional-learning sitting), and says per sitting whether it can be counted
      // (dapat_dihitung = not sesi_disisihkan_bagi_saya), so the label is the sitting's own, never the latest-begun row's.
      const baca = (siapkan: string): string => {
        try {
          const keluar = psql(`begin;
create temp table t_s on commit drop as select s.* from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST';
create temp table t_baru on commit drop as select gen_random_uuid() as id;
create function pg_temp.nama(v uuid) returns text language sql stable as $$
  select case when v = (select id from t_s) then 'asli' when v = (select id from t_baru) then 'baru' else v::text end $$;
grant select on t_s, t_baru to authenticated;
set local session_replication_role = replica;${siapkan}
set local session_replication_role = origin;
select selftest.as_user(${lit(GURU)});
create temp table t_r on commit drop as select to_jsonb(r) as j from public.berlaku_murid_kelas((select class_node_id from t_s), (select person_id from t_s)) r;
reset role;
select 'baris|' || coalesce(string_agg(pg_temp.nama((j ->> 'session_id')::uuid) || ':' || (j ->> 'berlaku') || ':' || coalesce(j ->> 'dapat_dihitung', 'NULL'),
  ',' order by (j ->> 'berlaku') desc, (j ->> 'percobaan_ke') desc), '')
  from t_r where j ->> 'mode' = 'POST_TEST';
rollback;`);
          return keluar.split("\n").find((b) => b.startsWith("baris|"))?.slice(6) ?? `no row: ${keluar.slice(0, 200)}`;
        } catch (e) { return `error: ${(e as Error).message.slice(0, 300)}`; }
      };
      const ulang = (st: string) => `
insert into public.assessment_sessions select (jsonb_populate_record(t, jsonb_build_object('id', (select id from t_baru), 'status', ${lit(st)},
  'percobaan_ke', coalesce(t.percobaan_ke, 1) + 1, 'created_at', now() + interval '1 minute', 'started_at', now() + interval '1 minute',
  'submitted_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}, 'finalized_at', ${st === "FINALIZED" ? "now() + interval '30 minutes'" : "null"}))).* from t_s t;`;
      const timpaAsli = `
insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
  select t.id, t.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-C104 tidak dapat dihitung (uji)', t.person_id from t_s t;`;
      const kasus: Array<[string, string, string]> = [
        ["attempt 1 alone, counted", "", "asli:true:true"],
        // C-B1: the same sitting in a professional-learning course is not the teacher's to list
        ["a professional-learning sitting in the class", `
update public.courses set learning_context = 'PROFESSIONAL_DEVELOPMENT'
 where id = (select pr.course_id from public.plp_releases pr where pr.id = (select plp_release_id from t_s));`, ""],
        // C-B2: the in-force attempt overridden, a retake open: it is the one in force and cannot be counted
        ["in force overridden, a retake open", `${timpaAsli}${ulang("IN_PROGRESS")}`, "asli:true:false"],
        // C-B2: an earlier attempt overridden, the retake in force: the earlier row says so by itself
        ["an earlier attempt overridden", `${timpaAsli}${ulang("FINALIZED")}`, "baru:true:true,asli:false:false"],
      ];
      for (const [nama, siapkan, mau] of kasus) {
        const dapat = baca(siapkan);
        c.expect(dapat === mau, `${nama}: ${dapat} (expected ${mau}; nama:berlaku:dapat_dihitung)`);
      }
      const src = psql(`select prosrc from pg_proc where oid = 'public.berlaku_murid_kelas(uuid, uuid)'::regprocedure`);
      c.expect(/sesi_disisihkan_bagi_saya\(s\.id\)/.test(src) && /row_in_learning_context\(s\.plp_release_id\)/.test(src) && /release_is_professional\(/.test(src),
        "berlaku_murid_kelas does not ask sesi_disisihkan_bagi_saya, row_in_learning_context and release_is_professional of each sitting");
      return c.verdict("berlaku_murid_kelas as the class's teacher, rolled back: no professional-learning sitting; dapat_dihitung per sitting, for the one in force with a retake open and for an earlier attempt");
    },
  },
  {
    id: "ARC-C105",
    run: async () => {
      const c = new Checks();
      // Sharon C-B2: the label is the sitting's own (berlaku_murid_kelas.dapat_dihitung), never the latest-begun row's
      const { kelompokHasil } = await import("../src/lib/pengajar");
      const b = (id: string, ke: number, berlaku: boolean, dapat: boolean) =>
        ({ assessment_assignment_id: "t", mode: "POST_TEST", session_id: id, percobaan_ke: ke, berlaku, dapat_dihitung: dapat });
      const label = (k: { tidakDihitung?: boolean; tanpaBukti?: boolean; sesi: string }) => `${k.sesi}:${k.tidakDihitung ? "tidak" : k.tanpaBukti ? "tanpa" : "hasil"}`;
      const r1 = kelompokHasil([], [b("s1", 1, true, false), b("s2", 2, false, true)] as never);
      c.expect(r1.uji.length === 1 && label(r1.uji[0].berlaku) === "s1:tidak", `in force overridden: ${r1.uji.map((k) => label(k.berlaku)).join(",")} (expected s1:tidak)`);
      const r2 = kelompokHasil([], [b("s2", 2, true, true), b("s1", 1, false, false)] as never);
      c.expect(r2.uji.length === 1 && r2.uji[0].sebelumnya.map(label).join(",") === "s1:tidak", `an earlier attempt overridden: ${r2.uji[0]?.sebelumnya.map(label).join(",")} (expected s1:tidak)`);
      c.expect(label(r2.uji[0].berlaku) === "s2:tanpa", `a sitting with no official result that can be counted: ${label(r2.uji[0].berlaku)} (expected s2:tanpa, «Tanpa hasil resmi»)`);
      const hal = readFileSync("src/lib/pengajar.ts", "utf8");
      c.expect(!/takTerhitung/.test(hal), "pengajar.ts still takes «Tidak dapat dihitung» from daftar_pengerjaan's latest-begun row (takTerhitung)");
      return c.verdict("kelompokHasil labels each sitting from its own dapat_dihitung: in force or earlier overridden reads «Tidak dapat dihitung», a non-official one «Tanpa hasil resmi»");
    },
  },
];

