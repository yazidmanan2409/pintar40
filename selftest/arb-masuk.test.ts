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
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type HleEvent } from "../src/lib/hle";
import { Checks, type SelfTest } from "./lib";

const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1").replace(/\{\s*\}/g, "{}");
const baca = (root: string, f: string) => buang(readFileSync(join(root, f), "utf8"));

const kata = (k: string, locale: "id" | "en") => t(k as HleEvent, "staff", { locale });

export const arbMasukTests: SelfTest[] = [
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
