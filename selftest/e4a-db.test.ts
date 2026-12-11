/**
 * E4a rebuild · a school that RECEIVES canonical content may ask which releases its own class's assignment may move to, and why
 * not, without reading anything of the owner's line (migration 20270131140000; Sharon's E4A-RECEIVER-READ-DESIGN-RULING).
 *
 * One world by product calls over the C1W harness, rolled back: a canonical package (owner: the platform library) distributed to
 * the school and to a THIRD school; the school's teacher gives it to class A (a learner starts it) and class B (nobody has); the
 * platform's governed key correction makes a corrected release R2, distributed on to both schools.
 *
 *   E4A-D01  the receiver's admin gets options and codes for ITS OWN classes (A: R2 with RELEASE_MOVE_STARTED; B: R2, no code) and
 *            ONLY id, version_label, published_at and codes; an admin of a THIRD school (which also received the content), a learner,
 *            the library's own admin and a missing assignment each get the SAME empty answer; the receiver STILL reads zero rows of
 *            the owner's courses, releases and items (the must-not); the press agrees with the read (B moves, A is refused STARTED)
 *   E4A-D02  grants: the read to authenticated alone, the one target rule to no client role, search_path pinned, registered, no
 *            dynamic SQL; the move, the readiness and the options all ask the one rule
 *   E4A-D01 also: the head of department of the SAME school gets the admin's own answer (Sharon's ruling A, 05:01Z: the capability matrix
 *            holds), and the head of ANOTHER school the same empty answer as everyone else
 *   E4A-D01 also: an assignment that is not ACTIVE, a null and an id nobody holds get the same empty answer as a missing one; E4A-D02 also pins the read's signature
 *   E4A-D01 also: a move back onto the superseded R1 is refused PR060 / RELEASE_MOVE_TARGET_UNAVAILABLE (Sharon's published-target rule)
 *   E4A-D03  plants: a read that skips its authorisation, and a read that widens its candidates past the school's own and
 *            distributed releases, are each seen
 */
import { Checks, type SelfTest } from "./lib";
import { jalankan, G, S, langkah, lakukan, paksa } from "./c1w.test";
import { psql } from "./bob26.test";

const lit = (x: string) => `'${x.replace(/'/g, "''")}'`;
const tanam = (fn: string, dari: string, jadi: string) =>
  lakukan(null, `do $p$ declare v text := pg_get_functiondef('${fn}'::regprocedure); begin
     if position(${lit(dari)} in v) = 0 then raise exception 'PLANT_MISSED in ${fn}'; end if;
     execute replace(v, ${lit(dari)}, ${lit(jadi)}); end $p$`);
const OPSI = "public.release_move_options(uuid)";
export const KAN = (k: string) => `(current_setting('c1.kan')::jsonb ->> '${k}')`;
const opsi = (k: string, siapa: string | null, la: string) =>
  langkah(k, siapa, `select coalesce(jsonb_agg(jsonb_build_object('keys', (select string_agg(key, ',' order by key) from jsonb_object_keys(to_jsonb(o)) key),
      'id', o.release_id, 'codes', o.codes) order by o.published_at), '[]'::jsonb)::text from public.release_move_options(${la}) o`);

