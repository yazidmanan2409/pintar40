/**
 * P1 · least privilege on the DIRECT read of per-learner evidence: `presented_items` and `responses` (migration 20270202100000; owner direction of
 * 14 Dec; READ-ACCESS-UNIT-PROPOSAL.md accepted by Sharon with nine conditions; her evidence requirements 4 and 9).
 *
 * Scenarios over the C1W harness (the cycle school), each ROLLED BACK. People: the sitting's learner (`m1`), another learner (`m2`, with a sitting
 * of their own), a signed-in learner with no sitting (`m3`), a teacher, a dean, the school's admin, the head of the department over the class
 * (`kadep`), the head of a SIBLING department (`hodlain`), a head of another school (`bkadep`), another school's admin (`lain`), a head whose
 * appointment EXPIRED (`kaexp`), a head whose appointment was REVOKED (`kadep2`), the platform administrator (`sys`); plus the anonymous role and
 * the service role. Every cell is a DIRECT select with that role's own claims (a read through a function is not evidence about the table).
 *
 *   P1-D01  the matrix on an ACADEMIC sitting, both tables: only the sitting's own learner reads its rows (and the service role, unchanged);
 *           the head over the class and the platform administrator, who read them before, now read none; every other cell is none; the
 *           anonymous role is refused by privilege (42501). Positive and negative cells are both asserted. RED before the migration.
 *   P1-D02  the same on a PROFESSIONAL-LEARNING sitting (the course's learning context flipped): the learner and the platform administrator
 *           read, every other role does not: the professional arm and the learner's own evidence are shown UNCHANGED.
 *   P1-D03  the exceptional path, `jawaban_untuk_pemeriksaan` (requirement 9): allowed to a head over the class, the school's admin and the platform
 *           administrator with an undecided observation and a reason of 10 to 500 characters; refused without the observation, with a reason of 9 or
 *           501 characters, to a teacher, a dean, a learner, the sibling's head, a head of another school, another school's admin; refused on a
 *           professional-learning sitting; the audit row carries who, what, why and when and NO learner content, and the refusals write none.
 *   P1-D04  the policies: exactly one on each table, a SELECT for authenticated alone, the SAME predicate (equal apart from the table's name), no
 *           capability asked at a node, both arms present; the table grants unchanged (authenticated SELECT only, anon none).
 *   P1-D05  plants, each seen against the changed code: arm 3 restored in either policy, the professional arm removed, the learner arm removed,
 *           the audit write removed from the exceptional path, its reason check removed.
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa } from "./c1w.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const JAWAB = "public.jawaban_untuk_pemeriksaan(uuid,text)";
const TABEL = ["presented_items", "responses"] as const;
const ORANG = ["m1", "m2", "m3", "guru", "dekan", "admin", "kadep", "hodlain", "bkadep", "lain", "kaexp", "kadep2", "sys"] as const;
const ALASAN = "an inquiry into this sitting";

/** the policy as it stood before P1 (arm 3 present), for the plants */
const ARM3 = (t: string) => `exists (select 1 from public.assessment_sessions s where s.id = ${t}.session_id and (s.person_id = public.current_person_id()
  or case when public.release_is_professional(s.plp_release_id) then public.is_system_admin()
          else coalesce(s.class_node_id, s.cohort_node_id) is not null
               and public.can_on_node('CAN_REVIEW_INTEGRITY', coalesce(s.class_node_id, s.cohort_node_id))
               and public.can_on_node('CAN_VIEW_LEARNER_RESULT', coalesce(s.class_node_id, s.cohort_node_id)) end))`;
const DUA_ARM = (t: string, arm1 = "s.person_id = public.current_person_id()", arm2 = "(public.release_is_professional(s.plp_release_id) and public.is_system_admin())") =>
  `exists (select 1 from public.assessment_sessions s where s.id = ${t}.session_id and (${arm1} or ${arm2}))`;
const ganti = (t: string, using: string) => [
  lakukan(null, `drop policy ${t}_select on public.${t}`),
  lakukan(null, `create policy ${t}_select on public.${t} for select to authenticated using (${using})`),
];

