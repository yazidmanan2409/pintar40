/**
 * E7 · C-8 / L-71: a teacher and a head of department RAISE a wrong key; only the school administrator decides (migration 20270131180000).
 *
 * One scenario over the C1W harness (two schools: the cycle school, which OWNS a package its class sat, and `lain`'s), rolled back. The teacher's class sat the
 * package's pre-test (finished); the same shapes are then read for DISTRIBUTED content in E7-D03.
 *
 *   E7-D01  who may raise (kunci_pelapor_sekolah, the one authority) and the NO-ORACLE rule: the class's teacher, a second teacher of it and the head of department
 *           of the school are accepted; a learner, the school's admin, another school's admin and head of department, a signed-out caller, a question that does
 *           not exist and one the class never met all meet the SAME refusal; an unfinished sitting does not make a teacher eligible; one open report per question,
 *           one raise per reporter, the second raise of a person adds nothing; the reason and the note are checked in the database; a raise proposes no key and
 *           ajukan_koreksi_kunci still refuses a teacher and a head of department
 *   E7-D02  the school's own reads: the school's admin reads reporter, reason and note (and the question for owned content); a teacher, a head of department, a
 *           learner, another school's admin and a signed-out caller read the empty answer; the owner's counts carry nothing for the own school; the waiting count
 *           is ONE per question for the owner's decider and nothing for anyone else; the owner's proposal turns the reports PROPOSED and clears the count
 *   E7-D03  distributed content: the owner reads a COUNT of reports from other schools and the four reasons with counts, and nothing else (no school, reporter or
 *           note anywhere in its answer); a report from a second school counts once for the owner; the receiving school's admin reads its reporter and note
 *           and its waiting count does not move; each school reads only its own reports
 *   E7-D04  the tables: no client role reads or writes either; the database refuses an unknown reason, a note of 301 characters and a raise naming an anonymised
 *           person; anonymising a reporter leaves the owner's counts and no name in an owner-visible row; grants (aclexplode), registry rows, record classes,
 *           signatures
 *   E7-D05  plants, each seen against the changed code: a read that lets a non-owner see the owner's counts, a raise that skips the authorisation, the note
 *           carried to the owner, a required free note, the receiving school's report counted for its own admin
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa } from "./c1w.test";
import { duniaKanonik, KAN } from "./e4a-db.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
type Tanam = { fn: string; dari: string; jadi: string };

const KIRIM = "public.kunci_laporan_kirim(uuid,text,text)";
const MASUK = "public.kunci_laporan_masuk()";
const MENUNGGU = "public.menunggu_saya()";
const CATATAN = "Catatan E7: murid kelas kami menjawab B semua";
const RAHASIA = "Catatan-rahasia-E7";

const kirim = (k: string, siapa: string | null, item: string, sebab = "KEY_WRONG", catatan: string | null = null) =>
  langkah(k, siapa, `select public.kunci_laporan_kirim(${item}, ${lit(sebab)}, ${catatan === null ? "null" : lit(catatan)})::text`);
const sekolah = (k: string, siapa: string | null) => langkah(k, siapa, `select public.kunci_laporan_sekolah()::text`);
const masuk = (k: string, siapa: string | null) => langkah(k, siapa, `select public.kunci_laporan_masuk()::text`);
const menunggu = (k: string, siapa: string | null) =>
  langkah(k, siapa, `select coalesce((select m.n::text from public.menunggu_saya() m where m.jenis = 'koreksi'), '0')`);
const saya = (k: string, siapa: string | null, item: string) => langkah(k, siapa, `select public.kunci_laporan_saya(array[${item}])::text`);
const hitung = (sql: string) => `select (${sql})::text`;

/** The owned world: the cycle school's own package, its class sat the pre-test (finished). X is a question the class presented. */
function duniaSendiri(tanaman: Tanam[], tambah: string[] = []): string[] {
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1'); perform pg_temp.c1_draf('d1');`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    `perform set_config('c1.x', (select p.item_id::text from public.presented_items p where p.session_id = ${G("s1")} order by p.position limit 1), true);`,
    `perform set_config('c1.x_kelas', (select coalesce(s.class_node_id, s.cohort_node_id)::text from public.assessment_sessions s where s.id = ${G("s1")}), true);`,
    // the class that sat is the fixture's `guru` and `guru2`'s own; a teacher of ANOTHER class of the same school is made here
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas E7 lain ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = ${G("x_kelas")};`,
    `perform pg_temp.c1_orang('gurulain', 'EDUCATOR', (select n.id from public.org_nodes n where n.name = 'Kelas E7 lain ' || current_setting('c1.tag')));`,
    `perform set_config('c1.y', (select i.id::text from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id
        where m.course_id = ${G("d1")} order by i.created_at, i.id limit 1), true);`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    ...tambah,
  ];
}

const X = G("x");
const memo = new Map<string, Record<string, string> | null>();
function lari(c: Checks, repoRoot: string, kunci: string, badan: () => string[]): Record<string, string> | null {
  if (memo.has(kunci)) {
    // a world that could not run fails EVERY test that reads it, not only the first (an empty verdict would pass)
    if (memo.get(kunci) === null) c.expect(false, `the scenario «${kunci}» could not run (its first reader says why)`);
    return memo.get(kunci)!;
  }
  const m = jalankan(c, repoRoot, badan());
  memo.set(kunci, m);
  return m;
}
const REFUSED = "PR230:REPORT_NOT_ALLOWED";
const BARU = `ok:{"ok": true, "baru": true, "sudah": false}`;
const TAMBAH = `ok:{"ok": true, "baru": false, "sudah": false}`;
const ULANG = `ok:{"ok": true, "baru": false, "sudah": true}`;
const sama = (a: Record<string, number> | undefined, b: Record<string, number>) => !!a && Object.keys(b).every((k) => a[k] === b[k]) && Object.keys(a).length === Object.keys(b).length;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (v: string | undefined): any[] => { try { return JSON.parse((v ?? "").replace(/^ok:/, "")); } catch { return []; } };

/** The owned world: raise, read, propose, the tables. Nothing here is read from a school that does not own the package. */
function dunia1(tanaman: Tanam[] = []): string[] {
  return duniaSendiri(tanaman, [
    // 1. who may raise. An UNFINISHED sitting makes nobody eligible
    paksa(`update public.assessment_sessions set status = 'IN_PROGRESS' where id = ${G("s1")}`),
    kirim("belum_selesai", "guru", X),
    paksa(`update public.assessment_sessions set status = 'FINALIZED' where id = ${G("s1")}`),
    // the same refusal for everyone who may not, and for a question that does not exist or that the class never met
    kirim("r_murid", "m1", X), kirim("r_admin", "admin", X), kirim("r_lain", "lain", X), kirim("r_bkadep", "bkadep", X), kirim("r_anon", null, X),
    kirim("r_hilang", "guru", `gen_random_uuid()`), kirim("r_belum", "guru", G("y")), kirim("r_nol", "guru", `null::uuid`),
    kirim("r_guru_lain_kelas", "gurulain", X),
    // the reporter's state before anyone reported: eligible, the school's own material, no report
    saya("s_guru_0", "guru", X), saya("s_murid_0", "m1", X),
    // the teacher of the class, a second teacher and the head of department are accepted
    kirim("a_guru", "guru", X, "KEY_WRONG", CATATAN),
    kirim("a_guru_lagi", "guru", X, "UNCLEAR"),
    kirim("a_guru2", "guru2", X, "MANY_RIGHT"),
    kirim("a_kadep", "kadep", X, "NONE_RIGHT", null),
    // the closed reason and the note are checked in the database, after the authorisation
    kirim("k_sebab", "kadep", X, "BOGUS"),
    kirim("k_catatan", "kadep", X, "KEY_WRONG", "x".repeat(301)),
    kirim("k_asing", "m1", X, "BOGUS"),
    langkah("hitung", null, hitung(`select (select count(*) from public.key_reports) || '|' || (select count(*) from public.key_report_raises)
        || '|' || (select count(*) from public.key_corrections where item_id = ${X})`)),
    // a raise proposes nothing: the owner's own door still refuses a teacher and a head of department
    langkah("aju_guru", "guru", `select public.ajukan_koreksi_kunci(${X}, array['B'], 'uji E7: kunci jawaban soal ini keliru')::text`),
    langkah("aju_kadep", "kadep", `select public.ajukan_koreksi_kunci(${X}, array['B'], 'uji E7: kunci jawaban soal ini keliru')::text`),
    saya("s_guru", "guru", X), saya("s_murid", "m1", X), saya("s_anon", null, X), saya("s_lain", "lain", X),
    // the bound: 500 questions a call are answered, 501 are refused (never answered empty, never cut)
    langkah("s_500", "guru", `select jsonb_array_length(public.kunci_laporan_saya(array_append(array(select gen_random_uuid() from generate_series(1, 499)), ${X})))::text`),
    langkah("s_501", "guru", `select public.kunci_laporan_saya(array_append(array(select gen_random_uuid() from generate_series(1, 500)), ${X}))::text`),
    // 2. the school's own reads and the waiting count
    sekolah("admin_baca", "admin"), sekolah("guru_baca", "guru"), sekolah("kadep_baca", "kadep"), sekolah("murid_baca", "m1"), sekolah("lain_baca", "lain"),
    sekolah("anon_baca", null), sekolah("kadmin_baca", "kadep2"),
    masuk("admin_masuk", "admin"), masuk("guru_masuk", "guru"),
    menunggu("w_admin", "admin"), menunggu("w_guru", "guru"), menunggu("w_kadep", "kadep"), menunggu("w_lain", "lain"), menunggu("w_murid", "m1"),
    langkah("nama", null, hitung(`select p.display_name from public.persons p where p.id = ${G("p_guru")}`)),
    // 3. the owner's proposal turns the reports PROPOSED and clears the count; the note is in no audit row
    langkah("aju_admin", "admin", `select public.ajukan_koreksi_kunci(${X}, array['B'], 'uji E7: kunci jawaban soal ini keliru')::text is not null`),
    langkah("status", null, hitung(`select string_agg(r.status || ':' || (r.correction_id is not null), ',') from public.key_reports r where r.item_id = ${X}`)),
    menunggu("w_admin_sesudah", "admin"), saya("s_guru_sesudah", "guru", X), sekolah("admin_sesudah", "admin"),
    saya("s_kadep_sesudah", "kadep", X),
    langkah("audit", null, hitung(`select (select count(*) from public.audit_log l where l.action = 'key_report.raised')
        || '|' || (select count(*) from public.audit_log l where l.action = 'key_report.proposed')
        || '|' || (select count(*) from public.audit_log l where l.summary::text like '%' || ${lit(CATATAN)} || '%')`)),
    // 4. the tables: no client role, the checks, an anonymised reporter
    langkah("klien_baca", "admin", `select count(*)::text from public.key_reports`),
    // after the proposal the question's report is closed: a new raise opens a NEW report (one open per question and school)
    kirim("baru_sesudah", "guru", X, "KEY_WRONG", CATATAN),
    langkah("klien_raise", "admin", `delete from public.key_report_raises`),
    langkah("izin_tabel", null, hitung(`select concat_ws('|', has_table_privilege('authenticated', 'public.key_reports', 'select,insert,update,delete'),
        has_table_privilege('anon', 'public.key_report_raises', 'select,insert,update,delete'),
        has_table_privilege('service_role', 'public.key_reports', 'select,insert,update,delete'),
        (select count(*) from pg_tables where schemaname = 'public' and tablename in ('key_reports', 'key_report_raises') and rowsecurity),
        (select count(*) from public.record_class_registry where table_name in ('key_reports', 'key_report_raises') and portability = 'INSTITUTION_SCOPED'))`)),
    langkah("cek_sebab", null, `insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code)
        select r.id, r.institution_id, ${G("p_guru2")}, 'BOGUS' from public.key_reports r limit 1`),
    langkah("cek_catatan", null, `insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code, note)
        select r.id, r.institution_id, ${G("p_gurulain")}, 'UNCLEAR', repeat('x', 301) from public.key_reports r limit 1`),
    langkah("izin_fungsi", null, hitung(`select string_agg(p.proname || '=' || has_function_privilege('authenticated', p.oid, 'execute') || has_function_privilege('anon', p.oid, 'execute')
        || has_function_privilege('service_role', p.oid, 'execute') || coalesce((select bool_or(a.grantee = 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a), false), ',' order by p.proname)
        from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'kunci\_laporan\_%' or p.proname in ('kunci_pelapor_sekolah', 'laporan_tolak'))`)),
    langkah("daftar", null, hitung(`select string_agg(f.function_name || ':' || f.exposure || ':' || f.authorization_kind || ':' || f.authorization_requirement, ',' order by f.function_name)
        from public.client_rpc_registry f where f.function_name like 'kunci\_laporan\_%'`)),
    langkah("argumen", null, hitung(`select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', ',' order by p.proname)
        from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kunci\_laporan\_%'`)),
    // the reporter is anonymised (the harness's hand): the raise naming them is refused, their earlier note stays with their own school and no name stays
    paksa(`update public.persons set anonymized_at = now() where id = ${G("p_guru")}`),
    langkah("anon_raise", null, `insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code)
        select r.id, r.institution_id, ${G("p_guru")}, 'UNCLEAR' from public.key_reports r limit 1`),
    sekolah("admin_anonim", "admin"),
    // the owner's decider dismisses the open report with a closed code; nobody else may, and the code is closed
    langkah("t_guru", "guru2", `select public.kunci_laporan_tolak(${X}, 'KEY_STANDS')::text`),
    langkah("t_lain", "lain", `select public.kunci_laporan_tolak(${X}, 'KEY_STANDS')::text`),
    langkah("t_kode", "admin", `select public.kunci_laporan_tolak(${X}, 'BOGUS')::text`),
    langkah("t_ok", "admin", `select public.kunci_laporan_tolak(${X}, 'KEY_STANDS')::text`),
    saya("s_guru_tutup", "guru", X), sekolah("admin_tutup", "admin"), sekolah("guru_tutup_baca", "guru"),
    langkah("t_status", null, hitung(`select string_agg(r.status || ':' || coalesce(r.dismissal_code, '-'), ',' order by r.status) from public.key_reports r where r.item_id = ${X}`)),
    menunggu("t_w_admin", "admin"),
    langkah("t_audit", null, hitung(`select count(*) from public.audit_log l where l.action = 'key_report.dismissed'`)),
    // 5. the daily cap: twenty raises in a day (the harness's hand), then the twenty-first
    paksa(`insert into public.key_reports (institution_id, owner_institution_id, item_id, status, dismissal_code, decided_at)
        select ${G("inst")}, ${G("inst")}, i.id, 'DISMISSED', 'OTHER', now() from public.items i where i.id <> ${X} order by i.id limit 20`),
    paksa(`insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code)
        select r.id, r.institution_id, ${G("p_guru2")}, 'UNCLEAR' from public.key_reports r where r.status = 'DISMISSED' and r.item_id <> ${X}`),
    kirim("batas", "guru2", X, "UNCLEAR"),
  ]);
}

