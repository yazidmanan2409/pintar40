/**
 * E2a · the DATABASE holds the content check at the mark, the approval, the seal and the publication (migration 20270131120000;
 * Sharon's B8 binding and her HIGH test; Z-UX's probe, claude/audit-79-world 76167ab9). Before it, the screen ran the check before
 * «Tandai lolos pemeriksaan» and nothing else did: a direct call, or an UPDATE of courses.status through the data API, marked a
 * package never checked or carrying an open ERROR, and the reviewer's approval read the mark as «checked».
 *
 * One world by product calls over the C1W harness, rolled back: a draft package uploaded by the school's teacher, a head of
 * department who reviews, the school's administrator (CAN_DRAFT and CAN_REVIEW both).
 *
 *   E2A-D01  the mark: no check run; an open ERROR; the same through the data API; after a clear attempt: each refused
 *   E2A-D02  the mark after a check on clean content holds; an edit after the mark makes it stale; a mark that no run backs is stale
 *   E2A-D03  the HIGH test: the reviewer's approval runs the check again and refuses an open ERROR, whatever the mark says; likewise the seal
 *   E2A-D04  the observation (Sharon, 8 Dec): nobody, with both CAN_DRAFT and CAN_REVIEW or not, acknowledges or downgrades an ERROR
 *   E2A-D05  the run record and the helpers are the database's own: no client role reads, writes or calls them
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, langkah, lakukan } from "./c1w.test";
import { psql } from "./bob26.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const GUARD = "public.enforce_content_status()";
type Tanam = { fn: string; dari: string; jadi: string };
const P_GUARD: Tanam = { fn: GUARD, dari: "perform public.content_check_assert(new.id, old.status, new.status);", jadi: "null;" };
// Sharon's F1: the loose flag test put back (any non-empty pintar.koreksi_kunci exempts a change from the check)
const P_LONGGAR: Tanam = { fn: GUARD, dari: "and not public.koreksi_kunci_berwenang('courses', to_jsonb(new)) then", jadi: "and coalesce(current_setting('pintar.koreksi_kunci', true), '') = '' then" };
const P_ULANG: Tanam = { fn: "public.content_check_assert(uuid,public.content_status,public.content_status)", dari: "perform public.content_check_validate(p_course);", jadi: "null;" };

const D = G("d1");
const tulis = (teks: string) =>
  `execute format('update public.lessons set title = %L where module_id in (select id from public.modules where course_id = %L)', ${lit(teks)}, current_setting('c1.d1'));`;
const BERSIH = "Pelajaran satu tentang pecahan";
const SALAH = "Ini jawaban yang salah";
const periksa = (siapa: string) => lakukan(siapa, `select public.validate_course_content(${D}), public.run_mcq_quality(${D})`);
const langkahKonten = (k: string, siapa: string, ke: string) => langkah(k, siapa, `select public.langkah_konten(${D}, '${ke}')::text`);
const terbuka = `(select count(*) from public.coaching_findings f where f.course_id = ${D} and f.severity = 'ERROR' and f.acknowledged_at is null)
  + (select count(*) from public.mcq_quality_findings f where f.course_id = ${D} and f.severity = 'ERROR' and f.acknowledged_at is null)`;
/** a run record that looks fresh for the content as it is now, as if the check had been clean when it ran (then the rules moved) */
const larikPalsu = `with i as (insert into public.content_check_runs (course_id, institution_id, kind, content_hash, open_errors)
  select c.id, c.institution_id, k, public.content_hash(c.id), 0 from public.courses c, unnest(array['CONTENT', 'MCQ']) k where c.id = ${D} returning 1) select count(*) from i`;

