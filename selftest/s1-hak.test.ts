/**
 * AR-79 · S1 · L-125 · THE RIGHTS STATEMENT AFTER A REFUSAL (J6-5; Sharon's ruling 2, Daisy's sentence galat.ai_data_pribadi).
 *
 *   S1-R01  reads src/components/studio/DrafAi.tsx (a client form: its state is its source): every refusal but one keeps the tick, the
 *           objectives, the number and the pasted source; AI_DATA_PRIBADI unticks the statement (and its sentence says so: S1-K01);
 *           after any answered refusal, editing the pasted source unticks the statement again (it attests to the source as sent), and
 *           a success clears that; the drafting path (the form, the route, src/lib/ai) logs no pasted text and no typed value, and the
 *           refusal's sentence is the code's one fixed sentence (nothing matched is read back or named). Plants: the untick on the
 *           privacy refusal removed, an untick added on every refusal, the reset on edit removed, a console call carrying the
 *           source added to the form, to the route and to the drafting library.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export function periksaHak(form: string, route: string, perpustakaan: string): string[] {
  const salah: string[] = [];
  const penolakan = form.slice(form.indexOf("const kode = kodeAi("), form.indexOf("} catch {"));
  if (!/if \(kode === "AI_DATA_PRIBADI"\) setHak\(false\);/.test(penolakan)) salah.push("AI_DATA_PRIBADI no longer unticks the statement");
  const hapusHak = (penolakan.match(/setHak\(false\)/g) ?? []).length;
  if (hapusHak !== 1) salah.push(`a refusal branch unticks the statement ${hapusHak} time(s): only AI_DATA_PRIBADI may`);
  if (!/if \(j\) setDitolak\(true\);/.test(penolakan)) salah.push("an answered refusal is not remembered, so editing the source cannot untick the statement");
  if (!/setDitolak\(false\);/.test(form)) salah.push("a success does not clear the remembered refusal");
  if (!/onChange=\{\(e\) => \{ setTeks\(e\.target\.value\); if \(ditolak\) setHak\(false\); \}\}/.test(form)) salah.push("editing the source after a refusal does not untick the statement");
  if (/setObjektif|setDipilih\(\[\]\)|setJumlah\(3\)|setTeks\(""\)/.test(penolakan)) salah.push("a refusal clears what the author typed or chose");
  for (const [nama, teks] of [["the form", form], ["the route", route], ["the drafting library", perpustakaan]] as const) {
    const log = teks.split("\n").filter((l) => /\bconsole\.(log|error|warn|info|debug)\(/.test(l));
    for (const l of log) if (/\b(teks|excerpt|hakSumber|sumber|body|masuk)\b/.test(l)) salah.push(`${nama} logs a value of the request: ${l.trim().slice(0, 70)}`);
  }
  return salah;
}

const bacaSemua = (root: string, d: string) => readdirSync(join(root, d)).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(join(root, d, f), "utf8")).join("\n");

export const s1HakTests: SelfTest[] = [
  {
    id: "S1-R01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const form = readFileSync(join(repoRoot, "src", "components", "studio", "DrafAi.tsx"), "utf8");
      const route = readFileSync(join(repoRoot, "src", "app", "api", "draf-ai", "route.ts"), "utf8");
      const lib = bacaSemua(repoRoot, "src/lib/ai");
      const nyata = periksaHak(form, route, lib);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, "form" | "route" | "lib"]> = [
        ["the privacy refusal no longer unticks", 'if (kode === "AI_DATA_PRIBADI") setHak(false);', "", "form"],
        ["every refusal unticks", 'if (j) setDitolak(true);', "if (j) setDitolak(true); setHak(false);", "form"],
        ["editing the source no longer unticks", "if (ditolak) setHak(false); }}", "}}", "form"],
        ["a refusal clears the source", 'if (j) setDitolak(true);', 'if (j) setDitolak(true); setTeks("");', "form"],
        ["the form logs the source", "  const kirim = async (e: React.FormEvent) => {", "  const kirim = async (e: React.FormEvent) => {\n    console.log(teks);", "form"],
        ["the route logs the request", "export async function POST(request: NextRequest) {", "export async function POST(request: NextRequest) {\n  console.log(masuk);", "route"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "form" ? form : mana === "route" ? route : lib;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const rusak = sumber.replace(dari, ke);
        const hasil = mana === "form" ? periksaHak(rusak, route, lib) : mana === "route" ? periksaHak(form, rusak, lib) : periksaHak(form, route, rusak);
        c.expect(hasil.length > 0, `plant not caught: ${kata}`);
      }
      c.expect(periksaHak(form, route, lib + "\nconsole.error(excerpt);\n").length > 0, "plant not caught: the drafting library logs the source");
      return c.verdict("reads the drafting form (src/components/studio/DrafAi.tsx), its route and src/lib/ai: only AI_DATA_PRIBADI unticks the rights statement at once, every other answered refusal keeps the tick, the objectives, the number and the pasted source; after an answered refusal editing the pasted source unticks the statement again and a success clears that; nothing in the form, the route or the drafting library logs the source or a request value; seven plants (the untick removed, an untick on every refusal, no untick on edit, a refusal that clears the source, and a console call carrying the source added to the form, the route and the library) are each red");
    },
  },
];
