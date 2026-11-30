/**
 * AR-79 · AR-B L-134, THE SCREENS (Daisy's ARB-KATA §L-134; Sharon's ruling revised (a): «only the counts, "not
 * countable", and the ordinary next step»). The database now says a sitting set aside by an integrity review does not
 * count (daftar_pengerjaan.dihitung, L134-D02); the teacher's screens say it, never why. RED FIRST:
 *
 *   L134-S01  the words: the two changed keys and the two new ones, ID and EN, exactly
 *   L134-S02  the rule, executed: tidakDapatDihitung is a hand-in state (HANDED_IN, ENDED_SCORED, ENDED_BY_DEADLINE) whose
 *             dihitung is false, never a teacher's own «not counted» or an unstarted row; susunHasilUjiCepat marks such a
 *             learner's row (no score, «Tidak dapat dihitung»), and susunCatatan marks such an assessment
 *   L134-S03  the source: the learner's record (murid page) says «Tidak dapat dihitung» beside «Sudah mengumpulkan» and,
 *             under the objectives, the ordinary next step; the Uji Cepat result says it in the row; both read it from
 *             daftarPengerjaan (the one authority), and neither names a review, a reviewer or a reason
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });
const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** ARB-KATA §L-134, as Daisy wrote them */
const KATA: Array<[string, string, string]> = [
  ["mengajar.murid1.tujuan_belum_uji", "Belum ada Uji Penguasaan yang dapat dihitung dari murid ini di kelas ini.",
    "This student has no Mastery Check that can be counted in this class yet."],
  ["mengajar.cepat.hasil.belum", "Belum ada nilai yang dapat dihitung. Rata-rata nilai kelas muncul di sini setelah ada.",
    "No score that can be counted yet. The class average appears here once there is one."],
  ["mengajar.baris.tidak_dihitung", "Tidak dapat dihitung", "Can't be counted"],
  ["mengajar.murid1.tidak_dihitung.lanjut", "Bila perlu, murid dapat mengerjakan ulang Uji Penguasaan dengan persetujuan seperti biasa.",
    "If needed, the student can retake the Mastery Check with the usual approval."],
];