/** The distributed world: the canonical owner's package, given to the receiving school, whose class sat it; the reporting school is not the owner. */
const KX = G("kan_x");
function dunia2(tanaman: Tanam[] = []): string[] {
  return [
    ...duniaKanonik,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    langkah("nama", null, hitung(`select concat_ws('|', p.display_name, (select i.name from public.institutions i where i.id = ${G("inst")}), (select i.name from public.institutions i where i.id = ${G("lain_inst")}))
        from public.persons p where p.id = ${G("p_guru")}`)),
    // the receiving school's teacher reports, with a note about a learner
    kirim("k_guru", "guru", KX, "KEY_WRONG", RAHASIA),
    kirim("k_kadep", "kadep", KX, "UNCLEAR"),
    kirim("k_pemilik", "kadmin", KX), kirim("k_lain", "lain", KX),
    masuk("k_masuk", "kadmin"), sekolah("k_sekolah_pemilik", "kadmin"), sekolah("k_sekolah_admin", "admin"), masuk("k_masuk_admin", "admin"),
    menunggu("k_w_pemilik", "kadmin"), menunggu("k_w_admin", "admin"), menunggu("k_w_lain", "lain"),
    sekolah("k_sekolah_lain_0", "lain"),
    // a second school reports the same question (the harness's hand: the other school has no class that sat it)
    paksa(`insert into public.key_reports (id, institution_id, owner_institution_id, item_id)
        values (gen_random_uuid(), ${G("lain_inst")}, ${KAN("canon")}::uuid, ${KX}) returning 1`),
    paksa(`insert into public.key_report_raises (report_id, institution_id, reporter_person_id, reason_code, note)
        select r.id, r.institution_id, ${G("p_lain")}, 'NONE_RIGHT', ${lit(RAHASIA + "-lain")} from public.key_reports r where r.institution_id = ${G("lain_inst")} and r.item_id = ${KX}`),
    masuk("m_masuk", "kadmin"), menunggu("m_w_pemilik", "kadmin"), menunggu("m_w_admin", "admin"), menunggu("m_w_lain", "lain"),
    sekolah("m_sekolah_admin", "admin"), sekolah("m_sekolah_lain", "lain"), masuk("m_masuk_lain", "lain"),
    langkah("t_lain", "lain", `select public.kunci_laporan_tolak(${KX}, 'OTHER')::text`),
    langkah("t_guru", "guru", `select public.kunci_laporan_tolak(${KX}, 'OTHER')::text`),
    langkah("t_admin", "admin", `select public.kunci_laporan_tolak(${KX}, 'OTHER')::text`),
    saya("t_saya_0", "guru", KX),
    langkah("t_pemilik", "kadmin", `select public.kunci_laporan_tolak(${KX}, 'OTHER')::text`),
    saya("t_saya", "guru", KX), sekolah("t_sekolah_admin", "admin"), sekolah("t_sekolah_lain", "lain"), masuk("t_masuk", "kadmin"), menunggu("t_w_pemilik", "kadmin"),
    langkah("m_pemilik_item", null, hitung(`select count(*) from public.key_reports r where r.owner_institution_id = ${KAN("canon")}::uuid and r.status = 'OPEN'`)),
  ];
}


