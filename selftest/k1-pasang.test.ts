/**
 * AR-79 · K1 · THE STAGE IS PASSED WHERE A LEARNER'S OWN SCREENS READ THEIR WORDS (ruling 117; Daisy's impact table ARK1-DAMPAK.md: every YES row is a page or a component K1
 * must wire; Sharon's conditions: learner persona only, never an official, sign-in, recovery, card, certificate, e-mail or print surface).
 *
 *   K1-W01  src/lib/tahap-saya.ts reads the stage once per request (React `cache`, through tahapPembelajar, a failed read is `undefined`); every learner page of
 *           the table calls it; every lookup of the learner persona in the files of the table carries `stage` (a page's `s()`, a component's `{ locale, stage }`);
 *           every use of a component of the table hands it `stage`; the teacher-side lookup in the same files (kalimatKode, «educator») carries none; and no file of
 *           an official surface calls tahapSaya (K1-G01 holds the words, this holds the reader). Plants: a call without `stage`, a page that never asks, a use that
 *           forgets to hand it down, a helper with no cache, a helper that does not read the stage, a teacher lookup that carries it, an official surface that asks.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

/** the learner pages of the table (each asks tahapSaya once) */
export const HALAMAN = [
  "src/app/belajar/page.tsx", "src/app/belajar/hasil/page.tsx", "src/app/belajar/umpan-balik/[siklus]/page.tsx",
  "src/app/belajar/[tugas]/page.tsx", "src/app/belajar/[tugas]/hasil/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx",
  "src/app/belajar/[tugas]/peta/page.tsx", "src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx",
  "src/app/belajar/[tugas]/pemetaan/page.tsx", "src/app/belajar/[tugas]/penguasaan/page.tsx", "src/app/belajar/asesmen/[penugasan]/page.tsx",
] as const;
/** the components and helpers of the table whose learner lookups must carry `stage` */
export const KOMPONEN = [
  "src/app/belajar/_components/ItemPlayer.tsx", "src/app/belajar/_components/LanjutkanDiSini.tsx", "src/app/belajar/_components/PermukaanAsesmen.tsx",
  "src/app/belajar/_components/BarisLanjut.tsx", "src/components/siklus/HasilBersertifikasi.tsx", "src/components/siklus/SudahLulus.tsx",
  "src/components/siklus/OrientasiAsesmen.tsx", "src/components/siklus/PetaBacaan.tsx", "src/components/siklus/HasilTanpaPutusan.tsx",
  "src/components/siklus/BlokSaran.tsx", "src/components/laporan/KomposisiMurid.tsx", "src/components/umpanbalik/LembarUmpanBalik.tsx",
  "src/lib/pengerjaan-kontrak.ts", "src/components/HalamanPenolakan.tsx",
] as const;
/** components whose every use must hand `stage` down (KomposisiMurid is also used by teacher pages, with persona="educator") */
const DIPAKAI = ["ItemPlayer", "LanjutkanDiSini", "PermukaanAsesmen", "BarisLanjut", "HasilBersertifikasi", "SudahLulus", "OrientasiAsesmen", "PetaBacaan", "HasilTanpaPutusan", "BlokPemetaan", "BlokPenguasaan", "LembarUmpanBalik", "KomposisiMurid"];

/** every lookup of the learner persona in a source and whether its options carry `stage`; a lookup is t(<key>, "learner" | persona, { ... }) */
export function pencarianPembelajar(src: string): Array<{ teks: string; denganTahap: boolean }> {
  const hasil: Array<{ teks: string; denganTahap: boolean }> = [];
  for (const m of src.matchAll(/\bt\((?:[^()]|\([^()]*\))*?,\s*(?:"learner"|persona)\s*,\s*\{([^}]*)\}\s*\)/g)) hasil.push({ teks: m[0].slice(0, 90), denganTahap: /\bstage\b/.test(m[1]!) });
  return hasil;
}

