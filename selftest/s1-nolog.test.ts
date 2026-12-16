/**
 * AR-79 · S1 · NOTHING TYPED IS LOGGED OR THROWN (Sharon 06:43Z, condition 3).
 *
 *   S1-N01  a static read over the converted action files (src/app/studio/actions.ts, soal-actions.ts, laporan-kunci-aksi.ts), the shared address
 *           builder (src/lib/galat-kontrak.ts) and the keeping of typed text (src/lib/isian.ts, SimpanIsian, FormStudio): no console call, no
 *           logger call and no thrown message is built from form data, a typed field's name or the address the person is sent to. A
 *           console.log of a field put back turns it red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export const BERKAS = [
  "src/app/studio/actions.ts", "src/app/studio/soal-actions.ts", "src/app/studio/laporan-kunci-aksi.ts", "src/lib/galat-kontrak.ts",
  "src/lib/isian.ts", "src/components/SimpanIsian.tsx", "src/components/studio/FormStudio.tsx", "src/components/studio/CatatanPeninjau.tsx", "src/components/studio/LangkahTerbit.tsx",
];
/** what a log or a throw may not be built from */
const TERLARANG = /\b(fd|str\(|num\(|alamat|redirect|url|Location|tulis|alasan|catatan|isi|judul|sebab|keputusan|nilai|body)\b|fd\.get|formData/i;
export const PANGGILAN = /\b(console\.[a-z]+|logger\.[a-z]+|log\.(?:info|warn|error|debug)|throw new \w*Error)\(/g;

/** a log of the database's own message, details, hint, stack or the bare error object: they can carry what was typed, so only its code (and a constraint's name, through catatGalat) may be logged */
export const PESAN_DB = /\??\.(?:message|details|hint|stack)\b|(?:^|[\s,(])(?:error|e|err)\s*(?:,|$)/;

export function periksaLog(berkas: Record<string, string>): string[] {
  const salah: string[] = [];
  for (const [f, mentah] of Object.entries(berkas)) {
    const src = mentah.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
    for (const m of src.matchAll(PANGGILAN)) {
      // the call's arguments, up to its closing parenthesis
      let dalam = 1, i = m.index! + m[0].length;
      while (i < src.length && dalam > 0) { const k = src[i++]; if (k === "(") dalam++; else if (k === ")") dalam--; }
      const arg = src.slice(m.index! + m[0].length, i - 1);
      if (PESAN_DB.test(arg)) salah.push(`${f}: ${m[1]}(${arg.replace(/\s+/g, " ").slice(0, 60)}…) logs the database's own message`);
      if (TERLARANG.test(arg)) salah.push(`${f}: ${m[1]}(${arg.replace(/\s+/g, " ").slice(0, 60)}…) is built from a typed value or the address`);
    }
  }
  return salah;
}

export const s1NologTests: SelfTest[] = [
  {
    id: "S1-N01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas: Record<string, string> = {};
      for (const f of BERKAS) berkas[f] = readFileSync(join(repoRoot, f), "utf8");
      const nyata = periksaLog(berkas);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["a console.log of a field put back", "src/app/studio/soal-actions.ts", "export async function tolakKoreksiAksi(fd: FormData): Promise<void> {"],
        ["a console.error of the address", "src/lib/galat-kontrak.ts", "export function queryHasil("],
        ["a throw built from form data", "src/app/studio/actions.ts", "export async function saveDefinitionAction(fd: FormData): Promise<void> {"],
      ];
      const sisip = [`\n  console.log(str(fd, "alasan"));`, `\n  console.error("alamat", bagian);`, `\n  throw new Error(\`bad \${str(fd, "judul")}\`);`];
      tanam.forEach(([kata, f, titik], n) => {
        if (!berkas[f]!.includes(titik)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaLog({ ...berkas, [f]: berkas[f]!.replace(titik, titik + sisip[n]!) }).length > 0, `plant not caught: ${kata}`);
      });
      const pesan = "src/app/studio/actions.ts";
      if (!berkas[pesan]!.includes('catatGalat("studio", ref, fn, error);')) throw new Error("PLANT_MISSED: the message put back at a site");
      c.expect(periksaLog({ ...berkas, [pesan]: berkas[pesan]!.replace('catatGalat("studio", ref, fn, error);', 'console.error(`[studio ${ref}] ${fn} failed`, error?.code, error?.message);') }).length > 0, "plant not caught: the database's own message put back in a log at a site");
      c.expect((berkas[pesan]!.match(/\bcatatGalat\(/g) ?? []).length === 3 && (berkas["src/app/studio/soal-actions.ts"]!.match(/\bcatatGalat\(/g) ?? []).length === 1, "the four Studio failure logs do not all go through catatGalat");
      c.expect(periksaLog({ x: 'console.error("x", error?.details)' }).length > 0 && periksaLog({ x: 'console.error("x", error)' }).length > 0 && periksaLog({ x: 'console.error("x", e?.stack)' }).length > 0, "plant not caught: the database's details, the bare error object or its stack in a log");
      const hlp = "src/lib/galat-kontrak.ts";
      c.expect(periksaLog({ ...berkas, [hlp]: berkas[hlp]!.replace('error?.code ?? "", kendala', 'error?.code ?? "", error?.message, kendala') }).length > 0, "plant not caught: the message put back in the shared failure log");
      c.expect(periksaLog({ x: 'logger.info(`saved ${nilai}`)' }).length > 0 && periksaLog({ x: 'console.error("[studio] failed", error?.code)' }).length === 0, "the control: a logger call with a typed value is caught and a log of an error code is not");
      return c.verdict("reads the source of the converted action files, the shared address builder and the files that keep typed text: no console call, no logger call and no thrown message is built from form data, a typed field's name or the address; three plants (a field logged, the address logged, a throw built from a field), a fourth (the database's own message put back in a log: a log of the code only is allowed) and a control are each red");
    },
  },
];