const P6: Tanam = { fn: "public.kunci_laporan_tolak(uuid,text)", dari: "if v_me is null or v_owner is null or not public.koreksi_pemilik(v_me, v_owner) then",
  jadi: "if v_me is null or v_owner is null then" };
const P1: Tanam = { fn: MASUK, dari: "and public.koreksi_pemilik(v_me, r.owner_institution_id)", jadi: "and true" };
const P3: Tanam = { fn: MASUK, dari: "'tertua', g.tertua)", jadi: "'tertua', g.tertua, 'catatan', (select string_agg(w.note, ' ') from public.key_report_raises w join public.key_reports k on k.id = w.report_id where k.item_id = g.item_id))" };
const P5: Tanam = { fn: MENUNGGU, dari: "/* e7:laporan-pemilik */ and public.koreksi_pemilik(v_me, r.owner_institution_id)",
  jadi: "/* e7:laporan-pemilik */ and public.peran_tenant_punya(v_me, 'CAN_PUBLISH', r.institution_id)" };
const P2: Tanam = { fn: KIRIM, dari: "if v_me is null or v_inst is null then perform public.laporan_tolak('REPORT_NOT_ALLOWED'); end if;",
  jadi: "if v_me is null then perform public.laporan_tolak('REPORT_NOT_ALLOWED'); end if; v_inst := coalesce(v_inst, (select i.institution_id from public.items i where i.id = p_item));" };