/** the text of every use of a component, from `<Name` to its closing `>` or `/>` (braces counted, so `=>` inside an attribute does not end it) */
export function pemakaian(src: string, nama: string): string[] {
  const hasil: string[] = [];
  for (const m of src.matchAll(new RegExp(`<${nama}(?![A-Za-z0-9_])`, "g"))) {
    let kedalaman = 0; let i = m.index! + m[0].length;
    for (; i < src.length; i++) {
      const c = src[i]!;
      if (c === "{") kedalaman++; else if (c === "}") kedalaman--;
      else if (c === ">" && kedalaman === 0) break;
    }
    hasil.push(src.slice(m.index!, i + 1));
  }
  return hasil;
}

function semuaBerkas(root: string, d: string, keluar: string[] = []): string[] {
  for (const n of readdirSync(join(root, d))) { const p = `${d}/${n}`; if (statSync(join(root, p)).isDirectory()) semuaBerkas(root, p, keluar); else if (/\.(ts|tsx)$/.test(n)) keluar.push(p); }
  return keluar;
}

const PERMUKAAN_RESMI = [
  /^src\/app\/masuk\//, /^src\/app\/aktifkan\//, /^src\/app\/aktivasi\//, /^src\/app\/lupa\//, /^src\/app\/verifikasi\//, /^src\/app\/api\//, /^src\/app\/terkunci\//,
  /^src\/app\/belajar\/sertifikat\//, /^src\/app\/belajar\/\[tugas\]\/sertifikat\//, /^src\/components\/masuk\//, /^src\/components\/aktifkan\//,
  /^src\/components\/aktivasi\//, /^src\/components\/email\//, /^src\/components\/kartu\//, /^src\/components\/sertifikat\//, /^src\/components\/keamanan\//, /^src\/components\/sesi\//,
];

