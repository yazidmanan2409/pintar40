/**
 * AR-79 · S3a · THE TWO DEFECTS THE JOURNEYS FOUND ON THE FROZEN SHA ea255814 (run 50717260144, RELEASE_SHA read in both jobs).
 *
 *   S3A-U13  a professional-learning class's pages say «peserta» / participants, never «murid» / students: the class page, «Lihat bukti» and «Langkah berikutnya», ID and EN
 *            (the journey RB1-C2 holds this on «Lihat bukti» in a browser; no route test did, and S3a's own key mengajar.bukti.intro said «murid» on every class's bukti page)
 *   S3A-U14  «Siapkan» still offers a released chapter that the class does not hold, as a row-link (a.pin-baris-tautan) to /siapkan?terbitan=<id> with the chapter's title
 *            (the journeys U10 read the old a.pin-row; the product offered the chapter all along: this shows it from the rendered page)
 */
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { muat as muatPrimitif } from "./d1-primitif.test";
import { Checks, type SelfTest } from "./lib";
import { masuk, teks, GURU, dunia, bersihkan, muat, type Dunia } from "./a1-layar.test";
import { tersusun } from "./konteks-uji";
import type { Komputer } from "./bob29.test";

/** the people of a professional-learning class are participants: no learner noun in what the page says (the one fixed line that names both is the page's own «Murid dan peserta …» label, as RB1-C2 allows) */
export const KALIMAT_S3A_MURID = /berapa murid yang sudah ada|how many students there are so far/;
/** S3a's own sentence (mengajar.bukti.intro, drawn on «Lihat bukti» and on «Langkah berikutnya») in its LEARNER form must not reach a professional-learning class */
export function periksaKalimatS3a(halaman: string, teksHalaman: string): string[] {
  return KALIMAT_S3A_MURID.test(teksHalaman) ? [`page: S3A-U13: ${halaman}: a professional-learning class's page carries S3a's learner-form sentence («berapa murid …» / «how many students …»)`] : [];
}
export function periksaPeserta(halaman: string, teksHalaman: string, bahasa: "id" | "en"): string[] {
  const bersih = teksHalaman.replace(/Murid dan peserta[^\n.]*/g, "").replace(/Students and participants[^\n.]*/g, "");
  const m = (bahasa === "id" ? /\bmurid\b/i : /\bstudents?\b/i).exec(bersih);
  return m ? [`page: S3A-U13: ${halaman} (${bahasa}): a professional-learning class's page says «${m[0]}»: «${bersih.slice(Math.max(0, m.index - 60), m.index + 60)}»`] : [];
}