/** the world: the class sat (m1's sitting `s1`), a second learner sat too (`s2`), a sibling department, the heads */
function dunia(tambah: string[] = []): string[] {
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1'); perform pg_temp.c1_draf('d1');`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    `perform pg_temp.c1_murid('m2'); perform pg_temp.c1_duduk('m2', ${G("p1_pre")}, true, true, 's2');`,
    `perform pg_temp.c1_murid('m3');`,
    `perform set_config('c1.x_kelas', (select coalesce(s.class_node_id, s.cohort_node_id)::text from public.assessment_sessions s where s.id = ${G("s1")}), true);`,
    `perform set_config('c1.dept', (select n.parent_id::text from public.org_nodes n where n.id = ${G("x_kelas")}), true);`,
    lakukan(null, `with ins as (insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, n.kind, 'Jurusan P1 lain ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = current_setting('c1.dept')::uuid returning id) select set_config('c1.dept2', ins.id::text, true) from ins`),
    `perform pg_temp.c1_orang('hodlain', 'HEAD_OF_DEPARTMENT', ${G("dept2")});`,
    `perform pg_temp.c1_orang('dekan', 'DEAN', current_setting('c1.dept')::uuid);`,
    `perform pg_temp.c1_orang('kaexp', 'HEAD_OF_DEPARTMENT', current_setting('c1.dept')::uuid);`,
    // a head whose appointment EXPIRED a day ago, and one whose appointment was REVOKED
    paksa(`update public.role_assignments set valid_from = now() - interval '3 days', valid_until = now() - interval '1 day' where person_id = ${G("p_kaexp")} and role = 'HEAD_OF_DEPARTMENT'`),
    paksa(`update public.role_assignments set revoked_at = now() where person_id = ${G("p_kadep2")} and role = 'HEAD_OF_DEPARTMENT'`),
    // one observation on m1's sitting, still undecided (the exceptional path's case)
    paksa(`insert into public.integrity_signals (session_id, institution_id, category) select s.id, s.institution_id, 'NAVIGATION' from public.assessment_sessions s where s.id = ${G("s1")}`),
    // a probe that switches to the anonymous or the service role inside the step and always comes back to the owner
    lakukan(null, `create function pg_temp.p1_as(p_role text, p_sql text) returns text language plpgsql as $f$
      declare v text;
      begin
        reset role; perform set_config('request.jwt.claims', json_build_object('role', p_role)::text, true);
        if p_role = 'anon' then set local role anon; elsif p_role = 'service_role' then set local role service_role; end if;
        execute p_sql into v;
        reset role; perform set_config('request.jwt.claims', '', true);
        return v;
      exception when others then
        reset role; perform set_config('request.jwt.claims', '', true);
        return 'ERR:' || sqlstate;
      end $f$`),
    ...tambah,
  ];
}
const memo = new Map<string, Record<string, string> | null>();
function lari(c: Checks, repoRoot: string, kunci: string, badan: () => string[]): Record<string, string> | null {
  if (memo.has(kunci)) {
    if (memo.get(kunci) === null) c.expect(false, `the scenario «${kunci}» could not run (its first reader says why)`);
    return memo.get(kunci)!;
  }
  const m = jalankan(c, repoRoot, badan());
  memo.set(kunci, m);
  return m;
}
const hitung = (t: string) => `select count(*)::text from public.${t} where session_id = ${G("s1")}`;

/** every cell: a direct select, with that role's own claims, of the rows of m1's sitting */
function matriks(p = ""): string[] {
  const out: string[] = [];
  for (const t of TABEL) {
    out.push(langkah(`${p}n_${t}`, null, hitung(t)));
    for (const o of ORANG) out.push(langkah(`${p}${o}_${t}`, o, hitung(t)));
    out.push(langkah(`${p}anon_${t}`, null, `select pg_temp.p1_as('anon', ${lit(hitung(t))})`));
    out.push(langkah(`${p}service_${t}`, null, `select pg_temp.p1_as('service_role', ${lit(hitung(t))})`));
  }
  return out;
}
/** the expected answer of every cell: who reads the rows; everyone else reads none; the anonymous role is refused by privilege */
function salah(m: Record<string, string>, p: string, membaca: string[]): string[] {
  const out: string[] = [];
  for (const t of TABEL) {
    const n = (m[`${p}n_${t}`] ?? "").replace(/^ok:/, "");
    if (!(Number(n) > 0)) out.push(`${t}: the sitting has no rows (${m[`${p}n_${t}`]}): the matrix would prove nothing`);
    for (const o of [...ORANG, "service"] as string[]) {
      const dapat = m[`${p}${o}_${t}`];
      const harap = membaca.includes(o) ? `ok:${n}` : "ok:0";
      if (dapat !== harap) out.push(`${o} reading ${t}: read ${dapat}; expected ${harap}`);
    }
    if (m[`${p}anon_${t}`] !== "ok:ERR:42501") out.push(`the anonymous role reading ${t}: read ${m[`${p}anon_${t}`]}; expected ok:ERR:42501`);
  }
  return out;
}

