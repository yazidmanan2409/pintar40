/**
 * AR-D3 · the page side (migration 20270130120000), red first, EXECUTED: the components are rendered over the envelopes
 * the calculators now give, never grepped. A plant is the same component with its AR-D3 change taken out, written to a
 * temporary folder and rendered the same way: the check must fail on it.
 *
 *   ARD3-A01  a figure withheld for more than one test (Pemahaman, Kenaikan) says so on its card, never «a part taken by few
 *             students», never a count of learners; a 'subgroup' figure still says what it said; plant: the card's branch removed
 *   ARD3-A02  the teacher's class report: a mixed chapter row says «Lebih dari satu tes», never the dash-and-count of
 *             «not yet enough»; the other chapter keeps its figure; plant: the row's branch removed
 *   ARD3-A03  the new key has Indonesian and English text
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
process.stdout.write(JSON.stringify(JSON.parse(process.env.E).map((e) => renderToStaticMarkup(h(K, { entry: e, locale: 'id' })))));`;
      const E = [pemahaman({ reason: "definitions", chapters: 1 }), kenaikan({ reason: "definitions", chapters: 2 }), pemahaman({ reason: "subgroup", needed: 5, chapters: 2 })];
      const cek = (out: string): string | null => {
        let x: string[] = [];
        try { x = JSON.parse(out).map(teks); } catch { return `unreadable: ${out.slice(0, 200)}`; }
        for (const i of [0, 1]) {
          if (!x[i].includes("Lebih dari satu tes.")) return `card ${i} does not say «more than one test»: «${x[i]}»`;
          if (/kurang dari|Sudah \d+ murid|Sekarang \d+|dikerjakan sedikit murid/.test(x[i])) return `card ${i} reads as a small part or a count: «${x[i]}»`;
        }
        return x[2].includes("Sudah 5 murid mengerjakan Uji Penguasaan; ada bab yang baru dikerjakan kurang dari 5 murid.") && !x[2].includes("Lebih dari satu tes")
          ? null : `the subgroup card changed: «${x[2]}»`;
      };
      const r = render(ctx.repoRoot, skrip(SINI(KARTU)), { E: j(E) });
      if (c.expect(r.ok, `the card could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      const t = tanaman(ctx.repoRoot, KARTU, [['banyakTes ? "laporan.metrik.beberapa_tes" : ', ""]]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(E) });
          c.expect(!p.ok || cek(p.out) !== null, `the plant (the card's branch removed) passes the check: it proves nothing`);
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
        if (!baris[1].includes("Desimal Campuran") || !baris[1].includes("Lebih dari satu tes")) return `the mixed chapter does not say «more than one test»: «${baris[1]}»`;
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
      const m = src.match(/"laporan\.metrik\.beberapa_tes": \{ default: "([^"]+)", en: "([^"]+)" \}/);
      c.expect(!!m && m[1].length > 20 && m[2].length > 20, "laporan.metrik.beberapa_tes has no Indonesian and English text");
      c.expect(!!m && m[1].includes("Lebih dari satu tes") && m[2].includes("More than one test"), "the key does not use the AR-D2 words «Lebih dari satu tes» / «More than one test»");
      return c.verdict("the AR-D3 key has Indonesian and English text, in AR-D2's words");
    },
  },
];
