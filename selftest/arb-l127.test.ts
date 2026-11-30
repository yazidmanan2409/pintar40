/**
 * AR-79 · AR-B L-127 (Sharon's pre-review B5; her 21:35Z confirmation and amendment; her pre-build addition on NIS RLS;
 * Daisy's ARB-KATA L-127 keys): WHO IS A DUPLICATE AT INTAKE. A name is never identity.
 *
 * RED FIRST on 310e7fe5. One rolled-back C1w transaction, as the school's admin (the cycle school gets a namespace):
 *
 *   L127-D01  a refused file: the same NIS on two rows is refused NAMING BOTH ROWS (kembar {a, b, nis}); two rows the
 *             same in every mapped column are refused (sama_persis); a NIS already recorded at this school is refused
 *             (nis_terpakai); a birth date that is not a date is refused (lahir)
 *   L127-D02  a different NIS, or a different birth date, means different people: never «kembar», never a pair
 *   L127-D03  possible duplicates are pairs, not refusals: the same name and birth date (LAHIR); the same name with nothing
 *             to tell them apart (TANPA); the file validates, and the pairs are listed with no choice yet
 *   L127-D04  «Catat» is held by the database: import_confirm is refused PAIRS_UNDECIDED while a pair has no choice
 *   L127-D05  each choice is recorded and audited (import.pair_decided); «Dua orang berbeda» keeps both rows; «Orang yang
 *             sama: hapus baris {b}» removes ONLY that import row (row_count follows; no person is touched or merged);
 *             a teacher cannot choose
 *   L127-D06  then «Catat» runs and the intake records each NIS for its person, with the school, who and when
 *   L127-D07  NIS is the school's: as a non-intake teacher and as another school's admin, person_nis reads nothing,
 *             directly; and through the intake's RPCs they are refused
 *   L127-D08  the plant: import_validate's old name-only key turns the different-NIS Siti pair into «kembar»: caught
 *   L127-D09  Sharon C127-1 (as proposed 12:05Z): a registered learner linked with their OWN NIS is refused by the
 *             identity reason alone («already holds an institutional identity here»), never also «already recorded»
 *   L127-D10  C127-1: another person's NIS stays refused, «already recorded at this school»
 *   L127-D11  C127-1: a registered learner linked with a DIFFERENT NIS is refused at validation by the named identity
 *             reason; their recorded NIS is untouched; and (Sharon d55607db) every NIS row has its identity at that
 *             school, a planted second writer's orphan row caught
 *   L127-S01  static: no function but the intake's and the NIS table's own reads person_nis, and no certificate,
 *             public-check or card source names it
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { G, S, jalankan, langkah } from "./c1w.test";

const SEKOLAH = G("inst");
// STATED at L-151: the run's tag in letters, since a digit in a fixture name is now flagged at intake (nama_perlu_periksa)
const nama = (n: string) => `'${n} Eltwo ' || translate(${S("tag")}, '0123456789', 'abcdefghij')`;
const baris = (o: Record<string, string | null>) =>
  `jsonb_strip_nulls(jsonb_build_object(${Object.entries(o).map(([k, v]) => `'${k}', ${v === null ? "null" : v}`).join(", ")}))`;
const buka = (k: string, rows: string[]) => langkah(k, "admin",
  `select set_config('c1.${k}', public.import_open(${SEKOLAH}, jsonb_build_array(${rows.join(", ")}))::text, true)`);
const ORANG = (n: string) => `(select p.id from public.persons p where p.display_name = ${nama(n)})`;
const KELAS = G("kelas");

let hasil: Record<string, string> | null | undefined;
function skenario(c: Checks, repoRoot: string): Record<string, string> | null {
  if (hasil !== undefined) return hasil;
  const lama = readFileSync(join(repoRoot, "supabase", "migrations", "20260926110000_an_import_that_survives_the_power_going_out.sql"), "utf8");
  // the plant: import_validate as 20260926110000 created it (the name-only key), restated with «or replace»
  const awal = lama.indexOf("create function public.import_validate(");
  const validateLama = awal >= 0
    ? lama.slice(awal, lama.indexOf("end $$;", awal) + "end $$;".length).replace("create function", "create or replace function")
    : "";
  const L: string[] = [
    `set local session_replication_role = replica;
     update public.institutions set namespace = 'L27' where id = ${SEKOLAH} and namespace is null;
     set local session_replication_role = origin;`,
    // an existing learner of this school whose NIS is recorded (as an earlier intake would have)
    `perform set_config('app.seed_intent', 'synthetic', true);
     insert into public.persons (display_name) values (${nama("Lama")});
     perform public.issue_institutional_id(${ORANG("Lama")}, ${SEKOLAH});
     perform set_config('app.seed_intent', '', true);`,
    `begin set local session_replication_role = replica;
       insert into public.person_nis (person_id, institution_id, nis) values (${ORANG("Lama")}, ${SEKOLAH}, '9999');
       set local session_replication_role = origin;
     exception when others then v := v || jsonb_build_object('nis_awal', sqlstate || ':' || sqlerrm); end;`,
    // D01: the refused file
    buka("tolak", [
      baris({ display_name: nama("Budi"), nis: "'3001'" }),
      baris({ display_name: nama("Budi Lain"), nis: "'3001'" }),
      baris({ display_name: nama("Ani"), node_id: `${KELAS}::text` }),
      baris({ display_name: nama("Ani"), node_id: `${KELAS}::text` }),
      baris({ display_name: nama("Tanggal"), lahir: "'2019-02-30'" }),
      baris({ display_name: nama("Pakai"), nis: "'9999'" }),
    ]),
    langkah("d01_cek", "admin", `select public.import_validate(${G("tolak")})::text`),
    // D02 / D03: a clean file with pairs
    buka("bersih", [
      baris({ display_name: nama("Siti Aminah"), nis: "'2001'" }),
      baris({ display_name: nama("Siti Aminah"), nis: "'2002'" }),
      // the same name and date, and a different class: not the same in every column, so a LAHIR pair
      baris({ display_name: nama("Rina"), lahir: "'2019-03-14'", node_id: `${KELAS}::text` }),
      baris({ display_name: nama("Rina"), lahir: "'2019-03-14'" }),
      baris({ display_name: nama("Rino"), lahir: "'2019-03-14'" }),
      baris({ display_name: nama("Rino"), lahir: "'2019-03-15'" }),
      baris({ display_name: nama("Dewi"), node_id: `${KELAS}::text` }),
      baris({ display_name: nama("Dewi") }),
    ]),
    langkah("d03_cek", "admin", `select public.import_validate(${G("bersih")})::text`),
    langkah("d03_pratinjau", "admin", `select coalesce(public.import_preview(${G("bersih")}) -> 'pasangan', 'null')::text`),
    // D04: «Catat» held
    langkah("d04_catat", "admin", `select public.import_confirm(${G("bersih")}) is not null`),
    // D05: the choices
    langkah("d05_guru", "guru", `select public.import_putuskan_pasangan(${G("bersih")}, 7, 8, 'BERBEDA')::text`),
    langkah("d05_kosong", "admin", `select public.import_putuskan_pasangan(${G("bersih")}, 7, 8, 'ENTAH')::text`),
    langkah("d05_beda", "admin", `select public.import_putuskan_pasangan(${G("bersih")}, 7, 8, 'BERBEDA')::text`),
    langkah("d05_orang_sebelum", null, `select set_config('c1.orang', (select count(*) from public.persons)::text, true)`),
    langkah("d05_sama", "admin", `select public.import_putuskan_pasangan(${G("bersih")}, 3, 4, 'SAMA')::text`),
    langkah("d05_akibat", null, `select (select count(*) from public.import_rows r where r.job_id = ${G("bersih")})::text || '|'
        || (select j.row_count from public.import_jobs j where j.id = ${G("bersih")})::text || '|'
        || exists (select 1 from public.import_rows r where r.job_id = ${G("bersih")} and r.ordinal = 4)::text || '|'
        || ((select count(*) from public.persons) = current_setting('c1.orang')::bigint)::text || '|'
        || (select count(*) from public.audit_log l where l.action = 'import.pair_decided' and l.target_id = ${G("bersih")}::text)::text`),
    // D06: then «Catat» and the provisioning
    langkah("d06_jalan", "admin", `select (public.import_confirm(${G("bersih")}) is not null)::text || '|' || (public.import_advance(${G("bersih")}, 25) ->> 'state')`),
    langkah("d06_nis", null, `select coalesce(string_agg(n.nis || ':' || (n.institution_id = ${SEKOLAH})::text || ':' || (n.recorded_by is not null)::text, ',' order by n.nis), '')
        from public.person_nis n join public.persons p on p.id = n.person_id where p.display_name = ${nama("Siti Aminah")}`),
    // D07: the school's own
    langkah("d07_admin", "admin", `select count(*)::text from public.person_nis n where n.institution_id = ${SEKOLAH}`),
    langkah("d07_guru", "guru", `select count(*)::text from public.person_nis n where n.institution_id = ${SEKOLAH}`),
    langkah("d07_lain", "lain", `select count(*)::text from public.person_nis n where n.institution_id = ${SEKOLAH}`),
    langkah("d07_guru_rpc", "guru", `select public.import_preview(${G("bersih")})::text`),
    langkah("d07_lain_rpc", "lain", `select public.import_preview_names(${G("bersih")}, 0, 50)::text`),
    // D09-D11 (C127-1): a registered learner (Lama, NIS 9999 here) linked by person_id; each its own intake
    `perform set_config('app.seed_intent', 'synthetic', true);
     insert into public.persons (display_name) values (${nama("Baru")});
     perform set_config('app.seed_intent', '', true);`,
    buka("sendiri", [baris({ display_name: nama("Lama"), person_id: `${ORANG("Lama")}::text`, nis: "'9999'" })]),
    langkah("d09_cek", "admin", `select public.import_validate(${G("sendiri")})::text`),
    buka("orang_lain", [baris({ display_name: nama("Baru"), person_id: `${ORANG("Baru")}::text`, nis: "'9999'" })]),
    langkah("d10_cek", "admin", `select public.import_validate(${G("orang_lain")})::text`),
    buka("beda", [baris({ display_name: nama("Lama"), person_id: `${ORANG("Lama")}::text`, nis: "'7777'" })]),
    langkah("d11_cek", "admin", `select public.import_validate(${G("beda")})::text`),
    langkah("d11_nis", null, `select coalesce(string_agg(n.nis, ',' order by n.nis), '') from public.person_nis n where n.person_id = ${ORANG("Lama")}`),
    // Sharon d55607db: the invariant, every NIS row has its identity at that school; and its plant (a second writer
    // recording a NIS for Baru, who has none here), undone by its own sub-block
    langkah("d11_invarian", null, `select (select count(*) from public.person_nis n where not exists (select 1 from public.institutional_identities ii
        where ii.person_id = n.person_id and ii.institution_id = n.institution_id))::text`),
    `begin
       set local session_replication_role = replica;
       insert into public.person_nis (person_id, institution_id, nis) values (${ORANG("Baru")}, ${SEKOLAH}, '5555');
       set local session_replication_role = origin;
       v := v || jsonb_build_object('d11_tanam', (select count(*) from public.person_nis n where not exists (select 1 from public.institutional_identities ii
        where ii.person_id = n.person_id and ii.institution_id = n.institution_id))::text);
       raise exception 'undo the plant';
     exception when others then
       if sqlerrm <> 'undo the plant' then v := v || jsonb_build_object('d11_tanam', 'ERR:' || sqlerrm); end if;
     end;`,
    // D08: the plant, in the same transaction
    `begin execute ${validateLama ? `$p$${validateLama}$p$` : "'select 1'"};
       v := v || jsonb_build_object('d08_tanam', ${validateLama ? "'true'" : "'no old definition found'"});
     exception when others then v := v || jsonb_build_object('d08_tanam', 'ERR:' || sqlerrm); end;`,
    buka("tanam", [baris({ display_name: nama("Siti Tanam"), nis: "'4001'" }), baris({ display_name: nama("Siti Tanam"), nis: "'4002'" })]),
    langkah("d08_cek", "admin", `select (public.import_validate(${G("tanam")}) ->> 'ok')`),
    // S01: the catalogue
    langkah("s01_baca", null, `select coalesce(string_agg(p.proname, ',' order by p.proname), '') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.prosrc like '%person_nis%'`),
  ];
  hasil = jalankan(c, repoRoot, L);
  return hasil;
}

/** The shapes of the database's JSON these cases read (import_validate, import_preview); nothing else is assumed. */
type Pasangan = { a: number; b: number; jenis?: string; keputusan?: string | null };
type BarisCek = { ordinal: number; problems?: unknown[] };
type Tanda = { ordinal: number; nama: unknown; diperiksa: unknown };
type Cek = { ok?: boolean; rows?: BarisCek[]; kembar?: unknown; sama_persis?: unknown; pasangan?: Pasangan[];
  nama_tanda?: Tanda[]; nama_sisa?: unknown };