/** the probes of the exceptional path and of the policies' structure */
function probeJawab(): string[] {
  const panggil = (k: string, siapa: string | null, sesi: string, alasan: string) =>
    langkah(k, siapa, `select count(*)::text from public.jawaban_untuk_pemeriksaan(${sesi}, ${lit(alasan)})`);
  const s1 = G("s1"), s2 = G("s2");
  return [
    langkah("n_pi", null, hitung("presented_items")),
    // refused first (these write no audit row)
    panggil("j_guru", "guru", s1, ALASAN), panggil("j_dekan", "dekan", s1, ALASAN), panggil("j_m1", "m1", s1, ALASAN), panggil("j_hodlain", "hodlain", s1, ALASAN),
    panggil("j_bkadep", "bkadep", s1, ALASAN), panggil("j_lain", "lain", s1, ALASAN),
    panggil("j_tanpa_kasus", "kadep", s2, ALASAN),                     // a sitting with no undecided observation
    panggil("j_alasan_9", "kadep", s1, "x".repeat(9)), panggil("j_alasan_501", "kadep", s1, "x".repeat(501)), panggil("j_alasan_kosong", "kadep", s1, ""),
    langkah("audit_sesudah_tolak", null, `select count(*)::text from public.audit_log where action = 'integrity.answers_opened' and target_id = ${s1}::text`),
    // allowed: each with its own audit row
    panggil("j_kadep", "kadep", s1, ALASAN), panggil("j_admin", "admin", s1, ALASAN), panggil("j_sys", "sys", s1, ALASAN),
    panggil("j_alasan_10", "kadep", s1, "x".repeat(10)), panggil("j_alasan_500", "kadep", s1, "x".repeat(500)),
    langkah("audit_kadep", null, `select count(*)::text from public.audit_log where action = 'integrity.answers_opened' and target_id = ${s1}::text and actor_person_id = ${G("p_kadep")}`),
    langkah("audit_semua", null, `select count(*)::text from public.audit_log where action = 'integrity.answers_opened' and target_id = ${s1}::text`),
    langkah("audit_bentuk", null, `select string_agg(distinct k, ',' order by k) from public.audit_log a, jsonb_object_keys(a.summary) k where a.action = 'integrity.answers_opened' and a.target_id = ${s1}::text`),
    langkah("audit_alasan", null, `select count(*)::text from public.audit_log where action = 'integrity.answers_opened' and target_id = ${s1}::text and actor_person_id = ${G("p_kadep")} and summary ->> 'reason' = ${lit(ALASAN)}`),
    langkah("audit_baru", null, `select count(*)::text from public.audit_log where action = 'integrity.answers_opened' and target_id = ${s1}::text and at > now() - interval '5 minutes' and institution_id is not null and target_table = 'assessment_sessions'`),
    langkah("audit_isi", null, `select count(*)::text from public.audit_log a where a.action = 'integrity.answers_opened' and a.target_id = ${s1}::text and (a.summary::text like '%pilihan%' or a.summary::text like '%value%' or a.summary::text like '%jawaban%')`),
  ];
}
const DASAR = () => dunia(matriks());
const PD = () => dunia([paksa(`update public.courses set learning_context = 'PROFESSIONAL_DEVELOPMENT' where id = ${G("p1")}`), ...matriks("pd_"),
  // the exceptional path on a professional-learning sitting: refused even to the platform administrator
  langkah("pd_jawab_sys", "sys", `select count(*)::text from public.jawaban_untuk_pemeriksaan(${G("s1")}, ${lit(ALASAN)})`)]);