function dunia(tanaman: Tanam[]): string[] {
  return [
    `perform pg_temp.c1_draf('d1');`,
    `perform selftest.as_user_uid(current_setting('c1.u_guru')::uuid); if (select status from public.courses where id = ${D}) = 'INGESTED' then perform selftest.f12_advance(${D}, 'STRUCTURED'); end if; perform selftest.as_owner();`,
    `${tulis(BERSIH)}`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    langkah("h_belum", "guru", `select public.content_check_state(${D})`),
    langkah("h_lain", "lain", `select coalesce(public.content_check_state(${D}), 'NULL')`),
    // D01: the mark with no check run, directly and through the data API
    langkahKonten("b1", "guru", "VALIDATED"),
    langkah("b3", "guru", `with u as (update public.courses set status = 'VALIDATED' where id = ${D} returning 1) select count(*) from u`),
    langkah("b1_status", null, `select status::text from public.courses where id = ${D}`),
    // an open ERROR: the text says a judgement; the author runs the check, then marks
    `${tulis(SALAH)}`,
    periksa("guru"),
    langkah("b2_terbuka", null, `select (${terbuka})::text`),
    langkahKonten("b2", "guru", "VALIDATED"),
    langkah("b3b", "guru", `with u as (update public.courses set status = 'VALIDATED' where id = ${D} returning 1) select count(*) from u`),
    // D04: nobody clears or downgrades an ERROR
    langkah("b4_guru", "guru", `select count(*) from (select public.acknowledge_finding('COACHING', f.id, 'uji') from public.coaching_findings f where f.course_id = ${D} and f.severity = 'ERROR' limit 1) x`),
    langkah("b4_admin", "admin", `select public.acknowledge_finding('COACHING', f.id, 'uji')::text from public.coaching_findings f where f.course_id = ${D} and f.severity = 'ERROR' limit 1`),
    langkah("b4_turun", "guru", `with u as (update public.coaching_findings set severity = 'WARNING' where course_id = ${D} and severity = 'ERROR' returning 1) select count(*) from u`),
    langkah("b4_turun_admin", "admin", `with u as (update public.coaching_findings set severity = 'WARNING' where course_id = ${D} and severity = 'ERROR' returning 1) select count(*) from u`),
    langkah("b4_terbuka", null, `select (${terbuka})::text`),
    langkahKonten("b4c", "guru", "VALIDATED"),
    // D02: clean content, checked, marked
    `${tulis(BERSIH)}`,
    langkahKonten("c_belum", "guru", "VALIDATED"),
    periksa("guru"),
    langkah("h_berlaku", "guru", `select public.content_check_state(${D})`),
    langkahKonten("c_tanda", "guru", "VALIDATED"),
    langkah("c_status", null, `select status::text from public.courses where id = ${D}`),
    langkah("c_larik", null, `select count(*) || '|' || (select count(distinct kind) from public.content_check_runs where course_id = ${D})::text from public.content_check_runs where course_id = ${D}`),
    langkahKonten("c_kirim", "guru", "IN_REVIEW"),
    // an edit after the mark: the approval is refused as stale
    `${tulis(BERSIH + " dengan tambahan")}`,
    langkah("h_basi", "kadep", `select public.content_check_state(${D})`),
    langkahKonten("d_basi", "kadep", "APPROVED"),
    `${tulis(BERSIH)}`,
    // D03: the content gets an ERROR the old run did not see (the rules moved); a record that looks fresh stands for the mark
    `${tulis(SALAH)}`,
    langkah("palsu", null, larikPalsu),
    langkahKonten("d_tinggi", "kadep", "APPROVED"),
    langkah("d_tinggi_status", null, `select status::text from public.courses where id = ${D}`),
    langkah("d_tinggi_temuan", null, `select (${terbuka})::text`),
    // existing marks have no run: they are stale at their next edge
    `${tulis(BERSIH)}`,
    langkah("hapus_larik", null, `with d as (delete from public.content_check_runs where course_id = ${D} returning 1) select count(*) from d`),
    langkahKonten("e_lama", "kadep", "APPROVED"),
    // a clean content with a fresh run is approved (the control)
    periksa("guru"),
    langkahKonten("e_setuju", "kadep", "APPROVED"),
    langkah("e_status", null, `select status::text from public.courses where id = ${D}`),
    // the seal with an ERROR the earlier run did not see
    `${tulis(SALAH)}`,
    langkah("f_segel", "kadep", `with u as (update public.courses set status = 'FROZEN' where id = ${D} returning 1) select count(*) from u`),
    // D05: the record and the helpers belong to the database
    langkah("g_baca", "guru", `select count(*) from public.content_check_runs`),
    langkah("g_tulis", "guru", `insert into public.content_check_runs (course_id, institution_id, kind, content_hash, open_errors) select id, institution_id, 'CONTENT', 'x', 0 from public.courses where id = ${D}`),
    langkah("g_panggil", "guru", `select public.content_check_assert(${D}, 'STRUCTURED', 'VALIDATED')::text`),
    langkah("g_hash", "guru", `select public.content_hash(${D})`),
  ];
}

