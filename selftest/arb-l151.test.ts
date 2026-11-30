/**
 * AR-79 · AR-B L-151 (Sharon's J8-L151-L149-ACCESS.md cabe37ed and pre-review B6; her 05:51Z character set; Daisy's
 * ARB-KATA §L-151): A NAME IS TEXT A PERSON CAN READ. Control, bidi and zero-width characters are refused where the
 * name is stored; digits or markup are flagged at intake for a human to confirm; every renderer keeps the name text.
 *
 * RED FIRST on 7e727622/d0e46402. One rolled-back C1w transaction, as the school's admin; every character built by chr():
 *
 *   L151-D01  persons.display_name refuses each character of the set (C0, DEL, C1, U+061C, U+200E/F, U+202A-E, U+2066-9,
 *             U+200B-D, U+2060, U+FEFF, U+00AD, U+180E, U+2028/9) on insert AND on rename, and keeps real names
 *             («Siti Nur'aini», «Ni Made Ayu-Sari», a Han name, «O’Brien», «Citra 123 <b>», an anonymised id)
 *   L151-D02  every path that cleans a name says the same: nama_kanonik gives null, and the intake refuses the row
 *             («display_name contains invisible or control characters»)
 *   L151-D03  digits or markup are FLAGGED, not refused: «Citra 123 <b>» validates; import_preview lists it with its
 *             name and the count left; «Catat» is held (NAMES_UNCHECKED) until «Nama ini benar»
 *             (import_benarkan_nama), which is the admin's, audited (import.name_confirmed), and refused for a row
 *             nobody flagged (NAME_NOT_FLAGGED); then «Catat» runs
 *   L151-D04  the plants: the CHECK dropped lets U+202E into persons; import_row_problems as 20270128120000 left it lets
 *             a zero-width name through: both caught, each undone by its own sub-block
 *   L151-D05  one pattern: the CHECK, nama_kanonik and import_row_problems all call nama_bersih
 *   L151-S01  static: the email's text part is text/plain; charset=utf-8 and carries «Citra 123 <b>» as written, its
 *             HTML part as &lt;b&gt;, built through the message kirimEmail sends (susunPesan)
 *   L151-S02  static: one neutraliser (src/lib/ekspor-aman.ts selAman) prefixes a leading = + - @ TAB or CR and quotes
 *             per RFC 4180; every source that writes a CSV or a spreadsheet calls it or is listed here with why it
 *             carries no person data
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { Checks, type SelfTest } from "./lib";
import { G, S, jalankan, langkah } from "./c1w.test";

const SEKOLAH = G("inst");
// the run's tag in letters: a digit in a fixture name would be flagged (nama_perlu_periksa), which is not what these
// rows are about
const nama = (n: string) => `'${n} Elfive ' || translate(${S("tag")}, '0123456789', 'abcdefghij')`;
const baris = (o: Record<string, string>) => `jsonb_build_object(${Object.entries(o).map(([k, v]) => `'${k}', ${v}`).join(", ")})`;
const buka = (k: string, rows: string[]) => langkah(k, "admin",
  `select set_config('c1.${k}', public.import_open(${SEKOLAH}, jsonb_build_array(${rows.join(", ")}))::text, true)`);

/** Sharon's 05:51Z set, one code point of each kind, as SQL chr() */
const BURUK: Array<[string, number]> = [
  ["BEL (C0)", 7], ["TAB (C0)", 9], ["DEL", 127], ["NEL (C1)", 133], ["U+061C", 0x061c], ["U+200E", 0x200e], ["U+200F", 0x200f],
  ["U+202A", 0x202a], ["U+202E", 0x202e], ["U+2066", 0x2066], ["U+2069", 0x2069], ["U+200B", 0x200b], ["U+200D", 0x200d],
  ["U+2060", 0x2060], ["U+FEFF", 0xfeff], ["U+00AD", 0x00ad], ["U+180E", 0x180e], ["U+2028", 0x2028], ["U+2029", 0x2029],
];
const BAIK: Array<[string, string]> = [
  ["Siti Nur'aini", `'Siti Nur''aini'`], ["Ni Made Ayu-Sari", `'Ni Made Ayu-Sari'`], ["a Han name", `chr(24352) || chr(20255)`],
  ["O’Brien", `'O' || chr(8217) || 'Brien'`], ["Citra 123 <b>", `'Citra 123 <b>'`], ["an anonymised id", `gen_random_uuid()::text`],
];

