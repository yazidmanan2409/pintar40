/**
 * AR-79 · AR-C, L-166, migration 322, Sharon's 08:15Z terms (her ARC-BUILD.md; summarised to Second Eye 08:08Z):
 * A PASS ENDS THE CYCLE. Executed against the migrations, each case rolled back, on the human_evaluation seed's
 * peraga-siswa and her teacher peraga-guru.
 *
 *   ARC-L1664  10. a grant APPROVED before the result in force was computed, unused, with a pass in force → the learner
 *                  is refused PASSED_IN_FORCE (the grant lapses: izin_belum_dipakai counts a grant only if it was
 *                  decided after the in-force result's computed_at);
 *              13. a grant decided after the result in force (ARC-L1663 case 3a's grant, decided now) → ok;
 *              11. the teacher's minta_percobaan after a pass (attempts used up) is refused PASSED_IN_FORCE; with the
 *                  result in force not a pass, it is accepted as before (the refusal is the pass's, not the limit's);
 *              12. daftar_pengerjaan's izin_belum_dipakai (read as the teacher) equals the one helper for the learner
 *                  in 10 and in 13: false for the lapsed grant, true for the live one (one rule, not two).
 *              Plants, each caught: the computed_at bound removed (10); minta's pass check removed (11); daftar's own
 *              inline copy of the grant test put back (12).
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { BATAS, GAGAL, IZIN, R, S, SISWA, LAIN } from "./arc-l166-db.test";

const GURU = "peraga-guru@evaluasi.pintar.test";
/** the same grant as ARC-L1663's, decided an hour before the result in force was computed */
const IZIN_SEBELUM = `insert into public.attempt_requests (id, institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, requested_at, reason, status, decided_by_person_id, decided_at)
  select '00000000-0000-4000-8000-000000001664'::uuid, s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${LAIN(0)},
         r.computed_at - interval '2 hours', 'ARC-L1664 izin sebelum lulus (uji)', 'APPROVED', ${LAIN(1)}, r.computed_at - interval '1 hour'
    from public.assessment_sessions s join public.assessment_results r on r.id = ${R} where s.id = ${S};`;

const KASUS: Record<string, string> = {
  k10: BATAS(2) + IZIN_SEBELUM,
  k13: BATAS(2) + IZIN,
  m11: BATAS(1),
  m11b: BATAS(1) + GAGAL,
};

export type Jawab1664 = { ms: string; minta: string; daftar: string; helper: string };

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
select selftest.as_user(${lit(GURU)});
insert into t_hasil select 'daftar', coalesce((select d.izin_belum_dipakai::text from public.daftar_pengerjaan((select k from t_l), (select aa from t_l)) d
  where d.person_id = (select p from t_l)), 'NO_ROW');
do $x$ declare v_d text; begin
  perform public.minta_percobaan((select s from t_l), 'ARC-L1664 minta setelah hasil (uji)');
  insert into t_hasil values ('minta', 'ok');
exception when others then
  get stacked diagnostics v_d = pg_exception_detail;
  insert into t_hasil values ('minta', 'tolak:' || coalesce(nullif(v_d, ''), sqlerrm));
end $x$;
select 'H|' || string_agg(k || '=' || coalesce(v, 'null'), '|' order by k) from t_hasil;
rollback;`);
    const m = /^H\|(.*)$/m.exec(out);
    if (!m) return `no answer: ${out.slice(0, 160)}`;
    const o = Object.fromEntries(m[1].split("|").map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]));
    return { ms: o.ms ?? "", minta: o.minta ?? "", daftar: o.daftar ?? "", helper: o.helper ?? "" };
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** The faults of the cases as answered (empty: Sharon's terms hold). Exported for the plants. */
export function salah1664(j: Record<string, Jawab1664 | string>): string[] {
  const f: string[] = [];
  for (const [k, v] of Object.entries(j)) if (typeof v === "string") f.push(`${k}: ${v}`);
  if (f.length) return f;
  const g = (k: string) => j[k] as Jawab1664;
  if (g("k10").ms !== "false:PASSED_IN_FORCE") f.push(`10. a pass with a grant decided before it: may_start ${g("k10").ms} (expected false:PASSED_IN_FORCE; the grant lapses)`);
  if (g("k13").ms !== "true:OK") f.push(`13. a pass with a grant decided after it: may_start ${g("k13").ms} (expected true:OK)`);
  if (g("m11").minta !== "tolak:PASSED_IN_FORCE") f.push(`11. the teacher's request after a pass: ${g("m11").minta} (expected tolak:PASSED_IN_FORCE)`);
  if (g("m11b").minta !== "ok") f.push(`11. the teacher's request with no pass in force, attempts used up: ${g("m11b").minta} (expected ok)`);
  for (const [k, harap] of [["k10", "false"], ["k13", "true"]] as const) {
    if (g(k).helper !== harap || g(k).daftar !== harap) f.push(`12. ${k}: daftar_pengerjaan says ${g(k).daftar}, the helper ${g(k).helper} (expected both ${harap})`);
  }
  return f;
}

export const arcL166IzinTests: SelfTest[] = [
  {
    id: "ARC-L1664",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const j = Object.fromEntries(Object.keys(KASUS).map((k) => [k, jalankan1664(k)]));
      const f = salah1664(j);
      c.expect(f.length === 0, f.join("; "));
      const lihat = Object.entries(j).map(([k, v]) => `${k} ${typeof v === "string" ? v.slice(0, 40) : `${v.ms}/${v.minta}/${v.daftar}/${v.helper}`}`).join("; ");
      const def = (sig: string) => { try { return psql(`select pg_get_functiondef('${sig}'::regprocedure)`); } catch { return ""; } };
      const izin = def("public.izin_belum_dipakai(uuid,uuid)"), minta = def("public.minta_percobaan(uuid,text)"), daftar = def("public.daftar_pengerjaan(uuid,uuid)");
      const tanaman: Array<[string, string, string, string[]]> = [
        ["the computed_at bound removed", izin, izin.replace(/\n\s*and g\.decided_at > [^\n]*/, ""), ["k10"]],
        ["minta's pass check removed", minta, minta.replace(/public\.lulus_berlaku\(s\.person_id, s\.learning_assignment_id\)/, "false"), ["m11"]],
        ["daftar's own inline grant test", daftar, daftar.replace(/public\.izin_belum_dipakai\(m\.pid, aa\.id\)/,
          "exists (select 1 from public.attempt_requests g where g.person_id = m.pid and g.assessment_assignment_id in (select public.percobaan_penugasan_segaris(aa.id)) and g.status = 'APPROVED' and not exists (select 1 from public.assessment_sessions x where x.attempt_request_id = g.id))"), ["k10"]],
      ];
      for (const [nama, asli, ubah, kasus] of tanaman) {
        if (!c.expect(asli.length > 0 && ubah !== asli, `plant «${nama}» could not be made (322's terms are not applied, or the body changed)`)) continue;
        const jj = { ...j, ...Object.fromEntries(kasus.map((k) => [k, jalankan1664(k, `${ubah};`)])) };
        c.expect(salah1664(jj).length > 0, `plant «${nama}» passes the check (it proves nothing)`);
      }
      return c.verdict(`a pass ends the cycle: a grant decided before the result in force lapses, the teacher's request after a pass is refused, and the list reads the one helper (${lihat}); three plants caught`);
    },
  },
];
