/**
 * AR-79 · S2a · A REFUSED FORM RESTORES ONLY ELIGIBLE FIELDS (Sharon 20:47Z; the owner's S2a rule 3). Eligibility is declared per field name in
 * src/lib/isian.ts and the default is NOT eligible.
 *
 *   S2A-B01  reads every input name in src/app and src/components (input, select, textarea and the form components, with a literal name) and
 *            src/lib/isian.ts's two lists: every name is in PULIH (eligible) or in TIDAK_PULIH (declared not eligible), none in both, none of PULIH matches
 *            the deny pattern, every listed name still exists. Plants: a new field nobody classified, a name listed twice, a deny-pattern name declared
 *            eligible, a stale entry.
 *   S2A-B02  executes src/lib/isian.ts (compiled in memory): a form's save keeps an eligible field and a hidden identity field and NOTHING else (a name
 *            nobody classified, a PIN, a confirmation, a password, a file are never kept); a restore puts back eligible fields only, even from an
 *            entry that carries the others; plants: the default flipped to eligible, the deny net taken out.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";

type Bidang = { name: string; type: string; value: string; checked?: boolean };
type Mod = {
  PULIH: string[]; TIDAK_PULIH: string[]; TIDAK_DIPULIHKAN: RegExp;
  isianDari: (b: Bidang[], p: string) => { pemilik: string; nilai: Record<string, string> };
  pulihkanIsian: (b: Bidang[], i: unknown, p: string) => number;
};
function muat(src: string): Mod {
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} as Record<string, unknown> };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports as unknown as Mod;
}

/** every literal field name drawn in src/app and src/components, by the tag that carries it (a name on an icon or a form is not a field) */
export function namaBidang(root: string): Set<string> {
  const hasil = new Set<string>();
  const jalan = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) jalan(p);
      else if (n.endsWith(".tsx")) {
        const s = readFileSync(p, "utf8");
        for (const m of s.matchAll(/\b(?:name|nama)="([A-Za-z_][A-Za-z0-9_]*)"/g)) {
          const tag = [...s.slice(0, m.index).matchAll(/<([A-Za-z][A-Za-z0-9]*)\b/g)].pop()?.[1] ?? "?";
          if (tag !== "Ikon" && tag !== "form") hasil.add(m[1]!);
        }
      }
    }
  };
  jalan(join(root, "src", "app")); jalan(join(root, "src", "components"));
  return hasil;
}

/** the problems of the classification, as text */
export function periksaKlasifikasi(nama: Iterable<string>, pulih: readonly string[], tidak: readonly string[], deny: RegExp): string[] {
  const salah: string[] = [];
  const ada = new Set(nama);
  const dobel = pulih.filter((n) => tidak.includes(n));
  if (dobel.length) salah.push(`in both lists: ${dobel.join(", ")}`);
  const belum = [...ada].filter((n) => !pulih.includes(n) && !tidak.includes(n)).sort();
  if (belum.length) salah.push(`${belum.length} field name(s) nobody classified (a forgotten field is cleared, but it must be declared): ${belum.slice(0, 8).join(", ")}`);
  const larang = pulih.filter((n) => deny.test(n));
  if (larang.length) salah.push(`declared eligible but matching the never-restore pattern: ${larang.join(", ")}`);
  const basi = [...pulih, ...tidak].filter((n) => !ada.has(n));
  if (basi.length) salah.push(`listed but drawn by no form: ${basi.slice(0, 8).join(", ")}`);
  return salah;
}

const medan = (): Bidang[] => [
  { name: "alasan", type: "text", value: "isi alasan" },
  { name: "item", type: "hidden", value: "i-1" },
  { name: "tidak_digolongkan", type: "text", value: "x" },
  { name: "pin", type: "text", value: "123456" },
  { name: "konfirmasi", type: "checkbox", value: "ya", checked: true },
  { name: "password", type: "password", value: "rahasia" },
  { name: "berkas", type: "file", value: "f" },
];