/** The receiving school's world up to the governed correction (R2 distributed onward); E4b1's DB test reuses it for the distributed-line press. */
export const duniaKanonik: string[] = [
    `perform set_config('c1.kan', (select to_jsonb(x)::text from selftest.canonical_package('E4A kanonik ' || current_setting('c1.tag')) x), true); perform selftest.as_owner();`,
    `perform set_config('c1.u_kadmin', (select u.id::text from auth.users u where u.email = 'kanonik-admin@pintar.test'), true);`,
    `perform selftest.as_user('kanonik-admin@pintar.test');
     perform public.grant_release_distribution(${KAN("rel")}::uuid, ${G("inst")}, 'E4A');
     perform public.grant_release_distribution(${KAN("rel")}::uuid, ${G("lain_inst")}, 'E4A');
     perform selftest.as_owner();
     perform selftest.pass_mark(${G("inst")}, ${KAN("course")}::uuid);`,
    `insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
       select n.institution_id, n.parent_id, 'CLASS', 'Kelas E4A B ' || current_setting('c1.tag'), n.academic_period_id
         from public.org_nodes n where n.id = current_setting('c1.kelas')::uuid;`,
    `perform set_config('c1.kelas_b', (select n.id::text from public.org_nodes n where n.name = 'Kelas E4A B ' || current_setting('c1.tag')), true);`,
    // the school's own admin gives the canonical release to class A and to class B (the fixture's own helper: a canonical package carries a
    // post-test only, so assign_release, which wants both tests, is not the path here)
    `perform set_config('c1.ka', (select to_jsonb(x)::text from selftest.f05_fresh_assignment((select u.email from auth.users u where u.id = ${G("u_admin")}),
        ${G("inst")}, ${G("kelas")}, ${KAN("rel")}::uuid, ${KAN("course")}::uuid, ${KAN("defn")}::uuid) x), true); perform selftest.as_owner();
     perform set_config('c1.ka_la', current_setting('c1.ka')::jsonb ->> 'la', true); perform set_config('c1.ka_pre', current_setting('c1.ka')::jsonb ->> 'aa', true);`,
    `perform set_config('c1.kb', (select to_jsonb(x)::text from selftest.f05_fresh_assignment((select u.email from auth.users u where u.id = ${G("u_admin")}),
        ${G("inst")}, ${G("kelas_b")}, ${KAN("rel")}::uuid, ${KAN("course")}::uuid, ${KAN("defn")}::uuid) x), true); perform selftest.as_owner();
     perform set_config('c1.kb_la', current_setting('c1.kb')::jsonb ->> 'la', true);`,
    `perform pg_temp.c1_murid('m1'); perform pg_temp.c1_duduk('m1', ${G("ka_pre")}, true, true, 's1');`,
    `perform set_config('c1.kan_x', (select p.item_id::text from public.presented_items p where p.session_id = ${G("s1")} order by p.position limit 1), true);
     perform set_config('c1.kan_kunci', (select o.label from public.item_options o where o.item_id = ${G("kan_x")} and not o.is_correct order by o.label limit 1), true);`,
    langkah("kan_aju", "kadmin", `select set_config('c1.kk', public.ajukan_koreksi_kunci(${G("kan_x")}, array[${S("kan_kunci")}], 'uji E4A: kunci jawaban soal ini keliru') ->> 'koreksi', true) is not null`),
    langkah("kan_tegas", "sys", `select (x ->> 'ok') from public.tegaskan_koreksi_kunci(${G("kk")}) x`),
    `perform set_config('c1.rel2', (select k.corrected_release_id::text from public.key_corrections k where k.id = ${G("kk")}), true);`,
];

