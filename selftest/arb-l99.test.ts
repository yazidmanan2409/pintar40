/**
 * AR-79 · AR-B L-99 (C-11; Bob's direction, Sharon reviews; Daisy's ARB-KATA §L-99): MAINTENANCE NEVER TELLS A LEARNER
 * TO SIGN OUT. RED FIRST:
 *
 *   L99-S01  the banner, RENDERED for a person-level window at T−60, T−30 and T−15 and at its start, in both languages:
 *            a learner off the player with a sitting under way (berjalan) reads pemeliharaan.pita.asesmen; with none,
 *            the new pemeliharaan.pita.murid; on the player, pita.asesmen; no learner line says «keluar» or «sign out»;
 *            a staff member still reads pemeliharaan.pita.biasa («… dan keluar …»); Daisy's words
 *   L99-S02  the guard: every copy key PengingatPemeliharaan can show a learner says neither «keluar» nor «sign out» in
 *            either language; pemeliharaan.pita.biasa is reached only through `staf`
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const KELUAR = /\bkeluar\b|sign(?:ing)? out|log(?:ging)? out/i;
const MURID: [string, string] = ["Selesaikan yang sedang Anda kerjakan sebelum pemeliharaan dimulai. Pekerjaan yang sudah tersimpan tetap aman.",
  "Finish what you're doing before maintenance begins. Work that's already saved stays safe."];

export const arbL99Tests: SelfTest[] = [
  {
    id: "L99-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kata = (k: string, l: "id" | "en", p: "learner" | "staff" = "learner") => t(k as HleEvent, p, { locale: l });
      c.expect(kata("pemeliharaan.pita.murid", "id") === MURID[0] && kata("pemeliharaan.pita.murid", "en") === MURID[1],
        `pemeliharaan.pita.murid says Daisy's words: «${kata("pemeliharaan.pita.murid", "id")}» / «${kata("pemeliharaan.pita.murid", "en")}»`);
      const KASUS = [
        // [name, path, minutes to the start (0: started), berjalan, staf]
        ["t60", "/belajar", 60, false, false], ["t30", "/belajar", 30, false, false], ["t15", "/belajar", 15, false, false],
        ["t60jalan", "/belajar", 60, true, false], ["t15jalan", "/belajar", 15, true, false], ["t30pemain", "/belajar/asesmen/x", 30, false, false],
        ["t60staf", "/mengajar", 60, false, true], ["t15staf", "/mengajar", 15, false, true],
      ] as const;
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const { PathnameContext } = await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/pemeliharaan/PengingatPemeliharaan.tsx");' +
        "  const P = m.default?.default ?? m.default;" +
        "  const kini = Date.parse('2026-11-23T08:00:00.000Z');" +
        "  const out = {};" +
        `  for (const locale of ["id", "en"]) for (const [nama, path, menit, berjalan, staf] of ${JSON.stringify(KASUS)}) {` +
        "    const mulai = new Date(kini + menit * 60000).toISOString();" +
        "    const j = { id: 'w', jenis: 'PLANNED', keadaan: 'MENJELANG', mulai, selesai: new Date(kini + (menit + 120) * 60000).toISOString(), pesan: null," +
        "      menguasai: false, berjalan, terkumpul: null, kelas: null, kelasId: null, cakupan: 'ORANG', sekolah: null, zona: 'Asia/Jakarta' };" +
        "    out[locale + ':' + nama] = renderToStaticMarkup(h(PathnameContext.Provider, { value: path }, h(P, { locale, staf, status: { pemeliharaan: [j]," +
        "      pengumuman: [], terhenti: null, sekarang: new Date(kini).toISOString() } })));" +
        "  }" +
        "  process.stdout.write(JSON.stringify(out));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let html: Record<string, string> = {};
      try { html = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (!c.expect(anak.status === 0, `the banner could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 2).join(" ")}`)) return c.verdict("");
      const teks = (x: string) => x.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, "\"").replace(/\s+/g, " ");
      for (const l of ["id", "en"] as const) {
        const b = (n: string) => teks(html[`${l}:${n}`] ?? "");
        for (const n of ["t60", "t30", "t15"]) {
          c.expect(b(n).includes(kata("pemeliharaan.pita.murid", l)), `(${l}) ${n}: a learner with no sitting does not read pita.murid: «${b(n)}»`);
        }
        for (const n of ["t60jalan", "t15jalan", "t30pemain"]) {
          c.expect(b(n).includes(kata("pemeliharaan.pita.asesmen", l)), `(${l}) ${n}: a learner with a sitting does not read pita.asesmen: «${b(n)}»`);
        }
        for (const n of ["t60", "t30", "t15", "t60jalan", "t15jalan", "t30pemain"]) {
          c.expect(!KELUAR.test(b(n)), `(${l}) ${n}: a learner is told to sign out: «${b(n)}»`);
        }
        for (const n of ["t60staf", "t15staf"]) {
          c.expect(b(n).includes(kata("pemeliharaan.pita.biasa", l, "staff")), `(${l}) ${n}: a staff member no longer reads pita.biasa: «${b(n)}»`);
        }
      }
      return c.verdict("renders PengingatPemeliharaan for a person-level window at T−60, T−30 and T−15 in both languages: a learner reads pita.murid (Daisy's words) with no sitting and pita.asesmen with one or on the player, never «keluar» or «sign out»; a staff member still reads pita.biasa");
    },
  },
  {
    id: "L99-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = buang(readFileSync(join(repoRoot, "src/components/pemeliharaan/PengingatPemeliharaan.tsx"), "utf8"));
      const kunci = [...new Set([...src.matchAll(/"(pemeliharaan\.[a-z_.]+)"/g)].map((m) => m[1]))];
      c.expect(kunci.length >= 10, `the banner's keys were not read (${kunci.length})`);
      for (const k of kunci.filter((x) => x !== "pemeliharaan.pita.biasa")) {
        for (const l of ["id", "en"] as const) {
          const x = t(k as HleEvent, "learner", { locale: l });
          c.expect(!KELUAR.test(x), `${k} (${l}) tells a learner to sign out: «${x}»`);
        }
      }
      c.expect((src.match(/"pemeliharaan\.pita\.biasa"/g) ?? []).length === 1 && /staf \? s\("pemeliharaan\.pita\.biasa"\)/.test(src),
        "pemeliharaan.pita.biasa («… dan keluar …») is reached otherwise than through staf");
      return c.verdict("reads every copy key PengingatPemeliharaan names: none a learner can be shown says «keluar» or «sign out» in either language; pemeliharaan.pita.biasa is reached only through staf");
    },
  },
];