export function periksaPasang(berkas: Record<string, string>, daftar: string[]): string[] {
  const salah: string[] = [];
  const h = berkas["src/lib/tahap-saya.ts"] ?? "";
  if (!/import \{ cache \} from "react"/.test(h) || !/export const tahapSaya = cache\(/.test(h)) salah.push("tahap-saya.ts does not read the stage once per request (React cache)");
  if (!/tahapPembelajar\(db\)/.test(h) || !/catch \{\s*return undefined;/.test(h)) salah.push("tahap-saya.ts does not read through tahapPembelajar, or a failed read is not undefined");
  for (const f of HALAMAN) {
    const s = berkas[f] ?? "";
    if (!/await tahapSaya\(\)/.test(s)) salah.push(`${f} never asks for the stage`);
    for (const p of pencarianPembelajar(s)) if (!p.denganTahap) salah.push(`${f}: a learner lookup without stage: ${p.teks}`);
  }
  for (const f of KOMPONEN) {
    const s = berkas[f] ?? "";
    const ada = pencarianPembelajar(s);
    if (ada.length === 0) salah.push(`${f}: no learner lookup found (the file moved?)`);
    for (const p of ada) if (!p.denganTahap) salah.push(`${f}: a learner lookup without stage: ${p.teks}`);
  }
  if (!/varian=\{varianBelajar\(stage === "SD" \? "sd" : null\)\}/.test(berkas["src/app/belajar/page.tsx"] ?? "")) salah.push("the learner home does not choose the tour variant from the learner's own derived stage, and nothing else");
  const guru = berkas["src/lib/pengerjaan-kontrak.ts"] ?? "";
  for (const m of guru.matchAll(/\bt\([^;]*?"educator"\s*,\s*\{([^}]*)\}/g)) if (/\bstage\b/.test(m[1]!)) salah.push("a teacher-side lookup in pengerjaan-kontrak.ts carries stage");
  for (const f of daftar) {
    if (f.startsWith("src/components/") && KOMPONEN.includes(f as never)) continue;
    const s = berkas[f] ?? "";
    for (const nama of DIPAKAI) {
      if (f.endsWith(`/${nama}.tsx`)) continue;
      for (const u of pemakaian(s, nama)) {
        if (nama === "KomposisiMurid" && /persona=\{?"educator"/.test(u)) continue;
        if (!new RegExp(`\\b${nama === "ItemPlayer" ? "tahapBelajar" : "stage"}=\\{`).test(u)) salah.push(`${f}: <${nama}> is used without stage: ${u.replace(/\s+/g, " ").slice(0, 70)}`);
      }
    }
  }
  for (const f of daftar) if (PERMUKAAN_RESMI.some((r) => r.test(f)) && /tahapSaya\(/.test(berkas[f] ?? "")) salah.push(`${f} is an official surface and asks for the stage`);
  return salah;
}

export const k1PasangTests: SelfTest[] = [
  {
    id: "K1-W01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const daftar = semuaBerkas(repoRoot, "src");
      const berkas: Record<string, string> = {};
      for (const f of daftar) berkas[f] = readFileSync(join(repoRoot, f), "utf8");
      const nyata = periksaPasang(berkas, daftar);
      c.expect(nyata.length === 0, nyata.slice(0, 8).join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, string]> = [
        ["a page lookup without stage", "src/app/belajar/page.tsx", "{ locale, stage }", "{ locale }"],
        ["a page that never asks", "src/app/belajar/[tugas]/hasil/page.tsx", "await tahapSaya()", "undefined"],
        ["a component lookup without stage", "src/components/siklus/SudahLulus.tsx", "{ locale, stage }", "{ locale }"],
        ["a use that forgets to hand it down", "src/app/belajar/[tugas]/hasil/page.tsx", "locale={locale} stage={stage} dihitungUlang", "locale={locale} dihitungUlang"],
        ["a helper with no cache", "src/lib/tahap-saya.ts", "export const tahapSaya = cache(", "export const tahapSaya = ("],
        ["a helper that does not read the stage", "src/lib/tahap-saya.ts", "tahapPembelajar(db)", "null"],
        ["a failed read that is not undefined", "src/lib/tahap-saya.ts", "catch {\n    return undefined;", "catch {\n    return null as never;"],
        ["the tour variant fixed at null again", "src/app/belajar/page.tsx", 'varianBelajar(stage === "SD" ? "sd" : null)', "varianBelajar(null)"],
        ["the tour variant guessed from a course", "src/app/belajar/page.tsx", 'varianBelajar(stage === "SD" ? "sd" : null)', 'varianBelajar(kursus.stage)'],
        ["a teacher lookup that carries stage", "src/lib/pengerjaan-kontrak.ts", `"educator", { locale }`, `"educator", { locale, stage: "SD" }`],
      ];
      for (const [kata, f, dari, ke] of tanam) {
        const s = berkas[f] ?? "";
        if (!s.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaPasang({ ...berkas, [f]: s.replace(dari, ke) }, daftar).length > 0, `plant not caught: ${kata}`);
      }
      const resmi = "src/app/masuk/page.tsx";
      c.expect(periksaPasang({ ...berkas, [resmi]: `${berkas[resmi] ?? ""}\nconst x = await tahapSaya();` }, [...daftar, resmi]).length > 0, "plant not caught: an official surface that asks");
      return c.verdict("the stage is read once per request (cache, tahapPembelajar, a failed read is undefined); every learner page of Daisy's table asks for it; every learner lookup in the pages, components and helper of the table carries stage; every use of a component of the table hands it down; the teacher-side lookup carries none; the tour variant comes from the learner's own derived stage; no official surface asks; eleven plants (a call without stage, a page that never asks, a use that forgets, no cache, no read, a failed read that is not undefined, a teacher lookup with stage, the tour variant fixed at null or guessed from a course, an official surface that asks) each turn it red");
    },
  },
];
