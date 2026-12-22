/**
 * AR-79 · AR-C, L-166 (Sharon's ruling (A), 07:38Z, conditions L166-1 to L166-5; Bob 07:33Z: AR-C's, red first, before
 * the freeze): A LEARNER WITH AN ATTEMPT LEFT UNDER THE LIMIT IS OFFERED IT. may_start_assessment refuses only at
 * attempts >= attempt_limit + approved grants (20270121210000), so a not-passed learner at 1 of 2 may start with no
 * approval. Before this, no surface offered it: /penguasaan redirected a FINALIZED sitting to /hasil unless an approval
 * waited; posisi() put the chapter at HASIL; the result page said only «Tanyakan kepada guru Anda kapan dapat
 * mengulang»; and the teacher's «minta» needs the attempts used up. Found by the audit builder's row 7 run (07:25Z).
 *
 *   ARC-L1661  the rule, executed (siklus.ts):
 *              - bolehUlangDalamBatas: offered only when the latest is FINALIZED, no approval waits, the database's own
 *                «on offer» answer is yes (L166-1), and the result in force is not a pass and not TIDAK_DIHITUNG
 *                (L166-2, L166-3); TANPA_HASIL_RESMI, TIDAK_TENTU and no result yet follow the not-passed rule;
 *              - perluCekUlang asks the database only in that state (no read per chapter otherwise);
 *              - posisi with { ulang } puts the chapter at PENGUASAAN «ulang», with a start (tanpaMulai false);
 *                without it, HASIL as before;
 *              - its heading and card line have copy in ID and EN.
 *              Plants: a rule that offers after a pass, and one that ignores the database's answer, are each caught.
 *   ARC-L1662  the surfaces, read (L166-1, L166-4):
 *              - the home, the chapter page, the result page, «Apa berikutnya» and /penguasaan each read
 *                `ulangDalamBatas(` (src/lib/pengerjaan.ts), which asks assessment_orientation (may_start);
 *              - /penguasaan no longer redirects in that state;
 *              - the result page and «Apa berikutnya» draw «Mulai Uji Penguasaan» under [data-ulang-dalam-batas];
 *              - none of them, nor the result components, reads an attempt count or limit (attempt_limit,
 *                attempts_used, percobaan_terpakai, batas_percobaan): the page never recomputes the rule;
 *              - «minta» (tindakanUntuk) stays at used-up only.
 *              The plant (a page that compares attempts_used with attempt_limit) is caught.
 *   The database's side is already pinned: a used-up limit is refused ATTEMPT_LIMIT_REACHED (A1-*, selftest/a1.test.ts
 *   «habis»); 1 of 2 starting by clicks is journey B's S21k (row 7).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import * as siklus from "../src/lib/siklus";

const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const TANPA = "(no copy)";
const ada = (k: string) => (["id", "en"] as const).every((locale) => { const w = t(k as HleEvent, "learner", { locale }); return !!w && w !== TANPA && w !== k; });

/** Lines of a source that read an attempt count or limit (empty: none). Exported for the plant. */
export function bacaBatas(src: string): string[] {
  return kode(src).split("\n").filter((l) => /\b(attempt_limit|attempts_used|percobaan_terpakai|batas_percobaan)\b/.test(l)).map((l) => l.trim());
}

const PERMUKAAN = [
  "src/app/belajar/page.tsx",
  "src/app/belajar/[tugas]/page.tsx",
  "src/app/belajar/[tugas]/hasil/page.tsx",
  "src/app/belajar/[tugas]/lanjut/page.tsx",
  "src/app/belajar/[tugas]/penguasaan/page.tsx",
];
const KOMPONEN = ["src/components/siklus/HasilBersertifikasi.tsx", "src/components/siklus/HasilTanpaPutusan.tsx"];

type Fn = (...a: unknown[]) => unknown;

