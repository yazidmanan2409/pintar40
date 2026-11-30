/**
 * AR-79 · AR-B L-142, THE SCREEN HALF (Daisy's ARB-KATA §L-142). A PIN is a secret shown once: it was shown twice on
 * Aktivasi (in the person's row and again on the class sheet), and the class counts stayed stale after a run. RED FIRST:
 *
 *   L142-S02  the words: aktivasi.kartu_dibuat.baris, aktivasi.lembar.sekali, aktivasi.kelas.semua_berkartu, ID and EN,
 *             exactly; aktivasi.kartu_dibuat (the row's old «Catat sekarang — PIN …») is gone
 *   L142-S03  rendered output: a card's row says «Kartu dibuat · PIN-nya ada di lembar kartu.» and carries no PIN; the sheet
 *             carries each PIN exactly once with «PIN hanya ditampilkan sekali, di lembar ini …»; a sheet whose classes no
 *             longer wait says «Semua murid di kelas ini sudah punya kartu.»; tanpaPin drops the PIN from what the row keeps
 *   L142-S04  the form's source: what a row keeps passes through tanpaPin; a single card goes onto the sheet (one-card sheet,
 *             or added to the sheet on screen); a class run refreshes the page's counts (router.refresh); a single press
 *             does not (DAISY-09: its row, and its word of success, stays where it was asked)
 *   L142-S06  (journeys 46482723635, job A: crawl and B5-W8) a no-store answer is read to its end by whoever asks: L-142
 *             made the read route's answers no-store, and a no-store body is drained only as it is read, so TautanBerkas,
 *             which asked only for the status, left its request open and the lesson page never settled. It reads the body
 *             (Sharon, 20:37Z) and releases it only by discarding it, `await r.arrayBuffer()` with nothing kept or
 *             `r.body?.cancel()`; never `.json()` or `.text()`, so the signed URL never becomes a value on the page. Two
 *             plants (the probe rewritten to `.json()`, then to `.text()`) must be refused
 *   L142-S05  (Daisy's verdict, 93b5cc38) rendered output: the once-only line is a caution in the page's attention style
 *             (.pin-perhatian, its icon), never a success with ✓; «PINTAR tidak mengirim apa pun … /masuk …» stands on the
 *             sheet only, not in the row
 *             (stated: first written to refresh after a single card too; DAISY-09-AKTIVASI-01 showed that takes the row,
 *             and the row's «PIN-nya ada di lembar kartu», off the screen, so a single press refreshes nothing)
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });
const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** ARB-KATA §L-142, as Daisy wrote them */
const KATA: Array<[string, string, string]> = [
  ["aktivasi.kartu_dibuat.baris", "Kartu dibuat · PIN-nya ada di lembar kartu.", "Card made · the PIN is on the card sheet."],
  ["aktivasi.lembar.sekali", "PIN hanya ditampilkan sekali, di lembar ini. Cetak lembar ini atau catat PIN-nya sekarang.",
    "The PINs are shown only once, on this sheet. Print the sheet or write the PINs down now."],
  ["aktivasi.kelas.semua_berkartu", "Semua murid di kelas ini sudah punya kartu.", "Every student in this class now has a card."],
];