/** F1's world: a package at STRUCTURED, never checked; a session that sets the key-correction flag to a value no correction owns */
function duniaF1(tanaman: Tanam[]): string[] {
  return [
    `perform pg_temp.c1_draf('d1');`,
    `perform selftest.as_user_uid(current_setting('c1.u_guru')::uuid); if (select status from public.courses where id = ${D}) = 'INGESTED' then perform selftest.f12_advance(${D}, 'STRUCTURED'); end if; perform selftest.as_owner();`,
    `${tulis(BERSIH)}`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    lakukan("guru", `select set_config('pintar.koreksi_kunci', 'sembarang', true)`),
    langkah("f1_acak", "guru", `with u as (update public.courses set status = 'VALIDATED' where id = ${D} returning 1) select count(*) from u`),
    lakukan("guru", `select set_config('pintar.koreksi_kunci', gen_random_uuid()::text, true)`),
    langkah("f1_uuid", "guru", `with u as (update public.courses set status = 'VALIDATED' where id = ${D} returning 1) select count(*) from u`),
    lakukan("guru", `select set_config('pintar.koreksi_kunci', '', true)`),
    langkah("f1_status", null, `select status::text from public.courses where id = ${D}`),
  ];
}

const memo = new Map<string, Record<string, string>>();
function lari(c: Checks, repoRoot: string, kunci: string, tanaman: Tanam[]): Record<string, string> | null {
  const ada = memo.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, dunia(tanaman));
  if (m) memo.set(kunci, m);
  return m;
}
const ditolak = (v: string | undefined, pola: RegExp) => pola.test(v ?? "");

