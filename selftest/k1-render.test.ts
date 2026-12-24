/**
 * AR-79 · K1 · WHAT A LEARNER'S SCREEN SAYS, RENDERED (K1-STEP0-MAP §6, K1-2: «an SD learner's page has no «Anda» and carries «kamu»; a neutral learner's page is unchanged;
 * the English is unchanged»). Three real components of the learner's results and reading map are rendered to markup with and without the stage:
 * the certified result (HasilBersertifikasi), the set-aside result (HasilTanpaPutusan) and the reading map (PetaBacaan).
 *
 *   K1-R01  with stage SD the Indonesian text has no «Anda» and says «-mu»/«kamu»; with no stage it still says «Anda» and no «kamu»/«-mu» register; the English of the two renders
 *           is byte-identical; the same markup (apart from the words) comes out either way (the tags are equal once the text is removed). Plants: a render that still says «Anda»
 *           under SD, one that says «kamu» with no stage, English that differs, a neutral render that lost its «Anda», and a tag that changed.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

function render(root: string, berkas: string, props: Record<string, unknown>): { ok: boolean; html: string; err: string } {
  const skrip = `const { createElement: h } = await import("react");const { renderToStaticMarkup } = await import("react-dom/server");`
    + `const m = await import("file://" + process.cwd() + "/${berkas}");const K = m.default?.default ?? m.default;process.stdout.write(renderToStaticMarkup(h(K, JSON.parse(process.env.PROPS))));`;
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e", `(async () => {${skrip}})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: root, encoding: "utf8", env: { ...process.env, PROPS: JSON.stringify(props) } });
  return { ok: anak.status === 0, html: anak.stdout, err: (anak.stderr || "").split("\n").slice(0, 2).join(" ") };
}
const teks = (x: string) => x.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** the markup with its text taken out: the tags and attributes only */
const kerangka = (x: string) => x.replace(/>[^<]*</g, "><");

export interface Hasil { netralId: string; sdId: string; netralEn: string; sdEn: string; kerangkaNetral: string; kerangkaSd: string }
export function periksaRender(r: Hasil): string[] {
  const salah: string[] = [];
  if (/\bAnda\b/.test(r.sdId)) salah.push("the SD render still says «Anda»");
  if (!/\bkamu\b|\b\w{3,}mu\b/i.test(r.sdId)) salah.push("the SD render carries no «kamu» or «-mu»");
  if (!/\bAnda\b/.test(r.netralId)) salah.push("the neutral render lost its «Anda»");
  if (/\bkamu\b/i.test(r.netralId)) salah.push("the neutral render says «kamu»");
  if (r.netralEn !== r.sdEn) salah.push("the English differs between the SD and the neutral render");
  if (r.kerangkaNetral !== r.kerangkaSd) salah.push("the markup differs between the SD and the neutral render, apart from the words");
  return salah;
}

const KOMPONEN: Array<{ nama: string; berkas: string; props: Record<string, unknown> }> = [
  { nama: "HasilBersertifikasi", berkas: "src/components/siklus/HasilBersertifikasi.tsx", props: {
    outcome: { diagnostik: false, lulus: true, penguasaan: 0.83, ambang: 0.75, gerbang_keselamatan: true, bersertifikasi: true, ringkasan: { correct: 5, item_total: 6 },
      per_domain: { "CDK8-1": {}, "CDK8-3": {} }, tujuan_ulang: ["CDK8-3"], tujuan_gerbang_kode: [], percobaan_ke: 1 },
    peta: [{ kode: "CDK8-3", pernyataan: "Menjelaskan tanda bahaya", pelajaran: "Pelajaran 3" }], pelajaran: [{ lesson_id: "l3", judul: "Pelajaran 3" }], tugas: "t1", dihitungUlang: false } },
  { nama: "HasilTanpaPutusan", berkas: "src/components/siklus/HasilTanpaPutusan.tsx", props: { keadaan: "TIDAK_DIHITUNG", percobaanKe: 1 } },
  { nama: "PetaBacaan", berkas: "src/components/siklus/PetaBacaan.tsx", props: {
    kartu: [{ kode: "A1", pernyataan: "Menjelaskan", tingkat: "WAJIB", alasan: "Karena", pelajaran: null }, { kode: "A2", pernyataan: "Lain", tingkat: "KUAT", alasan: "x" }] } },
];

export const k1RenderTests: SelfTest[] = [
  {
    id: "K1-R01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let contoh: Hasil | null = null;
      for (const k of KOMPONEN) {
        const r = (locale: string, stage?: string) => render(repoRoot, k.berkas, { ...k.props, locale, ...(stage ? { stage } : {}) });
        const a = r("id"), b = r("id", "SD"), d = r("en"), e = r("en", "SD");
        if (!c.expect(a.ok && b.ok && d.ok && e.ok, `${k.nama} could not be rendered: ${a.err || b.err || d.err || e.err}`)) continue;
        const hasil: Hasil = { netralId: teks(a.html), sdId: teks(b.html), netralEn: teks(d.html), sdEn: teks(e.html), kerangkaNetral: kerangka(a.html), kerangkaSd: kerangka(b.html) };
        const salah = periksaRender(hasil);
        c.expect(salah.length === 0, `${k.nama}: ${salah.join("; ")}`);
        if (k.nama === "HasilBersertifikasi") contoh = hasil;
      }
      if (!contoh) return c.verdict("");
      const tanam: Array<[string, Hasil]> = [
        ["a render that still says «Anda» under SD", { ...contoh, sdId: `${contoh.sdId} guru Anda` }],
        ["a render that says «kamu» with no stage", { ...contoh, netralId: `${contoh.netralId} kamu boleh` }],
        ["English that differs", { ...contoh, sdEn: `${contoh.sdEn} you` }],
        ["a neutral render that lost its «Anda»", { ...contoh, netralId: contoh.netralId.replace(/\bAnda\b/g, "") }],
        ["a tag that changed", { ...contoh, kerangkaSd: `${contoh.kerangkaSd}<b>` }],
        ["an SD render with no «kamu» or «-mu»", { ...contoh, sdId: contoh.sdId.replace(/\b\w{3,}mu\b|\bkamu\b/gi, "itu") }],
      ];
      for (const [kata, h] of tanam) c.expect(periksaRender(h).length > 0, `plant not caught: ${kata}`);
      return c.verdict("rendered to markup, the certified result, the set-aside result and the reading map say «kamu»/«-mu» and no «Anda» in Indonesian under stage SD, and keep «Anda» with no stage; the English is byte-identical and the markup is the same apart from the words; six plants (a render that says «Anda» under SD, «kamu» with no stage, English that differs, a neutral render that lost its «Anda», a changed tag, an SD render with no «kamu») each turn it red");
    },
  },
];
