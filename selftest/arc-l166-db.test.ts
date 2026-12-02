/**
 * AR-79 · AR-C, L-166, migration 322 (the owner, 2 Dec 07:43Z, ACTIVE-GOVERNANCE §5: no voluntary retake after a pass,
 * enforced in the database; Sharon's 322 conditions in her ARC-BUILD.md): executed against the migrations as the
 * learner, each case rolled back, on her own certifying Uji Penguasaan (the human_evaluation seed's peraga-siswa).
 *
 *   ARC-L1663  may_start_assessment (and start_learning_session, which asks it, INV-27):
 *              1. 1 of 2, not passed → ok, and the start succeeds;
 *              2. 1 of 2, a certifying counted pass → PASSED_IN_FORCE, and the start refuses;
 *              3. case 2 plus an approved UNUSED grant → ok; once that grant is used → PASSED_IN_FORCE again;
 *              4. case 2 with the pass set aside (an override row) → ok within the limit; 4s. the same in a school
 *                 synthetic by declaration, where official_sessions alone would count it (pins the override row);
 *              5. a key correction pass → fail → ok; fail → pass → PASSED_IN_FORCE (the result in force, hasil_murid_id);
 *              6. a pass in a school is_synthetic by declaration → refused; a non-official pass in a real school → ok;
 *              7a. a NON-certifying Uji Penguasaan with its target met → ok (the certifying-only boundary, owner 07:42Z);
 *              7b. the Pemetaan Awal is unchanged (never PASSED_IN_FORCE);
 *              8. a pass at 1 of 1 → PASSED_IN_FORCE, not ATTEMPT_LIMIT_REACHED (asked before the limit);
 *              9. lulus_berlaku equals session_outcome's own `lulus` (read as the learner) on every RESMI case;
 *              S. a suspended learner (Sharon's addendum): no start (may_start not ok, and the start refuses). The red
 *                 found the database allowed it; 322 refuses PERSON_SUSPENDED (orang_ditangguhkan), asked first.
 *              Plants, each caught: the pass check removed (2); the sealed original read instead of hasil_murid_id (5);
 *              the override row not read (4); a used grant counted as an exception (3, second half); the check placed
 *              after the limit (8).
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";

export const SISWA = "peraga-siswa@evaluasi.pintar.test";
export const S = `(select s.id from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id
  join auth.users u on u.id = a.auth_user_id where u.email = ${lit(SISWA)} and s.status = 'FINALIZED' and s.mode = 'POST_TEST'
  order by s.finalized_at desc limit 1)`;
export const R = `public.hasil_murid_id(${S})`;
export const DEF = `(select assessment_definition_id from public.assessment_sessions where id = ${S})`;
/** two people other than the learner, for an independent grant (requester ≠ approver ≠ learner) */
export const LAIN = (n: number) => `(select p.id from public.persons p where p.id <> (select person_id from public.assessment_sessions where id = ${S}) order by p.id offset ${n} limit 1)`;
export const GAGAL = `update public.assessment_results set mastery = 0.20 where id = ${R};`;
export const BATAS = (n: number) => `update public.assessment_definitions set attempt_limit = ${n} where id = ${DEF};`;
export const IZIN = `insert into public.attempt_requests (id, institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason, status, decided_by_person_id, decided_at)
  select '00000000-0000-4000-8000-000000001663'::uuid, s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${LAIN(0)}, 'ARC-L1663 izin (uji)', 'APPROVED', ${LAIN(1)}, now()
    from public.assessment_sessions s where s.id = ${S};`;
const IZIN_DIPAKAI = `update public.assessment_sessions set attempt_request_id = '00000000-0000-4000-8000-000000001663' where id = ${S};`;
const KOREKSI = (lulus: boolean) => `insert into public.assessment_results (id, session_id, institution_id, person_id, evidence_class, engine_version, scoring_policy_version, mastery, safety_gate_passed, supersedes_result_id, recomputation_reason)
  select '00000000-0000-4000-8000-0000000c1663'::uuid, r.session_id, r.institution_id, r.person_id, r.evidence_class, r.engine_version, r.scoring_policy_version, ${lulus ? "1.0" : "0.20"}, true, r.id, 'ARC-L1663 koreksi kunci (uji)'
    from public.assessment_results r where r.id = ${R};
  insert into public.assessment_result_bases (result_id, session_id, institution_id, key_correction_id, supersedes_result_id, basis)
  select '00000000-0000-4000-8000-0000000c1663'::uuid, r.session_id, r.institution_id, gen_random_uuid(), r.supersedes_result_id, '{}'::jsonb
    from public.assessment_results r where r.id = '00000000-0000-4000-8000-0000000c1663'::uuid;`;

