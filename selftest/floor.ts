/**
 * AR-79 · guard unit, Part C: THE FLOOR OF TESTS EACH RUNNER MUST RUN (selftest/floor.json). A runner that loses tests, or runs none, must not print green.
 *
 * Pure: no file is read here except by the two small commands at the bottom. selftest/run.ts calls `periksaFloor` at the end of a whole-manifest run with the count of tests each
 * runner EXECUTED (passed or failed; a test skipped for a missing facility is not executed). The floor equals the count at merge and is written by `npm run floor`, never by hand;
 * it is LOWERED only with a reasoned entry in `removed` (the runner, the id, the reason, the unit and the date), which `periksaTurun` reads against the previous committed floor.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export type Pencabutan = { runner: string; id: string; reason: string; unit: string; date: string };
/** the red cases and journey steps BY NAME (scripts/dev/nama-wajib.mjs checks a run against them) */
export type Nama = { redcase: string[]; jalan: Record<string, Record<string, string[]>> };
export type Floor = { floor: Record<string, number>; other?: Record<string, number>; names?: Nama; removed: Pencabutan[] };
export type Hitung = Record<string, { executed: number; skipped: number }>;

const PERINTAH = "npm run floor";

/** the problems of a whole run's counts against the floor, each naming the runner, the floor and the count */
export function periksaFloor(actual: Hitung, f: Floor, ketat = false): string[] {
  const salah: string[] = [];
  for (const [runner, batas] of Object.entries(f.floor)) {
    if (!Number.isInteger(batas) || batas <= 0) { salah.push(`runner «${runner}»: the floor is ${batas}; a floor of zero (or less) is refused`); continue; }
    const a = actual[runner];
    if (!a) { salah.push(`runner «${runner}»: it reported no count at all (floor ${batas})`); continue; }
    if (a.executed + a.skipped === 0) { salah.push(`runner «${runner}»: it ran ZERO tests (floor ${batas}); an empty runner is a failure, not a green`); continue; }
    // strict (every run that does not accept justified skips, so every CI run): a test lost by turning into a «skipped for a missing facility» is a problem of THIS check, not only of the skip count
    if (ketat && a.skipped > 0) { salah.push(`runner «${runner}»: ${a.skipped} test(s) skipped for a missing facility; in strict mode (CI) a skip is a problem of the floor check itself, so a lost test cannot hide as a skip (floor ${batas}, executed ${a.executed})`); continue; }
    if (a.executed === 0 && a.skipped > 0) continue; // every test skipped for a missing facility: not run here, and the skips are reported as such
    if (a.skipped > 0) continue;                      // a partly skipped runner (a missing facility) is not a count to compare
    if (a.executed < batas) salah.push(`runner «${runner}»: it ran ${a.executed} test(s), below its floor of ${batas}: ${batas - a.executed} test(s) went missing; if that is deliberate, add a reasoned entry to the removed list of selftest/floor.json and run ${PERINTAH}`);
    else if (a.executed > batas) salah.push(`runner «${runner}»: it ran ${a.executed} test(s), above its floor of ${batas}: the floor is stale; run ${PERINTAH} and commit selftest/floor.json (floor.${runner}: ${batas} → ${a.executed})`);
  }
  for (const runner of Object.keys(actual)) if (!(runner in f.floor)) salah.push(`runner «${runner}» ran ${actual[runner]!.executed} test(s) and has no floor`);
  return salah;
}

