/**
 * AR-79 · AR-B, THE SIGN-IN ROWS (pre-build §2; Daisy's ARB-KATA; Sharon's binding answers). RED FIRST, each finding its
 * own red and fix:
 *
 *   L160-S01  (Daisy b71e77c5) a refused class card clears the PIN on EVERY refusal (one branch), keeps the card
 *             number, and focuses it with the caret at its end; the PIN is never focused on the card path; the clear
 *             comes before the focus moves
 *   L116-S01  (Daisy's ARB-KATA) /perangkat opened from «Akun saya» says perangkat.lede.dari_akun (the first sentence alone),
 *             never the promise «ubah nanti di Akun saya» to a person already there; the first-time question keeps
 *             perangkat.lede (rendered output, both arrivals)
 *   L115-S01  (Daisy's ARB-KATA) «Minta akun dibuka kembali» is the page's heading as it looks: /masuk/buka-kembali's h1
 *             carries the page-heading class (pin-mh1), no word changed
 *   L113-S01  (Daisy's ARB-KATA) a learner reaches «Akun saya»: the strip without a name links /akun with sesi.akun, beside
 *             «Bukan akun Anda? · Keluar», which stay; the staff strip keeps its menu and gains no second link; /akun
 *             reads the computer's mode and draws «Komputer ini» before the learner's return (a card never shows it); the
 *             stale «STAFF ONLY» comment is gone
 *   L117-D01  (Daisy's ARB-KATA; Sharon) the plant: sesi_buka's third wrong PIN answers BERAKHIR alone, and BOB29-D01's
 *             read of the answer catches it; without the plant it reads alasan PIN_GAGAL
 *   L117-S01  the route, its reader and the lock screen: /api/sesi/buka passes on PIN_GAGAL only, bacaJawabanBuka keeps
 *             it as a closed value, LayarTerkunci says kunci.berakhir.pin for it and kunci.berakhir otherwise; Daisy's words
 *   L76-S01   (C-9; Sharon B9; Daisy's ARB-KATA §L-76) PIN recovery: Sharon's line (lupa.pin.reset_sekolah) is shown
 *             once under EVERY refusal, rendered for each of the route's refusal codes and a broken connection, never
 *             conditioned on the code or on whether a reset happened (the component takes no code)
 *   L147-S01  (C-9) the recovery email goes out in the language the person asked in: rendered with an EN context, the
 *             subject, every frame and body sentence, the duration and lang="en" are English, and nothing Indonesian is
 *             left; the ID context is unchanged; /masuk/lupa/kode reads the request's language (currentLocale) before
 *             the work deferred with after(), and passes it to kirimKodePemulihan and kirimEmail; never from the account
 *   L113-A01  the same, over the running app: an email learner's /akun shows «Komputer ini» linking
 *             /perangkat?lanjut=%2Fakun, and the strip links /akun; a class card's /akun does not show the block
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { t, type HleEvent } from "../src/lib/hle";
import { DB_SKRIP, Komputer } from "./bob29.test";
import { ipUji } from "./bob26.test";
import { Checks, type SelfTest } from "./lib";

const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1").replace(/\{\s*\}/g, "{}");
const baca = (root: string, f: string) => buang(readFileSync(join(root, f), "utf8"));

const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });

function render(repoRoot: string, berkas: string, props: Record<string, unknown>): { ok: boolean; html: string; galat: string } {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    `  const m = await import("file://" + process.cwd() + ${JSON.stringify("/" + berkas)});` +
    "  const K = m.default?.default ?? m.default;" +
    `  process.stdout.write(renderToStaticMarkup(h(K, ${JSON.stringify(props)})));` +
    "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
  return { ok: anak.status === 0, html: anak.stdout ?? "", galat: (anak.stderr || "").split("\n").slice(0, 3).join(" ") };
}

const TANAM_L117 = `
do $tanam$
declare v text := pg_get_functiondef('public.sesi_buka(uuid,uuid,text)'::regprocedure);
        x text := 'return jsonb_build_object(''keadaan'', ''BERAKHIR'', ''alasan'', ''PIN_GAGAL'');';
begin
  if position(x in v) = 0 then raise exception 'l117: sesi_buka does not say PIN_GAGAL where it should'; end if;
  execute replace(v, x, 'return jsonb_build_object(''keadaan'', ''BERAKHIR'');');
end $tanam$;
`;

export const arbMasukTests: SelfTest[] = [
  {
    id: "L147-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { templatPemulihan } = await import(pathToFileURL(join(repoRoot, "src/components/email/identitas.ts")).href);
      const { format } = await import(pathToFileURL(join(repoRoot, "src/lib/hle.ts")).href);
      const teks = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ");
      const data = { kode: "482913", berlakuMenit: 60, nama: "Ani" };
      const en = templatPemulihan(data, { asal: "https://app.pintarselalu.com", staging: false, locale: "en" });
      const id = templatPemulihan(data, { asal: "https://app.pintarselalu.com", staging: false });
      const e = (k: string) => t(k as HleEvent, "public", { locale: "en" });
      const i = (k: string) => t(k as HleEvent, "public", { locale: "id" });
      c.expect(en.subjek === e("email.pulih.subjek") && id.subjek === i("email.pulih.subjek"), `the subject: EN «${en.subjek}», ID «${id.subjek}»`);
      const kunciEn = ["email.pulih.judul", "email.pulih.isi", "email.pulih.label", "email.pulih.bukan_anda", "email.pulih.alasan", "email.kode.halo",
        "email.bingkai.merek", "email.bingkai.tidak_pernah", "email.bingkai.tanya"];
      const tidakAda = kunciEn.filter((k) => !teks(en.html).includes(e(k)) || !en.teks.replace(/\s+/g, " ").includes(e(k)));
      c.expect(tidakAda.length === 0, `the EN email lacks: ${tidakAda.join(", ")}`);
      const masihId = kunciEn.filter((k) => i(k) !== e(k) && (teks(en.html).includes(i(k)) || en.teks.includes(i(k))));
      c.expect(masihId.length === 0, `the EN email still says in Indonesian: ${masihId.join(", ")}`);
      c.expect(teks(en.html).includes(format.durasi(3600, "en")) && !teks(en.html).includes(format.durasi(3600, "id")), "the EN email's duration is not English");
      c.expect(/<html lang="en"/.test(en.html) && /role="article"[^>]*lang="en"/.test(en.html) && /<html lang="id"/.test(id.html), "the document's language is not the email's");
      c.expect(kunciEn.every((k) => teks(id.html).includes(i(k))) && teks(id.html).includes(format.durasi(3600, "id")), "the ID email changed");
      const rute = baca(repoRoot, "src/app/api/masuk/lupa/kode/route.ts");
      const bahasa = rute.indexOf("await currentLocale()");
      c.expect(bahasa > 0 && bahasa < rute.indexOf("mintaKodePemulihan(") && /kirimKodePemulihan\(s, locale\)/.test(rute),
        "the route reads the request's language before the deferred work and passes it on");
      const identitas = baca(repoRoot, "src/app/api/_email/identitas.ts");
      const fn = identitas.slice(identitas.indexOf("export async function kirimKodePemulihan"), identitas.indexOf("\n}\n", identitas.indexOf("export async function kirimKodePemulihan")));
      c.expect(/kirimKodePemulihan\(sasaran: \{ authUserId: string; nama: string \}, locale: Locale\)/.test(fn) && /kirimEmail\(\{[\s\S]*locale,/.test(fn),
        "kirimKodePemulihan takes the language and gives it to kirimEmail");
      c.expect(!/user_metadata|app_metadata|preferred|bahasa_akun|locale\s*=\s*.*(data|pengguna)/.test(fn), "the language is read from the account");
      const kirim = baca(repoRoot, "src/app/api/_email/kirim.ts");
      c.expect(/susun\(\{ asal: p\.asal, staging: p\.staging, \.\.\.\(locale \? \{ locale \} : \{\}\) \}\)/.test(kirim), "kirimEmail gives the template the language");
      return c.verdict("renders the recovery email with an EN and an ID context and reads the route, kirimKodePemulihan and kirimEmail: the EN email is English throughout (subject, body, frame, duration, lang), the ID one unchanged; the language is the request's, read before the deferred work, never the account's");
    },
  },
  {
    id: "L76-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KATA: [string, string] = ["Bila PIN Anda baru diatur ulang oleh sekolah, pulihkan lewat email atau tanyakan kepada admin sekolah.",
        "If your school has recently reset your PIN, recover your account by email or ask your school administrator."];
      c.expect(kata("lupa.pin.reset_sekolah", "id") === KATA[0] && kata("lupa.pin.reset_sekolah", "en") === KATA[1],
        `lupa.pin.reset_sekolah says Sharon's and Daisy's words: «${kata("lupa.pin.reset_sekolah", "id")}» / «${kata("lupa.pin.reset_sekolah", "en")}»`);
      const { STATUS_LUPA_PIN } = await import(pathToFileURL(join(repoRoot, "src/lib/aktivasi-kontrak.ts")).href);
      const kode = [...Object.keys(STATUS_LUPA_PIN), "PUTUS"];
      c.expect(["ID_TIDAK_SAH", "PIN_KOSONG", "PIN_TIDAK_COCOK", "PIN_TERKUNCI", "PIN_DITANGGUHKAN", "PIN_TUNGGU", "AKUN_BELUM_AKTIF", "LAYANAN_TIDAK_TERSEDIA"].every((k) => kode.includes(k)),
        `the route's refusal codes: ${kode.join(", ")}`);
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const { t } = await import("file://" + process.cwd() + "/src/lib/hle.ts");' +
        '  const j = await import("file://" + process.cwd() + "/src/components/aktifkan/jawaban.ts");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/aktifkan/LupaPassword.tsx");' +
        "  const P = m.PesanPemulihanPin ?? m.default?.PesanPemulihanPin;" +
        "  if (!P) throw new Error('LupaPassword has no PesanPemulihanPin');" +
        "  const out = {};" +
        `  for (const locale of ["id", "en"]) for (const kode of ${JSON.stringify(kode)}) {` +
        "    const s = (k) => t(k, 'learner', { locale });" +
        "    const g = { kode, tunggu: 60, ref: null, alasan: [], langkah: [] };" +
        "    out[locale + ':' + kode] = renderToStaticMarkup(h(P, { locale, teks: j.kalimat(g, s, locale), tunggu: j.menunggu(g) }));" +
        "  }" +
        "  process.stdout.write(JSON.stringify(out));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let html: Record<string, string> = {};
      try { html = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0, `the refusal could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 2).join(" ")}`)) {
        for (const [k, x] of Object.entries(html)) {
          const [locale] = k.split(":") as ["id" | "en"];
          const n = x.split(kata("lupa.pin.reset_sekolah", locale)).length - 1;
          c.expect(n === 1, `${k}: Sharon's line is shown ${n} time(s)`);
        }
      }
      const src = baca(repoRoot, "src/components/aktifkan/LupaPassword.tsx");
      const komponen = src.slice(src.indexOf("export function PesanPemulihanPin"), src.indexOf("export default function LupaPassword"));
      c.expect(komponen.length > 0 && !/\bkode\b|reset_required|diatur|keEmail/.test(komponen), "the line is conditioned on nothing but a refusal being shown");
      c.expect(/\{layar\.pesan \? \(\s*<PesanPemulihanPin locale=\{locale\} teks=\{layar\.pesan\.teks\} tunggu=\{layar\.pesan\.tunggu\} \/>/.test(src),
        "the PIN step shows the refusal through PesanPemulihanPin whenever there is one");
      return c.verdict("renders PIN recovery's refusal for each of the route's refusal codes and a broken connection, in both languages, and reads LupaPassword: Sharon's line is shown once under every refusal, conditioned on nothing but a refusal being shown");
    },
  },
  {
    id: "L117-D01",
    requires: ["db"],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const db = process.env.SUPABASE_DB_URL!;
      spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-q", "-1", "-f", join(repoRoot, "selftest", "db", "fable01.sql"), db], { encoding: "utf8" });
      const jalan = (skrip: string) => {
        const r = spawnSync("psql", ["-v", "ON_ERROR_STOP=1", "-At", "-c", skrip, db], { encoding: "utf8" });
        const pesan = (r.stderr || "").trim().split("\n").find((l) => /ERROR/.test(l)) ?? "";
        let v: Record<string, unknown> = {};
        try { v = JSON.parse(r.stdout.trim().split("\n").filter((l) => l.startsWith("{")).pop() ?? "{}"); } catch { /* reported */ }
        return { ok: r.status === 0, pesan, ketiga: v.tiga_ketiga as Record<string, unknown> | undefined };
      };
      const asli = jalan(DB_SKRIP);
      if (c.expect(asli.ok, `BOB29-D01's script could not run: ${asli.pesan}`)) {
        c.expect(asli.ketiga?.alasan === "PIN_GAGAL", `without the plant the third wrong PIN says ${JSON.stringify(asli.ketiga)}`);
      }
      const tanam = jalan(DB_SKRIP.replace("begin;\n", "begin;\n" + TANAM_L117));
      if (c.expect(tanam.ok, `the planted run could not run: ${tanam.pesan}`)) {
        c.expect(tanam.ketiga !== undefined && !("alasan" in tanam.ketiga), `the plant was not caught: ${JSON.stringify(tanam.ketiga)}`);
      }
      return c.verdict("runs BOB29-D01's rolled-back script against the migrations, then again with sesi_buka planted to answer the third wrong PIN with BERAKHIR alone: the read sees alasan PIN_GAGAL, and the plant takes it away (caught)");
    },
  },
  {
    id: "L117-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KATA: [string, string] = ["PIN tidak cocok tiga kali, jadi sesi di komputer ini diakhiri. Masuk lagi untuk melanjutkan.",
        "The PIN didn't match three times, so the session on this computer was ended. Sign in again to continue."];
      c.expect(kata("kunci.berakhir.pin", "id") === KATA[0] && kata("kunci.berakhir.pin", "en") === KATA[1],
        `kunci.berakhir.pin says Daisy's words: «${kata("kunci.berakhir.pin", "id")}» / «${kata("kunci.berakhir.pin", "en")}»`);
      c.expect(kata("kunci.berakhir", "id") === "Sesi di komputer ini sudah berakhir. Masuk lagi untuk melanjutkan.", "kunci.berakhir is unchanged");
      const { bacaJawabanBuka } = await import(pathToFileURL(join(repoRoot, "src/lib/penjaga-sesi-kontrak.ts")).href);
      const j = (x: unknown) => JSON.stringify(bacaJawabanBuka(x));
      c.expect(j({ ok: false, code: "BERAKHIR", alasan: "PIN_GAGAL" }) === JSON.stringify({ ok: false, code: "BERAKHIR", alasan: "PIN_GAGAL" }),
        `the reader keeps PIN_GAGAL: ${j({ ok: false, code: "BERAKHIR", alasan: "PIN_GAGAL" })}`);
      c.expect(j({ ok: false, code: "BERAKHIR", alasan: "APA_SAJA" }) === JSON.stringify({ ok: false, code: "BERAKHIR" })
        && j({ ok: false, code: "BERAKHIR" }) === JSON.stringify({ ok: false, code: "BERAKHIR" }), "the reader passes on no other reason");
      const rute = baca(repoRoot, "src/app/api/sesi/buka/route.ts");
      c.expect(/o\.alasan === "PIN_GAGAL" \? \{ alasan: "PIN_GAGAL" \} : \{\}/.test(rute), "the route passes on PIN_GAGAL alone, and only from sesi_buka");
      const layar = baca(repoRoot, "src/components/sesi/LayarTerkunci.tsx");
      c.expect(/s\(berakhir === "PIN_GAGAL" \? "kunci\.berakhir\.pin" : "kunci\.berakhir"\)/.test(layar), "the lock screen says kunci.berakhir.pin for three wrong PINs, kunci.berakhir otherwise");
      return c.verdict("reads the copy table, runs bacaJawabanBuka and reads the route and LayarTerkunci: three wrong PINs say kunci.berakhir.pin in Daisy's words, every other end kunci.berakhir unchanged; the route and the reader pass on PIN_GAGAL alone");
    },
  },
  {
    id: "L113-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const locale of ["id", "en"] as const) {
        const mu = render(repoRoot, "src/components/BarisSesi.tsx", { locale, persona: "learner", nama: null });
        const st = render(repoRoot, "src/components/BarisSesi.tsx", { locale, persona: "staff", nama: "Rina Kartika" });
        if (!c.expect(mu.ok && st.ok, `the strip could not be rendered: ${mu.galat || st.galat}`)) continue;
        const akun = t("sesi.akun", "learner", { locale });
        c.expect(new RegExp(`<a [^>]*href="/akun"[^>]*>${akun}</a>`).test(mu.html), `(${locale}) a learner's strip has no «${akun}» link to /akun`);
        c.expect(mu.html.includes(t("sesi.bukan_anda", "learner", { locale })) && /<form action="\/keluar" method="post">/.test(mu.html),
          `(${locale}) «Bukan akun Anda? · Keluar» is not kept in plain sight`);
        c.expect(!/pin-menu|role="menu"/.test(mu.html), `(${locale}) the learner's link is a menu, not a link`);
        c.expect((st.html.match(/href="\/akun"/g) ?? []).length === 1, `(${locale}) the staff strip gained a second door to Akun saya`);
        // Daisy e56e08bf: «Akun saya» comes BEFORE the safeguard's pair, so «Bukan akun Anda?» and «Keluar» stay a pair
        const iAkun = mu.html.indexOf('href="/akun"'), iKet = mu.html.indexOf('class="pin-sesi-ket"'), iForm = mu.html.indexOf('<form action="/keluar"');
        c.expect(iAkun > 0 && iAkun < iKet && iKet < iForm && !mu.html.slice(iKet, iForm).includes("<a "), `(${locale}) the learner strip's order is not «Akun saya», then «Bukan akun Anda?» with «Keluar» (${iAkun}/${iKet}/${iForm})`);
        c.expect(/class="pin-sesi pin-sesi-kepala pin-sesi-tanpa-nama/.test(mu.html) && !/pin-sesi-tanpa-nama/.test(st.html), `(${locale}) the strip without a name is not marked for its own narrow layout`);
      }
      const hal = baca(repoRoot, "src/app/akun/page.tsx");
      const mentah = readFileSync(join(repoRoot, "src/app/akun/page.tsx"), "utf8");
      const pintu = hal.indexOf("if (!staf)");
      const periksa = hal.indexOf('rpc("sesi_periksa")');
      c.expect(periksa > 0 && periksa < pintu, "the computer's mode is read before the learner's return, for both");
      const murid = hal.slice(pintu, hal.indexOf("\n  }\n", pintu));
      c.expect(/\{komputerIni\(/.test(murid) || /akun\.perangkat\.judul/.test(murid), "the learner's page draws «Komputer ini»");
      c.expect(/mode === "SHARED" \|\| mode === "PERSONAL"/.test(hal), "only a declared computer shows the block (a card never does)");
      c.expect(!/STAFF ONLY/.test(mentah), "the stale «STAFF ONLY» comment is corrected");
      const css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      const sempit = css.slice(css.indexOf("/* AR-B L-113"));
      c.expect(/@media \(max-width: 360px\)[\s\S]*\.pin-sesi-tanpa-nama \.pin-sesi-akun \{[^}]*flex: 1 1 100%/.test(sempit)
        && /\.pin-sesi-tanpa-nama \.pin-sesi-ket \{[^}]*flex: 1 1 auto/.test(sempit), "at ≤360 px «Akun saya» does not take its own line with the pair together under it");
      return c.verdict("renders the session strip for a learner and a staff member in both languages, and reads /akun's source and the strip's CSS: «Akun saya» comes before the pair «Bukan akun Anda? · Keluar» (Daisy e56e08bf), on its own line at ≤360 px; a learner's strip links «Akun saya» beside «Bukan akun Anda? · Keluar»; the staff strip keeps one door; /akun reads the computer's mode for both and draws «Komputer ini» for a learner on a declared computer");
    },
  },
  {
    id: "L115-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/masuk/buka-kembali/page.tsx");
      c.expect(/<h1 className="pin-mh1">\{s\("buka_kembali\.judul"\)\}<\/h1>/.test(hal), "the page's h1 carries pin-mh1, the sign-in pages' heading style");
      return c.verdict("reads the source of /masuk/buka-kembali: its h1 is styled as the page's heading (pin-mh1); no word changes");
    },
  },
  {
    id: "L116-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const KUNCI: Array<[string, string]> = [["PINTAR menjaga akun Anda sesuai komputer yang Anda pakai.", "PINTAR looks after your account to suit the computer you use."]];
      c.expect(kata("perangkat.lede.dari_akun", "id") === KUNCI[0][0] && kata("perangkat.lede.dari_akun", "en") === KUNCI[0][1],
        `perangkat.lede.dari_akun says Daisy's words: «${kata("perangkat.lede.dari_akun", "id")}» / «${kata("perangkat.lede.dari_akun", "en")}»`);
      const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
        "(async () => {" +
        '  const { createElement: h } = await import("react");' +
        '  const { renderToStaticMarkup } = await import("react-dom/server");' +
        '  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime.js");' +
        '  const m = await import("file://" + process.cwd() + "/src/components/sesi/PilihPerangkat.tsx");' +
        "  const P = m.default?.default ?? m.default;" +
        "  const r = { refresh() {}, push() {}, replace() {}, back() {}, forward() {}, prefetch() {} };" +
        "  const k = (tujuan) => renderToStaticMarkup(h(AppRouterContext.Provider, { value: r }, h(P, { locale: 'id', awal: 'SHARED', tujuan })));" +
        "  process.stdout.write(JSON.stringify([k('/akun'), k('/')]));" +
        "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], { cwd: repoRoot, encoding: "utf8" });
      let html: string[] = [];
      try { html = JSON.parse(anak.stdout); } catch { /* reported below */ }
      if (c.expect(anak.status === 0 && html.length === 2, `PilihPerangkat could not be rendered: ${(anak.stderr || "").split("\n").slice(0, 3).join(" ")}`)) {
        const [dariAkun, pertama] = html;
        c.expect(dariAkun.includes(kata("perangkat.lede.dari_akun", "id")) && !dariAkun.includes("nanti di Akun saya"),
          "from «Akun saya»: the first sentence alone, never «ubah nanti di Akun saya»");
        c.expect(pertama.includes(kata("perangkat.lede", "id")), "the first-time question keeps perangkat.lede");
      }
      return c.verdict("reads the copy table and the rendered output of PilihPerangkat for both arrivals: from «Akun saya» the first sentence alone; the first-time question the whole lede");
    },
  },
  {
    id: "L160-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const layar = baca(repoRoot, "src/components/masuk/LayarMasuk.tsx");
      const kartu = layar.slice(layar.indexOf("async function masukKartu("), layar.indexOf("// ─", layar.indexOf("async function masukKartu(")) > 0
        ? layar.indexOf("// ─", layar.indexOf("async function masukKartu(")) : layar.indexOf("if (layar.k === \"terkirim\")"));
      const bersih = kartu.indexOf("pinRef.current.value = \"\"");
      const fokus = kartu.lastIndexOf("pindahFokus(\"kartu\")");
      c.expect(bersih > 0 && fokus > bersih, `the PIN is cleared (${bersih}) before the focus moves to the card number (${fokus})`);
      c.expect((kartu.match(/pindahFokus\(/g) ?? []).length === 1 && !/if \([^)]*gagal[^)]*\)\s*\{?\s*pinRef/.test(kartu),
        "one branch: every refusal clears the PIN and focuses the card number");
      c.expect(/<KolomRahasia[\s\S]{0,400}ref=\{pinRef\}[\s\S]{0,200}id="pin"|<KolomRahasia[\s\S]{0,400}id="pin"[\s\S]{0,400}ref=\{pinRef\}/.test(layar),
        "the card PIN field carries pinRef");
      c.expect(!/pinRef\.current\??\.focus\(/.test(layar), "the PIN is never focused on the card path");
      c.expect(/setSelectionRange\(/.test(layar) && /fokus\.ke === "kartu"/.test(layar), "the card number is focused with the caret at its end");
      return c.verdict("reads the source of LayarMasuk: a refused class card clears the PIN on every refusal before the focus moves to the card number, caret at its end; the PIN is never focused");
    },
  },
];

