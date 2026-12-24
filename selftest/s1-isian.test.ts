/**
 * AR-79 · S1 · WHAT ONE ACCOUNT TYPED NEVER REACHES ANOTHER ON THE SAME DEVICE (the owner's rule, Bob 05:24Z and 05:39Z; Sharon's review points a to d).
 * Separate evidence from the canary test (S1-F01), which proves nothing typed is server-returned.
 *
 *           What is NOT cleared at sign-out: a sign-out that runs on the server (/keluar?akun=ditutup, a session that expired, another
 *           person signing in over it) cannot reach this tab's storage; those are cleared by the check every signed-in form makes first (another owner's entry).
 *   S1-I01  executes src/lib/isian.ts: (a) an empty owner never matches and keeps nothing (pulihkanIsian gives 0, isianDari keeps no value); (b) hapusSemuaIsian
 *           empties every kept entry and nothing else; (c) adaIsianAsing finds an entry of another owner (and an unreadable one), none for the same owner, none
 *           for an empty owner; and reads the source of SimpanIsian (the different-owner check comes BEFORE the entry is read back) and of the two sign-out
 *           paths (BarisSesi's form, MenuAkun and KeluarSemua after a signed-out answer). Plants: the empty-owner rule taken out, the clear removed, the
 *           foreign-owner test taken out, the check moved after the restore, a sign-out path without the clear.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { Checks, type SelfTest } from "./lib";

type Mod = {
  pulihkanIsian: (b: Array<{ name: string; type: string; value: string; checked?: boolean }>, i: unknown, p: string) => number;
  isianDari: (b: Array<{ name: string; type: string; value: string; checked?: boolean }>, p: string) => { pemilik: string; nilai: Record<string, string> };
  hapusSemuaIsian: (g: Gudang) => number;
  adaIsianAsing: (g: Gudang, p: string) => boolean;
  KUNCI_ISIAN: string;
};
type Gudang = { readonly length: number; key(i: number): string | null; getItem(k: string): string | null; removeItem(k: string): void };

function muat(src: string): Mod {
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} as Record<string, unknown> };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports as unknown as Mod;
}
const gudang = (isi: Record<string, string>): Gudang & { data: Record<string, string> } => {
  const data = { ...isi };
  return { data, get length() { return Object.keys(data).length; }, key: (i) => Object.keys(data)[i] ?? null, getItem: (k) => data[k] ?? null, removeItem: (k) => { delete data[k]; } };
};

/** the problems of the shared-device rule, as text */
export function periksaIsian(isian: string, simpan: string, jalur: Record<string, string>): string[] {
  const salah: string[] = [];
  const m = muat(isian);
  const K = m.KUNCI_ISIAN;
  const medan = [{ name: "alasan", type: "text", value: "rahasia" }];
  const milikA = JSON.stringify({ pemilik: "A", nilai: { alasan: "x" } });
  if (m.pulihkanIsian(medan, { pemilik: "", nilai: { alasan: "x" } }, "") !== 0) salah.push("an empty owner matches");
  if (Object.keys(m.isianDari(medan, "").nilai).length !== 0) salah.push("an empty owner keeps a value");
  if (m.pulihkanIsian([{ name: "alasan", type: "text", value: "" }], { pemilik: "A", nilai: { alasan: "x" } }, "B") !== 0) salah.push("another owner's entry is restored");
  const g = gudang({ [K + "f1"]: milikA, [K + "f2"]: milikA, lain: "tetap" });
  if (m.adaIsianAsing(g, "A")) salah.push("the owner's own entries are called foreign");
  if (!m.adaIsianAsing(g, "B")) salah.push("another owner's entry is not found");
  if (m.adaIsianAsing(g, "")) salah.push("a page with no viewer purges");
  if (!m.adaIsianAsing(gudang({ [K + "f"]: "bukan json" }), "A")) salah.push("an unreadable entry is not found");
  const n = m.hapusSemuaIsian(g);
  if (n !== 2 || g.data.lain !== "tetap" || Object.keys(g.data).some((k) => k.startsWith(K))) salah.push("the clear leaves an entry or removes something else");
  // the check comes before the entry is read back
  const iCek = simpan.indexOf("adaIsianAsing(window.sessionStorage, pemilik)"), iBaca = simpan.indexOf("getItem(kunci)"), iPulih = simpan.indexOf("pulihkanIsian(");
  if (iCek < 0 || iBaca < 0 || iPulih < 0 || !(iCek < iBaca && iBaca < iPulih)) salah.push("the different-owner check does not come before the entry is read back and restored");
  if (!/if \(adaIsianAsing\(window\.sessionStorage, pemilik\)\) hapusSemuaIsian\(window\.sessionStorage\);/.test(simpan)) salah.push("a foreign entry does not empty them all");
  for (const [nama, src] of Object.entries(jalur)) if (!/hapusSemuaIsian\(window\.sessionStorage\)|<BersihkanIsian \/>/.test(src)) salah.push(`${nama} does not clear what was kept`);
  return salah;
}

