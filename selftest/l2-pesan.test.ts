/**
 * AR-79 · L2 · A DATABASE ERROR'S THROWN MESSAGE IS CLOSED (Sharon's spec 9ccc560d; analysis L2-ANALYSIS-ef43813b).
 *
 *   L2-M01  executed: the engine's call() on a stub client whose error carries a canary in its message, details and hint (code XX000): the thrown message reads «<fn> failed» and holds no canary,
 *           its code is as given and its detail is dropped to null unless it is a closed token (MAINTENANCE_NO_NEW_START, SITTING_NOT_CONTROLLER, SESSION_ENDED_NOT_COUNTED…) or a number, which arrive as given; with the three contract messages (PINTAR_DIHENTIKAN and PINTAR_PEMELIHARAAN under PT503, a message containing PASSED_IN_FORCE) they arrive and route
 *           (galatPemeliharaan answers EMERGENCY / PLANNED; PASSED_IN_FORCE arrives as exactly that); the token list lives in ONE file (pemeliharaan-kontrak.ts) and no other file reads a token out of a message.
 *   L2-M02  executed: mulaiAsesmen with a canary as penugasan makes no call at all, throws nothing and logs nothing carrying it, and goes back to its page; a valid-shaped id still starts once.
 *   L2-M03  static: the allow-list of L1-N01 is empty and the engine's line no longer throws a message (a plant puts it back and L1-N01's rule is red); every page under src/app/belajar/[tugas]/ that hands the
 *           address segment to an engine function calls tugasSaya first (a plant swaps the order).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { PENGECUALIAN, bacaSrc, periksaPesan } from "./l1-log.test";

const KANARI = "KANARI-l2-91c3 salah ketik";
class Alihkan extends Error { constructor(public url: string) { super("redirect"); } }
type Muat = (rel: string) => Record<string, unknown>;

function pemuat(root: string, stub: Record<string, unknown>): { muat: Muat; selesai: () => void } {
  const req = createRequire(join(root, "package.json"));
  const Module = req("node:module") as { _load: (r: string, ...a: unknown[]) => unknown };
  const asli = Module._load;
  const bersih = () => { for (const k of Object.keys(req.cache)) if (k.startsWith(join(root, "src"))) delete req.cache[k]; };
  bersih();
  Module._load = function (request: string, ...rest: unknown[]) { return request in stub ? stub[request] : asli.call(this, request, ...rest); };
  return { muat: (rel) => req(join(root, rel)) as Record<string, unknown>, selesai: () => { Module._load = asli; bersih(); } };
}

/** an in-memory doctored copy of one source file, compiled the way the app's own modules are, loaded with the same stubs */
function muatUbahan(root: string, rel: string, ubah: (src: string) => string, stub: Record<string, unknown>): Record<string, unknown> {
  const req = createRequire(join(root, "package.json"));
  const ts = req("typescript") as typeof import("typescript");
  const src = ubah(readFileSync(join(root, rel), "utf8"));
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} as Record<string, unknown> };
  const lokal = (r: string) => (r in stub ? stub[r] : r.startsWith("@/") ? req(join(root, "src", r.slice(2))) : r.startsWith(".") ? req(join(root, rel, "..", r)) : req(r));
  new Function("module", "exports", "require", js)(m, m.exports, lokal);
  return m.exports;
}

async function lemparan(fn: () => Promise<unknown>): Promise<(Error & { code?: string | null; detail?: string | null }) | null> {
  try { await fn(); return null; } catch (e) { return e as Error & { code?: string | null; detail?: string | null }; }
}

