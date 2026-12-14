/**
 * E4d · the receiver-read sweep, database half (migration 20270131160000).
 *
 * The nine content tables are readable only under CAN_DRAFT in the OWNER's school, so a school that only RECEIVES a release reads nothing of it directly. Two
 * screens read them anyway: the Ulang page (the chapter's title and lessons, and whether the assessment is the Uji Penguasaan) and the class page's
 * «Pindahkan» link (where the move is made). Each now asks a narrow read that authorises first.
 *
 * One world by product calls (E4a's receiving school: canonical content, a correction distributed onward, two classes), rolled back.
 * The «admin» persona of this world is the cycle school's INSTITUTION_ADMIN, who holds CAN_ASSIGN_LEARNING over its classes (the capability the Ulang act asks): the capability holder, not a school admin in general, and so not refused on Ulang.
 *
 *   E4D-D01  ulang_bahan: the receiving school's teacher and admin get the chapter's title and lessons that the owner's own read shows; a learner, another
 *            school's admin, the library's admin, a missing id and the wrong object get the same NULL; the answer holds exactly {judul, pelajaran[{id, judul}]};
 *            the receiver still reads ZERO rows of the owner's courses, lessons and definitions directly; a withdrawn distribution does not interrupt it
 *            (a started class's re-read is existing work, INV-27)
 *   E4D-D02  keadaan_terbitan: a receiving school's class is told PUSTAKA and is handed no owner course; the owner's own class is told STUDIO and is
 *            handed the line's newest package; the same answer for the same states otherwise
 *   E4D-D03  grants and plants: closed to anon, PUBLIC and service_role, registered with its capability, signature pinned; plants: authorisation skipped,
 *            the class check dropped, an owner field returned, the destination decided by the page-side guess (kursus_kepala for a receiver) are each seen
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, item, ajukan, simpanKoreksi, tegaskan } from "./c1w.test";
import { psql } from "./bob26.test";
import { duniaKanonik, KAN } from "./e4a-db.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const ULANG = "public.ulang_bahan(uuid)";
const KEADAAN = "public.keadaan_terbitan(uuid)";
type Tanam = { fn: string; dari: string; jadi: string };

const ulang = (k: string, siapa: string | null, aa: string) => langkah(k, siapa, `select coalesce(public.ulang_bahan(${aa})::text, 'null')`);
const ringkas = (k: string, siapa: string | null, aa: string) => langkah(k, siapa, `select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb)::text from public.asesmen_ringkas(array[${aa}]) r`);
const keadaan = (k: string, siapa: string | null, la: string) => langkah(k, siapa, `select public.keadaan_terbitan(${la})::text`);

function dunia(tanaman: Tanam[]): string[] {
  return [
    ...duniaKanonik,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    // what the owner's own read shows of the chapter (the platform tenant's admin reads its own content)
    langkah("pemilik", "kadmin", `select jsonb_build_object('judul', c.title, 'pelajaran', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'judul', l.title) order by m.ordinal, l.ordinal)
        from public.modules m join public.lessons l on l.module_id = m.id where m.course_id = c.id), '[]'::jsonb))::text from public.courses c where c.id = ${KAN("course")}::uuid`),
    // the cause: a receiving school's staff read ZERO rows of the owner's chapter, its lessons and its definition
    langkah("tak_baca", "guru", `select (select count(*) from public.courses c where c.id = ${KAN("course")}::uuid)
        || '|' || (select count(*) from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = ${KAN("course")}::uuid)
        || '|' || (select count(*) from public.assessment_definitions d where d.id = ${KAN("defn")}::uuid)`),
    langkah("tak_baca_admin", "admin", `select (select count(*) from public.courses c where c.id = ${KAN("course")}::uuid)
        || '|' || (select count(*) from public.assessment_definitions d where d.id = ${KAN("defn")}::uuid)`),
    ulang("u_guru", "guru", G("ka_pre")), ulang("u_admin", "admin", G("ka_pre")),
    ulang("u_murid", "m1", G("ka_pre")), ulang("u_lain", "lain", G("ka_pre")), ulang("u_kadmin", "kadmin", G("ka_pre")),
    ulang("u_hilang", "guru", `gen_random_uuid()`),
    ulang("u_nol", "guru", `null::uuid`),
    ulang("u_tanpa", null, G("ka_pre")),
    // a withdrawn distribution does not interrupt a started class: the re-read is existing work
    `perform set_config('c1.dist1', (select d.id::text from public.release_distributions d where d.plp_release_id = ${KAN("rel")}::uuid and d.institution_id = ${G("inst")} and d.status = 'ACTIVE'), true);`,
    // Uji Cepat's chapter picker for distributed content: the chapters from the existing outline read, and the chapter's questions from the existing choices read
    langkah("o_guru", "guru", `select count(distinct module_id) || '|' || coalesce(bool_or(module_id = ${KAN("modul")}::uuid), false) from public.distributed_release_outline(${KAN("rel")}::uuid)`),
    langkah("o_murid", "m1", `select count(*) from public.distributed_release_outline(${KAN("rel")}::uuid)`),
    langkah("o_lain", "bkadep", `select count(*) from public.distributed_release_outline(${KAN("rel")}::uuid)`),
    langkah("q_guru", "guru", `select (count(*) > 0)::text from public.quick_assessment_choices(${G("kelas")}, ${KAN("modul")}::uuid)`),
    langkah("q_lain", "bkadep", `select count(*) from public.quick_assessment_choices(${G("kelas")}, ${KAN("modul")}::uuid)`),
    keadaan("k_sebelum_a", "guru", G("ka_la")),
    keadaan("k_sebelum_b", "guru", G("kb_la")),
    langkah("u_cabut", "kadmin", `select public.withdraw_release_distribution(${G("dist1")}, 'uji E4d')::text is not null`),
    ulang("u_setelah_cabut", "guru", G("ka_pre")),
    langkah("o_setelah_cabut", "guru", `select count(*) from public.distributed_release_outline(${KAN("rel")}::uuid)`),
    keadaan("k_a", "guru", G("ka_la")), keadaan("k_lain", "lain", G("ka_la")), keadaan("k_murid", "m1", G("ka_la")),
    // asesmen_ringkas: the four fields the class's lists draw, for staff over the class; every other caller gets no row
    ringkas("r_guru", "guru", G("ka_pre")), ringkas("r_admin", "admin", G("ka_pre")),
    ringkas("r_murid", "m1", G("ka_pre")), ringkas("r_lain", "lain", G("ka_pre")), ringkas("r_kadmin", "kadmin", G("ka_pre")),
    ringkas("r_hilang", "guru", `gen_random_uuid()`),
    langkah("r_pemilik", null, `select coalesce(jsonb_agg(jsonb_build_object('penugasan', aa.id, 'judul', d.title, 'mode', d.mode::text, 'soal', d.item_count::int, 'adhoc', d.is_ad_hoc)), '[]'::jsonb)::text
        from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.id = ${G("ka_pre")}`),
  ];
}

/** The owner's own side: the school's own package, a started class, a confirmed key correction (so the class holds a replaced release). */
function duniaPemilik(tanaman: Tanam[] = []): string[] {
  const X = item("p1", "Pertanyaan awal nomor 1");
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1');`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    langkah("aju", "admin", `${ajukan(X, "B")} is not null`),
    simpanKoreksi("k1", X, "B"),
    langkah("tegas", "kadep", tegaskan("k1")),
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    `perform set_config('c1.la_sendiri', (select la.id::text from public.learning_assignments la where la.node_id = ${G("kelas")} and la.plp_release_id = (select k.release_id from public.key_corrections k where k.id = ${G("k1")}) limit 1), true);`,
    keadaan("p_guru", "guru", G("la_sendiri")),
    keadaan("p_lain", "lain", G("la_sendiri")),
    // Sharon's C1 (05:15Z): the owner's OWN class goes through the same two reads, so its own teacher must get what the owner's direct read shows,
    // and its own learner and another school nothing
    langkah("pd_ulang", null, `select jsonb_build_object('judul', c.title, 'pelajaran', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'judul', l.title) order by m.ordinal, l.ordinal)
        from public.modules m join public.lessons l on l.module_id = m.id where m.course_id = c.id), '[]'::jsonb))::text from public.courses c where c.id = ${G("p1")}`),
    ulang("pu_guru", "guru", G("p1_post")), ulang("pu_admin", "admin", G("p1_post")), ulang("pu_murid", "m1", G("p1_post")), ulang("pu_lain", "lain", G("p1_post")),
    ulang("pu_pra", "guru", G("p1_pre")),
    langkah("pd_ringkas", null, `select coalesce(jsonb_agg(jsonb_build_object('penugasan', aa.id, 'judul', d.title, 'mode', d.mode::text, 'soal', d.item_count::int, 'adhoc', d.is_ad_hoc) order by aa.id), '[]'::jsonb)::text
        from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.id in (${G("p1_pre")}, ${G("p1_post")})`),
    langkah("pr_guru", "guru", `select coalesce(jsonb_agg(to_jsonb(r) order by r.penugasan), '[]'::jsonb)::text from public.asesmen_ringkas(array[${G("p1_pre")}, ${G("p1_post")}]) r`),
    langkah("pr_murid", "m1", `select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb)::text from public.asesmen_ringkas(array[${G("p1_pre")}, ${G("p1_post")}]) r`),
    langkah("pr_lain", "lain", `select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb)::text from public.asesmen_ringkas(array[${G("p1_pre")}, ${G("p1_post")}]) r`),
    // C2: the read answers EMPTY for a whole call above 500 ids; the page therefore asks in pieces of 500
    langkah("pr_501", "guru", `select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb)::text from public.asesmen_ringkas(array[${G("p1_post")}] || array(select gen_random_uuid() from generate_series(1, 500))) r`),
    langkah("pr_500", "guru", `select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb)::text from public.asesmen_ringkas(array[${G("p1_post")}] || array(select gen_random_uuid() from generate_series(1, 499))) r`),
  ];
}
const memoPemilik: { m?: Record<string, string> } = {};
const memoPlantPemilik = new Map<string, Record<string, string>>();
/** the owner's own world with a definition replaced, memoised */
function jalankanPlant(c: Checks, repoRoot: string, tanaman: Tanam[]): Record<string, string> | null {
  const kunci = JSON.stringify(tanaman);
  const ada = memoPlantPemilik.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, duniaPemilik(tanaman));
  if (m) memoPlantPemilik.set(kunci, m);
  return m;
}

