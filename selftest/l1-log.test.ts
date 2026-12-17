/**
 * AR-79 · L1 · NO LOG CARRIES THE DATABASE'S OR AUTH'S OWN MESSAGE (the owner's order after S1; Sharon's 15 Dec spec).
 *
 *   L1-N01  a static read over EVERY .ts and .tsx file under src (S1-N01's rule, applied app-wide): no console call and no logger call logs a
 *           `.message`, `.details`, `.hint`, `.stack` or a bare error object, and no thrown error is built from one. The allow-list holds EXACTLY ONE entry
 *           (Sharon 20:22Z): the engine's thrown message, owner «L2: thrown messages»; it can only shrink and never lets a log through.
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
import { periksaIkatan } from "./ikatan";

/**
 * the files allowed to THROW a message, with their owner (Sharon 20:22Z): exactly one entry, the engine's database-error wrapper, owned by the
 * separate unit «L2: thrown messages»; it can only shrink, and it never lets a LOG of a message through
 */
export const PENGECUALIAN: Record<string, string> = { "src/lib/assessment-engine/index.ts": "L2: thrown messages" };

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
    const src = mentah.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
    for (const m of src.matchAll(PANGGILAN)) {
      if (m[1]!.startsWith("throw") && f in pengecualian) continue; // the one listed file may throw a message (its unit is L2); it may not log one
      let dalam = 1, i = m.index! + m[0].length;
      while (i < src.length && dalam > 0) { const k = src[i++]; if (k === "(") dalam++; else if (k === ")") dalam--; }
      const arg = src.slice(m.index! + m[0].length, i - 1);
      if (PESAN_DB.test(arg)) salah.push(`${f}: ${m[1]}(${arg.replace(/\s+/g, " ").slice(0, 60)}…) carries the database's own message`);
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
const CATAT = /catatGalat\(("[^"]+"|`[^`]+`), [^,]+, [^,]+, ([^)]+)\);/;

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

const ALAMAT_KANARI = "kanari.orang@contoh.test";

/** the activation route, executed: every class of line, with the canary in the database's message, details (non-token), hint and an address in the Auth message */
async function jalankanAktivasi(root: string, menyuntik: boolean): Promise<{ salah: string[]; baris: string[] }> {
  const salah: string[] = [];
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  const orang = "00000000-0000-4000-8000-0000000000aa";
  let rpcGalat: Record<string, unknown> | null = null;
  let authGalat: Record<string, unknown> | null = null;
  const stub: Record<string, unknown> = {
    "@/lib/supabase/server": { supabaseServer: async () => ({ auth: { getUser: async () => ({ data: { user: { id: orang } } }) }, rpc: async (fn: string) => (rpcGalat ? { data: null, error: rpcGalat } : { data: fn === "authorize_new_person" ? "Nama" : [{ display_name: "Nama" }], error: null }) }) },
    "@/lib/supabase/service": { supabaseService: () => ({ auth: { admin: { createUser: async () => ({ error: authGalat }) } } }) },
    "@/lib/konteks-server": { sasaranDalamKonteks: async () => true, sekolahOrang: async () => orang },
  };
  const baris: string[] = [];
  const konsolAsli = { error: console.error, warn: console.warn, log: console.log };
  const catat = (...a: unknown[]) => { baris.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")); };
  const lingkungan = { CARD_PEPPER: process.env.CARD_PEPPER, CARD_EMAIL_DOMAIN: process.env.CARD_EMAIL_DOMAIN };
  process.env.CARD_PEPPER ??= "synthetic-card-pepper-fable01-32plus"; process.env.CARD_EMAIL_DOMAIN ??= "cards.synthetic.pintar.test";
  console.error = catat; console.warn = catat; console.log = catat;
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  try {
    const rute = req(join(root, "src/app/api/akun/aktivasi/route.ts")) as { POST: (r: Request) => Promise<Response> };
    const kirim = async (mode: string) => {
      const r = await rute.POST(new Request("http://x/api/akun/aktivasi", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, person_id: orang, email: ALAMAT_KANARI, display_name: "N" }) }));
      const teks = await r.text();
      if (teks.includes(CANARY) || teks.includes(ALAMAT_KANARI)) salah.push(`${mode}: the response carries the canary or the address: ${teks.slice(0, 80)}`);
      return r.status;
    };
    rpcGalat = { code: "PR040", message: `permission ${CANARY} for ${ALAMAT_KANARI}`, details: "MAINTENANCE_PLACE", hint: `${CANARY} hint` };
    for (const mode of ["EMAIL", "NEW_PERSON", "CLASSROOM_CARD"]) await kirim(mode);
    rpcGalat = null;
    authGalat = { status: 422, code: "email_exists", name: "AuthApiError", message: `A user with email ${ALAMAT_KANARI} has already been registered ${CANARY}` };
    for (const mode of ["EMAIL", "NEW_PERSON"]) await kirim(mode);
    if (menyuntik) console.error("[x]", `${ALAMAT_KANARI} by hand`);
  } finally {
    Module._load = asli;
    Object.assign(console, konsolAsli);
    for (const [k, v] of Object.entries(lingkungan)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
  return { salah, baris };
}

/** each class of line, as the helpers write it (a canary in every unsafe field) */
async function jalankanKelas(): Promise<string[]> {
  const mod = await import("../src/lib/galat-kontrak");
  const baris: string[] = [];
  const asli = console.error;
  console.error = (...a: unknown[]) => { baris.push(a.map(String).join(" ")); };
  try {
    mod.catatGalat("konfigurasi", "R1", "set_x", { code: "23505", message: `duplicate key value violates unique constraint "uq_x" ${CANARY}`, details: `Key (nama)=(${CANARY}) already exists.` });
    mod.catatGalat("mengajar", null, "assign_release", { code: "PR040", message: `denied ${CANARY}`, details: "MAINTENANCE_PLACE" });
    mod.catatGalat("pemeliharaan", null, "maintenance_list", { code: "XX000", message: CANARY, details: `Failing row contains (${CANARY}).` });
    mod.catatGalatAuth("aktivasi EMAIL", "R2", "auth.admin.createUser", { status: 422, code: "email_exists", name: "AuthApiError", message: `${ALAMAT_KANARI} ${CANARY}` } as { status: number; code: string; name: string });
    mod.catatGalatAuth("aktivasi EMAIL", "R3", "auth.admin.createUser", { status: 500, code: `x ${CANARY}`, name: `${CANARY}!` });
  } finally { console.error = asli; }
  return baris;
}

export const l1LogTests: SelfTest[] = [
  {
    id: "L1-N01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(JSON.stringify(PENGECUALIAN) === JSON.stringify({ "src/lib/assessment-engine/index.ts": "L2: thrown messages" }), "the allow-list is not exactly the one entry Sharon allowed (the engine's thrown message, owner «L2: thrown messages»); it can only shrink");
      const berkas = bacaSrc(repoRoot);
      c.expect(Object.keys(berkas).length > 300, `the read found only ${Object.keys(berkas).length} files under src: it is not the whole app`);
      const nyata = [...periksaPesan(berkas), ...periksaIkatan(berkas)]; // guard unit, Part E: the bare-object rule by binding (selftest/ikatan.ts), whatever the name
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      for (const f of BERKAS_UBAH) {
        const isi = berkas[f];
        const m = isi ? CATAT.exec(isi) : null;
        if (!isi || !m) throw new Error(`PLANT_MISSED: no catatGalat call in ${f}`);
        c.expect(periksaPesan({ ...berkas, [f]: isi.replace(m[0], `console.error("[x] failed", ${m[2]}?.code, ${m[2]}?.message);`) }).length > 0, `plant not caught: the message put back in ${f}`);
      }
      const auth = "src/app/api/akun/aktivasi/route.ts";
      const ma = /catatGalatAuth\([^;]+;/.exec(berkas[auth]!);
      if (!ma) throw new Error("PLANT_MISSED: no catatGalatAuth call in the activation route");
      c.expect(periksaPesan({ ...berkas, [auth]: berkas[auth]!.replace(ma[0], 'console.error("[x] failed", created.status, created.message);') }).length > 0, "plant not caught: the Auth message put back in the activation route");
      const sepi = "src/app/lapor/actions.ts";
      c.expect(periksaPesan({ ...berkas, [sepi]: `${berkas[sepi]}\nconsole.warn("x", error)` }).length > 0, "plant not caught: a bare error object logged");
      c.expect(periksaPesan({ ...berkas, [sepi]: `${berkas[sepi]}\nconsole.info("x", error?.details)` }).length > 0, "plant not caught: the details logged");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.hint);` }).length > 0, "plant not caught: a log in a file that never had one");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.code);` }).length === 0, "the control: a log of a code only is flagged");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => { throw new Error(e.message); };` }).length > 0, "plant not caught: a thrown message in a file that is not listed");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => { throw new Error(e.message); };` }, { "src/baru.ts": "L2" }).length === 0, "the control: a listed file may throw a message");
      c.expect(periksaPesan({ "src/baru.ts": `export const f = (e: any) => console.error("x", e.message);` }, { "src/baru.ts": "L2" }).length > 0, "plant not caught: a LOG of a message in the listed file");
      const mesin = "src/lib/assessment-engine/index.ts";
      c.expect(berkas[mesin]!.includes("new EngineError(error.message"), "the listed entry no longer throws a message: remove it from the allow-list (it can only shrink)");
      return c.verdict("reads the source of every .ts and .tsx file under src (more than three hundred, comments stripped) and finds no console or logger call that logs a database or Auth message, details, hint, stack or a bare error object; the allow-list holds exactly one entry (the engine's thrown message, owned by the separate unit L2) and never lets a log of a message through; plants: the message put back at the first failure log of each of the ten converted files, a bare error object, the details, and a log in a file that never had one are each red; controls: a log of a code only passes, and a listed file would be let through");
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
  {
    id: "L1-A02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const k = await jalankanKelas();
      c.expect(k.length === 5, `expected five lines, saw ${k.length}`);
      c.expect(k.every((l) => !l.includes(CANARY) && !l.includes(ALAMAT_KANARI)), `a helper line carries the canary or the address: ${k.join(" | ").slice(0, 160)}`);
      c.expect(k[0] === "[konfigurasi R1] set_x failed 23505 constraint uq_x ", `the constraint class reads «${k[0]}»`);
      c.expect(k[1] === "[mengajar] assign_release failed PR040  detail MAINTENANCE_PLACE", `the closed detail token class reads «${k[1]}»`);
      c.expect(k[2] === "[pemeliharaan] maintenance_list failed XX000  ", `the library class (code only, a detail that is not a token dropped) reads «${k[2]}»`);
      c.expect(k[3] === "[aktivasi EMAIL R2] auth.admin.createUser failed status 422 auth email_exists name AuthApiError", `the Auth class reads «${k[3]}»`);
      c.expect(k[4] === "[aktivasi EMAIL R3] auth.admin.createUser failed status 500  ", `an Auth code and name outside their closed shape are dropped: «${k[4]}»`);
      const { salah, baris } = await jalankanAktivasi(repoRoot, false);
      c.expect(salah.length === 0, salah.join("; "));
      c.expect(baris.length === 5, `expected five activation lines (three authorise refusals, two Auth failures), saw ${baris.length}: ${baris.join(" | ").slice(0, 200)}`);
      c.expect(baris.every((l) => !l.includes(CANARY) && !l.includes(ALAMAT_KANARI)), "an activation log line carries the canary or the address");
      c.expect(["EMAIL", "NEW_PERSON", "CLASSROOM_CARD"].every((m, i) => new RegExp(`^\\[aktivasi ${m} [^\\]]+\\] authorize_\\w+ failed PR040  detail MAINTENANCE_PLACE$`).test(baris[i] ?? "")), `the authorise refusals do not name the mode, the code and the detail token: ${baris.slice(0, 3).join(" | ")}`);
      c.expect(["EMAIL", "NEW_PERSON"].every((m, i) => new RegExp(`^\\[aktivasi ${m} [^\\]]+\\] auth\\.admin\\.createUser failed status 422 auth email_exists name AuthApiError$`).test(baris[3 + i] ?? "")), `the Auth failures do not name the mode, the status, the Auth code and the name: ${baris.slice(3).join(" | ")}`);
      const sisip = await jalankanAktivasi(repoRoot, true);
      c.expect(sisip.baris.some((l) => l.includes(ALAMAT_KANARI)), "plant not caught: the spy does not see an address logged by hand");
      return c.verdict("executes the shared log helpers on each class of failure with a canary in the database's message, a details string that is not a code token, the hint and an address in the Auth message: the line holds the label, the reference where there is one, the function, the code, the constraint's name, the detail only when it is a closed code token, and for Auth the status, the Auth code and the class name only in their closed shapes; and executes the real activation route (src/app/api/akun/aktivasi/route.ts) with the database and Auth clients stubbed, in each of its three modes: the lines carry the mode, a reference, the function and those fields and never the canary or the address, and no response carries them; an address logged by hand is seen by the spy");
    },
  },
];