const KASUS: Record<string, string> = {
  k1: BATAS(2) + GAGAL,
  k2: BATAS(2),
  k3a: BATAS(2) + IZIN,
  k3b: BATAS(2) + IZIN + IZIN_DIPAKAI,
  k4: BATAS(2) + `insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
    select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-L1663 disisihkan (uji)', ${LAIN(0)} from public.assessment_sessions s where s.id = ${S};`,
  // the original passed, a governed correction fails it; and the reverse (the original failed, the correction passes)
  // the override row pinned where official_sessions alone would not catch it: a school synthetic by declaration
  k4s: BATAS(2) + `update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${S};
    update public.institutions set is_synthetic = true, is_official_bootstrap = false, official_evidence_purpose = null where id = (select institution_id from public.assessment_sessions where id = ${S});
    insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
    select s.id, s.institution_id, 'OFFICIAL', 'SYNTHETIC', 'ARC-L1663 disisihkan (uji)', ${LAIN(0)} from public.assessment_sessions s where s.id = ${S};`,
  k5a: BATAS(2) + KOREKSI(false),
  k5b: BATAS(2) + GAGAL + KOREKSI(true),
  k6a: BATAS(2) + `update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${S};
    update public.institutions set is_synthetic = true, is_official_bootstrap = false, official_evidence_purpose = null where id = (select institution_id from public.assessment_sessions where id = ${S});`,
  k6b: BATAS(2) + `update public.assessment_sessions set evidence_class = 'SYNTHETIC' where id = ${S};`,
  k7a: BATAS(2) + `update public.assessment_sessions set bersertifikasi = false where id = ${S};`,
  k8: BATAS(1),
  kS: BATAS(2) + GAGAL + `insert into public.person_suspensions (person_id, category, started_by, started_at)
    select s.person_id, 'ADMINISTRATIVE', ${LAIN(0)}, now() from public.assessment_sessions s where s.id = ${S};`,
};

type Jawab = { ms: string; mulai: string; lb: string; so: string; pre: string };

/** may_start, the start, lulus_berlaku and session_outcome's `lulus`, after the case (and an optional planted body), rolled back */
function jalankan(kasus: string, tanam = ""): Jawab | string {
  try {
    const out = psql(`begin;
${tanam}
set local session_replication_role = replica;
${KASUS[kasus]}
set local session_replication_role = origin;
create temp table t_l on commit drop as
  select ${S} as s, s.assessment_assignment_id as aa, s.learning_assignment_id as la, s.person_id as p,
         (select a2.id from public.assessment_assignments a2 join public.assessment_definitions d2 on d2.id = a2.assessment_definition_id
           where a2.learning_assignment_id = s.learning_assignment_id and d2.mode = 'PRE_TEST' limit 1) as pre
    from public.assessment_sessions s where s.id = ${S};
create temp table t_hasil (k text, v text) on commit drop;
grant select on t_l to authenticated; grant select, insert on t_hasil to authenticated;
-- read dynamically, so the red (before 322) shows may_start's own answer rather than a missing function
do $y$ begin
  execute 'insert into t_hasil select ''lb'', coalesce((select public.lulus_berlaku(p, la)::text from t_l), ''ERR'')';
exception when undefined_function then insert into t_hasil values ('lb', 'ABSENT');
end $y$;
select selftest.as_user(${lit(SISWA)});
insert into t_hasil select 'ms', (select e.ok::text || ':' || e.reason from public.may_start_assessment((select aa from t_l)) e);
insert into t_hasil select 'pre', coalesce((select e.ok::text || ':' || e.reason from public.may_start_assessment((select pre from t_l)) e), '-');
insert into t_hasil select 'so', coalesce(public.session_outcome((select s from t_l))->>'lulus', 'null') || '/' || coalesce(public.session_outcome((select s from t_l))->>'keadaan', '-');
do $x$ begin
  perform public.start_learning_session((select aa from t_l));
  insert into t_hasil values ('mulai', 'ok');
exception when others then insert into t_hasil values ('mulai', 'tolak:' || sqlerrm);
end $x$;
select 'H|' || string_agg(k || '=' || coalesce(v, 'null'), '|' order by k) from t_hasil;
rollback;`);
    const m = /^H\|(.*)$/m.exec(out);
    if (!m) return `no answer: ${out.slice(0, 160)}`;
    const o = Object.fromEntries(m[1].split("|").map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]));
    return { ms: o.ms ?? "", mulai: o.mulai ?? "", lb: o.lb ?? "", so: o.so ?? "", pre: o.pre ?? "" };
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** The faults of the cases as answered (empty: 322 holds). Exported for the plants. */
export function salah322(j: Record<string, Jawab | string>): string[] {
  const f: string[] = [];
  const g = (k: string) => j[k] as Jawab;
  for (const [k, v] of Object.entries(j)) if (typeof v === "string") f.push(`${k}: ${v}`);
  if (f.length) return f;
  const ok = (k: string, apa: string) => { if (g(k).ms !== "true:OK") f.push(`${apa}: may_start ${g(k).ms} (expected true:OK)`); };
  const tolak = (k: string, apa: string) => { if (g(k).ms !== "false:PASSED_IN_FORCE") f.push(`${apa}: may_start ${g(k).ms} (expected false:PASSED_IN_FORCE)`); };
  ok("k1", "1. 1 of 2, not passed");
  if (g("k1").mulai !== "ok") f.push(`1. the start of a not-passed learner at 1 of 2 refused: ${g("k1").mulai}`);
  tolak("k2", "2. 1 of 2, a certifying counted pass");
  if (!/PASSED_IN_FORCE/.test(g("k2").mulai)) f.push(`2. the start after a pass did not refuse PASSED_IN_FORCE: ${g("k2").mulai}`);
  ok("k3a", "3. a pass with an approved unused grant");
  tolak("k3b", "3. a pass once the grant is used");
  ok("k4", "4. a pass set aside (override row)");
  ok("k4s", "4. a pass set aside in a school synthetic by declaration (the override row itself)");
  ok("k5a", "5. a pass corrected to a fail (the result in force)");
  tolak("k5b", "5. a fail corrected to a pass (the result in force)");
  tolak("k6a", "6. a pass in a school synthetic by declaration");
  ok("k6b", "6. a non-official pass in a real school");
  ok("k7a", "7a. a non-certifying Uji Penguasaan with its target met");
  if (/PASSED_IN_FORCE/.test(g("k2").pre)) f.push(`7b. the Pemetaan Awal answered PASSED_IN_FORCE: ${g("k2").pre}`);
  tolak("k8", "8. a pass at 1 of 1 (named before the limit)");
  for (const k of ["k1", "k2", "k5a", "k5b", "k6a"]) {
    const [lulus, keadaan] = g(k).so.split("/");
    if (keadaan === "RESMI" && g(k).lb !== lulus) f.push(`9. ${k}: lulus_berlaku ${g(k).lb} differs from session_outcome.lulus ${lulus}`);
  }
  if (g("kS").ms === "true:OK" || g("kS").mulai === "ok") f.push(`S. a suspended learner may still start: may_start ${g("kS").ms}, start ${g("kS").mulai}`);
  return f;
}