const jalan = (d: string): string[] => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? jalan(f) : /\.tsx?$/.test(n) ? [f] : []; });
/** every way out of the app in src: a sign-out form carries the clear, a call to the sign-out-of-every-device route clears after it, and the only server-side sign-outs go through src/lib/keluar.ts */
export function periksaJalurKeluar(berkas: Record<string, string>): string[] {
  const salah: string[] = [];
  // the server actions that end the session: an exported async function of a file that imports keluarPerangkatIni
  const AKSI_KELUAR = new Set<string>();
  for (const src of Object.values(berkas)) {
    if (!/\bkeluarPerangkatIni\b/.test(src) || !/"use server"/.test(src)) continue;
    for (const m of src.matchAll(/export async function (\w+)\([^)]*\)[^{]*\{([\s\S]*?)\n\}\n/g)) if (/keluarPerangkatIni\(/.test(m[2]!)) AKSI_KELUAR.add(m[1]!);
  }
  for (const [f, src] of Object.entries(berkas)) {
    for (const m of src.matchAll(/<form action=(?:"\/keluar"|\{(\w+)\})[^>]*>\s*([\s\S]{0,120})/g)) {
      // a form whose action is "/keluar" or a server action that ends the session (it calls keluarPerangkatIni): it carries the clear
      if (m[1] && !AKSI_KELUAR.has(m[1])) continue;
      if (!/^<BersihkanIsian \/>/.test(m[2]!)) salah.push(`${f}: a sign-out form without the clear`);
    }
    if (/fetch\("\/api\/sesi\/keluar-semua"/.test(src) && !/hapusSemuaIsian\(window\.sessionStorage\)/.test(src)) salah.push(`${f}: a sign-out of every device without the clear`);
    if (f !== "src/lib/keluar.ts" && /\.auth\.signOut\(|\bsignOut\(/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ""))) salah.push(`${f}: a sign-out that does not go through src/lib/keluar.ts`);
  }
  return salah;
}

const baca = (root: string, f: string) => readFileSync(join(root, f), "utf8");

export const s1IsianTests: SelfTest[] = [
  {
    id: "S1-I01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const isian = baca(repoRoot, "src/lib/isian.ts");
      const simpan = baca(repoRoot, "src/components/SimpanIsian.tsx");
      const jalur = {
        "BarisSesi's sign-out form": baca(repoRoot, "src/components/BarisSesi.tsx"),
        "MenuAkun's sign-out of every device": baca(repoRoot, "src/components/sesi/MenuAkun.tsx"),
        "KeluarSemua": baca(repoRoot, "src/components/sesi/KeluarSemua.tsx"),
      };
      const nyata = periksaIsian(isian, simpan, jalur);
      const semua: Record<string, string> = {};
      for (const f of jalan(join(repoRoot, "src"))) semua[f.replace(repoRoot + "/", "")] = readFileSync(f, "utf8");
      nyata.push(...periksaJalurKeluar(semua));
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, () => string[]]> = [
        ["the empty-owner rule taken out of the restore", () => periksaIsian(isian.replace('if (!isian || pemilik === "" || isian.pemilik !== pemilik) return 0;', "if (!isian || isian.pemilik !== pemilik) return 0;"), simpan, jalur)],
        ["an empty owner keeps values", () => periksaIsian(isian.replace('if (pemilik === "") return { pemilik, nilai: {} };', ""), simpan, jalur)],
        ["the clear leaves entries", () => periksaIsian(isian.replace("for (const x of k) g.removeItem(x);", ""), simpan, jalur)],
        ["the foreign-owner test taken out", () => periksaIsian(isian.replace("x === null || x.pemilik !== pemilik", "false"), simpan, jalur)],
        ["a page with no viewer purges", () => periksaIsian(isian.replace('if (pemilik === "") return false;', ""), simpan, jalur)],
        ["the check moved after the read-back", () => periksaIsian(isian, simpan.replace("if (adaIsianAsing(window.sessionStorage, pemilik)) hapusSemuaIsian(window.sessionStorage);", "").replace("if (ditolak) pulihkanIsian", "if (adaIsianAsing(window.sessionStorage, pemilik)) hapusSemuaIsian(window.sessionStorage);\n    if (ditolak) pulihkanIsian"), jalur)],
        ["BarisSesi's form without the clear", () => periksaIsian(isian, simpan, { ...jalur, "BarisSesi's sign-out form": jalur["BarisSesi's sign-out form"]!.replace("<BersihkanIsian />", "") })],
        ["KeluarSemua without the clear", () => periksaIsian(isian, simpan, { ...jalur, KeluarSemua: jalur.KeluarSemua.replace("hapusSemuaIsian(window.sessionStorage)", "0") })],
      ];
      for (const [kata, f] of tanam) c.expect(f().length > 0, `plant not caught: ${kata}`);
      const lay = "src/components/sesi/LayarTerkunci.tsx";
      c.expect(periksaJalurKeluar({ ...semua, [lay]: semua[lay]!.replace("<BersihkanIsian />", "") }).length > 0, "plant not caught: another sign-out form without the clear");
      const masuk = "src/app/masuk/page.tsx";
      c.expect(semua[masuk]!.includes("<BersihkanIsian />") && periksaJalurKeluar({ ...semua, [masuk]: semua[masuk]!.replace("<BersihkanIsian />", "") }).length > 0, "plant not caught: the sign-out form that calls a server action, without the clear");
      c.expect(periksaJalurKeluar({ ...semua, "src/app/x.ts": "await supabase.auth.signOut({ scope: 'local' });" }).length > 0, "plant not caught: a sign-out outside keluar.ts");
      return c.verdict("executes the source of src/lib/isian.ts (compiled in memory) and reads SimpanIsian, BarisSesi, MenuAkun and KeluarSemua: an empty owner matches nothing and keeps nothing, another owner's entry is never restored, the clear empties every kept entry and only those, another owner's (or an unreadable) entry is found and a page with no viewer finds nothing; the different-owner check comes before anything is read back or restored; the sign-out form and both sign-out-of-every-device paths clear; ten plants are each red; every sign-out form in src carries the clear and no server-side sign-out is outside src/lib/keluar.ts");
    },
  },
];
