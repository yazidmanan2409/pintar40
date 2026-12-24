/**
 * AR-E · E1 · ARE-K01 and K01b: the used-up, not-passed end says what is true (Daisy's ARE-KATA, lane-daisy 34155d22). Words and the
 * conditions they are drawn under; no SQL, no policy change, no time promise.
 *
 *   ARE1-A01  Daisy's five keys have exactly her Indonesian and English text (are-harapan.json), and the old «Anda dapat mengerjakan …
 *             lagi» sentence is gone
 *   ARE1-A02  the honest end's words, executed: «not yet» for BELUM and BELUM_CAPAI on `/lanjut`; every other verdict keeps the old
 *             words; the home's line is the new one when any chapter is not passed, the old one otherwise; plant: the rule taken out
 *   ARE1-A03  the home's lead panel says «Selesai · {verdict}» exactly as the chapter card does, only for a finished chapter with a
 *             verdict; nothing for another step or a chapter not counted (5b); plant: the suffix taken out
 *   ARE1-A04  the wiring in the pages' source: `/lanjut` draws kataHabis(target) in place of the fixed words, the home draws
 *             barisHabisBeranda over every chapter's verdict and hands the panel the verdict
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
function anak(repoRoot: string, skrip: string): { ok: boolean; out: unknown; err: string } {
  const r = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `(async () => { ${skrip} })().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: repoRoot, encoding: "utf8" });
  let out: unknown = null;
  try { out = JSON.parse(r.stdout); } catch { /* reported by ok */ }
  return { ok: r.status === 0 && out !== null, out, err: (r.stderr || "").split("\n").slice(0, 3).join(" ") };
}
/** A copy of a source file with one clause changed, in a temporary folder, its imports pointed at the repo. */
function tanam(root: string, rel: string, dari: string, jadi: string): { path: string; buang: () => void } | string {
  const src0 = baca(root, rel);
  if (!src0.includes(dari)) return `the plant could not be made in ${rel}: «${dari.slice(0, 60)}» not found`;
  let src = src0.split(dari).join(jadi);
  const asal = dirname(join(root, rel));
  src = src.replace(/from "@\//g, `from "${join(root, "src")}/`).replace(/from "\.\//g, `from "${asal}/`);
  const dir = mkdtempSync(join(tmpdir(), "pintar-are1-"));
  const path = join(dir, rel.split("/").pop()!);
  writeFileSync(path, (rel.endsWith(".tsx") ? `import React from "${join(root, "node_modules", "react", "index.js")}";\n` : "") + src);
  return { path, buang: () => rmSync(dir, { recursive: true, force: true }) };
}

const HELPER = (p: string) => `const S = await import("file://" + ${p});
  const V = ["LULUS", "BELUM", "TIDAK_TENTU", "CAPAI", "BELUM_CAPAI", null];
  process.stdout.write(JSON.stringify({ habis: V.map((v) => S.kataHabis(v).judul + "|" + S.kataHabis(v).isi),
    beranda: [S.barisHabisBeranda(["LULUS", "CAPAI"]), S.barisHabisBeranda(["LULUS", "BELUM"]), S.barisHabisBeranda(["CAPAI", "BELUM_CAPAI"]), S.barisHabisBeranda([]), S.barisHabisBeranda([null])] }));`;
const PANEL = (p: string) => `const P = await import("file://" + ${p});
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup: m } = await import("react-dom/server");
  const C = P.default?.default ?? P.default;
  const posisi = (langkah) => ({ langkah, indeks: 4, pelajaranSelesai: 2, pelajaranTotal: 2, selesai: true });
  const satu = (l, target, tp) => m(h(C, { subjek: "IPA", judul: "Bab Satu", posisi: posisi(l), aksi: null, ringkasan: "/belajar/t1", locale: "id", persona: "learner", tanpaPutusan: tp ?? null, target }));
  process.stdout.write(JSON.stringify({ belum: satu("HASIL", "BELUM"), lulus: satu("HASIL", "LULUS"), tanpa: satu("HASIL", undefined), lain: satu("PELAJARAN", "BELUM"), lima: satu("HASIL", "BELUM", "TIDAK_DIHITUNG") }));`;
const teks = (h: string) => (h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export const are1AppTests: SelfTest[] = [
  {
    id: "ARE1-A01",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/lib/hle.ts");
      const harap: Record<string, [string, string]> = {
        "hasil.ulang_boleh": ["Uji Penguasaan ini belum dapat dikerjakan lagi. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.", "This Mastery Check can't be taken again yet. Ask your teacher whether an extra attempt can be requested."],
        "siklus.di.hasil": ["Selesai", "Finished"],
        "siklus.habis.belum_beranda": ["Hasil tiap bab tertulis di bawah. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.", "Each chapter's result is shown below. Ask your teacher whether an extra attempt can be requested."],
        "siklus.habis.belum_isi": ["Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.", "Ask your teacher whether an extra attempt can be requested."],
        "siklus.habis.belum_judul": ["Uji Penguasaan ini belum dapat dikerjakan lagi", "This Mastery Check can't be taken again yet"],
      };
      for (const [k, [id, en]] of Object.entries(harap)) {
        c.expect(src.includes(`"${k}": { default: ${JSON.stringify(id)}, en: ${JSON.stringify(en)}`), `${k} is not Daisy's text in hle.ts`);
      }
      c.expect(!src.includes("Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah"), "the sentence «Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah» is still in hle.ts");
      return c.verdict("Daisy's five E1 keys have exactly her Indonesian and English text, and the old retake sentence is gone");
    },
  },
  {
    id: "ARE1-A02",
    run: async (ctx) => {
      const c = new Checks();
      const jalan = (p: string) => anak(ctx.repoRoot, HELPER(p));
      const r = jalan('process.cwd() + "/src/lib/siklus.ts"');
      if (c.expect(r.ok, `siklus.ts could not be executed: ${r.err}`)) {
        const o = r.out as { habis: string[]; beranda: string[] };
        const lama = "siklus.habis.judul|siklus.habis.isi", baru = "siklus.habis.belum_judul|siklus.habis.belum_isi";
        c.expect(o.habis.join(",") === [lama, baru, lama, lama, baru, lama].join(","), `the honest end on /lanjut, by verdict (LULUS, BELUM, TIDAK_TENTU, CAPAI, BELUM_CAPAI, none): ${o.habis.join(" ; ")}`);
        c.expect(o.beranda.join(",") === ["siklus.habis.isi", "siklus.habis.belum_beranda", "siklus.habis.belum_beranda", "siklus.habis.isi", "siklus.habis.isi"].join(","), `the home's line: ${o.beranda.join(", ")}`);
      }
      const t = tanam(ctx.repoRoot, "src/lib/siklus.ts", 'return target === "BELUM" || target === "BELUM_CAPAI";', "return false;");
      if (typeof t === "string") c.expect(false, t);
      else {
        const p = jalan(JSON.stringify(t.path));
        t.buang();
        c.expect(!p.ok || (p.out as { habis: string[] }).habis[1] === "siklus.habis.judul|siklus.habis.isi", "the plant (the not-passed rule taken out) passes the check: it proves nothing");
      }
      return c.verdict("a chapter not passed with nothing on offer says it cannot be taken again yet, on /lanjut and on the home; every other verdict keeps the old words; the plant is seen");
    },
  },
  {
    id: "ARE1-A03",
    run: async (ctx) => {
      const c = new Checks();
      const jalan = (p: string) => anak(ctx.repoRoot, PANEL(p));
      const kata = (k: string) => teks(((k0: string) => k0)(k));
      void kata;
      const r = jalan('process.cwd() + "/src/components/siklus/PanelLanjut.tsx"');
      if (c.expect(r.ok, `PanelLanjut could not be rendered: ${r.err}`)) {
        const o = r.out as Record<string, string>;
        const h2 = (html: string) => teks((html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) ?? [])[1] ?? "");
        c.expect(h2(o.belum) === "Selesai · Belum lulus", `a finished chapter not passed: «${h2(o.belum)}»`);
        c.expect(h2(o.lulus) === "Selesai · Lulus", `a finished chapter passed: «${h2(o.lulus)}»`);
        c.expect(h2(o.tanpa) === "Selesai", `a finished chapter with no verdict keeps «Selesai»: «${h2(o.tanpa)}»`);
        c.expect(!h2(o.lain).includes("·") || !h2(o.lain).includes("Belum lulus"), `another step has no verdict suffix: «${h2(o.lain)}»`);
        c.expect(!h2(o.lima).includes("Belum lulus"), `a chapter not counted (5b) has no verdict suffix: «${h2(o.lima)}»`);
      }
      const t = tanam(ctx.repoRoot, "src/components/siklus/PanelLanjut.tsx", '{!tanpaPutusan && posisi.langkah === "HASIL" && target ?', "{false ?");
      if (typeof t === "string") c.expect(false, t);
      else {
        const p = jalan(JSON.stringify(t.path));
        t.buang();
        const m = p.ok ? teks((((p.out as Record<string, string>).belum.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)) ?? [])[1] ?? "") : "";
        c.expect(!p.ok || m !== "Selesai · Belum lulus", "the plant (the suffix taken out) passes the check: it proves nothing");
      }
      return c.verdict("the home's lead panel says «Selesai · {verdict}» as the chapter card does, only for a finished chapter with a verdict; the plant is seen");
    },
  },
  {
    id: "ARE1-A04",
    run: async (ctx) => {
      const c = new Checks();
      const lanjut = baca(ctx.repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx");
      // S3b, an honest restatement (Bob 21 Dec): OLD: kataHabis(target) / barisHabisBeranda(capaian.values()); NEW: the same call with the kind of member
      // (kataHabis(target, jenis) / barisHabisBeranda(capaian.values(), jenisBeranda)). WHY: a participant reads the participant form of the honest end
      // (owner decision 11:50Z). The assertion is unchanged: the end is drawn through the verdict rules alone, never fixed words.
      c.expect(lanjut.includes("s(kataHabis(target, jenis).judul as HleEvent)") && lanjut.includes("s(kataHabis(target, jenis).isi as HleEvent)") && !/s\("siklus\.habis\.(judul|isi)"\)/.test(lanjut),
        "/lanjut does not draw the honest end through kataHabis(target) alone");
      c.expect(/habisBoleh\(adaSesuatu, target\) \? \(/.test(lanjut), "/lanjut's honest end is no longer drawn only under habisBoleh(adaSesuatu, target)");
      const beranda = baca(ctx.repoRoot, "src/app/belajar/page.tsx");
      c.expect(beranda.includes("barisHabisBeranda(capaian.values(), jenisBeranda)") && /target=\{capaian\.get\(utama\.tugas\.learning_assignment_id\) \?\? null\}/.test(beranda),
        "the home does not draw its honest-end line over every chapter's verdict, or does not hand the panel the verdict");
      c.expect(beranda.includes('s("siklus.habis.judul")'), "the home's honest-end heading changed");
      return c.verdict("the pages' source draws the honest end through the verdict rules, and the home hands the panel its verdict");
    },
  },
];
