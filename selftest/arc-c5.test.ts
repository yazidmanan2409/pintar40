/**
 * AR-79 · AR-C row 5 (C-5 + L-59; the design in ARC-BUILD.md «Row 5», agreed by Sharon 12:24Z with D5-1 and by Daisy
 * 12:27Z): ON THE CHAPTER PAGE AND /peta, TWO RECOMMENDATION BLOCKS, EACH FROM ITS OWN SITTING AND NAMED BY ITS SOURCE.
 *
 *   ARC-C501  the two reads and their ids, read from source: on the chapter page and on /peta the Pemetaan Awal block's
 *             map is read with state.pre_in_force and nothing else, and the Uji Penguasaan block's map and outcome with
 *             state.post_in_force (the result in force, C-1); the blocks are BlokPemetaan and BlokPenguasaan. A plant
 *             putting post_in_force into the Pemetaan Awal read must be caught by the same check (Sharon C-5 cond. 5(i)).
 *   ARC-C502  the eyebrows in Daisy's §8 words (rekomendasi.dari.pemetaan «Saran dari Pemetaan Awal»;
 *             rekomendasi.dari.penguasaan «Saran dari Uji Penguasaan, Kesempatan ke-{n}»), {n} the SHOWN sitting's
 *             outcome.percobaan_ke and never the open attempt's (Sharon Q2): judulSaranPenguasaan fills it, says nothing
 *             rather than a raw {n}, and no page hands it state.post_percobaan_ke; the result page's «Baca lagi» block
 *             carries the same eyebrow.
 *   ARC-C503  RESTATED (Sharon's R5-C ruling (a), 21:53Z): beside a certifying result in force that PASSED, no Pemetaan Awal
 *             card and no block (kartuPemetaan(kartu, true, true) is empty). kartuPemetaan(kartu, disampingSertifikasi), executed: beside a certifying Uji Penguasaan result in force the
 *             KUAT cards are dropped and the others keep their order; otherwise KUAT stays; a block whose every card was
 *             KUAT is not drawn at all, eyebrow included (Daisy 12:27Z); map.tingkat.arti only under a shown tier mark.
 *   ARC-C504  neither block is computed from the other (C-5 cond. 4): BlokPemetaan takes no outcome and BlokPenguasaan no
 *             Pemetaan Awal card; bacaLagiHasil reads only the Uji Penguasaan sitting's own outcome and map; the only thing
 *             the Pemetaan Awal block learns of the other is whether a certifying result sits beside it.
 *   ARC-C505  the Pemetaan Awal block refuses any BACA_LAGI row (C-5 cond. 5(ii)), executed: a certifying sitting's map
 *             (BACA_LAGI rows only) fed to it draws nothing.
 *   ARC-C507  found on Daisy's captures (J3 world, Sinta): the chapter page's step-card line about the map's cards
 *             («Mulailah dari kartu paling atas …», map.intro, barisLangkah) is drawn only when the Pemetaan Awal block
 *             itself draws cards (adaSaranAwal), never because the map is non-empty while its cards are hidden beside a
 *             certifying result.
 *   ARC-C508  Daisy R5-A («Row 5 captures judged», 21:46Z): the map's intro belongs to the reading steps only (R3-A), and
 *             «Selesai» is not one: barisLangkah says nothing on the HASIL step (nor on PEMETAAN), executed; on «Selesai»
 *             the step card is its heading and button, as Hana's. ARC-C507's «while the block draws cards» stays.
 *   ARC-C509  Daisy R5-B: on /peta the eyebrow (pretest.done, «Pemetaan selesai…») and the intro (map.intro) belong to the
 *             Pemetaan Awal block: drawn only while it draws cards (adaPetaAwal); the h1 stays. Read from source; a plant
 *             (the header as built at 3b8d047e) is caught.
 *   ARC-C510  Daisy, after R5-B and R5-C (22:05Z; ARC-KATA ux-1/daisy-experience 2562b0ba): /peta with neither block drawing
 *             is not an h1 over nothing: map.kosong in her words, drawn only when the Pemetaan Awal block draws no card
 *             (adaPetaAwal) and the Uji Penguasaan block draws nothing (adaSaranUji, the chapter page's own rule); the
 *             lesson link stays. Read from source; a plant (/peta as at 322de439) is caught.
 *   (ARC-C506, D5-1, runs the app: selftest/arc-c5-app.test.ts.)
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { telling, type HleEvent } from "../src/lib/hle";
import * as siklus from "../src/lib/siklus";

const BAB = "src/app/belajar/[tugas]/page.tsx";
const PETA = "src/app/belajar/[tugas]/peta/page.tsx";
const BLOK = "src/components/siklus/BlokSaran.tsx";
const SARAN = "src/lib/saran-bab.ts";

/** The source without comments, so a word in a comment proves nothing. */
const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/**
 * C-5 cond. 5(i): the Pemetaan Awal block's map is read with state.pre_in_force exactly, and the Uji Penguasaan block's
 * with state.post_in_force. Returns the faults found (empty: the pin holds). Exported for the plant below.
 */
