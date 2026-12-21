/**
 * AR-79 · S3b · THE READERS ON EVERY LEARNER PAGE (spec docs/post-4.1/S3B-SPEC.md S3B-U05 and the guard column of 0a; the render walk of 21 Dec on main 0f70da9d2).
 * Thirteen pages under /belajar are the signed-in person's own: the door is the layout's working-context guard (konteksHalaman) and then each page as that person, over row-level security.
 * Readers, each in ID and EN, the streamed content resolved (tersusun), never the loading shell:
 *   (i)   the learner (Belajar context): the page as it is today
 *   (ii)  a teacher of the school with no enrolment, in the Mengajar context: the ONE answer of 0a, a 307 (replace) to /?untuk=BELAJAR&alasan=lain&lanjut=<the typed route>;
 *         a head of department in the Mengelola context: his own pages 1 to 3 with his own data, and on a page with an id the answer for a nonexistent id, byte for byte
 *   (iii) a person who holds both roles (a Guru who learns as a PD participant, enrolled by the product's own function): in the Mengajar context the teacher's answer, in the Belajar context the learner's page;
 *         never a silent switch
 *   (iv)  another person's chapter, asked by a learner who does not hold it: the answer for a nonexistent id
 * Committed test-only first: it describes today's behaviour; each plant shows it can fail.
 *
 *   S3B-U05s  every learner page keeps its own door in source order (the page's guard before its reads), plants: a read before the guard, no guard
 *   S3B-U05   the readers on the thirteen pages, in the running app, ID and EN
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { Checks, type SelfTest } from "./lib";
import { psql, lit } from "./bob26.test";
import { masuk, GURU, dunia, bersihkan, muat, type Dunia } from "./a1-layar.test";
import { ambilHalaman, periksaSamaDenganTiada } from "./s3a-rute.test";
import { pesertaPd, guruPeserta } from "./s3b-dunia";
import type { Komputer } from "./bob29.test";

const KADEP = { identitas: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** the thirteen pages; {t} the chapter assignment, {l} a lesson, {a} a test assignment, {s} a cycle */
export const HALAMAN_BELAJAR_RUTE = [
  "/belajar", "/belajar/hasil", "/belajar/sertifikat",
  "/belajar/{t}", "/belajar/{t}/lanjut", "/belajar/{t}/pelajaran/{l}", "/belajar/{t}/pemetaan", "/belajar/{t}/penguasaan", "/belajar/{t}/peta", "/belajar/{t}/hasil", "/belajar/{t}/sertifikat",
  "/belajar/asesmen/{a}", "/belajar/umpan-balik/{s}",
] as const;
const TANPA_ID = new Set(["/belajar", "/belajar/hasil", "/belajar/sertifikat"]);

/** the page's own door, in source order: the id pages ask «is this chapter mine» (tugasSaya) before any engine read (the list of the person's own assignments may be read first and handed to the guard);
 *  the pages without an id ask for the viewer first; the cycle's feedback page is dark behind its flag before anything else */
