/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * AR-79 · S2a · A REFUSAL STAYS WHERE THE FORM IS (Bob 20:29Z, Sharon's 20:38Z clarifications; Z-UX's 20:23Z finding).
 *
 *   S2A-A01  executes the real Studio actions (src/app/studio/actions.ts) with only the framework and the client stubbed: pressing «Pindahkan» with NO
 *            target chosen, and the library grant with NO school chosen, are each refused WHERE THE FORM IS (the package page or Pustaka, by the field
 *            the form names: `release`, `institution`), never at «/studio»; and the same press twice in a row gives the same address (two consecutive
 *            refusals). A post without the page's own hidden ids (a hand-made post) still goes to «/studio». Plants: the empty target sent home, the
 *            empty school sent home.
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
class Alihkan extends Error { constructor(public url: string) { super("redirect"); } }
const bentuk = (isi: Record<string, string>) => { const fd = new FormData(); for (const [k, v] of Object.entries(isi)) fd.set(k, v); return fd; };

/** the addresses the real actions answer with, one per case, run twice each (the same press twice) */
async function jalankan(root: string, ubahSumber?: (s: string) => string): Promise<Record<string, string[]>> {
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  // modules are cached per process: the real action file is loaded fresh with THIS test's stubs and dropped again, so no other test is handed it
  const bersih = () => { for (const k of Object.keys(req.cache)) if (k.startsWith(join(root, "src"))) delete req.cache[k]; };
  bersih();
  const klien = { rpc: async () => ({ data: [{}], error: null }), from: () => { const q: any = {}; q.select = () => q; q.eq = () => q; q.maybeSingle = async () => ({ data: { institution_id: U(9) }, error: null }); return q; } };
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); } },
    "next/cache": { revalidatePath: () => undefined },
    "@/lib/supabase/server": { supabaseServer: async () => klien },
    "@/lib/konteks-server": { sekolahDari: async () => U(9), wajibDalamKonteks: async () => undefined },
    "@/lib/sertifikat-sekolah": { sekolahSertifikat: async () => U(9) },
    "@/lib/auth": { isSystemAdmin: async () => false },
  };
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  const hasil: Record<string, string[]> = {};
  try {
    let modul: Record<string, (fd: FormData) => Promise<unknown>>;
    if (ubahSumber) {
      // an in-memory doctored copy of the action file, compiled the way the app's own modules are
      const ts = req("typescript") as typeof import("typescript");
      const src = ubahSumber(readFileSync(join(root, "src/app/studio/actions.ts"), "utf8"));
      const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
      const m = { exports: {} as Record<string, unknown> };
      const lokal = (r: string) => (r.startsWith("@/") ? req(join(root, "src", r.slice(2))) : req(r));
      new Function("module", "exports", "require", js)(m, m.exports, (r: string) => (r in stub ? stub[r] : lokal(r)));
      modul = m.exports as typeof modul;
    } else modul = req(join(root, "src/app/studio/actions.ts")) as typeof modul;
    const kasus: Array<[string, string, Record<string, string>]> = [
      ["pindah tanpa tujuan", "moveReleaseAction", { course: U(1), assignment: U(2), release: "", alasan: "SECRET-1" }],
      ["pindah tanpa tujuan dari Pustaka", "moveReleaseAction", { dari: "kanonik", assignment: U(2), release: "", alasan: "SECRET-1" }],
      ["pindah tanpa kelas (kiriman tangan)", "moveReleaseAction", { course: U(1), assignment: "", release: U(3), alasan: "x" }],
      ["izin tanpa sekolah", "grantDistributionAction", { release: U(3), institution: "", alasan: "SECRET-2" }],
      ["izin tanpa paket dan tanpa sekolah", "grantDistributionAction", { release: "", institution: "", alasan: "SECRET-2" }],
    ];
    for (const [nama, fn, isi] of kasus) {
      hasil[nama] = [];
      for (let i = 0; i < 2; i++) {
        try { await modul[fn]!(bentuk(isi)); hasil[nama]!.push("(no redirect)"); } catch (e) { hasil[nama]!.push(e instanceof Alihkan ? e.url : `THROW:${(e as Error).message}`); }
      }
    }
  } finally { Module._load = asli; bersih(); }
  return hasil;
}