export function pinBacaan(src: string): string[] {
  const k = kode(src);
  const salah: string[] = [];
  const awal = /const petaAwal\s*=([\s\S]*?);\n/.exec(k)?.[1] ?? "";
  if (!/engine\.readingMap\(db, state\.pre_in_force\)/.test(awal)) salah.push("the Pemetaan Awal map (petaAwal) is not read with state.pre_in_force");
  if (/post_in_force|post_session|pre_session/.test(awal)) salah.push("the Pemetaan Awal map (petaAwal) names another sitting than state.pre_in_force");
  const uji = /const \[hasilUji, petaUji\]\s*=([\s\S]*?);\n/.exec(k)?.[1] ?? "";
  if (!/engine\.outcome\(db, state\.post_in_force\)/.test(uji) || !/engine\.readingMap\(db, state\.post_in_force\)/.test(uji)) {
    salah.push("the Uji Penguasaan block's outcome and map are not both read with state.post_in_force");
  }
  if (/pre_in_force|post_session|pre_session/.test(uji)) salah.push("the Uji Penguasaan block's reads name another sitting than state.post_in_force");
  if (!/<BlokPemetaan\s+kartu=\{petaAwal\}/.test(k)) salah.push("BlokPemetaan is not given petaAwal");
  if (!/<BlokPenguasaan\s+outcome=\{hasilUji\}\s+peta=\{petaUji\}/.test(k)) salah.push("BlokPenguasaan is not given hasilUji and petaUji");
  return salah;
}

/** Runs a script in a child (tsx), from the repository root; its stdout is JSON. */
function anak(repoRoot: string, skrip: string): { ok: boolean; out: unknown; err: string } {
  const r = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `(async () => { ${skrip} })().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });`],
    { cwd: repoRoot, encoding: "utf8" });
  let out: unknown = null;
  try { out = JSON.parse(r.stdout); } catch { /* reported by ok */ }
  return { ok: r.status === 0 && out !== null, out, err: (r.stderr || "").split("\n").slice(0, 3).join(" ") };
}

const IMPOR = 'const sb = await import("file://" + process.cwd() + "/src/lib/saran-bab.ts");'
  + 'const B = await import("file://" + process.cwd() + "/src/components/siklus/BlokSaran.tsx");'
  + 'const { createElement: h } = await import("react");'
  + 'const { renderToStaticMarkup: r } = await import("react-dom/server");';

const K = (tingkat: string, kode: string) => ({ peringkat: 0, tingkat, kode, pernyataan: `pernyataan ${kode}`, modul: "m", pelajaran: "p", halaman: null, alasan: tingkat === "KUAT" || tingkat === "BACA_LAGI" ? null : `alasan ${kode}` });

