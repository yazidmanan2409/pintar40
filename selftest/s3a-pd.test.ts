/**
 * AR-79 · S3a · THE TWO DEFECTS THE JOURNEYS FOUND ON THE FROZEN SHA ea255814 (run 50717260144, RELEASE_SHA read in both jobs).
 *
 *   S3A-U13  a professional-learning class's pages say «peserta» / participants, never «murid» / students: the class page, «Lihat bukti» and «Langkah berikutnya», ID and EN
 *            (the journey RB1-C2 holds this on «Lihat bukti» in a browser; no route test did, and S3a's own key mengajar.bukti.intro said «murid» on every class's bukti page)
 *   S3A-U14  «Siapkan» still offers a released chapter that the class does not hold, as a row-link (a.pin-baris-tautan) to /siapkan?terbitan=<id> with the chapter's title
 *            (the journeys U10 read the old a.pin-row; the product offered the chapter all along: this shows it from the rendered page)
 */
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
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

/**
 * S3A-U15 (Sharon's S3A-J1, Bob): a class S3a REMOVED from a teacher page (pin-row on an offered release, pin-sec, pin-btn, pin-facts, pin-actions) must not stay in an audit selector unnoticed.
 * Every line under audit/ that uses one of them is listed here with the page it reads and why it is untouched by S3a; a line that is not listed fails. (On ea255814 the two Siapkan selectors,
 * studio-ujung.mjs and golden-school-studio.mjs, used a.pin-row and were in no list: red; they now read a.pin-baris-tautan.)
 */