/** the problems of call(), executed on the real engine */
export async function periksaPanggilan(root: string, ubahMesin?: (src: string) => string): Promise<string[]> {
  const salah: string[] = [];
  const { muat, selesai } = pemuat(root, {});
  try {
    const engine = (ubahMesin ? muatUbahan(root, "src/lib/assessment-engine/index.ts", ubahMesin, {}) : muat("src/lib/assessment-engine/index.ts")) as { myAssignments: (db: unknown) => Promise<unknown> };
    const pk = muat("src/lib/pemeliharaan-kontrak.ts") as { galatPemeliharaan: (e: unknown) => string | null };
    const klien = (error: Record<string, unknown>) => ({ rpc: async () => ({ data: null, error }) });
    const a = await lemparan(() => engine.myAssignments(klien({ code: "XX000", message: `insert or update violates "x_fk" ${KANARI}`, details: "Key (nilai)=(contoh) is not present", hint: `${KANARI} hint` })));
    if (!a) salah.push("an error did not throw");
    else {
      if (a.message !== "my_learning_assignments failed") salah.push(`the thrown message reads «${a.message.slice(0, 60)}», not «my_learning_assignments failed»`);
      if ((a.message + String(a.stack ?? "").split("\n")[0]).includes(KANARI)) salah.push("the canary is in the thrown message");
      if (a.code !== "XX000") salah.push(`the code changed: ${a.code}`);
      if (a.detail !== null || String(a.detail).includes(KANARI)) salah.push(`the database's «Key (col)=(value)» detail reaches the thrown error: ${a.detail}`);
    }
    // L2-F2: a detail is kept only when it is a closed token or a number
    const rincian = async (details: string | null) => (await lemparan(() => engine.myAssignments(klien({ code: "PR110", message: "x", details }))))?.detail;
    const kanariRincian = await rincian(`Key (x)=(${KANARI}) is not present in table "y"`);
    if (kanariRincian !== null) salah.push(`a free-text detail with a canary was not dropped: ${String(kanariRincian).slice(0, 50)}`);
    for (const ok of ["MAINTENANCE_NO_NEW_START", "MAINTENANCE_PLACE", "SITTING_NOT_CONTROLLER", "SESSION_ENDED_NOT_COUNTED", "SESSION_ENDED_SCORED", "17"]) {
      const d = await rincian(ok);
      if (d !== ok) salah.push(`the closed detail «${ok}» did not arrive as given (${d})`);
    }
    for (const buruk of ["lower_case", "Key (a)=(b)", "1234567890", "A", "-5", ""]) {
      const d = await rincian(buruk);
      if (d !== null) salah.push(`the detail «${buruk}» is not a closed token or a number but arrived (${d})`);
    }
    for (const [pesan, kode, mau] of [["PINTAR_DIHENTIKAN", "PT503", "EMERGENCY"], ["PINTAR_PEMELIHARAAN", "PT503", "PLANNED"]] as const) {
      const e = await lemparan(() => engine.myAssignments(klien({ code: kode, message: pesan })));
      if (!e || e.message !== pesan || pk.galatPemeliharaan({ code: e.code, message: e.message }) !== mau) salah.push(`${pesan} does not arrive and route as ${mau}`);
    }
    const l = await lemparan(() => engine.myAssignments(klien({ code: "PR110", message: `start refused: PASSED_IN_FORCE for ${KANARI}` })));
    if (!l || l.message !== "PASSED_IN_FORCE") salah.push(`a message containing PASSED_IN_FORCE does not arrive as exactly that (${l?.message.slice(0, 50)})`);
  } finally { selesai(); }
  return salah;
}

/** mulaiAsesmen, executed */
export async function periksaMulai(root: string, doctored?: (src: string) => string): Promise<string[]> {
  const salah: string[] = [];
  const panggilan: string[] = [];
  const baris: string[] = [];
  const supabase = { rpc: async (fn: string) => { panggilan.push(fn); return { data: fn === "start_learning_session" ? "sesi-1" : null, error: null }; } };
  const { muat, selesai } = pemuat(root, {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); } },
    "next/cache": { revalidatePath: () => undefined },
    "next/headers": { headers: async () => ({ get: () => null }), cookies: async () => ({ get: () => undefined, set: () => undefined }) },
    "@/lib/supabase/server": { supabaseServer: async () => supabase },
  });
  const konsol = { error: console.error, warn: console.warn, log: console.log };
  const catat = (...a: unknown[]) => { baris.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ")); };
  console.error = catat; console.warn = catat; console.log = catat;
  try {
    const aksi = (doctored ? muatUbahan(root, "src/app/belajar/actions.ts", doctored, {
      "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); } },
      "next/cache": { revalidatePath: () => undefined },
      "next/headers": { headers: async () => ({ get: () => null }), cookies: async () => ({ get: () => undefined, set: () => undefined }) },
      "@/lib/supabase/server": { supabaseServer: async () => supabase },
    }) : muat("src/app/belajar/actions.ts")) as { mulaiAsesmen: (fd: FormData) => Promise<unknown> };
    const tekan = async (penugasan: string) => {
      const fd = new FormData(); fd.set("penugasan", penugasan); fd.set("kembali", "/belajar");
      const e = await lemparan(() => aksi.mulaiAsesmen(fd));
      return e instanceof Alihkan ? e.url : e ? `THROW:${e.message}` : "(no redirect)";
    };
    const u = await tekan(KANARI);
    if (panggilan.length > 0) salah.push(`a canary as penugasan reached the database (${panggilan.join(",")})`);
    if (u !== "/belajar") salah.push(`a canary as penugasan did not go back to the page: ${u.slice(0, 80)}`);
    if (baris.some((x) => x.includes(KANARI))) salah.push("a log line carries the canary");
    const ok = await tekan("00000000-0000-4000-8000-000000000001");
    if (panggilan.filter((f) => f === "start_learning_session").length !== 1) salah.push(`a valid id did not start once (${panggilan.join(",")}; ${ok})`);
  } finally { selesai(); Object.assign(console, konsol); }
  return salah;
}

