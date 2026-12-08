/**
 * AR-79 · AR-C row 2: THE RESULT IN FORCE ON EVERY SCREEN THAT SHOWS A RESULT (C-1's consumers; Sharon's C-1 conditions;
 * Daisy's ARC-KATA §3, L-54). Red first.
 *
 *   ARC-C201  the eleven my_cycle_state consumers, read from source (§3a): CycleState carries pre_in_force and
 *             post_in_force; every read of a RESULT (outcome, readingMap, review, myCertificate, sesiDihitungUlang,
 *             noteResultSeen) on a cycle state is given the sitting in force, never pre_session or post_session, so the
 *             open retake's id never reaches them (Sharon: «never call outcome, map or review with the open retake's
 *             id»); a page that shows a result asks for the result in force and not for a finalised latest sitting, so
 *             the result page and «Apa berikutnya» answer while a retake is open (L-54: «the result page never 404s
 *             while a retake is open»); the test pages still resume the latest begun sitting (the pinned case: the test
 *             page resumes attempt 2); the result page labels its result as the earlier attempt's when the latest begun
 *             sitting is not the one in force, and offers «Lanjutkan Uji Penguasaan» to the test page. A plant puts
 *             post_session back on the result page and must be caught.
 *   ARC-C202  the approved retake on the result (Daisy's ARC-KATA §5; L-56, L-57): hasil.ulang_disetujui has Daisy's words
 *             and hasil.ulang_boleh is unchanged; the certifying result, rendered, says «Kesempatan berikutnya sudah
 *             disetujui.» with «Mulai Uji Penguasaan» to the test page once a retake is approved, and hasil.ulang_boleh
 *             before any approval, never both; the result page asks percobaan_saya (kesempatanSaya) on the chapter's Uji
 *             Penguasaan and offers the same on a non-certifying result; «Apa berikutnya» offers it too. (The home and
 *             the chapter panel follow the step derivation, row 3, C-2.)
 *   ARC-C203  §3's words (Daisy's ARC-KATA §3 and «Row 2», ece87871; Sharon's ruling (a) on {m}): hasil.ulang_berjalan
 *             is the numbered sentence and the result page fills {m} from my_cycle_state's post_percobaan_ke (the open
 *             attempt's own ordinal, never its id) and {n} from the result in force's percobaan_ke, rendering neither
 *             placeholder raw; Hasil Belajar's chapter row and the teacher's learner page, which have no ordinals, say
 *             hasil.ulang_berjalan_ringkas in Daisy's words; no surface still draws hasil.ulang_berjalan without numbers.
 *   ARC-C204  §4, the teacher's attempts (Daisy's ARC-KATA §4; L-43, L-55; Sharon's ruling (b) and L-134): the teacher's
 *             record reads berlaku_murid_kelas and groups each Uji Penguasaan by it (pengajar.kelompokHasil, pure, driven
 *             here): the sitting in force first («Hasil yang berlaku»), earlier attempts folded under «Kesempatan
 *             sebelumnya ({n})», each «Kesempatan ke-{n}»; with a retake open, attempt 1 is in force; an overridden
 *             sitting in force (no learner.result row) stays the one in force, read «Tidak dapat dihitung», and never
 *             promotes an earlier attempt; a failed read groups nothing (the rows as before, no claim of which is in
 *             force); «Minta membaca lagi» only on the row in force.
 *   ARC-C205  L-66 (Sharon's ruling 02:11Z): the chapter's certificate page finds the CERTIFICATE HELD through the learner's
 *             own certificate rows for the chapter (myCertificates + tugasSertifikatSaya, the list's own lookup) first, and the result in force only when none is held (so a first pass is still issued on load);
 *             never the result in force first. ARC-C206 (app) proves it through four later states.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { telling, type HleEvent } from "../src/lib/hle";

/** A cycle-state variable (state, st, s0 ...) passed to a result read with its latest-begun sitting. */
const BACA_HASIL = /\b(?:outcome|readingMap|review|myCertificate|sesiDihitungUlang|noteResultSeen)\(\s*db\s*,\s*(?:state|st)\??\.(?:pre|post)_session\b/;
/** A page refusing because the latest begun sitting is not finalised (the 404 while a retake is open). */
const TOLAK_TERAKHIR = /if \(!state\.(?:pre|post)_session \|\| state\.(?:pre|post)_status !== "FINALIZED"\) notFound\(\)/;

const KONSUMEN = [
  "src/app/belajar/page.tsx",
  "src/app/belajar/[tugas]/page.tsx",
  "src/app/belajar/[tugas]/hasil/page.tsx",
  "src/app/belajar/[tugas]/peta/page.tsx",
  "src/app/belajar/[tugas]/pemetaan/page.tsx",
  "src/app/belajar/[tugas]/penguasaan/page.tsx",
  "src/app/belajar/[tugas]/lanjut/page.tsx",
  "src/app/belajar/[tugas]/sertifikat/page.tsx",
  "src/lib/hasil-belajar.ts",
];

const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");

export const arcC2Tests: SelfTest[] = [
  {
    id: "ARC-C201",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };

      const mesin = baca("src/lib/assessment-engine/index.ts");
      const tipe = /export type CycleState = \{([\s\S]*?)\};/.exec(mesin)?.[1] ?? "";
      c.expect(/pre_in_force: string \| null/.test(tipe) && /post_in_force: string \| null/.test(tipe),
        "CycleState does not carry pre_in_force and post_in_force (migration 319's two appended columns)");
      const kosong = /export async function cycleState[\s\S]*?\n\}/.exec(mesin)?.[0] ?? "";
      c.expect(/pre_in_force: null/.test(kosong) && /post_in_force: null/.test(kosong), "cycleState()'s empty answer does not name pre_in_force and post_in_force");

      // every consumer: no result read on the latest begun sitting
      for (const f of KONSUMEN) {
        const src = baca(f);
        if (!c.expect(src.length > 0, `${f} is missing`)) continue;
        const m = BACA_HASIL.exec(src);
        c.expect(!m, `${f} reads a result with the latest begun sitting (${m?.[0]}): an open retake's id reaches it; read the sitting in force`);
        c.expect(!TOLAK_TERAKHIR.test(src), `${f} refuses (notFound) when the latest begun sitting is not finalised: the result is hidden while a retake is open (L-54)`);
      }
      // the plant: the result page's own reads put back on post_session must be caught by the same rule
      const hasil = baca("src/app/belajar/[tugas]/hasil/page.tsx");
      const tanam = hasil.replace(/state\.post_in_force/g, "state.post_session");
      c.expect(tanam !== hasil && BACA_HASIL.test(tanam), "the plant (post_in_force put back to post_session on the result page) is not caught");

      // the pages that show a result ask for the one in force
      c.expect(/if \(!state\.post_in_force\) notFound\(\)/.test(hasil) && /engine\.outcome\(db, state\.post_in_force\)/.test(hasil),
        "the result page does not show the result in force (notFound only when there is none; outcome of post_in_force)");
      const lanjut = baca("src/app/belajar/[tugas]/lanjut/page.tsx");
      c.expect(/if \(!state\.post_in_force\) notFound\(\)/.test(lanjut) && /engine\.outcome\(db, state\.post_in_force\)/.test(lanjut),
        "«Apa berikutnya» does not follow the result in force");
      c.expect(/engine\.readingMap\(db, state\.pre_in_force\)/.test(baca("src/app/belajar/[tugas]/peta/page.tsx")),
        "the Pemetaan Awal map does not read the Pemetaan Awal in force");
      c.expect(/engine\.outcome\(db, state\.post_in_force\)/.test(baca("src/app/belajar/page.tsx")),
        "the home's chapter verdict is not the result in force");
      c.expect(/state\?\.post_in_force \?\? \(await lama\(\)\)/.test(baca("src/app/belajar/[tugas]/sertifikat/page.tsx")),
        "the certificate page does not look for the certificate of the result in force");
      c.expect(/state\.post_in_force \|\| state\.pre_in_force/.test(baca("src/lib/hasil-belajar.ts")),
        "adaHasilTertutup does not count a result in force (a closed chapter with a retake open is missed)");

      // the test pages still resume the latest begun sitting (the pinned case: the test page resumes attempt 2)
      // RESTATED (AR-C, L-166, Sharon (A) 07:38Z): a new attempt also starts for one left under the limit (ulang), so the
      // finished sitting is resumed only when neither applies
      c.expect(/sesi=\{sekaliLagi( \|\| ulang)? \? null : state\.post_session\}/.test(baca("src/app/belajar/[tugas]/penguasaan/page.tsx")),
        "the Uji Penguasaan page no longer resumes the latest begun sitting");
      c.expect(/sesi=\{sekaliLagi \? null : state\.pre_session\}/.test(baca("src/app/belajar/[tugas]/pemetaan/page.tsx")),
        "the Pemetaan Awal page no longer resumes the latest begun sitting");

      // L-54: the result is labelled as the earlier attempt's while a later one is open, with the way back to it
      // restated for AR-C row 3 (Sharon 08:44Z): «a later attempt is open» is the database's own open set (sesiTerbuka)
      c.expect(/const ulangBerjalan = state\.post_session !== null && state\.post_session !== state\.post_in_force && sesiTerbuka\(state\.post_status\)/.test(hasil),
        "the result page does not know that a later attempt is open (post_session is not the sitting in force and not finalised)");
      c.expect(/ulangBerjalan \? \([\s\S]{0,600}hasil\.ulang_berjalan[\s\S]{0,600}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}[\s\S]{0,200}siklus\.aksi\.penguasaan_lanjut/.test(hasil),
        "the result page does not label its result as the earlier attempt's (hasil.ulang_berjalan) with «Lanjutkan Uji Penguasaan» to the test page");
      return c.verdict("the result in force on every consumer of my_cycle_state; the open retake's id reaches no result read; the result page and «Apa berikutnya» answer while a retake is open and say so; the test pages resume the open sitting; the post_session plant is caught");
    },
  },
  {
    id: "ARC-C202",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const disetujui = kata("hasil.ulang_disetujui");
      c.expect(disetujui.default === "Kesempatan berikutnya sudah disetujui." && disetujui.en === "Your next attempt has been approved.",
        `hasil.ulang_disetujui reads «${disetujui.default}» / «${disetujui.en}»; Daisy's §5: «Kesempatan berikutnya sudah disetujui.» / «Your next attempt has been approved.»`);
      const mulai = kata("siklus.aksi.penguasaan");
      c.expect(mulai.default === "Mulai Uji Penguasaan" && mulai.en === "Start the Mastery Check", `siklus.aksi.penguasaan reads «${mulai.default}» / «${mulai.en}»`);
      // RESTATED (E1, ARE-K01, Daisy 7 Dec): hasil.ulang_boleh is reworded («belum dapat dikerjakan lagi», no «dapat mengerjakan … lagi»); its
      // CONDITION is still §5's: drawn only with nothing on offer and no approval (checked below)
      c.expect((kata("hasil.ulang_boleh").default ?? "").startsWith("Uji Penguasaan ini belum dapat dikerjakan lagi"), "hasil.ulang_boleh is not Daisy's reworded line (E1)");

      // the certifying result, rendered, below the mark: approved and not approved
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/siklus/HasilBersertifikasi.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        "  const outcome = { diagnostik: false, bersertifikasi: true, lulus: false, ringkasan: { correct: 2, item_total: 5 }, percobaan_ke: 1, tujuan_gerbang_kode: [], tujuan_ulang: [] };" +
        "  const r = (disetujui) => renderToStaticMarkup(h(K, { outcome, peta: [], pelajaran: [], tugas: 't', locale: 'id', dihitungUlang: false, sertifikat: null, disetujui }));" +
        "  process.stdout.write(JSON.stringify({ ya: r(true), tidak: r(false) }));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let r: { ya: string; tidak: string } | null = null;
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0 && !!r, `could not render the certifying result: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`) && r) {
        const boleh = kata("hasil.ulang_boleh").default ?? "";
        c.expect(r.ya.includes("data-ulang-disetujui") && r.ya.includes(disetujui.default ?? "\u0000") && /href="\/belajar\/t\/penguasaan"[^>]*>Mulai Uji Penguasaan</.test(r.ya) && !r.ya.includes(boleh),
          "an approved retake on a certifying result: not «Kesempatan berikutnya sudah disetujui.» with «Mulai Uji Penguasaan» to the test page, or hasil.ulang_boleh still beside it");
        c.expect(r.tidak.includes(boleh) && !r.tidak.includes("data-ulang-disetujui"), "before any approval, the certifying result does not say hasil.ulang_boleh alone");
      }
      const hasil = baca("src/app/belajar/[tugas]/hasil/page.tsx");
      c.expect(/kesempatanSaya\(state\.post_assignment\)/.test(hasil) && /disetujui=\{disetujui\}/.test(hasil),
        "the result page does not ask whether a retake is approved (percobaan_saya on the chapter's Uji Penguasaan) or does not tell the certifying result");
      c.expect(/disetujui \? \([\s\S]{0,500}hasil\.ulang_disetujui[\s\S]{0,400}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}[\s\S]{0,200}siklus\.aksi\.penguasaan"/.test(hasil.slice(hasil.indexOf(") : (") )),
        "a non-certifying result does not offer the approved retake (hasil.ulang_disetujui with «Mulai Uji Penguasaan»)");
      const lanjut = baca("src/app/belajar/[tugas]/lanjut/page.tsx");
      c.expect(/kesempatanSaya\(state\.post_assignment\)/.test(lanjut) && /disetujui \? \([\s\S]{0,500}hasil\.ulang_disetujui[\s\S]{0,400}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}[\s\S]{0,200}siklus\.aksi\.penguasaan"/.test(lanjut),
        "«Apa berikutnya» does not offer the approved retake");
      return c.verdict("the approved retake is offered on the result (both kinds) and on «Apa berikutnya» in Daisy's words; hasil.ulang_boleh only before any approval");
    },
  },
  {
    id: "ARC-C203",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const ber = kata("hasil.ulang_berjalan"), ring = kata("hasil.ulang_berjalan_ringkas");
      c.expect(ber.default === "Kesempatan ke-{m} sedang berjalan. Hasil di bawah ini dari Kesempatan ke-{n}." && ber.en === "Attempt {m} is in progress. The result below is from Attempt {n}.",
        `hasil.ulang_berjalan reads «${ber.default}» / «${ber.en}»; Daisy's §3 is the numbered sentence`);
      c.expect(ring.default === "Kesempatan berikutnya sedang berjalan. Hasil yang tampil dari kesempatan sebelumnya." && ring.en === "The next attempt is in progress. The result shown is from the previous attempt.",
        `hasil.ulang_berjalan_ringkas reads «${ring.default}» / «${ring.en}»; Daisy's «Row 2» (ece87871)`);
      const mesin = baca("src/lib/assessment-engine/index.ts");
      c.expect(/post_percobaan_ke: number \| null/.test(/export type CycleState = \{([\s\S]*?)\};/.exec(mesin)?.[1] ?? "") && /post_percobaan_ke: null/.test(mesin),
        "CycleState does not carry post_percobaan_ke (319's ninth column), or cycleState()'s empty answer does not name it");
      const hasil = baca("src/app/belajar/[tugas]/hasil/page.tsx");
      c.expect(/s\("hasil\.ulang_berjalan"\)[\s\S]{0,40}\.replace\("\{m\}", format\.number\(state\.post_percobaan_ke, locale\)\)[\s\S]{0,40}\.replace\("\{n\}", format\.number\(outcome\.percobaan_ke, locale\)\)/.test(hasil),
        "the result page does not fill {m} from state.post_percobaan_ke and {n} from the result in force's percobaan_ke");
      c.expect(/const ulangBerjalan = [^;]*typeof state\.post_percobaan_ke === "number" && typeof outcome\.percobaan_ke === "number"/.test(hasil),
        "the result page can draw the numbered sentence without both ordinals (a raw {m} or {n} on screen)");
      for (const f of ["src/components/laporan/KomposisiMurid.tsx", "src/app/mengajar/[kelas]/murid/[orang]/page.tsx"]) {
        const src = baca(f);
        c.expect(/hasil\.ulang_berjalan_ringkas/.test(src) && !/"hasil\.ulang_berjalan"/.test(src), `${f} does not say hasil.ulang_berjalan_ringkas (it has no ordinals), or still draws the numbered sentence`);
      }
      return c.verdict("the numbered sentence on the result page with both ordinals from the database; the short one, in Daisy's words, where there are none");
    },
  },
  {
    id: "ARC-C204",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      for (const [k, id, en] of [["mengajar.kesempatan.berlaku", "Hasil yang berlaku", "Result in force"],
        ["mengajar.kesempatan.sebelumnya", "Kesempatan sebelumnya ({n})", "Earlier attempts ({n})"],
        ["hasil.percobaan_ke", "Kesempatan ke-{n}", "Attempt {n}"],
        // Daisy (be887731) on Sharon's C-RW1: no official result for this attempt, naming no cause
        ["mengajar.baris.tanpa_hasil_resmi", "Tidak ada hasil resmi untuk kesempatan ini.", "There is no official result for this attempt."]] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's §4: «${id}» / «${en}»`);
      }
      type Baris = { assessment_assignment_id: string; mode: string; session_id: string; percobaan_ke: number | null; berlaku: boolean; dapat_dihitung?: boolean };
      type Kelompok = { tugas: string; berlaku: { sesi: string; percobaanKe: number | null; tidakDihitung?: boolean; tanpaBukti?: boolean }; sebelumnya: Array<{ sesi: string; percobaanKe: number | null; tidakDihitung?: boolean; tanpaBukti?: boolean }> };
      const ajar = await import("../src/lib/pengajar").catch(() => null) as null | { kelompokHasil?: (d: unknown[], b: Baris[] | null) => { uji: Kelompok[]; lain: Array<{ sesi: string }> } };
      const kelompokHasil = ajar?.kelompokHasil;
      if (c.expect(typeof kelompokHasil === "function", "pengajar.kelompokHasil (the teacher's grouping by the result in force) is missing") && kelompokHasil) {
        const h = (sesi: string, mode = "POST_TEST") => ({ sesi, mode, penguasaan: 0.5, judul: "Uji", batas: 0.6, dihitungUlang: false, asli: null, alasan: null, gerbang: true });
        // RESTATED (Sharon C-B2, 09:39Z): the L-134 signal is each sitting's own (berlaku_murid_kelas.dapat_dihitung), no longer
        // a set taken from daftar_pengerjaan's latest-begun row; same cases, same expectations
        const b = (session_id: string, percobaan_ke: number, berlaku: boolean, mode = "POST_TEST", aa = "A", dapat = true): Baris =>
          ({ assessment_assignment_id: aa, mode, session_id, percobaan_ke, berlaku, dapat_dihitung: dapat });
        // RESTATED (Sharon's C-RW1, 03:15Z): «Tidak dapat dihitung» (!) only where the database's L-134 signal names the
        // sitting (daftar_pengerjaan.dihitung = false); no learner.result row and no signal (a non-official channel, INV-20)
        // is «no official result» (?), never «Tidak dapat dihitung»
        const tanda = (x: { tidakDihitung?: boolean; tanpaBukti?: boolean }) => (x.tidakDihitung ? "!" : "") + (x.tanpaBukti ? "?" : "");
        const ringkas = (r: { uji: Kelompok[]; lain: Array<{ sesi: string }> }) =>
          r.uji.map((k) => `${k.tugas}:${k.berlaku.sesi}/${k.berlaku.percobaanKe}${tanda(k.berlaku)}[${k.sebelumnya.map((x) => `${x.sesi}/${x.percobaanKe}${tanda(x)}`).join(",")}]`).join(";")
          + `|${r.lain.map((x) => x.sesi).join(",")}`;
        const kasus: Array<[unknown[], Baris[] | null, string, string]> = [
          [[h("u1"), h("u2"), h("p1", "PRE_TEST")], [b("u2", 2, true), b("u1", 1, false)], "A:u2/2[u1/1]|p1", "two finalised attempts: attempt 2 in force, attempt 1 folded under it; the Pemetaan Awal as before"],
          [[h("u1")], [b("u1", 1, true)], "A:u1/1[]|", "THE PINNED CASE, a retake open: attempt 1 is in force, nothing folded"],
          [[h("u1")], [b("u2", 2, true, "POST_TEST", "A", false), b("u1", 1, false)], "A:u2/2![u1/1]|", "L-134, the overridden sitting in force (no learner.result row, the database's signal names it): it stays in force, «Tidak dapat dihitung», and attempt 1 is never promoted"],
          [[h("u1")], [b("u2", 2, true), b("u1", 1, false)], "A:u2/2?[u1/1]|", "C-RW1: the sitting in force with no learner.result row and NO L-134 signal (a non-official channel): «no official result», never «Tidak dapat dihitung»; attempt 1 is never promoted"],
          [[h("u2")], [b("u2", 2, true), b("u1", 1, false)], "A:u2/2[u1/1?]|", "C-RW1: an earlier attempt with no row and no signal is «no official result» too"],
          [[h("u1"), h("u2")], null, "|u1,u2", "the read failed: nothing is grouped or called in force; the rows as before"],
          [[h("u1"), h("x9")], [b("u1", 1, true)], "A:u1/1[]|x9", "a result the read does not list (another class) stays a plain row"],
        ];
        for (const [d, br, mau, apa] of kasus) {
          let dapat = "";
          try { dapat = ringkas(kelompokHasil(d, br)); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `${apa}: «${dapat}» (expected «${mau}»)`);
        }
      }
      const ajarSrc = baca("src/lib/pengajar.ts");
      c.expect(/c\.rpc\("berlaku_murid_kelas", \{ p_class: kelasId, p_learner: orang \}\)/.test(ajarSrc) && /kelompok: kelompokHasil\(/.test(ajarSrc),
        "the teacher's record does not read berlaku_murid_kelas, or does not group by it");
      // C-RW1, restated by Sharon C-B2 (09:39Z): the signal is the database's, per sitting: berlaku_murid_kelas.dapat_dihitung
      c.expect(/b\.dapat_dihitung === false/.test(ajarSrc) && !/takTerhitung/.test(ajarSrc)
        && /kelompokHasil\(catatan\.daftarHasil, berlakuGalat \? null : rows<BarisBerlaku>\(berlakuData\)\)/.test(ajarSrc),
        "the teacher's record does not take «Tidak dapat dihitung» from the database's L-134 signal (daftar_pengerjaan, per sitting)");
      const murid = baca("src/app/mengajar/[kelas]/murid/[orang]/page.tsx");
      c.expect(/data-hasil-berlaku=""[\s\S]{0,300}mengajar\.kesempatan\.berlaku/.test(murid), "the teacher's page does not label the row in force «Hasil yang berlaku»");
      c.expect(/<details[^>]*data-kesempatan-sebelumnya=""[\s\S]{0,300}mengajar\.kesempatan\.sebelumnya"\)\.replace\("\{n\}"/.test(murid), "earlier attempts are not folded under «Kesempatan sebelumnya ({n})»");
      c.expect((murid.match(/hasil\.percobaan_ke/g) ?? []).length >= 2, "the in-force row and the earlier attempts do not each say «Kesempatan ke-{n}»");
      c.expect(/k\.berlaku\.tidakDihitung \?[\s\S]{0,300}mengajar\.baris\.tidak_dihitung/.test(murid), "an overridden sitting in force is not read «Tidak dapat dihitung»");
      c.expect(/k\.berlaku\.tanpaBukti \? \(\s*<dd data-tanpa-bukti=""/.test(murid) && /x\.tanpaBukti \? <dd data-tanpa-bukti=""/.test(murid)
        && !/data-tanpa-bukti=""[^\n]*mengajar\.baris\.tidak_dihitung/.test(murid)
        && (murid.match(/<dd data-tanpa-bukti="">\{s\("mengajar\.baris\.tanpa_hasil_resmi"\)\}<\/dd>/g) ?? []).length === 2,
        "C-RW1: a sitting with no official result and no L-134 signal is not drawn apart from «Tidak dapat dihitung» (in force and earlier)");
      c.expect(/barisHasil\(h, true\)/.test(murid) && /barisHasil\(x, false\)/.test(murid) && /const barisHasil = \(h: [^)]*, minta: boolean\)/.test(murid)
        && /minta && h\.mode === "POST_TEST"/.test(murid),
        "«Minta membaca lagi» is not offered on the row in force only (earlier attempts drawn with minta=false)");
      return c.verdict("the teacher's attempts grouped by the database's in-force mark: in force first, earlier folded, each numbered; an overridden sitting in force never promotes an earlier one; a failed read claims nothing; «Minta membaca lagi» on the row in force only");
    },
  },
  {
    id: "ARC-C205",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      // ~~held first~~ struck (Sharon 02:35Z, ruling (i)): the sitting in force decides only ISSUANCE (V-6a); the certificate
      // HELD opens whenever the in-force sitting has none, through lama(), the list's own lookup
      const hal = baca("src/app/belajar/[tugas]/sertifikat/page.tsx");
      const aturan = (src: string) => ({
        masuk: /const sessionId = state\?\.post_in_force \?\? \(await lama\(\)\);/.test(src),
        terbit: /if \(!pilihan && passed && \(!detail \|\| !rendersCredential\(detail\.status\)\)\) \{\s*jawabTerbit = await issueIfEligible\(sesi\);/.test(src),
        cadang: /if \(!detail\) \{\s*const milik = await lama\(\);\s*const lain = milik && milik !== sesi \? await certificateForSession\(milik, pilihan\)/.test(src),
        lama: /const milik = await myCertificates\(\);\s*const tugasDari = await tugasSertifikatSaya\(milik\.map\(\(c\) => c\.session_id\)\);/.test(src),
      });
      const a = aturan(hal);
      c.expect(a.masuk && a.terbit, "the chapter's certificate page does not take the sitting in force for issuance (V-6a)");
      c.expect(a.cadang && a.lama, "the chapter's certificate page does not open the certificate held (lama(), the list's lookup) when the in-force sitting has none");
      // the plant: the fallback removed must be caught
      const tanam = hal.replace(/if \(!detail\) \{\s*const milik = await lama\(\);/, "if (false) { const milik = null;");
      c.expect(tanam !== hal && !aturan(tanam).cadang, "the plant (the held-certificate fallback removed) is not caught");
      return c.verdict("the chapter's certificate page: the sitting in force decides only issuance; the certificate held opens whenever it has none, by the list's lookup; the fallback's removal is caught");
    },
  },
  {
    id: "ARC-C207",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/siklus/HasilBersertifikasi.tsx");' +
        "  const K = m.default?.default ?? m.default;" +
        '  const km = await import("file://" + process.cwd() + "/src/components/laporan/KomposisiMurid.tsx");' +
        "  const KM = km.default?.default ?? km.default;" +
        "  const outcome = { diagnostik: false, bersertifikasi: true, lulus: false, ringkasan: { correct: 2, item_total: 5 }, percobaan_ke: 1, tujuan_gerbang_kode: [], tujuan_ulang: [] };" +
        "  const r = (o) => renderToStaticMarkup(h(K, { outcome, peta: [], pelajaran: [], tugas: 't', locale: 'id', dihitungUlang: false, sertifikat: null, ...o }));" +
        "  const bab = (tugas, bersertifikasi) => ({ tugas, judul: tugas, keadaan: 'SELESAI', bersertifikasi, tercapai: 'TERCAPAI', benar: 6, total: 6, awal: null, akhir: 1, ambang: 0.6, bagian: [], ulang: [] });" +
        "  const hb = renderToStaticMarkup(h(KM, { bab: [bab('Sertifikat', true), bab('Biasa', false)], locale: 'id' }));" +
        "  process.stdout.write(JSON.stringify({ terbuka: r({ ulangBerjalan: true, disetujui: true }), terbukaBoleh: r({ ulangBerjalan: true }), hb }));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let r: { terbuka: string; terbukaBoleh: string; hb: string } | null = null;
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0 && !!r, `could not render: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`) && r) {
        const boleh = kata("hasil.ulang_boleh").default ?? "\u0000";
        c.expect(!r.terbukaBoleh.includes(boleh) && !r.terbukaBoleh.includes("data-ulang-boleh") && !r.terbuka.includes("data-ulang-disetujui"),
          "(1) with a retake open the certifying result still draws hasil.ulang_boleh or hasil.ulang_disetujui (the banner must be the only next step)");
        const baris = [...r.hb.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
        const ser = baris.find((b) => b.includes("Sertifikat")) ?? "", biasa = baris.find((b) => b.includes("Biasa")) ?? "";
        c.expect(/class="pin-lk-jalur"[^>]*data-tanpa-jalur=""/.test(ser) && !/data-tanpa-jalur/.test(biasa),
          "(4) a certifying Hasil Belajar row still draws a bar track (or a non-certifying one lost its own)");
      }
      c.expect(/ulangBerjalan=\{terbuka\}/.test(baca("src/app/belajar/[tugas]/hasil/page.tsx")), "(1) the result page does not tell the certifying result that a retake is open");
      const css = baca("src/app/experience.css");
      c.expect(/\.pin-lk-jalur\[data-tanpa-jalur\]::before\s*\{\s*content:\s*none;?\s*\}/.test(css), "(4) the stylesheet still draws a track for a certifying row");
      c.expect(/\[data-kesempatan-sebelumnya\]\s*>\s*summary\s*\{\s*flex-wrap:\s*nowrap;?\s*\}/.test(css), "(3) «Kesempatan sebelumnya (n)» may still wrap its chevron off the summary's line");
      return c.verdict("with a retake open the banner is the only next step; the fold's chevron stays on its line; a certifying Hasil Belajar row draws no track");
    },
  },  {
    id: "ARC-C210",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      // Daisy's recapture verdict (ARC-KATA «Row 2 recapture judged», 7569a010)
      // R2-A: the «Kesempatan sebelumnya (n)» summary is one row, its chevron at the end; the nowrap must OUTRANK
      // .pin-disclosure > summary's wrap (ARC-C207's rule existed but lost the cascade: same specificity, earlier in the file)
      const css = baca("src/app/experience.css");
      const bungkus = css.search(/\.pin-disclosure > summary \{[^}]*flex-wrap: wrap/);
      const tahan = /\.pin-disclosure\[data-kesempatan-sebelumnya\] > summary \{\s*flex-wrap: nowrap;?\s*\}/.exec(css);
      c.expect(!!tahan, "R2-A: «Kesempatan sebelumnya (n)»'s nowrap does not outrank .pin-disclosure > summary (it needs .pin-disclosure[data-kesempatan-sebelumnya] > summary)");
      c.expect(bungkus >= 0, "R2-A: .pin-disclosure > summary's own rule is not where it was (the cascade check reads it)");
      // the chevron: down when closed, up when open, with no transition where motion is reduced (and so in captures)
      c.expect(/\.pin-disclosure\[open\] > summary > \.pin-chevron \{ transform: rotate\(180deg\); \}/.test(css)
        && /@media \(prefers-reduced-motion: reduce\) \{\s*\.pin-disclosure > summary > \.pin-chevron \{ transition: none; \}\s*\}/.test(css),
        "R2-A: the chevron still turns where motion is reduced (a capture can catch it mid-turn, pointing left)");
      // the history block and the class's assessments are not boxed into a third of the page
      const murid = baca("src/app/mengajar/[kelas]/murid/[orang]/page.tsx");
      c.expect((murid.match(/className="pin-facts pin-facts-catatan"/g) ?? []).length === 2
        && /\.pin-facts\.pin-facts-catatan \{ grid-template-columns: 1fr; \}/.test(css)
        && /\.pin-facts > \[data-kelompok-uji\] \{ grid-column: 1 \/ -1; \}/.test(css),
        "R2-A: the learner record's facts are still three narrow columns at 1280 (a result in force and its earlier attempts wrap)");
      // R2-C: a Hasil Belajar row says its verdict word first, at the count's weight: «Lulus · 6 dari 6 soal»
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const km = await import("file://" + process.cwd() + "/src/components/laporan/KomposisiMurid.tsx");' +
        "  const KM = km.default?.default ?? km.default;" +
        "  const bab = (tugas, bersertifikasi, tercapai) => ({ tugas, judul: tugas, keadaan: 'SELESAI', bersertifikasi, tercapai, benar: 6, total: 6, awal: null, akhir: 1, ambang: 0.6, bagian: [], ulang: [] });" +
        "  process.stdout.write(renderToStaticMarkup(h(KM, { bab: [bab('SerLulus', true, 'TERCAPAI'), bab('SerBelum', true, 'BELUM'), bab('Biasa', false, 'TERCAPAI'), bab('BiasaBelum', false, 'BELUM')], locale: 'id' })));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      if (c.expect(anak.status === 0, `could not render KomposisiMurid: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const nilai = (judul: string) => {
          const li = [...anak.stdout.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]).find((b) => b.includes(`>${judul}<`)) ?? "";
          // the figure span from its start to the end of the count (which may sit in its own span)
          return /<span class="pin-lk-nilai">([\s\S]*?soal(?:<\/span>)?)/.exec(li)?.[1] ?? "";
        };
        for (const [judul, mau] of [["SerLulus", "Lulus · 6 dari 6 soal"], ["SerBelum", "Belum lulus · 6 dari 6 soal"],
          ["Biasa", "Mencapai target · 6 dari 6 soal"], ["BiasaBelum", "Belum mencapai target · 6 dari 6 soal"]] as const) {
          const n = nilai(judul);
          const teks = n.replace(/<[^>]+>/g, "");
          c.expect(teks === mau && !/<small/.test(n), `R2-C: the ${judul} row reads «${n.replace(/<[^>]+>/g, "|")}», not «${mau}» at the count's weight (no small grey verdict under it)`);
          // Daisy (ea178675): the count is kept whole, so the line breaks only after «·»
          c.expect(/<span class="pin-lk-hitung">\d+ dari \d+ soal<\/span>$/.test(n), `R2-C: the ${judul} row's count «${mau.split(" · ")[1]}» is not kept whole (pin-lk-hitung)`);
        }
      }
      c.expect(/\.pin-lk-hitung \{ white-space: nowrap; \}/.test(css), "R2-C: the stylesheet does not keep the count whole (.pin-lk-hitung nowrap)");
      return c.verdict("the earlier attempts' summary one row with its chevron at the end, still where motion is reduced; the record's facts not boxed narrow; a Hasil Belajar row word first at the count's weight");
    },
  },
  {
    id: "ARC-C212",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      // Daisy's «R2-B settled» (ARC-KATA 4bd478dc), on Sharon's ruling (03:33Z): the objectives come from the sittings that
      // count (already so in the database); the LEAD says so when the latest sitting does not count and an earlier one does,
      // and with nothing counted there is no list
      for (const [k, id, en] of [
        ["mengajar.murid1.tujuan_arti_dihitung",
          "Dari Uji Penguasaan murid ini di kelas ini yang dihitung: tujuan yang belum tercapai, termasuk tujuan dari soal penting yang belum tepat. Ini yang perlu dipelajari lagi, bukan penilaian atas muridnya.",
          // Daisy's EN correction (ARC-KATA c8a39229): the glossary's EN word is «student» (kata-terlarang AR-G learner-en)
          "From this student's Mastery Checks in this class that count: the objectives not reached yet, including those from important questions not right yet. This is what to study again, not a judgement of the student."],
        ["mengajar.murid1.tujuan_tidak_dihitung",
          "Belum ada Uji Penguasaan yang dihitung di kelas ini, jadi belum ada tujuan yang dapat ditunjukkan.",
          "No Mastery Check in this class counts yet, so there are no objectives to show."]] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's: «${id}» / «${en}»`);
      }
      type Uji = { berlaku: { tidakDihitung?: boolean; tanpaBukti?: boolean } };
      const ajar = await import("../src/lib/pengajar").catch(() => null) as null | { sumberTujuan?: (uji: Uji[], daftar: Array<{ mode: string }>) => string };
      const f = ajar?.sumberTujuan;
      if (c.expect(typeof f === "function", "pengajar.sumberTujuan (which lead the objectives carry) is missing") && f) {
        const ok = { berlaku: {} }, tak = { berlaku: { tidakDihitung: true } }, tanpa = { berlaku: { tanpaBukti: true } };
        const kasus: Array<[Uji[], Array<{ mode: string }>, string, string]> = [
          [[ok], [{ mode: "POST_TEST" }], "TERAKHIR", "the latest sitting counts: tujuan_arti as it is"],
          [[tak], [{ mode: "POST_TEST" }], "YANG_DIHITUNG", "the latest set aside (L-134) and an earlier one counts: tujuan_arti_dihitung"],
          [[tanpa], [{ mode: "POST_TEST" }], "YANG_DIHITUNG", "the latest with no official result and an earlier one counts: tujuan_arti_dihitung"],
          [[tak], [{ mode: "PRE_TEST" }], "TIDAK_ADA", "the latest set aside and no Uji Penguasaan counts: tujuan_tidak_dihitung, no list"],
          [[], [], "TERAKHIR", "no grouping (a failed in-force read): no claim, tujuan_arti as before"],
        ];
        for (const [u, d, mau, apa] of kasus) {
          let dapat = ""; try { dapat = f(u, d); } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `${apa}: «${dapat}» (expected «${mau}»)`);
        }
      }
      const murid = baca("src/app/mengajar/[kelas]/murid/[orang]/page.tsx");
      c.expect(/const sumber = ajar\.sumberTujuan\(catatan\.kelompok\?\.uji \?\? \[\], catatan\.daftarHasil\);/.test(murid)
        && /s\(sumber === "YANG_DIHITUNG" \? "mengajar\.murid1\.tujuan_arti_dihitung" : "mengajar\.murid1\.tujuan_arti"\)/.test(murid)
        && /sumber === "TIDAK_ADA" \? \(\s*<Kosong jenis="belum" kalimat=\{s\("mengajar\.murid1\.tujuan_tidak_dihitung"\)\} \/>/.test(murid),
        "the objectives' lead does not follow the counted sittings (tujuan_arti_dihitung), or a record with nothing counted still lists");
      return c.verdict("the objectives' lead names the counted sittings when the latest does not count; nothing counted, no list");
    },
  },
  {
    id: "ARC-C208",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return buang(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const kata = (k: string) => (telling(k as HleEvent) ?? {}) as Record<string, string | undefined>;
      // Daisy's «Row 2 fix 2» (ARC-KATA at ux-1/daisy-experience 0761b26e): one key for the verdict line, the reason on its
      // own line under it
      for (const [k, id, en] of [["mengajar.baris.putusan", "{putusan} · {nilai} (target {target})", "{putusan} · {nilai} (target {target})"],
        // Daisy's answers (ARC-KATA 5ed9f64f, 2): where the kind is unknown, the figure only
        ["mengajar.baris.angka", "{nilai} (target {target})", "{nilai} (target {target})"],
        ["mengajar.murid1.gerbang", "Soal penting belum tepat.", "An important question is not right yet."],
        ["mengajar.murid1.gerbang_tak_diketahui", "Data soal penting tidak dapat dibaca sekarang.", "The important-question data can't be read right now."]] as const) {
        const w = kata(k);
        c.expect(w.default === id && w.en === en, `${k} reads «${w.default}» / «${w.en}»; Daisy's fix 2: «${id}» / «${en}»`);
      }
      // the verdict word's family is the sitting's captured purpose (Sharon's ruling (a): berlaku_murid_kelas.bersertifikasi)
      type H = { mode: string; penguasaan: number | null; batas: number | null; ditarik?: boolean; gerbang?: boolean | null; bersertifikasi?: boolean };
      const ajar = await import("../src/lib/pengajar").catch(() => null) as null | {
        putusanBaris?: (h: H) => { putusan: string | null; alasan: string | null } | null;
        kelompokHasil?: (d: unknown[], b: unknown[] | null) => { uji: Array<{ berlaku: { bersertifikasi?: boolean } }> };
      };
      const putusanBaris = ajar?.putusanBaris;
      if (c.expect(typeof putusanBaris === "function", "pengajar.putusanBaris (the teacher's verdict word, by the sitting's purpose) is missing") && putusanBaris) {
        const u = (penguasaan: number, gerbang: boolean | null, bersertifikasi?: boolean): H => ({ mode: "POST_TEST", penguasaan, batas: 0.6, gerbang, bersertifikasi });
        const kasus: Array<[H, string, string]> = [
          [u(1, true, true), "LULUS", "certifying, at or above the mark, the gate right: «Lulus»"],
          [u(0.5, true, true), "BELUM", "certifying, below the mark: «Belum lulus»"],
          [u(0.83, false, true), "BELUM/GERBANG", "certifying, the mark met but a must-be-right question missed: «Belum lulus» + «Soal penting belum tepat.»"],
          [u(0.83, null, true), "TIDAK_TENTU/TAK_DIKETAHUI", "certifying, the gate unreadable: «Belum dapat ditentukan» + its explanation"],
          [u(1, true, false), "CAPAI", "non-certifying, at or above the mark: «Mencapai target»"],
          [u(0.5, true, false), "BELUM_CAPAI", "non-certifying, below the mark: «Belum mencapai target»"],
          [u(0.83, false, false), "BELUM_CAPAI/GERBANG", "non-certifying, a must-be-right question missed: «Belum mencapai target» + «Soal penting belum tepat.»"],
          // Daisy's answers (5ed9f64f): (2) the kind unknown → no verdict word, the figure only (ANGKA), the reason still under it;
          // a Pemetaan Awal is never certifying, so known by type; (3) an unreadable gate is «Belum dapat ditentukan» for either kind
          [u(1, true), "ANGKA", "the kind unknown (the read failed, or not listed), at or above the mark: the figure only, never «Mencapai target» or «Lulus»"],
          [u(0.5, true), "ANGKA", "the kind unknown, below the mark: the figure only"],
          [u(0.83, false), "ANGKA/GERBANG", "the kind unknown, a must-be-right question missed: the figure only, with «Soal penting belum tepat.»"],
          [u(0.83, null), "TIDAK_TENTU/TAK_DIKETAHUI", "the kind unknown, the gate unreadable: «Belum dapat ditentukan» (true for either kind)"],
          [u(0.83, null, false), "TIDAK_TENTU/TAK_DIKETAHUI", "non-certifying, the gate unreadable: «Belum dapat ditentukan» (Daisy's 3)"],
          [{ mode: "PRE_TEST", penguasaan: 0.9, batas: 0.6, gerbang: null }, "CAPAI", "a Pemetaan Awal, the kind known by type: «Mencapai target»"],
          [{ ...u(1, true, true), ditarik: true }, "none", "a withdrawn result invites no verdict"],
          [{ ...u(1, true, true), batas: null }, "none", "no sealed mark, no verdict"],
        ];
        for (const [h, mau, apa] of kasus) {
          let dapat = "";
          try { const r = putusanBaris(h); dapat = r ? `${r.putusan ?? "ANGKA"}${r.alasan ? `/${r.alasan}` : ""}` : "none"; } catch (e) { dapat = `threw ${(e as Error).message}`; }
          c.expect(dapat === mau, `${apa}: «${dapat}» (expected «${mau}»)`);
        }
      }
      if (ajar?.kelompokHasil) {
        const r = ajar.kelompokHasil([{ sesi: "u1", mode: "POST_TEST", penguasaan: 1, judul: null, batas: 0.6, gerbang: true }],
          [{ assessment_assignment_id: "A", mode: "POST_TEST", session_id: "u1", percobaan_ke: 1, berlaku: true, bersertifikasi: true }]);
        c.expect(r.uji[0]?.berlaku.bersertifikasi === true, "kelompokHasil does not carry the read's bersertifikasi onto the row");
      }
      const murid = baca("src/app/mengajar/[kelas]/murid/[orang]/page.tsx");
      c.expect(/s\("mengajar\.baris\.putusan"\)\.replace\("\{putusan\}", s\(`siklus\.putusan\.\$\{[^}]+\}`/.test(murid), "the teacher's row does not say its verdict word first, through mengajar.baris.putusan and siklus.putusan.*");
      c.expect(/alasan === "GERBANG" \?[\s\S]{0,200}s\("mengajar\.murid1\.gerbang"\)/.test(murid), "a missed must-be-right question's reason is not on its own line");
      c.expect(/alasan === "TAK_DIKETAHUI" \?[\s\S]{0,200}mengajar\.murid1\.gerbang_tak_diketahui_arti/.test(murid) && !/s\("mengajar\.murid1\.gerbang_tak_diketahui"\)/.test(murid),
        "an unreadable gate does not draw its _arti line alone (Daisy: leave the reason line out where _arti is drawn)");
      c.expect(!/mengajar\.murid1\.di_bawah_target/.test(murid), "the teacher's row still says «di bawah target», which is not in the word list");
      c.expect(/pb\.putusan === null \? s\("mengajar\.baris\.angka"\)/.test(murid), "where the kind is unknown the row does not show the figure only (mengajar.baris.angka)");
      // Daisy (5ed9f64f, 1): the «Minta membaca lagi» list's learner line is a chapter verdict, word first by the sitting's
      // bersertifikasi (read through berlaku_murid_kelas); «di bawah target» stays only on the reports' objective cells
      const ulang = baca("src/app/mengajar/[kelas]/ulang/page.tsx");
      c.expect(!/mengajar\.murid1\.di_bawah_target/.test(ulang) && /s\("mengajar\.baris\.putusan"\)/.test(ulang) && /ajar\.putusanBaris\(/.test(ulang),
        "the «Minta membaca lagi» list does not say the learner's verdict word first (mengajar.baris.putusan), or still says «di bawah target»");
      c.expect(/c\.rpc\("berlaku_murid_kelas", \{ p_class: kelasId, p_learner: m\.id \}\)/.test(baca("src/lib/pengajar.ts")),
        "the «Minta membaca lagi» list does not read each learner's sitting purpose through berlaku_murid_kelas");
      for (const f of ["src/components/laporan/KisiTopik.tsx", "src/components/laporan/KomposisiKelas.tsx"]) {
        c.expect(/mengajar\.murid1\.di_bawah_target/.test(baca(f)), `${f}: the objective cell's screen-reader «di bawah target» is kept (Daisy 5ed9f64f, 1)`);
      }
      // ARC-C209's finding (03:20Z): a learner whose every sitting in force is overridden has learner.result below its minimum
      // with nothing in it; those sittings are drawn «Tidak dapat dihitung», and ONLY then: an unavailable or refused read
      // keeps its card, and nothing is called not counted without the in-force read
      c.expect(/const hanyaTakTerhitung = catatan\.hasil\.status === "below_minimum" && catatan\.hasil\.have === 0\s*&& \(catatan\.kelompok\?\.uji\.length \?\? 0\) > 0 && \(catatan\.kelompok\?\.uji \?\? \[\]\)\.every\(\(k\) => k\.berlaku\.tidakDihitung === true\);/.test(murid)
        && /catatan\.hasil\.status !== "ok" && !hanyaTakTerhitung \? \(\s*<KartuKetiadaan/.test(murid),
        "the teacher's page does not draw an all-overridden in-force record «Tidak dapat dihitung», or draws it beyond that one case (an unavailable read must keep its card)");
      return c.verdict("the teacher's row says its verdict word first, by the sitting's captured purpose, then the figure and the target; the reason on its own line; an unreadable gate explained once");
    },
  },
];
