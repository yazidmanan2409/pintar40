/**
 * AR-79 · AR-C row 5b, Daisy's NOT YET on the recapture (ARC-KATA ux-1/daisy-experience 49477768; recapture
 * claude/audit-79-world acbcf76d on ar79/ar-c 0be7d015): A CHAPTER WHOSE UJI PENGUASAAN THE RECORD DOES NOT COUNT IS NOT
 * «FINISHED» ANYWHERE ELSE EITHER.
 *
 *   ARC-C5B4  R5-D. On the home and «Apa berikutnya», «Tidak dapat dihitung» / «Tidak ada hasil resmi» stood beside
 *             «Tidak ada lagi yang menunggu. Semua … sudah selesai.». Executed and read: (a) utamaDenganTanpaPutusan()
 *             leads the home with a finished chapter in a 5b state when nothing else leads (as an approved retake keeps
 *             the honest end away), and leaves the ranking alone when something does; (b) PanelLanjut, given that state,
 *             says its heading (hasil.tidak_dihitung / hasil.tanpa_hasil_resmi) and its _arti, with «Lihat semua
 *             langkah» and no primary button (the berakhir card's shape), rendered; (c) habisBoleh() is false under a
 *             5b state; (d) the home and «Apa berikutnya» draw siklus.habis only through those two.
 *   ARC-C5B5  R5-E. Hasil Belajar said «Belum ada bab yang selesai. Bab yang sedang dikerjakan ada di bawah.» over a
 *             chapter that is not under way. Daisy's new key hasilbelajar.belum_berlaku («Belum ada bab dengan hasil yang
 *             berlaku. Keterangan tiap bab ada di bawah.» / «No chapter has a result in force yet. Each chapter's state
 *             is below.»), rendered: it leads when no chapter has a verdict and at least one is in a 5b state;
 *             hasilbelajar.belum_ada stays for chapters actually under way.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, telling, type HleEvent } from "../src/lib/hle";

const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const kata = (k: string) => t(k as HleEvent, "learner", { locale: "id" });
const teks = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** Runs a script in a child (tsx), from the repository root; its stdout is JSON. */
function anak(repoRoot: string, skrip: string): { ok: boolean; out: unknown; err: string } {
  const r = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `(async () => { ${skrip} })().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: repoRoot, encoding: "utf8" });
  let out: unknown = null;
  try { out = JSON.parse(r.stdout); } catch { /* reported by ok */ }
  return { ok: r.status === 0 && out !== null, out, err: (r.stderr || "").split("\n").slice(0, 3).join(" ") };
}

export const arcC5bR5deTests: SelfTest[] = [
  {
    id: "ARC-C5B4",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // (a) and (c): the pure rules, executed
      const p = anak(repoRoot, `const S = await import("file://" + process.cwd() + "/src/lib/siklus.ts");
        const m = S.default?.utamaDenganTanpaPutusan ? S.default : S;
        const pos = (langkah, selesai) => ({ langkah, indeks: 0, pelajaranSelesai: 1, pelajaranTotal: 2, selesai });
        const k = (id, langkah, selesai) => ({ tugas: { learning_assignment_id: id, title: id, subject: "x" }, posisi: pos(langkah, selesai), berjalan: false });
        const tp = k("tp", "HASIL", true), rs = k("rs", "HASIL", true), bc = k("bc", "PELAJARAN", false);
        const put = new Map([["tp", "TIDAK_DIHITUNG"], ["rs", "LULUS"], ["tr", "TANPA_HASIL_RESMI"]]);
        const f = (x) => put.get(x.tugas.learning_assignment_id) ?? null;
        const sendiri = m.utamaDenganTanpaPutusan(m.peringkat([rs, tp]), f);
        const lain = m.utamaDenganTanpaPutusan(m.peringkat([tp, bc]), f);
        const resmi = m.utamaDenganTanpaPutusan(m.peringkat([rs]), f);
        const tr = m.utamaDenganTanpaPutusan(m.peringkat([k("tr", "HASIL", true)]), f);
        process.stdout.write(JSON.stringify({
          sendiri: [sendiri.utama?.tugas.learning_assignment_id ?? null, sendiri.tanpaPutusan, sendiri.sisa.map((x) => x.tugas.learning_assignment_id)],
          lain: [lain.utama?.tugas.learning_assignment_id ?? null, lain.tanpaPutusan, lain.sisa.map((x) => x.tugas.learning_assignment_id)],
          resmi: [resmi.utama?.tugas.learning_assignment_id ?? null, resmi.tanpaPutusan],
          tr: [tr.utama?.tugas.learning_assignment_id ?? null, tr.tanpaPutusan],
          habis: [m.habisBoleh(false, "TIDAK_DIHITUNG"), m.habisBoleh(false, "TANPA_HASIL_RESMI"), m.habisBoleh(false, "BELUM"), m.habisBoleh(false, null), m.habisBoleh(true, null)],
        }));`);
      if (c.expect(p.ok, `the rules in src/lib/siklus.ts could not be executed (utamaDenganTanpaPutusan, habisBoleh): ${p.err}`)) {
        const o = p.out as Record<string, unknown[]>;
        c.expect(JSON.stringify(o.sendiri) === JSON.stringify(["tp", "TIDAK_DIHITUNG", ["rs"]]), `a finished chapter not counted, with nothing else waiting, does not lead the home in its state: ${JSON.stringify(o.sendiri)}`);
        c.expect(JSON.stringify(o.tr) === JSON.stringify(["tr", "TANPA_HASIL_RESMI"]), `a finished chapter with no official result does not lead the home in its state: ${JSON.stringify(o.tr)}`);
        c.expect(JSON.stringify(o.lain) === JSON.stringify(["bc", null, ["tp"]]), `with a lesson under way the ranking is not left alone (W18): ${JSON.stringify(o.lain)}`);
        c.expect(JSON.stringify(o.resmi) === JSON.stringify([null, null]), `a finished chapter with a verdict leads the home: ${JSON.stringify(o.resmi)}`);
        c.expect(JSON.stringify(o.habis) === JSON.stringify([false, false, true, true, false]), `habisBoleh (5b states, BELUM, none, something waiting) gives ${JSON.stringify(o.habis)}; expected [false,false,true,true,false]`);
      }
      // (b): PanelLanjut in a 5b state, rendered
      const r = anak(repoRoot, `const P = await import("file://" + process.cwd() + "/src/components/siklus/PanelLanjut.tsx");
        const { createElement: h } = await import("react");
        const { renderToStaticMarkup: m } = await import("react-dom/server");
        const C = P.default?.default ?? P.default;
        const posisi = { langkah: "HASIL", indeks: 4, pelajaranSelesai: 2, pelajaranTotal: 2, selesai: true };
        const satu = (tp) => m(h(C, { subjek: "IPA", judul: "Bab Satu", posisi, aksi: null, ringkasan: "/belajar/t1", locale: "id", persona: "learner", catatan: "CATATAN", tanpaPutusan: tp }));
        process.stdout.write(JSON.stringify({ td: satu("TIDAK_DIHITUNG"), tr: satu("TANPA_HASIL_RESMI") }));`);
      if (c.expect(r.ok, `PanelLanjut could not be rendered: ${r.err}`)) {
        const o = r.out as { td: string; tr: string };
        for (const [nama, html, judul] of [["TIDAK_DIHITUNG", o.td, "hasil.tidak_dihitung"], ["TANPA_HASIL_RESMI", o.tr, "hasil.tanpa_hasil_resmi"]] as const) {
          const h2 = teks(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(html)?.[1] ?? "");
          c.expect(h2 === kata(judul), `${nama}: the panel's heading is «${h2}», not «${kata(judul)}»`);
          c.expect(teks(html).includes(kata(`${judul}_arti`)), `${nama}: the panel does not say «${kata(`${judul}_arti`)}»`);
          c.expect(teks(html).includes(kata("siklus.lihat_langkah")) && !/pin-primary/.test(html), `${nama}: the panel is not «${kata("siklus.lihat_langkah")}» alone (a primary button, or no way to the steps)`);
          c.expect(!teks(html).includes(kata("siklus.di.hasil")) && !teks(html).includes("CATATAN"), `${nama}: the panel still says «${kata("siklus.di.hasil")}» or the chapter's note`);
        }
      }
      // (d): the two pages draw the honest end only through those rules
      const beranda = kode(readFileSync(join(repoRoot, "src/app/belajar/page.tsx"), "utf8"));
      c.expect(/utamaDenganTanpaPutusan\(\s*peringkat\(kandidat\)/.test(beranda) && /tanpaPutusan=\{tanpaPutusan\}/.test(beranda),
        "the home does not lead through utamaDenganTanpaPutusan(peringkat(kandidat), …) and hand its state to PanelLanjut");
      c.expect(/\) : tugas\.length > 0 && !menunggu \? \(/.test(beranda), "the home's honest end is no longer drawn only in place of the panel");
      const lanjut = kode(readFileSync(join(repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx"), "utf8"));
      const jHabis = lanjut.indexOf('s("siklus.habis.judul")');
      c.expect(jHabis > 0 && /habisBoleh\(adaSesuatu, target\) \? \(/.test(lanjut.slice(0, jHabis)) && (lanjut.match(/siklus\.habis\.judul/g) ?? []).length === 1,
        "«Apa berikutnya» does not draw its honest end only under habisBoleh(adaSesuatu, target)");
      return c.verdict("a finished chapter not counted leads the home in its own words when nothing else does, with «Lihat semua langkah» alone; «Tidak ada lagi yang menunggu» is never said beside it, on the home or on «Apa berikutnya»");
    },
  },
  {
    id: "ARC-C5B5",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const w = (telling("hasilbelajar.belum_berlaku" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "Belum ada bab dengan hasil yang berlaku. Keterangan tiap bab ada di bawah." && w.en === "No chapter has a result in force yet. Each chapter's state is below.",
        `hasilbelajar.belum_berlaku reads «${w.default}» / «${w.en}», not Daisy's words`);
      const r = anak(repoRoot, `const K = await import("file://" + process.cwd() + "/src/components/laporan/KomposisiMurid.tsx");
        const { createElement: h } = await import("react");
        const { renderToStaticMarkup: m } = await import("react-dom/server");
        const C = K.default?.default ?? K.default;
        const bab = (tugas, keadaan, tp) => ({ tugas, judul: "Bab " + tugas, keadaan, awal: null, akhir: null, ambang: null, tercapai: null, benar: 0, total: 0, bagian: [], ulang: [], ...(tp ? { tanpaPutusan: tp } : {}) });
        const satu = (b) => m(h(C, { bab: b, locale: "id" }));
        process.stdout.write(JSON.stringify({
          td: satu([bab("a", "SELESAI", "TIDAK_DIHITUNG")]),
          tr: satu([bab("a", "SELESAI", "TANPA_HASIL_RESMI")]),
          campur: satu([bab("a", "SELESAI", "TIDAK_DIHITUNG"), bab("b", "BERJALAN")]),
          jalan: satu([bab("b", "BERJALAN")]),
        }));`);
      if (c.expect(r.ok, `KomposisiMurid could not be rendered: ${r.err}`)) {
        const o = r.out as Record<string, string>;
        const lead = (html: string) => teks(/<p[^>]*data-lk-kalimat=""[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? "");
        for (const kasus of ["td", "tr", "campur"]) {
          c.expect(lead(o[kasus]) === kata("hasilbelajar.belum_berlaku"), `${kasus}: Hasil Belajar leads with «${lead(o[kasus])}», not «${kata("hasilbelajar.belum_berlaku")}»`);
        }
        c.expect(lead(o.jalan) === kata("hasilbelajar.belum_ada"), `a chapter only under way: Hasil Belajar leads with «${lead(o.jalan)}», not «${kata("hasilbelajar.belum_ada")}»`);
      }
      return c.verdict("hasilbelajar.belum_berlaku in Daisy's words leads Hasil Belajar when no chapter has a verdict and one is not counted or has no official result; hasilbelajar.belum_ada stays for chapters under way");
    },
  },
];