/** a learner action's refusal, executed: what crosses to the browser (L2-F2) */
export async function periksaTolak(root: string, ubahMesin?: (src: string) => string): Promise<string[]> {
  const salah: string[] = [];
  let rincian: string | null = `Key (x)=(${KANARI}) is not present in table "y"`;
  const supabase = { rpc: async () => ({ data: null, error: { code: "PR110", message: `m ${KANARI}`, details: rincian, hint: KANARI } }) };
  const stub: Record<string, unknown> = {
    "next/navigation": { redirect: (u: string) => { throw new Alihkan(u); } },
    "next/cache": { revalidatePath: () => undefined },
    "next/headers": { headers: async () => ({ get: () => null }), cookies: async () => ({ get: () => undefined, set: () => undefined }) },
    "@/lib/supabase/server": { supabaseServer: async () => supabase },
  };
  if (ubahMesin) stub["@/lib/assessment-engine"] = muatUbahan(root, "src/lib/assessment-engine/index.ts", ubahMesin, {});
  const { muat, selesai } = pemuat(root, stub);
  try {
    const aksi = muat("src/app/belajar/actions.ts") as { assistance: (id: string) => Promise<unknown> };
    const sebelum = JSON.stringify(await aksi.assistance("sesi-1"));
    if (sebelum.includes(KANARI)) salah.push(`the refusal that crosses to the browser carries the canary: ${sebelum.slice(0, 120)}`);
    rincian = "MAINTENANCE_PLACE";
    const tetap = JSON.stringify(await aksi.assistance("sesi-1"));
    if (!tetap.includes("MAINTENANCE_PLACE") || !tetap.includes("PR110")) salah.push(`a closed detail and the code do not cross: ${tetap.slice(0, 120)}`);
  } finally { selesai(); }
  return salah;
}