export const arcL166Tests: SelfTest[] = [
  {
    id: "ARC-L1661",
    run: async () => {
      const c = new Checks();
      const s = siklus as unknown as Record<string, Fn | undefined>;
      const boleh = s.bolehUlangDalamBatas, perlu = s.perluCekUlang;
      if (!c.expect(typeof boleh === "function" && typeof perlu === "function", "siklus.bolehUlangDalamBatas or siklus.perluCekUlang is missing")) return c.verdict("");
      const k = (o: Record<string, unknown>) => boleh!({ postStatus: "FINALIZED", sekaliLagi: false, ditawarkan: true, putusan: "BELUM", ...o }) === true;
      /** The faults of a rule (empty: it holds). */
      const salah = (f: (o: Record<string, unknown>) => boolean): string[] => {
        const out: string[] = [];
        for (const p of ["BELUM", "BELUM_CAPAI", "TANPA_HASIL_RESMI", "TIDAK_TENTU", null]) if (!f({ putusan: p })) out.push(`not offered at ${p ?? "no result yet"} with the database saying yes`);
        for (const p of ["LULUS", "CAPAI"]) if (f({ putusan: p })) out.push(`offered after a pass (${p}) (L166-2)`);
        if (f({ putusan: "TIDAK_DIHITUNG" })) out.push("offered on a sitting not counted (L166-3)");
        if (f({ ditawarkan: false })) out.push("offered while the database says no (L166-1)");
        if (f({ ditawarkan: undefined })) out.push("offered without the database's answer (L166-1)");
        if (f({ sekaliLagi: true })) out.push("offered beside an approved attempt (that is the approval's own path)");
        for (const st of ["IN_PROGRESS", "SUBMITTED", "EXPIRED", null]) if (f({ postStatus: st })) out.push(`offered with the latest ${st ?? "absent"}`);
        return out;
      };
      const f = salah(k);
      c.expect(f.length === 0, `bolehUlangDalamBatas: ${f.join("; ")}`);
      // plants: a rule that offers after a pass, and one that ignores the database
      c.expect(salah((o) => o.putusan !== "TIDAK_DIHITUNG" && o.postStatus !== "IN_PROGRESS" && (o.ditawarkan ?? true) !== false).length > 0, "plant (offered after a pass) passes the check");
      c.expect(salah((o) => !["LULUS", "CAPAI", "TIDAK_DIHITUNG"].includes(String(o.putusan)) && (o.postStatus ?? "FINALIZED") === "FINALIZED" && !o.sekaliLagi).length > 0, "plant (the database's answer ignored) passes the check");
      // only that state asks the database
      const st = (post_status: string | null) => ({ post_status, post_assignment: "aa", post_session: "s", pre_status: "FINALIZED" });
      c.expect(perlu!(st("FINALIZED"), { sekaliLagi: false, putusan: "BELUM" }) === true, "perluCekUlang does not ask in the not-passed, finished state");
      c.expect([perlu!(st("FINALIZED"), { sekaliLagi: false, putusan: "LULUS" }), perlu!(st("FINALIZED"), { sekaliLagi: false, putusan: "TIDAK_DIHITUNG" }),
        perlu!(st("FINALIZED"), { sekaliLagi: true, putusan: "BELUM" }), perlu!(st("IN_PROGRESS"), { sekaliLagi: false, putusan: "BELUM" })].every((x) => x === false),
        "perluCekUlang asks the database outside its state (after a pass, not counted, beside an approval, or with a sitting open)");
      // posisi
      const lessons = [{ lesson_id: "l1", furthest_position: 3, total_positions: 3 }];
      const state = { pre_status: "FINALIZED", pre_assignment: "pa", post_status: "FINALIZED", post_session: "s1", post_assignment: "aa", post_in_force: "s1" };
      const pos = siklus.posisi as unknown as Fn;
      const dengan = pos(state, lessons, { ulang: true }) as siklus.Posisi;
      const tanpa = pos(state, lessons, {}) as siklus.Posisi;
      c.expect(dengan.langkah === "PENGUASAAN" && (dengan as { penguasaan?: string }).penguasaan === "ulang" && dengan.selesai === false && !siklus.tanpaMulai(dengan),
        `posisi with { ulang } is ${JSON.stringify(dengan)}; expected PENGUASAAN «ulang», not finished, with a start`);
      c.expect(tanpa.langkah === "HASIL" && tanpa.selesai === true, `posisi without { ulang } moved from HASIL: ${JSON.stringify(tanpa)}`);
      const judul = siklus.statusKey(dengan), baris = siklus.barisLangkah(dengan, true);
      // RESTATED (Daisy, ARC-KATA: the «ulang» step reuses siklus.di.penguasaan, no new heading; ARC-L1665 pins it): the
      // heading was required to be a key of its own; it is now the ready step's own, with copy in ID and EN
      c.expect(judul === "siklus.di.penguasaan" && ada(judul), `the «ulang» step's heading is «${judul}», not siklus.di.penguasaan with copy in ID and EN`);
      c.expect(!!baris && ada(baris), `the «ulang» step's card line is «${baris}», not a key with copy in ID and EN`);
      return c.verdict("a within-limit attempt is offered only when the latest is finished, not passed and not set aside, no approval waits and the database says yes; posisi gives it its own step with a start; both plants are caught");
    },
  },
  {
    id: "ARC-L1662",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => { try { return kode(readFileSync(join(repoRoot, f), "utf8")); } catch { return ""; } };
      const lib = baca("src/lib/pengerjaan.ts");
      // RESTATED (Sharon 08:08Z, L166-1 as accepted): the database's answer is may_start_assessment's own `ok`, not
      // whether assessment_orientation answered (ARC-L1665 pins the order)
      c.expect(/export async function ulangDalamBatas\(/.test(lib) && /may_start_assessment/.test(lib.slice(lib.indexOf("export async function ulangDalamBatas("))) && /perluCekUlang\(/.test(lib),
        "src/lib/pengerjaan.ts has no ulangDalamBatas that asks perluCekUlang and then the database (may_start_assessment)");
      for (const f of PERMUKAAN) c.expect(/\bulangDalamBatas\(/.test(baca(f)), `${f} does not read ulangDalamBatas(`);
      const peng = baca("src/app/belajar/[tugas]/penguasaan/page.tsx");
      // RESTATED (Daisy 07:56Z (a), ARC-L1666): the finished-and-not-offered branch is a block now (a pass in force draws
      // its own state before the redirect), so the guard is read without its body
      c.expect(/if \(state\.post_status === "FINALIZED" && !sekaliLagi && !ulang\)/.test(peng) && /sesi=\{sekaliLagi \|\| ulang \? null : state\.post_session\}/.test(peng),
        "/penguasaan still redirects a finished sitting with an attempt left, or reopens the finished sitting instead of starting a new one");
      for (const f of ["src/app/belajar/[tugas]/hasil/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx"]) {
        c.expect(/data-ulang-dalam-batas=""[\s\S]{0,400}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}/.test(baca(f)), `${f} draws no «Mulai Uji Penguasaan» under [data-ulang-dalam-batas]`);
      }
      const bc = baca("src/components/siklus/HasilBersertifikasi.tsx");
      // S3b, an honest restatement (Bob 21 Dec): OLD: {s("hasil.ulang_boleh")}; NEW: {s(kataAnggota("hasil.ulang_boleh", jenis))}. WHY: a participant reads the participant form
      // of the line (owner decision 11:50Z); the branch order is unchanged and is what this asserts.
      // the offer replaces «hasil.ulang_boleh» in that state: approval, else the offer, else the line (one branch each)
      c.expect(/\) : ulangDalamBatas \? \(\s*<div className="pin-actions" data-ulang-dalam-batas="">[\s\S]{0,300}href=\{`\/belajar\/\$\{tugas\}\/penguasaan`\}[\s\S]{0,200}\) : <p data-ulang-boleh="">\{s\(kataAnggota\("hasil\.ulang_boleh", jenis\)\)\}<\/p>\}/.test(bc),
        "the certifying result still says «Tanyakan kepada guru Anda kapan dapat mengulang» beside the offer, or does not take it");
      // L166-1: no surface recomputes the rule
      for (const f of [...PERMUKAAN, ...KOMPONEN]) {
        const b = bacaBatas(baca(f));
        c.expect(b.length === 0, `${f} reads an attempt count or limit (the database decides): ${b.join(" | ")}`);
      }
      c.expect(bacaBatas("const lagi = o.attempts_used < o.attempt_limit;").length > 0, "plant (a page comparing attempts_used with attempt_limit) passes the sweep");
      // L166-4: «minta» at used-up only
      const kontrak = baca("src/lib/pengerjaan-kontrak.ts");
      c.expect(/const habis = b\.batas_percobaan !== null && b\.percobaan_terpakai >= b\.batas_percobaan;\s*return habis && /.test(kontrak), "tindakanUntuk's «minta» is no longer at used-up only");
      return c.verdict("every learner surface reads ulangDalamBatas (the database's own answer); /penguasaan opens a new attempt in that state; the result page and «Apa berikutnya» offer it; no surface recomputes the limit (plant caught); «minta» unchanged");
    },
  },
];