const JAWABAN = () => dunia(probeJawab());
const STRUKTUR = () => dunia([
  langkah("pol_qual_pi", null, `select p.qual from pg_policies p where p.schemaname = 'public' and p.tablename = 'presented_items'`),
  langkah("pol_qual_re", null, `select p.qual from pg_policies p where p.schemaname = 'public' and p.tablename = 'responses'`),
  langkah("pol_hitung", null, `select string_agg(p.tablename || ':' || p.policyname || ':' || p.cmd || ':' || p.roles::text, ',' order by p.tablename) from pg_policies p where p.schemaname = 'public' and p.tablename in ('presented_items', 'responses')`),
  langkah("hibah", null, `select string_agg(t || '=' || has_table_privilege('authenticated', 'public.' || t, 'SELECT')::text || has_table_privilege('authenticated', 'public.' || t, 'INSERT')::text || has_table_privilege('authenticated', 'public.' || t, 'UPDATE')::text
        || has_table_privilege('authenticated', 'public.' || t, 'DELETE')::text || has_table_privilege('anon', 'public.' || t, 'SELECT')::text || exists (select 1 from pg_class c, aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a where c.oid = ('public.' || t)::regclass and a.grantee = 0)::text, ',' order by t)
        from unnest(array['presented_items', 'responses']) t`),
  langkah("pks", null, `select string_agg(t || '=' || (select c.relrowsecurity::text from pg_class c where c.oid = ('public.' || t)::regclass), ',' order by t) from unnest(array['presented_items', 'responses']) t`),
]);

const sampai = (v: string | undefined) => (v ?? "").replace(/^ok:/, "");