export const arbMasukAppTests: SelfTest[] = [
  {
    id: "L113-A01",
    requires: ["app", "network", "db"],
    run: async (ctx) => {
      const c = new Checks();
      const id = (k: string) => t(k as HleEvent, "learner", { locale: "id" });
      const pc = new Komputer(ctx.appUrl!, ipUji());
      const m = await pc.jsonDari("/masuk/password", { form: { identitas: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" } });
      if (!c.expect(m.status === 200, `the email learner could not sign in (${m.status})`)) return c.verdict("");
      // the first page load records this browser and asks «Komputer siapa ini?» (BOB29-A01's order), then the answer
      const tanya = await pc.halaman("/belajar");
      c.expect(tanya.status === 307 && /\/perangkat\?lanjut=/.test(tanya.headers.get("location") ?? ""), `an email learner's unknown browser is asked first (${tanya.status} ${tanya.headers.get("location")})`);
      const pilih = await pc.jsonDari("/api/sesi/perangkat", { form: { mode: "PERSONAL" } });
      c.expect(pilih.status === 200 && pilih.body?.mode === "PERSONAL", `declaring the computer → ${pilih.status} ${JSON.stringify(pilih.body)}`);
      const belajar = await (await pc.halaman("/belajar")).text();
      c.expect(/<a [^>]*href="\/akun"[^>]*>/.test(belajar) && belajar.includes(id("sesi.akun")), "the learner's strip on /belajar has no link to «Akun saya»");
      const r = await pc.halaman("/akun");
      const akun = await r.text();
      c.expect(r.status === 200 && akun.includes(id("akun.perangkat.judul")) && akun.includes(id("akun.perangkat.PERSONAL"))
        && akun.includes('href="/perangkat?lanjut=%2Fakun"'), `an email learner's /akun → ${r.status}, «Komputer ini» with its change link not shown`);

      const kartu = new Komputer(ctx.appUrl!, ipUji());
      const k = await kartu.jsonDari("/masuk/kartu", { form: { kartu: "7001", pin: "2468" } });
      if (!c.expect(k.status === 200, `card 7001 could not sign in (${k.status})`)) return c.verdict("");
      const rk = await kartu.halaman("/akun");
      const ak = await rk.text();
      c.expect(rk.status === 200 && !ak.includes(id("akun.perangkat.judul")) && !ak.includes("/perangkat?lanjut"), `a class card's /akun → ${rk.status}, and shows «Komputer ini»`);
      c.expect(/<a [^>]*href="\/akun"[^>]*>/.test(ak), "a class card's strip has no link to «Akun saya»");
      return c.verdict("over the running app: an email learner who declared a personal computer finds «Akun saya» in the strip, and /akun shows «Komputer ini» with the link to change it; a class card's /akun does not show the block");
    },
  },
];