export const arbL142LayarTests: SelfTest[] = [
  {
    id: "L142-S02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [k, id, en] of KATA) {
        c.expect(kata(k, "id") === id, `${k} (ID): «${kata(k, "id")}» (ARB-KATA «${id}»)`);
        c.expect(kata(k, "en") === en, `${k} (EN): «${kata(k, "en")}» (ARB-KATA «${en}»)`);
      }
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      c.expect(!/"aktivasi\.kartu_dibuat"/.test(hle), "aktivasi.kartu_dibuat («Catat sekarang — PIN hanya ditampilkan sekali:») has left the row and the copy table");
      return c.verdict(`reads the copy table: the ${KATA.length} L-142 keys say Daisy's ARB-KATA words, ID and EN; the row's old PIN sentence is gone`);
    },
  },
  {
    id: "L142-S03",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const PIN = "482913", CARD = "7001234567";
      const kasus = {
        baris: { locale: "id", mode: "CLASSROOM_CARD", jawaban: { ok: true, card: CARD, pin: PIN } },
        lembar: { locale: "id", kelas: "", gagal: [], kartu: [{ nama: "Budi Murid", nomorInduk: "UJK-002", card: CARD, pin: PIN }] },
        semua: { locale: "id", kelas: "Kelas 1A", gagal: [], kartu: [{ nama: "Budi Murid", nomorInduk: "UJK-002", card: CARD, pin: PIN }], semuaBerkartu: true },
        belum: { locale: "id", kelas: "Kelas 1A", gagal: [], kartu: [{ nama: "Budi Murid", nomorInduk: "UJK-002", card: CARD, pin: PIN }] },
      };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const a = await import("file://" + process.cwd() + "/src/components/aktivasi/HasilAktivasi.tsx");' +
        '  const l = await import("file://" + process.cwd() + "/src/components/aktivasi/LembarKartu.tsx");' +
        '  const x = await import("file://" + process.cwd() + "/src/components/aktivasi/hasil.ts");' +
        "  const H = a.default?.default ?? a.default; const L = l.default?.default ?? l.default;" +
        "  const tanpaPin = x.tanpaPin ?? x.default?.tanpaPin;" +
        "  const k = JSON.parse(process.env.L142_KASUS);" +
        "  process.stdout.write(JSON.stringify({ baris: renderToStaticMarkup(h(H, k.baris)), lembar: renderToStaticMarkup(h(L, k.lembar))," +
        "    semua: renderToStaticMarkup(h(L, k.semua)), belum: renderToStaticMarkup(h(L, k.belum))," +
        "    disimpan: typeof tanpaPin === 'function' ? tanpaPin(k.baris.jawaban) : 'no tanpaPin' }));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
        cwd: repoRoot, encoding: "utf8",
        env: { ...process.env, NEXT_PUBLIC_APP_URL: "https://app.contoh.sch.id", L142_KASUS: JSON.stringify(kasus) },
      });
      let r: Record<string, unknown> = {};
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the row and the sheet could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const bersih = (x: unknown) => String(x).replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
        const baris = bersih(r.baris), lembar = bersih(r.lembar), semua = bersih(r.semua), belum = bersih(r.belum);
        const kali = (x: string, y: string) => x.split(y).length - 1;
        c.expect(baris.includes(kata("aktivasi.kartu_dibuat.baris", "id")) && !baris.includes(PIN),
          `a card's row says «Kartu dibuat · PIN-nya ada di lembar kartu.» and carries no PIN: ${baris.slice(0, 200)}`);
        c.expect(kali(lembar, PIN) === 1 && lembar.includes(kata("aktivasi.lembar.sekali", "id")),
          `the sheet carries the PIN exactly once (${kali(lembar, PIN)}) with «PIN hanya ditampilkan sekali, di lembar ini …»`);
        c.expect(!/ · <\/h2>/.test(lembar), "a one-card sheet with no class has no dangling «·» in its heading");
        c.expect(semua.includes(kata("aktivasi.kelas.semua_berkartu", "id")) && !belum.includes(kata("aktivasi.kelas.semua_berkartu", "id")),
          "a sheet whose classes no longer wait says «Semua murid di kelas ini sudah punya kartu.», and only then");
        c.expect(kali(semua, PIN) === 1, "the sheet still carries its PIN once after the class has emptied");
        const d = r.disimpan as { ok?: boolean; card?: string; pin?: string } | string;
        c.expect(typeof d === "object" && d.ok === true && d.card === CARD && !("pin" in d),
          `tanpaPin keeps what the row needs and drops the PIN: ${JSON.stringify(d)}`);
      }
      return c.verdict("rendered output: a card's row names the sheet and carries no PIN; the sheet carries each PIN once with the once-only warning; «Semua murid di kelas ini sudah punya kartu.» when the class has emptied; tanpaPin drops the PIN");
    },
  },
  {
    id: "L142-S05",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus = {
        baris: { locale: "id", mode: "CLASSROOM_CARD", jawaban: { ok: true, card: "7001234567" } },
        lembar: { locale: "id", kelas: "Kelas 1A", gagal: [], kartu: [{ nama: "Budi Murid", nomorInduk: "UJK-002", card: "7001234567", pin: "482913" }] },
      };
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const a = await import("file://" + process.cwd() + "/src/components/aktivasi/HasilAktivasi.tsx");' +
        '  const l = await import("file://" + process.cwd() + "/src/components/aktivasi/LembarKartu.tsx");' +
        "  const H = a.default?.default ?? a.default; const L = l.default?.default ?? l.default;" +
        "  const k = JSON.parse(process.env.L142_KASUS);" +
        "  process.stdout.write(JSON.stringify({ baris: renderToStaticMarkup(h(H, k.baris)), lembar: renderToStaticMarkup(h(L, k.lembar)) }));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
        cwd: repoRoot, encoding: "utf8",
        env: { ...process.env, NEXT_PUBLIC_APP_URL: "https://app.contoh.sch.id", L142_KASUS: JSON.stringify(kasus) },
      });
      let r: { baris?: string; lembar?: string } = {};
      try { r = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the row and the sheet could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const bersih = (x = "") => x.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
        const lembar = bersih(r.lembar), baris = bersih(r.baris);
        const sekali = kata("aktivasi.lembar.sekali", "id");
        const blok = lembar.slice(Math.max(0, lembar.lastIndexOf("<div", lembar.indexOf(sekali))), lembar.indexOf(sekali) + sekali.length);
        c.expect(/class="pin-perhatian"/.test(blok) && /pin-perhatian-ikon/.test(blok), `the once-only line is a caution in the page's attention style: ${blok.slice(0, 200)}`);
        c.expect(!/pin-hasil-ok|✓/.test(blok), "the once-only line is not drawn as a success with ✓");
        const arti = kata("aktivasi.kartu_arti", "id");
        c.expect(lembar.includes(arti) && !baris.includes(arti), "«PINTAR tidak mengirim apa pun …» stands on the sheet only, not in the row");
      }
      return c.verdict("rendered output: the once-only line is a caution in the attention style, never a success with ✓; the where-to-use sentence is on the sheet only");
    },
  },
  {
    id: "L142-S04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const form = buang(readFileSync(join(repoRoot, "src/components/aktivasi/FormAktivasi.tsx"), "utf8"));
      const simpan = [...form.matchAll(/setHasil\(\(h\) => \(\{ \.\.\.h, \[(\w+)\]: \{ mode(?:: "CLASSROOM_CARD")?, jawaban([^,}]*)/g)];
      c.expect(simpan.length === 2 && simpan.every((m) => m[2].trim() === ": tanpaPin(jawaban)"),
        `every answer a row keeps passes through tanpaPin (${simpan.map((m) => `${m[1]}: jawaban${m[2]}`).join("; ")})`);
      const kirim = form.slice(form.indexOf("async function kirim("), form.indexOf("const [pilihKelas"));
      c.expect(/mode === "CLASSROOM_CARD" && jawaban\?\.ok && jawaban\.card && jawaban\.pin/.test(kirim) && /tambahLembar\(/.test(kirim),
        "a single card goes onto the sheet (tambahLembar), its PIN shown there only");
      c.expect(!/router\.refresh\(\)/.test(kirim), "a single press refreshes nothing (DAISY-09: its row, and its word of success, stays)");
      const kelas = form.slice(form.indexOf("async function kartuKelas("), form.indexOf("const kartuSatuKelas"));
      c.expect(/router\.refresh\(\)/.test(kelas), "a class run refreshes the class counts");
      c.expect(/semuaBerkartu=\{/.test(form), "the sheet is told when its classes no longer wait");
      c.expect(/import \{ useRouter \} from "next\/navigation";/.test(form) && /const router = useRouter\(\);/.test(form), "the form has the router");
      return c.verdict("reads the source: what a row keeps passes through tanpaPin; a single card goes onto the sheet; a class run refreshes the counts, a single press does not (DAISY-09); the sheet learns when its classes have emptied");
    },
  },
  {
    id: "L142-S06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src = readFileSync(join(repoRoot, "src/components/pelajaran/TautanBerkas.tsx"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
      const minta = src.slice(src.indexOf("fetch("), src.indexOf("return () =>"));
      // the probe needs only the status: it releases the body, and only by discarding it (Sharon, 20:37Z)
      const lepasSaja = (kode: string) =>
        /fetch\(/.test(kode)
        && (/(^|[^=\w.])\s*await\s+\w+\.arrayBuffer\(\)/.test(kode) || /\.body\?\.cancel\(\)/.test(kode))
        && !/=\s*await\s+\w+\.arrayBuffer\(\)/.test(kode)
        && !/\.(json|text)\(\)/.test(kode);
      c.expect(lepasSaja(minta),
        "TautanBerkas releases the read route's no-store answer by discarding it (arrayBuffer kept nowhere, or body.cancel), so the page settles");
      c.expect(!/\.(json|text)\(\)/.test(minta), "TautanBerkas never reads the answer as JSON or text: the signed URL never becomes a value on the page");
      // the plants: the same probe rewritten to read the answer must be refused
      c.expect(!lepasSaja(minta.replace(/\.arrayBuffer\(\)/, ".json()")), "planted: the probe rewritten to r.json() is refused");
      c.expect(!lepasSaja(minta.replace(/\.arrayBuffer\(\)/, ".text()")), "planted: the probe rewritten to r.text() is refused");
      return c.verdict("reads the source of TautanBerkas: the presence check releases the read route's no-store answer only by discarding it (never json or text), so the lesson page settles; two plants refused");
    },
  },
];