const ok = (x: string | undefined) => (x ?? "").startsWith("ok:");
const json = (x: string | undefined): Cek | null => { try { return JSON.parse((x ?? "").replace(/^ok:/, "")); } catch { return null; } };
const masalah = (cek: Cek | null, ordinal: number): string[] => ((cek?.rows ?? []).find((r) => r.ordinal === ordinal)?.problems ?? []).map(String);

const uji = (id: string, f: (h: Record<string, string>, c: Checks) => string): SelfTest => ({
  id, requires: ["db"],
  run: async ({ repoRoot }) => {
    const c = new Checks(); const h = skenario(c, repoRoot);
    if (h === null) { c.expect(false, "the scenario did not run (see the first L127 case)"); return c.verdict(""); }
    return c.verdict(f(h, c));
  },
});

export const arbL127Tests: SelfTest[] = [
  uji("L127-D01", (h, c) => {
    const cek = json(h.d01_cek);
    c.expect(cek !== null && cek.ok === false, `the refused file validates: ${h.d01_cek?.slice(0, 200)}`);
    c.expect(JSON.stringify(cek?.kembar ?? null) === JSON.stringify([{ a: 1, b: 2, nis: "3001" }]), `the same NIS names both rows: ${JSON.stringify(cek?.kembar)} ([{a:1,b:2,nis:3001}])`);
    c.expect(masalah(cek, 1).includes("the same NIS is on another row of this import") && masalah(cek, 2).includes("the same NIS is on another row of this import"), `rows 1 and 2: ${masalah(cek, 1)} / ${masalah(cek, 2)}`);
    c.expect(JSON.stringify(cek?.sama_persis ?? null) === JSON.stringify([{ a: 3, b: 4 }]) && masalah(cek, 4).includes("every mapped column repeats another row of this import"), `rows 3 and 4, the same in every column: ${JSON.stringify(cek?.sama_persis)}; ${masalah(cek, 4)}`);
    c.expect(masalah(cek, 5).includes("birth date is not a date (YYYY-MM-DD)"), `row 5, 2019-02-30: ${masalah(cek, 5)}`);
    c.expect(masalah(cek, 6).includes("this NIS is already recorded at this school"), `row 6, a NIS the school holds: ${masalah(cek, 6)}`);
    return "the same NIS is refused naming both rows; rows the same in every mapped column are refused; a NIS the school already holds and a birth date that is not a date are refused";
  }),
  uji("L127-D02", (h, c) => {
    const cek = json(h.d03_cek);
    const sitiDanRino = (cek?.pasangan ?? []).filter((p) => [1, 2, 5, 6].includes(p.a) || [1, 2, 5, 6].includes(p.b));
    c.expect(cek !== null && sitiDanRino.length === 0 && masalah(cek, 1).length === 0 && masalah(cek, 2).length === 0, `the two Siti Aminah (NIS 2001, 2002) and the two Rino (different dates): ${JSON.stringify(sitiDanRino)}; ${masalah(cek, 1)} / ${masalah(cek, 2)} (no pair, no refusal)`);
    return "a different NIS, or a different birth date, means different people: never «kembar», never a pair";
  }),
  uji("L127-D03", (h, c) => {
    const cek = json(h.d03_cek);
    c.expect(cek?.ok === true, `the file with pairs validates: ${h.d03_cek?.slice(0, 200)}`);
    const p = (cek?.pasangan ?? []).map((x) => `${x.a}-${x.b}:${x.jenis}:${x.keputusan ?? "null"}`).sort().join(",");
    c.expect(p === "3-4:LAHIR:null,7-8:TANPA:null", `the pairs: ${p} (3-4:LAHIR, 7-8:TANPA, no choice yet)`);
    c.expect((h.d03_pratinjau ?? "").includes('"jenis": "LAHIR"') || (h.d03_pratinjau ?? "").includes('"jenis":"LAHIR"'), `the preview lists the pairs: ${h.d03_pratinjau?.slice(0, 160)}`);
    return "the same name and birth date, and the same name with nothing to tell them apart, are pairs awaiting a choice; the file validates and the preview lists them";
  }),
  uji("L127-D04", (h, c) => {
    c.expect(!ok(h.d04_catat) && (h.d04_catat ?? "").includes("PAIRS_UNDECIDED"), `«Catat» with two pairs undecided: ${h.d04_catat} (refused PAIRS_UNDECIDED)`);
    return "import_confirm is refused PAIRS_UNDECIDED while a pair has no choice";
  }),
  uji("L127-D05", (h, c) => {
    c.expect(!ok(h.d05_guru), `a teacher choosing: ${h.d05_guru} (refused)`);
    c.expect(!ok(h.d05_kosong), `a choice that is neither BERBEDA nor SAMA: ${h.d05_kosong} (refused)`);
    c.expect(ok(h.d05_beda) && ok(h.d05_sama), `the admin's two choices: ${h.d05_beda}; ${h.d05_sama}`);
    c.expect(h.d05_akibat === "ok:7|7|false|true|2", `after «hapus baris 4» (rows|row_count|row 4 there|persons unchanged|audited): ${h.d05_akibat} (7|7|false|true|2)`);
    return "each choice is the admin's, recorded and audited; «Dua orang berbeda» keeps both rows; «hapus baris {b}» removes only that import row, and no person is touched";
  }),
  uji("L127-D06", (h, c) => {
    c.expect(h.d06_jalan === "ok:true|COMPLETED", `«Catat» and the provisioning once every pair is chosen: ${h.d06_jalan}`);
    c.expect(h.d06_nis === "ok:2001:true:true,2002:true:true", `each Siti Aminah's NIS, with the school and who: ${h.d06_nis}`);
    return "once every pair is chosen, «Catat» runs and the intake records each NIS for its person with the school and who";
  }),
  uji("L127-D07", (h, c) => {
    c.expect(ok(h.d07_admin) && Number((h.d07_admin ?? "").slice(3)) >= 3, `the school's admin reads its NIS: ${h.d07_admin}`);
    c.expect(h.d07_guru === "ok:0" || !ok(h.d07_guru), `a non-intake teacher reading person_nis directly: ${h.d07_guru} (nothing)`);
    c.expect(h.d07_lain === "ok:0" || !ok(h.d07_lain), `another school's admin reading person_nis directly: ${h.d07_lain} (nothing)`);
    c.expect(!ok(h.d07_guru_rpc) && !ok(h.d07_lain_rpc), `through the intake's RPCs: ${h.d07_guru_rpc?.slice(0, 80)}; ${h.d07_lain_rpc?.slice(0, 80)} (refused)`);
    return "NIS is the school's: its admin reads it; a non-intake teacher and another school's admin read nothing directly and are refused through the intake's RPCs";
  }),
  uji("L127-D08", (h, c) => {
    c.expect(h.d08_tanam === "true", `the plant did not apply: ${h.d08_tanam}`);
    c.expect(h.d08_cek === "ok:false", `under the old name-only key, the different-NIS Siti pair: ok ${h.d08_cek} (false: caught)`);
    return "the plant (import_validate's old name-only key) refuses two Siti with different NIS as «kembar»: caught";
  }),
  uji("L127-D09", (h, c) => {
    const cek = json(h.d09_cek);
    c.expect(cek?.ok === false && JSON.stringify(masalah(cek, 1)) === JSON.stringify(["this person already holds an institutional identity here"]),
      `a registered learner linked with their own NIS: ${JSON.stringify(masalah(cek, 1))} (the identity reason alone)`);
    return "a registered learner linked with their own NIS is refused by the one true reason: they already hold an identity here";
  }),
  uji("L127-D10", (h, c) => {
    const cek = json(h.d10_cek);
    c.expect(cek?.ok === false && masalah(cek, 1).includes("this NIS is already recorded at this school"),
      `a person new to this school linked with another person's NIS: ${JSON.stringify(masalah(cek, 1))} (already recorded)`);
    return "another person's NIS stays refused: already recorded at this school";
  }),
  uji("L127-D11", (h, c) => {
    const cek = json(h.d11_cek);
    c.expect(cek?.ok === false && masalah(cek, 1).includes("this person already holds an institutional identity here")
      && !masalah(cek, 1).includes("this NIS is already recorded at this school"),
      `a registered learner linked with a different NIS: ${JSON.stringify(masalah(cek, 1))} (refused at validation, the identity reason)`);
    c.expect(h.d11_nis === "ok:9999", `their recorded NIS: ${h.d11_nis} (9999, untouched)`);
    // Sharon d55607db: the invariant, and its plant caught
    c.expect(h.d11_invarian === "ok:0", `NIS rows with no identity for that person at that school: ${h.d11_invarian} (0)`);
    c.expect(h.d11_tanam === "1", `a second writer's NIS with no identity (planted, undone): ${h.d11_tanam} (1: caught)`);
    return "a registered learner linked with a different NIS is refused at validation by the named identity reason, and their NIS is untouched";
  }),
  {
    id: "L127-S01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks(); const h = skenario(c, repoRoot);
      if (h === null) { c.expect(false, "the scenario did not run (see the first L127 case)"); return c.verdict(""); }
      const baca = (h.s01_baca ?? "").replace(/^ok:/, "").split(",").filter(Boolean);
      const BOLEH = new Set(["import_advance", "import_validate", "import_row_problems"]);
      c.expect(baca.length > 0 && baca.every((f) => BOLEH.has(f)), `functions reading person_nis: ${baca.join(", ") || "none"} (the intake's own only)`);
      const jalan = (d: string): string[] => readdirSync(d, { withFileTypes: true })
        .flatMap((e) => e.isDirectory() ? jalan(join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(d, e.name)] : []);
      const terlarang = jalan(join(repoRoot, "src")).filter((f) => /sertifikat|verifikasi|certificate|kartu|LembarKartu/i.test(f))
        .filter((f) => /person_nis|\bnis\b/i.test(readFileSync(f, "utf8")));
      c.expect(terlarang.length === 0, `certificate, public-check or card sources naming NIS: ${terlarang.map((f) => f.slice(repoRoot.length + 1)).join(", ")}`);
      return c.verdict("reads the catalogue and the source: only the intake's functions read person_nis, and no certificate, public-check or card source names NIS");
    },
  },
];