/** the pages under [tugas] that hand the segment to an engine function without the ownership guard first */
export function periksaPenjaga(berkas: Record<string, string>): string[] {
  const salah: string[] = [];
  for (const [f, t] of Object.entries(berkas)) {
    if (!/^src\/app\/belajar\/\[tugas\]\/.*page\.tsx$/.test(f)) continue;
    const pertama = t.search(/\bengine\.\w+\(\s*[\w.()]+,\s*tugas\b/);
    if (pertama < 0) continue;
    const guard = t.indexOf("tugasSaya(");
    if (guard < 0 || guard > pertama) salah.push(`${f}: the segment reaches an engine function before tugasSaya`);
  }
  return salah;
}

export function bacaToken(berkas: Record<string, string>): string[] {
  const salah: string[] = [];
  for (const [f, t] of Object.entries(berkas)) {
    if (f === "src/lib/pemeliharaan-kontrak.ts") continue;
    const s = t.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
    if (/\.message[^;\n]*\b(?:PINTAR_DIHENTIKAN|PINTAR_PEMELIHARAAN|PASSED_IN_FORCE)\b|\b(?:PINTAR_DIHENTIKAN|PINTAR_PEMELIHARAAN|PASSED_IN_FORCE)\b[^;\n]*\.message/.test(s)) salah.push(`${f}: reads a contract token out of a message by itself (the list lives in pemeliharaan-kontrak.ts)`);
  }
  return salah;
}

const MESIN = "src/lib/assessment-engine/index.ts";
const MENTAH = (src: string) => {
  const u = src.replace(/db\.details != null && [^\n]*\? db\.details : null;/, "db.details ?? null;");
  if (u === src) throw new Error("PLANT_MISSED: the closed-detail line was not found in the engine");
  return u;
};

export const l2PesanTests: SelfTest[] = [
  {
    id: "L2-M01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nyata = await periksaPanggilan(repoRoot);
      c.expect(nyata.length === 0, nyata.join("; "));
      const berkas = bacaSrc(repoRoot);
      const liar = bacaToken(berkas);
      c.expect(liar.length === 0, liar.join("; "));
      const mentah = await periksaPanggilan(repoRoot, MENTAH);
      c.expect(mentah.length > 0, "plant not caught: the database's details returned raw by galatDb");
      c.expect(bacaToken({ ...berkas, "src/lib/baru.ts": `export const f = (e: Error) => /PASSED_IN_FORCE/.test(e.message);` }).length > 0, "plant not caught: the token read from prose by a regex in a new file");
      c.expect(bacaToken({ ...berkas, "src/lib/baru.ts": `export const f = (e: Error) => e.message === "PINTAR_DIHENTIKAN";` }).length > 0, "plant not caught: a token compared with a message in a new file");
      return c.verdict("executes the engine's call() (through myAssignments) on a stub client: a database error carrying a canary in its message, details and hint comes out as «my_learning_assignments failed» with its code intact and its «Key (col)=(value)» detail dropped to null, while a closed token and a number arrive; a plant that returns the details raw is red; PINTAR_DIHENTIKAN and PINTAR_PEMELIHARAAN under PT503 arrive and route as EMERGENCY and PLANNED, a message containing PASSED_IN_FORCE arrives as exactly that; reads the source of every file under src: no file but pemeliharaan-kontrak.ts reads a contract token out of a message; two plants (a regex in a new file, a comparison in a new file) are red");
    },
  },
  {
    id: "L2-M02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nyata = await periksaMulai(repoRoot);
      c.expect(nyata.length === 0, nyata.join("; "));
      const aksi = readFileSync(join(repoRoot, "src/app/belajar/actions.ts"), "utf8");
      const fn = aksi.slice(aksi.indexOf("export async function mulaiAsesmen"));
      c.expect(/UUID|uuid/.test(fn.slice(0, fn.indexOf("engine.startSession"))), "mulaiAsesmen does not check the shape of penugasan before it calls");
      const tanpa = await periksaMulai(repoRoot, (src) => {
        const u = src.replace("if (!UUID.test(penugasan)) redirect(kembali);", "if (!penugasan) redirect(kembali);");
        if (u === src) throw new Error("PLANT_MISSED: the shape check was not found in mulaiAsesmen");
        return u;
      });
      c.expect(tanpa.length > 0, "plant not caught: the shape check removed from mulaiAsesmen (a doctored copy, executed)");
      return c.verdict("executes mulaiAsesmen of src/app/belajar/actions.ts with only the framework and the client stubbed: a canary as penugasan makes no call to the database, throws nothing, logs nothing that carries it and goes back to its page; a valid-shaped id still starts a session once; reads the source: the shape is checked before engine.startSession; a plant (the shape check removed, in a doctored copy that is executed) lets the canary reach the database and is red");
    },
  },
  {
    id: "L2-M04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const nyata = await periksaTolak(repoRoot);
      c.expect(nyata.length === 0, nyata.join("; "));
      const mentah = await periksaTolak(repoRoot, MENTAH);
      c.expect(mentah.length > 0, "plant not caught: a learner action's refusal carries the database's raw details");
      return c.verdict("executes a real learner action (assistance in src/app/belajar/actions.ts) against a stub client whose error carries a canary in its details: the refusal that crosses to the browser holds the code and no canary, a closed token as detail still crosses; a plant (the engine returns the details raw, in a doctored copy that is executed) is red");
    },
  },
  {
    id: "L2-M03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas = bacaSrc(repoRoot);
      c.expect(JSON.stringify(PENGECUALIAN) === "{}", "the allow-list of L1-N01 is not empty");
      c.expect(!/throw new EngineError\(error\.message/.test(berkas[MESIN]!), "the engine's helper still throws the database's message");
      c.expect(periksaPesan(berkas).length === 0, periksaPesan(berkas).join("; "));
      const balik = berkas[MESIN]!.replace(/throw galatDb\(fn, error\);/, "throw new EngineError(error.message, error.code ?? null, error.details ?? null);");
      c.expect(balik !== berkas[MESIN] && periksaPesan({ ...berkas, [MESIN]: balik }).length > 0, "plant not caught: the message put back in call()");
      c.expect(periksaPesan({ ...berkas, [MESIN]: balik }, { [MESIN]: "L2" }).length === 0, "the control: the allow-list entry would let the message through (so it must stay empty)");
      const nyata = periksaPenjaga(berkas);
      c.expect(nyata.length === 0, nyata.join("; "));
      const hasil = Object.keys(berkas).find((f) => /^src\/app\/belajar\/\[tugas\]\/hasil\/page\.tsx$/.test(f));
      if (!hasil) throw new Error("PLANT_MISSED: no hasil page under [tugas]");
      const t = berkas[hasil]!;
      const gi = t.indexOf("tugasSaya("), ei = t.search(/\bengine\.\w+\(\s*[\w.()]+,\s*tugas\b/);
      c.expect(gi >= 0 && ei >= 0, "the hasil page no longer shows the guard and an engine call to swap");
      const tukar = `${t.slice(0, 0)}${t.replace(/tugasSaya\(/g, "kunciSaya(")}\nconst x = tugasSaya(`;
      c.expect(periksaPenjaga({ ...berkas, [hasil]: tukar }).length > 0, "plant not caught: the guard after the first engine call");
      void relative; void readdirSync; void statSync;
      return c.verdict("reads the source of every file under src: the allow-list of L1-N01 is empty, the engine's database helper does not throw the database's message (a plant that puts the throw back is red; the control shows the allow-list entry would have let it through), and every page under src/app/belajar/[tugas]/ that hands the address segment to an engine function calls tugasSaya before it (a plant moves the guard after the call and is red)");
    },
  },
];
