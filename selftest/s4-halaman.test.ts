/**
 * PINTAR 4.1 · THE LAST PAGE CORRECTIONS (rows run together, the design rules' breaches, the tip after the tour, a few words). Each test names what a reader meets.
 * The components are rendered in a child process from the REAL files with the real words; the stylesheet rules are read from the real stylesheets.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { format, t, type HleEvent } from "../src/lib/hle";
import { batasDalamKata } from "../src/lib/aturan-asesmen";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, ...p: string[]) => readFileSync(join(root, ...p), "utf8");
const tanpaKomentar = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const gaya = (root: string) => tanpaKomentar(baca(root, "src", "app", "globals.css") + "\n" + baca(root, "src", "app", "experience.css"));

/** every `.tsx` file under src, as repository paths */
function halaman(root: string, dir = "src"): string[] {
  return readdirSync(join(root, dir)).flatMap((n) => {
    const p = `${dir}/${n}`;
    if (statSync(join(root, p)).isDirectory()) return halaman(root, p);
    return p.endsWith(".tsx") ? [p] : [];
  });
}

/** the style rules, each with the @-blocks it stands in ("" at top level) */
export function aturan(css: string): Array<{ dalam: string; pilih: string[]; isi: string }> {
  const hasil: Array<{ dalam: string; pilih: string[]; isi: string }> = [];
  const tumpuk: string[] = [];
  let awal = 0;
  for (let i = 0; i < css.length; i += 1) {
    if (css[i] === "{") {
      const kepala = css.slice(awal, i).trim().split(";").pop()!.trim();
      if (/^@(media|supports|layer|theme|keyframes|container)\b/.test(kepala)) tumpuk.push(kepala);
      else {
        const tutup = css.indexOf("}", i);
        const pilih: string[] = [];
        let dalamKurung = 0;
        let dari = 0;
        for (let j = 0; j <= kepala.length; j += 1) {
          if (kepala[j] === "(") dalamKurung += 1;
          else if (kepala[j] === ")") dalamKurung -= 1;
          else if (j === kepala.length || (kepala[j] === "," && dalamKurung === 0)) { pilih.push(kepala.slice(dari, j).trim().replace(/\s+/g, " ")); dari = j + 1; }
        }
        hasil.push({ dalam: tumpuk.join(" "), pilih, isi: css.slice(i + 1, tutup) });
        i = tutup;
      }
      awal = i + 1;
    } else if (css[i] === "}") { tumpuk.pop(); awal = i + 1; }
  }
  return hasil;
}

/** is there a rule for exactly this selector, in exactly this @-context ("" = always), that says this? */
function ada(css: string, pilih: string, isi: RegExp, dalam: RegExp = /^$/): boolean {
  return aturan(css).some((a) => dalam.test(a.dalam) && a.pilih.includes(pilih) && isi.test(a.isi));
}