/** the problems of a floor against the previous committed one: a floor fell without a removal on record, or a removal with no reason */
export function periksaTurun(sebelum: Floor | null, sekarang: Floor): string[] {
  const salah: string[] = [];
  for (const p of sekarang.removed) {
    for (const k of ["runner", "id", "reason", "unit", "date"] as const) if (!String(p[k] ?? "").trim()) salah.push(`a removal of «${p.id || "?"}» has no ${k}`);
  }
  if (!sebelum) return salah;
  for (const [runner, batas] of Object.entries(sebelum.floor)) {
    const baru = sekarang.floor[runner];
    if (baru === undefined) { salah.push(`runner «${runner}» is gone from the floor`); continue; }
    if (baru < batas) {
      const dicatat = sekarang.removed.filter((p) => p.runner === runner && !sebelum.removed.some((q) => q.id === p.id && q.runner === p.runner)).length;
      if (dicatat < batas - baru) salah.push(`runner «${runner}»: the floor fell from ${batas} to ${baru} without a removal on record (${dicatat} new removal(s) for ${batas - baru} test(s))`);
    }
  }
  for (const [runner, batas] of Object.entries(sebelum.other ?? {})) {
    const baru = sekarang.other?.[runner];
    if (baru === undefined) { salah.push(`runner «${runner}» is gone from the floor (section other)`); continue; }
    if (baru < batas) {
      const dicatat = sekarang.removed.filter((p) => p.runner === runner && !sebelum.removed.some((q) => q.id === p.id && q.runner === p.runner)).length;
      if (dicatat < batas - baru) salah.push(`runner «${runner}»: the floor fell from ${batas} to ${baru} without a removal on record (${dicatat} new removal(s) for ${batas - baru} test(s))`);
    }
  }
  // a floor with no names at all is GU-T09's finding; here, each name the earlier floor required is still there or removed on record
  const kini = datar(sekarang.names);
  for (const [runner, lama] of Object.entries(sekarang.names ? datar(sebelum.names) : {})) {
    for (const id of lama) {
      if ((kini[runner] ?? []).includes(id)) continue;
      if (!sekarang.removed.some((p) => p.runner === runner && p.id === id)) salah.push(`runner «${runner}»: «${id}» is gone from the required names without a removal on record`);
    }
  }
  return salah;
}

/** the required names as one list per runner: «redcase», «jalan:A:<script>» */
function datar(n?: Nama): Record<string, string[]> {
  if (!n) return {};
  return Object.fromEntries([["redcase", n.redcase], ...Object.entries(n.jalan).flatMap(([job, skrip]) => Object.entries(skrip).map(([s, l]) => [`jalan:${job}:${s}`, l]))]);
}

/** main's copy of the floor (`git show origin/main:selftest/floor.json`): the problems it leads to, and the line to print when it could not be had. Strict (CI, or --strict): a copy that is missing or unreadable is a PROBLEM; otherwise it is skipped with a printed line. */
export function bacaAsal(lalu: { status: number | null; stdout: string; refAda?: boolean }, sekarang: Floor, ketat: boolean): { salah: string[]; catatan: string | null } {
  // origin/main is there but holds no floor yet: this change INTRODUCES the floor, so there is nothing to fall from (the one case that is not a problem in strict mode)
  if (lalu.status !== 0 && lalu.refAda === true) return { salah: [], catatan: "floor: origin/main has no selftest/floor.json yet (this change introduces it), so there is no earlier floor to fall from" };
  if (lalu.status !== 0) {
    const sebab = "no copy of main's floor (origin/main:selftest/floor.json could not be read), so «a fall needs a reasoned removal» was not checked";
    return ketat ? { salah: [`${sebab}; in strict mode (CI or --strict) that is a problem, not a skip`], catatan: null } : { salah: [], catatan: `floor: ${sebab} (a local clone without origin/main: not checked here, checked in CI)` };
  }
  try { return { salah: periksaTurun(JSON.parse(lalu.stdout) as Floor, sekarang), catatan: null }; }
  catch { return ketat ? { salah: ["main's floor is unreadable (not JSON); in strict mode (CI or --strict) that is a problem, not a skip"], catatan: null } : { salah: [], catatan: "floor: main's copy of the floor is unreadable, so «a fall needs a reasoned removal» was not checked" }; }
}

// ------------------------------------------------------------------------------------------------ the two small commands
const FILE = "selftest/floor.json";
export function bacaFloor(root: string): Floor { return JSON.parse(readFileSync(join(root, FILE), "utf8")) as Floor; }

