/**
 * AR-79 · AR-B L-134 (Sharon's pre-review B3; her ruling «revised (a)», ARB-PREBUILD addendum 06:10Z, binding):
 * A SITTING SET ASIDE BY AN INTEGRITY REVIEW, AS A TEACHER READS IT. Every teacher read agrees the sitting is «not
 * countable», with no reason, reviewer, class or review mentioned; the learner's own read agrees; the integrity reviewer
 * (boleh_koreksi_sesi: CAN_REVIEW_INTEGRITY over the sitting's place) still reads it whole. The predicate is «an override
 * exists on this sitting» (ruling (ii)), never effective_evidence_class. C134-1 (Sharon 30f55d27): with
 * enforce_evidence_override in place an override can only reduce, so «an override exists» already means «reduced»; the
 * fixture starts both sittings OFFICIAL and the reviewer sets one aside THROUGH THE TRIGGER (OFFICIAL -> PREVIEW), and a
 * promotion is shown refused.
 *
 * RED FIRST on a74d7493. One rolled-back A1 world (the seeded learning cycle; guru_a over its Kelas; kadep, the Kepala departemen, who holds
 * CAN_REVIEW_INTEGRITY and CAN_VIEW_LEARNER_RESULT over it; the school admin reads no result, F37-D01): two learners hand in the same Pemetaan Awal (both OFFICIAL, forced as setup); the Kepala
 * departemen then sets one aside as the product records it, through the trigger.
 *
 *   L134-D01  P1 assessment_result_readable: the teacher reads no raw result row of the overridden sitting (and still
 *             reads the other's); the reviewer reads both; the override table itself reads nothing for the teacher
 *   L134-D02  F1 daftar_pengerjaan: the overridden sitting is dihitung=false for the teacher, its state otherwise the same
 *             as the other hand-in's (no other tell); F2 pengerjaan_saya: the learner's own read agrees (dihitung false),
 *             with no reason, reviewer or review in it
 *   L134-D03  F4 riwayat_hasil_sesi: refused RESULT_NOT_VISIBLE to the teacher for the overridden sitting, answered for the
 *             other and for the reviewer
 *   L134-D04  F14 teacher_question_evidence (ruling (iii)): the teacher's counts skip the overridden sitting: its
 *             «sittings» equals the raw hand-ins less the overridden one, and is no longer the raw count
 *   L134-D05  the three plants (accepted as stated, with one moved): a teacher read that carries the reason (pengerjaan_saya
 *             replaced to add it: tujuan_belum_tercapai's fixed RETURNS TABLE cannot gain a column without a drop, so the
 *             plant moved to a jsonb read; stated); the override table opened to every signed-in reader; and
 *             assessment_result_readable without the override check. Each is caught, and undone
 */
import { Checks, type SelfTest } from "./lib";
import { G, jalankan, langkah, mulai, murid, paksa, q } from "./a1.test";

const daftar = () => `public.daftar_pengerjaan(${G("kelas")}, ${G("aa_pre")})`;
const ALASAN_TINJAU = "L134 alasan peninjau yang tidak boleh sampai ke guru";
const hasilDua = `select (select count(*) from public.assessment_results r where r.session_id = ${G("s_m_dua")}) || '/'
                      || (select count(*) from public.assessment_results r where r.session_id = ${G("s_m_ok")})`;
const serah = (n: string) => `perform pg_temp.a1(${G(`u_${n}`)}, ${q(`select public.finish_my_session(${G(`s_${n}`)}, null)`)});`;
/** a plant: applied as the owner, read through `baca`, undone; the reading is kept as `k` */
const tanam = (k: string, ddl: string, siapa: string, baca: string) => `
  begin
    perform selftest.as_owner();
    execute ${q(ddl)};
    v := v || jsonb_build_object('${k}', pg_temp.a1(${G(`u_${siapa}`)}, ${q(baca)}));
    raise exception 'undo the plant';
  exception when others then
    if sqlerrm <> 'undo the plant' then v := v || jsonb_build_object('${k}', 'ERR:' || sqlerrm); end if;
  end;`;