function periksa(h: Record<string, string[]>): string[] {
  const salah: string[] = [];
  const dua = (nama: string) => { const a = h[nama]!; if (a[0] !== a[1]) salah.push(`${nama}: two presses gave two addresses: ${a.join(" | ")}`); return a[0]!; };
  const pindah = dua("pindah tanpa tujuan");
  if (!/^\/studio\/paket\//.test(pindah)) salah.push(`pindah tanpa tujuan: the refusal leaves the form, to ${pindah.slice(0, 70)}`);
  else if (new URL(pindah, "http://x").searchParams.get("bidang") !== "release") salah.push(`pindah tanpa tujuan: the address does not name the field «release»: ${pindah.slice(0, 90)}`);
  const kanonik = dua("pindah tanpa tujuan dari Pustaka");
  if (!/^\/studio\/kanonik/.test(kanonik)) salah.push(`pindah dari Pustaka: the refusal leaves the form, to ${kanonik.slice(0, 70)}`);
  else if (new URL(kanonik, "http://x").searchParams.get("bidang") !== "release") salah.push(`pindah dari Pustaka: no field «release» named: ${kanonik.slice(0, 90)}`);
  const tangan = dua("pindah tanpa kelas (kiriman tangan)");
  if (!/^\/studio\?/.test(tangan)) salah.push(`a hand-made post without the page's own id does not go to /studio: ${tangan.slice(0, 70)}`);
  const izin = dua("izin tanpa sekolah");
  if (!/^\/studio\/kanonik/.test(izin)) salah.push(`izin tanpa sekolah: the refusal leaves the form, to ${izin.slice(0, 70)}`);
  else if (new URL(izin, "http://x").searchParams.get("bidang") !== "institution") salah.push(`izin tanpa sekolah: the address does not name the field «institution»: ${izin.slice(0, 90)}`);
  const kosongDua = dua("izin tanpa paket dan tanpa sekolah");
  if (!/^\/studio\/kanonik/.test(kosongDua) || new URL(kosongDua, "http://x").searchParams.get("bidang") !== "release") salah.push(`izin tanpa paket dan tanpa sekolah: the first missing choice (the package) is not named by its field: ${kosongDua.slice(0, 90)}`);
  for (const [k, a] of Object.entries(h)) for (const u of a) if (u.includes("SECRET")) salah.push(`${k}: a typed value is in the address`);
  return salah;
}

export const s2aAksiTests: SelfTest[] = [
  {
    id: "S2A-A01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nyata = periksa(await jalankan(repoRoot));
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the empty target sent home", 'if ((!course && !dariKanonik) || !assignment) back(', 'if ((!course && !dariKanonik) || !assignment || !release) back('],
        ["the empty school sent home", 'if (!institution) pulang(KURANG, "institution");', 'if (!institution) back("/studio", "izin-beri", KURANG);'],
        ["the empty package left form-level", 'if (!release) pulang(KURANG, "release");\n  if (!institution)', 'if (!release) back("/studio/kanonik", "izin-beri", KURANG);\n  if (!institution)'],
      ];
      const asliSrc = readFileSync(join(repoRoot, "src/app/studio/actions.ts"), "utf8");
      for (const [kata, dari, ke] of tanam) {
        if (!asliSrc.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksa(await jalankan(repoRoot, (x) => x.split(dari).join(ke))).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("executes the real Studio actions (src/app/studio/actions.ts) with only the framework and the client stubbed: «Pindahkan» with no target chosen (from the package page and from Pustaka) and the library grant with no school chosen are refused WHERE THE FORM IS, by the field the form names (release, institution), never at /studio, and the same press twice gives the same address; a post without the page's own hidden ids still goes to /studio; no typed value is in any address; two plants (the empty target and the empty school sent home again, in a doctored copy of the action file) are each red");
    },
  },
];
