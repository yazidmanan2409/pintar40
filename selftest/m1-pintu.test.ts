/**
 * AR-79 · M1 · THE REOPENING FORM'S DOOR SAYS WHICH FIELD, FROM WHAT WAS TYPED ALONE (L-77, L-88c; Sharon's M1-STEP0-REVIEW conditions 1 and 3).
 *
 *   M1-F03  the door's redirect codes are a CLOSED set: every string literal inside a `kembali({ kode: … })` call of src/app/api/masuk/buka-kembali/kirim/route.ts is one of
 *           DITOLAK, ISIAN, ISIAN_IDENTITAS, ISIAN_PESAN, TUNGGU, GAGAL, and the page draws the two field codes by their field and every other code as the generic line;
 *           plants: a code added to the door, a field code the page does not draw, are each red.
 *   M1-F04  bidangIsianBukaKembali EXECUTES (the lib's source, transpiled) and mirrors the database's check exactly: the identity trimmed of spaces only is 1 to 254 characters, the message
 *           10 to 500, counted as characters (an emoji is one), identity first when both fail, nothing for a valid pair; isianBukaKembaliSah is that function finding nothing;
 *           plants: a bound moved, a trim that takes tabs, a count of UTF-16 units, are each red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";

const KODE = new Set(["DITOLAK", "ISIAN", "ISIAN_IDENTITAS", "ISIAN_PESAN", "TUNGGU", "GAGAL"]);

/** every string literal inside a `kembali({ kode: … })` call (up to its closing `})`) */
export function kodePintu(src: string): string[] {
  const hasil: string[] = [];
  for (const m of src.matchAll(/kembali\(\{\s*kode:([^}]*)\}\)/g)) for (const l of m[1]!.matchAll(/"([A-Z_]+)"/g)) hasil.push(l[1]!);
  return hasil;
}
export function periksaPintu(route: string, halaman: string): string[] {
  const salah: string[] = [];
  const kode = kodePintu(route);
  if (kode.length < 6) salah.push(`only ${kode.length} redirect code literal(s) found in the door: the shape moved?`);
  for (const k of new Set(kode)) if (!KODE.has(k)) salah.push(`the door redirects with a code outside the closed set: ${k}`);
  for (const k of ["ISIAN_IDENTITAS", "ISIAN_PESAN"]) {
    if (!kode.includes(k)) salah.push(`the door never answers ${k}`);
    if (!halaman.includes(`"${k}"`)) salah.push(`the page does not draw ${k} by its field`);
  }
  return salah;
}

function muat(src: string): { bidang: (a: string, b: string) => string | null; sah: (a: string, b: string) => boolean } {
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m: { exports: Record<string, unknown> } = { exports: {} };
  new Function("module", "exports", js)(m, m.exports);
  return { bidang: m.exports.bidangIsianBukaKembali as (a: string, b: string) => string | null, sah: m.exports.isianBukaKembaliSah as (a: string, b: string) => boolean };
}
const pesanSah = "x".repeat(10);
function kasus(f: ReturnType<typeof muat>): string[] {
  const salah: string[] = [];
  const cek = (nama: string, a: string, b: string, harap: string | null) => { const nyata = f.bidang(a, b); if (nyata !== harap) salah.push(`${nama}: ${nyata} (expected ${harap})`); if (f.sah(a, b) !== (harap === null)) salah.push(`${nama}: isianBukaKembaliSah disagrees`); };
  cek("a valid pair", "orang@contoh.test", pesanSah, null);
  cek("an empty identity", "", pesanSah, "IDENTITAS");
  cek("a spaces-only identity", "    ", pesanSah, "IDENTITAS");
  cek("a 254-character identity", "a".repeat(254), pesanSah, null);
  cek("a 255-character identity", "a".repeat(255), pesanSah, "IDENTITAS");
  cek("a message of 9", "orang", "x".repeat(9), "PESAN");
  cek("a message of 10", "orang", "x".repeat(10), null);
  cek("a message of 500", "orang", "x".repeat(500), null);
  cek("a message of 501", "orang", "x".repeat(501), "PESAN");
  cek("a spaces-only message", "orang", " ".repeat(40), "PESAN");
  cek("a message of 10 with spaces around 8", "orang", "  xxxxxxxx  ", "PESAN");
  cek("an identity that is one tab", "orang".replace("orang", "\t"), pesanSah, null);
  cek("500 emoji (500 characters, 1000 UTF-16 units)", "orang", "😀".repeat(500), null);
  cek("501 emoji", "orang", "😀".repeat(501), "PESAN");
  cek("both fields bad: the identity first", "", "x", "IDENTITAS");
  return salah;
}

export const m1PintuTests: SelfTest[] = [
  {
    id: "M1-F03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const route = readFileSync(join(repoRoot, "src/app/api/masuk/buka-kembali/kirim/route.ts"), "utf8");
      const halaman = readFileSync(join(repoRoot, "src/app/masuk/buka-kembali/page.tsx"), "utf8");
      const nyata = periksaPintu(route, halaman);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, string]> = [
        ["a code added to the door", "route", `kode: "GAGAL" });\n  }\n  if (tunggu > 0)`, `kode: "GAGAL" });\n  }\n  if (tunggu > 0) return kembali({ kode: "AKUN_TIDAK_ADA" });\n  if (tunggu > 0)`],
        ["the page does not draw a field code", "halaman", `"ISIAN_PESAN"`, `"PESAN_ISIAN"`],
      ];
      for (const [kata, mana, dari, ke] of tanam) {
        const sumber = mana === "route" ? route : halaman;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const r = mana === "route" ? periksaPintu(route.replace(dari, ke), halaman) : periksaPintu(route, halaman.replace(dari, ke));
        c.expect(r.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("every redirect code of the reopening door is in the closed set (DITOLAK, ISIAN, ISIAN_IDENTITAS, ISIAN_PESAN, TUNGGU, GAGAL), the door answers both field codes and the page draws both by their field; two plants (a code added to the door, a field code the page does not draw) are each red");
    },
  },
  {
    id: "M1-F04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = readFileSync(join(repoRoot, "src/lib/buka-kembali.ts"), "utf8");
      const salah = kasus(muat(src));
      c.expect(salah.length === 0, salah.join("; "));
      if (salah.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["a bound moved (message under 9)", "p < 10 ||", "p < 9 ||"],
        ["a bound moved (identity over 255)", "id > 254", "id > 255"],
        ["a trim that takes tabs", "/^ +| +$/g", "/^\\s+|\\s+$/g"],
        ["a count of UTF-16 units", "[...s].length", "s.length"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(kasus(muat(src.replace(dari, ke))).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("bidangIsianBukaKembali, executed from the lib's source, gives IDENTITAS or PESAN or nothing exactly as the database's btrim and character count would (254 and 255, 9, 10, 500 and 501, spaces only, a tab kept, an emoji counted as one, the identity first), and isianBukaKembaliSah agrees; four plants (a bound moved twice, a trim that takes tabs, a UTF-16 count) are each red");
    },
  },
];
