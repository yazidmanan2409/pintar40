/**
 * AR-79 · S3b · A CERTIFYING SITTING IS SHOWN IN COUNTS ONLY ON THE LEARNER'S RESULT PAGES (spec docs/post-4.1/S3B-SPEC.md S3B-U11; ruling 74, O-7: no per-question or per-objective verdict of a certifying sitting).
 * The learner who signs in finishes the Pemetaan Awal and then the certifying test (Uji Penguasaan, POST_TEST) through the product's own start and finish functions, answering what is shown;
 * then each learner page that can show a result is read in the running app, ID and EN, the streamed content resolved. The detector and its plants are S3A-U11's (one authority).
 * The spec's rule for a finding: if a page ALREADY shows such a verdict it is listed for Bob in the PR, not changed silently.
 *
 *   S3B-U11  /belajar/{t}/hasil, /belajar/hasil, /belajar/{t}, /lanjut, /peta, /sertifikat on a certifying fixture: no per-question or per-objective verdict line
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, teks, dunia, bersihkan, muat, mulai, sebagai, type Dunia } from "./a1-layar.test";
import { periksaTanpaVonisButir } from "./s3a-sertifikasi.test";
import { tersusun } from "./konteks-uji";
import type { Komputer } from "./bob29.test";

const muridUji = (tag: string) => ({ identitas: `a1-murid-${tag}@synthetic.pintar.test`, password: `Sintetis-A1Murid-${tag}!` });
/** the learner pages that can show a result of the chapter */
export const HALAMAN_HASIL = ["/belajar/{t}/hasil", "/belajar/hasil", "/belajar/{t}", "/belajar/{t}/lanjut", "/belajar/{t}/peta", "/belajar/{t}/sertifikat"] as const;

export const s3bSertifikasiTests: SelfTest[] = [
  {
    id: "S3B-U11", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      c.expect(periksaTanpaVonisButir("x", "0 dari 1 menjawab tepat").length === 1 && periksaTanpaVonisButir("x", "Soal 3: benar").length === 1 && periksaTanpaVonisButir("x", "Question 3 – incorrect").length === 1, "plant not caught: a per-question verdict");
      c.expect(periksaTanpaVonisButir("x", "Hasil 60%. 2 dari 5 benar. Syarat keselamatan terpenuhi.").length === 0, "the detector flags a count line");
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      const jejak: string[] = [];
      try {
        const u = d.murid.masuk.uid;
        for (const aa of [d.pre, d.post]) {
          const s = mulai(u, aa, 3);
          jejak.push(`start ${aa === d.pre ? "pre" : "post"}: ${s || "NOT STARTED"}`);
          if (s) sebagai(u, `select public.finish_my_session(${lit(s)}, null)`);
        }
        const mode = psql(`select mode from public.assessment_assignments a join public.assessment_definitions x on x.id = a.assessment_definition_id where a.id = ${lit(d.post)}`);
        c.expect(/POST_TEST/.test(mode), `the fixture assessment is not certifying (${mode})`);
        const sesi = psql(`select count(*) from public.assessment_sessions where person_id = (select person_id from public.accounts where auth_user_id = ${lit(u)}::uuid) and status = 'FINALIZED'`);
        c.expect(Number(sesi) >= 2, `the learner has ${sesi} finalized sittings, not two`);
        const m0 = await masuk(ctx.appUrl!, muridUji(tag), "BELAJAR");
        if (!c.expect(typeof m0 !== "string", String(m0))) return c.verdict("");
        const murid = m0 as Komputer;
        let ada = 0;
        for (const bahasa of ["id", "en"] as const) {
          murid.kue.set("pintar-lang", bahasa);
          for (const t of HALAMAN_HASIL) {
            const r = await murid.halaman(t.replace("{t}", d.la));
            const h = teks(tersusun(await r.text()).replace(/<script\b[\s\S]*?<\/script>/g, ""));
            jejak.push(`${bahasa} ${t}: ${r.status} ${h.length} chars`);
            if (r.status === 200 && h.length > 400) ada++;
            for (const x of periksaTanpaVonisButir(`${t} (${bahasa})`, h)) c.expect(false, x.replace("S3A-U11", "S3B-U11"));
          }
        }
        c.expect(ada >= 6, `only ${ada} result pages answered with content on the fixture (the walk reads too little)`);
      } finally {
        if (process.env.S3B_JEJAK) writeFileSync(process.env.S3B_JEJAK, jejak.join("\n") + "\n");
        bersihkan();
      }
      return c.verdict("in the running app, on a certifying (POST_TEST) fixture whose learner finished the Pemetaan Awal and the Uji Penguasaan through the product's own start and finish functions, the rendered learner result pages in ID and EN (the chapter's result, the list of results, the chapter page, the next-step page, the map, the certificate) show counts only: no per-question and no per-objective verdict line, by S3A-U11's detector (with its plants)");
    },
  },
];
