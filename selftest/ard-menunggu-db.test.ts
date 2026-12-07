/**
 * AR-79 · AR-D, «Menunggu Anda» (C-4; L-45, L-58, L-69; Sharon's D-1 to D-6 in ARD-DESIGN.md §8): menunggu_saya() as
 * each reader, executed against the migrations, each case rolled back, on the human_evaluation seed (SD Cendekia
 * Nusantara: peraga-guru of 5A, peraga-kaprodi of Matematika, peraga-admin, and her learner's certifying Uji Penguasaan).
 *
 *   ARD-D01  the counts, one case per kind and per reader (the answer is «jenis=n,…», empty when nothing waits):
 *            lepas      a held sitting (frozen by a suspension that was lifted): its teacher 1; not a teacher of another
 *                       school, not the learner; NOT while the learner's account is suspended (D-3); NOT a professional
 *                       learning sitting (D-1); NOT once resumed
 *            lanjut     a continue request on an open Uji Penguasaan: its teacher 1; not another school's teacher; NOT once
 *                       the teacher has allowed it (an unused permission in force); NOT on a sitting that needs none
 *            ulang      a pending extra-attempt request: the head of department 1; NOT the requester (the teacher), NOT a
 *                       head of department whose own request it is (D-3), NOT once the learner has a pass in force (L-166)
 *            keputusan  a management decision waiting: the head of department 1; NOT one it referred itself (the Pim-A
 *                       over-count), NOT a decided one, NOT the teacher
 *            koreksi    a pending key correction: the second person 1; NOT its proposer, NOT the teacher
 *            integritas an integrity observation: its reviewer 1; NOT the teacher (no capability)
 *   ARD-D02  the shape (D-4): exactly (jenis text, n integer, tertua timestamptz, lingkup text); no person parameter;
 *            executable by authenticated only (ADR-0021); ONE client_rpc_registry row (STAFF); the school named in
 *            `lingkup` is one the reader holds a role in, and no row has n = 0
 *   ARD-D03  D-1: the counts of lepas and lanjut equal the rows daftar_pengerjaan lists the same reader (FROZEN and its
 *            murid_aktif; OPEN with lanjut_diminta_pada and no permission in force)
 *   Plants (D-5), each caught by the cases above: lepas without the suspension check; lanjut without the sitting's place;
 *   ulang without the requester's exclusion; keputusan without the own-referral exclusion; koreksi without the proposer's
 *   exclusion; integritas without the capability check.
 */
import { Checks, type SelfTest } from "./lib";
import { lit, psql } from "./bob26.test";
import { S, SISWA, GAGAL } from "./arc-l166-db.test";

export const GURU = "peraga-guru@evaluasi.pintar.test";
export const KAPRODI = "peraga-kaprodi@evaluasi.pintar.test";
export const ADMIN = "peraga-admin@evaluasi.pintar.test";
/** a teacher of another school: she holds nothing at SD Cendekia */
export const PLATFORM = "sysadmin@synthetic.pintar.test";
export const GURU_LAIN = "alpha-guru@synthetic.pintar.test";

const ORANG = (email: string) => `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(email)})`;
const SESI = `(select s from t_s)`;
/** the learner's certifying sitting, made an open one (the case is rolled back) */
const BUKA = `update public.assessment_sessions set status = 'IN_PROGRESS', finalized_at = null, submitted_at = null where id = ${SESI};`;
/** held by a suspension that has since been lifted: the release is the class's teacher's decision */
const TAHAN = `update public.assessment_sessions set frozen_at = now(), frozen_cause = 'ACCOUNT_SUSPENDED', frozen_remaining_seconds = 600 where id = ${SESI};`;
const LEPAS_SUDAH = `update public.assessment_sessions set frozen_at = now() - interval '1 hour', frozen_cause = 'ACCOUNT_SUSPENDED', frozen_remaining_seconds = 600,
  unfrozen_at = now(), unfrozen_by_person_id = ${ORANG(GURU)} where id = ${SESI};`;
const DITANGGUHKAN = `insert into public.person_suspensions (person_id, category, started_by, started_at)
  select s.person_id, 'ADMINISTRATIVE', ${ORANG(ADMIN)}, now() from public.assessment_sessions s where s.id = ${SESI};`;
/** a professional-learning sitting (the course of the sitting's release is a professional one) */
const PROFESIONAL = `update public.courses set learning_context = 'PROFESSIONAL_DEVELOPMENT'
  where id = (select r.course_id from public.plp_releases r where r.id = (select plp_release_id from public.assessment_sessions where id = ${SESI}));`;