const BADAN: string[] = [
  murid("m_ok"), murid("m_dua"),
  mulai("m_ok", "aa_pre", 2), mulai("m_dua", "aa_pre", 2),
  serah("m_ok"), serah("m_dua"),
  langkah("hasil_ada", null, hasilDua),
  // C134-1 (Sharon, 30f55d27): both sittings start OFFICIAL (the starting class forced, as setup only), so an override
  // can reduce one; RESTATED: the override was planted past the guards (SYNTHETIC -> OFFICIAL, a promotion the product
  // refuses), a state that can never happen
  paksa(`update public.assessment_sessions set evidence_class = 'OFFICIAL' where id in (${G("s_m_ok")}, ${G("s_m_dua")})`),
  // the integrity reviewer's act, AS THE REVIEWER, THROUGH THE TRIGGER (enforce_evidence_override sets from_class,
  // institution and decider, and refuses a promotion): OFFICIAL -> PREVIEW
  langkah("tinjau", "kadep", `with x as (insert into public.evidence_class_overrides (session_id, to_class, reason)
     values (${G("s_m_dua")}, 'PREVIEW', '${ALASAN_TINJAU}') returning from_class::text || '>' || to_class::text || '|'
       || (decided_by_person_id = ${G("p_kadep")})::text) select * from x`),
  // the invariant the predicate relies on: a promotion is refused by the trigger (PREVIEW -> OFFICIAL), nothing written
  langkah("naik", "kadep", `with x as (insert into public.evidence_class_overrides (session_id, to_class, reason)
     values (${G("s_m_dua")}, 'OFFICIAL', 'L134 naik') returning id) select count(*) from x`),
  langkah("naik_baris", null, `select count(*) from public.evidence_class_overrides o where o.session_id = ${G("s_m_dua")}`),
  // D01: P1 and the override table
  langkah("p1_guru", "guru_a", hasilDua),
  langkah("p1_kadep", "kadep", hasilDua),
  langkah("tabel_guru", "guru_a", `select count(*) from public.evidence_class_overrides o where o.session_id = ${G("s_m_dua")}`),
  // D02: F1 and F2
  langkah("f1", "guru_a", `select string_agg(d.dihitung::text || ':' || d.keadaan, ',' order by x.ord)
     from unnest(array[${G("p_m_ok")}, ${G("p_m_dua")}]) with ordinality x(pid, ord) join ${daftar()} d on d.person_id = x.pid`),
  langkah("f1_baris", "guru_a", `select (to_jsonb(d)::text ~* 'alasan peninjau|override|ditinjau|integrit') from ${daftar()} d where d.person_id = ${G("p_m_dua")}`),
  langkah("f2_tinjau", "m_dua", `select (j ->> 'dihitung') || '|' || (j::text !~* 'peninjau|override|ditinjau|integrit|alasan') from (select public.pengerjaan_saya(${G("s_m_dua")}) j) x`),
  langkah("f2_ok", "m_ok", `select public.pengerjaan_saya(${G("s_m_ok")}) ->> 'dihitung'`),
  // D03: F4
  langkah("f4_guru_tinjau", "guru_a", `select public.riwayat_hasil_sesi(${G("s_m_dua")}) ->> 'sesi'`),
  langkah("f4_guru_ok", "guru_a", `select (public.riwayat_hasil_sesi(${G("s_m_ok")}) ->> 'sesi') = ${G("s_m_ok")}::text`),
  langkah("f4_kadep", "kadep", `select (public.riwayat_hasil_sesi(${G("s_m_dua")}) ->> 'sesi') = ${G("s_m_dua")}::text`),
  // D04: F14, the teacher's counts against the raw and the overridden
  langkah("f14_guru", "guru_a", `select public.teacher_question_evidence(${G("aa_pre")}, ${G("kelas")}) ->> 'sittings'`),
  langkah("f14_mentah", null, `select count(*) from public.assessment_sessions s where s.assessment_assignment_id = ${G("aa_pre")}
     and s.class_node_id = ${G("kelas")} and s.status in ('SUBMITTED', 'FINALIZED')`),
  langkah("f14_disisihkan", null, `select count(*) from public.assessment_sessions s where s.assessment_assignment_id = ${G("aa_pre")}
     and s.class_node_id = ${G("kelas")} and s.status in ('SUBMITTED', 'FINALIZED')
     and exists (select 1 from public.evidence_class_overrides o where o.session_id = s.id)`),
  // D05: the plants, each undone
  tanam("tanam_alasan", `create or replace function public.pengerjaan_saya(p_session uuid) returns jsonb language sql stable security definer
     set search_path = public, pg_temp as $p$ select jsonb_build_object('dihitung', false, 'alasan',
       (select o.reason from public.evidence_class_overrides o where o.session_id = p_session limit 1)) $p$`,
    "m_dua", `select (j::text !~* 'peninjau|override|ditinjau|integrit|alasan') from (select public.pengerjaan_saya(${G("s_m_dua")}) j) x`),
  tanam("tanam_tabel", `create policy l134_tanam on public.evidence_class_overrides for select to authenticated using (true)`,
    "guru_a", `select count(*) from public.evidence_class_overrides o where o.session_id = ${G("s_m_dua")}`),
  tanam("tanam_baca", `create or replace function public.assessment_result_readable(p_session uuid) returns boolean language plpgsql
     stable security definer set search_path = public, pg_temp as $p$ declare v_node uuid; begin
       if p_session is null then return false; end if;
       select s.class_node_id into v_node from public.assessment_sessions s where s.id = p_session;
       if v_node is null then return false; end if;
       return public.can_on_node('CAN_VIEW_LEARNER_RESULT', v_node);
     exception when others then return false; end $p$`,
    "guru_a", hasilDua),
];

