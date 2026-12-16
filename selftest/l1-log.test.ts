/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * AR-79 · L1 · NO LOG CARRIES THE DATABASE'S OR AUTH'S OWN MESSAGE (the owner's order after S1; Sharon's 15 Dec spec).
 *
 *   L1-N01  a static read over EVERY .ts and .tsx file under src (S1-N01's rule, applied app-wide): no console call and no logger call logs a
 *           `.message`, `.details`, `.hint`, `.stack` or a bare error object. The allow-list of exceptions starts EMPTY and the test is red if it is not.
 *           Plants: the message put back at the first failure log of each converted file (ten files), a log in a file that never had one, a
 *           bare error object, a `.details`; and the controls: a log of a code only is allowed.
 *   L1-A01  runs the REAL lapor actions (src/app/lapor/actions.ts) with only the framework and the client stubbed, the database's own message,
 *           details and hint carrying a canary and a constraint name: the console spy sees the code, the label, the function and the constraint's
 *           NAME, never the canary, with and without a reference; and the spy is shown to catch a canary logged by hand.
 */
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { PANGGILAN, PESAN_DB } from "./s1-nolog.test";

/** the files allowed to log a message, with the reason: starts empty (the owner's order) */
export const PENGECUALIAN: Record<string, string> = {};

export function bacaSrc(root: string): Record<string, string> {
  const hasil: Record<string, string> = {};
  const jalan = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) jalan(p);
      else if (/\.(ts|tsx)$/.test(n)) hasil[relative(root, p).split("\\").join("/")] = readFileSync(p, "utf8");
    }
  };
  jalan(join(root, "src"));
  return hasil;
}

/** the log calls that carry the database's own message, details, hint, stack or the bare error object */
export function periksaPesan(berkas: Record<string, string>, pengecualian: Record<string, string> = PENGECUALIAN): string[] {
  const salah: string[] = [];
  for (const [f, mentah] of Object.entries(berkas)) {
    if (f in pengecualian) continue;
    const src = mentah.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
    for (const m of src.matchAll(PANGGILAN)) {
      if (m[1]!.startsWith("throw")) continue; // a thrown message is not a log: recorded apart from this unit
      let dalam = 1, i = m.index! + m[0].length;
      while (i < src.length && dalam > 0) { const k = src[i++]; if (k === "(") dalam++; else if (k === ")") dalam--; }
      const arg = src.slice(m.index! + m[0].length, i - 1);
      if (PESAN_DB.test(arg)) salah.push(`${f}: ${m[1]}(${arg.replace(/\s+/g, " ").slice(0, 60)}…) logs the database's own message`);
    }
  }
  return salah;
}

/** each converted file, and the first failure log in it (found by its catatGalat call) */
const BERKAS_UBAH = [
  "src/app/api/akun/aktivasi/route.ts", "src/app/mengajar/actions.ts", "src/app/mengajar/pengerjaan-aksi.ts", "src/app/konfigurasi/kenaikan-aksi.ts",
  "src/app/konfigurasi/actions.ts", "src/app/konfigurasi/page.tsx", "src/app/konfigurasi/kesempatan/actions.ts", "src/app/lapor/actions.ts",
  "src/lib/pemeliharaan.ts", "src/lib/struktur.ts",
];
const CATAT = /catatGalat\("[^"]+", [^,]+, [^,]+, ([^)]+)\);/;

const CANARY = "KANARI-log-7e42";
class Alihkan extends Error { constructor(public url: string) { super("redirect"); } }