function dunia(tanaman: { fn: string; dari: string; jadi: string }[]): string[] {
  return [
    ...duniaKanonik,
    ...tanaman.map((t) => tanam(t.fn, t.dari, t.jadi)),
    // after a governed correction a class nobody started is already moved to R2 (KC1), so it has nothing left to be offered
    opsi("b_sudah", "admin", G("kb_la")),
    // the harness's hand: class B back on R1, as LEGACY data could hold it (never a product path), so the clean enabled case is proved
    paksa(`update public.learning_assignments set plp_release_id = ${KAN("rel")}::uuid where id = current_setting('c1.kb_la')::uuid`),
    opsi("a_opsi", "admin", G("ka_la")),
    opsi("b_opsi", "admin", G("kb_la")),
    opsi("o_lain", "lain", G("ka_la")),
    opsi("o_murid", "m1", G("ka_la")),
    opsi("o_pemilik", "kadmin", G("ka_la")),
    // Sharon's ruling (A), 05:01Z: the head of department of the SAME school holds CAN_ASSIGN_LEARNING and MAY move a class, so the read
    // gives it the admin's own answer; the head of ANOTHER school gets the empty one
    opsi("o_kadep", "kadep", G("ka_la")),
    opsi("o_bkadep", "bkadep", G("ka_la")),
    opsi("o_hilang", "admin", `gen_random_uuid()`),
    // the must-not: the receiver reads ZERO rows of the owner's line
    langkah("tak_baca", "admin", `select (select count(*) from public.courses c where c.institution_id = ${KAN("canon")}::uuid)
        || '|' || (select count(*) from public.plp_releases r where r.id in (${KAN("rel")}::uuid, ${G("rel2")}))
        || '|' || (select count(*) from public.items i where i.institution_id = ${KAN("canon")}::uuid)`),
    // the press agrees with the read: B moves, A is refused with the code the read gave
    langkah("a_gerak", "admin", `select public.move_learning_assignment_release(${G("ka_la")}, ${G("rel2")}, 'uji E4A')::text`),
    langkah("b_gerak", "admin", `select (public.move_learning_assignment_release(${G("kb_la")}, ${G("rel2")}, 'uji E4A') is not null)::text`),
    // Sharon: only a PUBLISHED release is a target. R1 is SUPERSEDED by the correction; the owner's own re-draft of a release is not published either
    langkah("b_balik", "admin", `select public.move_learning_assignment_release(${G("kb_la")}, ${KAN("rel")}::uuid, 'uji E4A')::text`),
    langkah("r1_status", "sys", `select r.status from public.plp_releases r where r.id = ${KAN("rel")}::uuid`),
    // Daisy's §2(3), Bob 07:08Z: a STALE press (the page offered what is no longer a target) is refused with ONE detail code for all three causes, so the
    // screen can say so instead of «ACTION_FAILED». Not in the line: a second canonical package, distributed to the school, is not this class's line. Not owned
    // or distributed: R1's distribution withdrawn (R1 stays in the line). Not published: the move back onto the superseded R1, above (b_balik).
    `perform set_config('c1.kan2', (select to_jsonb(x)::text from selftest.canonical_package('E4A dua ' || current_setting('c1.tag')) x), true); perform selftest.as_owner();`,
    `perform selftest.as_user('kanonik-admin@pintar.test');
     perform public.grant_release_distribution((current_setting('c1.kan2')::jsonb ->> 'rel')::uuid, ${G("inst")}, 'E4A');
     perform selftest.as_owner();`,
    langkah("u_garis", "admin", `select public.move_learning_assignment_release(${G("kb_la")}, (current_setting('c1.kan2')::jsonb ->> 'rel')::uuid, 'uji E4A')::text`),
    `perform set_config('c1.dist1', (select d.id::text from public.release_distributions d where d.plp_release_id = ${KAN("rel")}::uuid and d.institution_id = ${G("inst")} and d.status = 'ACTIVE'), true);`,
    langkah("u_cabut", "kadmin", `select public.withdraw_release_distribution(${G("dist1")}, 'uji E4A')::text is not null`),
    langkah("u_milik", "admin", `select public.move_learning_assignment_release(${G("kb_la")}, ${KAN("rel")}::uuid, 'uji E4A')::text`),
    // Sharon (21:50Z): the same empty answer for an assignment that exists but is NOT ACTIVE, for a null and for an id that is nobody's
    paksa(`update public.learning_assignments set status = 'ENDED' where id = current_setting('c1.kb_la')::uuid`),
    opsi("o_selesai", "admin", G("kb_la")),
    opsi("o_nol", "admin", `null::uuid`),
    opsi("o_nolid", "admin", `'00000000-0000-0000-0000-000000000000'::uuid`),
  ];
}

const memo = new Map<string, Record<string, string>>();
function lari(c: Checks, repoRoot: string, kunci: string, tanaman: { fn: string; dari: string; jadi: string }[]): Record<string, string> | null {
  const ada = memo.get(kunci);
  if (ada) return ada;
  const m = jalankan(c, repoRoot, dunia(tanaman));
  if (m) memo.set(kunci, m);
  return m;
}
const baris = (s: string | undefined): Array<{ keys: string; id: string; codes: string[] }> => { try { return JSON.parse((s ?? "").replace(/^ok:/, "")); } catch { return []; } };

