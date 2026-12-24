/**
 * E4d · the receiver-read sweep (Sharon's E4D-CONTENT-CHECKLIST, condition 7: the sweep is a test, not a claim).
 *
 * The nine content tables (courses, modules, lessons, items, item_options, learning_objectives, plp_releases, assessment_definitions,
 * misconception_taxonomy) are readable only under CAN_DRAFT in the OWNER's school. A receiving school's staff and learners reach distributed
 * content through narrow definer reads, never by selecting those tables. So a file that reads them directly is either an OWNER-ONLY page (its gate
 * named) or a read that serves a school's own content next to a narrow read for distributed content (said). Every file that reads them is listed
 * here with the number of reads and its reason; a new file, or a new read in a listed file, fails until it is classified.
 *
 *   E4D-S01  the inventory below is exactly the direct reads of the nine tables in src/ (embedded selects counted); no file under
 *            src/app/mengajar, src/app/belajar, src/app/edukator, src/app/dekan, src/app/aktivasi, src/app/pendataan, src/app/pimpinan or
 *            src/app/konfigurasi reads them; each entry has a reason; plant: a direct read added to a Mengajar file is seen.
 *
 *   E4D-A01  executes pintarDariDistribusi, lengkapiKunci and pilihSatuHal (src/lib/pengajar.ts): a receiving school's teacher with an ACTIVE distribution and
 *            a class of the same subject, stage and grade IS suggested the distributed course, and is NOT when its subject, stage and grade are not carried
 *            (the positive control); a WITHDRAWN distribution, another school's distribution and a replaced release are never suggested; nothing of the owner
 *            (name, dates, count) is in what the page draws from. Source: bahanUlang asks ulang_bahan and reads no content table; the class page's «pindahkan»
 *            link goes where keadaan_terbitan says (Pustaka for a receiver, never the owner's package page); the home reads no owner_name.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const TABEL = "courses|modules|lessons|items|item_options|learning_objectives|plp_releases|assessment_definitions|misconception_taxonomy";
const BACA = new RegExp(`\\.from\\("(?:${TABEL})"\\)|[:\\s,"\`](?:${TABEL})\\(`, "g");

/** Direct reads of the nine tables in one source text: only lines that select (a `.from("table")` or an embedded `table(...)`). */
export function bacaLangsung(src: string): number {
  return src.split("\n").filter((l) => /select\(|\.from\(|select:/.test(l) || /^\s*\.select/.test(l)).reduce((a, l) => a + (l.match(BACA)?.length ?? 0), 0);
}

type Kunci = { subject: string | null; stage: string | null; grade_label: string | null };
const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
type Masuk = { baca: number; alasan: string };
/** FIXED = a school's own content is read directly and a distributed release has its narrow definer read; OWNER-ONLY = the owner's authoring surface. */
export const DAFTAR: Record<string, Masuk> = {
  "src/app/studio/actions.ts": { baca: 1, alasan: "OWNER-ONLY: Studio's authoring actions run for the course owner's school (the context check names the owner); a receiving school's staff do not author." },
  "src/app/studio/bank/page.tsx": { baca: 3, alasan: "OWNER-ONLY: the question bank is the owner's authoring surface; a receiver reaches the refusal page (CAN_DRAFT in the owner's school)." },
  "src/app/studio/definisi/page.tsx": { baca: 2, alasan: "OWNER-ONLY: assessment definitions are authored by the owner's school; a receiver does not reach them." },
  "src/app/studio/integritas/page.tsx": { baca: 1, alasan: "OWNER-ONLY: the integrity review is the owner's authoring surface." },
  "src/app/studio/kanonik/page.tsx": { baca: 2, alasan: "OWNER-ONLY for the library's own releases (Pustaka lists the reader's library institutions); the receiver's Koreksi section reads no content table (release_move_options, E4a)." },
  "src/app/studio/page.tsx": { baca: 3, alasan: "OWNER-ONLY: the Studio home lists the reader's own school's courses and releases." },
  "src/app/studio/paket/[course]/page.tsx": { baca: 8, alasan: "OWNER-ONLY: the owner's package page; a receiver who reaches it reads nothing, and the «pindahkan» link no longer sends them there (E4d)." },
  "src/app/studio/pratinjau/[pelajaran]/page.tsx": { baca: 2, alasan: "OWNER-ONLY: the lesson preview is the owner's authoring surface." },
  "src/app/studio/soal-actions.ts": { baca: 1, alasan: "OWNER-ONLY: question authoring actions run in the owner's school." },
  "src/app/studio/tinjau/page.tsx": { baca: 1, alasan: "OWNER-ONLY: the review page lists the reader's own school's courses; the E7 report section must not read through it." },
  "src/app/studio/unggah/page.tsx": { baca: 2, alasan: "OWNER-ONLY: the upload page authors the reader's own school's content." },
  "src/lib/pengajar.ts": { baca: 10, alasan: "FIXED-OR-OWN, the ten reads: terbitan (own releases and their course title; distributed ones come from distributed_releases), garisSekolah (own lines), the assignments' course-title embed (own; distributed titles come from distributed_releases), bab (own modules; a distributed release's chapters from distributed_release_outline), isiTerbitan and instrumen (own; distributed ones through the outline and instruments reads), satuHal (own courses; a distribution brings its subject, stage and grade). Each serves the school's OWN content, which its teachers read as CAN_DRAFT holders; none serves a receiver." },
  "src/lib/soal-tinjauan.ts": { baca: 5, alasan: "OWNER-ONLY: the package page's question review (only Studio's package page asks it)." },
};

function kumpulkan(root: string, dir: string, out: Map<string, string>) {
  for (const f of readdirSync(join(root, dir))) {
    const rel = `${dir}/${f}`;
    if (statSync(join(root, rel)).isDirectory()) kumpulkan(root, rel, out);
    else if (/\.(ts|tsx)$/.test(f)) out.set(rel, readFileSync(join(root, rel), "utf8"));
  }
}

export const e4dAppTests: SelfTest[] = [
  {
    id: "E4D-A01",
    run: async (ctx) => {
      const c = new Checks();
      let mod: Record<string, unknown> | null = null;
      try { mod = (await import("../src/lib/pengajar")) as Record<string, unknown>; } catch (e) { c.note(`pengajar could not be imported: ${String(e).slice(0, 80)}`); }
      const dari = mod?.pintarDariDistribusi as ((d: unknown[], sekolah: string) => Array<Record<string, unknown> & { id: string; kunci?: Kunci }>) | undefined;
      const lengkapi = mod?.lengkapiKunci as ((k: Map<string, Kunci>, t: unknown[]) => Map<string, Kunci>) | undefined;
      const pilih = mod?.pilihSatuHal as ((k: unknown[], t: unknown[], tg: Map<string, unknown[]>, ku: Map<string, Kunci>) => { terbitanId: string; kursusId: string } | null) | undefined;
      if (!c.expect(typeof dari === "function" && typeof lengkapi === "function" && typeof pilih === "function", "src/lib/pengajar.ts does not export pintarDariDistribusi, lengkapiKunci and pilihSatuHal")) return c.verdict("");
      const S1 = "sekolah-1", S2 = "sekolah-2";
      const baris = (id: string, kursus: string, sekolah: string, status: string, o: Record<string, unknown> = {}) => ({
        plp_release_id: id, version_label: "1.0.0", published_at: "2026-11-02T00:00:00Z", course_id: kursus, course_title: `Judul ${kursus}`,
        consuming_institution_id: sekolah, distribution_status: status, supersedes_release_id: null,
        subject: "Matematika", stage: "SD", grade_label: "5", owner_name: "PINTAR (jangan tampil)", authorized_at: "2026-11-01", withdrawn_at: null, ...o,
      });
      const kelas = [{ id: "5A", nama: "5A" }];
      const punya = new Map<string, unknown[]>([["5A", [{ releaseId: "r-lama", courseId: "k-lama" }]]]);
      const kunciKelas = new Map<string, Kunci>([["k-lama", { subject: "Matematika", stage: "SD", grade_label: "5" }]]);
      // positive control: an ACTIVE distribution of the class's own subject, stage and grade is suggested; with no kunci carried it is not (main before E4d)
      const aktif = dari!([baris("r-baru", "k-baru", S1, "ACTIVE")], S1);
      c.expect(aktif.length === 1 && aktif[0].kunci?.subject === "Matematika", `a distributed row carries its subject, stage and grade: ${JSON.stringify(aktif[0])}`);
      const dengan = pilih!(kelas, aktif, punya, lengkapi!(new Map(kunciKelas), aktif));
      c.expect(dengan?.terbitanId === "r-baru", `positive control: a receiving teacher with an ACTIVE distribution is suggested it: ${JSON.stringify(dengan)}`);
      const tanpa = pilih!(kelas, aktif.map((r) => { const salin = { ...r }; delete salin.kunci; return salin; }), punya, new Map(kunciKelas));
      c.expect(tanpa === null, `without the carried subject, stage and grade nothing is suggested (the gap this closes): ${JSON.stringify(tanpa)}`);
      // withdrawn, another school's, and a replaced release never become a suggestion
      c.expect(dari!([baris("r-tarik", "k-baru", S1, "WITHDRAWN")], S1).length === 0, "a withdrawn distribution became a suggestion");
      c.expect(dari!([baris("r-lain", "k-baru", S2, "ACTIVE")], S1).length === 0, "another school's distribution became a suggestion");
      const diganti = dari!([baris("r-1", "k-1", S1, "ACTIVE"), baris("r-2", "k-2", S1, "ACTIVE", { supersedes_release_id: "r-1" })], S1);
      c.expect(diganti.length === 1 && diganti[0].id === "r-2", "a replaced release was suggested beside its correction");
      c.expect(!JSON.stringify(aktif).includes("jangan tampil") && !("owner_name" in aktif[0]) && !("authorized_at" in aktif[0]), "an owner fact (name, date) reached what the page draws from");
      // Sharon's C2: the read answers EMPTY above 500 ids, so the page asks in pieces of 500 (E4D-D07 holds the read's bound)
      const potong = mod?.potongId as (<T>(ids: readonly T[], ukuran?: number) => T[][]) | undefined;
      if (c.expect(typeof potong === "function", "src/lib/pengajar.ts does not export potongId")) {
        const ids = Array.from({ length: 501 }, (_, i) => `a${i}`);
        const p = potong!(ids);
        c.expect(p.length === 2 && p[0].length === 500 && p[1].length === 1 && p.flat().join() === ids.join(), `501 ids are asked in pieces of 500 and 1, none lost or repeated: ${p.map((x) => x.length)}`);
        c.expect(potong!(ids.slice(0, 500)).length === 1 && potong!([]).length === 0 && potong!(Array.from({ length: 1500 }, (_, i) => i)).every((x) => x.length <= 500), "500 ids are one piece, none is none, 1500 are three pieces of at most 500");
      }
      // source
      const pj = baca(ctx.repoRoot, "src/lib/pengajar.ts");
      const ulang = pj.slice(pj.indexOf("export async function bahanUlang("), pj.indexOf("// each learner's latest finished attempt"));
      c.expect(/rpc\("ulang_bahan", \{ p_penugasan: aa\.id \}\)/.test(ulang) && !/from\("(courses|modules|lessons|assessment_definitions)"\)|assessment_definitions\(|distributed_release_outline/.test(ulang),
        "bahanUlang does not ask ulang_bahan alone for the chapter, or still reads a content table");
      c.expect(/potongId\(ids\)\.map\(async \(potong\) => \{[\s\S]{0,120}rpc\("asesmen_ringkas", \{ p_penugasan: potong \}\)/.test(pj), "ringkasanAsesmen does not ask asesmen_ringkas in pieces of 500");
      const tanamSatu = pj.replace("potongId(ids).map(async (potong) =>", "[ids].map(async (potong) =>");
      c.expect(tanamSatu !== pj && !/potongId\(ids\)\.map\(async \(potong\) => \{[\s\S]{0,120}rpc\("asesmen_ringkas"/.test(tanamSatu), "the plant that asks for every id in one call was not seen");
      const tugasAsesmen = pj.slice(pj.indexOf("async function bacaTugas("), pj.indexOf("/**\n * AR-D (Sharon 02:55Z"));
      c.expect(/rpc\("asesmen_ringkas"/.test(pj) && !/definition:assessment_definitions\(/.test(pj) && /ringkasanAsesmen\(dasar\.map/.test(tugasAsesmen),
        "the running-assessment list does not take its definition fields from asesmen_ringkas, or still embeds the definition table");
      const pg = baca(ctx.repoRoot, "src/lib/pengerjaan.ts");
      c.expect(/rpc\("asesmen_ringkas"/.test(pg) && !/assessment_definitions/.test(pg), "the progress page's sibling instruments still read the definition table");
      const bab = pj.slice(pj.indexOf("export async function bab("), pj.indexOf("/** How many lessons and how many questions a release carries"));
      const ujiCepat = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/uji-cepat/page.tsx");
      c.expect(/rpc\("distributed_release_outline", \{ p_release: releaseId \}\)/.test(bab) && /ajar\.bab\(c, rilis\)/.test(ujiCepat), "Uji Cepat's chapter picker does not fall back to the outline read for distributed content");
      const kelasHal = baca(ctx.repoRoot, "src/app/mengajar/[kelas]/page.tsx");
      c.expect(/tempat === "PUSTAKA" \? "\/studio\/kanonik#koreksi" : `\/studio\/paket\/\$\{/.test(kelasHal), "the «pindahkan» link is not decided by keadaan_terbitan's `tempat` (a receiver must go to Pustaka)");
      const rumah = baca(ctx.repoRoot, "src/app/mengajar/page.tsx") + pj.slice(pj.indexOf("export async function satuHal("), pj.indexOf("export function pilihKelasTanpaMateri"));
      c.expect(!/owner_name|owner_institution_id/.test(rumah), "the home's suggestion reads an owner field");
      // plants: the link back to the owner's page for a receiver; the carried kunci dropped
      const tanamLink = kelasHal.replace('tempat === "PUSTAKA" ? "/studio/kanonik#koreksi" : `/studio/paket/${', '`/studio/paket/${');
      c.expect(tanamLink !== kelasHal && !/tempat === "PUSTAKA" \? "\/studio\/kanonik#koreksi"/.test(tanamLink), "the plant that sends a receiver to the owner's package page was not seen");
      return c.verdict("a receiving teacher with an ACTIVE distribution is suggested it (and is not when its subject, stage and grade are not carried); a withdrawn, another school's and a replaced release never are; no owner fact reaches the page; the Ulang page asks one narrow read; the «pindahkan» link goes where the database says");
    },
  },
  {
    id: "E4D-S01",
    run: async (ctx) => {
      const c = new Checks();
      const semua = new Map<string, string>();
      kumpulkan(ctx.repoRoot, "src", semua);
      const ada = new Map<string, number>();
      for (const [rel, src] of semua) { const n = bacaLangsung(src); if (n) ada.set(rel, n); }
      for (const [rel, n] of ada) {
        const m = DAFTAR[rel];
        c.expect(!!m, `${rel} reads the nine content tables directly (${n}) and is not in the sweep's list: classify it (fixed, or owner-only with its gate) before it ships`);
        if (m) c.expect(m.baca === n, `${rel}: ${n} direct reads, the list says ${m.baca}: a read was added or removed; classify it`);
      }
      for (const [rel, m] of Object.entries(DAFTAR)) {
        c.expect(ada.has(rel), `${rel} is listed but no longer reads the nine tables: remove it from the list`);
        c.expect(m.alasan.trim().length > 20, `${rel} has no reason`);
      }
      const penerima = /^src\/app\/(mengajar|belajar|edukator|dekan|aktivasi|pendataan|pimpinan|konfigurasi)\//;
      c.expect([...ada.keys()].every((rel) => !penerima.test(rel)), `a screen a receiving school reaches reads the nine tables directly: ${[...ada.keys()].filter((rel) => penerima.test(rel)).join(", ")}`);
      // plant: a direct read added to a Mengajar file is seen
      const tanam = bacaLangsung(`const x = await db.from("courses").select("title");`) === 1 && penerima.test("src/app/mengajar/[kelas]/page.tsx");
      c.expect(tanam, "the plant that adds a direct read to a Mengajar file was not seen");
      return c.verdict("every direct read of the nine content tables in src/ is classified with its reason and count; no screen a receiving school reaches reads them; a new or removed read fails until classified; a direct read added to a Mengajar file is seen");
    },
  },
];
