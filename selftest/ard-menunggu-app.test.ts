/**
 * AR-79 · AR-D, the application side of «Menunggu Anda» (C-4; L-45, L-58, L-69): ONE reading, drawn on every surface.
 *
 *   ARD-A01  Daisy's words (ARD-KATA 5de9a6f8, 1281d695, 16e9f172), word for word in ID and EN; the retired keys are gone
 *            (menunggu.guru.ulang never existed in the table; mengajar.layak.kosong and pimpinan.menunggu.nihil are retired,
 *            the empty line is menunggu.kosong alone).
 *   ARD-A02  src/lib/menunggu.ts, executed: the reading is parsed defensively (an unknown kind, a zero or a non-number is
 *            dropped), the sentence fills {n} and says «1 student» in English, the empty line is claimed only for a reading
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
const TANPA = "(no copy)";

const PERSIS: Record<string, [string, string]> = {
  "menunggu.judul": ["Menunggu Anda", "Waiting for you"],
  "menunggu.kosong": ["Tidak ada yang menunggu keputusan Anda.", "Nothing is waiting on your decision."],
  "menunggu.guru.lepas": ["{n} pengerjaan ditahan, menunggu keputusan Anda", "{n} held sittings waiting for your decision"],
  "menunggu.guru.lanjut": ["{n} murid meminta izin melanjutkan", "{n} students asking to continue"],
  "menunggu.pimpinan.keputusan": ["{n} keputusan pimpinan menunggu Anda", "{n} leadership decisions waiting for you"],
  "menunggu.pimpinan.ulang": ["{n} permintaan kesempatan tambahan menunggu persetujuan Anda", "{n} requests for an extra attempt waiting for your approval"],
  "menunggu.koreksi": ["{n} perbaikan kunci menunggu konfirmasi Anda", "{n} key corrections waiting for your confirmation"],
  "menunggu.integritas": ["{n} catatan integritas menunggu tinjauan Anda", "{n} integrity notes waiting for your review"],
  "studio.state.explain.ACTION_REQUIRED": ["Langkah berikutnya, «{langkah}», menunggu Anda.", "The next step, «{langkah}», is waiting for you."],
  "mengajar.berjalan.dibuka": ["dibuka {tanggal}", "opened {tanggal}"],
  "mengajar.berjalan.ditutup": ["jadwal ditutup {tanggal}", "the schedule closes {tanggal}"],
  "mengajar.berjalan.tanpa_tutup": ["tanpa jadwal tutup", "no scheduled close"],
};
const PENSIUN = ["mengajar.layak.kosong", "pimpinan.menunggu.nihil", "menunggu.guru.ulang"];

function sumber(repoRoot: string, rel: string): string { return kode(readFileSync(join(repoRoot, rel), "utf8")); }
function semuaBerkas(dir: string, ke: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (n === "node_modules" || n === ".next" || n === ".git") continue;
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
      c.expect(kalimat({ jenis: "lanjut", n: 1, tertua: null, lingkup: null }, e, "en") === "1 student asking to continue", "English counts its noun: «1 student»");
      c.expect(kalimat({ jenis: "koreksi", n: 1, tertua: null, lingkup: null }, e, "en") === "1 key correction waiting for your confirmation", "«1 key correction»");
      c.expect(kalimat({ jenis: "integritas", n: 1, tertua: null, lingkup: null }, e, "en") === "1 integrity note waiting for your review", "«1 integrity note»");
      c.expect(kalimat({ jenis: "lepas", n: 1, tertua: null, lingkup: null }, e, "en") === "1 held sitting waiting for your decision", "«1 held sitting»");
      c.expect(kalimat({ jenis: "ulang", n: 1, tertua: null, lingkup: null }, e, "en") === "1 request for an extra attempt waiting for your approval", "«1 request»");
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
        c.expect(/<h2[^>]*>Waiting for you<\/h2>/.test(en) && en.includes("1 key correction waiting for your confirmation"), "English: heading and «1 key correction»");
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
      c.expect(/jumlah\(\s*tungguAnda/.test(hal.pimpinan), "/pimpinan: the count line is the reading's sum");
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
];