let hasil: Record<string, string> | null | undefined;
function skenario(c: Checks, repoRoot: string): Record<string, string> | null {
  if (hasil !== undefined) return hasil;
  const m315 = readFileSync(join(repoRoot, "supabase", "migrations", "20270128120000_nis_per_school_and_duplicate_pairs.sql"), "utf8");
  const a = m315.indexOf("CREATE OR REPLACE FUNCTION public.import_row_problems(");
  const cekLama = a >= 0 ? m315.slice(a, m315.indexOf("$function$;", m315.indexOf("$function$", a) + 10) + "$function$;".length) : "";
  const tanam = (k: string, ddl: string, uji: string) => `begin
       ${ddl}
       v := v || jsonb_build_object('${k}', (${uji})::text);
       raise exception 'undo the plant';
     exception when others then
       if sqlerrm <> 'undo the plant' then v := v || jsonb_build_object('${k}', 'ERR:' || sqlerrm); end if;
     end;`;
  const L: string[] = [
    `set local session_replication_role = replica;
     update public.institutions set namespace = 'L51' where id = ${SEKOLAH} and namespace is null;
     set local session_replication_role = origin;
     perform set_config('app.seed_intent', 'synthetic', true);`,
    // D01: each bad character, on insert and on rename; each good name kept
    ...BURUK.map(([, cp], i) => `begin
         insert into public.persons (display_name) values ('Rina' || chr(${cp}) || 'Sari');
         v := v || jsonb_build_object('d01_ins_${i}', 'stored');
       exception when others then v := v || jsonb_build_object('d01_ins_${i}', sqlstate); end;`),
    `insert into public.persons (display_name) values (${nama("Ganti")});`,
    ...BURUK.map(([, cp], i) => `begin
         update public.persons set display_name = 'Rina' || chr(${cp}) || 'Sari' where display_name = ${nama("Ganti")};
         v := v || jsonb_build_object('d01_upd_${i}', case when found then 'stored' else 'no row' end);
       exception when others then v := v || jsonb_build_object('d01_upd_${i}', sqlstate); end;`),
    ...BAIK.map(([, ekspr], i) => `begin
         insert into public.persons (display_name) values (${ekspr});
         v := v || jsonb_build_object('d01_baik_${i}', 'stored');
       exception when others then v := v || jsonb_build_object('d01_baik_${i}', sqlstate || ':' || sqlerrm); end;`),
    // D02: the cleaning paths
    langkah("d02_kanonik", null, `select coalesce(public.nama_kanonik('Rina' || chr(8238) || 'Sari'), 'NULL') || '|' || coalesce(public.nama_kanonik('Rina' || chr(8203) || 'Sari'), 'NULL')`),
    buka("tolak", [baris({ display_name: `'Rina' || chr(8203) || 'Sari'` }), baris({ display_name: `'Budi' || chr(8238) || 'Santoso'` })]),
    langkah("d02_cek", "admin", `select public.import_validate(${G("tolak")})::text`),
    // D03: flagged, confirmed, then recorded
    buka("tanda", [baris({ display_name: nama("Citra 123 <b>") }), baris({ display_name: nama("Ani Lestari") })]),
    langkah("d03_cek", "admin", `select public.import_validate(${G("tanda")})::text`),
    langkah("d03_pratinjau", "admin", `select jsonb_build_object('nama_tanda', public.import_preview(${G("tanda")}) -> 'nama_tanda', 'nama_sisa', public.import_preview(${G("tanda")}) -> 'nama_sisa')::text`),
    langkah("d03_catat_tahan", "admin", `select public.import_confirm(${G("tanda")}) is not null`),
    langkah("d03_guru", "guru", `select public.import_benarkan_nama(${G("tanda")}, 1)::text`),
    langkah("d03_tak_ditandai", "admin", `select public.import_benarkan_nama(${G("tanda")}, 2)::text`),
    langkah("d03_benar", "admin", `select public.import_benarkan_nama(${G("tanda")}, 1)::text`),
    langkah("d03_audit", null, `select count(*)::text from public.audit_log l where l.action = 'import.name_confirmed' and l.target_id = ${G("tanda")}::text`),
    langkah("d03_catat", "admin", `select (public.import_confirm(${G("tanda")}) is not null)::text || '|' || (public.import_advance(${G("tanda")}, 25) ->> 'state')`),
    // D04: the plants
    tanam("d04_check", `alter table public.persons drop constraint persons_display_name_bersih;
       insert into public.persons (display_name) values ('Rina' || chr(8238) || 'Sari');`,
      `select count(*) from public.persons where display_name = 'Rina' || chr(8238) || 'Sari'`),
    tanam("d04_cek", cekLama ? `execute $p$${cekLama}$p$;` : `raise exception 'no 315 definition found';`,
      `select jsonb_array_length(public.import_row_problems(${SEKOLAH}, jsonb_build_object('display_name', 'Rina' || chr(8203) || 'Sari')))`),
    // D05: one pattern
    langkah("d05_satu", null, `select (select string_agg(conname, ',') from pg_constraint where conrelid = 'public.persons'::regclass
          and pg_get_constraintdef(oid) like '%nama_bersih%') || '|' ||
        (select string_agg(p.proname, ',' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname = 'public' and p.proname in ('nama_kanonik', 'import_row_problems') and p.prosrc like '%nama_bersih%')`),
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
const KARAKTER = "display_name contains invisible or control characters";

const uji = (id: string, f: (h: Record<string, string>, c: Checks) => string): SelfTest => ({
  id, requires: ["db"],
  run: async ({ repoRoot }) => {
    const c = new Checks(); const h = skenario(c, repoRoot);
    if (h === null) { c.expect(false, "the scenario did not run (see the first L151 case)"); return c.verdict(""); }
    return c.verdict(f(h, c));
  },
});

const jalan = (d: string): string[] => readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? jalan(join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [join(d, e.name)] : []);

/** Sources that write a spreadsheet and carry no person data, and why (L151-S02) */
const TANPA_DATA_ORANG: Record<string, string> = {
  "src/components/unggah/templat.ts": "writes the course-package workbook template: course structure only, no person",
  "src/components/unggah/PanelUnggah.tsx": "downloads that template and the filled-in course example",
};

export const arbL151Tests: SelfTest[] = [
  uji("L151-D01", (h, c) => {
    BURUK.forEach(([n], i) => {
      c.expect(h[`d01_ins_${i}`] === "23514", `a new name with ${n}: ${h[`d01_ins_${i}`]} (refused by the CHECK, 23514)`);
      c.expect(h[`d01_upd_${i}`] === "23514", `a rename to a name with ${n}: ${h[`d01_upd_${i}`]} (refused by the CHECK, 23514)`);
    });
    BAIK.forEach(([n], i) => c.expect(h[`d01_baik_${i}`] === "stored", `${n}: ${h[`d01_baik_${i}`]} (kept)`));
    return `persons.display_name refuses all ${BURUK.length} kinds of character in Sharon's set on insert and on rename, and keeps real names`;
  }),
  uji("L151-D02", (h, c) => {
    c.expect(h.d02_kanonik === "ok:NULL|NULL", `nama_kanonik of a bidi and a zero-width name: ${h.d02_kanonik} (NULL|NULL)`);
    const cek = json(h.d02_cek);
    c.expect(cek?.ok === false && masalah(cek, 1).includes(KARAKTER) && masalah(cek, 2).includes(KARAKTER),
      `the intake's two rows: ${JSON.stringify(masalah(cek, 1))} / ${JSON.stringify(masalah(cek, 2))} («${KARAKTER}»)`);
    return "nama_kanonik and the intake refuse the same characters the column does";
  }),
  uji("L151-D03", (h, c) => {
    const cek = json(h.d03_cek);
    c.expect(cek?.ok === true, `«Citra 123 <b>» is flagged, not refused: ${h.d03_cek?.slice(0, 200)}`);
    const p = json(h.d03_pratinjau);
    const tanda = (p?.nama_tanda ?? []).map((x) => `${x.ordinal}:${String(x.nama).startsWith("Citra 123 <b>")}:${x.diperiksa}`).join(",");
    c.expect(tanda === "1:true:false" && Number(p?.nama_sisa) === 1, `the preview's flagged names: ${tanda}, ${p?.nama_sisa} left (1:true:false, 1)`);
    c.expect(!ok(h.d03_catat_tahan) && (h.d03_catat_tahan ?? "").includes("NAMES_UNCHECKED"), `«Catat» with a name unchecked: ${h.d03_catat_tahan} (NAMES_UNCHECKED)`);
    c.expect(!ok(h.d03_guru), `a teacher confirming: ${h.d03_guru} (refused)`);
    c.expect(!ok(h.d03_tak_ditandai) && (h.d03_tak_ditandai ?? "").includes("NAME_NOT_FLAGGED"), `confirming a row nobody flagged: ${h.d03_tak_ditandai} (NAME_NOT_FLAGGED)`);
    c.expect(ok(h.d03_benar) && h.d03_audit === "ok:1", `the admin's «Nama ini benar»: ${h.d03_benar}; audited ${h.d03_audit}`);
    c.expect(h.d03_catat === "ok:true|COMPLETED", `then «Catat»: ${h.d03_catat}`);
    return "digits or markup are flagged, listed with the name, and hold «Catat» until the admin's audited «Nama ini benar»";
  }),
  uji("L151-D04", (h, c) => {
    c.expect(h.d04_check === "1", `the CHECK dropped (planted, undone): ${h.d04_check} (1: a bidi name stored, caught)`);
    c.expect(h.d04_cek === "0", `import_row_problems as 315 left it (planted, undone): ${h.d04_cek} (0 problems for a zero-width name: caught)`);
    return "both plants are caught: without the CHECK a bidi name is stored, and the old row checker passes a zero-width name";
  }),
  uji("L151-D05", (h, c) => {
    c.expect(h.d05_satu === "ok:persons_display_name_bersih|import_row_problems,nama_kanonik", `${h.d05_satu} (the CHECK, nama_kanonik and import_row_problems call nama_bersih)`);
    return "one pattern: the CHECK, nama_kanonik and import_row_problems call nama_bersih";
  }),
  {
    id: "L151-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kirim = await import("../src/app/api/_email/kirim") as Record<string, unknown>;
      const susunPesan = kirim.susunPesan as undefined | ((dari: string | { name: string; address: string }, balasKe: string | undefined, alamat: string, e: { subjek: string; teks: string; html: string }) => Record<string, unknown>);
      if (!c.expect(typeof susunPesan === "function", "kirim.ts exports susunPesan, the one message kirimEmail sends")) return c.verdict("the email's text part");
      const { templatKode } = await import("../src/components/email/identitas");
      const email = templatKode({ kode: "482913", berlakuMenit: 10, nama: "Citra 123 <b>", ulang: false }, { asal: "https://pintar.test", staging: false } as never);
      const req = createRequire(join(repoRoot, "package.json"));
      const nodemailer = req("nodemailer");
      const info = await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" })
        .sendMail(susunPesan!("PINTAR <info@pintar.test>", undefined, "orang@pintar.test", email));
      const mentah = String(info.message);
      // each part as a reader gets it: quoted-printable soft breaks joined and =XX decoded (UTF-8)
      const qp = (b: string) => /quoted-printable/i.test(b)
        ? Buffer.from(b.replace(/=\n/g, "").replace(/=([0-9A-F]{2})/g, (_m, h: string) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8")
        : b;
      const bagian = mentah.split(/\n--/).map(qp);
      const teks = bagian.find((b) => /Content-Type: text\/plain/.test(b)) ?? "";
      const html = bagian.find((b) => /Content-Type: text\/html/.test(b)) ?? "";
      c.expect(/Content-Type: text\/plain; charset=utf-8/i.test(teks), `the text part states its charset: ${teks.split("\n").find((l) => /Content-Type/.test(l))}`);
      c.expect(teks.includes("Citra 123 <b>"), "the text part carries the name as written");
      c.expect(/Content-Type: text\/html; charset=utf-8/i.test(html) && html.includes("Citra 123 &lt;b&gt;") && !html.includes("Citra 123 <b>"), "the HTML part carries the name encoded");
      return c.verdict("the email kirimEmail sends states UTF-8 on its text part and carries «Citra 123 <b>» as written there, encoded in HTML");
    },
  },
  {
    id: "L151-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let selAman: ((v: unknown) => string) | undefined;
      try { selAman = (await import("../src/lib/ekspor-aman")).selAman; } catch { selAman = undefined; }
      if (c.expect(typeof selAman === "function", "src/lib/ekspor-aman.ts exports selAman, the one neutraliser")) {
        const kasus: Array<[unknown, string]> = [
          ["=1+1", "'=1+1"], ["+62812", "'+62812"], ["-5", "'-5"], ["@SUM(A1)", "'@SUM(A1)"], ["\tx", "'\tx"], ["\rx", "\"'\rx\""],
          ["Siti", "Siti"], ["a,b", "\"a,b\""], ["a\"b", "\"a\"\"b\""], ["a\nb", "\"a\nb\""], [null, ""], [12, "12"],
        ];
        for (const [masuk, keluar] of kasus) c.expect(selAman!(masuk) === keluar, `selAman(${JSON.stringify(masuk)}) = ${JSON.stringify(selAman!(masuk))} (${JSON.stringify(keluar)})`);
      }
      const penulis = jalan(join(repoRoot, "src")).filter((f) => {
        const t = readFileSync(f, "utf8");
        return /text\/csv|spreadsheetml/.test(t) && /new Blob\(|new Response\(|ContentType=|"Content-Type"|download=/.test(t);
      }).map((f) => f.slice(repoRoot.length + 1));
      for (const f of penulis) {
        const t = readFileSync(join(repoRoot, f), "utf8");
        c.expect(/from "@\/lib\/ekspor-aman"/.test(t) || TANPA_DATA_ORANG[f] !== undefined, `${f} writes a CSV or spreadsheet without selAman and is not listed as carrying no person data`);
      }
      for (const f of Object.keys(TANPA_DATA_ORANG)) c.expect(penulis.includes(f), `${f} is listed but writes no spreadsheet any more: drop it from the list`);
      return c.verdict(`one neutraliser (= + - @ TAB CR, RFC 4180), and each of the ${penulis.length} spreadsheet writers calls it or is listed with why it carries no person data`);
    },
  },
];
