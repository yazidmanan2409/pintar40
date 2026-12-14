/**
 * AR-79 · W1 L3 for the files Sharon named (W1 call-site review, condition 4): TARGETED RENDER TESTS WITH `$` VALUES, on
 * synthetic values only (nothing real, nothing from staging or production). A person-typed value that holds «$&», «$'»,
 * «$`», «$$» and a «{x}» is drawn exactly as typed, in Indonesian and in English, and no sentence shows the word «undefined»
 * or an unfilled gap of its own:
 *
 *   W1-X01  AkunPlatform: the new-credential line and its link (a class-card person and a staff person), the «already
 *           suspended / closed since {tanggal}» refusal, and the refusal without a date
 *   W1-X02  KartuUlang: the locked learner's neutral line names the typed name as typed
 *   W1-X03  CariTunggu: the count line, both of its sentences
 *
 * UNEXERCISED by a render, with the reason, listed in docs of the unit's record: FormAktivasi's class-selection lines
 * (`aktivasi.kelas.banyak.*`, the staff row) are drawn only after client state (a class chosen, a list read), and FormCabut's
 * button and FormTerbitUlang's preview only inside an open confirmation; their values are counts, a certificate number and
 * percentages, not typed words, and `isi` itself is exercised with the whole `$` family by W1-I01.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

const TYPED = "Ab$&c $' $` $$ {x}";
const GALAT = (h: string) => h.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

type Kasus = { komponen: string; props: Record<string, unknown>; sp?: string };

function gambar(repoRoot: string, kasus: Kasus[]): { html: string[]; galat: string } {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    '  const dari = (f) => import("file://" + process.cwd() + f);' +
    "  const mod = {};" +
    '  for (const [n, f] of [["AkunPlatform", "/src/components/keamanan/AkunPlatform.tsx"], ["KartuUlang", "/src/components/aktivasi/KartuUlang.tsx"], ["CariTunggu", "/src/components/aktivasi/CariTunggu.tsx"]]) {' +
    "    const m = await dari(f); mod[n] = m.default?.default ?? m.default;" +
    "  }" +
    '  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime.js");' +
    "  const r = { refresh() {}, push() {}, replace() {}, back() {}, forward() {}, prefetch() {} };" +
    '  const { readFileSync } = await import("node:fs");' +
    '  const { SearchParamsContext, PathnameContext } = await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js");' +
    '  const out = JSON.parse(readFileSync(0, "utf8")).map((k) => renderToStaticMarkup(h(AppRouterContext.Provider, { value: r }, h(SearchParamsContext.Provider, { value: new URLSearchParams(k.sp ?? "") }, h(PathnameContext.Provider, { value: "/aktivasi" }, h(mod[k.komponen], k.props))))));' +
    "  process.stdout.write(JSON.stringify(out));" +
    "})().catch((e) => { process.stderr.write(String(e && e.stack || e)); process.exit(1); });"], {
    cwd: repoRoot, encoding: "utf8", maxBuffer: 1 << 26, input: JSON.stringify(kasus),
    env: { ...process.env, NEXT_PUBLIC_APP_URL: "https://app.contoh.sch.id" },
  });
  let html: string[] = [];
  try { html = JSON.parse(anak.stdout); } catch { /* reported by the caller */ }
  return { html, galat: anak.status === 0 && html.length === kasus.length ? "" : (anak.stderr || "no output").split("\n").slice(0, 4).join(" ") };
}

/** every gap-looking token left in the text must be the typed «{x}» itself; and the word «undefined» is nowhere */
function salahKalimat(html: string): string[] {
  const teks = GALAT(html);
  const out: string[] = [];
  if (/undefined/.test(teks)) out.push("the word «undefined» is drawn");
  const sisa = [...teks.matchAll(/\{[a-z_0-9]+\}/g)].map((m) => m[0]).filter((x) => x !== "{x}");
  if (sisa.length) out.push(`an unfilled gap is drawn: ${sisa.join(" ")}`);
  return out;
}

