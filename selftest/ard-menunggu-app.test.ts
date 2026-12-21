/**
 * AR-79 · AR-D, the application side of «Menunggu Anda» (C-4; L-45, L-58, L-69): ONE reading, drawn on every surface.
 *
 *   ARD-A01  Daisy's words (ARD-KATA 5de9a6f8, 1281d695, 16e9f172), word for word in ID and EN; the retired keys are gone
 *            (menunggu.guru.ulang never existed in the table; mengajar.layak.kosong and pimpinan.menunggu.nihil are retired,
 *            the empty line is menunggu.kosong alone).
 *   ARD-A02  src/lib/menunggu.ts, executed: the reading is parsed defensively (an unknown kind, a zero or a non-number is
 *            dropped), the sentence fills {n} and, in English, says the number after its label («Students asking to continue: 1»), the empty line is claimed only for a reading
 *            that succeeded and held nothing (a failed reading says nothing, never «nothing waits»), the kinds a surface
 *            draws are filtered by kind, the sum counts every kind. Plant: a parser that keeps a zero row.
 *   ARD-A03  the block, rendered: the heading element is exactly «Menunggu Anda»; the hook data-menunggu-anda; each row
 *            data-menunggu-jenis and data-n, and the n in the words is that n; nothing of the reading's `tertua` or
 *            `lingkup` is drawn; an empty reading draws no block and exactly «Tidak ada yang menunggu keputusan Anda.»; a
 *            failed reading draws nothing at all. Plant: a block that draws an empty line over a failed reading.
 *   ARD-A04  the surfaces' sources: /mengajar, /mengajar/[kelas], /pimpinan, Studio home, /studio/tinjau and /studio/integritas
 *            read menungguSaya() and nothing else for what waits; the block stands before «Layak dikerjakan lebih dulu»;
 *            every empty line is guarded by that reading (/mengajar's card line is retired; /pimpinan's count line is
 *            the reading's sum and its separate kesempatan line is gone; Studio's empty line only when koreksi,
 *            integritas and every bucket are nothing; /studio/tinjau's never beside a waiting correction; /studio/integritas's
 *            only when no observation waits); no file but the library asks menunggu_saya.
 *            Plant: a page that decides its empty line from its own list.
 *   ARD-A06  R-2, executed and read on the sources: a running assessment's dates carry their labels («dibuka …», «jadwal
 *            ditutup …» or «tanpa jadwal tutup»; a Uji Cepat has no «dibuka»: its title holds its opening), and the title
 *            of a running assessment stands once on /mengajar and once on /mengajar/[kelas] (the class card keeps the count
 *            only). Plant: a row with a bare closing date.
 *   ARD-A07  L-83 (Daisy §5): the package head, in «Perlu tindakan», names the next step: «Langkah berikutnya, «{langkah}», menunggu
 *            Anda.», the step the steps below it show as current (langkahKini), never the old «Ada yang bisa Anda selesaikan
 *            sekarang di Studio.»; a head with no step to name says nothing rather than an unfilled «{langkah}».
 *   ARD-A08  /pimpinan «C Penguasaan per topik» at 1280 (Daisy 23:53Z): the grid's cells ran together (the header «Topik 8J (dunia)
 *            8K (dunia) 9A (dunia)» on one line, «Sekarang 0 murid; perlu 5.Sekarang 1 murid; perlu 5.» with no gap) because the
 *            table had no screen style of its own, only the record's ([data-pd-paket]) and print's. The screen table now has
 *            width, collapsed borders and cell padding, outside any media query for print and not bound to the record.
 *            Plant: the same CSS with the screen rule removed.
 *   ARD-A10  the route (owner, 02:36Z): rute() executed over a teacher, a head, both, an administrator, a library's keeper and nobody; a
 *            link only where a held place serves the page, every address a fixed path (D-4: no id, no person, no session).
 *   ARD-A11  /mengajar, /mengajar/[kelas] and /pimpinan take the block's links from rute() over tempatSaya(); /mengajar's
 *            «Sedang berjalan» is the anchor the held-sitting and continue rows lead to.
 *   ARD-A12  the route's look (Daisy 02:46Z): one link whose text is the sentence, a chevron, a 44 px target, a focus ring; a row
 *            without a route is plain text with none of it.
 *   ARD-A05  Pim-A, executed: the count of «keputusan menunggu» is not the reader's own open integrity referral
 *            (CR-76: the referrer waits), and is any other open decision. Plant: the old predicate.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import { menunggu as menungguPim, type Keputusan } from "../src/lib/pimpinan-kontrak";

const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
const kata = (k: string, locale: "id" | "en", persona: "learner" | "educator" | "staff" = "educator") => t(k as HleEvent, persona, { locale });

const PERSIS: Record<string, [string, string]> = {
  "menunggu.judul": ["Menunggu Anda", "Waiting for you"],
  "menunggu.kosong": ["Tidak ada yang menunggu keputusan Anda.", "Nothing is waiting on your decision."],
  "menunggu.guru.lepas": ["{n} pengerjaan ditahan, menunggu keputusan Anda", "Held sittings waiting for your decision: {n}"],
  "menunggu.guru.lanjut": ["{n} murid meminta izin melanjutkan", "Students asking to continue: {n}"],
  // RESTATED, D2 (Daisy, 17 Dec, BLOK-DAISY §G): the English reads agreement-free, the number after its label. Old: «{n} management decisions waiting for you». The Indonesian is unchanged.
  "menunggu.pimpinan.keputusan": ["{n} keputusan pimpinan menunggu Anda", "Management decisions waiting for you: {n}"],
  "menunggu.pimpinan.ulang": ["{n} permintaan kesempatan tambahan menunggu persetujuan Anda", "Requests for an extra attempt waiting for your approval: {n}"],
  "menunggu.koreksi": ["{n} perbaikan kunci menunggu konfirmasi Anda", "Key corrections waiting for your confirmation: {n}"],
  "menunggu.integritas": ["{n} catatan integritas menunggu tinjauan Anda", "Integrity notes waiting for your review: {n}"],
  "studio.state.explain.ACTION_REQUIRED": ["Langkah berikutnya, «{langkah}», menunggu Anda.", "The next step, «{langkah}», is waiting for you."],
  "mengajar.berjalan.dibuka": ["dibuka {tanggal}", "opened {tanggal}"],
  "mengajar.berjalan.ditutup": ["jadwal ditutup {tanggal}", "the schedule closes {tanggal}"],
  "mengajar.berjalan.tanpa_tutup": ["tanpa jadwal tutup", "no scheduled close"],
};
const PENSIUN = ["mengajar.layak.kosong", "pimpinan.menunggu.nihil", "menunggu.guru.ulang"];

function sumber(repoRoot: string, rel: string): string { return kode(readFileSync(join(repoRoot, rel), "utf8")); }
const LEWATI = new Set(["node_modules", ".next", ".git"]);
function semuaBerkas(dir: string, ke: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (LEWATI.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) semuaBerkas(p, ke); else if (/\.(ts|tsx|mjs|js|yml|yaml|sql)$/.test(n)) ke.push(p);
  }
  return ke;
}

async function muat() {
  try { return await import("../src/lib/menunggu"); } catch { return null; }
}

export const ardMenungguAppTests: SelfTest[] = [
  {
    id: "ARD-A01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [k, [id, en]] of Object.entries(PERSIS)) {
        c.expect(kata(k, "id") === id, `${k} (ID) is «${id}»; it reads «${kata(k, "id")}»`);
        c.expect(kata(k, "en") === en, `${k} (EN) is «${en}»; it reads «${kata(k, "en")}»`);
      }
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      for (const k of PENSIUN) c.expect(!hle.includes(`"${k}"`), `${k} is retired: it is in no copy table and no type`);
      for (const f of semuaBerkas(join(repoRoot, "src"))) {
        const s = readFileSync(f, "utf8");
        for (const k of PENSIUN) if (s.includes(`"${k}"`) && !f.endsWith("hle.ts")) c.expect(false, `${f.slice(repoRoot.length + 1)} still names the retired key ${k}`);
      }
      c.expect(!hle.includes("Tidak ada yang menunggu keputusan Anda hari ini"), "no «hari ini» in the empty line (Daisy: it is true at any hour)");
      return c.verdict("Daisy's words in ID and EN; the retired keys gone from the table and every source");
    },
  },
  {
    id: "ARD-A02",
    run: async () => {
      const c = new Checks();
      const m = await muat();
      if (!c.expect(!!m, "src/lib/menunggu.ts exists")) return c.verdict("");
      const { bacaBaris, kalimat, garisKosong, jumlah, untuk } = m!;
      const baris = bacaBaris([
        { jenis: "lanjut", n: 2, tertua: "2026-12-01T00:00:00Z", lingkup: "SD A" },
        { jenis: "lepas", n: 0, tertua: null, lingkup: null },
        { jenis: "tak-dikenal", n: 3, tertua: null, lingkup: null },
        { jenis: "koreksi", n: "x", tertua: null, lingkup: null },
        { jenis: "keputusan", n: 1, tertua: null, lingkup: null },
      ]);
      c.expect(JSON.stringify(baris?.map((b) => [b.jenis, b.n])) === JSON.stringify([["lanjut", 2], ["keputusan", 1]]),
        `an unknown kind, a zero and a non-number are dropped, the order kept: ${JSON.stringify(baris)}`);
      c.expect(bacaBaris(null) === null && bacaBaris(undefined) === null && bacaBaris("x") === null, "a reading that did not arrive is null, not an empty list");
      c.expect(JSON.stringify(bacaBaris([])) === "[]", "a reading that arrived and held nothing is an empty list");
      const s = (k: string) => kata(k, "id");
      c.expect(kalimat({ jenis: "lanjut", n: 2, tertua: null, lingkup: null }, s, "id") === "2 murid meminta izin melanjutkan", "the sentence fills {n}");
      const e = (k: string) => kata(k, "en");
      c.expect(kalimat({ jenis: "lanjut", n: 1, tertua: null, lingkup: null }, e, "en") === "Students asking to continue: 1", "English reads label then number: «Students asking to continue: 1»");
      // RESTATED, D2 (Daisy 21:53Z): the English of the six existing row keys reads agreement-free. Old: «1 key correction waiting for your confirmation», «1 integrity note waiting for your review», «1 held sitting waiting for your decision», «1 request for an extra attempt waiting for your approval». New: label, colon, number.
      c.expect(kalimat({ jenis: "koreksi", n: 1, tertua: null, lingkup: null }, e, "en") === "Key corrections waiting for your confirmation: 1", "«Key corrections …: 1»");
      c.expect(kalimat({ jenis: "integritas", n: 1, tertua: null, lingkup: null }, e, "en") === "Integrity notes waiting for your review: 1", "«Integrity notes …: 1»");
      c.expect(kalimat({ jenis: "lepas", n: 1, tertua: null, lingkup: null }, e, "en") === "Held sittings waiting for your decision: 1", "«Held sittings …: 1»");
      c.expect(kalimat({ jenis: "ulang", n: 1, tertua: null, lingkup: null }, e, "en") === "Requests for an extra attempt waiting for your approval: 1", "«Requests …: 1»");
      c.expect(garisKosong([]) === true && garisKosong(null) === false, "the empty line is claimed for a reading that held nothing, never for one that failed");
      c.expect(garisKosong(baris) === false, "and never while anything waits");
      c.expect(garisKosong(baris, ["koreksi"]) === true && garisKosong(baris, ["lanjut"]) === false, "a surface that draws some kinds is empty when those are");
      c.expect(jumlah(baris) === 3 && jumlah(baris, ["keputusan"]) === 1 && jumlah(null) === 0, "the sum counts every kind unless a surface names some");
      c.expect(untuk(baris, ["lanjut"]).length === 1 && untuk(null, ["lanjut"]).length === 0, "the kinds a surface draws are filtered");
      // plant: a parser that keeps a zero row is caught by the rule above
      const zero = [{ jenis: "lepas", n: 0 }].filter((b) => Number.isInteger(b.n));
      c.expect(zero.length === 1 && bacaBaris([{ jenis: "lepas", n: 0, tertua: null, lingkup: null }])?.length === 0, "plant: a zero row kept by the parser is not what the parser does");
      return c.verdict("menunggu.ts executed: parsing, sentences with English counts, the empty line only for a successful empty reading, filters and sums");
    },
  },
  {
    id: "ARD-A03",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus = {
        id: { locale: "id", persona: "educator", baris: [
          { jenis: "lanjut", n: 2, tertua: "2026-12-01T01:02:03Z", lingkup: "SD Rahasia Lingkup" },
          { jenis: "ulang", n: 1, tertua: "2026-12-02T01:02:03Z", lingkup: null },
        ] },
        en: { locale: "en", persona: "educator", baris: [{ jenis: "koreksi", n: 1, tertua: null, lingkup: null }] },
        kosong: { locale: "id", persona: "educator", baris: [] },
        gagal: { locale: "id", persona: "educator", baris: null },
        saring: { locale: "id", persona: "staff", baris: [{ jenis: "lanjut", n: 2, tertua: null, lingkup: null }, { jenis: "koreksi", n: 1, tertua: null, lingkup: null }], jenis: ["koreksi", "integritas"] },
        tanpaKosong: { locale: "id", persona: "staff", baris: [], kosong: false },
      };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/menunggu/MenungguAnda.tsx");' +
        "  const M = m.default?.default ?? m.default;" +
        "  const k = JSON.parse(process.env.ARD_KASUS); const o = {};" +
        "  for (const [n, p] of Object.entries(k)) o[n] = renderToStaticMarkup(h(M, p));" +
        "  process.stdout.write(JSON.stringify(o));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
        cwd: repoRoot, encoding: "utf8", env: { ...process.env, ARD_KASUS: JSON.stringify(kasus) },
      });
      let r: Record<string, string> = {};
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the block could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const bersih = (x: string) => x.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
        const teks = (x: string) => bersih(x.replace(/<[^>]*>/g, "|")).replace(/\|+/g, "|");
        const id = r.id, en = r.en;
        c.expect(/<h2[^>]*>Menunggu Anda<\/h2>/.test(id), "the heading element's own text is exactly «Menunggu Anda»");
        c.expect(/data-menunggu-anda/.test(id), "the block carries data-menunggu-anda (not data-menunggu: UX-37's class rows hold that)");
        c.expect(/data-menunggu-jenis="lanjut"[^>]*data-n="2"|data-n="2"[^>]*data-menunggu-jenis="lanjut"/.test(id) && id.includes("2 murid meminta izin melanjutkan"), "the lanjut row: kind, n and the words say 2");
        c.expect(/data-menunggu-jenis="ulang"[^>]*data-n="1"|data-n="1"[^>]*data-menunggu-jenis="ulang"/.test(id) && id.includes("1 permintaan kesempatan tambahan menunggu persetujuan Anda"), "the ulang row: 1");
        c.expect(!id.includes("SD Rahasia Lingkup") && !id.includes("2026-12-01") && !/tertua|lingkup/i.test(id), "the oldest-wait and the school label are never drawn");
        c.expect(/<h2[^>]*>Waiting for you<\/h2>/.test(en) && en.includes("Key corrections waiting for your confirmation: 1"), "English: heading and «Key corrections waiting for your confirmation: 1»");
        c.expect(!/data-menunggu-anda/.test(r.kosong) && teks(r.kosong).includes("Tidak ada yang menunggu keputusan Anda.") && !/hari ini/.test(r.kosong), "an empty reading: no block, exactly the empty line (no «hari ini»)");
        c.expect(r.gagal === "", `a failed reading draws nothing at all, not «nothing waits»: ${r.gagal}`);
        c.expect(r.saring.includes("data-menunggu-jenis=\"koreksi\"") && !r.saring.includes("data-menunggu-jenis=\"lanjut\""), "a surface that names its kinds draws those only");
        c.expect(r.tanpaKosong === "", `a surface that owns its own empty line gets none from the block: ${r.tanpaKosong}`);
        // plant: a block that draws the empty line over a failed reading is what A02/A03 catch
        c.expect(!/Tidak ada yang menunggu/.test(r.gagal), "plant: «nothing waits» over a failed reading");
      }
      return c.verdict("the block rendered: heading, hooks, n equal to the words, no oldest-wait or school label; the empty line only for a successful empty reading");
    },
  },
  {
    id: "ARD-A04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = {
        mengajar: sumber(repoRoot, "src/app/mengajar/page.tsx"),
        kelas: sumber(repoRoot, "src/app/mengajar/[kelas]/page.tsx"),
        pimpinan: sumber(repoRoot, "src/app/pimpinan/page.tsx"),
        studio: sumber(repoRoot, "src/app/studio/page.tsx"),
        tinjau: sumber(repoRoot, "src/app/studio/tinjau/page.tsx"),
        integritas: sumber(repoRoot, "src/app/studio/integritas/page.tsx"),
      };
      for (const [n, s] of Object.entries(hal)) {
        c.expect(/menungguSaya\(\)/.test(s), `${n}: asks menungguSaya() for what waits`);
        if (n !== "tinjau" && n !== "integritas" && n !== "studio") c.expect(/<MenungguAnda\b/.test(s), `${n}: draws the block through MenungguAnda`);
      }
      // the block stands before «Layak dikerjakan lebih dulu» on the teacher's home and class page
      for (const n of ["mengajar", "kelas"] as const) {
        const a = hal[n].indexOf("<MenungguAnda"), b = hal[n].search(/mengajar\.layak\.eyebrow|"mengajar\.layak/);
        c.expect(a >= 0 && (b < 0 || a < b), `${n}: the block comes before «Layak dikerjakan lebih dulu»`);
      }
      c.expect(!hal.mengajar.includes("mengajar.layak.kosong"), "/mengajar: the card's own empty line is retired");
      c.expect(!hal.pimpinan.includes("pimpinan.menunggu.nihil") && !hal.pimpinan.includes('data-menunggu-jenis="kesempatan"'), "/pimpinan: no separate «nihil» and no separate kesempatan line");
      // RESTATED, D2-W1 (Pete, Daisy; Z-UX): old: «/pimpinan: the count line is the reading's sum». The card is the headline, so the page draws no second count sentence above it (it printed the same sentence twice and called every kind a decision). New: no sum, no count line.
      c.expect(!/jumlah\(/.test(hal.pimpinan) && !/menunggu\.pimpinan\.keputusan/.test(hal.pimpinan), "/pimpinan: no count line above the card (the card is the headline)");
      c.expect(!/antre\.length\s*===\s*1[\s\S]{0,40}pimpinan\.menunggu\.satu/.test(hal.pimpinan), "/pimpinan: the count line is not decided from its own queue's length");
      c.expect(/tak_ada_tugas/.test(hal.studio) && /garisKosong\(/.test(hal.studio), "Studio home: the empty line is guarded by the reading (garisKosong)");
      c.expect(/garisKosong\(/.test(hal.tinjau) && /antre\.length\s*===\s*0/.test(hal.tinjau), "/studio/tinjau: «Tidak ada yang menunggu tinjauan Anda» only when no correction waits (the reading) and none is listed");
      c.expect(/studio\.integritas\.kosong/.test(hal.integritas) && /garisKosong\(/.test(hal.integritas), "/studio/integritas: its empty line is guarded by the reading");
      // one asker: no file but the library calls the function, and none counts its own subset next to the block
      for (const f of [...semuaBerkas(join(repoRoot, "src")), ...semuaBerkas(join(repoRoot, "scripts")), ...semuaBerkas(join(repoRoot, ".github")), ...semuaBerkas(join(repoRoot, "audit"))]) {
        if (f.endsWith("menunggu.ts")) continue;
        const s = /\.(yml|yaml)$/.test(f) ? readFileSync(f, "utf8") : kode(readFileSync(f, "utf8"));
        if (/["'`(\s]menunggu_saya\b/.test(s) && !/\.sql$/.test(f)) c.expect(false, `${f.slice(repoRoot.length + 1)} asks menunggu_saya itself (only src/lib/menunggu.ts may)`);
      }
      // plant: a page that decides the empty line from its own list is caught by the rule above
      const dari = "{antre.length === 0 ? <p>{s(\"menunggu.kosong\")}</p> : null}";
      c.expect(!/garisKosong\(/.test(dari) && /antre\.length\s*===\s*0/.test(dari), "plant: an empty line decided from the page's own list has no garisKosong");
      return c.verdict("the six surfaces read the one reading; the block before the card; each empty line guarded by it; one asker");
    },
  },
  {
    id: "ARD-A05",
    run: async () => {
      const c = new Checks();
      const dasar = { keadaan: "AWAITING_REVIEW", keluarga: "LEARNING_INTERVENTION", olehSaya: false } as Pick<Keputusan, "keadaan" | "keluarga" | "olehSaya">;
      c.expect(menungguPim(dasar as Keputusan) === true, "an open decision of someone else waits for the reader");
      c.expect(menungguPim({ ...dasar, keluarga: "INTEGRITY_REFERRAL", olehSaya: true } as Keputusan) === false, "the reader's own open integrity referral does not (CR-76: the referrer waits)");
      c.expect(menungguPim({ ...dasar, keluarga: "INTEGRITY_REFERRAL", olehSaya: false } as Keputusan) === true, "another person's integrity referral does");
      c.expect(menungguPim({ ...dasar, keluarga: "LEARNING_INTERVENTION", olehSaya: true } as Keputusan) === true, "a learning decision the reader raised still waits for them (only the integrity referral is the referrer's to wait on)");
      c.expect(menungguPim({ ...dasar, keadaan: "DECIDED" } as Keputusan) === false, "a decided one waits for nobody");
      return c.verdict("Pim-A: the count of waiting decisions leaves out the reader's own open integrity referral");
    },
  },
  {
    id: "ARD-A06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let m: typeof import("../src/lib/berjalan-tampil") | null = null;
      try { m = await import("../src/lib/berjalan-tampil"); } catch { /* reported below */ }
      if (!c.expect(!!m, "src/lib/berjalan-tampil.ts exists")) return c.verdict("");
      const sI = (k: string) => kata(k, "id"), sE = (k: string) => kata(k, "en");
      const buka = "2026-12-07T01:00:00Z", tutup = "2026-12-09T07:00:00Z";
      const a = m!.labelTanggal({ mode: "POST_TEST", dibuka: buka, ditutup: tutup }, sI, "id", null);
      c.expect(a.length === 2 && /^dibuka \S/.test(a[0]) && /^jadwal ditutup \S/.test(a[1]), `a mastery check: «dibuka …», «jadwal ditutup …»: ${JSON.stringify(a)}`);
      const b = m!.labelTanggal({ mode: "POST_TEST", dibuka: buka, ditutup: null }, sI, "id", null);
      c.expect(b.length === 2 && b[1] === "tanpa jadwal tutup", `no closing time: «tanpa jadwal tutup»: ${JSON.stringify(b)}`);
      const q = m!.labelTanggal({ mode: "QUICK", dibuka: buka, ditutup: tutup }, sI, "id", null);
      c.expect(q.length === 1 && /^jadwal ditutup \S/.test(q[0]), `a Uji Cepat carries no «dibuka» (its title holds it) but its close: ${JSON.stringify(q)}`);
      const qn = m!.labelTanggal({ mode: "QUICK", dibuka: buka, ditutup: null }, sI, "id", null);
      c.expect(qn.length === 1 && qn[0] === "tanpa jadwal tutup", `a Uji Cepat with no close: «tanpa jadwal tutup»: ${JSON.stringify(qn)}`);
      const n = m!.labelTanggal({ mode: "PRE_TEST", dibuka: null, ditutup: null }, sI, "id", null);
      c.expect(n.length === 1 && n[0] === "tanpa jadwal tutup", `an unknown opening is left out, never a dash: ${JSON.stringify(n)}`);
      const e = m!.labelTanggal({ mode: "POST_TEST", dibuka: buka, ditutup: tutup }, sE, "en", null);
      c.expect(/^opened \S/.test(e[0]) && /^the schedule closes \S/.test(e[1]), `English: ${JSON.stringify(e)}`);
      c.expect(a.every((x) => !/\{tanggal\}/.test(x)), "the placeholder is always filled");
      // the sources: dates only through the helper, the title once
      for (const [nama, rel] of [["/mengajar", "src/app/mengajar/page.tsx"], ["/mengajar/[kelas]", "src/app/mengajar/[kelas]/page.tsx"]] as const) {
        const src = sumber(repoRoot, rel);
        c.expect(/labelTanggal\(/.test(src), `${nama}: the running list's dates come from labelTanggal`);
        c.expect((src.match(/judulAsesmen\(/g) ?? []).length === 1, `${nama}: a running assessment's title is drawn once (the class card keeps the count only): ${(src.match(/judulAsesmen\(/g) ?? []).length}`);
        c.expect(!/\{b\.ditutup \? <span>\{tanggal\(b\.ditutup/.test(src), `${nama}: no bare closing date`);
      }
      // plant: a row that draws the closing date bare
      c.expect(/\{b\.ditutup \? <span>\{tanggal\(b\.ditutup/.test("{b.ditutup ? <span>{tanggal(b.ditutup, \"hari\", locale)}</span> : null}"), "plant: the bare-date pattern is what the source check catches");
      return c.verdict("R-2: labelled dates (dibuka / jadwal ditutup / tanpa jadwal tutup; a Uji Cepat has no dibuka) and a running assessment's title once on each page");
    },
  },
  {
    id: "ARD-A07",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = sumber(repoRoot, "src/app/studio/paket/[course]/page.tsx");
      c.expect(/surface_state\s*===\s*"ACTION_REQUIRED"/.test(src), "the head tells ACTION_REQUIRED apart from the other states");
      c.expect(/ACTION_REQUIRED[\s\S]{0,400}langkahKini[\s\S]{0,200}kunciSalinan\(\s*langkahKini\.kunci/.test(src), "and names the step the steps show as current (langkahKini) through its own title");
      c.expect(/isi\(s\("studio\.state\.explain\.ACTION_REQUIRED"\), \{ langkah:/.test(src.slice(src.search(/surface_state\s*===\s*"ACTION_REQUIRED"/))), "the placeholder is filled");
      c.expect(!/Ada yang bisa Anda selesaikan sekarang di Studio|There is something you can finish now in the Studio/.test(readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8")), "the old sentence is gone from the copy table");
      for (const k of ["studio.state.explain.READY", "studio.state.explain.BLOCKED", "studio.state.explain.TERBIT", "studio.state.explain.MENUNGGU"])
        if (k !== "studio.state.explain.MENUNGGU") c.expect(!/\{langkah\}/.test(kata(k, "id", "staff")), `${k} carries no {langkah}`);
      // plant: the old head, with the sentence drawn for any state alike, names no step
      c.expect(!/ACTION_REQUIRED[\s\S]{0,400}langkahKini/.test("s(`studio.state.explain.${state.surface_state}`)"), "plant: a head that ignores the step is caught by the rule above");
      return c.verdict("L-83: the package head in «Perlu tindakan» names the next step");
    },
  },
  {
    id: "ARD-A08",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      // the screen's rules: every @media print block taken out (balanced braces), comments out
      const layarSaja = (x: string): string => {
        let o = "", i = 0;
        while (i < x.length) {
          const j = x.indexOf("@media print", i);
          if (j < 0) { o += x.slice(i); break; }
          o += x.slice(i, j);
          let k = x.indexOf("{", j), d = 0;
          for (; k < x.length; k++) { if (x[k] === "{") d++; else if (x[k] === "}" && --d === 0) { k++; break; } }
          i = k;
        }
        return o.replace(/\/\*[\s\S]*?\*\//g, "");
      };
      const periksa = (teks: string): string[] => {
        const f: string[] = [];
        const l = layarSaja(teks);
        const aturan = (sel: RegExp) => [...l.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => sel.test(m[1]) && !/\[data-pd-paket\]/.test(m[1])).map((m) => m[2]);
        if (!aturan(/(^|,)\s*\.pin-lk-kisi-tabel\s*(,|$)/).some((b) => /width:\s*100%/.test(b) && /border-collapse:\s*collapse/.test(b))) f.push("the grid has no screen width and collapsed borders");
        if (!aturan(/\.pin-lk-kisi-tabel\s+(th|td)\b/).some((b) => /padding:/.test(b))) f.push("its cells have no screen padding: adjacent cells touch and read as one line");
        return f;
      };
      for (const m of periksa(css)) c.expect(false, m);
      // plant: the screen rules removed, leaving the record's and print's only
      const tanam = css.replace(/^\.pin-lk-kisi-tabel \{ width: 100%;[^\n]*\n/m, "").replace(/^\.pin-lk-kisi-tabel th, \.pin-lk-kisi-tabel td \{ padding:[^\n]*\n/m, "");
      c.expect(periksa(tanam).length === 2 || tanam === css, `plant: a stylesheet without the screen rules is caught (${periksa(tanam).length} faults)`);
      return c.verdict("the topic grid has its own screen style: width, collapsed borders and cell padding");
    },
  },
  {
    // Sharon's R-1 on c95ab6f0: the /pimpinan headline summed every kind while the block beside it draws four, so a held sitting
    // (a head of department holds CAN_MANAGE_SITTINGS) raised the headline above the lines shown. One list of kinds serves both.
    id: "ARD-A09",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let m: Record<string, unknown> | null = null;
      try { m = (await import("../src/lib/menunggu")) as Record<string, unknown>; } catch { /* reported below */ }
      const kinds = m?.JENIS_PIMPINAN as readonly string[] | undefined;
      const jumlah = m?.jumlah as ((b: unknown, j?: readonly string[]) => number) | undefined;
      if (c.expect(Array.isArray(kinds) && typeof jumlah === "function", "src/lib/menunggu.ts exports JENIS_PIMPINAN, the kinds /pimpinan draws")) {
        c.expect(JSON.stringify([...kinds!].sort()) === JSON.stringify(["integritas", "keputusan", "koreksi", "ulang"]), `the kinds /pimpinan draws: ${JSON.stringify(kinds)}`);
        const baris = ["lepas", "lanjut", "ulang", "keputusan", "koreksi", "integritas"].map((jenis, i) => ({ jenis, n: i + 1, tertua: null, lingkup: null }));
        // a held sitting (1) and a continue request (2) wait for this head of department too: the headline leaves them out
        c.expect(jumlah!(baris, kinds) === 3 + 4 + 5 + 6, `the headline sums the drawn kinds only: ${jumlah!(baris, kinds)} (every kind would be ${jumlah!(baris)})`);
      }
      const src = sumber(repoRoot, "src/app/pimpinan/page.tsx");
      const bare = (src.match(/jumlah\(tungguAnda\)/g) ?? []).length;
      c.expect(bare === 0, `/pimpinan sums every kind in ${bare} place(s): the headline and the block must read the same kinds`);
      // RESTATED, D2-W1: old: «/pimpinan's headline sums JENIS_PIMPINAN» (at least one place). New: the page sums nowhere (no headline); the block still draws JENIS_PIMPINAN.
      c.expect((src.match(/jumlah\(/g) ?? []).length === 0, "/pimpinan still sums a count above the card (D2-W1: the card is the headline)");
      c.expect(/<MenungguAnda\b[^>]*jenis=\{JENIS_PIMPINAN\}/.test(src), "/pimpinan's block does not draw JENIS_PIMPINAN");
      return c.verdict("the /pimpinan block draws one list of kinds (a held sitting or a continue request never appears), and since D2-W1 the page carries no second count above it");
    },
  },
  {
    // The owner's route requirement (02:36Z, relayed by Bob): every non-zero count gives an understandable route to the
    // decisions where permissions allow, with no id in it (D-4). One pure function, executed over synthetic pairs.
    id: "ARD-A10",
    run: async () => {
      const c = new Checks();
      const m = await muat();
      const rute = (m as Record<string, unknown> | null)?.rute as ((tempat: unknown[]) => Record<string, string | undefined>) | undefined;
      if (!c.expect(typeof rute === "function", "src/lib/menunggu.ts exports rute(tempat): where each kind is acted on, from the places the reader holds")) {
        return c.verdict("");
      }
      const pasang = (tujuan: string, peran: string[], kemampuan: string[] = [], jenis = "INSTITUTION", platform = false) =>
        ({ tujuan, tempat: platform ? null : "tempat-1", platform, nama: "SD Contoh", jenis, peran, kemampuan });
      // the capabilities each role really carries (role_capabilities), so a pair is what the database would give
      const KEPALA = ["CAN_DRAFT", "CAN_REVIEW", "CAN_FREEZE_RELEASE", "CAN_ASSIGN_LEARNING", "CAN_QUICK_ASSESSMENT", "CAN_REVIEW_QUESTION_HEALTH",
        "CAN_REVIEW_INTEGRITY", "CAN_VIEW_LEARNER_ROSTER", "CAN_VIEW_LEARNER_RESULT", "CAN_MANAGE_SITTINGS"];
      const ADMIN = ["CAN_DRAFT", "CAN_REVIEW", "CAN_FREEZE_RELEASE", "CAN_PUBLISH", "CAN_ASSIGN_LEARNING", "CAN_QUICK_ASSESSMENT",
        "CAN_REVIEW_QUESTION_HEALTH", "CAN_REVIEW_INTEGRITY", "CAN_VIEW_LEARNER_ROSTER", "CAN_PROVISION_PEOPLE", "CAN_MANAGE_SITTINGS"];
      const guru = pasang("MENGAJAR", ["EDUCATOR"], ["CAN_DRAFT", "CAN_ASSIGN_LEARNING", "CAN_QUICK_ASSESSMENT", "CAN_VIEW_LEARNER_ROSTER", "CAN_MANAGE_SITTINGS"]);
      const guruTanpaKelola = pasang("MENGAJAR", ["EDUCATOR"], ["CAN_DRAFT", "CAN_ASSIGN_LEARNING"]);
      const kepala = pasang("MENGELOLA", ["HEAD_OF_DEPARTMENT"], KEPALA);
      const dekan = pasang("MENGELOLA", ["DEAN"], ["CAN_VIEW_LEARNER_ROSTER"]);
      const admin = pasang("MENGELOLA", ["INSTITUTION_ADMIN"], ADMIN);
      const peninjau = pasang("MENGELOLA", ["INSTITUTION_ADMIN"], ["CAN_REVIEW"]); // Studio's review queue and nothing else
      const operator = pasang("MENGELOLA", ["SYSTEM_ADMIN"], ADMIN, "INSTITUTION", true); // «Seluruh platform»: no school
      const pustaka = pasang("MENGELOLA", ["LIBRARIAN"], ["CAN_DRAFT"], "PLATFORM_CANONICAL");
      const PIM = "/pimpinan?kesempatan=buka#kesempatan";
      const cek = (f: (t: unknown[]) => Record<string, string | undefined>): string[] => {
        const masalah: string[] = [];
        const hasil = (nama: string, t: unknown[], mau: Record<string, string | undefined>) => {
          const r = f(t);
          for (const k of ["lepas", "lanjut", "ulang", "keputusan", "koreksi", "integritas"]) {
            if ((r[k] ?? null) !== (mau[k] ?? null)) masalah.push(`${nama}: ${k} routes to ${JSON.stringify(r[k] ?? null)}, expected ${JSON.stringify(mau[k] ?? null)}`);
          }
          for (const [k, v] of Object.entries(r)) {
            if (v && !/^\/[a-z/]+(\?kesempatan=buka)?(#[a-z-]+)?$/.test(v)) masalah.push(`${nama}: ${k} routes to «${v}», which is not a fixed path (D-4: no id, no person, no session)`);
          }
        };
        // Sharon 02:55Z (2): each kind is routed by ITS OWN target's rule (the capability the act needs and the page that
        // lists it), never «any pair serves the page», and never a Studio fallback to a home that lists no decision
        hasil("a reader who holds no place", [], {});
        hasil("a teacher", [guru], { lepas: "/mengajar#berjalan", lanjut: "/mengajar#berjalan" });
        hasil("a teacher whose pair carries no sitting management", [guruTanpaKelola], {});
        hasil("a head of department", [kepala], { ulang: PIM, keputusan: "/pimpinan#pin-antre", koreksi: "/studio/tinjau", integritas: "/studio/integritas" });
        hasil("a head with a teaching pair too", [guru, kepala], {
          lepas: "/mengajar#berjalan", lanjut: "/mengajar#berjalan", ulang: PIM, keputusan: "/pimpinan#pin-antre",
          koreksi: "/studio/tinjau", integritas: "/studio/integritas",
        });
        hasil("a dean (decisions, no attempt approval, no Studio tab)", [dekan], { keputusan: "/pimpinan#pin-antre" });
        hasil("a school administrator", [admin], { ulang: "/konfigurasi/kesempatan", koreksi: "/studio/tinjau", integritas: "/studio/integritas" });
        // Sharon 03:32Z, the mixed reader: an administrator who also teaches a class is routed to «Sedang berjalan» (the count is by
        // authority, the list by teaching appointment; ARD-D08 pins the database side)
        hasil("a school administrator who also teaches", [admin, guru], {
          lepas: "/mengajar#berjalan", lanjut: "/mengajar#berjalan", ulang: "/konfigurasi/kesempatan", koreksi: "/studio/tinjau", integritas: "/studio/integritas",
        });
        hasil("a reader whose only Studio tab is the review queue", [peninjau], { koreksi: "/studio/tinjau" });
        hasil("the platform operator (no school, so no Studio and no attempt queue)", [operator], {});
        hasil("a library's keeper (no school, no class)", [pustaka], {});
        return masalah;
      };
      for (const x of cek(rute!)) c.expect(false, x);
      // Plant: a route that links every kind to its page whatever the reader holds (a link where permissions do not allow)
      const tanpaSyarat = () => ({
        lepas: "/mengajar#berjalan", lanjut: "/mengajar#berjalan", ulang: PIM,
        keputusan: "/pimpinan#pin-antre", koreksi: "/studio/tinjau", integritas: "/studio/integritas",
      });
      c.expect(cek(tanpaSyarat).length > 0, "plant: a route that links every kind whatever the reader holds is not caught");
      // Plant: a route that carries an id
      const denganId = (t: unknown[]) => ({ ...rute!(t), lepas: rute!(t).lepas ? "/mengajar/6f1c2d3e-0000-4000-8000-000000000000/siapa" : undefined });
      c.expect(cek(denganId).length > 0, "plant: a route that names a class or a person in its address is not caught");
      // Plant (Sharon 02:55Z, 3rd): a kind's link pointed at a page that does not list it: the correction to Studio's home, which
      // draws a count and no decision, for a reader whose Studio has no review tab
      const keHalamanYangTakMendaftar = (t: unknown[]) => {
        const r = rute!(t);
        return (t as Array<{ tempat: string | null }>).some((p) => p.tempat) && !r.koreksi ? { ...r, koreksi: "/studio" } : r;
      };
      c.expect(cek(keHalamanYangTakMendaftar).length > 0, "plant: a link to a page that does not list the kind is not caught");
      // Plant: «any pair serves the page» (the first build): a head who has no teaching pair is sent to /mengajar
      const apaSajaPasangan = (t: unknown[]) => ({ ...rute!(t), ...((t as unknown[]).length > 0 ? { lepas: "/mengajar#berjalan" } : {}) });
      c.expect(cek(apaSajaPasangan).length > 0, "plant: a kind linked because the reader holds some pair, not the pair its target needs, is not caught");
      return c.verdict("rute executed over a teacher, a head, both, an administrator, a library's keeper and nobody: a link only where a held place serves the page; every address a fixed path");
    },
  },
  {
    id: "ARD-A11",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const mengajar = sumber(repoRoot, "src/app/mengajar/page.tsx");
      const kelas = sumber(repoRoot, "src/app/mengajar/[kelas]/page.tsx");
      const pimpinan = sumber(repoRoot, "src/app/pimpinan/page.tsx");
      for (const [nama, src] of [["/mengajar", mengajar], ["/mengajar/[kelas]", kelas], ["/pimpinan", pimpinan]] as const) {
        c.expect(/\btempatSaya\(\)/.test(src), `${nama} does not read the places the reader holds (tempatSaya)`);
        c.expect(/<MenungguAnda\b[^>]*tautan=\{rute\(/.test(src), `${nama}: the block's links do not come from rute(...)`);
        c.expect(!/tautan=\{\{/.test(src), `${nama}: a hand-written link table stands beside rute`);
      }
      // where a teacher lands: the list of running assessments is an anchor, and every row of it opens its «Siapa»
      c.expect(/id="berjalan"/.test(mengajar), "/mengajar: the «Sedang berjalan» section has no id=\"berjalan\", so the held-sitting and continue rows lead nowhere");
      // the block itself never builds an address out of a row (the reading carries no id; D-4)
      const blok = sumber(repoRoot, "src/components/menunggu/MenungguAnda.tsx");
      c.expect(!/href=\{[^}]*\b(b\.|baris)/.test(blok.replace(/href=\{ke\}/g, "")), "the block builds an address from a row of the reading");
      // Sharon 02:55Z (4): every anchor a route names exists in the markup of the page it reaches
      const pimpinanSumber = sumber(repoRoot, "src/app/pimpinan/page.tsx");
      // RESTATED, S2b (spec row 5): old «judulBagian("pin-antre"» + JudulBagian renders the id; new: the section is D1's Bagian with id="pin-antre", and Bagian gives that id to its heading (the anchor lands on the heading, as before)
      c.expect(/<Bagian id="pin-antre"/.test(pimpinanSumber),
        "#pin-antre: /pimpinan's «Keputusan» heading no longer carries the id the route names");
      const jdl = sumber(repoRoot, "src/components/blok/Bagian.tsx");
      c.expect(/<Judul id=\{id\}/.test(jdl), "#pin-antre: Bagian does not render the id it is given on its heading");
      const antrean = sumber(repoRoot, "src/components/kesempatan/DaftarAntrean.tsx");
      c.expect(/<section\s+id="kesempatan"/.test(antrean), "#kesempatan: the approver's queue has no id=\"kesempatan\"");
      // Sharon 02:55Z (3): the count spans every school the reader holds and a page lists its own, so no sentence of the block
      // may promise a list («below», «here», «all»), in either language
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      for (const baris of hle.split("\n").filter((l) => /^\s*"menunggu\.(guru|pimpinan|koreksi|integritas)/.test(l))) {
        c.expect(!/\b(di bawah|di sini|semua|daftar|below|here|all|list)\b/i.test(baris.replace(/^\s*"[^"]+":/, "")),
          `a sentence of the block promises a list the page may not draw: ${baris.trim().slice(0, 120)}`);
      }
      // the per-school page's empty line stays the reading's: no page keeps a second «nothing waits» of its own
      c.expect(!/menunggu\.kosong/.test(mengajar.replace(/<MenungguAnda[^>]*>/g, "")), "/mengajar draws a second empty line beside the reading's");
      return c.verdict("the three pages take every link of the block from rute() over the places the reader holds; «Sedang berjalan» is the anchor; #pin-antre and #kesempatan exist in their targets; no sentence promises a list; the block builds no address from a row");
    },
  },
  {
    // Daisy (02:46Z), the route's look: the row's own sentence is the one link, a quiet chevron ends it, a row that cannot be
    // opened is plain text with none of that, the whole row is at least 44 px tall, and the focus ring shows.
    id: "ARD-A12",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus = {
        tertaut: { locale: "id", persona: "educator", baris: [
          { jenis: "lanjut", n: 2, tertua: null, lingkup: null }, { jenis: "ulang", n: 1, tertua: null, lingkup: null },
        ], tautan: { lanjut: "/mengajar#berjalan" } },
      };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/menunggu/MenungguAnda.tsx");' +
        "  const M = m.default?.default ?? m.default;" +
        "  const k = JSON.parse(process.env.ARD_KASUS); const o = {};" +
        "  for (const [n, p] of Object.entries(k)) o[n] = renderToStaticMarkup(h(M, p));" +
        "  process.stdout.write(JSON.stringify(o));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
        cwd: repoRoot, encoding: "utf8", env: { ...process.env, ARD_KASUS: JSON.stringify(kasus) },
      });
      let r: Record<string, string> = {};
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the block could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const li = (jenis: string) => (r.tertaut.match(new RegExp(`<li[^>]*data-menunggu-jenis="${jenis}"[^>]*>[\\s\\S]*?</li>`)) ?? [""])[0];
        const lanjut = li("lanjut"), ulang = li("ulang");
        // RESTATED, D2: the row is D1's row-link (BarisTautan). Old: <a><span class="pin-menunggu-kata">sentence</span></a>. New: the same one link whose
        // text is the sentence, plus the row-link's own two hidden marks (the chevron svg and TandaTautan's dot, both aria-hidden). Why: D2 makes the card's rows the one primitive.
        c.expect(/^<li[^>]*><a class="pin-baris-tautan pin-baris-tautan-tautan" href="\/mengajar#berjalan"><span class="pin-baris-tautan-isi">2 murid meminta izin melanjutkan<\/span><svg [^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg><span aria-hidden="true" class="pin-tanda-tautan"><\/span><\/a><\/li>$/.test(lanjut),
          `a row with a route is one link whose text is the row's sentence and nothing else visible to a reader (the chevron and the dot are hidden): ${lanjut}`);
        c.expect((lanjut.match(/<a\b/g) ?? []).length === 1, "a row is one link, not a sentence and a second link");
        c.expect(/class="[^"]*\bpin-baris-tautan-tautan\b/.test(lanjut), "the linked row carries the row-link's class (the chevron and the 44 px target)");
        c.expect(!/<a\b/.test(ulang) && !/pin-baris-tautan-tautan/.test(ulang) && !/<svg/.test(ulang) && ulang.includes("1 permintaan kesempatan tambahan menunggu persetujuan Anda"),
          `a row that cannot be opened is plain text with no link look: ${ulang}`);
        c.expect(!/>Buka<|siklus\.buka/i.test(r.tertaut), "no bare «Buka» stands in for the sentence");
      }
      // RESTATED, D2: the stylesheet of the row is D1's (src/app/globals.css, .pin-baris-tautan, tokens only; D1-U02 and D1-T01 hold its sizes and contrast); the card adds
      // its hairline and the underlined sentence in experience.css. Old: a.pin-menunggu-tautan in experience.css (44 px, a «›» content with no alternative text, .pin-menunggu-kata underlined).
      const css = kode(readFileSync(join(repoRoot, "src/app/experience.css"), "utf8"));
      const dasar = kode(readFileSync(join(repoRoot, "src/app/globals.css"), "utf8"));
      c.expect(/\.pin-baris-tautan\s*\{[^}]*min-height:\s*var\(--control-md\)/.test(dasar) && /--control-md:\s*44px/.test(dasar), "the linked row is at least 44 px tall (.pin-baris-tautan, min-height var(--control-md) = 44px)");
      c.expect(/aria-hidden="true"/.test(r.tertaut ?? "") && (/<svg[^>]*aria-hidden="true"/.test(r.tertaut ?? "")), "the chevron is a drawn mark hidden from assistive technology (svg aria-hidden), so a screen reader does not announce it");
      // Daisy 02:59Z/03:00Z: the sentence is underlined so the row is not a link by colour alone (WCAG 1.4.1), and the anchor leaves the heading clear of the sticky header
      c.expect(/\[data-menunggu-anda\]\s*\.pin-baris-tautan-tautan\s*\.pin-baris-tautan-isi\s*\{[^}]*text-decoration:\s*underline/.test(css), "the linked sentence is not underlined: a link by colour alone");
      c.expect(/#berjalan\s*\{[^}]*scroll-margin-top/.test(css), "#berjalan has no scroll-margin-top: the heading lands under the sticky header");
      // Z-UX 05:26Z (red on 608d9389): at 320 px the sticky header wraps to two lines and is taller than the one-line margin, so the
      // heading landed 11 px under it. #berjalan carries the same pair of rules as .pin-koleksi: the bar plus a gap below 1024 px
      // and two bars below 361 px (Bob 05:27Z: nothing else changes).
      c.expect(/@media \(max-width: 1023px\) \{ #berjalan \{ scroll-margin-top: calc\(var\(--shell-bar\) \+ var\(--space-4\)\); \} \}/.test(css), "#berjalan has no phone margin (bar plus gap)");
      c.expect(/@media \(max-width: 360px\) \{ #berjalan \{ scroll-margin-top: calc\(var\(--shell-bar\) \+ var\(--shell-bar\)\); \} \}/.test(css), "#berjalan has no 320 px margin (two bars: the header wraps there and the heading landed 11 px under it)");
      // Bob 06:06Z: /pimpinan#pin-antre (keputusan) and #kesempatan (ulang) are AR-D's own route destinations and had no scroll-margin at
      // all, so they land under the sticky header at phone widths: the same defect as #berjalan. The same three rules for each.
      for (const id of ["pin-antre", "kesempatan"]) {
        const e = id.replace(/-/g, "\\-");
        c.expect(new RegExp(`(?:^|\\})\\s*#${e}\\s*\\{[^}]*scroll-margin-top:\\s*var\\(--space-4\\)`, "m").test(css), `#${id} has no base scroll-margin-top`);
        c.expect(new RegExp(`@media \\(max-width: 1023px\\) \\{ #${e} \\{ scroll-margin-top: calc\\(var\\(--shell-bar\\) \\+ var\\(--space-4\\)\\); \\} \\}`).test(css), `#${id} has no phone margin (bar plus gap)`);
        c.expect(new RegExp(`@media \\(max-width: 360px\\) \\{ #${e} \\{ scroll-margin-top: calc\\(var\\(--shell-bar\\) \\+ var\\(--shell-bar\\)\\); \\} \\}`).test(css), `#${id} has no 320 px margin (two bars, the header wraps there)`);
      }
      // Daisy 05:38Z (owner-confirmed via Bob): a «Sedang berjalan» row now carries the «Lihat murid…» action and is a link, but .pin-list
      // clips (overflow: hidden) and .pin-row had no focus rule, so the ring showed as a hairline. The ring is drawn INSIDE the row.
      c.expect(/\.pin-list\s*\{[^}]*overflow:\s*hidden/.test(css), "premise: .pin-list still clips, which is why the ring must be drawn inside the row");
      c.expect(/\.pin-row:focus-visible\s*\{[^}]*outline:\s*var\(--border-focus\)\s+solid\s+var\(--pintar-primary\)[^}]*outline-offset:\s*-2px/.test(css),
        ".pin-row has no focus-visible rule drawn inside the row (outline-offset -2px): the ring is clipped to a hairline by .pin-list");
      c.expect(/\.pin-baris-tautan-tautan:focus-visible\s*\{[^}]*outline-offset/.test(dasar), "the focus ring shows on the linked row, drawn inside it (.pin-baris-tautan-tautan:focus-visible)");
      c.expect(/\.pin-baris-tautan-isi\s*\{[^}]*overflow-wrap:\s*anywhere/.test(dasar) && /\.pin-baris-tautan-isi\s*\{[^}]*min-width:\s*0/.test(dasar), "the linked row wraps rather than overflows at 320 px");
      // plant (restated): the only drawn mark in a linked row is its ONE chevron; a second icon beside the sentence would make two things to read
      c.expect((((r.tertaut ?? "").match(/<svg/g) ?? []).length) === 1, "plant: a second drawn icon inside the card");
      return c.verdict("the linked row rendered: one link, the sentence as its text, a chevron and a 44 px target in the stylesheet, a visible focus ring; a row with no route is plain text");
    },
  },
  {
    // Sharon (02:55Z, Q1 option b): a sitting held by a lifted suspension outlives its window (ARD-D07), so the teacher's count
    // can hold one whose assignment is no longer «sedang berjalan». The page lists such an assignment, with its «Siapa».
    id: "ARD-A13",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let mod: Record<string, unknown> | null = null;
      try { mod = (await import("../src/lib/pengajar")) as unknown as Record<string, unknown>; } catch { mod = null; }
      type Tugas = { id: string; node_id: string; status: string; opens_at: string | null; closes_at: string | null; definition: null };
      type Sesi = { assessment_assignment_id: string; person_id: string; status: string };
      const pilih = mod?.pilihTertahan as ((b: Tugas[], s: Sesi[], sekarang: number, a?: Map<string, Set<string>>) => Array<{ id: string; keadaan: string }>) | undefined;
      if (!c.expect(typeof pilih === "function", "src/lib/pengajar.ts exports pilihTertahan: the closed assignments that still hold an unfinished sitting")) return c.verdict("");
      const T = Date.parse("2027-01-20T10:00:00Z");
      const lalu = "2027-01-20T08:00:00Z", depan = "2027-01-20T12:00:00Z", nanti = "2027-01-21T08:00:00Z";
      const t = (id: string, status: string, buka: string | null, tutup: string | null): Tugas => ({ id, node_id: "k1", status, opens_at: buka, closes_at: tutup, definition: null });
      const baris = [t("tutup", "CLOSED", lalu, lalu), t("lewat", "OPEN", lalu, lalu), t("jalan", "OPEN", lalu, depan), t("selesai", "CLOSED", lalu, lalu),
        t("pindah", "CLOSED", lalu, lalu), t("belum", "OPEN", nanti, null), t("kosong", "CLOSED", lalu, lalu)];
      const sesi: Sesi[] = [
        { assessment_assignment_id: "tutup", person_id: "a", status: "IN_PROGRESS" }, { assessment_assignment_id: "lewat", person_id: "a", status: "PAUSED" },
        { assessment_assignment_id: "jalan", person_id: "a", status: "IN_PROGRESS" }, { assessment_assignment_id: "selesai", person_id: "a", status: "SUBMITTED" },
        { assessment_assignment_id: "pindah", person_id: "z", status: "IN_PROGRESS" }, { assessment_assignment_id: "belum", person_id: "a", status: "CREATED" },
      ];
      const anggota = new Map([["k1", new Set(["a"])]]);
      const ids = (f: typeof pilih) => f!(baris, sesi, T, anggota).map((x) => x.id).sort().join(",");
      c.expect(ids(pilih) === "lewat,tutup", `pilihTertahan lists «${ids(pilih)}», expected «lewat,tutup» (closed or past its window, still holding an unfinished sitting of a learner now in the class)`);
      c.expect(pilih!(baris, sesi, T, anggota).every((x) => x.keadaan === "CLOSED"), "a held row is not in its effective state CLOSED");
      // Plant: every closed assignment is listed, with or without a held sitting
      const semuaTutup = (b: Tugas[]) => b.filter((x) => x.status === "CLOSED" || (x.closes_at !== null && Date.parse(x.closes_at) <= T)).map((x) => ({ id: x.id, keadaan: "CLOSED" }));
      c.expect(semuaTutup(baris).map((x) => x.id).sort().join(",") !== "lewat,tutup", "plant: listing every closed assignment is not caught");
      // the page: the held rows join «Sedang berjalan», each opens its «Siapa» list and wears the existing held wording
      const mengajar = sumber(repoRoot, "src/app/mengajar/page.tsx");
      c.expect(/\bberjalanTertahan\(/.test(mengajar), "/mengajar does not read the closed assignments that hold a sitting (berjalanTertahan)");
      c.expect(/atur\.meta\.ditahan_menunggu/.test(mengajar), "/mengajar does not mark a held row with the existing wording (atur.meta.ditahan_menunggu)");
      c.expect(/tertahan\.map\(/.test(mengajar) && /siapa\?penugasan=\$\{/.test(mengajar), "/mengajar does not draw each held assignment as a row that opens its «Siapa» list");
      const pj = sumber(repoRoot, "src/lib/pengajar.ts");
      c.expect(/daftarPengerjaan\(/.test(pj.slice(pj.indexOf("export async function berjalanTertahan") >= 0 ? pj.indexOf("export async function berjalanTertahan") : 0))
        && /FROZEN/.test(pj), "berjalanTertahan does not confirm a held sitting from daftar_pengerjaan (the one authority)");
      return c.verdict("pilihTertahan executed (closed and past-window assignments with an unfinished sitting, nobody else) with a plant; /mengajar draws each as a «Siapa» row in «Sedang berjalan» with the held wording");
    },
  },
  {
    // Daisy (03:00Z): the route is understood, not only present. Each «Sedang berjalan» row says «{n} menunggu keputusan Anda» when
    // that assessment holds a held sitting or a continue request nobody has allowed, from the list's own read (daftar_pengerjaan,
    // the same read «Siapa» draws), and those rows come first. No learner and no id in the markup; menunggu_saya is untouched.
    id: "ARD-A14",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const m = (await muat()) as Record<string, unknown> | null;
      type B = { keadaan: string; murid_aktif: boolean; lanjut_diminta_pada: string | null; izin_berlaku_sampai: string | null };
      const hitung = m?.hitungMenunggu as ((b: B[] | null) => number) | undefined;
      const urut = m?.urutMenunggu as (<T>(x: T[], n: (y: T) => number) => T[]) | undefined;
      if (!c.expect(typeof hitung === "function" && typeof urut === "function", "src/lib/menunggu.ts exports hitungMenunggu and urutMenunggu")) return c.verdict("");
      const r = (keadaan: string, aktif: boolean, minta: string | null, izin: string | null): B => ({ keadaan, murid_aktif: aktif, lanjut_diminta_pada: minta, izin_berlaku_sampai: izin });
      const T = "2027-01-20T09:00:00Z";
      c.expect(hitung!([r("FROZEN", true, null, null), r("FROZEN", true, null, null)]) === 2, "two held sittings of learners in the class are not 2");
      c.expect(hitung!([r("FROZEN", false, null, null)]) === 0, "a held sitting of a learner no longer active counts (menunggu_saya does not)");
      c.expect(hitung!([r("OPEN", true, T, null)]) === 1, "a continue request nobody has allowed is not 1");
      c.expect(hitung!([r("OPEN", true, T, "2027-01-20T10:00:00Z")]) === 0, "a continue request already allowed still counts");
      c.expect(hitung!([r("OPEN", true, null, null), r("HANDED_IN", true, null, null)]) === 0, "an ordinary sitting counts");
      c.expect(hitung!(null) === 0 && hitung!([]) === 0, "a list the database did not give, or an empty one, is not 0");
      c.expect(hitung!([r("FROZEN", true, null, null), r("OPEN", true, T, null)]) === 2, "a held sitting and a continue request on one assessment do not sum to 2");
      const rows = [{ i: "a", n: 0 }, { i: "b", n: 2 }, { i: "c", n: 0 }, { i: "d", n: 1 }];
      c.expect(urut!(rows, (x) => x.n).map((x) => x.i).join("") === "bdac", "rows with something waiting do not come first in their own order (b d a c)");
      // plant: ordering by count descending would put d before... a stable «waiting first» keeps b before d
      c.expect(urut!(rows, (x) => x.n).map((x) => x.i).join("") !== "dbac", "plant: ordering by the count itself is not caught");
      const pg = sumber(repoRoot, "src/app/mengajar/page.tsx");
      c.expect(/hitungMenunggu\(/.test(pg) && /\bdaftarPengerjaan\(/.test(pg) && /urutMenunggu\(/.test(pg),
        "/mengajar does not read each row's own list (daftarPengerjaan), count it (hitungMenunggu) and put the waiting rows first (urutMenunggu)");
      c.expect(/mengajar\.berjalan\.menunggu/.test(pg), "/mengajar does not draw mengajar.berjalan.menunggu on a row");
      c.expect(kata("mengajar.berjalan.menunggu", "id").includes("{n} menunggu keputusan Anda") && kata("mengajar.berjalan.menunggu", "en").includes("{n} waiting for your decision"),
        `the marker's words are not Daisy's: ${kata("mengajar.berjalan.menunggu", "id")} / ${kata("mengajar.berjalan.menunggu", "en")}`);
      return c.verdict("hitungMenunggu executed over held sittings and continue requests (counted as menunggu_saya counts them), urutMenunggu keeps waiting rows first in their order; /mengajar reads each row's own list, and the marker's words are Daisy's");
    },
  },
  {
    // Daisy M1–M3 (walk b106b15a, 03:18Z): ONE shape of the block on every surface. The label is one small uppercase eyebrow
    // whatever heading element the page needs (h2 or h3), the rows have one spacing and the block one gap after it (the class
    // page's block touched the stat row below it); /pimpinan drops the label because its count line already says «menunggu Anda»
    // (the section keeps its name for a screen reader); the Studio queue does not draw the block while its own list is there;
    // and «PINTAR mengusulkan, manusia memutuskan.» stands under real decision cards only.
    id: "ARD-A15",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus = {
        biasa: { locale: "id", persona: "staff", baris: [{ jenis: "koreksi", n: 1, tertua: null, lingkup: null }], judulSebagai: "h3" },
        tanpa: { locale: "id", persona: "staff", baris: [{ jenis: "ulang", n: 1, tertua: null, lingkup: null }], judulSebagai: "h3", tanpaJudul: true },
      };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/menunggu/MenungguAnda.tsx");' +
        "  const M = m.default?.default ?? m.default;" +
        "  const k = JSON.parse(process.env.ARD_KASUS); const o = {};" +
        "  for (const [n, p] of Object.entries(k)) o[n] = renderToStaticMarkup(h(M, p));" +
        "  process.stdout.write(JSON.stringify(o));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
        cwd: repoRoot, encoding: "utf8", env: { ...process.env, ARD_KASUS: JSON.stringify(kasus) },
      });
      let r: Record<string, string> = {};
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the block could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        c.expect(/<h3[^>]*class="[^"]*\bpin-menunggu-judul\b[^"]*"[^>]*>Menunggu Anda<\/h3>/.test(r.biasa),
          `the label carries the one label class whatever the heading level (an h3 on the Studio and /pimpinan was plain text): ${r.biasa.slice(0, 200)}`);
        c.expect(!/<h[1-6]\b/.test(r.tanpa) && !/>Menunggu Anda</.test(r.tanpa), `without the label no heading is drawn: ${r.tanpa.slice(0, 200)}`);
        c.expect(/<section[^>]*aria-label="Menunggu Anda"/.test(r.tanpa) && !/aria-labelledby/.test(r.tanpa),
          `the section keeps its name for a screen reader when the label is not drawn: ${r.tanpa.slice(0, 200)}`);
        c.expect(/data-menunggu-jenis="ulang"/.test(r.tanpa) && /1 permintaan kesempatan tambahan menunggu persetujuan Anda/.test(r.tanpa), "the rows are still drawn without the label");
      }
      const css = kode(readFileSync(join(repoRoot, "src/app/experience.css"), "utf8"));
      const judul = (css.match(/\.pin-menunggu-judul\s*\{[^}]*\}/) ?? [""])[0];
      c.expect(/text-transform:\s*uppercase/.test(judul) && /font-size:\s*var\(--type-eyebrow\)/.test(judul) && /margin:\s*0 0 var\(--space-3\)/.test(judul),
        `the label is the small uppercase eyebrow with the usual gap under it: ${judul}`);
      const blok = (css.match(/\[data-menunggu-anda\]\s*\{[^}]*\}/) ?? [""])[0];
      c.expect(/margin-bottom:\s*var\(--space-7\)/.test(blok), `the block has the one gap after it (the class page's block touched the stat row): ${blok}`);
      c.expect(/\.pin-studio-halaman\s*>\s*\[data-menunggu-anda\]\s*\{[^}]*margin-bottom:\s*0/.test(css), "inside the Studio's own spaced column the block adds no second gap");
      const pim = sumber(repoRoot, "src/app/pimpinan/page.tsx");
      c.expect(/<MenungguAnda\b[^>]*\btanpaJudul\b/.test(pim.replace(/\s+/g, " ")), "/pimpinan draws the block without its label (the section's own heading above it already says «menunggu Anda»)");
      c.expect(/tertib\.length\s*>\s*0\s*\?\s*\(?\s*<p className="pin-mm">\{s\("pimpinan\.memutuskan"\)\}<\/p>/.test(pim),
        "«PINTAR mengusulkan, manusia memutuskan.» is not guarded by the decision cards being drawn (it stood under a retake request and a key correction)");
      const tin = sumber(repoRoot, "src/app/studio/tinjau/page.tsx");
      c.expect(!/<MenungguAnda\b/.test(tin) && !/menunggu\/MenungguAnda/.test(tin),
        "/studio/tinjau draws the block (Daisy C6, accepted by Bob: its own list heading and card already say it; Studio home and /pimpinan keep the block)");
      c.expect(/garisKosong\(/.test(tin) && /antre\.length\s*===\s*0/.test(tin), "/studio/tinjau still guards its empty line by the reading (no «nothing waits» over a waiting correction)");
      // plants: what the walk saw
      c.expect(!/tertib\.length\s*>\s*0\s*\?\s*\(?\s*<p className="pin-mm">\{s\("pimpinan\.memutuskan"\)\}<\/p>/.test('<p className="pin-mm">{s("pimpinan.memutuskan")}</p>'), "plant: the sentence drawn unguarded is not matched by the rule");
      c.expect(!/\.pin-menunggu-judul\s*\{[^}]*uppercase/.test(".pin-sec > h2 { text-transform: uppercase; }"), "plant: a label style bound to h2 alone is not the shared label class");
      return c.verdict("one label class for h2 and h3, the label optional with the section named, one gap after the block, /pimpinan without the label, the Studio queue without the block, and PINTAR's sentence only under decision cards");
    },
  },
  {
    // Daisy M4 (walk b106b15a; her final word 03:51Z, accepted by Bob 03:55Z): R-2 finished. The class card keeps NO running assessment
    // and no «Lihat murid yang belum mengumpulkan» line at all; that line is the ACTION OF EACH «Sedang berjalan» ROW, with that
    // row's own {n} (the learners who have not submitted THAT assessment) and the row's own link to its «Siapa». A row with
    // nobody left draws none. No count across assessments anywhere. The same existing words, moved; no new read.
    id: "ARD-A16",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const pg = sumber(repoRoot, "src/app/mengajar/page.tsx");
      // RESTATED, S3a: old: the two sections carried data-tur="kelas" and data-tur="berjalan" as attributes; new: they are Bagian sections that pass them as dataAttr ("data-tur": "kelas");
      // why: S3a draws the home's sections through the one section primitive, which hands the hook to its <section>. The class card and the running list are read between the same two anchors.
      const iTur = (n: string) => pg.search(new RegExp(`data-tur"?(?:=|:\\s*)"${n}"`));
      const a = iTur("kelas"), b = iTur("berjalan");
      const kartu = a >= 0 && b > a ? pg.slice(a, b) : "";
      const baris = b > a ? pg.slice(b) : "";
      c.expect(kartu.length > 0 && baris.length > 0, "the class card's and the running list's source could not be located");
      c.expect(!/mengajar\.bukti\.kumpul/.test(kartu) && !/jalan\.map\(/.test(kartu), "the class card still draws a running assessment's «n/m mengumpulkan»");
      c.expect(/key\s*!==\s*"f1"/.test(kartu), "the class card still draws the «Lihat murid yang belum mengumpulkan» line (f1): it belongs to each running row, never twice");
      c.expect(/belumMengumpulkan\(/.test(baris) && /kataMenunggu\(/.test(baris) && /key:\s*"f1"/.test(baris),
        "each «Sedang berjalan» row does not carry «Lihat murid yang belum mengumpulkan — {n} murid» (the existing words of f1, from the row's own count)");
      c.expect((pg.match(/mengajar\.bukti\.kumpul/g) ?? []).length === 1, "each running assessment's count is drawn once, under «Sedang berjalan»");
      const mm = (await muat()) as Record<string, unknown> | null;
      const belum = mm?.belumMengumpulkan as ((b: { mengumpulkan: number }, murid: number) => number) | undefined;
      if (c.expect(typeof belum === "function", "src/lib/menunggu.ts exports belumMengumpulkan")) {
        // a class of 6 with four running assessments: each row's n is its own, none is a sum, and a finished one draws nothing
        const n = [6, 2, 1, 5].map((k) => belum!({ mengumpulkan: k }, 6));
        c.expect(n.join(",") === "0,4,5,1", `each row's number is its own (6 learners; submitted 6,2,1,5 -> 0,4,5,1): ${n.join(",")}`);
        c.expect(n.reduce((x, y) => x + y, 0) !== n[1], "plant: a number across assessments is not what a row says");
        c.expect(belum!({ mengumpulkan: 9 }, 6) === 0, "more submissions than the roster is never negative");
      }
      // the words are the existing f1 string, not new copy
      c.expect(kata("mengajar.langkah.f1", "id") === "Lihat murid yang belum mengumpulkan", `the action's words changed: ${kata("mengajar.langkah.f1", "id")}`);
      // /langkah keeps asking menungguKelas (its own page of acts); the home no longer draws its f1 on the card
      let m: typeof import("../src/lib/pengajar") | null = null;
      try { m = await import("../src/lib/pengajar"); } catch { /* reported below */ }
      if (c.expect(!!m && typeof m!.menungguKelas === "function", "src/lib/pengajar.ts exports menungguKelas")) {
        const buka = [{ id: "p1", nodeId: "k1", mengumpulkan: 6 }, { id: "p2", nodeId: "k1", mengumpulkan: 2 }];
        c.expect(m!.menungguKelas("k1", buka, 6, new Set(), []).some((x) => x.key === "f1"), "/langkah lost its own f1 act");
      }
      // plants: what the walk saw
      c.expect(/jalan\.map\(/.test("...jalan.map((b) => `${b.mengumpulkan}/${murid} mengumpulkan`)"), "plant: the fraction-per-assessment pattern is what the rule above catches");
      c.expect(!/key\s*!==\s*"f1"/.test("const tunggu = menunggu[k.id] ?? [];"), "plant: a card that keeps every kind is not the filtered one");
      return c.verdict("the class card draws no «belum mengumpulkan» line; each running row carries it with its own number (executed over a class of 6 with four running assessments)");
    },
  },
];