export function periksaPintuBelajar(nama: string, src: string): string[] {
  const kode = src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  const m: string[] = [];
  if (/^src\/app\/belajar\/\[tugas\]\/(?!sertifikat\/)/.test(nama)) {
    const pintu = kode.search(/\btugasSaya\(/);
    if (pintu < 0) return [`source: S3B-U05s: ${nama}: the page has no chapter guard (tugasSaya)`];
    const baca2 = kode.search(/\bengine\.(?!myAssignments\()\w+\(|\bcatatanBab\(|\bmyCertificates\(/);
    if (baca2 >= 0 && baca2 < pintu) m.push(`source: S3B-U05s: ${nama}: the page reads data before its chapter guard`);
  } else if (/umpan-balik/.test(nama)) {
    const bendera = kode.search(/UMPAN_BALIK_TERBUKA\)\s*notFound\(/);
    const baca2 = kode.search(/\bcurrentViewer\(|\bub\.\w+\(|\bsupabaseServer\(/);
    if (bendera < 0) m.push(`source: S3B-U05s: ${nama}: the dark feedback page does not stop on its flag`);
    else if (baca2 >= 0 && baca2 < bendera) m.push(`source: S3B-U05s: ${nama}: the page reads before its flag`);
  } else if (/asesmen\//.test(nama)) {
    const tak = kode.search(/if \(!ini && !sesi\) notFound\(\)/);
    const baca2 = kode.search(/\bengine\.openAssessments\(/);
    if (tak < 0) m.push(`source: S3B-U05s: ${nama}: the page has no «not mine, not found» stop`);
    else if (baca2 > tak) m.push(`source: S3B-U05s: ${nama}: the stop comes before the page's own read`);
  } else {
    const pintu = kode.search(/\bcurrentViewer\(\)/);
    if (pintu < 0) return [`source: S3B-U05s: ${nama}: the page has no viewer guard (currentViewer)`];
    const baca2 = kode.search(/\bmyCertificates\(|\bengine\.\w+\(|\bsupabaseServer\(\)/);
    if (baca2 >= 0 && baca2 < pintu) m.push(`source: S3B-U05s: ${nama}: the page reads data before its viewer guard`);
  }
  return m;
}

export const BERKAS_BELAJAR = [
  "src/app/belajar/page.tsx", "src/app/belajar/hasil/page.tsx", "src/app/belajar/sertifikat/page.tsx",
  "src/app/belajar/[tugas]/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx", "src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx", "src/app/belajar/[tugas]/pemetaan/page.tsx",
  "src/app/belajar/[tugas]/penguasaan/page.tsx", "src/app/belajar/[tugas]/peta/page.tsx", "src/app/belajar/[tugas]/hasil/page.tsx",
  "src/app/belajar/asesmen/[penugasan]/page.tsx", "src/app/belajar/umpan-balik/[siklus]/page.tsx", "src/app/belajar/[tugas]/sertifikat/page.tsx",
];

/** (ii) a teacher: the one answer of 0a */
export function periksaGuru(rute: string, nama: string, a: Awaited<ReturnType<typeof ambilHalaman>>, tiada: Awaited<ReturnType<typeof ambilHalaman>>, ketik: string): string[] {
  const m: string[] = [];
  if (a.status !== 307) m.push(`route: S3B-U05: ${rute}: ${nama}: answers ${a.status}, the answer of 0a is 307`);
  const lokasi = /location=([^;]*)/.exec(a.kepala)?.[1] ?? "";
  if (!lokasi.startsWith("/?untuk=BELAJAR&alasan=lain&lanjut=")) m.push(`route: S3B-U05: ${rute}: ${nama}: redirects to «${lokasi}», not to the chooser for Belajar`);
  for (const x of periksaSamaDenganTiada(rute, nama, a, tiada)) m.push(x);
  return m;
}

export const s3bRuteTests: SelfTest[] = [
  {
    id: "S3B-U05s", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const f of BERKAS_BELAJAR) { const g = periksaPintuBelajar(f, baca(repoRoot, f)); c.expect(g.length === 0, g.join(" | ")); }
      const f = "src/app/belajar/[tugas]/peta/page.tsx", src = baca(repoRoot, f);
      const di = src.search(/\btugasSaya\(/);
      tolak(c, "a read before the chapter guard", periksaPintuBelajar(f, src.slice(0, di) + "await engine.cycleState(db, tugas);\n" + src.slice(di)), /reads data before its chapter guard/);
      tolak(c, "no chapter guard", periksaPintuBelajar(f, src.replace(/\btugasSaya\(/g, "tugasLain(")), /no chapter guard/);
      const g = "src/app/belajar/hasil/page.tsx", sg = baca(repoRoot, g);
      tolak(c, "a certificate read before the viewer guard", periksaPintuBelajar(g, sg.replace(/(\s)const viewer = await currentViewer\(\);/, "$1await myCertificates();\n  const viewer = await currentViewer();")), /reads data before its viewer guard/);
      tolak(c, "no viewer guard", periksaPintuBelajar(g, sg.replace(/currentViewer\(\)/g, "ambilOrang()")), /no viewer guard/);
      const u = "src/app/belajar/umpan-balik/[siklus]/page.tsx", su = baca(repoRoot, u);
      tolak(c, "the dark page not stopped on its flag", periksaPintuBelajar(u, su.replace(/UMPAN_BALIK_TERBUKA\)\s*notFound\(/, "UMPAN_BALIK_TERBUKA) lanjut(")), /does not stop on its flag/);
      const a = "src/app/belajar/asesmen/[penugasan]/page.tsx", sa = baca(repoRoot, a);
      tolak(c, "no stop for a test that is not the person's", periksaPintuBelajar(a, sa.replace("if (!ini && !sesi) notFound()", "if (false) notFound()")), /no «not mine, not found» stop/);
      // plants on the route checker: each wrong answer a teacher could be given is red
      const J = (o: Partial<Awaited<ReturnType<typeof ambilHalaman>>> = {}) => ({ status: 307, kepala: "content-type=;cache-control=private;location=/?untuk=BELAJAR&alasan=lain&lanjut=%2Fbelajar%2F<id>", teks: "Belajar · PINTAR", isi: "Belajar · PINTAR", ...o });
      c.expect(periksaGuru("/x", "ok", J(), J(), "/belajar/{t}").length === 0, "the same answer is flagged");
      tolak(c, "a teacher served another person's page (200)", periksaGuru("/x", "g", J({ status: 200, teks: "Hasil belajar Murid A1 Belum 80%" }), J(), "/belajar/{t}"), /answers 200/);
      tolak(c, "a teacher sent somewhere other than the chooser", periksaGuru("/x", "g", J({ kepala: "content-type=;cache-control=private;location=/mengajar" }), J({ kepala: "content-type=;cache-control=private;location=/mengajar" }), "/belajar/{t}"), /not to the chooser for Belajar/);
      tolak(c, "a real id answered differently from a nonexistent one", periksaGuru("/x", "g", J({ kepala: "content-type=;cache-control=private;location=/?untuk=BELAJAR&alasan=lain&lanjut=%2Fbelajar%2Fnyata" }), J(), "/belajar/{t}"), /other headers than a nonexistent id/);
      return c.verdict("reads the source of the thirteen learner pages under src/app/belajar and the three wrong answers a teacher could be given: each keeps its own door in source order (an id page asks its chapter guard tugasSaya before any engine read; a page without an id asks the viewer before any read; the cycle's feedback page stops on its flag first; the test page stops on «not mine»); plants: a read before the chapter guard, no chapter guard, a certificate read before the viewer guard, no viewer guard, the dark feedback page not stopped on its flag, and a missing stop on the test page are each red");
    },
  },
  {
    id: "S3B-U05", requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      const hilang = `a2b5f000-0000-4000-8000-${randomBytes(6).toString("hex")}`;
      const jejak: string[] = [];
      try {
        const p0 = pesertaPd(d, tag);
        if (!c.expect(typeof p0 !== "string", String(p0))) return c.verdict("");
        const p = p0 as Exclude<typeof p0, string>;
        const murid = muridUji(tag);
        const [guru0, kadep0, murid0, pdBelajar0, pdMengajar0] = await Promise.all([
          masuk(ctx.appUrl!, GURU, `MENGAJAR:${d.inst}`), masuk(ctx.appUrl!, KADEP, `MENGELOLA:${d.inst}`), masuk(ctx.appUrl!, murid, "BELAJAR"),
          masuk(ctx.appUrl!, guruPeserta(tag), "BELAJAR"), masuk(ctx.appUrl!, guruPeserta(tag), `MENGAJAR:${d.inst}`),
        ]);
        const semua = [guru0, kadep0, murid0, pdBelajar0, pdMengajar0];
        if (!c.expect(semua.every((x) => typeof x !== "string"), semua.filter((x) => typeof x === "string").join(" ; "))) return c.verdict("");
        const [guru, kadep, learner, pdBelajar, pdMengajar] = semua as Komputer[];
        const tugasPd = p.la;
        const pelajaranSaya = psql(`select l.id from public.lessons l join public.modules m on m.id = l.module_id join public.learning_assignments la on la.course_id = m.course_id where la.id = ${lit(d.la)} order by m.ordinal, l.ordinal limit 1`).split("\n").pop() ?? "";
        const rute = (templat: string, t: string, l: string, a: string) => templat.replace("{t}", t).replace("{l}", l).replace("{a}", a).replace("{s}", hilang);
        const topeng = [d.la, p.la, d.pre, d.kelas, hilang, pelajaranSaya, p.pelajaran, `Guru Peserta ${tag}`];
        for (const bahasa of ["id", "en"] as const) {
          for (const t of HALAMAN_BELAJAR_RUTE) {
            const nama = `${t}`;
            const id = !TANPA_ID.has(t);
            const nyata = rute(t, d.la, pelajaranSaya, d.pre), tiadaR = rute(t, hilang, hilang, hilang);
            // (i) the learner: today's answer, recorded
            const l = await ambilHalaman(learner, nyata, bahasa, topeng);
            c.expect(l.status < 500, `route: S3B-U05: ${nama} (${bahasa}): (i) the learner: a server error (${l.status})`);
            if (!id || /^\/belajar\/\{t\}(\/pelajaran\/\{l\}|\/pemetaan)?$/.test(t)) {
              const lt0 = await ambilHalaman(learner, tiadaR, bahasa, topeng);
              c.expect(l.status === 200 && (!id || l.teks !== lt0.teks), `route: S3B-U05: ${nama} (${bahasa}): (i) the learner's own page answers ${l.status}${id ? " and is not the not-found answer" : ""}`);
            }
            jejak.push(`${bahasa} ${nama}: learner ${l.status}`);
            // (ii) a teacher with no enrolment, Mengajar context: the one answer of 0a
            const g = await ambilHalaman(guru, nyata, bahasa, topeng);
            const gt = await ambilHalaman(guru, tiadaR, bahasa, topeng);
            for (const x of periksaGuru(`${nama} (${bahasa})`, "(ii) a teacher", g, gt, t)) c.expect(false, x);
            // (ii) a head of department, Mengelola context: his own pages with his own data, and on an id page the answer of a nonexistent id
            const k = await ambilHalaman(kadep, nyata, bahasa, topeng);
            if (id) { const kt = await ambilHalaman(kadep, tiadaR, bahasa, topeng); for (const x of periksaSamaDenganTiada(`${nama} (${bahasa})`, "(ii) a head of department", k, kt)) c.expect(false, x); }
            else c.expect(k.status === 200, `route: S3B-U05: ${nama} (${bahasa}): (ii) a head of department: his own page answers ${k.status}, not 200`);
            // (iii) a person who holds both roles: the teacher's answer in the Mengajar context, the learner's page in the Belajar context
            const pm = await ambilHalaman(pdMengajar, id ? rute(t, tugasPd, p.pelajaran, d.pre) : nyata, bahasa, topeng);
            const pmt = await ambilHalaman(pdMengajar, tiadaR, bahasa, topeng);
            for (const x of periksaGuru(`${nama} (${bahasa})`, "(iii) both roles, Mengajar context", pm, pmt, t)) c.expect(false, x);
            if (!id) { const pb = await ambilHalaman(pdBelajar, nyata, bahasa, topeng); c.expect(pb.status === 200, `route: S3B-U05: ${nama} (${bahasa}): (iii) both roles, Belajar context: answers ${pb.status}, not 200`); }
            // (iv) another person's chapter asked by a learner who does not hold it: the answer for a nonexistent id
            if (id) {
              const lain = await ambilHalaman(learner, rute(t, tugasPd, p.pelajaran, d.pre), bahasa, topeng);
              const lt = await ambilHalaman(learner, tiadaR, bahasa, topeng);
              for (const x of periksaSamaDenganTiada(`${nama} (${bahasa})`, "(iv) another person's chapter", lain, lt)) c.expect(false, x);
            }
            jejak.push(`${bahasa} ${nama}: teacher ${g.status} / head ${k.status} / both(Mengajar) ${pm.status}`);
          }
        }
      } finally {
        if (process.env.S3B_JEJAK) writeFileSync(process.env.S3B_JEJAK, jejak.join("\n") + "\n");
        bersihkan();
      }
      return c.verdict("in the running app, in a school of its own, on the thirteen learner pages under /belajar in ID and EN, reading the streamed content: (i) the learner's own page answers without a server error; (ii) a teacher with no enrolment in the Mengajar context gets a 307 to the chooser for Belajar on every page, identical to a nonexistent id's answer; a head of department in the Mengelola context gets his own pages 1 to 3 as 200 and on every id page the answer of a nonexistent id; (iii) a Guru enrolled as a professional-learning participant by the product's own function gets the teacher's answer in the Mengajar context and the learner's pages in the Belajar context, never a silent switch; (iv) another person's chapter asked by a learner who does not hold it answers as a nonexistent id does");
    },
  },
];
const muridUji = (tag: string) => ({ identitas: `a1-murid-${tag}@synthetic.pintar.test`, password: `Sintetis-A1Murid-${tag}!` });