export const e2aDbTests: SelfTest[] = [
  {
    id: "E2A-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(ditolak(m.b1, /^P0001:the content check has not been run/), `a mark with no check run is refused: ${m.b1}`);
      c.expect(ditolak(m.b3, /^P0001:the content check has not been run/), `the same through the data API (an UPDATE of courses.status as the author): ${m.b3}`);
      c.expect(m.b1_status === "ok:STRUCTURED", `the package is still STRUCTURED: ${m.b1_status}`);
      c.expect(m.b2_terbuka !== "ok:0" && m.b2_terbuka !== "ok:", `the world has an open ERROR after the check: ${m.b2_terbuka}`);
      c.expect(ditolak(m.b2, /^P0001:the content check found errors that must be fixed/), `a mark with an open ERROR is refused: ${m.b2}`);
      c.expect(ditolak(m.b3b, /^P0001:the content check found errors/), `the same through the data API with an open ERROR: ${m.b3b}`);
      c.expect(ditolak(m.b4c, /^P0001:the content check found errors/), `a mark after trying to clear it is refused: ${m.b4c}`);
      const p = lari(c, repoRoot, "p_jaga", [P_GUARD]);
      if (p) c.expect(!ditolak(p.b1, /^P0001:the content check/) || !ditolak(p.b2, /^P0001:the content check/), `the plant (the guard no longer asks the rule) passes the check: ${p.b1} / ${p.b2}`);
      return c.verdict("a package is not marked without a check on its current content or with an open ERROR, by the function or through the data API; the plant is seen");
    },
  },
  {
    id: "E2A-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(ditolak(m.c_belum, /^P0001:the content check has not been run/), `clean content edited after the earlier run is not marked: ${m.c_belum}`);
      c.expect(m.c_tanda === "ok:" && m.c_status === "ok:VALIDATED", `after the check on clean content the mark holds: ${m.c_tanda} / ${m.c_status}`);
      c.expect(/^ok:[1-9]\d*\|2$/.test(m.c_larik ?? ""), `the checks left their run records (one of each kind): ${m.c_larik}`);
      c.expect(m.c_kirim === "ok:", `the submit for review holds: ${m.c_kirim}`);
      c.expect(ditolak(m.d_basi, /^P0001:the package changed after its content check/), `an edit after the mark leaves it stale and the approval refuses: ${m.d_basi}`);
      c.expect(ditolak(m.e_lama, /^P0001:the content check has not been run/), `a mark that no run backs (an existing mark) is refused at its next edge: ${m.e_lama}`);
      c.expect(m.e_setuju === "ok:" && m.e_status === "ok:APPROVED", `with a fresh run on clean content the approval holds (the control): ${m.e_setuju} / ${m.e_status}`);
      return c.verdict("the mark holds on a check of the current content; an edit after it, or no run at all, makes the next edge refuse; a fresh clean run is approved");
    },
  },
  {
    id: "E2A-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(ditolak(m.d_tinggi, /^P0001:the content check, run again at approval, found errors/), `a reviewer's approval runs the check again and refuses an open ERROR, whatever the mark says: ${m.d_tinggi}`);
      c.expect(m.d_tinggi_status === "ok:IN_REVIEW", `the package stays IN_REVIEW: ${m.d_tinggi_status}`);
      c.expect(m.d_tinggi_temuan === "ok:0", `the re-run left the stored findings as they were (the verdict only): ${m.d_tinggi_temuan}`);
      c.expect(ditolak(m.f_segel, /^P0001:the content check, run again when the release is sealed, found errors/), `the seal runs the check again and refuses an open ERROR: ${m.f_segel}`);
      const p = lari(c, repoRoot, "p_ulang", [P_ULANG]);
      if (p) c.expect(!ditolak(p.d_tinggi, /^P0001:the content check, run again at approval/), `the plant (the approval no longer runs the check again) passes the check: ${p.d_tinggi}`);
      return c.verdict("the approval and the seal run the check again and refuse an open ERROR whatever the mark says, leaving the stored findings alone; the plant is seen");
    },
  },
  {
    id: "E2A-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(!/^ok:[1-9]/.test(m.b4_guru ?? ""), `the author acknowledges nothing: ${m.b4_guru}`);
      c.expect(ditolak(m.b4_admin, /^P0001:an ERROR finding is repaired in the content, not acknowledged away/), `the administrator (CAN_DRAFT and CAN_REVIEW) cannot acknowledge an ERROR: ${m.b4_admin}`);
      c.expect(m.b4_turun === "ok:0" && !/^ok:[1-9]/.test(m.b4_turun_admin ?? ""), `no one downgrades an ERROR through the data API: ${m.b4_turun} / ${m.b4_turun_admin}`);
      c.expect(m.b4_terbuka === m.b2_terbuka, `the open ERRORs are unchanged after every attempt: ${m.b2_terbuka} / ${m.b4_terbuka}`);
      return c.verdict("an ERROR is never acknowledged or downgraded, by the author, by a reviewer or by a person holding both capabilities; pinned (it was green on main)");
    },
  },
  {
    id: "E2A-D07",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = jalankan(c, repoRoot, duniaF1([]));
      if (!m) return c.verdict("");
      c.expect(ditolak(m.f1_acak, /^P0001:the content check has not been run/), `a session that sets the key-correction flag to an arbitrary value is still refused at the mark: ${m.f1_acak}`);
      c.expect(ditolak(m.f1_uuid, /^P0001:the content check has not been run/), `a flag naming a random uuid no correction owns is still refused: ${m.f1_uuid}`);
      c.expect(m.f1_status === "ok:STRUCTURED", `the package did not move: ${m.f1_status}`);
      const p = jalankan(new Checks(), repoRoot, duniaF1([P_LONGGAR]));
      c.expect(p !== null && /^ok:1$/.test(p.f1_acak ?? "") , `plant: the loose flag test put back must let the arbitrary flag through (it answered ${p?.f1_acak}): the plant was not seen`);
      return c.verdict("the content check is exempted only on the key correction's own authority (koreksi_kunci_berwenang), never on a non-empty session setting: an arbitrary flag and a random uuid are each refused, and the plant that puts the loose test back is seen; the real correction path is held by the C1W key-correction tests in the same suite");
    },
  },
  {
    id: "E2A-D05",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(ditolak(m.g_baca, /^42501:/), `a client role cannot read the run record: ${m.g_baca}`);
      c.expect(ditolak(m.g_tulis, /^42501:/), `a client role cannot write a run: ${m.g_tulis}`);
      c.expect(ditolak(m.g_panggil, /^42501:/), `a client role cannot call the rule: ${m.g_panggil}`);
      c.expect(ditolak(m.g_hash, /^42501:/), `a client role cannot call the hash: ${m.g_hash}`);
      for (const f of ["public.content_hash(uuid)", "public.content_check_validate(uuid)", "public.content_check_mcq(uuid)",
        "public.content_check_assert(uuid,public.content_status,public.content_status)"]) {
        for (const r of ["anon", "authenticated", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${f}', 'execute')`).trim() === "f", `${r} must not execute ${f}`);
        c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0`).trim() === "0", `PUBLIC must not execute ${f}`);
      }
      return c.verdict("the run record and the rule's helpers belong to the database: no client role reads, writes or calls them");
    },
  },
  {
    id: "E2A-D06",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.h_belum === "ok:NONE", `a package no check has run on: ${m.h_belum}`);
      c.expect(m.h_berlaku === "ok:FRESH", `after the check on its current content: ${m.h_berlaku}`);
      c.expect(m.h_basi === "ok:STALE", `after an edit, read by the reviewer: ${m.h_basi}`);
      c.expect(m.h_lain === "ok:NULL", `another school's administrator is told nothing: ${m.h_lain}`);
      c.expect(psql(`select has_function_privilege('anon', 'public.content_check_state(uuid)', 'execute')`).trim() === "f"
        && psql(`select has_function_privilege('authenticated', 'public.content_check_state(uuid)', 'execute')`).trim() === "t"
        && psql(`select count(*) from public.client_rpc_registry where function_name = 'content_check_state'`).trim() === "1", "the state read is granted to authenticated alone and registered");
      return c.verdict("the Studio's state read says NONE, FRESH or STALE for the people who work on the package and nothing to anyone else");
    },
  },
];