export const s2aPulihTests: SelfTest[] = [
  {
    id: "S2A-B01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const isian = readFileSync(join(repoRoot, "src/lib/isian.ts"), "utf8");
      const m = muat(isian);
      const nama = namaBidang(repoRoot);
      c.expect(nama.size > 150, `the read found only ${nama.size} field names`);
      const nyata = periksaKlasifikasi(nama, m.PULIH, m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      c.expect(periksaKlasifikasi([...nama, "kolom_baru_tanpa_golongan"], m.PULIH, m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a new field nobody classified");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, m.TIDAK_PULIH[0]!], m.TIDAK_PULIH, m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a name listed in both");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, "pin"], m.TIDAK_PULIH.filter((n) => n !== "pin"), m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a PIN declared eligible");
      c.expect(periksaKlasifikasi(nama, [...m.PULIH, "konfirmasi"], m.TIDAK_PULIH.filter((n) => n !== "konfirmasi"), m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a confirmation declared eligible");
      c.expect(periksaKlasifikasi(nama, m.PULIH, [...m.TIDAK_PULIH, "sudah_tidak_ada"], m.TIDAK_DIPULIHKAN).length > 0, "plant not caught: a stale entry");
      for (const wajib of ["pin", "password", "konfirmasi", "konfirmasi_admin", "yakin", "pid", "kode", "username", "email", "kartu", "token", "rahasia", "secret"]) {
        c.expect(m.TIDAK_DIPULIHKAN.test(wajib) && !m.PULIH.includes(wajib), `${wajib} must be never-restore and not eligible`);
      }
      return c.verdict("reads every literal field name drawn in src/app and src/components (input, select, textarea and the form components; an icon's or form's name is not a field) and the two lists of src/lib/isian.ts: each name is declared eligible (PULIH) or not eligible (TIDAK_PULIH), none in both, none eligible that matches the never-restore pattern (PIN, password, confirmation, identifier, one-time code), none listed that no form draws; five plants (a new unclassified field, a name in both lists, a PIN and a confirmation declared eligible, a stale entry) are each red");
    },
  },
  {
    id: "S2A-B02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const isian = readFileSync(join(repoRoot, "src/lib/isian.ts"), "utf8");
      const periksa = (src: string): string[] => {
        const salah: string[] = [];
        const m = muat(src);
        const simpan = m.isianDari(medan(), "orang-1");
        const kunci = Object.keys(simpan.nilai).sort().join(",");
        if (kunci !== "alasan,item") salah.push(`the save keeps «${kunci}», expected only the eligible field and the hidden identity`);
        // an entry that carries everything: the restore may put back the eligible field only
        const penuh = { pemilik: "orang-1", nilai: { alasan: "dulu", item: "i-1", tidak_digolongkan: "dulu", pin: "999999", konfirmasi: "on", password: "p", berkas: "f" } };
        const bentuk = medan().map((b) => ({ ...b, value: b.type === "checkbox" || b.type === "hidden" ? b.value : "", checked: false }));
        const n = m.pulihkanIsian(bentuk, penuh, "orang-1");
        const per = (nm: string) => bentuk.find((b) => b.name === nm)!;
        if (per("alasan").value !== "dulu") salah.push("the eligible field was not restored");
        for (const nm of ["tidak_digolongkan", "pin", "password", "berkas"]) if (per(nm).value !== "") salah.push(`${nm} was restored`);
        if (per("konfirmasi").checked) salah.push("the confirmation was restored");
        if (n !== 1) salah.push(`the restore reports ${n} fields, expected 1`);
        return salah;
      };
      const nyata = periksa(isian);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, Array<[string, string]>]> = [
        ["the default flipped to eligible", [["(b.type === \"hidden\" || boleh(b.name))", "true"]]],
        ["a PIN and a confirmation declared eligible with the never-restore net taken out of the save", [["!TIDAK_DIPULIHKAN.test(b.name) && ", ""], [" && !TIDAK_DIPULIHKAN.test(nama)", ""], ['"acak", "alasan"', '"acak", "pin", "konfirmasi", "alasan"']]],
        ["the eligibility test taken out of the save", [["(b.type === \"hidden\" || boleh(b.name))", "(b.type === \"hidden\" || true)"]]],
      ];
      for (const [kata, pasangan] of tanam) {
        let rusak = isian;
        for (const [dari, ke] of pasangan) {
          if (!rusak.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
          rusak = rusak.split(dari).join(ke);
        }
        c.expect(periksa(rusak).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("executes src/lib/isian.ts (compiled in memory) on one form carrying an eligible field, a hidden identity field, a field nobody classified, a PIN, a confirmation box, a password and a file: the save keeps the eligible field and the hidden identity and nothing else, and the restore from an entry that carries everything puts back the eligible field only; three plants (the default flipped to eligible, a PIN and a confirmation declared eligible with the never-restore net taken out, the eligibility test taken out) are each red");
    },
  },
];
void relative;