const MINTA = `update public.assessment_sessions set lanjut_diminta_pada = now() where id = ${SESI};`;
const IZIN_LANJUT = `insert into public.pengerjaan_izin_lanjut (session_id, person_id, diizinkan_oleh, alasan, berlaku_sampai)
  select s.id, s.person_id, ${ORANG(GURU)}, 'ARD-D01 izin (uji)', now() + interval '10 minutes' from public.assessment_sessions s where s.id = ${SESI};`;
const BUKAN_PENGUASAAN = `update public.assessment_sessions set mode = 'PRE_TEST' where id = ${SESI};`;
const ULANG = (oleh: string) => `insert into public.attempt_requests (institution_id, person_id, assessment_assignment_id, session_id, requested_by_person_id, reason, status)
  select s.institution_id, s.person_id, s.assessment_assignment_id, s.id, ${ORANG(oleh)}, 'ARD-D01 permintaan (uji)', 'PENDING' from public.assessment_sessions s where s.id = ${SESI};`;
const KEPUTUSAN = (keluarga: string, oleh: string, keadaan = "AWAITING_REVIEW") => `insert into public.management_decisions
  (family, institution_id, scope_node_id, subject_person_id, source_table, source_id, state, raised_by_person_id, outcome, decided_at, decided_by_person_id, decision_note)
  select '${keluarga}', s.institution_id, s.class_node_id, s.person_id, 'integrity_signals', gen_random_uuid(), '${keadaan}', ${ORANG(oleh)},
         ${keadaan === "DECIDED" ? "'NO_FURTHER_ACTION'" : "null"}, ${keadaan === "DECIDED" ? "now()" : "null"},
         ${keadaan === "DECIDED" ? ORANG(KAPRODI) : "null"}, ${keadaan === "DECIDED" ? "'ARD-D01 (uji)'" : "null"}
    from public.assessment_sessions s where s.id = ${SESI};`;
const KOREKSI = (oleh: string) => `insert into public.key_corrections
  (institution_id, line_root_course_id, asked_item_id, item_id, course_id, release_id, question_digest, key_before, key_after, reason, proposed_by_person_id, status)
  select s.institution_id, gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), 'ARD-D01', array['A'], array['B'],
         'ARD-D01 koreksi (uji)', ${ORANG(oleh)}, 'PENDING' from public.assessment_sessions s where s.id = ${SESI};`;
const INTEGRITAS = `insert into public.integrity_signals (session_id, institution_id, category, observation)
  select s.id, s.institution_id, 'RECONNECT', '{}'::jsonb from public.assessment_sessions s where s.id = ${SESI};`;

type Kasus = { sql: string; baca: Array<[string, string]> };
/** [reader, the answer as «jenis=n,…»]; the learner and another school's teacher always read nothing of a kind they do not own */
export const KASUS: Record<string, Kasus> = {
  nol: { sql: "", baca: [[GURU, ""], [KAPRODI, ""], [ADMIN, ""], [SISWA, ""]] },
  lepas: { sql: BUKA + TAHAN, baca: [[GURU, "lepas=1"], [GURU_LAIN, ""], [SISWA, ""]] },
  lepas_ditangguhkan: { sql: BUKA + TAHAN + DITANGGUHKAN, baca: [[GURU, ""]] },
  lepas_profesional: { sql: BUKA + TAHAN + PROFESIONAL, baca: [[GURU, ""], [PLATFORM, ""]] },
  lepas_dilepas: { sql: BUKA + LEPAS_SUDAH, baca: [[GURU, ""]] },
  lanjut: { sql: BUKA + MINTA, baca: [[GURU, "lanjut=1"], [GURU_LAIN, ""], [SISWA, ""]] },
  lanjut_diizinkan: { sql: BUKA + MINTA + IZIN_LANJUT, baca: [[GURU, ""]] },
  lanjut_tanpa_izin: { sql: BUKA + MINTA + BUKAN_PENGUASAAN, baca: [[GURU, ""]] },
  // the learner's pass is in force on the seed: a request then lapses (L-166); with the pass set aside it waits
  ulang: { sql: GAGAL + ULANG(GURU), baca: [[KAPRODI, "ulang=1"], [GURU, ""], [GURU_LAIN, ""], [SISWA, ""]] },
  ulang_sendiri: { sql: GAGAL + ULANG(KAPRODI), baca: [[KAPRODI, ""]] },
  ulang_lulus: { sql: ULANG(GURU), baca: [[KAPRODI, ""]] },
  keputusan: { sql: KEPUTUSAN("LEARNING_INTERVENTION", GURU), baca: [[KAPRODI, "keputusan=1"], [GURU, ""], [GURU_LAIN, ""]] },
  keputusan_rujukan_lain: { sql: KEPUTUSAN("INTEGRITY_REFERRAL", GURU), baca: [[KAPRODI, "keputusan=1"]] },
  keputusan_rujukan_sendiri: { sql: KEPUTUSAN("INTEGRITY_REFERRAL", KAPRODI), baca: [[KAPRODI, ""]] },
  keputusan_selesai: { sql: KEPUTUSAN("LEARNING_INTERVENTION", GURU, "DECIDED"), baca: [[KAPRODI, ""]] },
  koreksi: { sql: KOREKSI(ADMIN), baca: [[KAPRODI, "koreksi=1"], [ADMIN, ""], [GURU, ""], [GURU_LAIN, ""]] },
  integritas: { sql: INTEGRITAS, baca: [[KAPRODI, "integritas=1"], [GURU, ""], [GURU_LAIN, ""]] },
};

