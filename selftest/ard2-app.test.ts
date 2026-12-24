/**
 * AR-D2 · the page side (ARD2-DESIGN.md §2, §2a, §4, §5 tests 9–11, S7; Daisy's ARD2-KATA.md), red first, EXECUTED:
 * every reader is rendered over an envelope holding a mixed cell, a below-minimum cell and a normal cell, never grepped.
 * A plant is the same component or rule with its AR-D2 change taken out, written to a temporary folder and rendered
 * the same way: the check must fail on it.
 *
 *   ARD2-A01  the cell rule (src/lib/kisi-sel.ts): letters in column order; a mixed cell words only; an unidentified
 *             topic its own row in its own column; the note only on a difference of test or version among FIGURED
 *             cells, never on a withheld cell and never on time; an unknown withholding word never a figure
 *   ARD2-A02  the /pimpinan grid (KisiTopik) rendered: «Lebih dari satu tes», «Tes A · versi 1 · selesai …», the row
 *             note, the reason line, the unidentified row without its code, the date under every figure
 *   ARD2-A03  the teacher's class report (KomposisiKelas): a mixed topic reads Daisy's sentence, never «{n} dari {m}»
 *             nor the dash; the lead's denominators and tail stay true; plant: the unchanged row
 *   ARD2-A04  NilaiLaporan, both envelopes: a mixed row says «Lebih dari satu tes», never «—» nor a figure
 *   ARD2-A05  S7: KomposisiSekolah counts a mixed objective under its own reason, never «kurang dari {m} murid»;
 *             plant: the unchanged count
 *   ARD2-A06  the readers: every file that names either envelope is one examined here (a new one fails)
 *   ARD2-A07  word and source agree: the day is finalized_at's, the word «selesai»; every AR-D2 key has ID and EN
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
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

/** A copy of a source file with its AR-D2 change taken out, in a temporary folder, its imports pointed at the repo. */
function tanaman(root: string, rel: string, ganti: Array<[string, string]>): { path: string; buang: () => void } | string {
  let src = baca(root, rel);
  for (const [a, b] of ganti) {
    if (!src.includes(a)) return `the plant could not be made in ${rel}: «${a.slice(0, 60)}» not found`;
    src = src.split(a).join(b);
  }
  const asal = dirname(join(root, rel));
  src = src.replace(/from "@\//g, `from "${join(root, "src")}/`).replace(/from "\.\//g, `from "${asal}/`);
  const dir = mkdtempSync(join(tmpdir(), "pintar-ard2-tanam-"));
  const path = join(dir, rel.split("/").pop()!);
  // outside the repo's tsconfig the JSX is compiled the classic way, so React is brought into scope
  writeFileSync(path, (rel.endsWith(".tsx") ? `import React from "${join(root, "node_modules", "react", "index.js")}";\n` : "") + src);
  return { path, buang: () => rmSync(dir, { recursive: true, force: true }) };
}

const H = 'const { createElement: h } = await import("react"); const { renderToStaticMarkup } = await import("react-dom/server");';
const muat = (p: string) => `((m) => m.default?.default ?? m.default)(await import("file://" + ${p}))`;
const SINI = (rel: string) => `process.cwd() + "/${rel}"`;

/** A class.topic_mastery element, as migration 20270130110000 gives it. */
type El = Record<string, unknown>;
const el = (o: Partial<El> & { id: string | null; nama: string; code?: string }): El => ({
  objective_id: o.id, code: o.code ?? `K-${o.nama}`, competency: o.nama, title: null, needed: 5,
  mean_score: null, learners: 6, versions: null, definitions: null, first_final: null, last_final: null, test_key: null, withheld: null, ...o,
});
const angka = (id: string | null, nama: string, v: number, test: string, versi: number, dari = "2026-11-02", sampai = dari, code?: string) =>
  el({ id, nama, code, mean_score: v, versions: [versi], definitions: 1, first_final: dari, last_final: sampai, test_key: test });
const campur = (id: string | null, nama: string) => el({ id, nama, versions: [1, 2], definitions: 2, first_final: "2026-11-02", last_final: "2026-11-05", withheld: "definitions" });
const kurang = (id: string | null, nama: string) => el({ id, nama, learners: 4 });
const amplop = (value: El[]) => ({ status: "ok", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", sample: 6, value });

// The grid's fixture: four classes listed 7A, 7B, 7C, 7D
const KOLOM = [
  { id: "7a", nama: "7A", target: 0.7, topik: amplop([
    angka("o1", "Pecahan senilai", 0.9, "T2", 1), angka("o2", "Pecahan campuran", 0.6, "T1", 1, "2026-08-03", "2026-11-12"),
    angka("o3", "Desimal", 0.8, "T1", 1), angka(null, "Topik rahasia", 0.7, "T1", 1, "2026-11-02", "2026-11-02", "RAHASIA-1"), angka("o5", "Lintas tahun", 0.8, "T1", 1, "2025-11-02")]) },
  { id: "7b", nama: "7B", target: 0.7, topik: amplop([
    angka("o1", "Pecahan senilai", 0.5, "T1", 1), campur("o2", "Pecahan campuran"), kurang("o3", "Desimal"),
    angka(null, "Topik rahasia", 0.6, "T1", 1, "2026-11-02", "2026-11-02", "RAHASIA-1"), angka("o5", "Lintas tahun", 0.7, "T1", 1, "2026-11-02")]) },
  { id: "7c", nama: "7C", target: 0.7, topik: amplop([angka("o1", "Pecahan senilai", 0.8, "T2", 1), angka("o3", "Desimal", 0.75, "T1", 2)]) },
  { id: "7d", nama: "7D", target: 0.7, topik: amplop([angka("o2", "Pecahan campuran", 0.65, "T1", 1)]) },
];

/** The pure rule as JSON, from the given module path (the real one, or a plant). */
function aturan(root: string, path: string) {
  const r = render(root, `const m = await import("file://" + process.env.MODUL);
const kolom = JSON.parse(process.env.KOLOM).map((k) => ({ id: k.id, elemen: k.topik.value }));
const rows = m.susunBarisKisi(kolom).map((r) => ({ kunci: r.kunci, nama: r.nama, hanya: r.hanyaKelas, catatan: r.catatan,
  sel: Object.fromEntries([...r.sel].map(([k, s]) => [k, s.jenis === "angka" ? (s.label ? "Tes " + s.label.huruf + "/" + s.label.versi : "angka") + "|" + (m.kalimatSelesai(s.dari, s.sampai, "id", (x) => x === "kisi.tanggal.selesai" ? "selesai {tanggal}" : "selesai {dari} – {sampai}") ?? "tanpa-tanggal") : s.jenis])) }));
const asing = m.selDari({ objective_id: "x", mean_score: 0.5, withheld: "lain" }).jenis;
process.stdout.write(JSON.stringify({ rows, asing, boleh: m.angkaBoleh({ mean_score: 0.5, withheld: "lain" }) }));`, { MODUL: path, KOLOM: j(KOLOM) });
  if (!r.ok) return { err: r.err } as const;
  try { return JSON.parse(r.out) as { rows: Array<{ kunci: string; nama: string | null; hanya: string | null; catatan: boolean; sel: Record<string, string> }>; asing: string; boleh: unknown }; }
  catch { return { err: `not JSON: ${r.out.slice(0, 200)}` } as const; }
}

/** What the rule must give over KOLOM; null when it does, else what is wrong. */
function cekAturan(x: ReturnType<typeof aturan>): string | null {
  if ("err" in x) return `the rule could not run: ${x.err}`;
  const b = (k: string) => x.rows.find((r) => r.kunci === k);
  const salah: string[] = [];
  // o1: three classes, two tests, all version 1: letters in COLUMN order (7A's test is A although 7A has the highest figure)
  const o1 = b("o1");
  if (!o1 || !o1.catatan || !o1.sel["7a"]?.startsWith("Tes A/1|") || !o1.sel["7b"]?.startsWith("Tes B/1|") || !o1.sel["7c"]?.startsWith("Tes A/1|"))
    salah.push(`two tests both version 1: letters in column order and the note (${j(o1)})`);
  // o2: one figured class on one test, one withheld (mixed): no letter, no note; the withheld cell words only; the date a span
  const o2 = b("o2");
  if (!o2 || o2.catatan || o2.sel["7b"] !== "banyak_tes" || o2.sel["7a"] !== "angka|selesai 3 Agu – 12 Nov 2026" || o2.sel["7d"] !== "angka|selesai 2 Nov 2026")
    salah.push(`a withheld cell never counts towards the note, and every figure carries its day(s) (${j(o2)})`);
  // o3: one test, two versions (7C version 2), and a below-minimum cell that is not a row cell: letters and the note
  const o3 = b("o3");
  if (!o3 || !o3.catatan || o3.sel["7b"] !== undefined || !o3.sel["7a"]?.startsWith("Tes A/1|") || !o3.sel["7c"]?.startsWith("Tes A/2|"))
    salah.push(`two versions of one test: letters with versions and the note; a dash contributes nothing (${j(o3)})`);
  // o5: one test and version, a year apart: no note (no time threshold in 4.1)
  const o5 = b("o5");
  if (!o5 || o5.catatan) salah.push(`one test and one version a year apart draw no note (${j(o5)})`);
  // the unidentified topic: one row per class, in that class only, no name; never aligned by its code
  const tak = x.rows.filter((r) => r.hanya !== null);
  if (tak.length !== 2 || tak.some((r) => r.nama !== null || Object.keys(r.sel).length !== 1 || Object.keys(r.sel)[0] !== r.hanya))
    salah.push(`an unidentified topic is its own row in its own class's column, never aligned by its code (${j(tak)})`);
  if (x.asing !== "ditahan" || x.boleh !== null) salah.push(`an unknown withholding word must never be a figure (${x.asing}, ${j(x.boleh)})`);
  return salah.length ? salah.join("; ") : null;
}

export const ard2AppTests: SelfTest[] = [
  {
    id: "ARD2-A01",
    run: async (ctx) => {
      const c = new Checks();
      const asli = cekAturan(aturan(ctx.repoRoot, join(ctx.repoRoot, "src/lib/kisi-sel.ts")));
      c.expect(asli === null, `the cell rule: ${asli}`);
      const plants: Array<[string, Array<[string, string]>]> = [
        ["letters in figure order", [["const tes = [...new Set(angka.map((s) => s.kunciTes ?? \"\"))];", "const tes = [...new Set([...angka].sort((a, b) => a.nilai - b.nilai).map((s) => s.kunciTes ?? \"\"))];"]]],
        ["a mixed cell drawn as a dash", [["  if (banyakTes(e)) return { jenis: \"banyak_tes\" };\n", ""]]],
        ["the note fires on a withheld cell", [["b.catatan = tes.length > 1 || versi.size > 1;", "b.catatan = tes.length > 1 || versi.size > 1 || [...b.sel.values()].some((x) => x.jenis !== \"angka\");"]]],
        ["a time threshold", [["b.catatan = tes.length > 1 || versi.size > 1;", "b.catatan = tes.length > 1 || versi.size > 1 || new Set(angka.map((s) => (s.sampai ?? \"\").slice(0, 4))).size > 1;"]]],
        ["an unidentified topic aligned by its code", [["const kunci = tak ? `?${k.id}:${e.code ?? e.competency ?? \"\"}` : (e.objective_id as string);", "const kunci = tak ? `?${e.code ?? e.competency ?? \"\"}` : (e.objective_id as string);"]]],
        ["no date", [["  if (!dari || !sampai) return null;\n", "  return null;\n"]]],
        ["an unknown word drawn as a figure", [["  if (e.withheld !== null && e.withheld !== undefined) return null;\n", ""], ["  if (e.withheld !== null && e.withheld !== undefined) return { jenis: \"ditahan\" };\n", ""]]],
      ];
      for (const [nama, ganti] of plants) {
        const t = tanaman(ctx.repoRoot, "src/lib/kisi-sel.ts", ganti);
        if (typeof t === "string") { c.expect(false, t); continue; }
        try { c.expect(cekAturan(aturan(ctx.repoRoot, t.path)) !== null, `the plant «${nama}» passes the cell rule's check (it proves nothing)`); }
        finally { t.buang(); }
      }
      return c.verdict(`the cell rule over four classes: letters in column order, a withheld or dash cell never counts, versions letter too, a year apart draws no note, an unidentified topic stays in its own column, an unknown word is never a figure; ${plants.length} plants caught`);
    },
  },
  {
    id: "ARD2-A02",
    run: async (ctx) => {
      const c = new Checks();
      const r = render(ctx.repoRoot, `${H} const K = ${muat(SINI("src/components/laporan/KisiTopik.tsx"))};
process.stdout.write(JSON.stringify(["id", "en"].map((locale) => renderToStaticMarkup(h(K, { kolom: JSON.parse(process.env.KOLOM), locale })))));`, { KOLOM: j(KOLOM) });
      if (!c.expect(r.ok, `the grid could not be rendered: ${r.err}`)) return c.verdict("");
      const [id, en] = JSON.parse(r.out) as string[];
      const tabel = id.slice(0, id.indexOf("</table>")), t = teks(tabel);
      c.expect(/data-kisi-banyak-tes=""><span aria-hidden="true">Lebih dari satu tes<\/span><span class="pin-sr">Lebih dari satu tes\. Tidak ada angka\.<\/span>/.test(tabel),
        "the mixed cell does not read «Lebih dari satu tes», with «Tidak ada angka.» for a screen reader");
      c.expect(t.includes("Tes A · versi 1 · selesai 2 Nov 2026") && t.includes("Tes B · versi 1 · selesai 2 Nov 2026") && t.includes("Tes A · versi 2 · selesai 2 Nov 2026"),
        `the letters and versions are not drawn with the day: «${t.slice(0, 400)}»`);
      c.expect(t.includes("selesai 3 Agu – 12 Nov 2026") && t.includes("selesai 2 Nov 2025"), "a span or a cell of another year is not dated");
      const catatan = (tabel.match(/data-kisi-catatan=""/g) ?? []).length;
      c.expect(catatan === 2 && t.includes("Kelas di baris ini mengerjakan tes yang berbeda, jadi angkanya tidak dibandingkan. Huruf tes hanya berlaku di baris ini."),
        `the not-compared line is drawn ${catatan} times (expected 2: the two-test and the two-version rows)`);
      c.expect((id.match(/data-kisi-banyak-alasan=""/g) ?? []).length === 1 && teks(id).includes("Sel «Lebih dari satu tes» tidak menampilkan angka"), "the reason line is not drawn once");
      const tak = (tabel.match(/<tr data-kisi-tak-tentu="">[\s\S]*?<\/tr>/g) ?? []);
      c.expect(tak.length === 2 && tak.every((x) => x.includes("Topik belum dapat ditentukan") && x.includes("Hasil ini tidak digabung dengan topik lain.")
        && !x.includes("RAHASIA") && !x.includes("Topik rahasia") && (x.match(/<td data-kisi-bukan-kelas=""><\/td>/g) ?? []).length === 3),
        `an unidentified topic is not its own row, in its own column only, without its code or statement: ${tak.map(teks).join(" | ")}`);
      c.expect(!/naik|turun|terbaik|terburuk|peringkat/i.test(teks(id)), "the grid ranks or orders across cells");
      const figur = (tabel.match(/<b>\d/g) ?? []).length, bertanggal = (tabel.match(/data-kisi-keterangan=""/g) ?? []).length;
      c.expect(figur > 0 && figur === bertanggal, `every figure carries its day: ${figur} figures, ${bertanggal} dated`);
      c.expect(teks(en).includes("Test A · version 1 · finished 2 Nov 2026") && teks(en).includes("More than one test") && teks(en).includes("Topic cannot be determined yet"),
        "the English grid lacks its words");
      return c.verdict(`the grid draws «Lebih dari satu tes» with no figure, letters and versions in column order, the day under every figure (${figur}), the note on the two rows that differ, the reason once, and the unidentified topic in its own column without its code`);
    },
  },
  {
    id: "ARD2-A03",
    run: async (ctx) => {
      const c = new Checks();
      const kelas = amplop([angka("o1", "Pecahan senilai", 0.8, "T1", 1), campur("o2", "Pecahan campuran"), kurang("o3", "Desimal")]);
      const skrip = (path: string) => `${H} const K = ${muat(path)};
const p = { locale: 'id', persona: 'educator', jenis: 'LEARNER', namaKelas: 'Kelas 7A', buktiHref: '/b', target: 0.75, titik: null };
process.stdout.write(renderToStaticMarkup(h(K, { ...p, entries: [JSON.parse(process.env.E)] })));`;
      const cek = (html: string): string | null => {
        const t = teks(html);
        const baris = (html.match(/<li[^>]*data-banyak-tes=""[\s\S]*?<\/li>/) ?? [""])[0];
        if (!teks(baris).includes("Pecahan campuran") || !teks(baris).includes("Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung."))
          return `the mixed topic does not read Daisy's sentence: «${t.slice(0, 400)}»`;
        if (/6 murid; perlu 5|—/.test(teks(baris))) return `the mixed topic reads as too few learners or a dash: «${teks(baris)}»`;
        // RESTATED, S2b (Daisy's S2B-KATA-TABEL.md B, Pete's spec row 3): old «Belum cukup data: 4 murid; perlu 5.», new «Belum dapat disimpulkan. Sekarang 4 murid; perlu 5.» (laporan.bab.belum, the educator's own class report keeps its count)
        if (!t.includes("Belum dapat disimpulkan. Sekarang 4 murid; perlu 5.")) return "the below-minimum topic lost its sentence";
        if (!t.includes("80%")) return "the normal topic lost its figure";
        // the lead: one topic has a figure; two are withheld (one for each reason): «2 topik lainnya …»
        if (!t.includes("2 topik lainnya belum dapat ditampilkan, jadi belum diketahui apakah sudah mencapai target.")) return `the lead's tail is not true: «${t.slice(0, 400)}»`;
        return null;
      };
      const r = render(ctx.repoRoot, skrip(SINI("src/components/laporan/KomposisiKelas.tsx")), { E: j(kelas) });
      if (c.expect(r.ok, `the class report could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      const t = tanaman(ctx.repoRoot, "src/components/laporan/KomposisiKelas.tsx", [["if (banyakTes(b)) {", "if (false) {"], ["if (angkaBoleh(b) === null && b.withheld != null) {", "if (false) {"]]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(kelas) });
          c.expect(p.ok && cek(p.out) !== null && teks(p.out).includes("Belum dapat disimpulkan. Sekarang 6 murid; perlu 5."),
            `the unchanged row (a mixed topic as «6 murid; perlu 5») passes the check: ${p.ok ? teks(p.out).slice(0, 200) : p.err}`);
        } finally { t.buang(); }
      }
      return c.verdict("the teacher's report draws a mixed topic as «Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.», keeps «Belum dapat disimpulkan. Sekarang 4 murid; perlu 5.» and the figure, and its tail counts both withheld topics; the unchanged row («6 murid; perlu 5») is caught");
    },
  },
  {
    id: "ARD2-A04",
    run: async (ctx) => {
      const c = new Checks();
      const sekolah = { status: "ok", metric_id: "institution.competency_outcomes", label_key: "metrik.kompetensi.label", sample: 30, value: [
        { objective_id: "o1", competency: "Pecahan senilai", mean_score: 0.7, learners: 30, needed: 10, withheld: null },
        { objective_id: "o2", competency: "Pecahan campuran", mean_score: null, learners: 20, needed: 10, withheld: "definitions" },
        { objective_id: "o3", competency: "Desimal", mean_score: null, learners: 4, needed: 10, withheld: "learners" }] };
      const kelas = amplop([angka("o1", "Pecahan senilai", 0.8, "T1", 1), campur("o2", "Pecahan campuran"), kurang("o3", "Desimal")]);
      const r = render(ctx.repoRoot, `${H} const K = ${muat(SINI("src/components/bukti/NilaiLaporan.tsx"))};
process.stdout.write(JSON.stringify(JSON.parse(process.env.E).map((entry) => renderToStaticMarkup(h(K, { entry, locale: 'id', persona: 'staff' })))));`, { E: j([sekolah, kelas]) });
      if (c.expect(r.ok, `NilaiLaporan could not be rendered: ${r.err}`)) {
        for (const [nama, html] of [["the school envelope", JSON.parse(r.out)[0]], ["the class envelope", JSON.parse(r.out)[1]]] as const) {
          // RESTATED, S2b: the row now also carries data-baris-tujuan (Z-UX's hook); old pattern «<li data-banyak-tes="">», new «<li data-banyak-tes=""[^>]*>»
          const campuran = (html.match(/<li data-banyak-tes=""[^>]*>[\s\S]*?<\/li>/) ?? [""])[0];
          c.expect(teks(campuran) === "Pecahan campuran Lebih dari satu tes", `${nama}: the mixed row reads «${teks(campuran)}», not «Lebih dari satu tes»`);
          // RESTATED, S2b (Pete's spec row 2): a leader (persona staff, as rendered here) reads a below-minimum row as its name and the one phrase, never a dash with its learners. Old: «Desimal — 4» (a dash and the count)
          c.expect(teks(html).includes("Desimal. Belum dapat disimpulkan.") && !/Desimal\s*—/.test(teks(html)), `${nama}: the below-minimum row is not the name and the one phrase: «${teks(html)}»`);
          c.expect(/Pecahan senilai (70|80)%/.test(teks(html)), `${nama}: the normal row lost its figure`);
        }
      }
      return c.verdict("NilaiLaporan draws a mixed row in either envelope as «Lebih dari satu tes», never «—» or a figure; the below-minimum row keeps its dash and the normal row its figure");
    },
  },
  {
    id: "ARD2-A05",
    run: async (ctx) => {
      const c = new Checks();
      const komp = { status: "ok", metric_id: "institution.competency_outcomes", label_key: "metrik.kompetensi.label", sample: 30, value: [
        { objective_id: "o1", competency: "Pecahan senilai.", title: null, mean_score: 0.7, learners: 30, needed: 10, withheld: null },
        { objective_id: "o2", competency: "Pecahan campuran.", title: null, mean_score: null, learners: 20, needed: 10, withheld: "definitions" },
        { objective_id: "o3", competency: "Desimal.", title: null, mean_score: null, learners: 4, needed: 10, withheld: "learners" }] };
      const skrip = (path: string) => `${H} const K = ${muat(path)};
process.stdout.write(JSON.stringify(["id", "en"].map((locale) => renderToStaticMarkup(h(K, { entries: [JSON.parse(process.env.E)], locale })))));`;
      const cek = (out: string): string | null => {
        const [id, en] = (JSON.parse(out) as string[]).map(teks);
        if (!id.includes("1 tujuan pembelajaran lain belum ditampilkan karena diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.")) return `the mixed objective is not counted under its own reason: «${id.slice(0, 500)}»`;
        // RESTATED, S2b (Pete's spec row 3, Daisy's section C): old «1 tujuan pembelajaran lain … kurang dari 10 murid» (the small objective's own cause line) and the
        // check that the mixed objective is not counted under it; new: the leader reads the ONE block sentence, once, naming no cause; the more-than-one-test line keeps its own
        const BLOK = "Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.";
        if (id.split(BLOK).length !== 2) return `the below-minimum objective is not covered by the one block sentence (once): «${id.slice(0, 500)}»`;
        if (/kurang dari 10 murid|di salah satu kelas|pindah kelas/.test(id)) return "the school summary still names a cause for a withheld objective";
        if (!en.includes("1 more learning objective is not shown because it was tested with more than one test")) return "the English count lacks its reason";
        if (id.includes("Pecahan campuran")) return "the mixed objective is drawn as a row";
        return null;
      };
      const r = render(ctx.repoRoot, skrip(SINI("src/components/laporan/KomposisiSekolah.tsx")), { E: j(komp) });
      if (c.expect(r.ok, `the school composition could not be rendered: ${r.err}`)) c.expect(cek(r.out) === null, `${cek(r.out)}`);
      // RESTATED, S2b: the plants moved with the code. Old plant 2 removed «definitions» from the array of causes (that array is gone: the causes collapse to one sentence);
      // new plant 2 drops the mixed objective's own count. Old plant 1 (the mixed objective counted under «too few») is no longer visible on this data, because the block
      // sentence carries no count: it is caught by the second case below (only a mixed objective withheld: the block sentence must NOT appear)
      const t = tanaman(ctx.repoRoot, "src/components/laporan/KomposisiSekolah.tsx", [
        ['const nUji = tertahanKarena("definitions");', "const nUji = 0;"]]);
      if (typeof t === "string") c.expect(false, t);
      else {
        try {
          const p = render(ctx.repoRoot, skrip(`"${t.path}"`), { E: j(komp) });
          c.expect(p.ok && cek(p.out) !== null, `the unchanged count (a mixed objective not counted under its own reason) passes the check: ${p.ok ? "" : p.err}`);
        } finally { t.buang(); }
      }
      // S2b: a school whose only withheld objective is a mixed one (more than one test) raises no block sentence: that sentence is for a person or group cause
      const murni = { ...komp, value: [komp.value[0], komp.value[1]] };
      const BLOK2 = "Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.";
      const cekMurni = (out: string): string | null => { const [id] = (JSON.parse(out) as string[]).map(teks);
        if (id.includes(BLOK2)) return "a mixed objective alone raised the person-or-group block sentence";
        if (!id.includes("1 tujuan pembelajaran lain belum ditampilkan karena diuji dengan lebih dari satu tes")) return "a mixed objective alone lost its own line";
        return null; };
      const rm = render(ctx.repoRoot, skrip(SINI("src/components/laporan/KomposisiSekolah.tsx")), { E: j(murni) });
      c.expect(rm.ok && cekMurni(rm.out) === null, `${rm.ok ? cekMurni(rm.out) : rm.err}`);
      const t2 = tanaman(ctx.repoRoot, "src/components/laporan/KomposisiSekolah.tsx", [
        [' && d.withheld !== "definitions" : d.withheld === alasan', " : d.withheld === alasan"]]);
      if (typeof t2 === "string") c.expect(false, t2);
      else {
        try {
          const pm = render(ctx.repoRoot, skrip(`"${t2.path}"`), { E: j(murni) });
          c.expect(pm.ok && cekMurni(pm.out) !== null, `the plant (a mixed objective counted under the person cause) passes the check: ${pm.ok ? "" : pm.err}`);
        } finally { t2.buang(); }
      }
      return c.verdict("the school composition counts a mixed objective under its own reason («… diuji dengan lebih dari satu tes …», in both languages), the small one under «kurang dari 10 murid», and draws neither as a row; the unchanged count is caught");
    },
  },
  {
    id: "ARD2-A06",
    run: async (ctx) => {
      const c = new Checks();
      // §2: the readers of class.topic_mastery and institution.competency_outcomes, each examined for AR-D2 (rendered in
      // A02–A05, or said why not). A new reader fails here until it is examined.
      const DIPERIKSA: Record<string, string> = {
        "src/components/laporan/KisiTopik.tsx": "rendered, ARD2-A02",
        "src/components/laporan/KomposisiKelas.tsx": "rendered, ARD2-A03",
        "src/components/laporan/KomposisiSekolah.tsx": "rendered, ARD2-A05",
        "src/components/bukti/BarisKesiapan.tsx": "draws only a figure it is given: the evidence page passes only angkaBoleh's figures",
        "src/app/mengajar/[kelas]/bukti/page.tsx": "a server page: its figures through angkaBoleh, a mixed part its own line (source read below)",
        "src/lib/pimpinan.ts": "fetches the envelope and hands it to KisiTopik and NilaiLaporan; draws nothing",
        "src/lib/pengajar.ts": "lists the metric id for a template; draws no figure",
        "src/lib/nilai-metrik.ts": "formats one number it is given; draws no row",
        "src/components/bukti/muncul.ts": "reads the envelope-level withheld object, not an element's",
        "src/lib/kisi-sel.ts": "the cell rule itself, ARD2-A01",
      };
      const ada: string[] = [];
      const jalan = (d: string) => {
        for (const n of readdirSync(join(ctx.repoRoot, d))) {
          const p = join(d, n);
          if (statSync(join(ctx.repoRoot, p)).isDirectory()) { if (n !== "node_modules") jalan(p); continue; }
          if (/\.(tsx?|mjs|js)$/.test(n) && /topic_mastery|competency_outcomes/.test(baca(ctx.repoRoot, p))) ada.push(relative(ctx.repoRoot, join(ctx.repoRoot, p)));
        }
      };
      for (const d of ["src", "scripts", "audit", "supabase/functions"]) { try { jalan(d); } catch { /* absent */ } }
      const baru = ada.filter((p) => !(p in DIPERIKSA));
      c.expect(baru.length === 0, `a reader of the envelope not examined for AR-D2: ${baru.join(", ")}`);
      const hal = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/bukti/page.tsx");
      c.expect(/const bagian = semuaBagian\.filter\(\(b\) => angkaBoleh\(b\) !== null\);/.test(hal) && /bagianBanyakTes\.map/.test(hal) && /mengajar\.bukti\.bagian_banyak_tes/.test(hal) && !/laporan\.bab\.beberapa_tes/.test(hal)
        && /const bagianTertahan = semuaBagian\.filter\(\(b\) => angkaBoleh\(b\) === null && b\.withheld == null\);/.test(hal),
        "the evidence page does not take its figures through angkaBoleh, or counts a mixed part as too few");
      return c.verdict(`${ada.length} files name the envelopes, each examined: ${ada.join(", ")}`);
    },
  },
  {
    id: "ARD2-A07",
    run: async (ctx) => {
      const c = new Checks();
      // Daisy (ARD2-KATA): the word is «selesai» BECAUSE the day is finalized_at; if the source ever becomes submitted_at,
      // the word becomes «dikerjakan» in the same commit. This pins both ends.
      const mig = baca(ctx.repoRoot, "supabase/migrations/20270130110000_a_class_figure_says_which_test_and_when_it_was_earned.sql");
      c.expect(/min\(\(\(t\.fin AT TIME ZONE 'Asia\/Jakarta'::text\)\)::date\) AS first_final/.test(mig) && /c\.finalized_at AS fin/.test(mig) && !/submitted_at AS fin/.test(mig),
        "the day is not finalized_at's local day in the migration");
      const hle = baca(ctx.repoRoot, "src/lib/hle.ts");
      c.expect(/"kisi\.tanggal\.selesai": \{ default: "selesai \{tanggal\}", en: "finished \{tanggal\}" \}/.test(hle), "the date word is not «selesai» / «finished»");
      const kunci = ["kisi.tes.banyak", "kisi.tes.banyak_alasan", "kisi.tes.banyak_sr", "kisi.tanggal.selesai", "kisi.tanggal.selesai_rentang", "kisi.tes.label", "kisi.tes.catatan",
        "kisi.topik.belum_ditentukan", "kisi.topik.belum_ditentukan_dasar", "laporan.bab.beberapa_tes", "mengajar.bukti.bagian_banyak_tes", "laporan.sekolah.ranah_tertahan.uji.satu",
        "laporan.sekolah.ranah_tertahan.uji.banyak", "laporan.sekolah.ranah_tertahan_semua.uji.satu", "laporan.sekolah.ranah_tertahan_semua.uji.banyak"];
      const tanpa = kunci.filter((k) => !new RegExp(`"${k.replace(/\./g, "\\.")}": \\{ default: "[^"]+", en: "[^"]+" \\}`).test(hle));
      c.expect(tanpa.length === 0, `AR-D2 keys without both an ID and an EN string: ${tanpa.join(", ")}`);
      return c.verdict(`the day is finalized_at's (Asia/Jakarta) and its word «selesai» / «finished»; all ${kunci.length} AR-D2 keys carry ID and EN`);
    },
  },
];