export const arbL134LayarTests: SelfTest[] = [
  {
    id: "L134-S01",
    run: async () => {
      const c = new Checks();
      for (const [k, id, en] of KATA) {
        c.expect(kata(k, "id") === id, `${k} (ID): «${kata(k, "id")}» (ARB-KATA «${id}»)`);
        c.expect(kata(k, "en") === en, `${k} (EN): «${kata(k, "en")}» (ARB-KATA «${en}»)`);
      }
      c.expect(kata("mengajar.cepat.hasil.nilai_belum", "id") === "Belum ada nilai", "mengajar.cepat.hasil.nilai_belum stays «Belum ada nilai» (a row with no hand-in)");
      return c.verdict(`reads the copy table: the ${KATA.length} L-134 keys say Daisy's ARB-KATA words, ID and EN`);
    },
  },
  {
    id: "L134-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kontrak = (await import("../src/lib/pengerjaan-kontrak")) as unknown as { tidakDapatDihitung?: (b: { dihitung: boolean | null; keadaan: string | null }) => boolean };
      const f = kontrak.tidakDapatDihitung;
      if (c.expect(typeof f === "function", "pengerjaan-kontrak exports tidakDapatDihitung")) {
        for (const [keadaan, dihitung, harap] of [
          ["HANDED_IN", false, true], ["ENDED_SCORED", false, true], ["ENDED_BY_DEADLINE", false, true],
          ["HANDED_IN", true, false], ["ENDED_NOT_COUNTED", false, false], ["ENDED_WITH_ASSIGNMENT", false, false],
          ["NOT_STARTED", null, false], ["OPEN", true, false],
        ] as const) {
          c.expect(f!({ dihitung, keadaan }) === harap, `${keadaan} with dihitung ${dihitung}: ${harap ? "not countable" : "not this state"}`);
        }
      }
      const uc = await import("../src/lib/hasil-ujicepat");
      const roster = [{ id: "a", nama: "Ana" }, { id: "b", nama: "Budi" }, { id: "c", nama: "Citra" }];
      const sesi = [{ id: "s1", person_id: "a", status: "FINALIZED" }, { id: "s2", person_id: "b", status: "FINALIZED" }];
      const h = (uc.susunHasilUjiCepat as unknown as (r: typeof roster, s: typeof sesi, n: Map<string, number>, t?: Set<string>) => { murid: Array<{ id: string; nilai: number | null; tidakDihitung?: boolean }> })(
        roster, sesi, new Map([["s1", 0.8]]), new Set(["b"]));
      const baris = new Map(h.murid.map((m) => [m.id, m]));
      c.expect(baris.get("a")?.nilai === 0.8 && !baris.get("a")?.tidakDihitung, "a scored hand-in keeps its score");
      c.expect(baris.get("b")?.nilai === null && baris.get("b")?.tidakDihitung === true, `a hand-in that does not count is marked «Tidak dapat dihitung»: ${JSON.stringify(baris.get("b"))}`);
      c.expect(!baris.get("c")?.tidakDihitung, "a learner who has not handed in is never marked");
      // pengajar.ts is server-only: it loads under the React server condition, as D78-E01 loads it
      const anak = spawnSync(process.execPath, ["--conditions=react-server", "--import", "tsx", "-e",
        '(async () => { const m = await import("file://" + process.cwd() + "/src/lib/pengajar.ts");' +
        " const r = m.susunCatatan('o', [{ id: 't1', judul: 'Bab 1', mode: 'POST_TEST' }], [{ id: 'x', assessment_assignment_id: 't1', person_id: 'o', status: 'FINALIZED' }]," +
        " { status: 'ok', value: [] }, { t1: true });" +
        // Daisy (6b667523): the next step only when the LATEST Uji Penguasaan hand-in cannot be counted
        " const dua = (lama, baru) => m.susunCatatan('o', [{ id: 't1', judul: 'Bab 1', mode: 'POST_TEST' }, { id: 't2', judul: 'Bab 2', mode: 'POST_TEST' }]," +
        "   [{ id: 'a', assessment_assignment_id: 't1', person_id: 'o', status: 'FINALIZED', finalized_at: '2026-11-01T00:00:00Z' }," +
        "    { id: 'b', assessment_assignment_id: 't2', person_id: 'o', status: 'FINALIZED', finalized_at: '2026-11-20T00:00:00Z' }]," +
        "   { status: 'ok', value: [] }, { t1: lama, t2: baru }).ujiTerakhirTidakDihitung;" +
        " process.stdout.write(JSON.stringify([r.tidakDihitung ?? null, dua(true, false), dua(false, true)])); })()" +
        ".catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      c.expect(anak.status === 0 && anak.stdout === '[{"t1":true},false,true]',
        `susunCatatan marks the assessment whose hand-in does not count, and says the next step only when the latest Uji Penguasaan hand-in is the one (older not countable, newer countable: false; newer not countable: true): ${anak.stdout || (anak.stderr || "").split("\n")[0]}`);
      return c.verdict("executes tidakDapatDihitung, susunHasilUjiCepat and susunCatatan: a hand-in that does not count is marked, never a teacher's own «not counted», an unstarted row or a scored hand-in");
    },
  },
  {
    id: "L134-S03",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const baca = (f: string) => buang(readFileSync(join(repoRoot, f), "utf8"));
      const murid = baca("src/app/mengajar/[kelas]/murid/[orang]/page.tsx");
      const cepat = baca("src/app/mengajar/[kelas]/uji-cepat/hasil/page.tsx");
      const pengajar = baca("src/lib/pengajar.ts");
      c.expect(/catatan\.tidakDihitung\?\.\[x\.id\]/.test(murid) && /"mengajar\.baris\.tidak_dihitung"/.test(murid),
        "the learner's record says «Tidak dapat dihitung» beside the assessment's state");
      c.expect(/"mengajar\.murid1\.tidak_dihitung\.lanjut"/.test(murid) && /catatan\.ujiTerakhirTidakDihitung/.test(murid),
        "under the objectives, the ordinary next step, when the latest Uji Penguasaan hand-in cannot be counted (Daisy 6b667523)");
      c.expect(/m\.tidakDihitung/.test(cepat) && /"mengajar\.baris\.tidak_dihitung"/.test(cepat), "the Uji Cepat row says «Tidak dapat dihitung»");
      const catatan = pengajar.slice(pengajar.indexOf("export async function catatanMurid"), pengajar.indexOf("export function susunCatatan"));
      const ujiCepat = pengajar.slice(pengajar.indexOf("export async function hasilUjiCepat"));
      c.expect(/daftarPengerjaan\(/.test(catatan) && /tidakDapatDihitung\(/.test(catatan), "the learner's record reads it from daftarPengerjaan (one authority)");
      c.expect(/daftarPengerjaan\(/.test(ujiCepat) && /tidakDapatDihitung\(/.test(ujiCepat), "the Uji Cepat result reads it from daftarPengerjaan (one authority)");
      for (const [nama, src] of [["murid", murid], ["uji-cepat", cepat]] as const) {
        c.expect(!/integrit|ditinjau|override|peninjau|evidence_class/i.test(src), `${nama}: no review, reviewer or reason is named`);
      }
      return c.verdict("reads the source of the learner's record, the Uji Cepat result and pengajar.ts: «Tidak dapat dihitung» and the next step, read from daftarPengerjaan, no review named");
    },
  },
];