export const e4aDbTests: SelfTest[] = [
  {
    id: "E4A-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      c.expect(m.kan_tegas?.startsWith("ok:"), `the platform's correction: ${m.kan_tegas}`);
      const a = baris(m.a_opsi);
      c.expect(a.length === 1 && a[0].codes.length === 1 && a[0].codes[0] === "RELEASE_MOVE_STARTED", `class A (started): one option carrying RELEASE_MOVE_STARTED: ${m.a_opsi}`);
      c.expect(a.length === 1 && a[0].keys === "codes,published_at,release_id,version_label", `only codes, published_at, release_id and version_label are returned: ${a[0]?.keys}`);
      c.expect(m.b_sudah === "ok:[]", `after the correction class B (nobody started) is already on R2: nothing left to offer: ${m.b_sudah}`);
      const b = baris(m.b_opsi);
      c.expect(b.length === 1 && b[0].codes.length === 0 && b[0].id === a[0]?.id, `class B on R1 (legacy data): the same option with no code: ${m.b_opsi}`);
      for (const k of ["o_lain", "o_murid", "o_pemilik", "o_bkadep", "o_hilang", "o_selesai", "o_nol", "o_nolid"]) c.expect(m[k] === "ok:[]", `${k}: the same empty answer (byte for byte): ${m[k]}`);
      c.expect(m.o_kadep === m.a_opsi && baris(m.o_kadep).length === 1, `the head of department of the same school gets the admin's own answer, byte for byte (ruling A): ${m.o_kadep} vs ${m.a_opsi}`);
      c.expect(m.tak_baca === "ok:0|0|0", `the receiver still reads zero rows of the owner's courses, releases and items: ${m.tak_baca}`);
      c.expect(m.a_gerak === "PR060:RELEASE_MOVE_STARTED", `the press on A is refused with the code the read gave: ${m.a_gerak}`);
      c.expect(m.b_gerak === "ok:true", `the press on B moves it to the option the read named: ${m.b_gerak}`);
      c.expect(m.r1_status === "ok:SUPERSEDED", `the corrected-away release R1 is SUPERSEDED, not published: ${m.r1_status}`);
      c.expect(m.u_garis === "P0001:RELEASE_MOVE_TARGET_UNAVAILABLE", `a stale press onto a release outside the class's line carries the one detail code: ${m.u_garis}`);
      c.expect(m.u_milik === "P0001:RELEASE_MOVE_TARGET_UNAVAILABLE", `a stale press onto a release the school no longer holds carries the one detail code: ${m.u_milik} (withdrawal: ${m.u_cabut})`);
      c.expect(m.b_balik === "PR060:RELEASE_MOVE_TARGET_UNAVAILABLE", `the move refuses a target that is not PUBLISHED, with its own code (the read never offered it): ${m.b_balik}`);
      return c.verdict("the receiver's admin is offered its own classes' options with the move's own codes and only four fields; a third school's admin, a learner, the library's admin and a missing assignment get the same empty answer; the receiver reads zero rows of the owner's line; the press agrees with the read");
    },
  },
  {
    id: "E4A-D02",
    requires: ["db"],
    run: async () => {
      const c = new Checks();
      const ATURAN = "public.release_move_target_reason(uuid,uuid,uuid)";
      for (const r of ["anon", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${OPSI}', 'execute')`).trim() === "f", `${r} must not execute the read`);
      c.expect(psql(`select has_function_privilege('authenticated', '${OPSI}', 'execute')`).trim() === "t", "authenticated executes the read");
      for (const r of ["anon", "authenticated", "service_role"]) c.expect(psql(`select has_function_privilege('${r}', '${ATURAN}', 'execute')`).trim() === "f", `${r} must not execute the target rule`);
      c.expect(psql(`select pg_get_function_arguments('${OPSI}'::regprocedure)`).trim() === "p_assignment uuid", "the read's signature is exactly p_assignment uuid: nothing else can be asked of it");
      for (const f of [OPSI, ATURAN]) {
        c.expect(psql(`select count(*) from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x where p.oid = '${f}'::regprocedure and x.grantee = 0`).trim() === "0", `PUBLIC must not execute ${f}`);
        c.expect(psql(`select p.prosecdef and exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%') from pg_proc p where p.oid = '${f}'::regprocedure`).trim() === "t", `${f} is security definer with a pinned search_path`);
        c.expect(psql(`select position('execute' in lower(prosrc)) = 0 from pg_proc where oid = '${f}'::regprocedure`).trim() === "t", `${f} uses no dynamic SQL`);
      }
      c.expect(psql(`select count(*) from public.client_rpc_registry where function_name = 'release_move_options' and authorization_requirement = 'CAN_ASSIGN_LEARNING'`).trim() === "1", "the read is registered with its capability");
      for (const f of ["public.move_learning_assignment_release(uuid,uuid,text)", "public.release_move_readiness(uuid,uuid)", OPSI]) {
        c.expect(psql(`select position('release_move_target_reason' in pg_get_functiondef('${f}'::regprocedure)) > 0`).trim() === "t", `${f} asks the one target rule`);
      }
      return c.verdict("the read is granted to authenticated alone and registered with its capability; the target rule reaches no client role; both pin their search_path and use no dynamic SQL; the move, the readiness and the options all ask the one rule");
    },
  },
  {
    id: "E4A-D03",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = lari(c, repoRoot, "dasar", []);
      if (!m) return c.verdict("");
      const tanpaKuasa = lari(c, repoRoot, "p_kuasa", [{ fn: OPSI, dari: "\n     or not public.can_in_institution('CAN_ASSIGN_LEARNING', a.institution_id) then", jadi: " then" }]);
      c.expect(tanpaKuasa !== null && m.o_murid === "ok:[]" && tanpaKuasa.o_murid !== "ok:[]", `plant: a read that skips its authorisation was not caught (a learner got ${tanpaKuasa?.o_murid})`);
      const lebar = lari(c, repoRoot, "p_lebar", [{ fn: OPSI, dari: "and public.release_move_target_reason(a.course_id, a.institution_id, r.id) is null", jadi: "" }]);
      c.expect(lebar !== null && baris(lebar.a_opsi).length > baris(m.a_opsi).length, `plant: a read that widens its candidates past the school's own and distributed releases was not caught (${baris(lebar?.a_opsi).length} rows)`);
      const bukanTerbit = lari(c, repoRoot, "p_terbit", [{ fn: "public.release_move_target_reason(uuid,uuid,uuid)", dari: "if v_target.status <> 'PUBLISHED' then return 'NOT_PUBLISHED'; end if;", jadi: "" }]);
      c.expect(bukanTerbit !== null && m.b_balik === "PR060:RELEASE_MOVE_TARGET_UNAVAILABLE" && bukanTerbit.b_balik !== m.b_balik, `plant: a target rule without the published check was not caught (${bukanTerbit?.b_balik})`);
      // Sharon's Addendum (07:19Z): a plant making one of the three causes raise WITHOUT the detail is seen (the stale press would fall to ACTION_FAILED)
      const tanpaDetail = lari(c, repoRoot, "p_detail", [{ fn: "public.move_learning_assignment_release(uuid,uuid,text)",
        dari: "raise exception using detail = 'RELEASE_MOVE_TARGET_UNAVAILABLE',\n      message = 'the target release belongs to another institution", jadi: "raise exception using\n      message = 'the target release belongs to another institution" }]);
      c.expect(tanpaDetail !== null && m.u_milik === "P0001:RELEASE_MOVE_TARGET_UNAVAILABLE" && tanpaDetail.u_milik !== m.u_milik, `plant: a cause that raises without the detail was not seen (${tanpaDetail?.u_milik})`);
      return c.verdict("a target rule without the published check, a target refusal without its detail, a read that skips its authorisation and a read that widens its candidates past the school's own and distributed releases are each seen");
    },
  },
];