export const p1DbTests: SelfTest[] = [
  {
    id: "P1-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", DASAR);
      if (!m) return c.verdict("");
      // only the sitting's own learner reads the rows of the sitting (and the service role, which bypasses row security, unchanged)
      for (const msg of salah(m, "", ["m1", "service"])) c.expect(false, msg);
      return c.verdict("on an academic sitting, by a DIRECT select with each role's own claims, on both tables: the sitting's own learner reads the rows (and the service role, unchanged); the head over the class and the platform "
        + "administrator, who read them before, read none; another learner, a signed-in learner with no sitting, a teacher, a dean, the school's admin, the sibling department's head, a head of another school, another school's admin, a head whose "
        + "appointment expired and one whose appointment was revoked all read none; the anonymous role is refused by privilege (42501); every table has rows to read");
    },
  },
  {
    id: "P1-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "pd", PD);
      if (!m) return c.verdict("");
      for (const msg of salah(m, "pd_", ["m1", "sys", "service"])) c.expect(false, msg);
      return c.verdict("on a PROFESSIONAL-LEARNING sitting the arms are unchanged: the sitting's own learner and the platform administrator read the rows of both tables (and the service role); no head, teacher, dean, admin of this or another "
        + "school, other learner or expired or revoked appointment does; the anonymous role is refused");
    },
  },
  {
    id: "P1-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "jawab", JAWABAN);
      const pd = lari(c, repoRoot, "pd", PD);
      if (!m || !pd) return c.verdict("");
      const n = sampai(m.n_pi);
      c.expect(Number(n) > 0, "the sitting has presented items");
      const TOLAK = "42501:INVESTIGATION_NOT_ALLOWED";
      for (const [k, w] of [["j_guru", "a teacher"], ["j_dekan", "a dean"], ["j_m1", "a learner"], ["j_hodlain", "the sibling department's head"], ["j_bkadep", "a head of another school"], ["j_lain", "another school's admin"]])
        c.expect(m[k] === TOLAK, `${w} opening the answers: read ${m[k]}; expected ${TOLAK}`);
      c.expect(m.j_tanpa_kasus === "42501:INVESTIGATION_NO_CASE", `a sitting with no undecided observation: read ${m.j_tanpa_kasus}`);
      for (const k of ["j_alasan_9", "j_alasan_501", "j_alasan_kosong"]) c.expect(m[k] === "22023:INVESTIGATION_REASON", `${k}: read ${m[k]}; expected 22023:INVESTIGATION_REASON`);
      c.expect(sampai(m.audit_sesudah_tolak) === "0", `the refusals wrote ${sampai(m.audit_sesudah_tolak)} audit row(s); expected none`);
      for (const [k, w] of [["j_kadep", "the head over the class"], ["j_admin", "the school's admin"], ["j_sys", "the platform administrator"], ["j_alasan_10", "a reason of exactly 10"], ["j_alasan_500", "a reason of exactly 500"]])
        c.expect(m[k] === `ok:${n}`, `${w} opening the answers: read ${m[k]}; expected the ${n} rows of the sitting`);
      c.expect(sampai(m.audit_semua) === "5", `${sampai(m.audit_semua)} audit row(s) for the five allowed openings; expected 5`);
      c.expect(sampai(m.audit_kadep) === "3", `the head's openings wrote ${sampai(m.audit_kadep)} audit row(s) under their own person; expected 3`);
      c.expect(sampai(m.audit_alasan) === "1", `${sampai(m.audit_alasan)} audit row(s) of the head carry the stated reason; expected 1`);
      c.expect(sampai(m.audit_baru) === sampai(m.audit_semua) && sampai(m.audit_semua) !== "0", `the audit rows are not all recent, on the sitting's school and table: ${sampai(m.audit_baru)} of ${sampai(m.audit_semua)}`);
      c.expect(sampai(m.audit_bentuk) === "actor_role,reason,signals", `the audit summary's keys are ${sampai(m.audit_bentuk)}; expected exactly actor_role (the caller's role), reason and signals (ids)`);
      c.expect(sampai(m.audit_isi) === "0", `${sampai(m.audit_isi)} audit row(s) carry a learner's answer content; expected none`);
      c.expect(pd.pd_jawab_sys === TOLAK, `the platform administrator opening a professional-learning sitting: read ${pd.pd_jawab_sys}; expected ${TOLAK}`);
      return c.verdict("the exceptional path stands as the owner's model: a head over the class, the school's admin and the platform administrator open the answers of a sitting WITH an undecided observation and a stated reason of 10 to 500 characters, "
        + "each opening writes an audit row of who (their own person), what (the sitting and the action), why (the reason) and when, whose summary holds exactly the caller's role, the reason and the signal ids and no learner content; a teacher, a dean, a learner, the "
        + "sibling department's head, a head of another school and another school's admin are refused; a sitting with no undecided observation, a reason of 9, 501 or no characters and a professional-learning sitting are refused; the refusals write no audit row");
    },
  },
  {
    id: "P1-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "struktur", STRUKTUR);
      if (!m) return c.verdict("");
      const a = sampai(m.pol_qual_pi), b = sampai(m.pol_qual_re);
      c.expect(a.length > 0 && b.length > 0, "both policies have a text");
      c.expect(a.split("presented_items").join("T") === b.split("responses").join("T"), `the two policies are not ONE predicate (equal apart from the table's name):\n  ${a}\n  ${b}`);
      c.expect(!/can_on_node|CAN_REVIEW_INTEGRITY|CAN_VIEW_LEARNER_RESULT/i.test(a + b), "a policy still asks a capability at a node");
      c.expect(a.includes("current_person_id()") && a.includes("is_system_admin()") && a.includes("release_is_professional("), "a policy lost the learner arm or the professional-learning arm");
      c.expect(sampai(m.pol_hitung) === "presented_items:presented_items_select:SELECT:{authenticated},responses:responses_select:SELECT:{authenticated}", `the policies are ${sampai(m.pol_hitung)}; expected one SELECT policy for authenticated on each table`);
      c.expect(sampai(m.hibah) === "presented_items=truefalsefalsefalsefalsefalse,responses=truefalsefalsefalsefalsefalse", `the table grants are ${sampai(m.hibah)}; expected authenticated SELECT only, anon and PUBLIC nothing`);
      c.expect(sampai(m.pks) === "presented_items=true,responses=true", `row security: ${sampai(m.pks)}`);
      return c.verdict("exactly one SELECT policy for authenticated on each table; the two are ONE predicate (equal apart from the table's name); neither asks a capability at a node; both keep the learner arm and the professional-learning arm; "
        + "the table grants are as before (authenticated SELECT only, anon and PUBLIC nothing); row security stays on");
    },
  },
  {
    id: "P1-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const base = lari(c, repoRoot, "dasar", DASAR);
      const pd0 = lari(c, repoRoot, "pd", PD);
      if (!base || !pd0) return c.verdict("");
      c.expect(salah(base, "", ["m1", "service"]).length === 0 && salah(pd0, "pd_", ["m1", "sys", "service"]).length === 0, "the unplanted matrices are not clean: the plants prove nothing");
      const kena = (m: Record<string, string> | null, p: string, membaca: string[], sebut: RegExp) => {
        if (!m) return false;
        const s = salah(m, p, membaca);
        return s.length > 0 && s.some((x) => sebut.test(x));
      };
      // PLANT 1: arm 3 restored in presented_items_select: the head and the platform administrator read that table again
      const p1 = lari(c, repoRoot, "tanam1", () => dunia([...ganti("presented_items", ARM3("presented_items")), ...matriks()]));
      c.expect(kena(p1, "", ["m1", "service"], /kadep reading presented_items/) && kena(p1, "", ["m1", "service"], /sys reading presented_items/), "plant 1 (arm 3 restored in presented_items_select) was not seen by the matrix");
      // PLANT 2: arm 3 restored in responses_select
      const p2 = lari(c, repoRoot, "tanam2", () => dunia([...ganti("responses", ARM3("responses")), ...matriks()]));
      c.expect(kena(p2, "", ["m1", "service"], /kadep reading responses/) && kena(p2, "", ["m1", "service"], /sys reading responses/), "plant 2 (arm 3 restored in responses_select) was not seen by the matrix");
      // PLANT 3: the professional-learning arm removed from both: the platform administrator no longer reads a professional sitting
      const p3 = lari(c, repoRoot, "tanam3", () => dunia([...ganti("presented_items", DUA_ARM("presented_items", undefined, "false")), ...ganti("responses", DUA_ARM("responses", undefined, "false")),
        paksa(`update public.courses set learning_context = 'PROFESSIONAL_DEVELOPMENT' where id = ${G("p1")}`), ...matriks("pd_")]));
      c.expect(kena(p3, "pd_", ["m1", "sys", "service"], /sys reading presented_items/) && kena(p3, "pd_", ["m1", "sys", "service"], /sys reading responses/), "plant 3 (the professional-learning arm removed) was not seen by the matrix");
      // PLANT 4: the learner's own arm removed from responses: the learner no longer reads their own answers
      const p4 = lari(c, repoRoot, "tanam4", () => dunia([...ganti("responses", DUA_ARM("responses", "false")), ...matriks()]));
      c.expect(kena(p4, "", ["m1", "service"], /m1 reading responses/), "plant 4 (the learner arm removed) was not seen by the matrix");
      // PLANT 5: the audit write removed from the exceptional path
      const p5 = lari(c, repoRoot, "tanam5", () => dunia([tanam(JAWAB, "perform public.audit_write(", "perform 1 where false and public.audit_write("), ...probeJawab()]));
      c.expect(p5 !== null && sampai(p5.audit_semua) !== "5", `plant 5 (the audit write removed) was not seen: ${p5 ? sampai(p5.audit_semua) : "no run"} audit rows`);
      // PLANT 6: the reason check removed from the exceptional path
      const p6 = lari(c, repoRoot, "tanam6", () => dunia([tanam(JAWAB, "if length(v_alasan) < 10 or length(v_alasan) > 500 then", "if false then"), ...probeJawab()]));
      c.expect(p6 !== null && p6.j_alasan_9 !== "22023:INVESTIGATION_REASON", `plant 6 (the reason check removed) was not seen: ${p6?.j_alasan_9}`);
      // PLANT 7: the two policies drift apart (a second, different predicate on one table): the structure test sees it
      const p7 = lari(c, repoRoot, "tanam7", () => dunia([...ganti("responses", DUA_ARM("responses", "s.person_id = public.current_person_id() or s.institution_id is not null")),
        langkah("pol_qual_pi", null, `select p.qual from pg_policies p where p.schemaname = 'public' and p.tablename = 'presented_items'`),
        langkah("pol_qual_re", null, `select p.qual from pg_policies p where p.schemaname = 'public' and p.tablename = 'responses'`)]));
      c.expect(p7 !== null && sampai(p7.pol_qual_pi).split("presented_items").join("T") !== sampai(p7.pol_qual_re).split("responses").join("T"), "plant 7 (the two policies drifting apart) was not seen");
      return c.verdict("each plant is seen against the changed code: arm 3 restored in presented_items_select, and in responses_select (the head and the platform administrator read again); the professional-learning arm removed (the platform "
        + "administrator no longer reads a professional sitting); the learner arm removed (the learner no longer reads their own answers); the audit write removed from the exceptional path; its reason check removed; and a second, different predicate "
        + "on one table (the two policies no longer one predicate)");
    },
  },
];