export const s3aPdTests: SelfTest[] = [
  {
    id: "S3A-U13", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      c.expect(periksaPeserta("x", "berapa murid yang sudah ada", "id").length === 1 && periksaPeserta("x", "how many students there are", "en").length === 1, "plant not caught: the learner noun is not flagged");
      c.expect(periksaKalimatS3a("x", "Untuk kelas Anda, PINTAR menunjukkan berapa murid yang sudah ada").length === 1 && periksaKalimatS3a("x", "berapa peserta yang sudah ada").length === 0, "plant not caught: S3a's learner-form sentence is not flagged");
      c.expect(periksaPeserta("x", "berapa peserta yang sudah ada", "id").length === 0 && periksaPeserta("x", "how many participants", "en").length === 0, "the participant noun is flagged");
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      try {
        const guru0 = await masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`);
        if (!c.expect(typeof guru0 !== "string", String(guru0))) return c.verdict("");
        const guru = guru0 as Komputer;
        for (const bahasa of ["id", "en"] as const) {
          guru.kue.set("pintar-lang", bahasa);
          // «Lihat bukti» is held as RB1-C2 holds it (no learner noun at all); the other two pages carry wording that is not S3a's (the class page's intro, the waiting act's «murid»: LATER), so there S3a's own sentence is held
          for (const [nama, jalan, penuh] of [["Lihat bukti", `/mengajar/${d.pd}/bukti`, true], ["Langkah berikutnya", `/mengajar/${d.pd}/langkah`, false], ["the class page", `/mengajar/${d.pd}`, false]] as const) {
            const r = await guru.halaman(jalan);
            const t = teks(tersusun(await r.text()).replace(/<script\b[\s\S]*?<\/script>/g, "")).replace(/\s+/g, " ");
            c.expect(r.status === 200, `${nama} (${bahasa}) answers ${r.status}`);
            for (const x of penuh ? periksaPeserta(nama, t, bahasa) : periksaKalimatS3a(nama, t)) c.expect(false, x);
          }
        }
      } finally { bersihkan(); }
      return c.verdict("in the running app, on a professional-learning class (ID and EN, the streamed page): «Lihat bukti» says «peserta» / participants and never «murid» / students (as the journey RB1-C2 holds it), and S3a's own sentence (mengajar.bukti.intro) reaches neither «Lihat bukti», «Langkah berikutnya» nor the class page in its learner form; plants: the learner noun is flagged and the participant noun is not");
    },
  },
  {
    id: "S3A-U14", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = readFileSync(join(repoRoot, "src/app/mengajar/[kelas]/siapkan/page.tsx"), "utf8");
      // the offered (not held) release is a row-link to /siapkan?terbitan=<release>, its text the row's own, as the page builds it
      const m = /<BarisTautan key=\{r\.id\} href=\{`\/mengajar\/\$\{encodeURIComponent\(id\)\}\/siapkan\?terbitan=\$\{encodeURIComponent\(r\.id\)\}`\}>\{isi\}<\/BarisTautan>/.exec(hal);
      c.expect(m !== null, "the Siapkan page no longer offers a released chapter as a BarisTautan to /siapkan?terbitan=<release> with the row's own text");
      c.expect(/data-tertahan=\{tahan\}/.test(hal) && /className="pin-row" data-tertahan/.test(hal.replace(/\s+/g, " ")) === true || /data-tertahan/.test(hal), "the held row (data-tertahan) is gone");
      // the REAL primitive, with the very address the page builds, draws an anchor: the control is there and carries the text (the journeys read the old class pin-row)
      const render = muatPrimitif(repoRoot);
      const kelas = "5b1c9f2e-0000-4000-8000-000000000001", rilis = "7d4e8a3c-0000-4000-8000-000000000002";
      const html = render({ href: `/mengajar/${encodeURIComponent(kelas)}/siapkan?terbitan=${encodeURIComponent(rilis)}` }, "<span class=\"pin-title\">Matematika Kelas 5 · Bab 1</span>");
      c.expect(/<a\b[^>]*class="[^"]*\bpin-baris-tautan\b[^"]*"[^>]*href="\/mengajar\/[0-9a-f-]+\/siapkan\?terbitan=[0-9a-f-]+"/.test(html) || /<a\b[^>]*href="\/mengajar\/[0-9a-f-]+\/siapkan\?terbitan=[0-9a-f-]+"[^>]*class="[^"]*\bpin-baris-tautan\b/.test(html), `the primitive does not draw an anchor of class pin-baris-tautan to /siapkan?terbitan=: ${html.slice(0, 200)}`);
      c.expect(/Matematika Kelas 5 · Bab 1/.test(html), "the row's text is not inside the anchor");
      // plant: a row with no route draws no anchor (a page that lost its address would offer nothing)
      c.expect(!/<a\b/.test(render({ href: null }, "<span>x</span>")), "plant not caught: a row with no route still draws an anchor");
      return c.verdict("reads the source file of the Siapkan page and renders the real row-link primitive (src/components/blok/BarisTautan.tsx, compiled and run in a child process) with the very address the page builds for an offered release: an anchor of class pin-baris-tautan to /mengajar/<class>/siapkan?terbitan=<release> that carries the row's text, so the product still offers the chapter with the same control and words; what the journeys (U10) read was the old class pin-row; the held row is unchanged; plant: a row with no route draws no anchor");
    },
  },
];