export const arcC5Tests: SelfTest[] = [
  {
    id: "ARC-C501",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const f of [BAB, PETA]) {
        let src = "";
        try { src = readFileSync(join(repoRoot, f), "utf8"); } catch { /* reported */ }
        if (!c.expect(src.length > 0, `${f} is missing`)) continue;
        for (const s of pinBacaan(src)) c.expect(false, `${f}: ${s}`);
        // the plant (C-5 cond. 5(i)): the certifying id fed to the Pemetaan Awal block must be caught by the same pin
        const tanam = src.replace(/(const petaAwal\s*=[\s\S]*?)state\.pre_in_force\)/, "$1state.post_in_force)");
        c.expect(tanam !== src && pinBacaan(tanam).length > 0, `${f}: the plant putting state.post_in_force into the Pemetaan Awal read is not caught`);
      }
      return c.verdict("on the chapter page and /peta the Pemetaan Awal block reads state.pre_in_force only and the Uji Penguasaan block state.post_in_force only; a plant putting post_in_force into the Pemetaan Awal read is caught");
    },
  },
  {
    id: "ARC-C502",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const w = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const pem = w("rekomendasi.dari.pemetaan"), pen = w("rekomendasi.dari.penguasaan");
      c.expect(pem.default === "Saran dari Pemetaan Awal" && pem.en === "Suggested by the Initial Mapping",
        `rekomendasi.dari.pemetaan is not Daisy's §8 words: «${pem.default}» / «${pem.en}»`);
      c.expect(pen.default === "Saran dari Uji Penguasaan, Kesempatan ke-{n}" && pen.en === "Suggested by the Mastery Check, Attempt {n}",
        `rekomendasi.dari.penguasaan is not Daisy's §8 words: «${pen.default}» / «${pen.en}»`);
      const r = anak(repoRoot, IMPOR + "process.stdout.write(JSON.stringify({ "
        + "dua: sb.judulSaranPenguasaan(2, 'id'), satuEn: sb.judulSaranPenguasaan(1, 'en'), kosong: sb.judulSaranPenguasaan(null, 'id'), "
        + "awal: sb.judulSaranPemetaan('id') }));");
      const o = r.out as Record<string, string | null> | null;
      if (c.expect(r.ok && !!o, `could not run judulSaranPenguasaan: ${r.err}`) && o) {
        c.expect(o.dua === "Saran dari Uji Penguasaan, Kesempatan ke-2" && o.satuEn === "Suggested by the Mastery Check, Attempt 1",
          `{n} is not filled from the shown sitting's ordinal: «${o.dua}» / «${o.satuEn}»`);
        c.expect(o.kosong === null, `with no ordinal the eyebrow is «${o.kosong}», not nothing (never a raw {n})`);
        c.expect(o.awal === "Saran dari Pemetaan Awal", `judulSaranPemetaan reads «${o.awal}»`);
      }
      // Sharon Q2: {n} is the SHOWN sitting's percobaan_ke (outcome of post_in_force), never the open attempt's
      let blok = "";
      try { blok = kode(readFileSync(join(repoRoot, BLOK), "utf8")); } catch { /* reported */ }
      c.expect(/judulSaranPenguasaan\(outcome\.percobaan_ke, locale\)/.test(blok), "BlokPenguasaan's {n} is not the shown sitting's outcome.percobaan_ke");
      for (const f of [BAB, PETA, BLOK]) {
        let src = "";
        try { src = kode(readFileSync(join(repoRoot, f), "utf8")); } catch { /* */ }
        c.expect(!/post_percobaan_ke/.test(src), `${f} hands the open attempt's ordinal (post_percobaan_ke) to a recommendation block`);
      }
      let hb = "";
      try { hb = kode(readFileSync(join(repoRoot, "src/components/siklus/HasilBersertifikasi.tsx"), "utf8")); } catch { /* */ }
      // S3b, an honest restatement (markup only; Bob 21 Dec, Z-UX's yes): OLD: the block carries the attribute data-saran="penguasaan" written on a section; NEW: the same attribute is passed to the Bagian
      // that draws the section (dataAttr {"data-saran": "penguasaan"}), and the eyebrow text (judulSaranPenguasaan) is now the Bagian's heading. WHY: S3B-U06 (the four headingless blocks take Bagian).
      // The assertion is unchanged: the result page's «Baca lagi» block is the Uji Penguasaan's own and carries the «Saran dari Uji Penguasaan, Kesempatan ke-{n}» text.
      c.expect(/"data-saran": "penguasaan"/.test(hb) && /judulSaranPenguasaan\(outcome\.percobaan_ke, locale\)/.test(hb),
        "the result page's «Baca lagi» block has no «Saran dari Uji Penguasaan, Kesempatan ke-{n}» eyebrow");
      return c.verdict("the eyebrows are Daisy's §8 words; {n} is the shown sitting's outcome.percobaan_ke, never post_percobaan_ke, and nothing is said without one; the result page's «Baca lagi» block carries the same eyebrow");
    },
  },
  {
    id: "ARC-C503",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kartu = [K("PERLU_SEGERA", "a"), K("KUAT", "b"), K("WAJIB", "c"), K("KUAT", "d"), K("DISARANKAN", "e")];
      const semuaKuat = [K("KUAT", "a"), K("KUAT", "b")];
      const r = anak(repoRoot, IMPOR + `const kartu = ${JSON.stringify(kartu)}; const semua = ${JSON.stringify(semuaKuat)};`
        + "const blok = (k, d) => r(h(B.BlokPemetaan, { kartu: k, disampingSertifikasi: d, locale: 'id' }));"
        + "process.stdout.write(JSON.stringify({ "
        + "disamping: sb.kartuPemetaan(kartu, true).map((x) => x.kode), tanpa: sb.kartuPemetaan(kartu, false).map((x) => x.kode), "
        + "semua: sb.kartuPemetaan(semua, true).map((x) => x.kode), "
        // RESTATED (Sharon's R5-C ruling (a), 21:53Z): beside a certifying result that PASSED, no Pemetaan Awal card at all
        + "lulus: sb.kartuPemetaan(kartu, true, true).map((x) => x.kode), "
        + "htmlLulus: r(h(B.BlokPemetaan, { kartu, disampingSertifikasi: true, disampingLulus: true, locale: 'id' })), "
        + "htmlDisamping: blok(kartu, true), htmlTanpa: blok(kartu, false), htmlSemua: blok(semua, true), htmlSemuaTanpa: blok(semua, false) }));");
      const o = r.out as Record<string, string[] & string> | null;
      if (!c.expect(r.ok && !!o, `could not run kartuPemetaan / BlokPemetaan: ${r.err}`) || !o) return c.verdict("");
      c.expect(JSON.stringify(o.disamping) === JSON.stringify(["a", "c", "e"]), `beside a certifying result the KUAT cards are not dropped in order: ${JSON.stringify(o.disamping)}`);
      c.expect(JSON.stringify(o.tanpa) === JSON.stringify(["a", "b", "c", "d", "e"]), `with no certifying result beside it a card is dropped: ${JSON.stringify(o.tanpa)}`);
      c.expect(Array.isArray(o.semua) && o.semua.length === 0, `every card KUAT, beside a certifying result: ${JSON.stringify(o.semua)} left`);
      // R5-C (a): passed → no card; not passed → the cards that are not KUAT (above); no certifying result → every card (above)
      c.expect(Array.isArray(o.lulus) && o.lulus.length === 0, `R5-C: beside a certifying «Lulus» the Pemetaan Awal still has cards: ${JSON.stringify(o.lulus)}`);
      c.expect(o.htmlLulus === "", `R5-C: beside a certifying «Lulus» the Pemetaan Awal block is drawn: ${String(o.htmlLulus).slice(0, 120)}`);
      const kuat = (telling("map.tier.KUAT" as HleEvent) as { default?: string })?.default ?? "\u0000";
      const arti = (telling("map.tingkat.arti" as HleEvent) as { default?: string })?.default ?? "\u0000";
      const awal = "Saran dari Pemetaan Awal";
      c.expect(o.htmlDisamping.includes(awal) && !o.htmlDisamping.includes(kuat) && o.htmlDisamping.includes(arti),
        "beside a certifying result the block is not «Saran dari Pemetaan Awal» with tier marks and map.tingkat.arti, and no «Sudah kuat»");
      c.expect(o.htmlTanpa.includes(kuat) && o.htmlTanpa.includes(awal), "with no certifying result beside it «Sudah kuat» is not kept");
      c.expect(o.htmlSemua === "", `every card KUAT beside a certifying result: the block is drawn (${o.htmlSemua.slice(0, 120)}); Daisy: not drawn at all, eyebrow included`);
      c.expect(o.htmlSemuaTanpa.includes(kuat) && o.htmlSemuaTanpa.includes(arti), "every card KUAT and no certifying result: the block is not drawn as before");
      return c.verdict("beside a certifying «Lulus» no Pemetaan Awal card (R5-C); beside «Belum lulus» the KUAT cards go and the rest keep their order; otherwise KUAT stays; an all-KUAT block beside it is not drawn; map.tingkat.arti only under a shown tier mark");
    },
  },
  {
    id: "ARC-C504",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let blok = "", saran = "";
      try { blok = kode(readFileSync(join(repoRoot, BLOK), "utf8")); saran = kode(readFileSync(join(repoRoot, SARAN), "utf8")); } catch { /* */ }
      if (!c.expect(blok.length > 0 && saran.length > 0, `${BLOK} or ${SARAN} is missing`)) return c.verdict("");
      const propsPem = /export function BlokPemetaan\(\{([^}]*)\}/.exec(blok)?.[1] ?? "";
      const propsPen = /export function BlokPenguasaan\(\{([^}]*)\}/.exec(blok)?.[1] ?? "";
      // RESTATED (R5-C (a), Sharon's condition 1): its only new input is whether the certifying result beside it passed
      c.expect(/kartu/.test(propsPem) && /disampingSertifikasi/.test(propsPem) && /disampingLulus/.test(propsPem) && !/outcome|peta\b|pelajaran/.test(propsPem),
        `BlokPemetaan takes more than its own cards and the two «beside» flags, or not the «passed» one: {${propsPem}}`);
      c.expect(/outcome/.test(propsPen) && /peta/.test(propsPen) && !/kartu|disampingSertifikasi/.test(propsPen),
        `BlokPenguasaan takes a Pemetaan Awal card or flag: {${propsPen}}`);
      const fBaca = /export function bacaLagiHasil\(([\s\S]*?)\)\s*:/.exec(saran)?.[1] ?? "";
      c.expect(/outcome/.test(fBaca) && !/kartuPemetaan|pre_in_force|petaAwal/.test(saran.slice(saran.indexOf("export function bacaLagiHasil"))),
        "bacaLagiHasil reads something of the Pemetaan Awal");
      for (const f of [BAB, PETA]) {
        let src = "";
        try { src = kode(readFileSync(join(repoRoot, f), "utf8")); } catch { /* */ }
        const samping = /disampingSertifikasi=\{([^}]*)\}/.exec(src)?.[1] ?? "";
        // RESTATED (row 5b, Daisy; Sharon's approval of C-R5-1): the flag asks the state explicitly, so a sitting the record
        // does not count is never «a certifying result beside it» (~~`^hasilUji\?\.bersertifikasi === true$`~~)
        c.expect(/^hasilUji\?\.bersertifikasi === true && hasilUji\?\.keadaan === "RESMI"$/.test(samping.trim()),
          `${f}: the Pemetaan Awal block's «beside» flag is «${samping}», not only whether the result in force is an official certifying one`);
        const lulus = /disampingLulus=\{([^}]*)\}/.exec(src)?.[1] ?? "";
        c.expect(/^hasilUji\?\.bersertifikasi === true && hasilUji\?\.keadaan === "RESMI" && hasilUji\?\.lulus === true$/.test(lulus.trim()),
          `${f}: R5-C: the «passed» flag is «${lulus}», not the same sitting's keadaan RESMI && bersertifikasi && lulus === true`);
        c.expect(!/petaAwal[^;\n]*petaUji|petaUji[^;\n]*petaAwal/.test(src), `${f}: one block's cards are computed from the other's`);
      }
      return c.verdict("BlokPemetaan takes its own cards and the «beside» flag only, BlokPenguasaan the Uji Penguasaan sitting's own outcome and map only; nothing merges or subtracts one from the other");
    },
  },
  {
    id: "ARC-C505",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sertifikasi = [K("BACA_LAGI", "a"), K("BACA_LAGI", "b")];
      const r = anak(repoRoot, IMPOR + `const k = ${JSON.stringify(sertifikasi)};`
        + "process.stdout.write(JSON.stringify({ sisa: sb.kartuPemetaan(k, false).length + sb.kartuPemetaan(k, true).length, "
        + "html: r(h(B.BlokPemetaan, { kartu: k, disampingSertifikasi: false, locale: 'id' })) + r(h(B.BlokPemetaan, { kartu: k, disampingSertifikasi: true, locale: 'id' })) }));");
      const o = r.out as { sisa: number; html: string } | null;
      if (!c.expect(r.ok && !!o, `could not run the Pemetaan Awal block: ${r.err}`) || !o) return c.verdict("");
      c.expect(o.sisa === 0, `a certifying sitting's map (BACA_LAGI rows) fed to the Pemetaan Awal block leaves ${o.sisa} card(s)`);
      c.expect(o.html === "", `a certifying sitting's map fed to the Pemetaan Awal block is drawn: ${o.html.slice(0, 160)}`);
      return c.verdict("the Pemetaan Awal block refuses BACA_LAGI rows: a certifying sitting's map fed to it draws nothing");
    },
  },
  {
    id: "ARC-C507",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let src = "";
      try { src = kode(readFileSync(join(repoRoot, BAB), "utf8")); } catch { /* reported */ }
      if (!c.expect(src.length > 0, `${BAB} is missing`)) return c.verdict("");
      // RESTATED (AR-C L-166, Daisy's kesempatan_tersedia): the line's words are computed once (teksBaris: the approved
      // retake's instrument, the attempt left with its number) and drawn under the same condition
      const syarat = /\{(?:baris|teksBaris) && \(([^)]*)\) \? \(/.exec(src)?.[1] ?? "";
      c.expect(/p\.langkah === "PENGUASAAN" \|\| adaSaranAwal$/.test(syarat.trim()),
        `the step card's map line is drawn on «${syarat}», not only while the Pemetaan Awal block draws cards (adaSaranAwal)`);
      // RESTATED (row 5b): the same «beside» flag as BlokPemetaan's, now asking the state (~~`hasilUji?.bersertifikasi === true`~~)
      // RESTATED (R5-C): the block's own rule, with its «passed» flag too
      c.expect(/const adaSaranAwal = kartuPemetaan\(petaAwal, hasilUji\?\.bersertifikasi === true && hasilUji\?\.keadaan === "RESMI", hasilUji\?\.bersertifikasi === true && hasilUji\?\.keadaan === "RESMI" && hasilUji\?\.lulus === true\)\.length > 0;/.test(src),
        "adaSaranAwal is not the Pemetaan Awal block's own rule (kartuPemetaan with the same «beside» flag)");
      return c.verdict("the step card speaks of the map's cards only while the Pemetaan Awal block draws them");
    },
  },
{
    id: "ARC-C508",
    run: async () => {
      const c = new Checks();
      const P = (langkah: string): siklus.Posisi =>
        ({ langkah, indeks: 4, pelajaranSelesai: 3, pelajaranTotal: 3, selesai: langkah === "HASIL" } as unknown as siklus.Posisi);
      const kasus: Array<[string, boolean, string | null]> = [
        ["HASIL", false, null], ["HASIL", true, null], ["PEMETAAN", false, null],
        ["PETA", false, "map.intro"], ["PELAJARAN", false, "map.intro"], ["PELAJARAN", true, "siklus.siap.arti"],
      ];
      for (const [l, semua, mau] of kasus) {
        const dapat = siklus.barisLangkah(P(l), semua);
        c.expect(dapat === mau, `R5-A: barisLangkah on ${l} (every lesson read: ${semua}) says ${dapat}, expected ${mau}`);
      }
      return c.verdict("the step card's line: the map's intro or the L-46 line on the reading steps only; nothing on «Selesai» or before the Pemetaan Awal");
    },
  },
  {
    id: "ARC-C509",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let src = "";
      try { src = readFileSync(join(repoRoot, PETA), "utf8"); } catch { /* reported */ }
      if (!c.expect(src.length > 0, `${PETA} is missing`)) return c.verdict("");
      const salah = (k: string): string[] => {
        const f: string[] = [];
        const kepala = /<div className="pin-head">([\s\S]*?)<\/div>/.exec(k)?.[1] ?? "";
        if (!/<h1 className="pin-h1">\{s\("map\.title"\)\}<\/h1>/.test(kepala)) f.push("the h1 (map.title) is not drawn unconditionally");
        // every piece drawn under adaPetaAwal (the eyebrow above the h1, the intro below it)
        const gated = [...kepala.matchAll(/\{adaPetaAwal \? (?:\(\s*)?([\s\S]*?)(?:\s*\))? : null\}/g)].map((m) => m[1]).join("\n");
        for (const key of ["pretest.done", "map.intro"]) {
          const semua = (kepala.match(new RegExp(`s\\("${key.replace(".", "\\.")}"\\)`, "g")) ?? []).length;
          const dalam = (gated.match(new RegExp(`s\\("${key.replace(".", "\\.")}"\\)`, "g")) ?? []).length;
          if (semua !== 1 || dalam !== 1) f.push(`${key} is drawn ${semua} time(s) in the header, ${dalam} of them only while the Pemetaan Awal block draws cards (adaPetaAwal)`);
        }
        return f;
      };
      const f = salah(kode(src));
      c.expect(f.length === 0, `R5-B: /peta's header: ${f.join("; ")}`);
      const tanam = salah(`<div className="pin-head">
          <p className="pin-eyebrow">{s("pretest.done")}</p>
          <h1 className="pin-h1">{s("map.title")}</h1>
          <p className="pin-intro">{s("map.intro")}</p>
        </div>`);
      c.expect(tanam.length > 0, "R5-B plant: the header as built at 3b8d047e passes the check");
      return c.verdict("/peta's eyebrow and intro are drawn only while the Pemetaan Awal block draws cards; the h1 stays; the plant (the header as built) is caught");
    },
  },
  {
    id: "ARC-C510",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const w = telling("map.kosong" as HleEvent) as { default?: string; en?: string } | undefined;
      c.expect(w?.default === "Tidak ada bagian yang disarankan untuk dibaca sekarang. Semua pelajaran tetap bisa dibuka kapan saja."
        && w?.en === "Nothing is suggested for reading right now. Every lesson can still be opened at any time.",
        `map.kosong is not Daisy's words: «${w?.default}» / «${w?.en}»`);
      let src = "";
      try { src = readFileSync(join(repoRoot, PETA), "utf8"); } catch { /* reported */ }
      if (!c.expect(src.length > 0, `${PETA} is missing`)) return c.verdict("");
      const salah = (k: string): string[] => {
        const f: string[] = [];
        if (!/const adaSaranUji = bacaLagiHasil\(hasilUji, petaUji, lessons\)\.length > 0 && judulSaranPenguasaan\(hasilUji\?\.percobaan_ke, locale\) !== null;/.test(k)) {
          f.push("/peta does not know whether the Uji Penguasaan block draws (adaSaranUji, the chapter page's rule)");
        }
        const n = (k.match(/s\("map\.kosong"\)/g) ?? []).length;
        // RESTATED after r26 (R2-KOSONG-01): drawn as the shared Empty state (Kosong «belum»), never a bare line
        if (n !== 1 || !/\{!adaPetaAwal && !adaSaranUji \? <Kosong jenis="belum" kalimat=\{s\("map\.kosong"\)\} \/> : null\}/.test(k)) {
          f.push(`map.kosong is drawn ${n} time(s), not once, as the Empty state (Kosong), and only when neither block draws (!adaPetaAwal && !adaSaranUji)`);
        }
        if (!/\{berikutnya \? \(/.test(k)) f.push("the lesson link (berikutnya) is gone");
        return f;
      };
      const f = salah(kode(src));
      c.expect(f.length === 0, `/peta with nothing to draw: ${f.join("; ")}`);
      c.expect(salah(`const x = 1; {berikutnya ? (<a/>) : null}`).length > 0, "plant (/peta without map.kosong) passes the check");
      return c.verdict("map.kosong in Daisy's words, drawn on /peta once and only when neither block draws; the lesson link stays; the plant is caught");
    },
  },
];