let dunia: Record<string, string> | null | undefined;
async function baca(c: Checks, repoRoot: string): Promise<Record<string, string> | null> {
  if (dunia === undefined) dunia = jalankan(c, repoRoot, BADAN);
  else if (dunia === null) c.expect(false, "the scenario did not run (see L134-D01)");
  return dunia;
}
const harap = (c: Checks, m: Record<string, string>, k: string, h: string, apa: string) => c.expect(m[k] === h, `${apa}: answered ${m[k]}; expected ${h}`);

export const arbL134Tests: SelfTest[] = [
  {
    id: "L134-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await baca(c, repoRoot);
      if (!m) return c.verdict("");
      harap(c, m, "hasil_ada", "ok:1/1", "the fixture: each hand-in has its result row");
      harap(c, m, "tinjau", "ok:OFFICIAL>PREVIEW|true", "C134-1: the reviewer's override, through the trigger (from, to | decided by the reviewer)");
      c.expect(/^P0001:an override may only reduce eligibility/.test(m.naik ?? ""), `C134-1: a promotion (PREVIEW -> OFFICIAL) is refused by the trigger: ${m.naik}`);
      harap(c, m, "naik_baris", "ok:1", "C134-1: the refused promotion wrote nothing");
      harap(c, m, "p1_guru", "ok:0/1", "P1: the teacher reads the overridden sitting's result row / the other's");
      harap(c, m, "p1_kadep", "ok:1/1", "P1: the integrity reviewer (the Kepala departemen, CAN_REVIEW_INTEGRITY and CAN_VIEW_LEARNER_RESULT) still reads both");
      harap(c, m, "tabel_guru", "ok:0", "the override record, read directly by the teacher");
      return c.verdict("executes assessment_result_readable over a rolled-back A1 world: the teacher reads no result row of the overridden sitting and no override record; the reviewer reads both sittings");
    },
  },
  {
    id: "L134-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await baca(c, repoRoot);
      if (!m) return c.verdict("");
      const [ok, tinjau] = (m.f1 ?? "").replace(/^ok:/, "").split(",");
      c.expect(ok?.startsWith("true:") && tinjau?.startsWith("false:"), `F1: the teacher's list says the overridden sitting does not count, the other does: ${m.f1}`);
      c.expect(ok?.split(":")[1] === tinjau?.split(":")[1], `F1: the two hand-ins' states are otherwise the same (no other tell): ${m.f1}`);
      harap(c, m, "f1_baris", "ok:false", "F1: the teacher's row carries no reason, reviewer or review");
      harap(c, m, "f2_tinjau", "ok:false|true", "F2: the learner's own read agrees (not counted) and says no reason, reviewer or review");
      harap(c, m, "f2_ok", "ok:true", "F2: the other learner's sitting counts");
      return c.verdict("executes daftar_pengerjaan and pengerjaan_saya: the overridden sitting is «not countable» to its teacher and to its learner, with no other tell and no reason");
    },
  },
  {
    id: "L134-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await baca(c, repoRoot);
      if (!m) return c.verdict("");
      c.expect(/RESULT_NOT_VISIBLE/.test(m.f4_guru_tinjau ?? "") && !/^ok:/.test(m.f4_guru_tinjau ?? ""), `F4: the teacher asks the overridden sitting's result chain: ${m.f4_guru_tinjau}`);
      harap(c, m, "f4_guru_ok", "ok:true", "F4: the teacher reads the other sitting's chain");
      harap(c, m, "f4_kadep", "ok:true", "F4: the reviewer (the Kepala departemen) reads the overridden sitting's chain");
      return c.verdict("executes riwayat_hasil_sesi: refused RESULT_NOT_VISIBLE to the teacher for the overridden sitting, answered for the other and for the reviewer");
    },
  },
  {
    id: "L134-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await baca(c, repoRoot);
      if (!m) return c.verdict("");
      const [guru, mentah, sisih] = [m.f14_guru, m.f14_mentah, m.f14_disisihkan].map((x) => Number((x ?? "").replace(/^ok:/, "")));
      c.expect(sisih === 1 && mentah >= 2, `the fixture: ${mentah} raw hand-ins, ${sisih} overridden`);
      c.expect(guru === mentah - sisih, `F14: the teacher's «sittings» ${guru} = raw ${mentah} less overridden ${sisih}`);
      return c.verdict("executes teacher_question_evidence: the teacher's counts skip the overridden sitting (raw hand-ins less the overridden)");
    },
  },
  {
    id: "L134-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = await baca(c, repoRoot);
      if (!m) return c.verdict("");
      harap(c, m, "tanam_alasan", "ok:false", "plant 1, a teacher-facing read that carries the reason: caught (its output names the review)");
      harap(c, m, "tanam_tabel", "ok:1", "plant 2, the override table opened to every signed-in reader: caught (the teacher reads the record)");
      harap(c, m, "tanam_baca", "ok:1/1", "plant 3, assessment_result_readable without the override check: caught (the teacher reads the result row)");
      return c.verdict("executes three plants in the rolled-back world, each undone: a read carrying the reason, the override table opened, the readable check without the override: each caught");
    },
  },
];