/** `npm run floor`: writes the floor from the manifest's counts (a whole green run executes every entry) and prints the difference */
export async function tulisFloor(root: string, jalan: string[] = []): Promise<void> {
  const manifest = JSON.parse(readFileSync(join(root, "selftest", "manifest.json"), "utf8")) as { tests: Array<{ runner: string }> };
  const hitung: Record<string, number> = {};
  for (const t of manifest.tests) hitung[t.runner] = (hitung[t.runner] ?? 0) + 1;
  let lama: Floor = { floor: {}, removed: [] };
  try { lama = bacaFloor(root); } catch { /* the first one */ }
  // the three runners the manifest does not list: the plants of plants.json and the cases of the red-case job (selftest-db is written by `npm run selftest:db -- --tulis`, which needs a database)
  const plants = (JSON.parse(readFileSync(join(root, "selftest", "plants", "plants.json"), "utf8")) as { plants: unknown[] }).plants.length;
  const yaml = createRequire(join(root, "package.json"))("js-yaml") as { load: (t: string) => { jobs: Record<string, { strategy: { matrix: { include: Array<{ cases: string }> } } }> } };
  const redcase = yaml.load(readFileSync(join(root, ".github", "workflows", "ci.yml"), "utf8")).jobs["red-case"]!.strategy.matrix.include.reduce((n, g) => n + g.cases.split(/\s+/).filter(Boolean).length, 0);
  // the browser layer (audit/blok.mjs), named separately (D1, S6): its checks and its plants, counted from the script itself
  const blok = readFileSync(join(root, "audit", "blok.mjs"), "utf8");
  const browserCek = new Set([...blok.matchAll(/catat\("(D1-B0\d)"/g)].map((m) => m[1])).size;
  const browserTanam = [...(/const TANAM = \{([^}]*)\}/.exec(blok)?.[1] ?? "").matchAll(/"[A-Z0-9-]+[a-z-]+":\s*"D1-B0\d"/g)].length;
  // by name: the red cases from ci.yml; the journey steps from the results of a run (`--jalan=<audit-out>`), else as before
  const wajib = (await import(pathToFileURL(join(root, "scripts", "dev", "nama-wajib.mjs")).href)) as {
    namaRedcase: (w: unknown) => { nama: string[]; tanpaId: string[] }; skripJalan: (w: unknown) => Record<string, string[]>;
    namaHasil: (isi: unknown) => Array<{ id: string }>; bacaHasil: (dir: string, skrip: string[]) => Record<string, unknown> };
  const red = wajib.namaRedcase(yaml.load(readFileSync(join(root, ".github", "workflows", "ci.yml"), "utf8")));
  if (red.tanpaId.length) throw new Error(`a red case cannot be required by name: ${red.tanpaId.join("; ")}`);
  const skrip = wajib.skripJalan(yaml.load(readFileSync(join(root, ".github", "workflows", "audit-journeys.yml"), "utf8")));
  const names: Nama = { redcase: red.nama, jalan: Object.fromEntries(Object.entries(skrip).map(([job, daftar]) => {
    const hasil = Object.assign({}, ...jalan.map((dir) => wajib.bacaHasil(dir, daftar))) as Record<string, unknown>;
    return [job, Object.fromEntries(daftar.map((s) => [s, s in hasil ? [...new Set(wajib.namaHasil(hasil[s]).map((x) => x.id))] : lama.names?.jalan[job]?.[s] ?? []]))];
  })) };
  const baru: Floor = { floor: Object.fromEntries(Object.keys(hitung).sort().map((k) => [k, hitung[k]!])), other: { ...lama.other, plants, redcase, "browser-checks": browserCek, "browser-plants": browserTanam }, names, removed: lama.removed };
  writeFileSync(join(root, FILE), `${JSON.stringify(baru, null, 2)}\n`);
  console.log("CI enforces: the manifest floors (db, static, app: at the end of every whole run), the plants count against plants.json and the red-case count against the ci.yml matrix (GU-T02, static). Only a local run enforces: the plants harness's own run, redcase-local, and the row count of the nine SQL suites of npm run selftest:db (CI has no such step; adding one is a workflow change, the owner's).");
  for (const k of [...Object.keys({ ...lama.floor, ...baru.floor }), ...Object.keys({ ...lama.other, ...baru.other }).map((x) => `other:${x}`)]) {
    const o = k.startsWith("other:");
    const a = o ? lama.other?.[k.slice(6)] : lama.floor[k], b = o ? baru.other?.[k.slice(6)] : baru.floor[k];
    console.log(`${k.padEnd(8)} ${a === undefined ? "(new)" : a} → ${b ?? "(gone)"}${a !== undefined && b !== undefined && b < a ? "   ← LOWERED: add a removed entry with its reason" : ""}`);
  }
}

if (process.argv[1] && process.argv[1].endsWith("floor.ts") && process.argv.includes("--tulis")) void tulisFloor(process.cwd(), process.argv.filter((a) => a.startsWith("--jalan=")).map((a) => a.slice("--jalan=".length)));