async function jalankanLapor(root: string, menyuntik: boolean): Promise<{ salah: string[]; baris: string[] }> {
  const salah: string[] = [];
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  let galat: Record<string, unknown> | null = null;
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); }, RedirectType: { replace: "replace" } },
    "next/cache": { revalidatePath: () => undefined },
    "next/headers": { headers: async () => ({ get: () => null }) },
    "@/lib/supabase/server": { supabaseServer: async () => ({ rpc: async () => ({ data: null, error: galat }) }) },
  };
  const baris: string[] = [];
  const konsolAsli = { error: console.error, warn: console.warn, log: console.log };
  const catat = (...a: unknown[]) => { baris.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")); };
  console.error = catat; console.warn = catat; console.log = catat;
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  try {
    const lapor = req(join(root, "src/app/lapor/actions.ts")) as Record<string, (fd: FormData) => Promise<unknown>>;
    const kirim = new FormData(); kirim.set("lakukan", "a"); kirim.set("harapan", "b"); kirim.set("terjadi", "c");
    const pindah = new FormData(); pindah.set("laporan", "00000000-0000-4000-8000-000000000001"); pindah.set("status", "x"); pindah.set("langkah", "y");
    galat = { code: "XX000", message: `insert violates foreign key constraint "laporan_fk_x" ${CANARY}`, details: `${CANARY} detail`, hint: `${CANARY} hint` };
    for (const [nama, fd] of [["kirimLaporanAksi", kirim], ["pindahkanLaporanAksi", pindah]] as const) {
      let alamat = "";
      try { await lapor[nama]!(fd); } catch (e) { alamat = e instanceof Alihkan ? e.url : `THROW:${(e as Error).message}`; }
      if (!alamat || alamat.startsWith("THROW")) salah.push(`${nama}: did not end in a redirect (${alamat.slice(0, 60)})`);
      if (decodeURIComponent(alamat).includes(CANARY)) salah.push(`${nama}: the canary is in the address`);
    }
    if (menyuntik) console.error("[x]", `${CANARY} by hand`);
  } finally {
    Module._load = asli;
    Object.assign(console, konsolAsli);
  }
  return { salah, baris };
}

export const l1LogTests: SelfTest[] = [
  {
    id: "L1-N01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(Object.keys(PENGECUALIAN).length === 0, "the allow-list is not empty: the owner's order is that it starts empty");
      const berkas = bacaSrc(repoRoot);
      c.expect(Object.keys(berkas).length > 300, `the read found only ${Object.keys(berkas).length} files under src: it is not the whole app`);
      const nyata = periksaPesan(berkas);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      for (const f of BERKAS_UBAH) {
        const isi = berkas[f];
        const m = isi ? CATAT.exec(isi) : null;
        if (!isi || !m) throw new Error(`PLANT_MISSED: no catatGalat call in ${f}`);
        c.expect(periksaPesan({ ...berkas, [f]: isi.replace(m[0], `console.error("[x] failed", ${m[1]}?.code, ${m[1]}?.message);`) }).length > 0, `plant not caught: the message put back in ${f}`);
      }
      const sepi = "src/app/lapor/actions.ts";
      c.expect(periksaPesan({ ...berkas, [sepi]: `${berkas[sepi]}\nconsole.warn("x", error)` }).length > 0, "plant not caught: a bare error object logged");
      c.expect(periksaPesan({ ...berkas, [sepi]: `${berkas[sepi]}\nconsole.info("x", error?.details)` }).length > 0, "plant not caught: the details logged");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.hint);` }).length > 0, "plant not caught: a log in a file that never had one");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.code);` }).length === 0, "the control: a log of a code only is flagged");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.message);` }, { "src/baru.ts": "why" }).length === 0, "the control: the allow-list does not let a listed file through");
      return c.verdict("reads the source of every .ts and .tsx file under src (more than three hundred, comments stripped) and finds no console or logger call that logs a database or Auth message, details, hint, stack or a bare error object; the allow-list of exceptions is empty; plants: the message put back at the first failure log of each of the ten converted files, a bare error object, the details, and a log in a file that never had one are each red; controls: a log of a code only passes, and a listed file would be let through");
    },
  },
  {
    id: "L1-A01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { salah, baris } = await jalankanLapor(repoRoot, false);
      c.expect(salah.length === 0, salah.join("; "));
      c.expect(baris.length === 2, `expected one failure log per action, saw ${baris.length}: ${baris.join(" | ").slice(0, 120)}`);
      c.expect(baris.every((l) => !l.includes(CANARY)), "a log line carries the canary");
      c.expect(baris.every((l) => l.includes("XX000") && l.includes("constraint laporan_fk_x") && l.includes("failed")), "a log line lacks the code, the constraint's name or the word failed");
      c.expect(baris.some((l) => /^\[lapor [^\]]+\] submit_support_report failed/.test(l)) && baris.some((l) => l.startsWith("[lapor] move_support_report failed")), "the labels are not «[lapor <ref>] submit_support_report» and «[lapor] move_support_report» (with and without a reference)");
      const sisip = await jalankanLapor(repoRoot, true);
      c.expect(sisip.baris.some((l) => l.includes(CANARY)), "plant not caught: the spy does not see a canary logged by hand");
      return c.verdict("loads the real lapor actions (src/app/lapor/actions.ts) with only the framework and the client stubbed, the database's message, details and hint carrying a canary and a constraint name, and runs both failing actions: the console spy sees one line each, with the label (a reference in one, none in the other), the function, the code and the constraint's name and never the canary, and neither address carries it; a canary logged by hand is shown to be seen by the spy");
    },
  },
];
