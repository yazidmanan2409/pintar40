/**
 * AR-79 · F1 · THE FORM FOUNDATION (AR-F; C-10, L-120, L-125; Z-UX's eight conditions on `noValidate`, Bob 14 Dec 19:06Z). A form that is refused
 * says why by the field it is about, keeps what was typed, moves focus once, and decides nothing in the browser. Shown on «Ubah jadwal»
 * (components/mengajar/UbahJadwal.tsx), the one form F1 converts; the rest convert in the pass that owns their page, on this foundation.
 *
 *   F1-B01  the shared helper (src/lib/bentuk.ts) executes: a refusal returns the typed values of the NAMED fields only, never a secret's, and
 *           counts its results (so the same refusal twice is a new result)
 *   F1-B02  the shared pieces render: the line by a field is announced (role="alert") with its id, the whole-form line is focusable
 *           (tabindex -1) and announced, and the form as first drawn carries noValidate with `required` kept and no line
 *   F1-B03  the source of the form, its hook and its action: the conditions, each stated as a predicate over the files, and each with a plant
 *           (the source with one condition broken) that must turn the predicate red: noValidate, `required` kept, no client pre-check, focus moved
 *           once per result to the field or the line, the line keyed per result, aria-invalid and aria-describedby set and cleared on input,
 *           the typed values restored, one line only, a refusal returned as state and never a redirect, no secret returned
 *   F1-B04  Sharon's security conditions: no action result returns a field named like a secret (every call of the helper in src/ is read, with the
 *           names it is given), the typed values live only in the action's result (the helper and the hook neither log, store, cache, put them in an
 *           address or a cookie), and the sign-in, activation, recovery and card forms (L-76/L-78) do not use the foundation; each with a plant
 *   F1-B05  the sentence of every refusal code is exactly what it was (a digest per code in id and en, captured from the page's own fill before the
 *           form took it by its field), with a plant
 *
 * Where a condition is a browser's behaviour (focus actually moving, the alert read out, no horizontal scroll at 320), these read the source
 * that does it; Z-UX's walk and A1-A01 (the running app, a form posted without script) show the behaviour itself.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";
import { tolakBentuk, idBidang, idGalat } from "../src/lib/bentuk";
import { KODE_PENGERJAAN, kalimatKode } from "../src/lib/pengerjaan-kontrak";

const BERKAS = {
  ubah: "src/components/mengajar/UbahJadwal.tsx",
  hook: "src/components/bentuk/useBentuk.ts",
  aksi: "src/app/mengajar/pengerjaan-aksi.ts",
  garis: "src/components/bentuk/GarisBidang.tsx",
} as const;
type Sumber = Record<keyof typeof BERKAS, string>;
const baca = (repoRoot: string): Sumber => Object.fromEntries(Object.entries(BERKAS).map(([k, f]) => [k, readFileSync(join(repoRoot, f), "utf8")])) as Sumber;

/** the body of ubahJadwalAksi, to its closing brace */
function badanAksi(src: string): string {
  const i = src.indexOf("export async function ubahJadwalAksi(");
  const j = src.indexOf("\n}\n", i);
  return i < 0 || j < 0 ? "" : src.slice(i, j + 3);
}