export const KELAS_DIHAPUS = /\b(pin-row|pin-sec|pin-btn|pin-facts|pin-actions)\b/;
export const BUKAN_HALAMAN_S3A: Array<[string, string, string]> = [
  ["audit/b8-jalan.mjs", 'button.pin-btn:not(.pin-quiet)', "the help panel's button, not a page of /mengajar"],
  ["audit/e4b1-siapkan.mjs", ".pin-row[data-tertahan", "a HELD row on Siapkan: still a div.pin-row (S3a converts only the offered, linked rows)"],
  ["audit/journey.mjs", 'main .pin-sec").nth(1)', "«Lihat bukti» (bukti is words only in S3a: its sections stay div.pin-sec)"],
  ["audit/journey.mjs", ".pin-lanjut a.pin-btn.pin-primary", "the learner's home /belajar (S3b)"],
  ["audit/journey.mjs", 'a.pin-btn").count()', "the learner's home /belajar (S3b)"],
  ["audit/journey.mjs", 'a.pin-btn[href^="/belajar/', "the learner's home /belajar (S3b)"],
  ["audit/journey.mjs", 'querySelector("a.pin-btn")', "the learner's task cards on /belajar (S3b)"],
  ["audit/staging/golden-school-laporan.mjs", "(.pin-facts dt)", "a comment about the stylesheet"],
  ["audit/staging/golden-school-laporan.mjs", 'dl.pin-facts > div', "the facts list inside the teacher's one-learner section: the section is a Bagian with the same aria-labelledby, the list is unchanged"],
  ["audit/staging/golden-school-studio.mjs", '#paket a.pin-row', "the Studio's package list"],
  ["audit/staging/golden-school-studio.mjs", 'main a.pin-btn[href="/mengajar/', "the Studio's «way on» card link to the class, not a class page"],
  ["audit/staging/golden-school-studio.mjs", '.locator(".pin-row")', "the kept lesson rows of the class page (div.pin-row, unchanged) inside the Bagian «Materi untuk kelas ini»"],
  // S3b (an honest restatement of the list): the entry «a.pin-row .pin-pill» (the learner's lesson page, «S3b») is done: the lesson rows of /belajar/[tugas] are BarisTautan and the journey line reads a.pin-baris-tautan.
  ["audit/studio-ujung.mjs", '#paket a.pin-row', "the Studio's package list"],
  ["audit/studio-ujung.mjs", 'main a.pin-btn[href="/mengajar/', "the Studio's «way on» card link to the class, not a class page"],
  ["audit/studio-ujung.mjs", '.locator(".pin-row")', "the kept lesson rows of the class page (div.pin-row, unchanged) inside the Bagian «Materi untuk kelas ini»"],
];
export function periksaSelektorAudit(berkas: Record<string, string>): string[] {
  const m: string[] = [];
  for (const [f, src] of Object.entries(berkas)) {
    src.split("\n").forEach((ln, i) => {
      if (!KELAS_DIHAPUS.test(ln)) return;
      if (!BUKAN_HALAMAN_S3A.some(([berkas2, potong]) => berkas2 === f && ln.includes(potong))) m.push(`audit: S3A-U15: ${f}:${i + 1} uses a class S3a removed from the teacher's pages and is not listed as a page S3a does not touch: ${ln.trim().slice(0, 120)}`);
    });
  }
  for (const [f, potong] of BUKAN_HALAMAN_S3A.map(([a, b]) => [a, b] as const)) if (berkas[f] !== undefined && !berkas[f]!.includes(potong)) m.push(`audit: S3A-U15: the list names «${potong}» in ${f}, which is no longer there (remove the line)`);
  return m;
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
  {
    id: "S3A-U15", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas: Record<string, string> = {};
      const jalan = (d: string) => { for (const e of readdirSync(join(repoRoot, d), { withFileTypes: true })) { const r = `${d}/${e.name}`; if (e.isDirectory()) jalan(r); else if (/\.mjs$/.test(e.name)) berkas[r] = readFileSync(join(repoRoot, r), "utf8"); } };
      jalan("audit");
      c.expect(Object.keys(berkas).length > 20, `the sweep read only ${Object.keys(berkas).length} audit files`);
      const salah = periksaSelektorAudit(berkas);
      c.expect(salah.length === 0, salah.join(" | "));
      // plants: the two selectors the journeys tripped on (they must be red), and a new one
      const studio = berkas["audit/studio-ujung.mjs"]!;
      const tanam1 = periksaSelektorAudit({ ...berkas, "audit/studio-ujung.mjs": studio.replace('g.locator("a.pin-baris-tautan").filter({ hasText: "disusun guru" })', 'g.locator("a.pin-row").filter({ hasText: "disusun guru" })') });
      c.expect(tanam1.length > 0 && /studio-ujung\.mjs:\d+ uses a class S3a removed/.test(tanam1.join(" ")), `plant not caught: a.pin-row on Siapkan in studio-ujung.mjs (${tanam1.join(" | ") || "nothing"})`);
      const gs = berkas["audit/staging/golden-school-studio.mjs"]!;
      const tanam2 = periksaSelektorAudit({ ...berkas, "audit/staging/golden-school-studio.mjs": gs.replace('G.locator("a.pin-baris-tautan").filter({ hasText: JUDUL })', 'G.locator("a.pin-row").filter({ hasText: JUDUL })') });
      c.expect(tanam2.length > 0, "plant not caught: a.pin-row on Siapkan in golden-school-studio.mjs");
      const tanam3 = periksaSelektorAudit({ ...berkas, "audit/baru.mjs": 'await page.locator(".pin-actions a.pin-btn").click();' });
      c.expect(tanam3.length > 0, "plant not caught: a new audit selector with a removed class");
      return c.verdict("reads every audit/**/*.mjs: each line that uses a class S3a removed from the teacher's pages (pin-row, pin-sec, pin-btn, pin-facts, pin-actions) is listed with the page it reads and why S3a does not touch it, so a selector left on a removed class cannot stay unnoticed; plants: the two Siapkan selectors the journeys tripped on (a.pin-row in studio-ujung.mjs and golden-school-studio.mjs) and a new selector are each red");
    },
  },
];