/** WCAG contrast of two colour tokens, as globals.css states them */
function kontras(globals: string, a: string, b: string): number {
  const terang = (nama: string) => {
    const hex = new RegExp(`${nama}:\\s*#([0-9A-Fa-f]{6})`).exec(globals)?.[1];
    if (!hex) return Number.NaN;
    const [r, g, bl] = [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [terang(a), terang(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const TINGGI = /(^|;)\s*min-height:\s*var\(--control-md\)/;
const LEBAR = /(^|;)\s*min-width:\s*var\(--control-md\)/;

/**
 * The warm colour means «di bawah target» only (DC-16). Every place in the stylesheets that draws it is named here, and every place a page asks for it.
 * A place in the second group of each list is not a report's figure (a state that waits, a warning, a form error): left as it was, outside this row.
 */
export const HANGAT_GAYA: readonly string[] = [
  // below a target
  ".pin-lk", ".pin-lk-baris li[data-bawah] .pin-lk-isi", ".pin-lk-baris li[data-bawah] .pin-lk-nilai", ".pin-lk-sel[data-bawah] b", ".pin-lk-sel[data-bawah] .pin-lk-mini i",
  // not a report's figure
  ".pin-pill.pin-attention", ".pin-banner.pin-attention > .pin-ikon", ".pin-banner.pin-attention", ".pin-perhatian", ".pin-num-btn.pin-flag", ".pin-luring",
  ".pin-disc-attention", ".pin-kp.pin-attention", ".pin-data-periksa", ".pin-ub-soal[aria-invalid=\"true\"]", ".pin-ub-pasti", ".pin-akt-periksa", ".pin-jaga",
  ".pin-jaga-ikon", ".pin-perhatian > .pin-perhatian-ikon", ":root", "@theme inline",
];
/** file → how often it may ask for the warm colour (a class or the «below» mark) */
export const HANGAT_HALAMAN: Readonly<Record<string, number>> = {
  // below a target (in KomposisiMurid only the chapter row, and only where it has a target and is below it)
  "src/components/laporan/KomposisiMurid.tsx": 5,
  "src/components/laporan/KomposisiKelas.tsx": 3,
  "src/components/laporan/KisiTopik.tsx": 1,
  // the result and next-step pages' own box (C-01)
  "src/app/belajar/[tugas]/hasil/page.tsx": 3,
  "src/app/belajar/[tugas]/lanjut/page.tsx": 1,
  // not a report's figure
  "src/components/siklus/HasilBersertifikasi.tsx": 1,
  "src/components/konfigurasi/KartuKesehatan.tsx": 1,
  "src/app/mengajar/page.tsx": 1,
  "src/app/konfigurasi/page.tsx": 4,
  "src/app/konfigurasi/catatan-masuk/page.tsx": 2,
  "src/app/studio/integritas/page.tsx": 1,
  "src/app/studio/page.tsx": 1,
};
const ASK_HANGAT = /pin-attention|pin-lk-bawah|data-bawah|status-attention|(?:text|bg|border)-attention/g;

export function hangatGaya(css: string): string[] {
  return aturan(css).filter((a) => /var\(--status-attention|var\(--lk-bawah|--color-attention/.test(a.isi))
    .flatMap((a) => (/^@theme/.test(a.dalam) ? ["@theme inline"] : a.pilih));
}
export function hangatLebih(minta: ReadonlyMap<string, number>): string[] {
  return [...minta].filter(([f, n]) => n > (HANGAT_HALAMAN[f] ?? 0)).map(([f, n]) => `${f} (${n}, named ${HANGAT_HALAMAN[f] ?? 0})`);
}

/** the parts a row-link's text is written in: the class of each element a page hands to <BarisTautan> (or to the `isi` it hands over) */
/** a component's static markup for each set of props, drawn in a child process (JSX needs its own loader) */
export function gambar(repoRoot: string, berkas: string, props: object[]): string[] {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    '  const m = await import("file://" + process.cwd() + "/" + process.env.BERKAS);' +
    "  const K = m.default?.default ?? m.default;" +
    "  process.stdout.write(JSON.stringify(JSON.parse(process.env.PROPS).map((p) => renderToStaticMarkup(h(K, p)))));" +
    "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"],
  { cwd: repoRoot, encoding: "utf8", env: { ...process.env, BERKAS: berkas, PROPS: JSON.stringify(props) } });
  return anak.status === 0 ? (JSON.parse(anak.stdout) as string[]) : [`could not be drawn: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`];
}

/** what the stylesheets declare for a class on its own, outside any @-rule, later rules winning */
export function dinyatakan(css: string, kelas: string): Record<string, string> {
  const hasil: Record<string, string> = {};
  for (const a of aturan(css)) if (a.dalam === "" && a.pilih.includes(kelas)) for (const d of a.isi.split(";")) {
    const [sifat, ...nilai] = d.split(":");
    if (nilai.length) hasil[sifat!.trim()] = nilai.join(":").trim();
  }
  return hasil;
}

export function bagianBaris(sumber: string): string[][] {
  const isi = [
    ...[...sumber.matchAll(/<BarisTautan\b[^>]*>([\s\S]*?)<\/BarisTautan>/g)].map((m) => m[1]!),
    ...(/<BarisTautan\b[^>]*>\{isi\}<\/BarisTautan>/.test(sumber) ? [...sumber.matchAll(/const isi = \(\s*<>([\s\S]*?)<\/>\s*\);/g)].map((m) => m[1]!) : []),
  ];
  // the outer elements only: a part's own children (the facts of a meta line) belong to the part
  return isi.map((x) => {
    const hasil: string[] = [];
    let dalam = 0;
    for (const m of x.matchAll(/<(\/?)(span|div|p)\b([^>]*?)(\/?)>/g)) {
      if (m[1]) { dalam -= 1; continue; }
      if (dalam === 0) hasil.push(/className=(?:"([^" ]+)|\{`([^` $]+))/.exec(m[3]!)?.slice(1).find(Boolean) ?? "?");
      if (!m[4]) dalam += 1;
    }
    return hasil;
  });
}

/** does the stylesheet give this part of a row-link its own line, whatever page draws the row? */
export function barisSendiri(css: string, kelas: string): boolean {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(([, pilih, isi]) =>
    pilih!.split(",").some((x) => x.trim() === `.pin-baris-tautan-isi > .${kelas}`) && /(^|;)\s*display:\s*(block|flex)\s*(;|$)/.test(isi!));
}

export const s4HalamanTests: SelfTest[] = [
  {
    id: "S4H-A01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      const bagian = new Map<string, string>();
      const baris: Array<[string, string[]]> = halaman(repoRoot).flatMap((f) => bagianBaris(tanpaKomentar(baca(repoRoot, f))).map((b): [string, string[]] => [f, b]));
      for (const [f, b] of baris) for (const k of b) if (!bagian.has(k)) bagian.set(k, f);
      for (const perlu of ["pin-title", "pin-rowmeta", "pin-pill", "pin-asal", "pin-ml", "pin-mm", "pin-eyebrow"]) {
        c.expect(bagian.has(perlu), `the reading of the pages no longer finds the row part ${perlu}, so this test proves nothing about it`);
      }
      // the status badge is the pill's own to draw: it takes its line because what it follows is a line of its own
      for (const [k, f] of bagian) if (k !== "pin-pill") c.expect(barisSendiri(css, k), `a row part .${k} (${f}) has no line of its own in the shared row link: it runs into the part before it`);
      for (const [f, b] of baris) {
        // a row's two badges are the two branches of one choice, so the part before a badge is the last one that is not a badge
        b.forEach((k, i) => { if (k === "pin-pill") c.expect(barisSendiri(css, b.slice(0, i).reverse().find((x) => x !== "pin-pill") ?? ""), `${f}: a row's status badge follows something that is not on its own line`); });
      }
      c.expect(!/\[data-baris-susun\]/.test(css), "a row's stacking still waits for a page to ask for it");
      c.expect(!barisSendiri(css.replace(".pin-baris-tautan-isi > .pin-title", ".x > .pin-title"), "pin-title"), "plant not caught: the title's own line removed");
      c.expect(!barisSendiri("[data-x] .pin-baris-tautan-isi > .pin-title { display: block; }", "pin-title"), "plant not caught: stacking only where a page asks");
      return c.verdict("every part a page hands to the row link (title, eyebrow, meta line, source line, status, the job's two lines) has its own line by the shared stylesheet, for every page: rows no longer run together on screen or in the accessible name");
    },
  },
  {
    id: "S4H-B01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      const kode = (f: string) => tanpaKomentar(baca(repoRoot, f));
      // DC-05, DC-06, DC-07, DC-08: each small control is corrected at its own one rule
      for (const [pilih, aturanNya] of [[".pin-kaki a", TINGGI], [".pin-back", LEBAR], [".pin-tautan", LEBAR], ["summary", TINGGI], ["a.pin-studio-tautan", TINGGI],
        [".pin-tabel-nama a", TINGGI], [".pin-koleksi-tumpuk-judul a", TINGGI], [":where(.pin-list > li > a:not([class]))", TINGGI], ["a.pin-sendiri", TINGGI], [".pin-keadaan-siapa a", TINGGI]] as const) {
        c.expect(ada(css, pilih, aturanNya), `${pilih}: no 44 px rule`);
      }
      for (const pilih of [".pin-kaki a", ".pin-back", "a.pin-studio-tautan", "a.pin-sendiri", ".pin-keadaan-siapa a", ".pin-tabel-nama a", ".pin-koleksi-tumpuk-judul a"]) {
        c.expect(ada(css, pilih, /display:\s*(inline-flex|flex)/), `${pilih}: its box does not take the height (an inline link ignores min-height)`);
      }
      c.expect(ada(css, "a.pin-sendiri", /text-decoration:\s*underline/) && ada(css, ".pin-kaki a", /text-decoration:\s*underline/), "a link that stands alone lost its underline");
      // DC-08: the class at each caller
      const murid = kode("src/components/laporan/KomposisiMurid.tsx");
      c.expect(/<Link className="pin-sendiri" href=\{`\/belajar\/\$\{b\.tugas\}\/hasil`\}>/.test(murid) && /<Link className="pin-sendiri" href="\/belajar\/sertifikat">/.test(murid),
        "the learner report's two links are not standalone targets");
      c.expect(/<a className="pin-sendiri" href=\{buktiHref\}>/.test(kode("src/components/laporan/KomposisiKelas.tsx")), "the class report's next step is not a standalone target");
      c.expect(/const tautanTempat = "pin-sendiri [^"]*underline/.test(kode("src/app/konfigurasi/page.tsx")), "Konfigurasi's standalone links are not targets");
      c.expect(/className="pin-keadaan-siapa"/.test(kode("src/components/bukti/KeadaanHariIni.tsx")), "the evidence page's links are no longer in the block the rule names");
      // DC-07: the send button is a button
      for (const f of ["src/app/mengajar/[kelas]/soal/page.tsx", "src/app/pimpinan/[simpul]/soal/page.tsx"]) {
        c.expect(/<TombolKirim sibuk=\{s\("tombol\.memproses"\)\} className="pin-btn">\{s\("mengajar\.kunci\.lapor\.kirim"\)\}/.test(kode(f)), `${f}: «Kirim ke Admin sekolah» is bare text`);
      }
      // DC-28: a row the list clips draws its ring inside
      c.expect(ada(css, ".pin-list a:focus-visible", /outline-offset:\s*-\d+px/), "a row in a list draws its focus ring outside, where the list cuts it");
      c.expect(!ada(css.replace("a.pin-sendiri,", "a.x,"), "a.pin-sendiri", TINGGI), "plant not caught: the standalone link's rule removed");
      return c.verdict("footer links, names in tables, unit links, the back link, short row actions, disclosures, Studio's text links and links standing alone are 44 px by one rule each; the send button is a button; a list row's focus ring is inside it");
    },
  },
  {
    id: "S4H-B02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      // DC-09: «Langsung ke isi» clears the header
      c.expect(ada(css, "#isi", /scroll-margin-top:\s*calc\(var\(--shell-bar\)/, /max-width:\s*1023px/), "the skip link's target can land under the header");
      // DC-11: no report note under 12 px
      c.expect(ada(css, ":where(.pin-lk) small", /font-size:\s*var\(--t-eyebrow\)/) && /--t-eyebrow:\s*12px/.test(css), "a report's small note keeps the browser's 11.2 px");
      // DC-13: forced colours keep the chosen option and the finished step
      const paksa = /forced-colors:\s*active/;
      for (const pilih of [".pin-lang button[aria-pressed=\"true\"]", ".pin-seg input:checked + span", ".pin-seg-tautan a[aria-current=\"page\"] span"]) {
        c.expect(ada(css, pilih, /forced-color-adjust:\s*none/, paksa) && ada(css, pilih, /background:\s*Highlight/, paksa), `${pilih}: the chosen one cannot be told with forced colours`);
      }
      c.expect(ada(css, ".pin-jstep.pin-done .pin-dot", /background:\s*CanvasText/, paksa) && ada(css, ".pin-jstep .pin-dot", /forced-color-adjust:\s*none/, paksa)
        && ada(css, ".pin-jstep::before", /background:\s*GrayText/, paksa), "a finished step looks like one not yet reached, or the line between them is gone, with forced colours");
      // DC-14, DC-15: bars, tracks and band lines print
      for (const pilih of [".pin-rbar", ".pin-rbar i", ".pin-lk-jalur::before", ".pin-lk-zona"]) c.expect(ada(css, pilih, /(^|;)\s*print-color-adjust:\s*exact/), `${pilih}: disappears in print`);
      // DC-32: the ✓ is a mark, not a word
      c.expect(ada(css, ".pin-pill.pin-ok::before", /content:\s*"✓"\s*\/\s*""/), "the ✓ is read aloud");
      // DC-34: a step not yet reached reaches 3 : 1 against its card
      c.expect(ada(css, ".pin-jstep .pin-dot", /border:\s*2px solid var\(--ink-3\)/) && ada(css, ".pin-jstep::before", /background:\s*var\(--ink-3\)/), "a step not yet reached is drawn too faintly");
      const globals = baca(repoRoot, "src", "app", "globals.css");
      c.expect(kontras(globals, "--ink-3", "--surface-1") >= 3, "--ink-3 no longer reaches 3 : 1 on a card");
      c.expect(!(kontras(globals, "--line-strong", "--surface-1") >= 3), "plant not caught: the old ring colour would pass");
      return c.verdict("the skip link clears the header; report notes are 12 px; forced colours keep the chosen option and the finished steps; bars and band lines print; the ✓ is silent; a step not yet reached is 3 : 1 or more");
    },
  },
  {
    id: "S4H-B03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const en = (k: string) => t(k as HleEvent, "staff", { locale: "en" });
      // DC-04: the footer names the link as it reads
      c.expect(en("mengajar.bukti.kaki").includes(`«${en("mengajar.bukti.per_soal")}»`), `the evidence footer names a link that is not there: ${en("mengajar.bukti.kaki")}`);
      // DC-12: counts read right at 0, 1 and many
      c.expect(en("hasilbelajar.selesai") === "Chapters finished: {n}." && en("studio.soal.ringkas") === "Questions: {soal}. Lessons: {pelajaran}."
        && en("studio.definisi.unit.menit") === "min" && en("studio.definisi.unit.detik") === "sec" && en("studio.definisi.unit.soal") === "questions", "Daisy's English count forms are not the ones drawn");
      for (const [dari, jadi] of [["0 questions", "0 questions"], ["1 questions", "1 question"], ["5 questions", "5 questions"], ["11 questions", "11 questions"],
        ["0 chapters", "0 chapters"], ["1 chapters", "1 chapter"], ["3 chapters", "3 chapters"]] as const) {
        c.expect(format.tunggal(dari, "en") === jadi, `«${dari}» reads «${format.tunggal(dari, "en")}»`);
      }
      const batas = (n: number) => batasDalamKata({ mode: "POST_TEST", item_count_min: n, item_count_max: n, late_sync_grace_max: 0, attempt_limit_max: 0, hesitation_window_min: null, hesitation_window_max: null } as never, (k) => en(k));
      c.expect(batas(1).includes("1 question ·") && !batas(1).includes("1 questions") && batas(5).includes("5 questions ·"), `the rules' limits read «${batas(1)}»`);
      for (const f of ["src/app/studio/definisi/page.tsx", "src/app/studio/kanonik/[terbitan]/page.tsx"]) {
        c.expect(/format\.tunggal\(`\$\{[a-z]\.item_count\} \$\{s\("studio\.definisi\.unit\.soal"\)\}`, locale\)/.test(tanpaKomentar(baca(repoRoot, f))), `${f}: «1 questions»`);
      }
      // DC-35: the chapter card carries its meaning's name, the home page's own
      const bab = tanpaKomentar(baca(repoRoot, "src/app/belajar/[tugas]/page.tsx"));
      c.expect(/<p className="pin-eyebrow">\{s\("siklus\.panel\.eyebrow"\)\}<\/p>/.test(bab), "the chapter card still says «Langkah Anda sekarang»");
      return c.verdict("the evidence footer names its link; English counts read right at 0, 1 and many; the chapter card says «Langkah berikutnya»");
    },
  },
  {
    id: "S4H-B04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      const liar = hangatGaya(css).filter((p) => !HANGAT_GAYA.includes(p));
      c.expect(liar.length === 0, `the warm colour is drawn somewhere not named as «below a target»: ${liar.join(", ")}`);
      const minta = new Map(halaman(repoRoot).map((f) => [f, (tanpaKomentar(baca(repoRoot, f)).match(ASK_HANGAT) ?? []).length] as const).filter(([, n]) => n > 0));
      c.expect(hangatLebih(minta).length === 0, `a page asks for the warm colour where it is not named: ${hangatLebih(minta).join(", ")}`);
      // the learner's report: «pelajari lagi», «baca lagi» and a certificate row's «Belum lulus» are not «below a target»
      c.expect(!ada(css, ".pin-lk-bawah", /status-attention|lk-bawah/) && !ada(css, ".pin-lk-daftar li[data-bawah] .pin-lk-kotak i[data-isi]", /lk-bawah/), "a note to read again is still warm");
      // drawn: only the chapter below its own target is marked; a certificate row's «Belum lulus», a missed must-be-right question and the part rows carry no mark
      const bab = (tugas: string, lain: object) => ({ tugas, judul: tugas, keadaan: "SELESAI", awal: null, akhir: 0.65, ambang: 0.75, tercapai: "BELUM", benar: 13, total: 20, bagian: [], ulang: [], ...lain });
      const [laporan] = gambar(repoRoot, "src/components/laporan/KomposisiMurid.tsx", [{ locale: "id", bab: [
        bab("di-bawah", { bagian: [{ kode: "M", nama: "Massa jenis", benar: 1, total: 4, ulang: true }], ulang: ["Massa jenis"] }),
        bab("soal-wajib", { akhir: 0.9, gerbang: true }),
        bab("sertifikat", { bersertifikasi: true, ulang: ["Wujud zat"] }),
      ] }]);
      const ditandai = [...(laporan ?? "").matchAll(/<li data-bawah="">\s*<span class="pin-lk-nama">([^<]*)</g)].map((m) => m[1]);
      c.expect((laporan ?? "").match(/data-bawah/g)?.length === 1 && ditandai[0] === "di-bawah", `the report marks as below a target: ${JSON.stringify(ditandai)}, ${(laporan ?? "").match(/data-bawah/g)?.length} marks`);
      c.expect(hangatGaya(css + "\n.pin-baru { color: var(--status-attention); }").includes(".pin-baru"), "plant not caught: a new warm rule");
      c.expect(hangatLebih(new Map([["src/components/laporan/KomposisiPengembangan.tsx", 1]])).length === 1 && hangatLebih(new Map([["src/components/laporan/KisiTopik.tsx", 2]])).length === 1,
        "plant not caught: a new warm use in a page");
      return c.verdict("every place that draws or asks for the warm colour is named; the learner's and the class report's notes to read again are neutral; only a chapter with a target is marked below it");
    },
  },
  {
    id: "S4H-B05", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kartu = { nama: "Ratna Contoh", pintarId: "A14CD7ST", tautanId: "https://app.contoh.sch.id/id/A14CD7ST",
        konteks: [{ peran: "EDUCATOR", institusi: "SMP Contoh" }, { peran: "SYSTEM_ADMIN", institusi: null }] };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/aktifkan/IdentitasSaya.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        '  process.stdout.write(JSON.stringify(["id", "en"].map((locale) => renderToStaticMarkup(h(K, { locale, kartu: JSON.parse(process.env.KARTU) })))));' +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"],
      { cwd: repoRoot, encoding: "utf8", env: { ...process.env, KARTU: JSON.stringify(kartu) } });
      if (!c.expect(anak.status === 0, `the panel could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) return c.verdict("");
      const [hid, hen] = JSON.parse(anak.stdout) as [string, string];
      for (const [locale, html] of [["id", hid], ["en", hen]] as const) {
        c.expect(/<div aria-hidden="true"><div class="pin-kd"/.test(html), `(${locale}) the card is still heard, so every fact is heard twice`);
        const fakta = /<ul class="pin-idn-fakta pin-noprint">([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? "";
        const baris = [...fakta.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, ""));
        const s = (k: string) => t(k as HleEvent, "staff", { locale });
        c.expect(JSON.stringify(baris) === JSON.stringify(["Ratna Contoh", "A14C D7ST", s("role.SYSTEM_ADMIN"), `${s("role.EDUCATOR")} · SMP Contoh`, s("akun.kartu.petunjuk"), "pintarselalu.com"]),
          `(${locale}) the card's facts are not all there as ordinary text beneath it: ${JSON.stringify(baris)}`);
        c.expect(!/pin-kd/.test(fakta), `(${locale}) the text beneath borrows the card's small letters`);
        // the two compared: every word the card draws (bar its wordmark) is in the text beneath, and the text beneath adds nothing the card does not say
        const kartuSaja = (/<div aria-hidden="true">([\s\S]*?)<ul class="pin-idn-fakta/.exec(html)?.[1] ?? "")
          .replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<span class="pin-merek">PINTAR<\/span>/g, "")
          .replace(/<\/(p|li)>/g, "\n").replace(/<[^>]+>/g, "").split("\n").map((x) => x.trim()).filter(Boolean);
        c.expect(kartuSaja.includes("Ratna Contoh") && kartuSaja.includes("A14C D7ST"), `(${locale}) the card no longer draws the name and number: ${JSON.stringify(kartuSaja)}`);
        // the card is in Indonesian whatever the page's language (lang="id"): in Indonesian the two match word for word; in English the name, the number, the schools and the address do, line for line
        const unik = [...new Set(kartuSaja)];
        const tetap = (x: string) => ["Ratna Contoh", "A14C D7ST", "SMP Contoh", "pintarselalu.com"].filter((f) => x.includes(f));
        c.expect(locale === "id" ? JSON.stringify([...unik].sort()) === JSON.stringify([...baris].sort()) : unik.length === baris.length && JSON.stringify(unik.flatMap(tetap).sort()) === JSON.stringify(baris.flatMap(tetap).sort()),
          `(${locale}) the card says ${JSON.stringify(kartuSaja)}, the text beneath ${JSON.stringify(baris)}`);
      }
      return c.verdict("the ID card is drawn as before and hidden from assistive technology; its name, PINTAR ID, roles and schools, instruction and address are ordinary text beneath it, in the page's language");
    },
  },
  {
    id: "S4H-B06", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      // DC-17: the class facts come after the primary button and the quiet links
      const kelas = tanpaKomentar(baca(repoRoot, "src/app/mengajar/[kelas]/page.tsx"));
      const [aksi, fakta, berjalan] = [kelas.indexOf('<div className="pin-aksi-kelas">'), kelas.indexOf('<dl className="pin-facts">'), kelas.indexOf('<Bagian id="pin-berjalan"')];
      c.expect(aksi > 0 && fakta > aksi && berjalan > fakta, "the class facts stand above the page's action");
      // DC-18: one heading, the letter in a ring above, on every report
      const ring = aturan(css).find((a) => a.pilih.includes(".pin-bagian-huruf"))!.isi;
      for (const sifat of ["border", "border-radius", "color", "min-width", "min-height"]) {
        const nilai = new RegExp(`(?:^|;)\\s*${sifat}:\\s*([^;]+)`).exec(ring)?.[1]?.trim();
        c.expect(!!nilai && ada(css, ".pin-lk-huruf", new RegExp(`(^|;)\\s*${sifat}:\\s*${nilai.replace(/[()]/g, "\\$&")}\\s*(;|$)`)), `a report's letter differs from the other headings in ${sifat}`);
      }
      c.expect(ada(css, ".pin-lk-h", /flex-direction:\s*column/) && !ada(css, ".pin-lk-huruf", /background:\s*var\(--pintar-primary-soft\)/), "a report's letter stands beside its heading, filled");
      // DC-29: a tab reached by keyboard comes wholly into view, clear of the fade
      c.expect(/onFocus=\{[^}]*scrollIntoView\(\{ block: "nearest", inline: "nearest" \}\)/.test(tanpaKomentar(baca(repoRoot, "src/components/studio/TabStudio.tsx")))
        && ada(css, ".pin-switch", /scroll-padding-inline:\s*var\(--space-8\)/, /max-width/), "a focused tab can stay cut or faded at the strip's edge");
      return c.verdict("the class page opens with its action; the report headings are the one heading, letter in a ring above; a focused Studio tab is brought wholly into view");
    },
  },
  {
    id: "S4H-C01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // the component's own placing code, run against the places «Bantuan» was measured at (window width, height; its box)
      const KASUS: Array<[string, number, number, [number, number, number, number], boolean?]> = [
        ["a teacher at 1024", 1024, 768, [14, 443, 58, 487]],
        ["a teacher at 1280", 1280, 800, [12, 519, 116, 563]],
        ["a teacher at 1440, near the foot", 1440, 700, [12, 640, 116, 684]],
        ["a pupil, top right", 1280, 800, [1150, 8, 1250, 52]],
        ["bottom right", 1024, 700, [900, 640, 1000, 684]],
        ["just above the phone width, at the left", 561, 700, [240, 12, 290, 56]],
        ["a control kept in a closed menu", 820, 700, [0, 0, 0, 0]],
        ["a phone", 390, 844, [300, 8, 370, 52], true],
      ];
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const React = (await import("react")).default;' +
        '  let efek = [], kotak = [];' +
        "  React.useState = (v) => [v, (x) => { if (typeof x !== 'boolean') kotak.push(x); }];" +
        "  React.useEffect = (f) => { efek.push(f); };" +
        '  const m = await import("file://" + process.cwd() + "/src/components/tur/TipSetelahTutup.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        "  const hasil = JSON.parse(process.env.KASUS).map(([nama, w, h, [kiri, atas, kanan, bawah], ponsel]) => {" +
        "    efek = []; kotak = [];" +
        "    globalThis.document = { querySelector: () => ({ getBoundingClientRect: () => ({ left: kiri, top: atas, right: kanan, bottom: bawah, width: kanan - kiri, height: bawah - atas }) }) };" +
        "    globalThis.window = { innerWidth: w, innerHeight: h, matchMedia: () => ({ matches: !!ponsel }), addEventListener() {}, removeEventListener() {} };" +
        '    K({ pesan: "tur.tip.mengerti", locale: "id", persona: "educator", onTutup() {} });' +
        "    efek[0]();" +
        "    return kotak.at(-1);" +
        "  });" +
        "  process.stdout.write(JSON.stringify(hasil));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"],
      { cwd: repoRoot, encoding: "utf8", env: { ...process.env, KASUS: JSON.stringify(KASUS) } });
      if (!c.expect(anak.status === 0, `the tip could not be run: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) return c.verdict("");
      type Gaya = { top?: number | "auto"; bottom?: number; left?: number; right?: number; maxWidth?: string } | null;
      const gayaTip = JSON.parse(anak.stdout) as Gaya[];
      // the card is 300 px wide and was measured under 160 px tall; the stylesheet puts its top at 56 where no other is given
      const kotakDari = (g: NonNullable<Gaya>, w: number, h: number) => {
        const lebar = Math.min(300, w - Number(/100% - (\d+(?:\.\d+)?)px/.exec(g.maxWidth ?? "")?.[1] ?? 24));
        const x = g.left ?? w - (g.right ?? Number.NaN) - lebar;
        const y = typeof g.top === "number" ? g.top : g.bottom !== undefined ? h - g.bottom - 160 : 56;
        return { x, y, kanan: x + lebar, bawah: y + 160, lebar };
      };
      KASUS.forEach(([nama, w, h, [, atas, , bawah], ponsel], i) => {
        const g = gayaTip[i]!;
        if (ponsel) { c.expect(g === null, `${nama}: the tip was given a place; the stylesheet places it on a phone`); return; }
        const k = kotakDari(g!, w, h);
        c.expect(k.x >= 8 && k.kanan <= w - 8 && k.y >= 8 && k.bawah <= h && k.lebar >= 240, `${nama}: the tip is not wholly inside the window (${JSON.stringify(k)} in ${w}×${h})`);
        if (bawah > atas) c.expect(k.bawah <= atas || k.y >= bawah, `${nama}: the tip covers «Bantuan»`);
      });
      // unchanged where it was already right: a control at the top right keeps the card under it, right edges aligned
      c.expect(gayaTip[3]?.top === 60 && gayaTip[3]?.right === 30, `a pupil's tip moved: ${JSON.stringify(gayaTip[3])}`);
      return c.verdict("the tip after the tour lies wholly inside the window wherever «Bantuan» stands: left, right, top, near the foot, or in a closed menu; a pupil's and a phone's are as they were");
    },
  },
  {
    id: "S4H-B07", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const siklus = (await import("../src/lib/siklus")) as Record<string, unknown>;
      const nada = siklus.nadaBelum as ((b: boolean, a: "GERBANG" | "DI_BAWAH" | null) => { nada: string; ikon: string }) | undefined;
      c.expect(typeof nada === "function", "no one rule says whether a «belum» is warm or neutral");
      // one rule, each reason: warm with its warning sign only below a target that is not a certificate's
      for (const [bersertifikasi, alasan, mau] of [[false, "DI_BAWAH", "pin-attention triangle-alert"], [false, "GERBANG", "pin-neutral info"], [false, null, "pin-neutral info"],
        [true, "DI_BAWAH", "pin-neutral info"], [true, "GERBANG", "pin-neutral info"], [true, null, "pin-neutral info"]] as const) {
        const x = nada?.(bersertifikasi, alasan);
        c.expect(`${x?.nada} ${x?.ikon}` === mau, `bersertifikasi ${bersertifikasi}, ${alasan}: ${x?.nada} ${x?.ikon}`);
      }
      // drawn: the certificate result's «Belum lulus», for both reasons
      const hasil = (gerbang: boolean) => ({ bersertifikasi: true, lulus: false, diagnostik: false, penguasaan: gerbang ? 0.9 : 0.4, ambang: 0.75, gerbang_keselamatan: !gerbang,
        per_item: [], per_domain: {}, percobaan_ke: 1 });
      const kotak = gambar(repoRoot, "src/components/siklus/HasilBersertifikasi.tsx", [false, true].map((g) => ({
        jenis: "LEARNER", outcome: hasil(g), peta: [], pelajaran: [], tugas: "t", locale: "id" })));
      for (const html of kotak) {
        const belum = /<div class="([^"]*)" role="status" data-keputusan="belum-lulus"[^>]*>([\s\S]*?)<\/p>/.exec(html);
        c.expect(!!belum && /\bpin-neutral\b/.test(belum[1]!) && !/pin-attention/.test(belum[1]!), `the certificate result's «Belum lulus» box is drawn «${belum?.[1] ?? html.slice(0, 200)}»`);
        c.expect(!!belum && !belum[2]!.includes("m21.73 18") && belum[2]!.includes("Belum lulus"), "its box still carries the warning sign, or lost its words");
      }
      // the three pages ask the rule, and no box of theirs is warm by hand
      const hal = tanpaKomentar(baca(repoRoot, "src/app/belajar/[tugas]/hasil/page.tsx"));
      const lanjut = tanpaKomentar(baca(repoRoot, "src/app/belajar/[tugas]/lanjut/page.tsx"));
      c.expect(/nadaBelum\(false, alasan\)\.nada\} pin-target`\} role="status" data-target="belum"/.test(hal), "the result page's «Belum mencapai target» box does not take its colour from the reason");
      c.expect(/nadaBelum\(outcome\.bersertifikasi, "GERBANG"\)\.nada\}`\} role="status">/.test(hal), "the missed safety question's box is still warm");
      c.expect(/role="status" data-target="belum" className=\{`pin-banner \$\{nadaBelum\(target === "BELUM", alasan\)\.nada\}/.test(lanjut), "the next-step page's box does not take its colour from the reason");
      c.expect(!/pin-banner pin-attention pin-target/.test(hal + lanjut + tanpaKomentar(baca(repoRoot, "src/components/siklus/HasilBersertifikasi.tsx"))), "a verdict box is still warm by hand");
      return c.verdict("one rule decides warm or neutral from the reason: warm only for a result without a certificate whose percentage is below the target; the certificate result's box is drawn neutral without a warning sign for both reasons");
    },
  },
  {
    id: "S4H-B08", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/globals.css") + "\n" + gaya(repoRoot);
      const [bagian] = gambar(repoRoot, "src/components/blok/Bagian.tsx", [{ id: "x", tingkat: 2, huruf: "C", judul: "Judul", kataHuruf: "Bagian" }]);
      const tata = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/laporan/tata.tsx");' +
        '  const K = m.JudulBagian ?? m.default.JudulBagian;' +
        '  process.stdout.write(renderToStaticMarkup(h(K, { huruf: "C", judul: "Judul", locale: "id" })));' +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      const satu = /class="(pin-bagian-huruf)"/.exec(bagian ?? "")?.[1], dua = /class="(pin-lk-huruf)"/.exec(tata.stdout ?? "")?.[1];
      if (!c.expect(!!satu && !!dua, "one of the two heading parts draws no letter")) return c.verdict("");
      // drawn: what each letter is declared to look like (its place in the row, flex, is its own)
      const rupa = (kelas: string) => Object.entries(dinyatakan(css, `.${kelas}`)).filter(([k]) => k !== "flex").sort();
      c.expect(JSON.stringify(rupa(satu!)) === JSON.stringify(rupa(dua!)) && rupa(satu!).length > 8, `the two letters differ: ${JSON.stringify(rupa(satu!))} against ${JSON.stringify(rupa(dua!))}`);
      c.expect(aturan(css).some((a) => a.dalam === "" && a.pilih.includes(".pin-bagian-huruf") && a.pilih.includes(".pin-lk-huruf")), "the two rings are not one shared rule, so they can drift apart again");
      return c.verdict("the letter of a section heading and of a report heading are drawn by one shared rule and declare the same look");
    },
  },
  {
    id: "S4H-D01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const ok = (metric_id: string, value: unknown) => ({ status: "ok", readiness: "SUFFICIENT_EVIDENCE", metric_id, label_key: "metrik.topik.label", meaning_key: "metrik.topik.arti", value, sample: 29 });
      // an objective's statement is a sentence with its own full stop; the headline sets it inside another sentence
      const topik = (v: number[]) => [ok("class.participants", 29), ok("class.topic_mastery", v.map((x, i) => ({ objective_id: String(i), competency: `Sistem pencernaan ${"ABC"[i]}.`, mean_score: x, learners: 29 })))];
      const p = { locale: "id", persona: "educator", jenis: "LEARNER", namaKelas: "Kelas 7A", buktiHref: null };
      const [rendah, banyak] = gambar(repoRoot, "src/components/laporan/KomposisiKelas.tsx", [{ ...p, entries: topik([0.6, 0.8]), target: null }, { ...p, entries: topik([0.3, 0.4, 0.5]), target: 0.75 }]);
      const teks = (h: string | undefined) => (h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      c.expect(teks(rendah).includes("Penguasaan terendah ada pada Sistem pencernaan A.") && !teks(rendah).includes("A.."), `the headline reads «${teks(rendah).slice(0, 200)}»`);
      c.expect(teks(banyak).includes("Yang paling rendah: Sistem pencernaan A (30%)."), `the headline reads «${teks(banyak).slice(0, 220)}»`);
      return c.verdict("renders the class report: a topic named by its statement stands in the headline without the statement's own full stop");
    },
  },
  {
    id: "S4H-D02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(/<span key="e" className="pin-num pin-alamat">\{o\.email\}<\/span>/.test(baca(repoRoot, "src/app/aktivasi/orang/page.tsx")), "the address in «Koreksi data orang» cannot fold");
      c.expect(ada(gaya(repoRoot), ".pin-alamat", /overflow-wrap:\s*anywhere/), "a long address still holds its column wide");
      // six columns share what the page leaves: the table's cells give up padding so that an address is not cut into strips
      for (const sel of ["th", "td"]) {
        c.expect(ada(gaya(repoRoot), `.pin-tabel:has(.pin-alamat) ${sel}`, /padding-inline:\s*var\(--space-3\)/), `the ${sel} cells of the table with addresses keep the wide padding`);
      }
      return c.verdict("the source of the correction table and the stylesheet: a long address folds, so the act after it stays inside the table, and the table's cells are narrowed so the address has room to be read");
    },
  },
  {
    id: "S4H-D03", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const triase = tanpaKomentar(baca(repoRoot, "src/app/konfigurasi/page.tsx"));
      c.expect(/\{sl\("lapor\.baca\.lakukan"\)\}<\/dt><dd>\{l\.lakukan\}/.test(triase) && /\{sl\("lapor\.baca\.harapan"\)\}<\/dt><dd>\{l\.harapan\}/.test(triase),
        "the reader of a problem report is still asked the reporter's questions");
      for (const [k, id, en] of [["lapor.baca.lakukan", "Yang dilakukan pelapor", "What the reporter did"], ["lapor.baca.harapan", "Yang diharapkan pelapor", "What the reporter expected to happen"],
        ["lapor.lakukan", "Apa yang Anda lakukan?", "What did you do?"]] as const) {
        c.expect(t(k as HleEvent, "staff") === id && t(k as HleEvent, "staff", { locale: "en" }) === en, `${k} reads «${t(k as HleEvent, "staff")}»`);
      }
      return c.verdict("the source of the admin's view heads a report for its reader, in the copy table's words; the reporter's form keeps its questions");
    },
  },
  {
    id: "S4H-D04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [k, id, en] of [["mengajar.siap.diterbitkan.pintar", "Diterbitkan PINTAR", "Published by PINTAR"],
        ["mengajar.layak.kelas_baru", "Materi yang sudah terbit belum disediakan untuk", "Published material is not yet available to"],
        ["mengajar.layak.terbit", "sudah terbit, tetapi belum disediakan untuk", "is published, but is not yet available to"],
        ["mengajar.layak.sebab", "Sudah terbit dan bisa disediakan kapan pun Anda siap.", "Published, and can be made available whenever you are ready."],
        ["mengajar.langkah.f4w", "Sudah terbit. Bisa disediakan sekarang; murid mulai sesuai jendela yang Anda pilih.", "Published. Can be made available now; students start according to the window you choose."],
        ["mengajar.materi.sub", "Urutan mengikuti kurikulum sekolah. Menyediakan materi tidak sama dengan menerbitkannya.", "Order follows the school's curriculum. Making material available is not the same as publishing it."],
        ["mengajar.cepat.bab.arti", "Soal diambil dari terbitan yang berlaku untuk bab ini.", "Items come from the current release for this chapter."]] as const) {
        c.expect(t(k as HleEvent, "educator") === id && t(k as HleEvent, "educator", { locale: "en" }) === en, `${k} reads «${t(k as HleEvent, "educator")}»`);
      }
      const kelas = tanpaKomentar(baca(repoRoot, "src/app/mengajar/[kelas]/page.tsx")), siapkan = tanpaKomentar(baca(repoRoot, "src/app/mengajar/[kelas]/siapkan/page.tsx"));
      const pilih = /s\((?:r|dipilih)\.asal === "PINTAR" \? "mengajar\.siap\.diterbitkan\.pintar" : "mengajar\.siap\.diterbitkan"\)/g;
      c.expect((kelas.match(pilih) ?? []).length === 1 && (siapkan.match(pilih) ?? []).length === 2, "a chapter's «published by» does not follow who published it, in all three places");
      c.expect(!/s\("mengajar\.siap\.diterbitkan"\)/.test(kelas + siapkan), "one place still says the school published every chapter");
      return c.verdict("the copy table and the source of the class page and «Siapkan»: a chapter PINTAR published says so in all three places, and the neighbouring sentences hold for both");
    },
  },
  {
    id: "S4H-E01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // the grid's three keys end alike: a dash is «not enough evidence to say», the product's own phrase for it
      for (const k of ["laporan.kisi.kunci", "laporan.kisi.tanpa_target", "laporan.kisi.kunci_sebagian"]) {
        const id = t(k as HleEvent, "staff"), en = t(k as HleEvent, "staff", { locale: "en" });
        c.expect(id.endsWith("Tanda — berarti belum dapat disimpulkan.") && en.endsWith("A dash means not enough evidence to say yet."), `${k} ends «${id.slice(-60)}» / «${en.slice(-60)}»`);
      }
      // drawn under the grid, for a grid whose targets can be read and for one where none can
      const kolom = (target: number | null) => [{ id: "a", nama: "5A", target, topik: { status: "ok", metric_id: "class.topic_mastery", label_key: "metrik.topik.label", value: [{ objective_id: "p", competency: "Modus", mean_score: 0.8, learners: 25 }] } }];
      for (const html of gambar(repoRoot, "src/components/laporan/KisiTopik.tsx", [{ kolom: kolom(0.7), locale: "id" }, { kolom: kolom(null), locale: "id" }])) {
        c.expect(/data-kisi-kunci="laporan\.kisi\.(kunci|tanpa_target)"[^>]*>[^<]*Tanda — berarti belum dapat disimpulkan\.</.test(html), `the grid's key is not drawn with the sentence: ${(/data-kisi-kunci[^<]*<\/p>/.exec(html) ?? [html.slice(0, 200)])[0]}`);
      }
      return c.verdict("renders the grid's key: each of its three forms ends by saying that a dash is not enough evidence to say yet, in both languages");
    },
  },
  {
    id: "S4H-C02", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // the Help panel's own placing code, run against the places «Bantuan» was measured at (window width, height; its box)
      const KASUS: Array<[string, number, number, [number, number, number, number], boolean?]> = [
        ["a teacher at 1024", 1024, 768, [14, 443, 58, 487]],
        ["a teacher at 1280", 1280, 800, [12, 519, 116, 563]],
        ["a teacher at 1440, near the foot", 1440, 700, [12, 640, 116, 684]],
        ["a pupil, top right", 1280, 800, [1150, 8, 1250, 52]],
        ["a control kept in a closed menu", 820, 700, [0, 0, 0, 0]],
        ["a phone", 390, 844, [300, 8, 370, 52], true],
      ];
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const React = (await import("react")).default;' +
        "  let efek = [], kotak = [];" +
        "  React.useState = (v) => [v, (x) => kotak.push(x)];" +
        "  React.useRef = () => ({ current: null });" +
        "  React.useEffect = (f) => { efek.push(f); };" +
        '  const m = await import("file://" + process.cwd() + "/src/components/tur/PanelBantuan.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        "  const hasil = JSON.parse(process.env.KASUS).map(([nama, w, h, [kiri, atas, kanan, bawah], ponsel]) => {" +
        "    efek = []; kotak = [];" +
        "    globalThis.document = { querySelector: () => ({ getBoundingClientRect: () => ({ left: kiri, top: atas, right: kanan, bottom: bawah, width: kanan - kiri, height: bawah - atas }) }) };" +
        "    globalThis.window = { innerWidth: w, innerHeight: h, matchMedia: () => ({ matches: !!ponsel }), addEventListener() {}, removeEventListener() {} };" +
        '    K({ tur: null, locale: "id", persona: "educator", pernah: false, onMulai() {}, onTutup() {} });' +
        "    efek[0]();" +
        "    return kotak.at(-1) ?? null;" +
        "  });" +
        "  process.stdout.write(JSON.stringify(hasil));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"],
      { cwd: repoRoot, encoding: "utf8", env: { ...process.env, KASUS: JSON.stringify(KASUS) } });
      if (!c.expect(anak.status === 0, `the panel could not be run: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) return c.verdict("");
      type Gaya = { top?: number | "auto"; bottom?: number; left?: number; right?: number; maxWidth?: string; maxHeight?: number } | null;
      const gayaPanel = JSON.parse(anak.stdout) as Gaya[];
      const css = gaya(repoRoot);
      // the panel is 380 px wide; at its worst its content is taller than any window here, so it is as tall as it is allowed to be and scrolls inside
      KASUS.forEach(([nama, w, h, [, atas, , bawah], ponsel], i) => {
        const g = gayaPanel[i]!;
        if (ponsel) { c.expect(g === null, `${nama}: the panel was given a place; the stylesheet places it on a phone`); return; }
        const lebar = Math.min(380, w - Number(/100% - (\d+(?:\.\d+)?)px/.exec(g!.maxWidth ?? "")?.[1] ?? 32));
        const tinggi = Math.min(g!.maxHeight ?? h - 48, 2000);
        const x = g!.left ?? w - (g!.right ?? Number.NaN) - lebar;
        const y = typeof g!.top === "number" ? g!.top : g!.bottom !== undefined ? h - g!.bottom - tinggi : 40;
        c.expect(x >= 8 && x + lebar <= w - 8 && y >= 8 && y + tinggi <= h && lebar >= 300 && tinggi >= 300, `${nama}: the panel is not wholly inside the window (x ${x}, y ${y}, ${lebar}×${tinggi} in ${w}×${h})`);
        if (bawah > atas) c.expect(y + tinggi <= atas || y >= bawah, `${nama}: the panel covers «Bantuan»`);
      });
      // what does not fit is reached by scrolling inside the panel
      c.expect(ada(css, ".pin-bantuan", /overflow:\s*auto/), "what does not fit in the panel cannot be scrolled to");
      // unchanged where it was already right: a pupil's panel stands under the control, right edges aligned
      c.expect(gayaPanel[3]?.top === 60 && gayaPanel[3]?.right === 30, `a pupil's panel moved: ${JSON.stringify(gayaPanel[3])}`);
      return c.verdict("the Help panel lies wholly inside the window wherever «Bantuan» stands, and scrolls inside when it is taller than the room there; a pupil's place and the phone sheet are unchanged");
    },
  },
];