/** every condition, over the source; empty when all hold */
export function periksaBentuk(s: Sumber): string[] {
  const salah: string[] = [];
  const ada = (ok: boolean, kata: string) => { if (!ok) salah.push(kata); };
  const aksi = badanAksi(s.aksi);
  ada(/<form\b[^>]*\baction=\{b\.kirim\}[^>]*\bnoValidate\b/.test(s.ubah), "the form is not posted through the action state with noValidate");
  ada(/<textarea\b[^>]*\brequired\b/.test(s.ubah) && /name="mulai"[^>]*\brequired\b/.test(s.ubah), "`required` was removed from a field: only the blocking goes, the word stays (condition 3)");
  ada(!/onSubmit|preventDefault|reportValidity|checkValidity|setCustomValidity/.test(s.ubah + s.hook), "the browser decides something before the send: a client pre-check (condition 5)");
  ada(/useActionState\(/.test(s.hook), "the hook does not take the action's result as state");
  ada(/\.focus\(\)/.test(s.hook) && /idBidang\(awalan, hasil\.bidang\)/.test(s.hook) && /idGalat\(awalan, null\)/.test(s.hook) && /\[nomor\]/.test(s.hook),
    "focus is not moved to the field (or the whole-form line) once per result (condition 1)");
  ada(/<GarisBidang key=\{putaran\}/.test(s.ubah) && /<BarisHasil key=\{putaran\}/.test(s.ubah), "a line is not keyed per result, so a repeated refusal would not be announced again (condition 2)");
  ada(/<BarisHasil nada="gagal" id=\{id\} kelas="pin-galat-bidang">/.test(s.garis) && /<BarisHasil key=\{putaran\} nada="gagal" id=\{idGalat\("jadwal", null\)\} fokus>/.test(s.ubah), "the line is not an alert, or the whole-form line is not the focus target (conditions 1, 2)");
  ada(/"aria-invalid"/.test(s.hook) && /"aria-describedby"/.test(s.hook) && /onInput/.test(s.hook) && /\.\.\.b\.sifat\("alasan"/.test(s.ubah),
    "the field is not marked invalid and described by its line, or the mark is not cleared on input (condition 2)");
  ada(/defaultValue=\{b\.nilai\("alasan"\)\}/.test(s.ubah) && /defaultValue=\{b\.nilai\("mulai"/.test(s.ubah) && /defaultValue=\{b\.nilai\("sampai"/.test(s.ubah),
    "the typed values are not given back through defaultValue (condition 4)");
  ada(/umum: hasil && !hasil\.bidang/.test(s.hook) && /\{b\.umum \?/.test(s.ubah), "a refusal about one field also draws the whole-form line (condition 8: one line)");
  ada(/tolakBentuk\(/.test(aksi) && !/redirect\([^;]*kode/.test(aksi) && /redirect\([^;]*jadwal_diubah/.test(aksi), "a refusal is not returned as the form's state, or it still redirects with the code");
  ada(!/(?<![A-Za-z])name="[^"]*(pass|sandi|pin|secret|otp)[^"]*"|fd\.get\("[^"]*(pass|sandi|pin|secret|otp)/i.test(s.ubah + aksi), "a secret field appears in the form or its action");
  return salah;
}

const PLANT: Array<{ nama: string; berkas: keyof Sumber; dari: string | RegExp; jadi: string }> = [
  { nama: "noValidate removed (the bubble blocks again)", berkas: "ubah", dari: " noValidate ", jadi: " " },
  { nama: "`required` removed from the reason", berkas: "ubah", dari: "maxLength={300} required", jadi: "maxLength={300}" },
  { nama: "a client pre-check added", berkas: "ubah", dari: 'noValidate className="pin-sec', jadi: 'noValidate onSubmit={(e) => { if (!e.currentTarget.checkValidity()) e.preventDefault(); }} className="pin-sec' },
  { nama: "focus no longer moved", berkas: "hook", dari: "sasaran.focus();", jadi: "void sasaran;" },
  { nama: "the result number is no longer what moves focus", berkas: "hook", dari: "}, [nomor]);", jadi: "});" },
  { nama: "the field line is not keyed per result", berkas: "ubah", dari: "<GarisBidang key={putaran} ", jadi: "<GarisBidang " },
  { nama: "the whole-form line is not keyed per result", berkas: "ubah", dari: "<BarisHasil key={putaran} nada", jadi: "<BarisHasil nada" },
  { nama: "the line is not the announced result line", berkas: "garis", dari: 'nada="gagal"', jadi: 'nada="ok"' },
  { nama: "aria-invalid dropped", berkas: "hook", dari: '"aria-invalid": salah(nama) ? ("true" as const) : undefined,', jadi: "" },
  { nama: "the mark is never cleared on input", berkas: "hook", dari: "onInput: () =>", jadi: "onKeyDown: () =>" },
  { nama: "the typed reason is not given back", berkas: "ubah", dari: 'defaultValue={b.nilai("alasan")}', jadi: "defaultValue=\"\"" },
  { nama: "a refusal about one field also draws the whole-form line", berkas: "hook", dari: "umum: hasil && !hasil.bidang ?", jadi: "umum: hasil ?" },
  { nama: "a refusal redirects again with the code", berkas: "aksi", dari: 'return tolakBentuk(prev, fd, NAMA_JADWAL, kode, kode === "SITTING_REASON_REQUIRED" ? "alasan" : null);', jadi: "redirect(`/mengajar/${encodeURIComponent(kelas)}?jadwal=${la}&kode=${kode}#jadwal`);" },
];

/** the shared pieces and the form as first drawn, executed in a child process (the server renderer) */
function gambar(repoRoot: string): { html: Record<string, string>; galat: string } {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    '  const dari = async (f) => { const m = await import("file://" + process.cwd() + f); return m.default?.default ?? m.default; };' +
    '  const Garis = await dari("/src/components/bentuk/GarisBidang.tsx"); const Baris = await dari("/src/components/BarisHasil.tsx");' +
    '  const out = {' +
    '    garis: renderToStaticMarkup(h(Garis, { id: "jadwal-alasan-galat" }, "Tuliskan alasannya.")),' +
    '    umum: renderToStaticMarkup(h(Baris, { nada: "gagal", id: "jadwal-galat", fokus: true }, "Waktu tutup harus setelah waktu buka.")),' +
    '    biasa: renderToStaticMarkup(h(Baris, { nada: "gagal", id: "x" }, "Tidak tersimpan.")),' +
    "  };" +
    "  process.stdout.write(JSON.stringify(out));" +
    "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8", maxBuffer: 1 << 24 });
  let html: Record<string, string> = {};
  try { html = JSON.parse(anak.stdout); } catch { /* reported by the caller */ }
  return { html, galat: anak.status === 0 && html.garis ? "" : (anak.stderr || "no output").split("\n").slice(0, 3).join(" ") };
}

const RAHASIA = /pass|sandi|pin\b|secret|rahasia|token|otp|kode_?(pulih|sekali|akses)|recovery|kartu/i;
const semuaTsx = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const f = join(dir, n); return statSync(f).isDirectory() ? semuaTsx(f) : /\.(tsx?|ts)$/.test(n) ? [f] : []; });
/** every call of tolakBentuk in the given sources, with the field names it is given (an inline list, or a const list of the same file) */
export function namaYangDikembalikan(sumber: Record<string, string>): Array<{ berkas: string; nama: string[] }> {
  const out: Array<{ berkas: string; nama: string[] }> = [];
  for (const [berkas, src] of Object.entries(sumber)) {
    for (const m of src.matchAll(/tolakBentuk\(\s*[^,]+,\s*[^,]+,\s*([^,]+),/g)) {
      const arg = m[1].trim();
      let daftar = arg.startsWith("[") ? arg : (new RegExp(`const ${arg}\\s*(?::[^=]+)?=\\s*(\\[[^\\]]*\\])`).exec(src)?.[1] ?? "");
      if (!daftar) daftar = "?";
      out.push({ berkas, nama: daftar === "?" ? ["?"] : [...daftar.matchAll(/"([^"]+)"/g)].map((x) => x[1]) });
    }
  }
  return out;
}
/** the files that are L-76/L-78's single-line class: every file with a form on a sign-in, activation, recovery or card path (the inventory's SEPARATE class) */
const KECUALI = /(\/masuk\/|\/aktifkan\/|\/aktivasi\/|LayarMasuk|LupaPassword|MintaKode|Pemulihan|pulih|kartu)/i;
export function periksaKeamanan(repoRoot: string, ganti: Record<string, (s: string) => string> = {}): string[] {
  const salah: string[] = [];
  const src = join(repoRoot, "src");
  const berkas = semuaTsx(src).map((f) => relative(repoRoot, f).split("\\").join("/"));
  const isi = (f: string) => (ganti[f] ?? ((x: string) => x))(readFileSync(join(repoRoot, f), "utf8"));
  const pakai = berkas.filter((f) => /tolakBentuk\(/.test(isi(f)) && f !== "src/lib/bentuk.ts");
  if (pakai.length === 0) salah.push("no action uses the helper, so nothing was read");
  for (const x of namaYangDikembalikan(Object.fromEntries(pakai.map((f) => [f, isi(f)])))) {
    if (x.nama.includes("?") || x.nama.length === 0) salah.push(`${x.berkas}: the field names given back could not be read, so a secret could hide among them`);
    for (const n of x.nama) if (RAHASIA.test(n)) salah.push(`${x.berkas}: an action result gives back «${n}», a secret field`);
  }
  for (const f of ["src/lib/bentuk.ts", "src/components/bentuk/useBentuk.ts"]) {
    const t = isi(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    if (/console\.|localStorage|sessionStorage|document\.cookie|cookies\(|searchParams|URLSearchParams|history\.|router\.|fetch\(|sendBeacon/.test(t)) salah.push(`${f}: the typed values may leave the result (a log, a store, an address, a cookie, a request)`);
  }
  const aksi = (() => { const a = isi("src/app/mengajar/pengerjaan-aksi.ts"); const i = a.indexOf("export async function ubahJadwalAksi("); return a.slice(i, a.indexOf("\n}\n", i)); })();
  if (/console\.[a-z]+\([^)]*(nilai|fd\b|alasan|mulai|sampai)/.test(aksi)) salah.push("the action logs what the person typed");
  const kelas = berkas.filter((f) => /\.tsx$/.test(f) && KECUALI.test(f) && /<form\b/.test(isi(f)));
  if (kelas.length < 8) salah.push(`only ${kelas.length} sign-in, activation, recovery and card forms found; the class is thirteen files`);
  // RESTATED (M1-r1, Sharon's M1-STEP0-REVIEW, flagged to her): the reopening form (L-77, L-88c) is the one file of this class that draws the field's line with the foundation's GarisBidang, and only that; the hook and the helper stay forbidden to it
  const BUKA_KEMBALI = "src/app/masuk/buka-kembali/page.tsx";
  for (const f of kelas) if ((f === BUKA_KEMBALI ? /useBentuk|tolakBentuk|@\/lib\/bentuk/ : /useBentuk|GarisBidang|tolakBentuk|@\/lib\/bentuk/).test(isi(f))) salah.push(`${f}: a sign-in, activation, recovery or card form uses the foundation (L-76/L-78 are Sharon's)`);
  return salah;
}
const PLANT_AMAN: Array<{ nama: string; berkas: string; dari: string; jadi: string }> = [
  { nama: "a secret field named in an action's result", berkas: "src/app/mengajar/pengerjaan-aksi.ts", dari: 'const NAMA_JADWAL = ["mulai", "sampai", "alasan"]', jadi: 'const NAMA_JADWAL = ["mulai", "sampai", "alasan", "pin"]' },
  { nama: "the names given back are not readable", berkas: "src/app/mengajar/pengerjaan-aksi.ts", dari: "tolakBentuk(prev, fd, NAMA_JADWAL, \"WINDOW_INVALID\"", jadi: "tolakBentuk(prev, fd, semuaNama(fd), \"WINDOW_INVALID\"" },
  { nama: "the typed values are logged", berkas: "src/lib/bentuk.ts", dari: "return { kode, bidang, nilai,", jadi: "console.log(nilai); return { kode, bidang, nilai," },
  { nama: "the typed values are put in an address", berkas: "src/components/bentuk/useBentuk.ts", dari: "const nomor = hasil?.nomor ?? 0;", jadi: "const nomor = hasil?.nomor ?? 0; if (hasil) history.replaceState(null, '', '?' + new URLSearchParams(hasil.nilai));" },
  { nama: "the action logs what was typed", berkas: "src/app/mengajar/pengerjaan-aksi.ts", dari: 'console.error("[jadwal] ubah_jadwal_penugasan failed", error?.code, error?.message);', jadi: 'console.error("[jadwal]", fd.get("alasan"));' },
  { nama: "the sign-in form uses the foundation", berkas: "src/components/masuk/LayarMasuk.tsx", dari: '"use client";', jadi: '"use client";\nimport { useBentuk } from "@/components/bentuk/useBentuk";' },
];
const GOLDEN = "selftest/f1-bentuk.golden.json";
export function digestKode(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of KODE_PENGERJAAN) out[k] = createHash("md5").update((["id", "en"] as const).map((l) => kalimatKode(k, l, "Kelas 7A")).join("\u0001")).digest("hex");
  return out;
}

export const f1BentukTests: SelfTest[] = [
  {
    id: "F1-B01",
    requires: [],
    run: async () => {
      const c = new Checks();
      const fd = new FormData();
      fd.set("alasan", "abc"); fd.set("mulai", "2026-12-14T08:00"); fd.set("diam", "tidak dikembalikan"); fd.set("password", "rahasia");
      const a = tolakBentuk(null, fd, ["mulai", "alasan"], "SITTING_REASON_REQUIRED", "alasan");
      c.expect(a.nomor === 1 && a.bidang === "alasan" && a.kode === "SITTING_REASON_REQUIRED", `the first refusal is number 1 and names its field: ${JSON.stringify(a)}`);
      c.expect(JSON.stringify(Object.keys(a.nilai).sort()) === '["alasan","mulai"]' && a.nilai.alasan === "abc" && a.nilai.mulai === "2026-12-14T08:00", `only the named fields are given back: ${JSON.stringify(a.nilai)}`);
      const b = tolakBentuk(a, fd, ["mulai", "alasan"], "SITTING_REASON_REQUIRED", "alasan");
      c.expect(b.nomor === 2, "the same refusal twice is a new result (number 2), so its line is drawn and announced again");
      // every kind of secret field: a password, a PIN, a one-time code, a recovery code, a token, a card's secret: each throws, none is given back
      for (const nama of ["password", "kata_sandi", "pin", "pin_baru", "token", "otp", "kode_sekali_pakai", "recovery_code", "kode_pulih", "kartu", "card_secret", "kata_rahasia"]) {
        let ditolak = "";
        try { tolakBentuk(null, fd, [nama], "X", null); } catch (e) { ditolak = String((e as Error).message); }
        c.expect(/never returns/.test(ditolak), `a field named «${nama}» was given back`);
      }
      for (const nama of ["mulai", "sampai", "alasan", "spinner", "pinggir"]) c.expect(tolakBentuk(null, fd, [nama], "X", null).nilai[nama] !== undefined, `a field named «${nama}» is not a secret and must be given back`);
      const kosong = tolakBentuk(null, new FormData(), ["alasan"], "X", null);
      c.expect(kosong.nilai.alasan === "" && kosong.bidang === null, "a missing field is given back as empty, and a refusal about no field names none");
      c.expect(idBidang("jadwal", "alasan") === "jadwal-alasan" && idGalat("jadwal", "alasan") === "jadwal-alasan-galat" && idGalat("jadwal", null) === "jadwal-galat", "the ids the line, the field and the focus share do not agree");
      return c.verdict("a refusal returns the typed values of the named fields only (never a secret's, which throws), numbers its results so a repeated refusal is a new one, and the shared ids agree");
    },
  },
  {
    id: "F1-B02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { html, galat } = gambar(repoRoot);
      if (!c.expect(galat === "", `the shared pieces could not be rendered: ${galat}`)) return c.verdict("");
      c.expect(/id="jadwal-alasan-galat"/.test(html.garis) && /role="alert"/.test(html.garis) && /Tuliskan alasannya\./.test(html.garis) && /pin-galat-bidang/.test(html.garis) && /<svg/.test(html.garis), `the line by a field is not an announced line with its id: ${html.garis}`);
      c.expect(/id="jadwal-galat"/.test(html.umum) && /role="alert"/.test(html.umum) && /tabindex="-1"/.test(html.umum), `the whole-form line is not an announced, focusable line: ${html.umum}`);
      c.expect(!/tabindex/.test(html.biasa) && /role="alert"/.test(html.biasa), `an ordinary result line became focusable: ${html.biasa}`);
      const s = baca(repoRoot);
      c.expect(/<form\b[^>]*\bnoValidate\b/.test(s.ubah) && !/aria-invalid/.test(s.ubah.replace(/\.\.\.b\.sifat/g, "")), "the form as first drawn must carry noValidate and mark nothing invalid");
      return c.verdict("the line by a field renders as an announced line with its id; the whole-form line renders announced and focusable (tabindex -1); an ordinary result line stays unfocusable; the form carries noValidate");
    },
  },
  {
    id: "F1-B03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const s = baca(repoRoot);
      for (const x of periksaBentuk(s)) c.expect(false, x);
      for (const p of PLANT) {
        const rusak: Sumber = { ...s, [p.berkas]: s[p.berkas].replace(p.dari, p.jadi) };
        if (!c.expect(rusak[p.berkas] !== s[p.berkas], `PLANT_MISSED: «${p.nama}»: the text to break is not in ${BERKAS[p.berkas]}`)) continue;
        c.expect(periksaBentuk(rusak).length > 0, `PLANT_MISSED: «${p.nama}» did not turn the form's conditions red`);
      }
      return c.verdict(`the source of the form, its hook and its action meet the eight conditions (noValidate with required kept, no client pre-check, focus once per result, a line keyed per result and announced, aria-invalid and aria-describedby set and cleared, the typed values restored, one line, a refusal returned as state, no secret); ${PLANT.length} plants each turn it red`);
    },
  },
  {
    id: "F1-B04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const x of periksaKeamanan(repoRoot)) c.expect(false, x);
      for (const p of PLANT_AMAN) {
        const asli = readFileSync(join(repoRoot, p.berkas), "utf8");
        if (!c.expect(asli.includes(p.dari), `PLANT_MISSED: «${p.nama}»: the text to break is not in ${p.berkas}`)) continue;
        c.expect(periksaKeamanan(repoRoot, { [p.berkas]: (x) => x.replace(p.dari, p.jadi) }).length > 0, `PLANT_MISSED: «${p.nama}» did not turn the security conditions red`);
      }
      return c.verdict(`every call of the helper in src/ is read with the field names it gives back (no secret among them, none unreadable); the typed values stay in the action's result (no log, store, address, cookie or request in the helper, the hook or the action); the sign-in, activation, recovery and card forms do not use the foundation; ${PLANT_AMAN.length} plants each turn it red`);
    },
  },
  {
    id: "F1-B05",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const emas = JSON.parse(readFileSync(join(repoRoot, GOLDEN), "utf8")) as { kelas: string; digest: Record<string, string> };
      const kini = digestKode();
      c.expect(Object.keys(kini).length === KODE_PENGERJAAN.length && Object.keys(emas.digest).length === KODE_PENGERJAAN.length, `the golden holds ${Object.keys(emas.digest).length} codes, the contract ${KODE_PENGERJAAN.length}`);
      const beda = Object.keys(kini).filter((k) => kini[k] !== emas.digest[k]);
      c.expect(beda.length === 0, `the sentence of ${beda.length} refusal code(s) is no longer what it was (id and en): ${beda.slice(0, 6).join(", ")}`);
      // the plant: the sentence built in one language only
      const rusak = createHash("md5").update((["id", "id"] as const).map((l) => kalimatKode("WINDOW_INVALID", l, "Kelas 7A")).join("\u0001")).digest("hex");
      c.expect(rusak !== emas.digest.WINDOW_INVALID, "PLANT_MISSED: a sentence built in one language only did not change the digest");
      const tanpaKelas = createHash("md5").update((["id", "en"] as const).map((l) => kalimatKode("SITTING_CLASS_STOPPED", l, "")).join("\u0001")).digest("hex");
      c.expect(tanpaKelas !== emas.digest.SITTING_CLASS_STOPPED, "PLANT_MISSED: a sentence without the class's name did not change the digest");
      return c.verdict(`the sentence of every one of the ${KODE_PENGERJAAN.length} refusal codes is exactly what the page said before the form took it (a digest per code over Indonesian and English, captured from the page's own fill); two plants (one language only, the class's name left out) change the digest`);
    },
  },
];