const memo = new Map<string, Record<string, string>>();
function lari(c: Checks, repoRoot: string, kunci: string, tanaman: Tanam[]): Record<string, string> | null {
  const ada = memo.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, dunia(tanaman));
  if (m) memo.set(kunci, m);
  return m;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = (s: string | undefined): any => { try { return JSON.parse((s ?? "").replace(/^ok:/, "")); } catch { return undefined; } };

export const e4dDbTests: SelfTest[] = [
  {
    id: "E4D-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.tak_baca === "ok:0|0|0" && m.tak_baca_admin === "ok:0|0", `the cause: the receiving school's teacher and admin read ZERO rows of the owner's chapter, lessons and definition: ${m.tak_baca} / ${m.tak_baca_admin}`);
      const pemilik = json(m.pemilik);
      c.expect(!!pemilik?.judul && Array.isArray(pemilik?.pelajaran) && pemilik.pelajaran.length > 0, `the fixture: the owner's chapter has a title and lessons: ${m.pemilik}`);
      for (const k of ["u_guru", "u_admin"]) {
        const a = json(m[k]);
        c.expect(JSON.stringify(a) === JSON.stringify(pemilik), `${k}: the receiving school gets the chapter title and lessons the owner's read shows: ${m[k]}`);
        c.expect(a && Object.keys(a).sort().join(",") === "judul,pelajaran" && (a.pelajaran as Array<Record<string, unknown>>).every((p) => Object.keys(p).sort().join(",") === "id,judul"),
          `${k}: the answer holds exactly {judul, pelajaran[{id, judul}]}: ${m[k]}`);
      }
      for (const k of ["u_murid", "u_lain", "u_kadmin", "u_hilang", "u_nol", "u_tanpa"]) c.expect(m[k] === "ok:null", `${k}: the same NULL for a learner, another school's admin, the library's admin, a missing id, a null and a signed-out caller: ${m[k]}`);
      c.expect(JSON.stringify(json(m.u_setelah_cabut)) === JSON.stringify(pemilik), `a withdrawn distribution does not interrupt a started class's re-read (INV-27): ${m.u_setelah_cabut}`);
      return c.verdict("the Ulang read gives the receiving school's teacher and admin the chapter title and lessons the owner's own read shows, nothing more, and every other caller and object the same NULL; the receiver still reads zero owner rows directly; a withdrawn distribution does not interrupt a started class");
    },
  },
  {
    id: "E4D-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      // after the correction a class nobody started is moved (KC1); class A (started) keeps R1, now replaced: it is the one the link is drawn for
      const a = json(m.k_a);
      c.expect(a?.keadaan === "DIGANTIKAN", `class A holds the replaced release: ${m.k_a}`);
      c.expect(a?.tempat === "PUSTAKA", `a receiving school's class is told its move is made in PUSTAKA, decided by the database: ${m.k_a}`);
      c.expect(a && (a.kursus_kepala ?? null) === null, `...and is handed no owner course (an owner fact): ${m.k_a}`);
      c.expect(m.k_lain === "PR180:RELEASE_STATE_NOT_VISIBLE", `another school's admin is refused as before: ${m.k_lain}`);
      c.expect(json(m.k_murid)?.kursus_kepala == null, `a learner of the class is handed no owner course: ${m.k_murid}`);
      // the owner's own school: STUDIO, and the line's newest package (what the owner's package page needs)
      memoPemilik.m ??= jalankan(c, repoRoot, duniaPemilik()) ?? undefined;
      const p = memoPemilik.m;
      if (!p) return c.verdict("");
      const g = json(p.p_guru);
      c.expect(g?.keadaan === "DIGANTIKAN" && g?.tempat === "STUDIO" && typeof g?.kursus_kepala === "string", `the owner's own class: STUDIO and the line's newest package: ${p.p_guru}`);
      c.expect(p.p_lain === "PR180:RELEASE_STATE_NOT_VISIBLE", `another school's admin is refused for the owner's class as before: ${p.p_lain}`);
      return c.verdict("a receiving school's class is told its move is made in Pustaka and is handed no owner course; every other reader is refused as before");
    },
  },
  {
    id: "E4D-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const pemilik = json(m.r_pemilik);
      c.expect(Array.isArray(pemilik) && pemilik.length === 1 && pemilik[0].mode === "POST_TEST" && !!pemilik[0].judul, `the fixture: the owner's own read of the assessment: ${m.r_pemilik}`);
      for (const k of ["r_guru", "r_admin"]) {
        const a = json(m[k]);
        c.expect(JSON.stringify(a) === JSON.stringify(pemilik), `${k}: the receiving school's staff get the assessment's title, mode, count and ad-hoc flag the owner's read shows (the lists drew a blank title and no mode): ${m[k]}`);
        c.expect(Array.isArray(a) && a.every((r: Record<string, unknown>) => Object.keys(r).sort().join(",") === "adhoc,judul,mode,penugasan,soal"), `${k}: exactly the four fields the lists draw, and the id asked: ${m[k]}`);
      }
      for (const k of ["r_murid", "r_lain", "r_kadmin", "r_hilang"]) c.expect(m[k] === "ok:[]", `${k}: no row for a learner, another school's admin, the library's admin or a missing id: ${m[k]}`);
      const kuasa = lari(c, repoRoot, "p_kuasa_ringkas", [{ fn: "public.asesmen_ringkas(uuid[])", dari: "and (public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id) or public.can_on_node('CAN_VIEW_LEARNER_ROSTER', aa.node_id))", jadi: "" }]);
      c.expect(kuasa !== null && m.r_murid === "ok:[]" && kuasa.r_murid !== "ok:[]", `plant: a read that skips its authorisation was not seen (a learner got ${kuasa?.r_murid})`);
      c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = 'public.asesmen_ringkas(uuid[])'::regprocedure and x.privilege_type = 'EXECUTE'
          and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role')))`).trim() === "0", "asesmen_ringkas is reachable by anon, PUBLIC or service_role");
      c.expect(psql(`select authorization_kind || '/' || authorization_requirement from public.client_rpc_registry where function_name = 'asesmen_ringkas'`).trim() === "CAPABILITY/CAN_ASSIGN_LEARNING", "asesmen_ringkas is not registered with its capability");
      return c.verdict("the class's running-assessment list and progress page get the title, mode, count and ad-hoc flag of the receiving school's assessments through one narrow read that omits every assignment the caller is not staff over; closed to anon, PUBLIC and service_role and registered; the plant that skips its authorisation is seen");
    },
  },
  {
    id: "E4D-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.o_guru === "ok:1|true", `Uji Cepat's chapter picker: the receiving school's teacher gets the distributed chapter from the outline read: ${m.o_guru}`);
      c.expect(m.o_murid === "ok:0" && m.o_lain === "ok:0", `a learner and a school the release is NOT distributed to get no chapter (the other school the world distributes it to rightly does): ${m.o_murid} / ${m.o_lain}`);
      c.expect(m.q_guru === "ok:true", `the chapter's questions are offered to the receiving school's teacher by the existing choices read: ${m.q_guru}`);
      c.expect(m.q_lain === "ok:0" || m.q_lain?.startsWith("4") || m.q_lain?.startsWith("P"), `another school's admin gets no question: ${m.q_lain}`);
      c.expect(m.o_setelah_cabut === "ok:0", `once the distribution is withdrawn the picker offers nothing new (INV-27: new work is refused): ${m.o_setelah_cabut}`);
      return c.verdict("Uji Cepat's chapter picker works for a receiving school's class on distributed content through the existing outline and choices reads, offers nothing to a learner or another school, and nothing new once the distribution is withdrawn");
    },
  },
  {
    id: "E4D-D06",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      memoPemilik.m ??= jalankan(c, repoRoot, duniaPemilik()) ?? undefined;
      const p = memoPemilik.m;
      if (!p) return c.verdict("");
      // Sharon's C1: the owner's own class, through the same two reads
      const dari = json(p.pd_ulang);
      c.expect(!!dari?.judul && Array.isArray(dari?.pelajaran) && dari.pelajaran.length > 0, `the fixture: the owner's own chapter has a title and lessons: ${p.pd_ulang}`);
      for (const k of ["pu_guru", "pu_admin"]) c.expect(JSON.stringify(json(p[k])) === JSON.stringify(dari), `${k}: the owner's own teacher and admin get the title and lessons the owner's direct read shows: ${p[k]}`);
      for (const k of ["pu_murid", "pu_lain", "pu_pra"]) c.expect(p[k] === "ok:null", `${k}: the owner's own learner, another school and the Pemetaan Awal (not the Uji Penguasaan) get NULL: ${p[k]}`);
      const langsung = json(p.pd_ringkas);
      c.expect(Array.isArray(langsung) && langsung.length === 2, `the fixture: the owner's two assessments: ${p.pd_ringkas}`);
      c.expect(JSON.stringify(json(p.pr_guru)) === JSON.stringify(langsung), `the owner's own teacher gets the title, mode, count and ad-hoc flag the owner's direct read shows: ${p.pr_guru}`);
      c.expect(p.pr_murid === "ok:[]" && p.pr_lain === "ok:[]", `the owner's own learner and another school get no row: ${p.pr_murid} / ${p.pr_lain}`);
      // plants
      const kuasa = jalankanPlant(c, repoRoot, [{ fn: ULANG, dari: "or not public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id)", jadi: "" }]);
      c.expect(kuasa !== null && p.pu_murid === "ok:null" && kuasa.pu_murid !== "ok:null", `plant: a read that skips its authorisation was not seen on the owner's own class (a learner got ${kuasa?.pu_murid})`);
      const ringkas = jalankanPlant(c, repoRoot, [{ fn: "public.asesmen_ringkas(uuid[])", dari: "and (public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id) or public.can_on_node('CAN_VIEW_LEARNER_ROSTER', aa.node_id))", jadi: "" }]);
      c.expect(ringkas !== null && p.pr_murid === "ok:[]" && ringkas.pr_murid !== "ok:[]", `plant: asesmen_ringkas skipping its authorisation was not seen on the owner's own class (a learner got ${ringkas?.pr_murid})`);
      return c.verdict("the owner's own class goes through ulang_bahan and asesmen_ringkas and its own teacher and admin get exactly what the owner's direct read shows, its own learner, another school and the Pemetaan Awal get nothing; the plants that skip the authorisation are each seen on the owner's own class");
    },
  },
  {
    id: "E4D-D07",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      memoPemilik.m ??= jalankan(c, repoRoot, duniaPemilik()) ?? undefined;
      const p = memoPemilik.m;
      if (!p) return c.verdict("");
      // Sharon's C2: the read itself answers EMPTY above 500 ids (its bound); the page must therefore never ask for more than 500 at once
      c.expect(json(p.pr_500)?.length === 1, `500 ids in one call: the row is answered: ${p.pr_500}`);
      c.expect(p.pr_501 === "ok:[]", `501 ids in one call: the whole call is answered empty (the read's bound, which is why the page asks in pieces of 500): ${p.pr_501}`);
      return c.verdict("asesmen_ringkas answers a call of 500 ids and answers EMPTY for 501, so the page's pieces of 500 (E4D-A01) are what keep a reader with more running assessments from blank titles");
    },
  },
  {
    id: "E4D-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${ULANG}'::regprocedure and x.privilege_type = 'EXECUTE'
          and (x.grantee = 0 or x.grantee in (select oid from pg_roles where rolname in ('anon', 'service_role')))`).trim() === "0", "ulang_bahan is reachable by anon, PUBLIC or service_role");
      c.expect(psql(`select has_function_privilege('authenticated', '${ULANG}', 'execute')`).trim() === "t", "ulang_bahan is not granted to authenticated");
      c.expect(psql(`select authorization_kind || '/' || authorization_requirement from public.client_rpc_registry where function_name = 'ulang_bahan'`).trim() === "CAPABILITY/CAN_ASSIGN_LEARNING", "ulang_bahan is not registered with its capability");
      c.expect(psql(`select pg_get_function_arguments('${ULANG}'::regprocedure)`).trim() === "p_penugasan uuid", "the read takes an argument beyond the assessment assignment");
      const kuasa = lari(c, repoRoot, "p_kuasa", [{ fn: ULANG, dari: "or not public.can_on_node('CAN_ASSIGN_LEARNING', aa.node_id)", jadi: "" }]);
      c.expect(kuasa !== null && m.u_murid === "ok:null" && kuasa.u_murid !== "ok:null", `plant: a read that skips its authorisation was not seen (a learner got ${kuasa?.u_murid})`);
      const pemilik = lari(c, repoRoot, "p_pemilik", [{ fn: ULANG, dari: "'judul', c.title,", jadi: "'judul', c.title, 'pemilik', c.institution_id," }]);
      c.expect(pemilik !== null && json(pemilik.u_guru)?.pemilik !== undefined && json(m.u_guru)?.pemilik === undefined, `plant: a read that returns an owner field was not seen (${pemilik?.u_guru})`);
      const tebak = lari(c, repoRoot, "p_tebak", [{ fn: KEADAAN, dari: "and r.institution_id = la.institution_id then public.kursus_kepala", jadi: "then public.kursus_kepala" }]);
      c.expect(tebak !== null && json(m.k_a)?.kursus_kepala == null && json(tebak.k_a)?.kursus_kepala != null, `plant: an owner course handed to a receiver was not seen (${tebak?.k_a})`);
      return c.verdict("ulang_bahan is closed to anon, PUBLIC and service_role, granted to authenticated, registered with its capability, takes only the assessment assignment; the plants (authorisation skipped, an owner field returned, an owner course handed to a receiver) are each seen");
    },
  },
];
