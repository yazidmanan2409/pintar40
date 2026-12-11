/**
 * E4b1 and E4b4 · one rule says why a release cannot be made available to a class (migration 20270131150000), asked by the press AND by the
 * page's read, and the chapter-line rule that rides in it, with its lock.
 *
 *   assign_release_blockers(class, release, from, until)  the ONE rule: every refusal assign_release raises, as (ord, code), in the order
 *                                                         the press raises them, plus ASSIGN_LINE_HELD (a class holds a DIFFERENT release of
 *                                                         the same line, DRAFT or ACTIVE) and ASSIGN_EXPOSED_CONTENT (D-183, the rule the
 *                                                         insert trigger asks). Internal, no client role.
 *   assign_readiness(class, release)                      the read: codes only; it authorises FIRST (CAN_ASSIGN_LEARNING in the class's school,
 *                                                         content the school owns or holds by distribution), else the same empty answer
 *   assign_release                                        patched in place: asks the rule, and takes the (class, line root) lock in the one
 *                                                         function that writes the assignment
 *
 * One world by product calls over the C1W harness, rolled back: class A holds R1 (a learner has started it); a confirmed key correction makes R2,
 * the published release of the same line; class C holds nothing; a second package p2 is another line.
 *
 *   E4B1-D01  the read says what the press says, state by state: a second release of the line (LINE_HELD), the same release again (EXISTS), a
 *             release that is not published (the first code is the press's), a clean class (empty, and the press succeeds), another line is not
 *             blocked, an ENDED assignment does not block, a DRAFT does, an exposed lesson in a real school (EXPOSED)
 *   E4B1-D02  no oracle and grants: another school's administrator, a learner, a missing class and a missing release get the same empty answer;
 *             the read to authenticated alone, the rule and its helper to no client role, search_path pinned, registered, one rule asked by the press
 *   E4B1-D03  plants: the line check dropped, a check that counts only ACTIVE, an authorisation skipped, the exposure rule dropped: each seen
 *   E4B4-C01  two real connections, the lock proved in pg_locks and not by a sleep: transaction 1 assigns R1 to a class and does not commit; a
 *             second connection assigns R2 of the same line to the same class and WAITS (an advisory lock not granted), then is refused
 *             ASSIGN_LINE_HELD after the commit and succeeds after a rollback; a different line and a different class are NOT blocked; the committed
 *             world is removed again
 *   E4B4-C02  the plant that removes the lock: the second connection does not wait and the class ends holding two live releases of one line
 */
import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from "node:child_process";
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, S, langkah, lakukan, paksa, item, ajukan, simpanKoreksi, tegaskan, db, siapkan, skenario, bersihkan } from "./c1w.test";
import { psql } from "./bob26.test";
import { duniaKanonik } from "./e4a-db.test";

const X = item("p1", "Pertanyaan awal nomor 1");
const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const SIAP = "public.assign_release_blockers(uuid,uuid,timestamp with time zone,timestamp with time zone)";
const GARIS = "public.assign_line_held(uuid,uuid)";
const BACA = "public.assign_readiness(uuid,uuid)";
const BERI = "public.assign_release(uuid,uuid,timestamp with time zone,timestamp with time zone)";

type Tanam = { fn: string; dari: string; jadi: string };

const baca = (k: string, siapa: string, kelas: string, rel: string) => langkah(k, siapa, `select public.assign_readiness(${kelas}, ${rel})::text`);
const tekan = (k: string, siapa: string, kelas: string, rel: string) => langkah(k, siapa, `select (public.assign_release(${rel}, ${kelas}, now(), null) ->> 'ok')`);