export const arcL166DbTests: SelfTest[] = [
  {
    id: "ARC-L1663",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const semua = () => Object.fromEntries(Object.keys(KASUS).map((k) => [k, jalankan(k)]));
      const j = semua();
      const f = salah322(j);
      c.expect(f.length === 0, f.join("; "));
      const lihat = Object.entries(j).map(([k, v]) => `${k} ${typeof v === "string" ? v.slice(0, 40) : `${v.ms}/${v.mulai.slice(0, 22)}`}`).join("; ");
      // the plants, each on the function bodies as migrated, each caught by the same check
      const ms = psql(`select pg_get_functiondef('public.may_start_assessment(uuid)'::regprocedure)`);
      const lb = (() => { try { return psql(`select pg_get_functiondef('public.lulus_berlaku(uuid,uuid)'::regprocedure)`); } catch { return ""; } })();
      const tanaman: Array<[string, string, string, string[]]> = [
        ["the pass check removed", ms, ms.replace(/public\.lulus_berlaku\(v_person, v_aa\.learning_assignment_id\)/, "false"), ["k2"]],
        ["the sealed original read", lb, lb.replace(/public\.hasil_murid_id\(s\.id\)/, "(select r0.id from public.assessment_results r0 where r0.session_id = s.id and r0.supersedes_result_id is null)"), ["k5a"]],
        ["the override row not read", lb, lb.replace(/and not exists \(select 1 from public\.evidence_class_overrides o where o\.session_id = s\.id\)/, ""), ["k4", "k4s"]],
        ["a used grant as the exception", ms, ms.replace(/not public\.izin_belum_dipakai\(v_person, p_assessment_assignment\)/, "public.percobaan_izin_jumlah(v_person, p_assessment_assignment) = 0"), ["k3b"]],
      ];
      for (const [nama, asli, ubah, kasus] of tanaman) {
        if (!c.expect(asli.length > 0 && ubah !== asli, `plant «${nama}» could not be made (322 is not applied, or its body changed)`)) continue;
        const jj = { ...j, ...Object.fromEntries(kasus.map((k) => [k, jalankan(k, `${ubah};`)])) };
        c.expect(salah322(jj).length > 0, `plant «${nama}» passes the check (it proves nothing)`);
      }
      // the check placed after the limit: at 1 of 1 the reason becomes ATTEMPT_LIMIT_REACHED
      const blok = /  -- AR-C L-166 \(the owner[\s\S]*?PASSED_IN_FORCE'; return next; return;\n  end if;\n/.exec(ms)?.[0] ?? "";
      const sesudah = blok ? ms.replace(blok, "").replace(/(      ok := false; reason := 'ATTEMPT_LIMIT_REACHED'; return next; return;\n    end if;\n  end if;\n)/, `$1${blok}`) : ms;
      if (c.expect(blok !== "" && sesudah !== ms, "plant «after the limit» could not be made")) {
        c.expect(salah322({ ...j, k8: jalankan("k8", `${sesudah};`) }).length > 0, "plant «the check after the limit» passes the check");
      }
      return c.verdict(`may_start and the start as the learner, each case rolled back (${lihat}); five plants caught`);
    },
  },
];
