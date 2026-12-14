/**
 * E7b · C-8 / L-71: a HEAD OF DEPARTMENT reports a wrong key, within their own appointment (migration 20270201100000; Sharon's six conditions of
 * 13 Dec, E7B-DESIGN-MARKS.md; E7B-DESIGN.md §8).
 *
 * One scenario over the C1W harness (the cycle school, which OWNS the package its class sat), rolled back, like E7's. A department node with its
 * head (`kadep`, `kadep2`), a SIBLING department with its own head (`hodlain`), a head over the whole school (`hodakar`), a dean (`dekan`).
 * The class under the first department sat the package's pre-test (finished); a second class under the sibling department sat the same questions
 * (one sitting moved there by the harness) so that one question is presented both inside and outside the first department.
 *
 *   E7B-D01  the read, kunci_soal_lingkup: a head of the department, a second head and a head over the school read the questions; a head of the
 *            sibling department, a dean, a teacher, the school's admin, a learner, another school's admin and a head of another school, a signed-out
 *            caller, a missing node, a null node and a malformed cursor ALL get the same refusal; the answer's keys are exactly the listed fields
 *            (key-set equality on the answer, every question and every option: no learner, sitting, class, answer, option count or score); a
 *            question presented inside and outside appears once with the inside count only; one presented only outside is absent; a revoked
 *            appointment is refused; the reported question comes first, the cursor is a keyset and reveals nothing
 *   E7B-D02  the raise now agrees with the read (ONE authority): the department's head raises, the sibling department's head and a dean are
 *            refused (the old school-wide branch is gone), a head over the school raises; for every person the read and the raise give the same
 *            verdict; the reporter's state is read only by the one who may raise; E7's own refusal for a learner still stands
 *   E7B-D03  the node page's two counts, kunci_soal_ringkas: none, then one reported, then one decided after the owner's decider dismisses; the same
 *            refusal for every non-case; the outcome a head reads (the question's state)
 *   E7B-D04  the closed doors: grants (aclexplode), the registry rows, the pinned search_path, the signatures (a node and a cursor, no school or
 *            person), the helper reachable by nobody, and a head reads no table
 *   E7B-D05  plants, each seen against the changed code: a dean admitted, the scope containment removed, a second, disagreeing copy of the check in
 *            the read, a field added to the answer, an out-of-scope sitting counted, the old school-wide raise restored
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan, paksa } from "./c1w.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
type Tanam = { fn: string; dari: string; jadi: string };

const HELPER = "public.kunci_hod_lingkup(uuid,uuid)";
const BACA = "public.kunci_soal_lingkup(uuid,text)";
const PELAPOR = "public.kunci_pelapor_sekolah(uuid,uuid)";
const RINGKAS = "public.kunci_soal_ringkas(uuid)";
const REFUSED = "PR230:REPORT_NOT_ALLOWED";

const dept = "current_setting('c1.dept')::uuid";
const baca = (k: string, siapa: string | null, node: string, after: string | null = null) =>
  langkah(k, siapa, `select public.kunci_soal_lingkup(${node}, ${after === null ? "null" : lit(after)})::text`);
const ringkas = (k: string, siapa: string | null, node: string) => langkah(k, siapa, `select public.kunci_soal_ringkas(${node})::text`);
const kirim = (k: string, siapa: string | null, item: string, sebab = "KEY_WRONG") =>
  langkah(k, siapa, `select public.kunci_laporan_kirim(${item}, ${lit(sebab)}, null)::text`);
const saya = (k: string, siapa: string | null, item: string) => langkah(k, siapa, `select public.kunci_laporan_saya(array[${item}])::text`);
const hitung = (sql: string) => `select (${sql})::text`;
const X = G("x");
const Z = G("z");

const ORANG = ["kadep", "kadep2", "hodakar", "hodlain", "dekan", "guru", "admin", "m1", "lain", "bkadep"] as const;

/** The world: the class sat; the second class (under the sibling department) holds a sitting of the same questions; the people. */
function dunia(tanaman: Tanam[] = [], tambah: string[] = []): string[] {
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1'); perform pg_temp.c1_draf('d1');`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    `perform pg_temp.c1_murid('m2'); perform pg_temp.c1_duduk('m2', ${G("p1_pre")}, true, true, 's2');`,
    `perform set_config('c1.x_kelas', (select coalesce(s.class_node_id, s.cohort_node_id)::text from public.assessment_sessions s where s.id = ${G("s1")}), true);`,
    `perform set_config('c1.dept', (select n.parent_id::text from public.org_nodes n where n.id = ${G("x_kelas")}), true);`,
    // the question the class met FIRST (X) and the LAST one (Z): reported questions come first, so Z is reported to show it
    `perform set_config('c1.x', (select p.item_id::text from public.presented_items p where p.session_id = ${G("s1")} order by p.item_id limit 1), true);`,
    `perform set_config('c1.z', (select p.item_id::text from public.presented_items p where p.session_id = ${G("s1")} order by p.item_id desc limit 1), true);`,
    // a SIBLING department (same kind, same parent) with a class; the second learner's sitting is MOVED there by the harness
    lakukan(null, `with ins as (insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, n.kind, 'Jurusan E7b lain ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = ${dept} returning id) select set_config('c1.dept2', ins.id::text, true) from ins`),
    lakukan(null, `with ins as (insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, ${G("dept2")}, 'CLASS', 'Kelas E7b lain ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = ${G("x_kelas")} returning id) select set_config('c1.kelas2', ins.id::text, true) from ins`),
    paksa(`update public.assessment_sessions set class_node_id = ${G("kelas2")} where id = ${G("s2")}`),
    // X was presented in the first department ONLY (the sibling's sitting did not meet it); Z in both
    paksa(`delete from public.presented_items where session_id = ${G("s2")} and item_id = ${X}`),
    // W: a question of the same course that NO sitting in the scope presented (taken out of both papers): it must be ABSENT, never listed with a count of 0
    `perform set_config('c1.w', (select p.item_id::text from public.presented_items p where p.session_id = ${G("s1")} and p.item_id not in (${X}, ${Z}) order by p.item_id limit 1), true);`,
    paksa(`delete from public.presented_items where session_id in (${G("s1")}, ${G("s2")}) and item_id = current_setting('c1.w', true)::uuid`),
    `perform pg_temp.c1_orang('hodlain', 'HEAD_OF_DEPARTMENT', ${G("dept2")});`,
    `perform pg_temp.c1_orang('dekan', 'DEAN', ${dept});`,
    `perform pg_temp.c1_orang('hodakar', 'HEAD_OF_DEPARTMENT', (select o.id from public.org_nodes o where o.institution_id = current_setting('c1.inst')::uuid and o.kind = 'INSTITUTION'));`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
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
export const json = (v: string | undefined): any => {
  try { return JSON.parse((v ?? "").replace(/^ok:/, "")); } catch { return undefined; }
};

/** the probes every reader/plant world answers */
function probe(): string[] {
  const baca1 = (k: string, siapa: string) => baca(k, siapa, dept);
  return [
    langkah("x", null, hitung(X)), langkah("z", null, hitung(Z)), langkah("w", null, hitung(`current_setting('c1.w', true)`)),
    langkah("items_s1", null, hitung(`select string_agg(p.item_id::text, ',' order by p.item_id) from public.presented_items p where p.session_id = ${G("s1")}`)),
    langkah("items_s2", null, hitung(`select string_agg(p.item_id::text, ',' order by p.item_id) from public.presented_items p where p.session_id = ${G("s2")}`)),
    // 1. the read: who may read the department's questions
    ...(["kadep", "kadep2", "hodakar", "hodlain", "dekan", "guru", "admin", "m1", "lain", "bkadep"] as const).map((o) => baca1(`b_${o}`, o)),
    baca("b_anon", null, dept),
    // the head over the school reads the SCHOOL's root: both sittings are inside it
    baca("b_hodakar_raiz", "hodakar", `(select o.id from public.org_nodes o where o.institution_id = current_setting('c1.inst')::uuid and o.kind = 'INSTITUTION')`),
    baca("b_hilang", "kadep", "gen_random_uuid()"),
    baca("b_nol", "kadep", "null::uuid"),
    baca("b_kursor_buruk", "kadep", dept, "bukan-kursor"),
    baca("b_kursor_buruk2", "kadep", dept, "1:00000000-0000-0000-0000-000000000000"),
    baca("b_lain_node", "hodlain", dept, "00000000-0000-0000-0000-000000000000"),
    // the sibling's head reads the SIBLING department: authorised, and only the moved sitting is inside it
    baca("b_hodlain_sendiri", "hodlain", G("dept2")),
    // 2. the raise and the read agree
    ...ORANG.map((o) => kirim(`k_${o}`, o, X)),
    // 3. the reporter's state: only for the one who may raise
    saya("s_kadep", "kadep", X), saya("s_hodlain", "hodlain", X), saya("s_dekan", "dekan", X), saya("s_hodakar", "hodakar", X),
    // 4. reported first, the cursor
    kirim("k_z", "kadep", Z),
    baca("b_urut", "kadep", dept),
    // a FOREIGN cursor (the id of a question of another school) is only a position: it reveals nothing about that question
    lakukan(null, `select set_config('c1.luar', (select i.id::text from public.items i where i.institution_id <> current_setting('c1.inst')::uuid order by i.id limit 1), true)`),
    langkah("luar_id", null, hitung(`select current_setting('c1.luar')`)),
    langkah("b_kursor_luar", "kadep", `select public.kunci_soal_lingkup(${dept}, current_setting('c1.luar'))::text`),
    langkah("n_halaman", null, hitung(`select count(*) from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id = ${G("p1")}`)),
    // 5. the node page's counts
    ringkas("r_0", "kadep", dept), ringkas("r_hodlain", "hodlain", dept), ringkas("r_dekan", "dekan", dept), ringkas("r_guru", "guru", dept), ringkas("r_anon", null, dept),
    ringkas("r_hilang", "kadep", "gen_random_uuid()"), ringkas("r_admin", "admin", dept),
    // 6. a revoked appointment is refused
    paksa(`update public.role_assignments set revoked_at = now() where person_id = ${G("p_kadep2")} and role = 'HEAD_OF_DEPARTMENT'`),
    baca("b_kadep2_dicabut", "kadep2", dept),
    kirim("k_kadep2_dicabut", "kadep2", X),
    // 7. what the head can touch
    langkah("izin", null, hitung(`select string_agg(p.proname || '=' || has_function_privilege('authenticated', p.oid, 'execute')::text || has_function_privilege('anon', p.oid, 'execute')::text
        || has_function_privilege('service_role', p.oid, 'execute')::text || coalesce((select bool_or(a.grantee = 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a), false)::text, ',' order by p.proname)
        from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('kunci_hod_lingkup', 'kunci_soal_lingkup', 'kunci_soal_ringkas', 'kunci_pelapor_sekolah')`)),
    langkah("batas", null, hitung(`select coalesce((select c from pg_roles r, unnest(r.rolconfig) c where r.rolname = 'authenticated' and c like 'statement_timeout=%'), 'none')`)),
    langkah("daftar", null, hitung(`select string_agg(function_name || ':' || exposure || ':' || authorization_kind || ':' || authorization_requirement, ',' order by function_name)
        from public.client_rpc_registry where function_name in ('kunci_soal_lingkup', 'kunci_soal_ringkas')`)),
    langkah("argumen", null, hitung(`select string_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', ',' order by p.proname)
        from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('kunci_soal_lingkup', 'kunci_soal_ringkas')`)),
    langkah("pin", null, hitung(`select string_agg(p.proname || ':' || (p.proconfig is not null and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%'))::text, ',' order by p.proname)
        from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('kunci_hod_lingkup', 'kunci_soal_lingkup', 'kunci_soal_ringkas', 'kunci_pelapor_sekolah')`)),
    // 8. the owner's decider dismisses: the department's head then reads one decided
    lakukan("admin", `select public.kunci_laporan_tolak(current_setting('c1.x')::uuid, 'KEY_STANDS')`),
    ringkas("r_1", "kadep", dept),
    saya("s_kadep_sesudah", "kadep", X),
    baca("b_sesudah", "kadep", dept),
  ];
}

/** the paging world: 205 more questions presented to the first sitting (the harness copies one question), so the department has more than 200 */
function probePaging(): string[] {
  return [
    paksa(`insert into public.items select (jsonb_populate_record(null::public.items, to_jsonb(i) || jsonb_build_object('id', gen_random_uuid()))).* from public.items i, generate_series(1, 205) g where i.id = ${X}`),
    paksa(`insert into public.presented_items (session_id, item_id, institution_id, position)
             select ${G("s1")}, i.id, s.institution_id, 1000 + (row_number() over (order by i.id))::int
               from public.items i, public.assessment_sessions s
              where s.id = ${G("s1")} and i.lesson_id = (select lesson_id from public.items where id = ${X}) and i.id <> ${X}
                and not exists (select 1 from public.presented_items p where p.session_id = s.id and p.item_id = i.id)`),
    langkah("jumlah", null, hitung(`select count(*) from public.presented_items where session_id = ${G("s1")}`)),
    baca("hal1", "kadep", dept),
    langkah("kursor1", "kadep", `select public.kunci_soal_lingkup(${dept}, null)::jsonb ->> 'next'`),
    // the second page: the cursor of the first, read here by the same head
    langkah("hal2", "kadep", `select public.kunci_soal_lingkup(${dept}, public.kunci_soal_lingkup(${dept}, null)::jsonb ->> 'next')::text`),
    langkah("waktu", "kadep", `select public.kunci_soal_lingkup(${dept}, null) is not null`),
  ];
}

/** a raise BETWEEN two pages, in the paging world: the cursor of page 1 is kept, the first question of page 2 is reported, page 2 is read again with the SAME cursor */
function probeEntreHalaman(): string[] {
  return [
    ...probePaging().slice(0, 3),
    baca("a_hal1", "kadep", dept),
    baca("a_hal1_lagi", "kadep", dept),                                   // no state change: the same page, byte for byte
    lakukan("kadep", `select set_config('c1.kursor', public.kunci_soal_lingkup(${dept}, null)::jsonb ->> 'next', true)`),
    langkah("a_kursor", null, hitung(`select current_setting('c1.kursor')`)),
    langkah("a_hal2", "kadep", `select public.kunci_soal_lingkup(${dept}, current_setting('c1.kursor'))::text`),
    lakukan("kadep", `select set_config('c1.r', (public.kunci_soal_lingkup(${dept}, current_setting('c1.kursor'))::jsonb -> 'questions' -> 0 ->> 'item_id'), true)`),
    langkah("a_r", null, hitung(`select current_setting('c1.r')`)),
    kirim("a_raise", "kadep", `current_setting('c1.r')::uuid`),            // reported BETWEEN the two pages
    langkah("a_hal2_sesudah", "kadep", `select public.kunci_soal_lingkup(${dept}, current_setting('c1.kursor'))::text`),
    baca("a_hal1_sesudah", "kadep", dept),
  ];
}

const dasar = () => dunia([], probe());
const satu = (c: Checks, repoRoot: string) => lari(c, repoRoot, "dasar", dasar);

/** key-set equality, on the answer, every question and every option */
const KUNCI_JAWAB = "next,questions";
const KUNCI_SOAL = "item_id,key_corrected,options,presented,stem,stimulus";
const KUNCI_OPSI = "body,is_key,label";
const kunci = (o: any) => Object.keys(o ?? {}).sort().join(",");
function bentukBenar(r: any): string | null {
  if (kunci(r) !== KUNCI_JAWAB) return `answer keys ${kunci(r)}`;
  for (const q of r.questions ?? []) {
    if (kunci(q) !== KUNCI_SOAL) return `question keys ${kunci(q)}`;
    for (const o of q.options ?? []) if (kunci(o) !== KUNCI_OPSI) return `option keys ${kunci(o)}`;
  }
  return null;
}

export const e7bDbTests: SelfTest[] = [
  {
    id: "E7B-D07",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "entre", () => dunia([], probeEntreHalaman()));
      if (!m) return c.verdict("");
      const ids = (v: string | undefined) => (json(v)?.questions ?? []).map((q: any) => q.item_id as string);
      const p1 = ids(m.a_hal1), p2 = ids(m.a_hal2), p2s = ids(m.a_hal2_sesudah), p1s = ids(m.a_hal1_sesudah);
      const r = (m.a_r ?? "").replace(/^ok:/, "");
      c.expect(p1.length === 200 && p2.length > 0 && r.length === 36, `the world has two pages (${p1.length} + ${p2.length}) and a question to report (${r})`);
      // a load with no state change in between is the same page, byte for byte (the order is deterministic)
      c.expect(m.a_hal1 === m.a_hal1_lagi, "two loads of the same page with no change in between differ");
      // reported between the two pages: the question must stay where the traversal expects it, never skipped, never repeated
      c.expect(m.a_raise !== undefined && /"ok": true/.test(m.a_raise), `the raise between the pages was not accepted: ${m.a_raise}`);
      c.expect(p2s.includes(r), "the question reported between two pages vanished from the page it was on (the traversal would skip it, and its confirmation would have no question to sit on)");
      const traversal = [...p1, ...p2s];
      c.expect(new Set(traversal).size === traversal.length, "a question appears on two pages of one traversal after a raise between them");
      const aantal = new Set([...p1, ...p2]);
      c.expect(traversal.length === aantal.size && traversal.every((x) => aantal.has(x)), `the traversal after the raise (${traversal.length}) is not the set it was before (${aantal.size}): a question was skipped or invented`);
      // reported questions come first WITHIN the page that holds them; the reported one is on the page it was on
      c.expect(p2s[0] === r, `after the raise the reported question is first within its own page (first: ${p2s[0]?.slice(0, 4)}, reported: ${r.slice(0, 4)})`);
      c.expect(!p1s.includes(r), "the reported question was also put on page 1 (duplicated across pages)");
      return c.verdict("the paging key is the question's id alone (unique, total, the same tuple as the cursor): a load with no change is the same page byte for byte; a question reported BETWEEN two pages stays on the page it was on (never skipped, never repeated, its "
        + "confirmation keeps its question), moves to the top of that page only, and the traversal of both pages is the same set before and after");
    },
  },
  {
    id: "E7B-D06",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "paging", () => dunia([], probePaging()));
      if (!m) return c.verdict("");
      const p1 = json(m.hal1); const p2 = json(m.hal2);
      const n1 = p1?.questions?.length ?? -1; const n2 = p2?.questions?.length ?? -1;
      c.expect(n1 === 200, `the first page holds 200 questions; read ${n1}`);
      c.expect(typeof p1?.next === "string" && /^[0-9a-f-]{36}$/.test(p1.next), `the first page carries a cursor: ${p1?.next}`);
      c.expect(n2 > 0, `the second page holds the rest; read ${n2}`);
      const ids = [...(p1?.questions ?? []), ...(p2?.questions ?? [])].map((q: any) => q.item_id);
      c.expect(new Set(ids).size === ids.length, "no question appears on two pages");
      c.expect(ids.length >= 205, `the two pages together hold every question (at least the 205 added): ${ids.length}`);
      c.expect(p2?.next === null, `the last page carries no cursor: ${p2?.next}`);
      c.expect(bentukBenar(p1) === null && bentukBenar(p2) === null, "every page carries exactly the listed fields");
      return c.verdict("with more than 200 questions in the department a page holds exactly 200 and a cursor, the next page holds the rest with no cursor, no question appears twice and none is dropped (never silently cut); every page carries exactly the listed fields");
    },
  },
  {
    id: "E7B-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      for (const [k, w] of [["b_hodlain", "a head of the SIBLING department"], ["b_dekan", "a dean"], ["b_guru", "a teacher"], ["b_admin", "the school's admin"], ["b_m1", "a learner"],
        ["b_lain", "another school's admin"], ["b_bkadep", "a head of another school"], ["b_anon", "a signed-out caller"], ["b_hilang", "a missing node"], ["b_nol", "a null node"],
        ["b_kursor_buruk", "a malformed cursor"], ["b_kursor_buruk2", "a cursor in the old «rank:id» form"], ["b_lain_node", "the sibling's head naming the first department with a cursor"],
        ["b_kadep2_dicabut", "a head whose appointment was revoked"]]) harap(k, REFUSED, `${w} reading the department's questions`);
      const baik = ["b_kadep", "b_kadep2", "b_hodakar"];
      for (const k of baik) {
        const r = json(m[k]);
        c.expect(r !== undefined && bentukBenar(r) === null, `${k}: the shape is not exactly the listed fields (${r === undefined ? m[k] : bentukBenar(r)})`);
        c.expect((r?.questions?.length ?? 0) >= 2, `${k}: reads ${r?.questions?.length} question(s); expected the package's questions`);
      }
      // inside, outside and the whole school: each question is counted inside only; a question presented only outside is absent
      const dalam = json(m.b_kadep)?.questions ?? [];
      const luar = json(m.b_hodlain_sendiri)?.questions ?? [];
      const sekolah = json(m.b_hodakar_raiz)?.questions ?? [];
      const s1 = (m.items_s1 ?? "").replace(/^ok:/, "").split(",").filter(Boolean);
      const s2 = (m.items_s2 ?? "").replace(/^ok:/, "").split(",").filter(Boolean);
      const hitungDi = (qs: any[], id: string) => qs.find((q: any) => q.item_id === id)?.presented ?? 0;
      c.expect(s1.length > 0 && s2.length > 0, "both sittings presented questions");
      for (const id of new Set([...s1, ...s2])) {
        c.expect(hitungDi(dalam, id) === (s1.includes(id) ? 1 : 0), `question ${id.slice(0, 8)}: inside the department the count is ${hitungDi(dalam, id)}; expected ${s1.includes(id) ? 1 : 0}`);
        c.expect(hitungDi(luar, id) === (s2.includes(id) ? 1 : 0), `question ${id.slice(0, 8)}: inside the sibling department the count is ${hitungDi(luar, id)}; expected ${s2.includes(id) ? 1 : 0}`);
        c.expect(hitungDi(sekolah, id) === hitungDi(dalam, id) + hitungDi(luar, id), `question ${id.slice(0, 8)}: the head over the school counts ${hitungDi(sekolah, id)}; expected the two added`);
      }
      // a question of the same course that no sitting in the scope presented is ABSENT, never listed with a count of 0
      const w = (m.w ?? "").replace(/^ok:/, "");
      c.expect(w.length === 36, "the world has a question of the course that no sitting in the scope presented");
      for (const [nama, qs] of [["the department", dalam], ["the sibling department", luar], ["the school", sekolah]] as const)
        c.expect(!qs.some((q: any) => q.item_id === w) && qs.every((q: any) => q.presented >= 1), `${nama}: an unpresented question is listed or a question carries a count below 1 (${qs.map((q: any) => q.presented)})`);
      // the department also lists the questions of OTHER finished sittings of its classes (the seeded fixture's); it lists every one of ITS sitting's questions
      c.expect(s1.every((id) => hitungDi(dalam, id) === 1) && s2.every((id) => hitungDi(luar, id) === 1), "each department lists every question its own sitting presented");
      // reported first (X and Z), then by id; the cursor is null when everything fits
      const urut = json(m.b_urut)?.questions ?? [];
      const lapor = [(m.x ?? "").replace(/^ok:/, ""), (m.z ?? "").replace(/^ok:/, "")];
      const adaLain = urut.some((q: any) => !lapor.includes(q.item_id));
      const pertama = urut.findIndex((q: any) => !lapor.includes(q.item_id));
      c.expect(!adaLain || urut.slice(0, pertama).every((q: any) => lapor.includes(q.item_id)) && urut.slice(pertama).every((q: any) => !lapor.includes(q.item_id)),
        `reported questions come first: ${urut.map((q: any) => q.item_id.slice(0, 4) + (lapor.includes(q.item_id) ? "*" : "")).join(" ")}`);
      const luarId = (m.luar_id ?? "").replace(/^ok:/, "");
      const harapLuar = urut.filter((q: any) => q.item_id > luarId).map((q: any) => q.item_id);
      const dapatLuar = (json(m.b_kursor_luar)?.questions ?? []).map((q: any) => q.item_id);
      c.expect(luarId.length === 36 && JSON.stringify(dapatLuar) === JSON.stringify(harapLuar), `a cursor naming a question of another school is a position only: read ${dapatLuar.length} question(s) [${dapatLuar.map((x: string) => x.slice(0, 4))}], expected the ${harapLuar.length} after it [${harapLuar.map((x: string) => x.slice(0, 4))}] (cursor ${luarId.slice(0, 4)}; reported ${lapor.map((x: string) => x.slice(0, 4))}; page ${urut.map((q: any) => q.item_id.slice(0, 4))})`);
      c.expect(json(m.b_urut)?.next === null, `the cursor is null when every question fits on the page: ${json(m.b_urut)?.next}`);
      c.expect((json(m.b_sesudah)?.questions?.length ?? -1) === dalam.length, "after a decision the same questions are listed");
      return c.verdict("a head of the department, a second head and a head over the school read the questions at or below the node; a head of the sibling department, a dean, a teacher, the school's admin, a learner, another school's "
        + "admin and head, a signed-out caller, a missing and a null node, a malformed cursor and a revoked appointment ALL get PR230 REPORT_NOT_ALLOWED; the answer, every question and every option carry exactly the listed "
        + "fields (key-set equality: no learner, sitting, class, answer, option count or score); a question presented inside and outside is counted inside only; the reported question comes first");
    },
  },
  {
    id: "E7B-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      const BARU = `ok:{"ok": true, "baru": true, "sudah": false}`;
      const TAMBAH = `ok:{"ok": true, "baru": false, "sudah": false}`;
      harap("k_kadep", BARU, "the department's head raising");
      harap("k_kadep2", TAMBAH, "the department's second head raising: the same open report, one more raise");
      harap("k_hodakar", TAMBAH, "a head over the whole school raising");
      for (const [k, w] of [["k_hodlain", "the SIBLING department's head (the old school-wide branch is gone)"], ["k_dekan", "a dean"], ["k_guru", "a teacher of ANOTHER class"], ["k_admin", "the school's admin"],
        ["k_m1", "a learner"], ["k_lain", "another school's admin"], ["k_bkadep", "another school's head"], ["k_kadep2_dicabut", "a head whose appointment was revoked"]]) {
        if (k === "k_guru") continue; // the harness teacher teaches the class of the first sitting: accepted, not part of this comparison
        harap(k, REFUSED, `${w} raising`);
      }
      // ONE authority: for every person the read and the raise agree
      for (const o of ORANG) {
        if (o === "guru") continue;
        const leser = (m[`b_${o}`] ?? "") !== REFUSED;
        const pelapor = (m[`k_${o}`] ?? "") !== REFUSED;
        c.expect(leser === pelapor, `${o}: the read says ${leser ? "allowed" : "refused"} and the raise says ${pelapor ? "allowed" : "refused"}; they must agree (one authority)`);
      }
      c.expect(json(m.s_kadep)?.length === 1 && json(m.s_kadep)[0].status === "OPEN", `the reporter's state for the department's head: ${m.s_kadep}`);
      harap("s_hodlain", "ok:[]", "the sibling department's head reading the reporter's state");
      harap("s_dekan", "ok:[]", "a dean reading the reporter's state");
      c.expect(json(m.s_hodakar)?.length === 1, `a head over the school reads the state too: ${m.s_hodakar}`);
      return c.verdict("the department's head raises (a new report), a second head and a head over the school add a raise; the SIBLING department's head, a dean, the school's admin, a learner, another school's admin and head, and a "
        + "head whose appointment was revoked all get PR230 REPORT_NOT_ALLOWED; for every person the read and the raise give the SAME verdict (one authority); the reporter's state is read only by those who may raise");
    },
  },
  {
    id: "E7B-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      c.expect(json(m.r_0)?.dilaporkan === 2 && json(m.r_0)?.diputuskan === 0, `the department's head after two reports (X and Z): ${m.r_0}`);
      c.expect(kunci(json(m.r_0)) === "dilaporkan,diputuskan" && kunci(json(m.r_1)) === "dilaporkan,diputuskan" && Number.isInteger(json(m.r_0)?.dilaporkan) && Number.isInteger(json(m.r_0)?.diputuskan),
        `the counts' answer carries exactly two integers (no item, school or reporter): ${m.r_0}`);
      for (const [k, w] of [["r_hodlain", "the sibling department's head"], ["r_dekan", "a dean"], ["r_guru", "a teacher"], ["r_anon", "a signed-out caller"], ["r_hilang", "a missing node"], ["r_admin", "the school's admin"]])
        harap(k, REFUSED, `${w} reading the counts`);
      c.expect(json(m.r_1)?.dilaporkan === 2 && json(m.r_1)?.diputuskan === 1, `after the owner's decider dismisses one: ${m.r_1}`);
      c.expect(json(m.s_kadep_sesudah)?.[0]?.status === "DISMISSED" && json(m.s_kadep_sesudah)?.[0]?.kode === "KEY_STANDS", `the outcome the head reads on the question: ${m.s_kadep_sesudah}`);
      return c.verdict("the node page's counts: two questions reported, none decided; after the owner's decider dismisses one, one decided and the question reads «dismissed» with its closed code; the sibling department's head, a dean, a teacher, "
        + "a signed-out caller, a missing node and the school's admin all get PR230 REPORT_NOT_ALLOWED");
    },
  },
  {
    id: "E7B-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      if (!m) return c.verdict("");
      const harap = (k: string, nilai: string, sebab: string) => c.expect(m[k] === nilai, `${sebab}: read ${m[k]}; expected ${nilai}`);
      harap("izin", "ok:kunci_hod_lingkup=falsefalsefalsefalse,kunci_pelapor_sekolah=falsefalsefalsefalse,kunci_soal_lingkup=truefalsefalsefalse,kunci_soal_ringkas=truefalsefalsefalse",
        "grants: the two client reads executable by authenticated alone (no PUBLIC, anon or service_role); the helper and kunci_pelapor_sekolah by nobody");
      c.expect(/^ok:statement_timeout=\d+(ms|s|min)$/.test(m.batas ?? ""), `a client call has a time limit that fails closed (a pathological page is cancelled by the database, never a hang): read ${m.batas}`);
      harap("daftar", "ok:kunci_soal_lingkup:STAFF:SCOPE:HEAD_OF_DEPARTMENT,kunci_soal_ringkas:STAFF:SCOPE:HEAD_OF_DEPARTMENT", "the two registry rows");
      harap("argumen", "ok:kunci_soal_lingkup(p_node uuid, p_after text),kunci_soal_ringkas(p_node uuid)", "the signatures: a node and a cursor; no school, no person");
      harap("pin", "ok:kunci_hod_lingkup:true,kunci_pelapor_sekolah:true,kunci_soal_lingkup:true,kunci_soal_ringkas:true", "every function pins its search_path");
      return c.verdict("the two client reads are executable by authenticated alone, the helper and kunci_pelapor_sekolah by nobody, each client read registered once as SCOPE / HEAD_OF_DEPARTMENT, none takes a school or "
        + "a person as an argument and every function pins its search_path");
    },
  },
  {
    id: "E7B-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = satu(c, repoRoot);
      const plants: Array<{ nama: string; tanam: Tanam | Tanam[] }> = [
        { nama: "dean", tanam: { fn: HELPER, dari: "ra.role = 'HEAD_OF_DEPARTMENT'", jadi: "ra.role in ('HEAD_OF_DEPARTMENT', 'DEAN')" } },
        { nama: "scope", tanam: { fn: HELPER, dari: " and n.jalur @> array[ra.scope_node_id]", jadi: "" } },
        { nama: "salinan", tanam: { fn: BACA, dari: "not public.kunci_hod_lingkup(v_me, p_node)", jadi: "not exists (select 1 from public.role_assignments ra where ra.person_id = v_me and ra.role in ('HEAD_OF_DEPARTMENT', 'DEAN') and ra.revoked_at is null)" } },
        { nama: "bidang", tanam: { fn: BACA, dari: "'presented', q.disajikan)", jadi: "'presented', q.disajikan, 'sesi', (select string_agg(st.id::text, ',') from sit st))" } },
        { nama: "luar", tanam: { fn: BACA, dari: "     and pl.jalur @> array[p_node]\n", jadi: "\n" } },
        { nama: "sembarang", tanam: [{ fn: BACA, dari: "       and exists (select 1 from public.presented_items p join sit on sit.id = p.session_id where p.item_id = k.item_id)\n", jadi: "\n" },
          { fn: BACA, dari: "      join hitung hi on hi.item_id = h.item_id", jadi: "      left join hitung hi on hi.item_id = h.item_id" },
          { fn: BACA, dari: "select h.item_id, hi.n as disajikan,", jadi: "select h.item_id, coalesce(hi.n, 0) as disajikan," }] },
        { nama: "ringkas", tanam: { fn: RINGKAS, dari: "jsonb_build_object('dilaporkan', count(*),", jadi: "jsonb_build_object('item', min(r.item_id), 'dilaporkan', count(*)," } },
        { nama: "sekolah", tanam: { fn: PELAPOR, dari: "or public.kunci_hod_lingkup(p_person, coalesce(s.class_node_id, s.cohort_node_id))", jadi: "or exists (select 1 from public.role_assignments ra where ra.person_id = p_person and ra.role = 'HEAD_OF_DEPARTMENT' and ra.revoked_at is null and ra.institution_id = s.institution_id)" } },
      ];
      const hasil = plants.map((p) => ({ p, w: lari(c, repoRoot, `plant-${p.nama}`, () => dunia([p.tanam].flat(), probe())) }));
      if (!m || hasil.some((h) => !h.w)) return c.verdict("");
      const W = Object.fromEntries(hasil.map((h) => [h.p.nama, h.w!]));
      // each plant is SEEN: the real answer next to the planted one
      c.expect(m.b_dekan === REFUSED && W.dean.b_dekan !== REFUSED, `plant dean: the dean reads the questions (planted ${W.dean.b_dekan?.slice(0, 40)}; unplanted ${m.b_dekan})`);
      c.expect(m.k_dekan === REFUSED && W.dean.k_dekan !== REFUSED, `plant dean: the dean raises (planted ${W.dean.k_dekan}; unplanted ${m.k_dekan}): both reads and raises follow the ONE helper`);
      c.expect(m.b_hodlain === REFUSED && W.scope.b_hodlain !== REFUSED, `plant scope: the sibling department's head reads (planted ${W.scope.b_hodlain?.slice(0, 40)})`);
      c.expect(m.k_hodlain === REFUSED && W.scope.k_hodlain !== REFUSED, `plant scope: the sibling department's head raises (planted ${W.scope.k_hodlain})`);
      c.expect(W.salinan.b_dekan !== REFUSED && W.salinan.k_dekan === REFUSED, `plant second copy: a dean reads (${W.salinan.b_dekan?.slice(0, 40)}) while the raise still refuses (${W.salinan.k_dekan}): the disagreement is seen`);
      const bi = json(W.bidang.b_kadep); c.expect(bi !== undefined && bentukBenar(bi) !== null, `plant field: a field added to the answer is seen by the key-set check (${bi === undefined ? W.bidang.b_kadep : bentukBenar(bi)})`);
      const lu = json(W.luar.b_kadep)?.questions ?? []; c.expect(lu.some((q: any) => q.presented === 2), `plant out-of-scope sitting: the department's count is ${lu.map((q: any) => q.presented)}; expected the 2 that shows the plant`);
      const sem = json(W.sembarang.b_kadep)?.questions ?? [];
      c.expect(sem.some((q: any) => q.presented < 1), `plant every question of the course: the unpresented question comes back with a count below 1 (${sem.map((q: any) => q.presented)}); unplanted none does`);
      c.expect(kunci(json(W.ringkas.r_0)) !== "dilaporkan,diputuskan", `plant counts: an item id added to the counts is seen by the key-set check (${W.ringkas.r_0})`);
      c.expect(m.k_hodlain === REFUSED && W.sekolah.k_hodlain !== REFUSED && W.sekolah.b_hodlain === REFUSED, `plant school-wide raise: the sibling department's head raises (${W.sekolah.k_hodlain}) while the read refuses: the old E7 branch is seen`);
      return c.verdict("each plant is seen against the changed code: a dean admitted by the helper (reads AND raises), the scope containment removed (the sibling department's head reads and raises), a second disagreeing copy of the check in "
        + "the read (a dean reads, the raise refuses), a field added to the answer (the key-set check), an item id added to the counts, every question of the course listed (count 0), an out-of-scope sitting counted (presented 2 inside), the old school-wide raise restored (the sibling department's head raises)");
    },
  },
];