const akun = (o: Record<string, unknown>) => ({ person_id: "p1", nama: TYPED, pintar_id: "PID-1", anonim: false, kartu: false, tangguh: null, ...o });
const dasar = { pid: "", antrean: [], apa: undefined, kode: null as string | null };

export const w1RenderTests: SelfTest[] = [
  {
    id: "W1-X01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus: Kasus[] = [];
      const nama: string[] = [];
      for (const locale of ["id", "en"]) {
        kasus.push({ komponen: "AkunPlatform", props: { ...dasar, locale, akun: akun({ kartu: false }), hasil: "ok", apa: "aktif" } }); nama.push(`${locale} staff credential`);
        kasus.push({ komponen: "AkunPlatform", props: { ...dasar, locale, akun: akun({ kartu: true }), hasil: "ok", apa: "buka" } }); nama.push(`${locale} class-card credential and link`);
        kasus.push({ komponen: "AkunPlatform", props: { ...dasar, locale, akun: akun({ tangguh: { kategori: "SUSPENDED", sejak: "2026-11-03T02:00:00Z", catatan: null } }), hasil: "gagal", kode: "ACCOUNT_ALREADY_SUSPENDED" } }); nama.push(`${locale} already suspended since`);
        kasus.push({ komponen: "AkunPlatform", props: { ...dasar, locale, akun: akun({ tangguh: { kategori: "CLOSED_AT_REQUEST", sejak: "2026-11-03T02:00:00Z", catatan: null } }), hasil: "gagal", kode: "ACCOUNT_ALREADY_SUSPENDED" } }); nama.push(`${locale} already closed since`);
        kasus.push({ komponen: "AkunPlatform", props: { ...dasar, locale, akun: akun({}), hasil: "gagal", kode: "ACCOUNT_FAILED" } }); nama.push(`${locale} refusal without a date`);
      }
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        for (const s of salahKalimat(h)) c.expect(false, `${nama[i]}: ${s}`);
      });
      // the typed name appears exactly as typed where the sentence places it
      for (const i of [0, 1, 5, 6]) c.expect(GALAT(html[i]).includes(TYPED), `${nama[i]}: the typed name is not drawn as typed`);
      c.expect(!GALAT(html[4]).includes(" sejak ") && !GALAT(html[9]).includes(" since "), "a refusal without a date keeps no «since» lead-in");
      c.expect(/2026|3 Nov|Nov/.test(GALAT(html[2])) && /2026|3 Nov|Nov/.test(GALAT(html[7])), "the refusals with a date carry it");
      return c.verdict(`${kasus.length} renders in Indonesian and English: the typed name is drawn as typed, no «undefined», no unfilled gap`);
    },
  },
  {
    id: "W1-X02",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus: Kasus[] = ["id", "en"].map((locale) => ({ sp: "cari_kartu=Ab", komponen: "KartuUlang", props: { locale, ada: true, dicari: "", pemegang: [{ person_id: "p1", display_name: TYPED, institutional_id: "INS-1", card_last4: "1234", terkunci: true }] } }));
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        c.expect(/data-kartu-terkunci="ya"/.test(h), `${i === 0 ? "id" : "en"}: the locked learner's line is drawn`);
        c.expect(GALAT(h).includes(TYPED), `${i === 0 ? "id" : "en"}: the typed name is not drawn as typed`);
        for (const s of salahKalimat(h)) c.expect(false, `${i === 0 ? "id" : "en"}: ${s}`);
      });
      return c.verdict("the locked learner's neutral line names the typed name as typed, in both languages");
    },
  },
  {
    id: "W1-X03",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus: Kasus[] = [];
      for (const locale of ["id", "en"]) for (const dicari of ["", TYPED]) kasus.push({ komponen: "CariTunggu", props: { locale, total: 1234, dicari } });
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        c.expect(/1[.,]?234/.test(GALAT(h)), `case ${i}: the count is drawn`);
        for (const s of salahKalimat(h)) c.expect(false, `case ${i}: ${s}`);
      });
      return c.verdict("the count line, with and without a typed search, in both languages: the count is drawn, no «undefined», no unfilled gap");
    },
  },
];