const P4: Tanam = { fn: KIRIM, dari: "if char_length(v_catatan) > 300 then", jadi: "if v_catatan is null then perform public.laporan_tolak('REPORT_NOTE_TOO_LONG'); end if; if char_length(v_catatan) > 300 then" };

/** The plant worlds: the planted function and the same probes as the real worlds' reads that the plant would corrupt. */
const duniaPlantKan = () => [
  ...duniaKanonik,
  ...[P1, P3, P5, P6].map((t) => tanam(t.fn, t.dari, t.jadi)),
  kirim("k_guru", "guru", KX, "KEY_WRONG", RAHASIA),
  masuk("p_masuk_lain", "lain"), masuk("p_masuk_kadmin", "kadmin"), menunggu("p_w_admin", "admin"), menunggu("p_w_pemilik", "kadmin"),
  // last: the planted dismissal closes the reports the reads above need open
  langkah("p_tolak_lain", "lain", `select public.kunci_laporan_tolak(${KX}, 'OTHER')::text`),
];
const duniaPlantSendiri = () => duniaSendiri([P2, P4], [
  kirim("p_murid", "m1", X, "KEY_WRONG", CATATAN),
  kirim("p_tanpa", "guru", X, "UNCLEAR", null),
]);

const dua = (c: Checks, repoRoot: string) => lari(c, repoRoot, "dua", () => dunia2());
const satu = (c: Checks, repoRoot: string) => lari(c, repoRoot, "satu", () => dunia1());