/** the answer of each reader in one case, rolled back (after an optional planted body) */
function jalankan(nama: string, tanam = ""): Record<string, string> | string {
  const k = KASUS[nama];
  try {
    const baca = k.baca.map(([p], i) => `select selftest.as_user(${lit(p)});
insert into t_hasil select ${i}, coalesce((select string_agg(m.jenis || '=' || m.n, ',' order by m.jenis) from public.menunggu_saya() m), '');`).join("\n");
    const out = psql(`begin;
${tanam}
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${k.sql}
set local session_replication_role = origin;
create temp table t_hasil (i int, v text) on commit drop;
grant select on t_s to authenticated; grant select, insert on t_hasil to authenticated;
${baca}
select 'H|' || string_agg(i || '=' || v, '#' order by i) from t_hasil;
rollback;`);
    const m = /^H\|(.*)$/m.exec(out);
    if (!m) return `no answer: ${out.slice(0, 160)}`;
    const o: Record<string, string> = {};
    for (const x of m[1].split("#")) o[k.baca[Number(x.slice(0, x.indexOf("=")))][0]] = x.slice(x.indexOf("=") + 1);
    return o;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** The faults of the cases as answered (empty: menunggu_saya holds). Exported for the plants. */
export function salahMenunggu(j: Record<string, Record<string, string> | string>): string[] {
  const f: string[] = [];
  for (const [nama, v] of Object.entries(j)) {
    if (typeof v === "string") { f.push(`${nama}: ${v}`); continue; }
    for (const [pembaca, harap] of KASUS[nama].baca) {
      // a reader may hold other kinds in the same case (the head of department reads the teacher's held sitting): only the
      // kind this case is about is judged, so a case names «jenis=n» or nothing for that kind
      const baca = nama === "nol" ? v[pembaca] : (v[pembaca] ?? "").split(",").filter((x) => x.startsWith(`${nama.split("_")[0]}=`)).join(",");
      if (baca !== harap) f.push(`${nama}: ${pembaca.split("@")[0]} reads «${baca}», expected «${harap}»`);
    }
  }
  return f;
}

/** D-1: the counts against the rows daftar_pengerjaan lists the same reader (answers «menunggu|daftar») */
function jalankanD03(nama: string, jenis: "lepas" | "lanjut"): string {
  const k = KASUS[nama];
  const baris = jenis === "lepas" ? `d.keadaan = 'FROZEN' and d.murid_aktif` : `d.keadaan = 'OPEN' and d.lanjut_diminta_pada is not null and d.izin_berlaku_sampai is null`;
  try {
    const out = psql(`begin;
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${k.sql}
set local session_replication_role = origin;
create temp table t_hasil (v text) on commit drop;
grant select on t_s to authenticated; grant select, insert on t_hasil to authenticated;
select selftest.as_user(${lit(GURU)});
insert into t_hasil select coalesce((select m.n from public.menunggu_saya() m where m.jenis = '${jenis}'), 0) || '|' ||
  (select count(*) from public.daftar_pengerjaan((select class_node_id from public.assessment_sessions where id = ${SESI}),
                                                 (select assessment_assignment_id from public.assessment_sessions where id = ${SESI})) d where ${baris});
select 'H|' || v from t_hasil;
rollback;`);
    return /^H\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/**
 * Sharon (02:55Z, Q1): A HELD SITTING OUTLIVES ITS WINDOW. The scheduled closer skips a frozen sitting
 * (pengerjaan_tutup_terjadwal), so a sitting held by a lifted suspension is still held, and still the teacher's to decide,
 * after the assignment's window has closed. Answers «the sitting's state / still held ; menunggu_saya lepas | the rows
 * daftar_pengerjaan lists FROZEN for the same teacher over that closed assignment».
 */
function jalankanD07(): string {
  try {
    const out = psql(`begin;
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${BUKA} ${TAHAN}
update public.assessment_assignments aa set status = 'CLOSED', closes_at = now() - interval '10 minutes'
  where aa.id = (select assessment_assignment_id from public.assessment_sessions where id = ${SESI});
update public.assessment_sessions set authoritative_deadline = now() - interval '5 minutes' where id = ${SESI};
set local session_replication_role = origin;
create temp table t_hasil (i int, v text) on commit drop;
grant select on t_s to authenticated; grant select, insert on t_hasil to authenticated;
select public.pengerjaan_tutup_terjadwal(5000);
insert into t_hasil select 0, (select s.status::text || '/' || (s.frozen_at is not null and s.unfrozen_at is null)::text
  from public.assessment_sessions s where s.id = ${SESI});
select selftest.as_user(${lit(GURU)});
insert into t_hasil select 1, coalesce((select m.n from public.menunggu_saya() m where m.jenis = 'lepas'), 0) || '|' ||
  (select count(*) from public.daftar_pengerjaan((select class_node_id from public.assessment_sessions where id = ${SESI}),
                                                 (select assessment_assignment_id from public.assessment_sessions where id = ${SESI})) d
    where d.keadaan = 'FROZEN' and d.murid_aktif);
select 'H|' || string_agg(v, ';' order by i) from t_hasil;
rollback;`);
    return /^H\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/**
 * Sharon (03:32Z, the mixed reader): THE COUNT IS BY AUTHORITY, THE PAGE'S LIST BY TEACHING APPOINTMENT. An administrator who also
 * teaches class X reads a sitting held in class Y (which they do not teach): menunggu_saya counts it, daftar_pengerjaan over Y lists
 * it for the same person, and they hold no teaching appointment on Y. The class X is made in the case (the seed has one class) and
 * rolled back. Answers «lepas count | rows daftar_pengerjaan lists FROZEN over Y | the administrator's teaching appointments on Y».
 * `tanam` is an optional planted function body (the plant narrows the count to the classes the reader teaches).
 */
function jalankanD08(tanam = ""): string {
  try {
    const out = psql(`begin;
${tanam}
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${BUKA} ${TAHAN}
create temp table t_x on commit drop as select gen_random_uuid() as id;
insert into public.org_nodes (id, institution_id, parent_id, kind, name, jalur, academic_period_id, is_active, learning_context)
  select (select id from t_x), y.institution_id, y.parent_id, 'CLASS', 'ARD-D08 kelas lain (uji)', y.jalur || (select id from t_x), y.academic_period_id, true, y.learning_context
    from public.org_nodes y where y.id = (select class_node_id from public.assessment_sessions where id = ${SESI});
insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until, granted_by)
  select ${ORANG(ADMIN)}, 'EDUCATOR', (select id from t_x), y.institution_id, now() - interval '1 day', now() + interval '30 days', ${ORANG(ADMIN)}
    from public.org_nodes y where y.id = (select class_node_id from public.assessment_sessions where id = ${SESI});
set local session_replication_role = origin;
create temp table t_hasil (v text) on commit drop;
grant select on t_s, t_x to authenticated; grant select, insert on t_hasil to authenticated;
select selftest.as_user(${lit(ADMIN)});
insert into t_hasil select coalesce((select m.n from public.menunggu_saya() m where m.jenis = 'lepas'), 0) || '|' ||
  (select count(*) from public.daftar_pengerjaan((select class_node_id from public.assessment_sessions where id = ${SESI}),
                                                 (select assessment_assignment_id from public.assessment_sessions where id = ${SESI})) d
    where d.keadaan = 'FROZEN' and d.murid_aktif) || '|' ||
  (select count(*) from public.role_assignments ra where ra.person_id = public.current_person_id() and ra.role = 'EDUCATOR' and ra.revoked_at is null
      and ra.scope_node_id = (select class_node_id from public.assessment_sessions where id = ${SESI}));
select 'H|' || v from t_hasil;
rollback;`);
    return /^H\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
  } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
}

/** The plants (D-5): each widens one kind's predicate; the case that guards it must then fail */
const TANAMAN: Array<{ nama: string; dari: RegExp; ke: string; kasus: string[] }> = [
  { nama: "lepas without the suspension check", dari: /\/\* ard:lepas-ditangguhkan \*\/[^\n]*\n/, ke: "", kasus: ["lepas_ditangguhkan"] },
  { nama: "lepas without the place (any teacher)", dari: /\/\* ard:lepas-tempat \*\/[^\n]*\n/, ke: "", kasus: ["lepas"] },
  { nama: "lepas counting a professional sitting", dari: /\/\* ard:lepas-profesional \*\/[^\n]*\n/, ke: "", kasus: ["lepas_profesional"] },
  { nama: "lanjut without the sitting's place", dari: /\/\* ard:lanjut-tempat \*\/[^\n]*\n/, ke: "", kasus: ["lanjut"] },
  { nama: "lanjut counted after the permission", dari: /\/\* ard:lanjut-izin \*\/[\s\S]*?\/\* ard:\/lanjut-izin \*\//, ke: "", kasus: ["lanjut_diizinkan"] },
  { nama: "ulang without the requester's exclusion", dari: /\/\* ard:ulang-peminta \*\/[^\n]*\n/, ke: "", kasus: ["ulang_sendiri"] },
  { nama: "ulang counted after a pass", dari: /\/\* ard:ulang-lulus \*\/[\s\S]*?\/\* ard:\/ulang-lulus \*\//, ke: "", kasus: ["ulang_lulus"] },
  { nama: "keputusan without the own-referral exclusion", dari: /\/\* ard:keputusan-rujukan \*\/[\s\S]*?\/\* ard:\/keputusan-rujukan \*\//, ke: "", kasus: ["keputusan_rujukan_sendiri"] },
  { nama: "koreksi without the proposer's exclusion", dari: /\/\* ard:koreksi-pengusul \*\/[^\n]*\n/, ke: "", kasus: ["koreksi"] },
  { nama: "integritas without the capability", dari: /\/\* ard:integritas-kemampuan \*\/[^\n]*\n/, ke: "", kasus: ["integritas"] },
];

/** the function as migrated, with one planted change, re-created in the case's own transaction (rolled back with it) */
function tanamDari(asli: string, t: (typeof TANAMAN)[number]): string | null {
  const ubah = asli.replace(t.dari, t.ke);
  return ubah === asli ? null : ubah;
}

export const ardMenungguDbTests: SelfTest[] = [
  {
    id: "ARD-D01",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const semua = () => Object.fromEntries(Object.keys(KASUS).map((k) => [k, jalankan(k)]));
      const j = semua();
      const f = salahMenunggu(j);
      c.expect(f.length === 0, f.join("; "));
      let asli = "";
      try { asli = psql(`select pg_get_functiondef('public.menunggu_saya()'::regprocedure)`); } catch { /* not migrated: the cases above say so */ }
      for (const t of TANAMAN) {
        const ubah = asli ? tanamDari(asli, t) : null;
        if (!c.expect(ubah !== null, `plant «${t.nama}» could not be made (the migration lacks its marker)`)) continue;
        const jj = { ...j, ...Object.fromEntries(t.kasus.map((k) => [k, jalankan(k, `${ubah};`)])) };
        c.expect(salahMenunggu(jj).length > 0, `plant «${t.nama}» passes the check (it proves nothing)`);
      }
      return c.verdict(`menunggu_saya as ${Object.keys(KASUS).length} cases, each reader's answer, rolled back; ${TANAMAN.length} plants caught`);
    },
  },
  {
    id: "ARD-D02",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const q = (sql: string) => { try { return psql(sql); } catch (e) { return `!! ${(e as Error).message}`; } };
      c.expect(q(`select pg_get_function_result('public.menunggu_saya()'::regprocedure)`) === "TABLE(jenis text, n integer, tertua timestamp with time zone, lingkup text)",
        `D-4: the columns are not exactly (jenis, n, tertua, lingkup): ${q(`select pg_get_function_result('public.menunggu_saya()'::regprocedure)`)}`);
      c.expect(q(`select pronargs from pg_proc where oid = 'public.menunggu_saya()'::regprocedure`) === "0", "D-2: menunggu_saya takes a parameter (no person, no school)");
      c.expect(q(`select has_function_privilege('authenticated', 'public.menunggu_saya()', 'execute')::text || has_function_privilege('anon', 'public.menunggu_saya()', 'execute')::text || has_function_privilege('service_role', 'public.menunggu_saya()', 'execute')::text`) === "truefalsefalse",
        "ADR-0021: executable by authenticated only");
      c.expect(q(`select p.prosecdef::text || p.provolatile::text from pg_proc p where p.oid = 'public.menunggu_saya()'::regprocedure`) === "trues",
        "SECURITY DEFINER and STABLE");
      c.expect(q(`select count(*) from public.client_rpc_registry where function_name = 'menunggu_saya' and exposure = 'STAFF'`) === "1", "D-6: exactly one STAFF registry row");
      // the school named in `lingkup` is one the reader holds a role in; no row says 0 (the head of department, with a decision waiting)
      const sql = `begin;
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${KASUS.keputusan.sql}
set local session_replication_role = origin;
create temp table t_hasil (v text) on commit drop;
grant select, insert on t_hasil to authenticated;
select selftest.as_user(${lit(KAPRODI)});
insert into t_hasil select string_agg(coalesce(m.lingkup, '-') || ':' || m.n, ',') from public.menunggu_saya() m;
select 'H|' || v from t_hasil;
rollback;`;
      const o = (() => { try { return /^H\|(.*)$/m.exec(psql(sql))?.[1] ?? ""; } catch (e) { return `!! ${(e as Error).message}`; } })();
      c.expect(/^SD Cendekia Nusantara \(sekolah peragaan\):1$/.test(o), `D-2: lingkup names the reader's own school, never another's: ${o}`);
      return c.verdict("the shape, the grants, the registry row and the school label, read from the catalogue");
    },
  },
  {
    id: "ARD-D03",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      for (const [nama, jenis, harap] of [
        ["lepas", "lepas", "1|1"], ["lepas_ditangguhkan", "lepas", "0|0"], ["lepas_dilepas", "lepas", "0|0"],
        ["lanjut", "lanjut", "1|1"], ["lanjut_diizinkan", "lanjut", "0|0"],
      ] as const) {
        const r = jalankanD03(nama, jenis);
        c.expect(r === harap, `D-1: «${nama}»: menunggu_saya ${jenis} | daftar_pengerjaan rows = ${r}, expected ${harap}`);
      }
      return c.verdict("lepas and lanjut equal the rows daftar_pengerjaan lists the same teacher, in five cases");
    },
  },
  {
    // Sharon (02:16Z, 2a): the count spans the schools where the caller holds authority, and ONLY those. Each school's count
    // applies that school's own authority predicate; a revoked or an expired assignment counts nothing; lingkup names a
    // school only where the caller holds authority; a plant that counts across all schools is caught.
    id: "ARD-D05",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const SD = "SD Cendekia Nusantara (sekolah peragaan)";
      // a decision waiting in another school (Alpha), in a node of Alpha, raised by Alpha's teacher
      const ALPHA = `(select ra.institution_id from public.role_assignments ra where ra.person_id = ${ORANG(GURU_LAIN)} and ra.role = 'EDUCATOR' and ra.revoked_at is null limit 1)`;
      const NODE = `(select ra.scope_node_id from public.role_assignments ra where ra.person_id = ${ORANG(GURU_LAIN)} and ra.role = 'EDUCATOR' and ra.revoked_at is null limit 1)`;
      const DI_ALPHA = `insert into public.management_decisions (family, institution_id, scope_node_id, subject_person_id, source_table, source_id, state, raised_by_person_id)
        select 'LEARNING_INTERVENTION', ${ALPHA}, ${NODE}, ${ORANG(GURU_LAIN)}, 'integrity_signals', gen_random_uuid(), 'AWAITING_REVIEW', ${ORANG(GURU_LAIN)};`;
      const PERAN_ALPHA = (akhir: string) => `insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until, revoked_at, granted_by)
        select ${ORANG(KAPRODI)}, 'HEAD_OF_DEPARTMENT', ${NODE}, ${ALPHA}, now() - interval '30 days', ${akhir === "kedaluwarsa" ? "now() - interval '1 day'" : "now() + interval '30 days'"},
               ${akhir === "dicabut" ? "now()" : "null"}, ${ORANG(ADMIN)};`;
      const SD_SATU = KEPUTUSAN("LEARNING_INTERVENTION", GURU);
      const KASUS5: Record<string, [string, string]> = {
        // authority in the first school only: the other school's decision is not counted, and the label is the first school
        sekolah_lain_tanpa_wewenang: [SD_SATU + DI_ALPHA, `keputusan=1@${SD}`],
        // authority in both schools, each by its own assignment: both counted, and no single school is named
        dua_sekolah_berwenang: [SD_SATU + DI_ALPHA + PERAN_ALPHA("aktif"), "keputusan=2@-"],
        // the assignment in the other school was revoked, or has expired: nothing from that school
        peran_dicabut: [SD_SATU + DI_ALPHA + PERAN_ALPHA("dicabut"), `keputusan=1@${SD}`],
        peran_kedaluwarsa: [SD_SATU + DI_ALPHA + PERAN_ALPHA("kedaluwarsa"), `keputusan=1@${SD}`],
      };
      const conS = (nama: string, tanam = "") => {
        const [sql] = KASUS5[nama];
        try {
          const out = psql(`begin;
${tanam}
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${sql}
set local session_replication_role = origin;
create temp table t_hasil (v text) on commit drop;
grant select on t_s to authenticated; grant select, insert on t_hasil to authenticated;
select selftest.as_user(${lit(KAPRODI)});
insert into t_hasil select coalesce((select string_agg(m.jenis || '=' || m.n || '@' || coalesce(m.lingkup, '-'), ',' order by m.jenis) from public.menunggu_saya() m where m.jenis = 'keputusan'), '');
select 'H|' || v from t_hasil;
rollback;`);
          return /^H\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
        } catch (e) { return `!! ${String((e as Error).message).slice(0, 220)}`; }
      };
      for (const nama of Object.keys(KASUS5)) {
        const o = conS(nama);
        c.expect(o === KASUS5[nama][1], `2a «${nama}»: the head of department reads «${o}», expected «${KASUS5[nama][1]}»`);
      }
      // the plant: the school's own authority predicate removed, so every school's decision counts
      let asli = "";
      try { asli = psql(`select pg_get_functiondef('public.menunggu_saya()'::regprocedure)`); } catch { /* not migrated */ }
      const tanam = asli.replace(/\/\* ard:keputusan-tempat \*\/[^\n]*\n/, "");
      if (c.expect(asli !== "" && tanam !== asli, "the plant «keputusan counted across all schools» could not be made (the migration lacks its marker)")) {
        const o = conS("sekolah_lain_tanpa_wewenang", `${tanam};`);
        c.expect(o !== KASUS5.sekolah_lain_tanpa_wewenang[1], `the plant «keputusan counted across all schools» passes the check (it proves nothing): ${o}`);
      }
      return c.verdict("menunggu_saya counts a school only where the caller holds authority: the other school's decision is not counted; both schools by two live assignments, with no single school named; a revoked or an expired assignment counts nothing; a plant that counts across all schools is caught");
    },
  },
  {
    // Sharon (02:16Z, 2b): each count is pinned to the underlying screen's own read: the same source rows, the professional
    // exclusion included. Answers «menunggu|screen» as the head of department, in each case rolled back.
    id: "ARD-D06",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const SD = `(select institution_id from public.assessment_sessions where id = ${SESI})`;
      const AKU = `(select current_person_id())`;
      // [case name, setup, kind, the screen's own count of the same rows, the count expected on both]
      const KASUS6: Array<[string, string, string, string, string]> = [
        ["ulang", GAGAL + ULANG(GURU), "ulang",
          `(select count(*) from public.percobaan_antrean(${SD}) q where q.diminta_oleh is distinct from ${AKU})`, "1"],
        ["ulang_sendiri", GAGAL + ULANG(KAPRODI), "ulang",
          `(select count(*) from public.percobaan_antrean(${SD}) q where q.diminta_oleh is distinct from ${AKU})`, "0"],
        ["keputusan", KEPUTUSAN("LEARNING_INTERVENTION", GURU) + KEPUTUSAN("INTEGRITY_REFERRAL", KAPRODI), "keputusan",
          `(select count(*) from public.management_decisions d where d.state <> 'DECIDED' and not (d.family = 'INTEGRITY_REFERRAL' and d.raised_by_person_id = ${AKU}))`, "1"],
        ["koreksi", KOREKSI(ADMIN), "koreksi",
          `(select count(*) from jsonb_array_elements(public.koreksi_kunci_antrean(${SD})) k where not (k->>'milik_sendiri')::boolean)`, "1"],
        ["integritas", INTEGRITAS, "integritas",
          `(select count(*) from public.integrity_signals_awaiting_review())`, "1"],
        ["integritas_profesional", INTEGRITAS + PROFESIONAL, "integritas",
          `(select count(*) from public.integrity_signals_awaiting_review())`, "0"],
      ];
      for (const [nama, sql, jenis, layar, harap] of KASUS6) {
        let o: string;
        try {
          const out = psql(`begin;
create temp table t_s on commit drop as select ${S} as s;
set local session_replication_role = replica;
${sql}
set local session_replication_role = origin;
create temp table t_hasil (v text) on commit drop;
grant select on t_s to authenticated; grant select, insert on t_hasil to authenticated;
select selftest.as_user(${lit(KAPRODI)});
insert into t_hasil select coalesce((select m.n from public.menunggu_saya() m where m.jenis = '${jenis}'), 0) || '|' || ${layar};
select 'H|' || v from t_hasil;
rollback;`);
          o = /^H\|(.*)$/m.exec(out)?.[1] ?? `no answer: ${out.slice(0, 160)}`;
        } catch (e) { o = `!! ${String((e as Error).message).slice(0, 220)}`; }
        c.expect(o === `${harap}|${harap}`, `2b «${nama}»: menunggu_saya ${jenis} | the screen's own rows = ${o}, expected ${harap}|${harap}`);
      }
      // the body asks, it does not restate (Sharon 2c, 2d): the deadline through pengerjaan_tenggat_efektif and no arithmetic of
      // its own; the correction through koreksi_penegas; the registry note names each kind's own predicate
      let isi = "", catatan = "";
      try {
        isi = psql(`select prosrc from pg_proc where oid = 'public.menunggu_saya()'::regprocedure`).replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ");
        catatan = psql(`select note from public.client_rpc_registry where function_name = 'menunggu_saya'`);
      } catch { /* not migrated: the cases above say so */ }
      c.expect(/pengerjaan_tenggat_efektif\(/.test(isi), "2c: the body does not ask pengerjaan_tenggat_efektif for a sitting's deadline");
      c.expect(!/\binterval\b|closes_at|closure_deadline|authoritative_deadline|late_sync/i.test(isi), "2c: the body holds deadline arithmetic of its own (an interval, or a deadline column)");
      c.expect(/koreksi_penegas\(v_me/.test(isi), "2d: the correction count does not reuse koreksi_penegas's own predicate");
      for (const fn of ["boleh_atas_sesi", "boleh_putuskan_percobaan", "management_scope_over_node", "koreksi_penegas"]) {
        c.expect(catatan.includes(fn), `2b: the registry note does not name ${fn}`);
      }
      c.expect(/CAN_MANAGE_SITTINGS/.test(catatan) && /CAN_REVIEW_INTEGRITY/.test(catatan), "2b: the registry note does not name the two capabilities");
      return c.verdict("each count equals the underlying screen's own read (the retake queue, the decision queue, the correction queue, the integrity queue), the professional sitting counts 0 in both; the body asks pengerjaan_tenggat_efektif and koreksi_penegas and holds no deadline arithmetic; the registry note names each kind's own predicate");
    },
  },
  {
    // Sharon (02:55Z, Q1): a count with no route is the fault. A sitting held by a lifted suspension is not closed by the
    // scheduler, so it can outlive its window; the teacher's count still holds it, and daftar_pengerjaan (the list «Siapa»
    // draws) still lists it over the closed assignment. The page must therefore reach that list (ARD-A13).
    id: "ARD-D07",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = jalankanD07();
      c.expect(r === "IN_PROGRESS/true;1|1",
        `a held sitting on an assignment whose window closed: «state/held ; menunggu_saya lepas | FROZEN rows» = «${r}», expected «IN_PROGRESS/true;1|1»`);
      return c.verdict("a held sitting survives the scheduled closer past its window and is still counted and listed for its teacher");
    },
  },
  {
    // Sharon (03:32Z): the stated limit is pinned, not only named. The count is by authority; /mengajar lists by teaching appointment.
    id: "ARD-D08",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const r = jalankanD08();
      c.expect(r === "1|1|0", `an administrator who teaches another class: «menunggu_saya lepas | daftar_pengerjaan FROZEN rows over the held sitting's class | their teaching appointments on that class» = «${r}», expected «1|1|0»`);
      let asli = "";
      try { asli = psql(`select pg_get_functiondef('public.menunggu_saya()'::regprocedure)`); } catch { /* not migrated */ }
      const tanam = asli.replace(/(\/\* ard:lepas-tempat \*\/[^\n]*)\n/,
        "$1 and exists (select 1 from public.role_assignments ra where ra.person_id = v_me and ra.role = 'EDUCATOR' and ra.revoked_at is null and ra.scope_node_id = s.class_node_id)\n");
      if (c.expect(asli !== "" && tanam !== asli, "the plant «a count narrowed to the classes the reader teaches» could not be made (the migration lacks its marker)")) {
        const o = jalankanD08(`${tanam};`);
        c.expect(o !== "1|1|0", `the plant «count narrowed to taught classes» passes the check (it proves nothing): ${o}`);
      }
      return c.verdict("a held sitting in a class the administrator does not teach is counted by authority (lepas 1) and listed by daftar_pengerjaan for the same person, who holds no teaching appointment on it; a count narrowed to taught classes is caught");
    },
  },
  {
    // Sharon's 319-S1 (Low): migration 319 revoked berlaku_murid_kelas from public and anon only, so Supabase's default
    // execute for service_role stayed. It fails closed, but the rule is explicit lockdown (ADR-0021): a client function
    // is executable by authenticated alone. Red on main 2fb7a377, where service_role still holds it.
    id: "ARD-D04",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const fn = "public.berlaku_murid_kelas(uuid, uuid)";
      const h = (rol: string) => { try { return psql(`select has_function_privilege('${rol}', '${fn}', 'execute')::text`); } catch (e) { return `!! ${(e as Error).message}`; } };
      c.expect(h("service_role") === "false", `319-S1: service_role can execute berlaku_murid_kelas (${h("service_role")}); only authenticated may`);
      c.expect(h("authenticated") === "true", `the teacher's read is still executable by authenticated (${h("authenticated")})`);
      c.expect(h("anon") === "false", `anon can execute berlaku_murid_kelas (${h("anon")})`);
      return c.verdict("berlaku_murid_kelas is executable by authenticated alone: service_role, anon and PUBLIC hold nothing (319-S1)");
    },
  },
];
