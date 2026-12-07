/**
 * AR-D3 · the page side (migration 20270130120000), red first, EXECUTED: the components are rendered over the envelopes
 * the calculators now give, never grepped. A plant is the same component with its AR-D3 change taken out, written to a
 * temporary folder and rendered the same way: the check must fail on it.
 *
 *   ARD3-A01  the evidence card: a figure withheld for more than one test (Pemahaman, Kenaikan) draws its label and Daisy's class
 *             line, never «a part taken by few students», never a count; with tanpaKalimat no line (the page draws it once);
 *             a 'subgroup' figure still says what it said; plant: the card's branch removed
 *   ARD3-A02  the teacher's class report: a mixed chapter row says Daisy's chapter line, never the dash-and-count of
 *             «not yet enough»; the other chapter keeps its figure; plant: the row's branch removed
 *   ARD3-A03  Daisy's four keys have exactly her Indonesian and English text (ard3-harapan.json)
 *   ARD3-A04  the class report over withheld Pemahaman and Kenaikan: label and line, no %, no «poin», no «Dihitung dari», no
 *             before→after line, and A's lead drops the Pemahaman clause; plant: the report's branch removed
 *   ARD3-A06  the school report: a withheld institution.net_gain draws its label and Daisy's school line («Ada bab di sekolah ini»), no count,
 *             no pairs line; plant: the report's branch removed
 *   ARD3-A07  /bukti's pair (PasanganBukti): (a) a mixed-test class draws the labels and Daisy's class line ONCE under the pair, no figure,
 *             no change, no «too few learners» words; (b) a class genuinely below the minimum keeps its old words; (c) one-test
 *             figures are drawn as today; plant: the once-line removed
 *   ARD3-A05  the /pimpinan grid: a mixed class's Kenaikan cell says «Lebih dari satu tes», the row says why once, a figure
 *             beside it is unchanged; plant: the cell's branch removed
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const teks = (h: string) => (h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const j = (x: unknown) => JSON.stringify(x);

function render(root: string, skrip: string, env: Record<string, string> = {}) {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `(async () => {${skrip}})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
  { cwd: root, encoding: "utf8", env: { ...process.env, ...env } });
  return { ok: anak.status === 0, out: anak.stdout, err: (anak.stderr || "").split("\n").slice(0, 3).join(" ") };
}

/** A copy of a source file with its AR-D3 change taken out, in a temporary folder, its imports pointed at the repo. */
function tanaman(root: string, rel: string, ganti: Array<[string, string]>): { path: string; buang: () => void } | string {
  let src = baca(root, rel);
  for (const [a, b] of ganti) {
    if (!src.includes(a)) return `the plant could not be made in ${rel}: «${a.slice(0, 60)}» not found`;
    src = src.split(a).join(b);
  }
  const asal = dirname(join(root, rel));
  src = src.replace(/from "@\//g, `from "${join(root, "src")}/`).replace(/from "\.\//g, `from "${asal}/`);
  const dir = mkdtempSync(join(tmpdir(), "pintar-ard3-tanam-"));
  const path = join(dir, rel.split("/").pop()!);
  writeFileSync(path, (rel.endsWith(".tsx") ? `import React from "${join(root, "node_modules", "react", "index.js")}";\n` : "") + src);
  return { path, buang: () => rmSync(dir, { recursive: true, force: true }) };
}

const H = 'const { createElement: h } = await import("react"); const { renderToStaticMarkup } = await import("react-dom/server");';
const muat = (p: string) => `((m) => m.default?.default ?? m.default)(await import("file://" + ${p}))`;
const SINI = (rel: string) => `process.cwd() + "/${rel}"`;
const KARTU = "src/components/bukti/KartuKetiadaan.tsx";
const KELAS = "src/components/laporan/KomposisiKelas.tsx";

const dasar = { status: "below_minimum", readiness: "NOT_YET_EVALUABLE", statement_key: "laporan.metrik.dilindungi", label_key: "metrik.pemahaman.label", have: 5, needed: 5 };
const pemahaman = (withheld: Record<string, unknown>) => ({ ...dasar, metric_id: "class.comprehension", withheld });
const kenaikan = (withheld: Record<string, unknown>) => ({ ...dasar, metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", withheld });
const KELAS_ID = "Lebih dari satu tes. Ada bab di kelas ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.";
const BAB_ID = "Lebih dari satu tes. Bab ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.";
const BARIS = { learners: 6, needed: 5 };
const bab = {
  status: "ok", metric_id: "class.chapter_mastery", label_key: "metrik.bab.label", sample: 12,
  value: [{ plp_release_id: "r1", chapter: "Pecahan Senilai", ...BARIS, mean_mastery: 0.8 },
          { plp_release_id: "r2", chapter: "Desimal Campuran", ...BARIS, mean_mastery: null, withheld: "definitions" }],
};
const pita = { status: "ok", metric_id: "class.readiness_distribution", label_key: "metrik.kesiapan.label", sample: 12,
  value: { "kesiapan.siap_sertifikasi": 6, "kesiapan.perlu_review": 4, "kesiapan.butuh_pendampingan": 2 } };

export const ard3AppTests: SelfTest[] = [
  {
    id: "ARD3-A01",
    run: async (ctx) => {
      const c = new Checks();
      const skrip = (path: string) => `${H} const K = ${muat(path)};
process.stdout.write(JSON.stringify(JSON.parse(process.env.E).map((e, i) => renderToStaticMarkup(h(K, { entry: e, locale: 'id', tanpaKalimat: i === 3 })))));`;
      const sekolahNaik = { ...kenaikan({ reason: "definitions", chapters: 1 }), metric_id: "institution.net_gain", label_key: "metrik.kenaikan_institusi.label" };
      const belumCukup = { ...kenaikan({ reason: "subgroup", needed: 5 }), withheld: undefined, statement_key: "laporan.metrik.belum_cukup_data", have: 4, needed: 5 };
      const E = [pemahaman({ reason: "definitions", chapters: 1 }), kenaikan({ reason: "definitions", chapters: 2 }), pemahaman({ reason: "subgroup", needed: 5, chapters: 2 }), pemahaman({ reason: "definitions", chapters: 1 }), sekolahNaik, belumCukup];
      const cek = (out: string): string | null => {
        let x: string[] = [];
        try { x = JSON.parse(out).map(teks); } catch { return `unreadable: ${out.slice(0, 200)}`; }
        for (const i of [0, 1]) {
          if (!x[i].includes(KELAS_ID)) return `card ${i} does not say Daisy's class line: «${x[i]}»`;
          if (/kurang dari|Sudah \d+ murid|Sekarang \d+|dikerjakan sedikit murid|Dari \d+ murid/.test(x[i])) return `card ${i} reads as a small part or a count: «${x[i]}»`;
        }
        // the words follow the REASON, not the status: a school figure says the school line, a genuinely short class says its old words
        if (!x[4].includes("Ada bab di sekolah ini") || x[4].includes("Ada bab di kelas ini")) return `a withheld school figure on the card does not say the SCHOOL line: «${x[4]}»`;
        if (x[5].includes("Lebih dari satu tes") || !x[5].includes("4 murid") || !x[5].includes("perlu 5")) return `a class genuinely below the minimum lost its old words or says «more than one test»: «${x[5]}»`;
        if (x[3].includes("Lebih dari satu tes")) return `with tanpaKalimat the card still draws the line: «${x[3]}»`;
        if (!x[3].includes("Pemahaman")) return `with tanpaKalimat the card lost its label: «${x[3]}»`;
        return x[2].includes("Sudah 5 murid mengerjakan Uji Penguasaan; ada bab yang baru dikerjakan kurang dari 5 murid.") && !x[2].includes("Lebih dari satu tes")
          ? null : `the subgroup card changed: «${x[2]}»`;
      };
      const r = render(ctx.repoRoot, skrip(SINI(KARTU)), { E: j(E) });
      if (c.expect(r.ok, `the card could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      for (const [nama, ganti] of [
        ["the card's branch removed", ['entry.withheld?.reason === "definitions") {\n    return (', 'false) {\n    return (']],
        ["the school line chosen by the class key", ['entry.metric_id?.startsWith("institution.") ? "laporan.sekolah.banyak_tes" : ', '']],
      ] as const) {
        const t = tanaman(ctx.repoRoot, KARTU, [[ganti[0], ganti[1]]]);
        if (typeof t === "string") { c.expect(false, t); continue; }
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(E) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (${nama}) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("a figure withheld for more than one test says so, counts no learners; the subgroup card is unchanged; the plant is seen");
    },
  },
  {
    id: "ARD3-A02",
    run: async (ctx) => {
      const c = new Checks();
      const skrip = (path: string) => `${H} const K = ${muat(path)};
const p = { locale: 'id', persona: 'educator', jenis: 'LEARNER', namaKelas: 'Kelas 7A', buktiHref: '/b', target: 0.75, titik: null };
process.stdout.write(renderToStaticMarkup(h(K, { ...p, entries: [JSON.parse(process.env.E)[0]], perBab: JSON.parse(process.env.E)[1] })));`;
      const E = [pita, bab];
      const cek = (html: string): string | null => {
        const bagian = (html.match(/<div[^>]*data-lk-bab=""[\s\S]*?<\/ul>/) ?? [""])[0];
        const baris = (bagian.match(/<li[\s\S]*?<\/li>/g) ?? []).map(teks);
        if (baris.length !== 2) return `the chapter section does not list two chapters: «${teks(bagian).slice(0, 300)}»`;
        if (!baris[0].includes("Pecahan Senilai") || !baris[0].includes("80%")) return `the normal chapter lost its figure: «${baris[0]}»`;
        if (!baris[1].includes("Desimal Campuran") || !baris[1].includes(BAB_ID)) return `the mixed chapter does not say «more than one test»: «${baris[1]}»`;
        return /6 murid|perlu 5|—|%/.test(baris[1]) ? `the mixed chapter reads as a count, a dash or a figure: «${baris[1]}»` : null;
      };
      const r = render(ctx.repoRoot, skrip(SINI(KELAS)), { E: j(E) });
      if (c.expect(r.ok, `the class report could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      const t = tanaman(ctx.repoRoot, KELAS, [['b.withheld === "definitions"', "false"]]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(E) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (the row's branch removed) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("a mixed chapter row reads «Lebih dari satu tes», not a count or a dash; the other chapter keeps its figure; the plant is seen");
    },
  },
  {
    id: "ARD3-A03",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/lib/hle.ts");
      const harap: Record<string, [string, string]> = {
        "laporan.kelas.banyak_tes": [KELAS_ID, "More than one test. A chapter in this class was tested with more than one test, so the figures are not combined."],
        "laporan.bab.banyak_tes": [BAB_ID, "More than one test. This chapter was tested with more than one test, so the figures are not combined."],
        "laporan.sekolah.banyak_tes": ["Lebih dari satu tes. Ada bab di sekolah ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.", "More than one test. A chapter in this school was tested with more than one test, so the figures are not combined."],
        "kisi.kenaikan.banyak_alasan": ["Kenaikan kelas yang mengerjakan lebih dari satu tes tidak ditampilkan, karena angkanya tidak digabung.", "A class that sat more than one test has no Gain shown, because the figures are not combined."],
      };
      for (const [k, [id, en]] of Object.entries(harap)) {
        c.expect(src.includes(`"${k}": { default: "${id}", en: "${en}" }`), `${k} is not Daisy's text in hle.ts`);
      }
      return c.verdict("Daisy's four keys have exactly her Indonesian and English text");
    },
  },
  {
    id: "ARD3-A04",
    run: async (ctx) => {
      const c = new Checks();
      const skrip = (path: string) => `${H} const K = ${muat(path)};
const p = { locale: 'id', persona: 'educator', jenis: 'LEARNER', namaKelas: 'Kelas 7A', buktiHref: '/b', target: 0.75, titik: null };
const E = JSON.parse(process.env.E);
process.stdout.write(renderToStaticMarkup(h(K, { ...p, entries: E, awalAkhir: { awal: 1, akhir: 0.833, pasangan: 6 } })));`;
      const E = [pita, { ...pemahaman({ reason: "definitions", chapters: 1 }) }, { ...kenaikan({ reason: "definitions", chapters: 1 }) }];
      const cek = (html: string): string | null => {
        const t = teks(html);
        if (!t.includes(KELAS_ID)) return `the class line is not drawn: «${t.slice(0, 300)}»`;
        if (!t.includes("Pemahaman") || !t.includes("Kenaikan")) return `a label was lost: «${t.slice(0, 300)}»`;
        if (/poin|Dihitung dari|100,0|83,3|→/.test(t)) return `a withheld Kenaikan still draws a figure, its pairs or the before→after line: «${t.slice(0, 400)}»`;
        if (/Pemahaman kelas:/.test(t)) return `A's lead still carries the Pemahaman clause: «${t.slice(0, 300)}»`;
        return null;
      };
      const r = render(ctx.repoRoot, skrip(SINI(KELAS)), { E: j(E) });
      if (c.expect(r.ok, `the class report could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      // (b) a class genuinely below the minimum keeps its old words, never «more than one test»
      const kurang = { ...dasar, status: "below_minimum", withheld: undefined, statement_key: "laporan.metrik.belum_cukup_data", have: 4, needed: 5 };
      const rk = render(ctx.repoRoot, skrip(SINI(KELAS)), { E: j([pita, { ...kurang, metric_id: "class.comprehension" }, { ...kurang, metric_id: "class.net_gain", label_key: "metrik.kenaikan.label" }]) });
      if (c.expect(rk.ok, `the class report (below the minimum) could not be rendered: ${rk.err}`)) {
        const tk = teks(rk.out);
        c.expect(!tk.includes("Lebih dari satu tes") && tk.includes("Belum cukup data") && tk.includes("4 murid"), `a class below the minimum lost its old words or says «more than one test»: «${tk.slice(0, 400)}»`);
      }
      const t = tanaman(ctx.repoRoot, KELAS, [['e.withheld?.reason === "definitions" ? (', 'false ? (']]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(E) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (the report's branch removed) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("withheld Pemahaman and Kenaikan draw their label and the one class line, and no figure, pairs or before→after line; the plant is seen");
    },
  },
  {
    id: "ARD3-A05",
    run: async (ctx) => {
      const c = new Checks();
      const kol = (id: string, nama: string, kenaikan: unknown) => ({ id, nama, target: 0.7, kenaikan,
        topik: { status: "ok", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", sample: 6, value: [{ objective_id: "o1", code: "K1", competency: "Pecahan", title: null, needed: 5, mean_score: 0.8, learners: 6, versions: [1], definitions: 1, first_final: "2026-11-02", last_final: "2026-11-02", test_key: "T1", withheld: null }] } });
      const KOL = [kol("a", "8S", { status: "ok", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", value: 0.12, sample: 6 }),
        kol("b", "8V", kenaikan({ reason: "definitions", chapters: 1 }))];
      const skrip = (path: string) => `${H} const K = ${muat(path)};
process.stdout.write(renderToStaticMarkup(h(K, { kolom: JSON.parse(process.env.KOLOM), locale: 'id' })));`;
      const cek = (html: string): string | null => {
        const baris = (html.match(/<tfoot[\s\S]*?<\/tfoot>/) ?? [""])[0];
        const t = teks(baris);
        if (!/Kenaikan/.test(t) || !t.includes("Lebih dari satu tes")) return `the mixed class's Kenaikan cell does not say «Lebih dari satu tes»: «${t}»`;
        if ((t.match(/Kenaikan kelas yang mengerjakan lebih dari satu tes tidak ditampilkan, karena angkanya tidak digabung\./g) ?? []).length !== 1) return `the reason is not said exactly once: «${t}»`;
        if (!/12/.test(t)) return `the class that has a figure lost it: «${t}»`;
        return /—/.test(t) ? `the mixed class reads as a dash: «${t}»` : null;
      };
      const r = render(ctx.repoRoot, skrip(SINI("src/components/laporan/KisiTopik.tsx")), { KOLOM: j(KOL) });
      if (c.expect(r.ok, `the grid could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      const t = tanaman(ctx.repoRoot, "src/components/laporan/KisiTopik.tsx", [["const banyakKenaikan = (k: (typeof ada)[number]) => k.kenaikan?.withheld?.reason === \"definitions\";", "const banyakKenaikan = (k: (typeof ada)[number]) => false;"]]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { KOLOM: j(KOL) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (the cell's branch removed) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("a mixed class's Kenaikan cell says «Lebih dari satu tes», the row says why once, the other class keeps its figure; the plant is seen");
    },
  },
  {
    id: "ARD3-A06",
    run: async (ctx) => {
      const c = new Checks();
      const SEKOLAH = "src/components/laporan/KomposisiSekolah.tsx";
      const SEK_ID = "Lebih dari satu tes. Ada bab di sekolah ini yang diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.";
      const skrip = (path: string) => `${H} const K = ${muat(path)};
process.stdout.write(renderToStaticMarkup(h(K, { entries: JSON.parse(process.env.E), locale: 'id' })));`;
      const naik = { ...dasar, metric_id: "institution.net_gain", label_key: "metrik.kenaikan_institusi.label", withheld: { reason: "definitions", chapters: 1 }, sample: 12, have: 12 };
      const cek = (html: string): string | null => {
        const t = teks(html);
        if (!t.includes(SEK_ID)) return `the school line is not drawn: «${t.slice(0, 300)}»`;
        if (t.includes("Ada bab di kelas ini")) return `the school report draws the CLASS line: «${t.slice(0, 300)}»`;
        return /kurang dari|Sudah \d+ murid|Dihitung dari|poin/.test(t) ? `a count, pairs line or figure is still drawn: «${t.slice(0, 400)}»` : null;
      };
      const r = render(ctx.repoRoot, skrip(SINI(SEKOLAH)), { E: j([naik]) });
      if (c.expect(r.ok, `the school report could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      const t = tanaman(ctx.repoRoot, SEKOLAH, [['e.withheld?.reason === "definitions" ? (', 'false ? (']]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j([naik]) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (the report's branch removed) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("a withheld school Kenaikan draws its label and the school line, no class wording, no count or pairs line; the plant is seen");
    },
  },
  {
    id: "ARD3-A07",
    run: async (ctx) => {
      const c = new Checks();
      const PAIR = "src/components/bukti/PasanganBukti.tsx";
      const skrip = (path: string) => `${H} const K = ${muat(path)};
const p = JSON.parse(process.env.E);
process.stdout.write(renderToStaticMarkup(h(K, { paham: p[0], naik: p[1], minimum: { "class.comprehension": 5, "class.net_gain": 5 }, locale: 'id' })));`;
      const campur = [pemahaman({ reason: "definitions", chapters: 1 }), kenaikan({ reason: "definitions", chapters: 1 })];
      const kurang = (id: string, label: string) => ({ ...dasar, metric_id: id, label_key: label, withheld: undefined, statement_key: "laporan.metrik.belum_cukup_data", have: 4, needed: 5 });
      const tunggal = [{ status: "ok", metric_id: "class.comprehension", label_key: "metrik.pemahaman.label", value: 0.83, sample: 12 },
        { status: "ok", metric_id: "class.net_gain", label_key: "metrik.kenaikan.label", value: 0.12, sample: 12, pairs: 12 }];
      const cekA = (html: string): string | null => {
        const t = teks(html);
        if ((t.match(/Lebih dari satu tes\./g) ?? []).length !== 1) return `the class line is not drawn exactly once: «${t}»`;
        if (!t.includes("Pemahaman") || !t.includes("Kenaikan")) return `a label was lost: «${t}»`;
        return /%|poin|Sekarang \d+|kurang dari|sedikit murid/.test(t) ? `a figure, a count or the too-few words are drawn: «${t}»` : null;
      };
      const ra = render(ctx.repoRoot, skrip(SINI(PAIR)), { E: j(campur) });
      if (c.expect(ra.ok, `the pair could not be rendered: ${ra.err}`)) c.expect(cekA(ra.out) === null, `(a) ${cekA(ra.out)}`);
      const rb = render(ctx.repoRoot, skrip(SINI(PAIR)), { E: j([kurang("class.comprehension", "metrik.pemahaman.label"), kurang("class.net_gain", "metrik.kenaikan.label")]) });
      if (c.expect(rb.ok, `the pair (below the minimum) could not be rendered: ${rb.err}`)) {
        const t = teks(rb.out);
        c.expect(!t.includes("Lebih dari satu tes") && t.includes("Belum cukup data") && t.includes("4 murid"), `(b) a class below the minimum lost its old words: «${t}»`);
      }
      const rc = render(ctx.repoRoot, skrip(SINI(PAIR)), { E: j(tunggal) });
      if (c.expect(rc.ok, `the pair (one test) could not be rendered: ${rc.err}`)) {
        const t = teks(rc.out);
        c.expect(t.includes("83%") && /12/.test(t) && !t.includes("Lebih dari satu tes"), `(c) one-test figures are not drawn as today: «${t}»`);
      }
      const t = tanaman(ctx.repoRoot, PAIR, [['{[paham, naik].some((e) => e?.withheld?.reason === "definitions") ?', '{false ?']]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(campur) });
          c.expect(!p.ok || cekA(p.out) !== null, `the plant (the once-line removed) passes the check: it proves nothing`);
        } finally { t.buang(); }
      }
      return c.verdict("/bukti's pair: a mixed-test class draws its labels and the one class line, no figure and no too-few words; a class below the minimum keeps its old words; one-test figures are as today; the plant is seen");
    },
  },
];