function dunia(tanaman: Tanam[]): string[] {
  const A = G("kelas"), C = G("kelas_c");
  return [
    `perform pg_temp.c1_paket('p1'); perform pg_temp.c1_beri('p1');`,
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas E4b1 C ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = current_setting('c1.kelas')::uuid;`,
    `perform set_config('c1.kelas_c', (select n.id::text from public.org_nodes n where n.name = 'Kelas E4b1 C ' || current_setting('c1.tag')), true);`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("p1_pre")}, true, true, 's1');`,
    langkah("aju", "admin", `${ajukan(X, "B")} is not null`),
    simpanKoreksi("k1", X, "B"),
    langkah("tegas", "kadep", tegaskan("k1")),
    `perform set_config('c1.rel2', (select k.corrected_release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    `perform set_config('c1.rel1', (select k.release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    `perform pg_temp.c1_paket('p2');`,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    // a second release of the line, and the same release again, and one that is not published (the first code is the press's)
    baca("a_r2", "guru", A, G("rel2")), tekan("p_a_r2", "guru", A, G("rel2")),
    baca("a_r1", "guru", A, G("rel1")), tekan("p_a_r1", "guru", A, G("rel1")),
    // another line is not blocked
    baca("p2_baca", "guru", A, G("p2_rel")), tekan("p2_tekan", "guru", A, G("p2_rel")),
    // a clean class takes R2; the same again is the same release; R1 is not published and the class now holds R2's line
    baca("c_baca", "guru", C, G("rel2")), tekan("c_tekan", "guru", C, G("rel2")),
    baca("c_lagi", "guru", C, G("rel2")), tekan("c_lagi_tekan", "guru", C, G("rel2")),
    baca("c_r1", "guru", C, G("rel1")),
    // an ENDED assignment does not block; a DRAFT does (the same states ASSIGN_EXISTS counts)
    paksa(`update public.learning_assignments set status = 'ENDED' where node_id = current_setting('c1.kelas_c')::uuid`),
    baca("c_selesai", "guru", C, G("rel2")),
    paksa(`update public.learning_assignments set status = 'DRAFT' where node_id = current_setting('c1.kelas_c')::uuid`),
    baca("c_draft_r2", "guru", C, G("rel2")), baca("c_draft_r1", "guru", C, G("rel1")),
    // no oracle
    baca("o_lain", "lain", A, G("rel2")), baca("o_murid", "m1", A, G("rel2")),
    baca("o_hilang_kelas", "guru", `gen_random_uuid()`, G("rel2")), baca("o_hilang_rilis", "guru", A, `gen_random_uuid()`),
    // an exposed lesson in a real school (D-183): last of the codes, and the press says the same
    `perform pg_temp.c1_paket('p3');`,
    baca("e_sebelum", "guru", `${G("kelas_c")}`, G("p3_rel")),
    paksa(`update public.institutions set is_synthetic = false where id = current_setting('c1.inst')::uuid`),
    paksa(`insert into public.exposed_content_marks (kind, fingerprint) select 'TITLE', public.exposure_fingerprint(c.title) from public.courses c where c.id = current_setting('c1.p3')::uuid`),
    baca("e_baca", "guru", `${G("kelas_c")}`, G("p3_rel")), tekan("e_tekan", "guru", `${G("kelas_c")}`, G("p3_rel")),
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
/** the codes a read answered, parsed; null when the step did not answer ok */
const kode = (s: string | undefined): string[] | null => { try { return s?.startsWith("ok:") ? (JSON.parse(s.slice(3)) as string[]) : null; } catch { return null; } };
const sama = (a: string[] | null, b: string[]) => a !== null && a.length === b.length && a.every((x, i) => x === b[i]);


/** Sharon's checklist 7: the receiving school's class (canonical content it cannot read, a correction distributed onward) is refused a second release of
 * the line by the PRESS, not by the screen; and a read must not answer for a release the class's school neither owns nor holds. */
function duniaKanonikBaca(tanaman: Tanam[]): string[] {
  const A = G("kelas"), B = G("kelas_b");
  return [
    ...duniaKanonik,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    baca("k_a", "admin", A, G("rel2")), tekan("k_a_tekan", "admin", A, G("rel2")),
    baca("k_b", "admin", B, G("rel2")), tekan("k_b_tekan", "admin", B, G("rel2")),
    baca("k_lain", "lain", A, G("rel2")), baca("k_murid", "m1", A, G("rel2")),
    // a release the class's school neither owns nor holds (another school's own release): the same empty answer, never its codes
    paksa(`insert into public.plp_releases (institution_id, course_id, version_label, author_person_id, status, published_at)
       select i.id, r.course_id, '9.9.9', r.author_person_id, 'PUBLISHED', now()
         from public.plp_releases r, public.institutions i
        where r.id = ${G("rel2")} and i.id <> ${G("inst")} and i.id <> r.institution_id limit 1`),
    `perform set_config('c1.asing', (select x.id::text from public.plp_releases x where x.version_label = '9.9.9' and x.course_id = (select r.course_id from public.plp_releases r where r.id = ${G("rel2")}) limit 1), true);`,
    baca("k_asing", "admin", A, G("asing")),
  ];
}
const memoKan = new Map<string, Record<string, string>>();
function lariKan(c: Checks, repoRoot: string, kunci: string, tanaman: Tanam[]): Record<string, string> | null {
  const ada = memoKan.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, duniaKanonikBaca(tanaman));
  if (m) memoKan.set(kunci, m);
  return m;
}

export const e4b1DbTests: SelfTest[] = [
  {
    id: "E4B1-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.tegas?.startsWith("ok:"), `the correction that makes R2: ${m.tegas}`);
      c.expect(sama(kode(m.a_r2), ["ASSIGN_LINE_HELD"]), `class A holds R1: R2 says LINE_HELD: ${m.a_r2}`);
      c.expect(m.p_a_r2 === "PR050:ASSIGN_LINE_HELD", `...and the press refuses with the same code: ${m.p_a_r2}`);
      c.expect(sama(kode(m.a_r1), ["ASSIGN_RELEASE_NOT_PUBLISHED", "ASSIGN_EXISTS"]), `R1 is not published and A already holds it: both codes, in the press's order: ${m.a_r1}`);
      c.expect(m.p_a_r1 === "PR050:ASSIGN_RELEASE_NOT_PUBLISHED", `...and the press raises the FIRST of them: ${m.p_a_r1}`);
      c.expect(sama(kode(m.p2_baca), []) && m.p2_tekan === "ok:true", `another line is not blocked, read and press: ${m.p2_baca} / ${m.p2_tekan}`);
      c.expect(sama(kode(m.c_baca), []) && m.c_tekan === "ok:true", `a clean class: the read is empty and the press succeeds: ${m.c_baca} / ${m.c_tekan}`);
      c.expect(sama(kode(m.c_lagi), ["ASSIGN_EXISTS"]) && m.c_lagi_tekan === "PR050:ASSIGN_EXISTS", `the same release again: EXISTS, read and press: ${m.c_lagi} / ${m.c_lagi_tekan}`);
      c.expect(sama(kode(m.c_r1), ["ASSIGN_RELEASE_NOT_PUBLISHED", "ASSIGN_LINE_HELD"]), `C holds R2: R1 is not published and the line is held: ${m.c_r1}`);
      c.expect(sama(kode(m.c_selesai), []), `an ENDED assignment does not block: ${m.c_selesai}`);
      c.expect(sama(kode(m.c_draft_r2), ["ASSIGN_EXISTS"]), `a DRAFT is the same release again: ${m.c_draft_r2}`);
      c.expect((kode(m.c_draft_r1) ?? []).includes("ASSIGN_LINE_HELD"), `a DRAFT holds the line (the states ASSIGN_EXISTS counts): ${m.c_draft_r1}`);
      c.expect(sama(kode(m.e_sebelum), []), `a lesson not yet exposed: nothing: ${m.e_sebelum}`);
      c.expect(sama(kode(m.e_baca), ["ASSIGN_EXPOSED_CONTENT"]) && m.e_tekan === "PR050:ASSIGN_EXPOSED_CONTENT", `an exposed lesson in a real school: the read and the press say EXPOSED: ${m.e_baca} / ${m.e_tekan}`);
      return c.verdict("the read says what the press says in every state: a second release of the line, the same release, a release not published (the press raises the first code), a clean class, another line, an ENDED and a DRAFT assignment, an exposed lesson");
    },
  },
  {
    id: "E4B1-D02",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      for (const k of ["o_lain", "o_murid", "o_hilang_kelas", "o_hilang_rilis"]) c.expect(m[k] === "ok:[]", `${k}: the same empty answer: ${m[k]}`);
      for (const r of ["anon", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${BACA}', 'execute')`).trim() === "f", `${r} must not execute the read`);
      c.expect(psql(`select has_function_privilege('authenticated', '${BACA}', 'execute')`).trim() === "t", "authenticated executes the read");
      for (const f of [SIAP, GARIS]) {
        for (const r of ["anon", "authenticated", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${f}', 'execute')`).trim() === "f", `${r} must not execute ${f}`);
        c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0`).trim() === "0", `PUBLIC must not execute ${f}`);
      }
      for (const f of [BACA, SIAP, GARIS]) c.expect(psql(`select p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%') from pg_proc p where p.oid = '${f}'::regprocedure`).trim() === "t", `${f} is security definer with a pinned search_path`);
      c.expect(psql(`select pg_get_function_arguments('${BACA}'::regprocedure)`).trim() === "p_node uuid, p_release uuid", "the read asks only for a class and a release");
      c.expect(psql(`select count(*) from public.client_rpc_registry where function_name = 'assign_readiness' and authorization_requirement = 'CAN_ASSIGN_LEARNING'`).trim() === "1", "the read is registered with its capability");
      const def = psql(`select pg_get_functiondef('${BERI}'::regprocedure)`);
      c.expect(def.includes("assign_release_blockers") && def.includes("pg_advisory_xact_lock"), "the press asks the one rule and takes the (class, line root) lock");
      c.expect(!/ASSIGN_PRE_TEST_MISSING|ASSIGN_CYCLE_OVERLAP|ASSIGN_CLASS_INVALID/.test(def), "the press holds no second copy of the rule's checks");
      return c.verdict("the read answers every other reader the same empty answer; it is granted to authenticated alone and registered; the rule and its helper reach no client role; the press asks the one rule and holds the lock, with no second copy");
    },
  },
  {
    id: "E4B1-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const garis = lari(c, repoRoot, "p_garis", [{ fn: SIAP, dari: "if public.assign_line_held(n.id, r.id) then", jadi: "if false then" }]);
      c.expect(garis !== null && m.p_a_r2 === "PR050:ASSIGN_LINE_HELD" && garis.p_a_r2 !== m.p_a_r2, `plant: the line check dropped from the one rule was not seen (the press answered ${garis?.p_a_r2})`);
      const aktif = lari(c, repoRoot, "p_aktif", [{ fn: GARIS, dari: "la.status in ('DRAFT', 'ACTIVE')", jadi: "la.status = 'ACTIVE'" }]);
      c.expect(aktif !== null && (kode(m.c_draft_r1) ?? []).includes("ASSIGN_LINE_HELD") && !(kode(aktif.c_draft_r1) ?? []).includes("ASSIGN_LINE_HELD"), `plant: a check that counts only ACTIVE was not seen (${aktif?.c_draft_r1})`);
      const kuasa = lari(c, repoRoot, "p_kuasa", [{ fn: BACA, dari: "or not public.can_in_institution('CAN_ASSIGN_LEARNING', n.institution_id)", jadi: "" }]);
      c.expect(kuasa !== null && m.o_murid === "ok:[]" && kuasa.o_murid !== "ok:[]", `plant: a read that skips its authorisation was not seen (a learner got ${kuasa?.o_murid})`);
      const terpapar = lari(c, repoRoot, "p_terpapar", [{ fn: SIAP, dari: "public.course_is_exposed(", jadi: "false and public.course_is_exposed(" }]);
      c.expect(terpapar !== null && sama(kode(m.e_baca), ["ASSIGN_EXPOSED_CONTENT"]) && !(kode(terpapar.e_baca) ?? []).includes("ASSIGN_EXPOSED_CONTENT"),
        `plant: the exposure rule dropped from the one rule was not seen (the read answered ${terpapar?.e_baca}, while the insert trigger still refuses the press with ${terpapar?.e_tekan})`);
      return c.verdict("the line check dropped from the one rule, a check that counts only ACTIVE, a read that skips its authorisation, and the exposure rule dropped are each seen");
    },
  },
  {
    id: "E4B1-D04",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lariKan(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(kode(m.k_a)?.[0] === "ASSIGN_LINE_HELD", `the receiving school's class A holds canonical R1 (started): the corrected R2 says LINE_HELD first: ${m.k_a}`);
      c.expect(m.k_a_tekan === "PR050:ASSIGN_LINE_HELD", `...and the PRESS refuses a distributed line with the same code (the case the screen got wrong): ${m.k_a_tekan}`);
      c.expect(kode(m.k_b)?.[0] === "ASSIGN_EXISTS" && m.k_b_tekan === "PR050:ASSIGN_EXISTS", `class B already holds R2 (moved by the correction): EXISTS, read and press: ${m.k_b} / ${m.k_b_tekan}`);
      for (const k of ["k_lain", "k_murid", "k_asing"]) c.expect(m[k] === "ok:[]", `${k}: the same empty answer (another school's admin, a learner, a release the school neither owns nor holds): ${m[k]}`);
      const garis = lariKan(c, repoRoot, "p_garis", [{ fn: SIAP, dari: "if public.assign_line_held(n.id, r.id) then", jadi: "if false then" }]);
      c.expect(garis !== null && garis.k_a_tekan !== m.k_a_tekan && garis.k_a_tekan !== "ok:true", `plant: the line check dropped is not seen on the distributed line (the press answered ${garis?.k_a_tekan})`);
      const lebar = lariKan(c, repoRoot, "p_lebar", [{ fn: BACA, dari: "or (r.institution_id <> n.institution_id and not public.release_is_distributed_to(r.id, n.institution_id))", jadi: "" }]);
      c.expect(lebar !== null && m.k_asing === "ok:[]" && lebar.k_asing !== "ok:[]", `plant: a read that widens past the class's own school was not seen (it answered ${lebar?.k_asing} for a release the school neither owns nor holds)`);
      return c.verdict("the receiving school's class is refused a second release of a distributed line by the press, with the read saying the same first; another school's admin, a learner and a release the school neither owns nor holds get the same empty answer; the plants (the line check dropped, a read widened past the school) are each seen");
    },
  },
  ...kunciTes(),
];

// ---------------------------------------------------------------------------------------------------------------------------------------
// E4b4's lock: two real connections, deterministic (the second connection's wait is read in pg_locks, never slept)

type Sesi = { p: ChildProcessWithoutNullStreams; kirim: (s: string) => void; tunggu: (awalan: string) => Promise<string>; keluar: () => Promise<void>; baris: string[] };
function buka(): Sesi {
  const p = spawn("psql", ["-v", "ON_ERROR_STOP=0", "-At", db()]) as ChildProcessWithoutNullStreams;
  const baris: string[] = [];
  const pending: Array<{ awalan: string; ok: (s: string) => void }> = [];
  let sisa = "";
  const periksa = () => { for (const w of [...pending]) { const l = baris.find((x) => x.startsWith(w.awalan)); if (l) { pending.splice(pending.indexOf(w), 1); w.ok(l); } } };
  p.stdout.on("data", (d: Buffer) => { sisa += d.toString(); const bagi = sisa.split("\n"); sisa = bagi.pop() ?? ""; baris.push(...bagi); periksa(); });
  p.stderr.on("data", (d: Buffer) => { baris.push(...d.toString().split("\n").filter(Boolean).map((x) => `ERR ${x}`)); });
  return {
    p, baris,
    kirim: (s) => { p.stdin.write(s.endsWith("\n") ? s : `${s}\n`); },
    tunggu: (awalan) => new Promise((ok) => { pending.push({ awalan, ok }); periksa(); }),
    keluar: () => new Promise((ok) => { p.on("close", () => ok()); p.stdin.end(); }),
  };
}
const tidakGranted = () => Number(spawnSync("psql", ["-At", "-c", `select count(*) from pg_locks where locktype = 'advisory' and not granted`, db()], { encoding: "utf8" }).stdout.trim() || "0");
const hitung = (kelas: string, akar: string) => spawnSync("psql", ["-At", "-c", `select count(*) from public.learning_assignments la where la.node_id = '${kelas}' and la.status in ('DRAFT','ACTIVE') and public.kursus_akar(la.course_id) = '${akar}'`, db()], { encoding: "utf8" }).stdout.trim();
const berikan = (u: string, rel: string, kelas: string, tag: string) =>
  `begin;
select selftest.as_user_uid('${u}');
do $r$ declare v text; s text; d text; m text;
begin
  begin perform public.assign_release('${rel}', '${kelas}', now(), null); v := 'ok';
  exception when others then get stacked diagnostics s = returned_sqlstate, d = pg_exception_detail, m = message_text; v := s || ':' || coalesce(nullif(d, ''), left(m, 60)); end;
  perform set_config('e4b4.hasil', v, true);
end $r$;
select '${tag}' || chr(9) || current_setting('e4b4.hasil');
commit;`;
const BATAS = 20000;
const dengan = <T>(pj: Promise<T>, ms: number, apa: string): Promise<T> => Promise.race([pj, new Promise<T>((_, no) => setTimeout(() => no(new Error(`${apa} did not answer in ${ms} ms`)), ms))]);


/** A snapshot of the row count of every base table in public, auth and telemetry: taken before a committed world is built and compared after it is removed. */
const FOTO = `select table_schema || '.' || table_name || '=' || (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text
  from information_schema.tables where table_schema in ('public', 'auth', 'telemetry') and table_type = 'BASE TABLE' order by 1`;
function foto(): Map<string, number> {
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-At", "-c", FOTO, db()], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  return new Map(r.stdout.split("\n").filter((l) => l.includes("=")).map((l) => { const i = l.lastIndexOf("="); return [l.slice(0, i), Number(l.slice(i + 1))] as const; }));
}
/** The tables whose row count is not what it was, as «table: before → after». */
function selisih(sebelum: Map<string, number>, sesudah: Map<string, number>): string[] {
  const keluar: string[] = [];
  for (const [t, n] of sesudah) if ((sebelum.get(t) ?? 0) !== n) keluar.push(`${t}: ${sebelum.get(t) ?? 0} → ${n}`);
  return keluar;
}

/**
 * The two pg_cron jobs of the database (the sitting closer, every five minutes, and the daily accountability purge) write rows on their own clock: audit rows,
 * results of the sittings they close. They are the only background writers of the schemas the snapshot covers (the app is idle and the suite serial), so the
 * committed world holds them still, by name, for the seconds it lives: the jobs are switched off, a run in flight is waited out, and they are switched back on in
 * `finally`, the test failing if they are not.
 */
const PENJADWAL = `select jobid from cron.job where command in ('call public.pengerjaan_tutup_berkala()', 'select public.akuntabilitas_buang_lama()') and active order by jobid`;
function jedakanPenjadwal(c: Checks): () => void {
  const ids = psql(PENJADWAL).split("\n").filter(Boolean);
  for (const id of ids) psql(`select cron.alter_job(${id}, active := false)`);
  const t0 = Date.now();
  const jalan = () => Number(psql(`select count(*) from pg_stat_activity where pid <> pg_backend_pid() and state <> 'idle' and (query ilike '%pengerjaan_tutup_berkala%' or query ilike '%akuntabilitas_buang_lama%')`) || "0");
  while (jalan() > 0 && Date.now() - t0 < 60000) spawnSync("sleep", ["0.2"]);
  c.expect(jalan() === 0, "a scheduled job was still running when the committed world was about to be built");
  return () => {
    for (const id of ids) psql(`select cron.alter_job(${id}, active := true)`);
    c.expect(psql(`select count(*) from cron.job where jobid in (${ids.length ? ids.join(", ") : "0"}) and not active`) === "0", "the scheduled jobs were not switched back on");
  };
}

type Dunia = { u: string; rel1: string; rel2: string; p2: string; p2course: string; akar: string; course: string; kelas: string[]; dasar: string; tag: string; };
/** A committed world: the line's two releases (R1 put back to PUBLISHED by the harness's hand, as legacy data could hold it), another line, three classes. */
function bangun(c: Checks, repoRoot: string): Dunia | null {
  const gagal = siapkan(repoRoot);
  if (!c.expect(gagal === null, gagal ?? "")) return null;
  const sql = skenario([
    `perform pg_temp.c1_paket('p1');`,
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas E4b4 ' || g || ' ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n, generate_series(1, 3) g where n.id = current_setting('c1.kelas')::uuid;`,
    langkah("aju", "admin", `${ajukan(X, "B")} is not null`),
    simpanKoreksi("k1", X, "B"),
    langkah("tegas", "kadep", tegaskan("k1")),
    `perform set_config('c1.rel2', (select k.corrected_release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    `perform set_config('c1.rel1', (select k.release_id::text from public.key_corrections k where k.id = current_setting('c1.k1')::uuid), true);`,
    `perform pg_temp.c1_paket('p2');`,
    paksa(`update public.plp_releases set status = 'PUBLISHED', replaced_at = null, replaced_by_release_id = null, withdrawn_at = null, withdrawn_by_person_id = null, withdrawal_reason = null where id = current_setting('c1.rel1')::uuid`),
    `v := v || jsonb_build_object('u', ${S("u_guru")}, 'rel1', ${S("rel1")}, 'rel2', ${S("rel2")}, 'p2', ${S("p2_rel")}, 'p2course', ${S("p2")}, 'dasar', ${S("kelas")}, 'tag', ${S("tag")}, 'course', ${S("p1")},
        'akar', public.kursus_akar(${G("p1")}),
        'kelas', (select jsonb_agg(n.id order by n.name) from public.org_nodes n where n.name like 'Kelas E4b4 % ' || current_setting('c1.tag')));`,
  ]).replace(/\nrollback;\n$/, "\ncommit;\n");
  const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-At", "-c", sql, db()], { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const l = r.stdout.split("\n").find((x) => x.startsWith("C1\t"));
  if (!c.expect(r.status === 0 && l !== undefined, `the world could not be committed: ${(r.stderr || "").split("\n").find((x) => /ERROR/.test(x))}`)) return null;
  const w = JSON.parse(l!.split("\t")[1]) as Record<string, unknown>;
  return { u: String(w.u), rel1: String(w.rel1), rel2: String(w.rel2), p2: String(w.p2), p2course: String(w.p2course), dasar: String(w.dasar), tag: String(w.tag), akar: String(w.akar), course: String(w.course), kelas: w.kelas as string[] };
}
function bersih(c: Checks, d: Dunia, sebelum: Map<string, number>) {
  // the world's own rows, by the exact ids bangun() returned and its tag (never a name pattern): both packages, the classes, the people and what they wrote
  // what the world wrote about its own objects (audit rows, check runs, the uploads' batches) is found by the objects' exact ids while they still exist
  const pra = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-At", "-c", `
begin; set local session_replication_role = replica;
create temp table w_c on commit drop as select x.course_id as id from public.course_lineage_chain('${d.course}') x union select x.course_id from public.course_lineage_chain('${d.p2course}') x;
create temp table w_i on commit drop as
  select id::text from w_c
  union select m.id::text from public.modules m where m.course_id in (select id from w_c)
  union select l.id::text from public.lessons l join public.modules m on m.id = l.module_id where m.course_id in (select id from w_c)
  union select i.id::text from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id in (select id from w_c)
  union select r.id::text from public.plp_releases r where r.course_id in (select id from w_c)
  union select df.id::text from public.assessment_definitions df where df.course_id in (select id from w_c)
  union select la.id::text from public.learning_assignments la where la.course_id in (select id from w_c)
  union select aa.id::text from public.assessment_assignments aa join public.learning_assignments la on la.id = aa.learning_assignment_id where la.course_id in (select id from w_c)
  union select k.id::text from public.key_corrections k where k.line_root_course_id in (select id from w_c)
  union select f.id::text from public.mcq_quality_findings f where f.course_id in (select id from w_c)
  union select b.id::text from public.ingest_batches b where b.raw_payload::text like '%C1W p1 ${d.tag}%' or b.raw_payload::text like '%C1W p2 ${d.tag}%'
  union select ra.id::text from public.role_assignments ra join public.accounts a on a.person_id = ra.person_id join auth.users u on u.id = a.auth_user_id where u.email like 'c1w-%-${d.tag}@local.invalid'
  union select unnest(array[${[d.dasar, ...d.kelas].map((k) => `'${k}'`).join(", ")}]);
delete from public.audit_log where target_id in (select id from w_i);
delete from public.content_check_runs where course_id in (select id::uuid from w_c);
delete from public.ingest_batches where raw_payload::text like '%C1W p1 ${d.tag}%' or raw_payload::text like '%C1W p2 ${d.tag}%';
commit;`, db()], { encoding: "utf8" });
  c.expect(pra.status === 0, `what the committed world wrote about its objects could not be removed: ${(pra.stderr || "").split("\n").find((l) => /ERROR/.test(l)) ?? ""}`);
  for (const kursus of [d.p2course, d.course]) {
    const b = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-At", "-c", bersihkan(kursus), db()], { encoding: "utf8" });
    c.expect(b.status === 0 && b.stdout.trim().split("\n").pop() === "0", `a package of the committed world was not removed cleanly: ${b.stdout.trim().split("\n").pop()} ${(b.stderr || "").split("\n").find((l) => /ERROR/.test(l)) ?? ""}`);
  }
  const kelas = [d.dasar, ...d.kelas].map((k) => `'${k}'`).join(", ");
  const sisa = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-At", "-c", `
begin; set local session_replication_role = replica;
create temp table w_u on commit drop as select u.id from auth.users u where u.email like 'c1w-%-${d.tag}@local.invalid';
create temp table w_a on commit drop as select a.id, a.person_id from public.accounts a where a.auth_user_id in (select id from w_u);
delete from public.audit_log where actor_person_id in (select person_id from w_a) or actor_auth_uid in (select id from w_u);
delete from public.role_assignments where person_id in (select person_id from w_a);
delete from public.account_setup where account_id in (select id from w_a);
delete from public.accounts where id in (select id from w_a);
delete from public.persons where id in (select person_id from w_a);
delete from auth.users where id in (select id from w_u);
delete from public.org_nodes where id in (${kelas});
commit;`, db()], { encoding: "utf8" });
  c.expect(sisa.status === 0, `the committed world's classes and people were not removed: ${(sisa.stderr || "").split("\n").find((l) => /ERROR/.test(l)) ?? ""}`);
  const beda = selisih(sebelum, foto());
  c.expect(beda.length === 0, `the committed world left rows behind: ${beda.join("; ")}`);
}

/** transaction 1 holds `rel1` for the class and does not commit; connection 2 asks `rel2` for the same class. `akhir` ends transaction 1. */
async function lomba(d: Dunia, kelas: string, akhir: "commit" | "rollback"): Promise<{ menunggu: boolean; hasil: string; jumlah: string }> {
  const s1 = buka(), s2 = buka();
  try {
    s1.kirim(`begin;`);
    s1.kirim(`select selftest.as_user_uid('${d.u}');`);
    s1.kirim(`select 'A1' || chr(9) || (public.assign_release('${d.rel1}', '${kelas}', now(), null) ->> 'ok');`);
    const a1 = await dengan(s1.tunggu("A1\t"), BATAS, "transaction 1");
    if (a1 !== "A1\ttrue") return { menunggu: false, hasil: `transaction 1 said ${a1}`, jumlah: "" };
    s2.kirim(berikan(d.u, d.rel2, kelas, "B1"));
    // the second connection either WAITS (an advisory lock it has not been granted) or answers at once
    const jawab = s2.tunggu("B1\t").then((x) => ({ jenis: "jawab" as const, x }));
    const kunci = (async () => { const t0 = Date.now(); while (Date.now() - t0 < BATAS) { if (tidakGranted() >= 1) return { jenis: "kunci" as const, x: "" }; await new Promise((r) => setTimeout(r, 20)); } return { jenis: "lama" as const, x: "" }; })();
    const dulu = await Promise.race([jawab, kunci]);
    const menunggu = dulu.jenis === "kunci";
    s1.kirim(akhir === "commit" ? `commit;` : `rollback;`);
    const b1 = dulu.jenis === "jawab" ? dulu.x : await dengan(jawab.then((v) => v.x), BATAS, "connection 2");
    if (akhir === "rollback" && !menunggu) s1.kirim(`rollback;`);
    s1.kirim(`select 'Z1' || chr(9) || 'selesai';`);
    await dengan(s1.tunggu("Z1\t"), BATAS, "transaction 1's end");
    const ket = b1.split("\t")[1] ?? b1;
    return { menunggu, hasil: ket === "" ? `(empty; connection 2 said: ${s2.baris.slice(-4).join(" | ").slice(0, 300)})` : ket, jumlah: hitung(kelas, d.akar) };
  } finally { await s1.keluar(); await s2.keluar(); }
}

function kunciTes(): SelfTest[] {
  return [
    {
      id: "E4B4-C01",
      requires: ["db"],
      run: async ({ repoRoot }) => {
        const c = new Checks();
        const pulih = jedakanPenjadwal(c);
        try {
        const sebelum = foto();
        const d = bangun(c, repoRoot);
        if (!d) return c.verdict("");
        try {
          const a = await lomba(d, d.kelas[0], "commit");
          c.expect(a.menunggu, "the second connection did not wait: no advisory lock stood not granted while transaction 1 was open");
          c.expect(a.hasil === "PR050:ASSIGN_LINE_HELD", `after transaction 1 committed the second connection was answered ${a.hasil}; expected PR050:ASSIGN_LINE_HELD`);
          c.expect(a.jumlah === "1", `the class holds ${a.jumlah} live releases of the line after the commit race; expected 1`);
          const b = await lomba(d, d.kelas[1], "rollback");
          c.expect(b.menunggu, "(rollback) the second connection did not wait");
          c.expect(b.hasil === "ok", `after transaction 1 rolled back the second connection was answered ${b.hasil}; expected ok`);
          c.expect(b.jumlah === "1", `the class holds ${b.jumlah} live releases of the line after the rollback race; expected 1 (the second's)`);
          // a different line and a different class are NOT blocked while transaction 1 holds R1 for a class
          const s1 = buka(), s2 = buka(), s3 = buka();
          try {
            s1.kirim(`begin;`); s1.kirim(`select selftest.as_user_uid('${d.u}');`);
            s1.kirim(`select 'A1' || chr(9) || (public.assign_release('${d.rel1}', '${d.kelas[2]}', now(), null) ->> 'ok');`);
            c.expect((await dengan(s1.tunggu("A1\t"), BATAS, "transaction 1")) === "A1\ttrue", "transaction 1 could not assign R1 to the third class");
            s2.kirim(berikan(d.u, d.p2, d.kelas[2], "B2"));
            const lain = await dengan(s2.tunggu("B2\t"), BATAS, "another line, the same class");
            c.expect(lain === "B2\tok", `another line for the same class answered ${lain} while transaction 1 was open (it must not be blocked)`);
            s3.kirim(berikan(d.u, d.rel1, d.kelas[0], "B3"));
            const kelasLain = await dengan(s3.tunggu("B3\t"), BATAS, "the same line, another class");
            c.expect(kelasLain.startsWith("B3\t"), `the same line for another class did not answer while transaction 1 was open: ${kelasLain}`);
            c.expect(tidakGranted() === 0, "an advisory lock stood not granted although only a different line and a different class were asked");
            s1.kirim(`rollback;`);
          } finally { await s1.keluar(); await s2.keluar(); await s3.keluar(); }
        } finally { bersih(c, d, sebelum); }
        return c.verdict("over two real connections the second assignment of a release of one line to one class WAITS (an advisory lock not granted, read in pg_locks) while the first is uncommitted, is refused ASSIGN_LINE_HELD after its commit and succeeds after its rollback; a different line and a different class are not blocked");
        } finally { pulih(); }
      },
    },
    {
      id: "E4B4-C02",
      requires: ["db"],
      run: async ({ repoRoot }) => {
        const c = new Checks();
        const pulih = jedakanPenjadwal(c);
        try {
        const sebelum = foto();
        const d = bangun(c, repoRoot);
        if (!d) return c.verdict("");
        const asli = psql(`select pg_get_functiondef('${BERI}'::regprocedure)`);
        try {
          // the plant: the lock taken out of the one function that writes the assignment
          const tanpa = asli.replace(/\n\s*perform pg_advisory_xact_lock\([^;]*;/, "");
          c.expect(tanpa !== asli, "the plant could not be made: the lock line was not found in assign_release");
          if (tanpa !== asli) {
            const t = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-c", tanpa, db()], { encoding: "utf8" });
            c.expect(t.status === 0, `the plant could not be applied: ${(t.stderr || "").trim().split("\n").pop()}`);
            const a = await lomba(d, d.kelas[0], "commit");
            c.expect(!a.menunggu, "plant: with the lock removed the second connection still waited (the test cannot see the lock)");
            c.expect(a.jumlah === "2", `plant: with the lock removed the class holds ${a.jumlah} live releases of one line; expected 2 (both committed)`);
          }
        } finally {
          const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-c", asli, db()], { encoding: "utf8" });
          c.expect(r.status === 0 && psql(`select pg_get_functiondef('${BERI}'::regprocedure)`) === asli, "assign_release was not restored to its own definition after the plant");
          bersih(c, d, sebelum);
        }
        return c.verdict("with the lock taken out of assign_release, the second connection does not wait and the class ends holding two live releases of one line: the plant is seen, and the function is restored");
        } finally { pulih(); }
      },
    },
  ];
}
