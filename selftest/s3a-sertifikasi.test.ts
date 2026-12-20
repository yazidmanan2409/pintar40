/**
 * AR-79 · S3a · A CERTIFYING SITTING IS SHOWN IN COUNTS ONLY ON THE TEACHER'S RESULT PAGES (spec docs/post-4.1/S3A-SPEC.md S3A-U11; ruling 74, O-7: no per-question or per-objective
 * verdict of a certifying sitting). On a certifying (POST_TEST) fixture with finished sittings, each of the pages that can show a result is read in the running app, ID and EN.
 * The spec's rule for a finding: if a page ALREADY shows such a verdict it is listed for Bob in the PR, not changed silently; S3a changes none of the per-learner verdict draws.
 *
 *   S3A-U11  murid/[orang], uji-cepat/hasil, siapa, bukti, soal, ulang on a certifying fixture: no per-question or per-objective verdict line
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, teks, GURU, dunia, bersihkan, muat, mulai, sebagai, type Dunia } from "./a1-layar.test";
import { tersusun } from "./konteks-uji";
import type { Komputer } from "./bob29.test";

/** a verdict of ONE question or ONE objective of a sitting: «Soal 3: benar», «Question 3 – incorrect», a per-question mark list */
export const VONIS_PER_BUTIR = /\b(menjawab tepat|answered rightly)\b|(perlu bantuan pada soal ini|may need help with this question)|\b(soal|butir|pertanyaan|question|item)\s*(no\.?\s*)?\d+\b[^.]{0,40}\b(benar|salah|tepat|keliru|correct|incorrect|wrong|right)\b|\b(benar|salah|correct|incorrect)\b[^.]{0,20}\b(soal|butir|question|item)\s*\d+/i;
export function periksaTanpaVonisButir(halaman: string, teksHalaman: string): string[] {
  const m = VONIS_PER_BUTIR.exec(teksHalaman);
  return m ? [`page: S3A-U11: ${halaman}: a certifying sitting shows a per-question verdict: «${m[0].slice(0, 120)}»`] : [];
}
/**
 * THE FINDING FOR BOB (spec: «if a page ALREADY shows a per-question or per-objective verdict of a certifying sitting, it is listed as a finding for Bob in the PR, not changed silently»):
 * /mengajar/<class>/soal?penugasan=<an Uji Penguasaan> draws, for every question, how many answered rightly, how many chose each option, the key, and the NAMES of the learners
 * who did not answer it rightly with the option each chose. It is the only page that does. S3a does not change it; this test holds the set of pages that do, so a second page
 * showing one fails and a fix of this page is an honest edit of this list.
 */
export const TEMUAN_DIKETAHUI = ["soal"];

export const s3aSertifikasiTests: SelfTest[] = [
  {
    id: "S3A-U11", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      // plants on the detector
      c.expect(periksaTanpaVonisButir("x", "0 dari 1 menjawab tepat").length === 1 && periksaTanpaVonisButir("x", "0 of 1 answered rightly").length === 1 && periksaTanpaVonisButir("x", "Murid yang mungkin perlu bantuan pada soal ini").length === 1, "plant not caught: the per-question counts and the names who missed it are not flagged");
      c.expect(periksaTanpaVonisButir("x", "Soal 3: benar").length === 1 && periksaTanpaVonisButir("x", "Question 3 – incorrect").length === 1 && periksaTanpaVonisButir("x", "Salah pada soal 4").length === 1, "plant not caught: a per-question verdict line is not flagged");
      c.expect(periksaTanpaVonisButir("x", "2 dari 5 murid sudah mengumpulkan. Belum dapat disimpulkan.").length === 0, "the detector flags a count line");
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      const jejak: string[] = [];
      const bertanda = new Set<string>();
      try {
        // two learners finish the certifying test (Uji Penguasaan), answering what they are shown
        for (const n of ["serah", "dinilai"] as const) {
          const u = d.murid[n]!.uid;
          // the Pemetaan Awal first (the Uji Penguasaan opens only once it is finalized, INV-27), then the Uji Penguasaan
          for (const aa of [d.pre, d.post]) {
            const s = mulai(u, aa, 3);
            jejak.push(`start ${n} ${aa === d.pre ? "pre" : "post"}: ${s || "NOT STARTED"}`);
            if (s) { sebagai(u, `select public.finish_my_session(${lit(s)}, null)`); jejak.push(`  ${n} status: ${psql(`select status from public.assessment_sessions where id = ${lit(s)}`)}`); }
          }
        }
        const mode = psql(`select mode from public.assessment_assignments a join public.assessment_definitions x on x.id = a.assessment_definition_id where a.id = ${lit(d.post)}`);
        c.expect(/POST_TEST/.test(mode), `the fixture assessment is not certifying (${mode})`);
        const guru0 = await masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string", String(guru0))) return c.verdict("");
        const guru = guru0 as Komputer;
        const halaman: Array<[string, string]> = [
          ["bukti", `/mengajar/${d.kelas}/bukti`], ["siapa", `/mengajar/${d.kelas}/siapa?penugasan=${d.post}`], ["soal", `/mengajar/${d.kelas}/soal?penugasan=${d.post}`],
          ["ulang", `/mengajar/${d.kelas}/ulang?penugasan=${d.post}`], ["uji-cepat/hasil", `/mengajar/${d.kelas}/uji-cepat/hasil?penugasan=${d.post}`],
          ["murid/serah", `/mengajar/${d.kelas}/murid/${d.murid.serah!.pid}`], ["murid/dinilai", `/mengajar/${d.kelas}/murid/${d.murid.dinilai!.pid}`],
        ];
        for (const bahasa of ["id", "en"] as const) {
          guru.kue.set("pintar-lang", bahasa);
          for (const [nama, jalan] of halaman) {
            const r = await guru.halaman(jalan);
            const t = teks(tersusun(await r.text()).replace(/<script\b[\s\S]*?<\/script>/g, "")).replace(/\s+/g, " ");
            jejak.push(`${bahasa} ${nama}: ${r.status} ${t.length} chars`);
            if (bahasa === "id" && /soal|ulang/.test(nama)) jejak.push(`   TEXT ${nama}: ${t.slice(300, 2300)}`);
            c.expect(r.status < 500, `${nama} (${bahasa}) is a server error (${r.status})`);
            if (periksaTanpaVonisButir(`${nama} (${bahasa})`, t).length > 0) bertanda.add(nama);
          }
        }
        const ada = [...bertanda].sort().join(",");
        c.expect(ada === TEMUAN_DIKETAHUI.join(","), `the pages that show a per-question verdict of a certifying sitting are «${ada}», the known finding is «${TEMUAN_DIKETAHUI.join(",")}»`);
      } finally { if (process.env.S3A_JEJAK) writeFileSync(process.env.S3A_JEJAK + ".sertifikasi", jejak.join("\n") + "\n"); bersihkan(); }
      return c.verdict("in the running app, on a certifying (Uji Penguasaan) fixture with two learners' finished sittings, the teacher's pages bukti, siapa, soal, ulang, uji-cepat/hasil and the two learners' own records (murid/<learner>), ID and EN, the streamed rendered page: only the soal page draws a per-question verdict of a certifying sitting (how many answered rightly, each option, the key, the names of those who did not): the finding for Bob, held as it is, and no other page does (ruling 74, O-7); plants: a per-question verdict line («Soal 3: benar», «Question 3 – incorrect») is flagged and a count line is not");
    },
  },
];
