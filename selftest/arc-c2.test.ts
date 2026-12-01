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
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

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
      c.expect(/sesi=\{sekaliLagi \? null : state\.post_session\}/.test(baca("src/app/belajar/[tugas]/penguasaan/page.tsx")),
        "the Uji Penguasaan page no longer resumes the latest begun sitting");
      c.expect(/sesi=\{sekaliLagi \? null : state\.pre_session\}/.test(baca("src/app/belajar/[tugas]/pemetaan/page.tsx")),
        "the Pemetaan Awal page no longer resumes the latest begun sitting");

      // L-54: the result is labelled as the earlier attempt's while a later one is open, with the way back to it
      c.expect(/const ulangBerjalan = state\.post_session !== null && state\.post_session !== state\.post_in_force && state\.post_status !== "FINALIZED"/.test(hasil),
        "the result page does not know that a later attempt is open (post_session is not the sitting in force and not finalised)");
      c.expect(/ulangBerjalan \? \([\s\S]{0,600}hasil\.ulang_berjalan[\s\S]{0,600}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}[\s\S]{0,200}siklus\.aksi\.penguasaan_lanjut/.test(hasil),
        "the result page does not label its result as the earlier attempt's (hasil.ulang_berjalan) with «Lanjutkan Uji Penguasaan» to the test page");
      return c.verdict("the result in force on every consumer of my_cycle_state; the open retake's id reaches no result read; the result page and «Apa berikutnya» answer while a retake is open and say so; the test pages resume the open sitting; the post_session plant is caught");
    },
  },
];