export const e7DbTests: SelfTest[] = [
  {
    id: "E7-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      harap("belum_selesai", REFUSED, "a teacher of the class whose sitting is not finished");
      for (const [k, w] of [["r_murid", "a learner"], ["r_admin", "the school's admin"], ["r_lain", "another school's admin"], ["r_bkadep", "another school's head of department"],
        ["r_anon", "a signed-out caller"], ["r_hilang", "a question that does not exist"], ["r_belum", "a question the class never met"], ["r_nol", "a null question"],
        ["r_guru_lain_kelas", "a teacher of another class of the school"]]) harap(k, REFUSED, `${w} raising`);
      harap("a_guru", BARU, "the class's teacher raising");
      harap("a_guru_lagi", ULANG, "the same teacher raising again adds nothing");
      harap("a_guru2", TAMBAH, "a second teacher of the class raising: no new report, one more raise");
      harap("a_kadep", TAMBAH, "the school's head of department raising, with no note");
      harap("k_sebab", "PR230:REPORT_REASON_INVALID", "an eligible person naming an unknown reason");
      harap("k_catatan", "PR230:REPORT_NOTE_TOO_LONG", "an eligible person writing 301 characters");
      harap("k_asing", REFUSED, "a learner naming an unknown reason: the refusal does not depend on the reason");
      harap("hitung", "ok:1|3|0", "one open report, three raises, and no correction written by a raise");
      harap("aju_guru", "PR190:CORRECTION_NOT_ALLOWED", "a teacher proposing a key");
      harap("aju_kadep", "PR190:CORRECTION_NOT_ALLOWED", "a head of department proposing a key");
      const st = (v: string | undefined) => json(v).map((r) => `${r.milik}|${r.status}|${r.kode}|${r.dari_saya}`).join(";");
      c.expect(st(m.s_guru_0) === "true|null|null|false", `the reporter's state before any report: ${m.s_guru_0}`);
      c.expect(st(m.s_guru) === "true|OPEN|null|true", `the reporter's own state after the raise: ${m.s_guru}`);
      harap("s_murid_0", "ok:[]", "a learner reading the reporter's state before any report");
      c.expect(json(m.s_500).length === undefined || m.s_500 === "ok:1", `500 questions in a call are answered (the one the reporter may report): read ${m.s_500}`);
      harap("s_501", "PR230:REPORT_TOO_MANY", "501 questions in a call are refused, never answered empty");
      for (const k of ["s_murid", "s_anon", "s_lain"]) harap(k, "ok:[]", `the reporter's state read by a caller who may not report (${k})`);
      harap("batas", "PR230:REPORT_DAILY_CAP", "the twenty-first raise in a day");
      return c.verdict("the teacher of a class that sat the question in a finished sitting, a second teacher and the school's head of department raise a wrong key (one open report, one "
        + "raise per reporter, the repeat adds nothing); a learner, the school's admin, another school's admin and head of department, a signed-out caller, a missing question, a "
        + "null one, one the class never met and a teacher of another class all get PR230 REPORT_NOT_ALLOWED, whatever reason they name; an unfinished sitting makes nobody "
        + "eligible; the reason, the note (301 characters) and the daily cap (20) are refused in the database after the authorisation; a raise writes no correction and "
        + "ajukan_koreksi_kunci still refuses a teacher and a head of department");
    },
  },
  {
    id: "E7-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      const baris = json(m.admin_baca);
      c.expect(baris.length === 3, `the school's admin reads ${baris.length} raises; expected 3`);
      c.expect(baris.every((b) => b.milik === true && b.item && b.course && b.sekolah), "an owned report carries the question, its course and 'milik'");
      const guru = baris.find((b) => b.sebab === "KEY_WRONG");
      c.expect(guru?.catatan === CATATAN && typeof guru?.pelapor === "string" && guru.pelapor === (m.nama ?? "").replace(/^ok:/, ""), `the admin reads the reporter and the note: ${JSON.stringify(guru)}`);
      c.expect(baris.map((b) => b.sebab).sort().join(",") === "KEY_WRONG,MANY_RIGHT,NONE_RIGHT", `the admin reads the three reasons; read ${baris.map((b) => b.sebab)}`);
      for (const k of ["guru_baca", "kadep_baca", "murid_baca", "lain_baca", "anon_baca", "kadmin_baca"]) harap(k, "ok:[]", `the own-school read by someone who is not the school's admin (${k})`);
      harap("admin_masuk", "ok:[]", "the owner's counts of OTHER schools' reports, for a school whose only reports are its own");
      harap("guru_masuk", "ok:[]", "a teacher reading the owner's counts");
      harap("w_admin", "ok:1", "the owner's waiting count: ONE for the question, three raises");
      for (const k of ["w_guru", "w_kadep", "w_lain", "w_murid"]) harap(k, "ok:0", `a waiting count for someone who does not decide (${k})`);
      harap("aju_admin", "ok:true", "the school's admin proposing the correction");
      harap("status", "ok:PROPOSED:true", "the question's report after the proposal");
      harap("w_admin_sesudah", "ok:0", "the waiting count after the proposal (the correction waits for a second person, not for this one)");
      const stt = (v: string | undefined) => json(v).map((r) => `${r.milik}|${r.status}|${r.kode}`).join(";");
      harap("s_guru_sesudah", "ok:[{\"item\": " + JSON.stringify(json(m.s_guru_sesudah)[0]?.item) + ", \"kode\": null, \"milik\": true, \"status\": \"PROPOSED\", \"dari_saya\": true}]", "the reporter's state after the proposal: PROPOSED");
      c.expect(stt(m.s_kadep_sesudah) === "true|PROPOSED|null", `the head of department reads the school's state too: ${m.s_kadep_sesudah}`);
      c.expect(json(m.admin_sesudah).length === 3 && json(m.admin_sesudah).every((r) => r.status === "PROPOSED" && r.kode === null), `the section after the proposal lists the three raises as PROPOSED: ${m.admin_sesudah}`);
      harap("audit", "ok:3|1|0", "audit: three raises, one proposal, the note in none");
      harap("baru_sesudah", BARU, "a raise after the proposal opens a NEW report");
      harap("t_guru", REFUSED, "a teacher dismissing a report");
      harap("t_lain", REFUSED, "another school's admin dismissing a report");
      harap("t_kode", "PR230:REPORT_DISMISSAL_INVALID", "the owner's admin dismissing with a code that is not one of the closed codes");
      harap("t_ok", `ok:{"ok": true, "ditutup": 1}`, "the owner's admin dismissing the open report with KEY_STANDS");
      harap("t_status", "ok:DISMISSED:KEY_STANDS,PROPOSED:-", "the question's two reports: one PROPOSED, one DISMISSED with its code");
      harap("t_w_admin", "ok:0", "the waiting count after the dismissal");
      harap("t_audit", "ok:1", "the dismissal is audited once");
      c.expect(stt(m.s_guru_tutup) === "true|DISMISSED|KEY_STANDS", `the reporter reads the outcome and its closed code: ${m.s_guru_tutup}`);
      const tu = json(m.admin_tutup);
      c.expect(tu.length === 4 && tu.filter((r) => r.status === "DISMISSED" && r.kode === "KEY_STANDS").length === 1 && tu.filter((r) => r.status === "PROPOSED").length === 3, `the section lists the proposed and the dismissed reports with their state: ${m.admin_tutup}`);
      harap("guru_tutup_baca", "ok:[]", "a teacher reading the own-school section after the dismissal");
      return c.verdict("the school's admin reads three raises with reporter, reason, note, the question and its course (owned content); a teacher, a head of department, a learner, "
        + "another school's admin and a signed-out caller read the empty answer; the owner's counts carry nothing for its own school; the waiting "
        + "count is ONE for the question for the school's decider and 0 for everyone else; the proposal turns the report PROPOSED (with its correction) and clears the count and "
        + "the reporter's state; three raises and one proposal are audited and the note is in no audit row; a later raise opens a new report; the owner's admin dismisses an open report with a closed code (audited, the count cleared), a teacher and another school's admin cannot, and the code is closed");
    },
  },
  {
    id: "E7-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = dua(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      const [nama, sekolahA, sekolahB] = (m.nama ?? "").replace(/^ok:/, "").split("|");
      harap("k_pemilik", REFUSED, "the owner's own admin raising a question their school's class never sat");
      harap("k_lain", REFUSED, "another school's admin raising");
      c.expect(/"ok": true/.test(m.k_guru ?? "") && /"ok": true/.test(m.k_kadep ?? ""), `the receiving school's teacher and head of department raise: ${m.k_guru} ${m.k_kadep}`);
      const masuk1 = json(m.k_masuk);
      c.expect(masuk1.length === 1 && masuk1[0].sekolah === 1 && masuk1[0].laporan === 2, `the owner reads one question, one school, two raises; read ${m.k_masuk}`);
      c.expect(sama(masuk1[0]?.sebab, { KEY_WRONG: 1, MANY_RIGHT: 0, NONE_RIGHT: 0, UNCLEAR: 1 }), `the owner reads the four reasons with counts; read ${JSON.stringify(masuk1[0]?.sebab)}`);
      c.expect(Object.keys(masuk1[0] ?? {}).sort().join(",") === "course,item,laporan,paket,sebab,sekolah,tertua", `the owner's row carries these keys only: ${Object.keys(masuk1[0] ?? {})}`);
      for (const k of ["k_masuk", "m_masuk"]) {
        const t = m[k] ?? "";
        c.expect(!t.includes(RAHASIA) && !t.includes(nama) && !t.includes(sekolahA) && !t.includes(sekolahB), `the owner's answer (${k}) carries a note, a reporter or a school: ${t.slice(0, 200)}`);
      }
      harap("k_sekolah_pemilik", "ok:[]", "the owner reading the own-school section about reports of OTHER schools");
      const adm = json(m.k_sekolah_admin);
      c.expect(adm.length === 2 && adm.some((b) => b.catatan === RAHASIA && b.pelapor === nama) && adm.every((b) => b.milik === false && b.item === null && b.course === null),
        `the receiving school's admin reads its reporter and note, and no question to open: ${m.k_sekolah_admin}`);
      harap("k_masuk_admin", "ok:[]", "the receiving school's admin reading the owner's counts");
      harap("k_w_pemilik", "ok:1", "the owner's waiting count for the question");
      harap("k_w_admin", "ok:0", "the receiving school's admin's waiting count: its own school's report waits on nobody in that school");
      harap("k_w_lain", "ok:0", "another school's admin's waiting count");
      harap("k_sekolah_lain_0", "ok:[]", "another school reading the section before it reports");
      const m2 = json(m.m_masuk);
      c.expect(m2.length === 1 && m2[0].sekolah === 2 && m2[0].laporan === 3, `a second school's report counts in the same row: read ${m.m_masuk}`);
      c.expect(sama(m2[0]?.sebab, { KEY_WRONG: 1, MANY_RIGHT: 0, NONE_RIGHT: 1, UNCLEAR: 1 }), `the four reasons across both schools; read ${JSON.stringify(m2[0]?.sebab)}`);
      harap("m_w_pemilik", "ok:1", "the owner's waiting count once however many schools raised the question");
      harap("m_w_admin", "ok:0", "the receiving admin's count after another school reports");
      harap("m_w_lain", "ok:0", "the second receiving school's admin's count");
      c.expect(json(m.m_sekolah_admin).length === 2 && !(m.m_sekolah_admin ?? "").includes(RAHASIA + "-lain"), `the first school's section holds its own two raises only: ${m.m_sekolah_admin}`);
      const lain = json(m.m_sekolah_lain);
      c.expect(lain.length === 1 && lain[0].catatan === RAHASIA + "-lain" && !(m.m_sekolah_lain ?? "").includes(`"${RAHASIA}"`), `the second school's section holds its own raise only: ${m.m_sekolah_lain}`);
      harap("m_masuk_lain", "ok:[]", "the second receiving school reading the owner's counts");
      harap("t_lain", REFUSED, "another school's admin dismissing the owner's reports");
      harap("t_guru", REFUSED, "the receiving school's teacher dismissing the owner's reports");
      harap("t_admin", REFUSED, "the receiving school's admin dismissing the owner's reports: it cannot decide the key");
      c.expect(json(m.t_saya_0).map((r) => `${r.milik}|${r.status}`).join(";") === "false|OPEN", `the reporter of RECEIVED material reads its report as open and not its own: ${m.t_saya_0}`);
      harap("t_pemilik", `ok:{"ok": true, "ditutup": 2}`, "the owner's decider dismissing both schools' open reports");
      c.expect(json(m.t_saya).map((r) => `${r.milik}|${r.status}|${r.kode}`).join(";") === "false|DISMISSED|OTHER", `the reporter of received material reads the outcome code only: ${m.t_saya}`);
      const ta = json(m.t_sekolah_admin);
      c.expect(ta.length === 2 && ta.every((r) => r.status === "DISMISSED" && r.kode === "OTHER"), `the receiving school's admin reads its two raises as closed: ${m.t_sekolah_admin}`);
      harap("t_masuk", "ok:[]", "the owner's counts after the dismissal");
      harap("t_w_pemilik", "ok:0", "the owner's waiting count after the dismissal");
      return c.verdict("for DISTRIBUTED content the owner reads one row per question: schools, raises and the four reasons with counts, nothing else (no school, no reporter, no note anywhere "
        + "in its answer, with one school and with two); the receiving school's admin reads its own reporters and notes with no question to open; each school reads only its own reports; "
        + "the owner's waiting count is 1 for the question however many schools reported it, and a receiving school's report adds nothing to its own admin's count; the owner's own "
        + "admin, another school's admin cannot raise on a question their class never sat");
    },
  },
  {
    id: "E7-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      harap("klien_baca", "42501:permission denied for table key_reports", "a signed-in client reading the report table");
      harap("klien_raise", "42501:permission denied for table key_report_raises", "a signed-in client writing the raise table");
      harap("izin_tabel", "ok:f|f|f|2|2", "no client privilege on either table; both under RLS; both INSTITUTION_SCOPED");
      c.expect((m.cek_sebab ?? "").startsWith("23514"), `an unknown reason inserted directly: ${(m.cek_sebab ?? "").slice(0, 80)}`);
      c.expect((m.cek_catatan ?? "").startsWith("23514"), `a 301-character note inserted directly: ${(m.cek_catatan ?? "").slice(0, 80)}`);
      harap("anon_raise", "PR040:PERSON_UNKNOWN", "a raise naming an anonymised person");
      const a = json(m.admin_anonim).filter((r) => r.status === "OPEN");
      c.expect(a.length === 1 && a[0].pelapor === null && a[0].catatan === CATATAN, `after the reporter is anonymised the own school still reads the note and no name: ${m.admin_anonim}`);
      harap("izin_fungsi", "ok:kunci_laporan_diajukan=falsefalsefalsefalse,kunci_laporan_garis=falsefalsefalsefalse,kunci_laporan_kirim=truefalsefalsefalse,kunci_laporan_masuk=truefalsefalsefalse,"
        + "kunci_laporan_saya=truefalsefalsefalse,kunci_laporan_sekolah=truefalsefalsefalse,kunci_laporan_tolak=truefalsefalsefalse,kunci_pelapor_sekolah=falsefalsefalsefalse,laporan_tolak=falsefalsefalsefalse",
        "grants: the five client functions authenticated alone (no PUBLIC, anon or service_role); the helpers nobody");
      harap("daftar", "ok:kunci_laporan_kirim:STAFF:SCOPE:EDUCATOR,kunci_laporan_masuk:STAFF:CAPABILITY:CAN_PUBLISH,kunci_laporan_saya:STAFF:SCOPE:EDUCATOR,"
        + "kunci_laporan_sekolah:STAFF:CAPABILITY:CAN_PUBLISH,kunci_laporan_tolak:STAFF:CAPABILITY:CAN_PUBLISH", "the five registry rows");
      harap("argumen", "ok:kunci_laporan_diajukan(p_item uuid, p_correction uuid),kunci_laporan_garis(p_item uuid),kunci_laporan_kirim(p_item uuid, p_sebab text, p_catatan text),kunci_laporan_masuk(),"
        + "kunci_laporan_saya(p_items uuid[]),kunci_laporan_sekolah(),kunci_laporan_tolak(p_item uuid, p_kode text)", "the signatures: no school, no reporter argument");
      return c.verdict("neither report table is readable or writable by a client role (RLS on, no grant) and both are INSTITUTION_SCOPED; the database refuses an unknown reason, a note of "
        + "301 characters and a raise naming an anonymised person; after a reporter is anonymised their school still reads the note and no name; the five client functions are "
        + "executable by authenticated alone, the helpers by nobody, each registered once with its kind and requirement, and none takes a school or a reporter as an argument");
    },
  },
  {
    id: "E7-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = dua(c, repoRoot);
      const k = lari(c, repoRoot, "plant-kan", duniaPlantKan);
      const o = lari(c, repoRoot, "plant-sendiri", duniaPlantSendiri);
      if (!m || !k || !o) return c.verdict("");
      // each plant, seen: the real answer next to the planted one
      const nyata = (v: string | undefined) => json(v).length;
      c.expect(m.k_masuk !== undefined && nyata(m.k_masuk) === 1, "the unplanted owner's counts are not one row");
      c.expect(nyata(k.p_masuk_lain) === 1, `plant: the owner's check removed from the counts: another school's admin reads ${nyata(k.p_masuk_lain)} row(s); expected 1 (the plant is seen), unplanted 0 (${m.m_masuk_lain})`);
      c.expect((k.p_masuk_kadmin ?? "").includes(RAHASIA), `plant: the note carried to the owner's counts is not in its answer: ${(k.p_masuk_kadmin ?? "").slice(0, 160)}`);
      c.expect(!(m.k_masuk ?? "").includes(RAHASIA), "unplanted, the owner's counts carry the note");
      c.expect(k.p_w_admin === "ok:1" && k.p_w_pemilik === "ok:0", `plant: the receiving school's report counted for its own admin: admin ${k.p_w_admin}, owner ${k.p_w_pemilik}; expected ok:1 and ok:0 (unplanted ${m.k_w_admin}, ${m.k_w_pemilik})`);
      c.expect(/"ok": true/.test(k.p_tolak_lain ?? ""), `plant: the owner's check taken out of the dismissal: another school's admin was answered ${k.p_tolak_lain}; expected it to succeed (unplanted ${m.t_lain})`);
      c.expect(!!o.p_murid && o.p_murid !== REFUSED && !/^PR230/.test(o.p_murid), `plant: the authorisation skipped: a learner's raise was answered ${o.p_murid}; expected anything but the refusal (unplanted ${REFUSED})`);
      c.expect(o.p_tanpa === "PR230:REPORT_NOTE_TOO_LONG", `plant: a required free note: a teacher without a note was answered ${o.p_tanpa}; expected the plant's refusal (unplanted: accepted)`);
      c.expect(m.k_guru !== undefined && /"ok": true/.test(m.k_guru), "unplanted, a teacher's raise with a note is accepted");
      return c.verdict(`each plant is seen against the changed code: the owner's check taken out of the counts (another school's admin reads ${nyata(k.p_masuk_lain)} row instead of ${nyata(m.m_masuk_lain)}), `
        + `the note carried to the owner (the owner's answer then holds it; unplanted it does not), the owner's check taken out of the dismissal (another school's admin dismisses: accepted instead of refused), the receiving school's report counted for its own admin (its count ${k.p_w_admin} and the owner's ${k.p_w_pemilik} instead of ${m.k_w_admin} and ${m.k_w_pemilik}), `
        + `the authorisation skipped (a learner's raise answered ${o.p_murid} instead of ${REFUSED}), a required free note (${o.p_tanpa}; unplanted accepted)`);
    },
  },
];
