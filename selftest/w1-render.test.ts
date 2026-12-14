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
 *   W1-X04  FormAktivasi: the several-classes lines (chosen count, «not included», the button) with the chosen classes seeded,
 *           and both waiting-staff lines with a typed date and a typed name
 *   W1-X05  FormCabut: the open confirmation's button, which names the certificate number as typed
 *   W1-X06  FormTerbitUlang: the recalculated-result line (two percentages and a state), and its absence
 *
 * Client state that no click has set (the open confirmation, the chosen classes) is seeded for the case: the harness hands the
 * first state of that kind the component asks for its value. What stays UNEXERCISED by a render is the pure functions of
 * pengerjaan-kontrak and siklus (their callers' renders do not reach them with a typed value); the reason is in the unit's record.
 */
import { spawnSync } from "node:child_process";
import { Checks, type SelfTest } from "./lib";

const TYPED = "Ab$&c $' $` $$ {x}";
const GALAT = (h: string) => h.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

type Kasus = { komponen: string; props: Record<string, unknown>; sp?: string; benih?: "cabut" | "banyak" };

function gambar(repoRoot: string, kasus: Kasus[]): { html: string[]; galat: string } {
  const anak = spawnSync(process.execPath, ["--import", "tsx", "-e",
    "(async () => {" +
    // a piece of client state that no click has set yet (an open confirmation, the chosen classes) is seeded for the case: the
    // first state of that kind a component asks for is given the value; this is set up before anything imports react
    '  const { createRequire } = await import("node:module");' +
    '  const rq = createRequire(process.cwd() + "/package.json");' +
    // the server-action modules a client form imports are marked `server-only`, which throws outside a server build; the forms only
    // hand them to a <form action>, and nothing here calls one
    '  rq.cache[rq.resolve("server-only")] = { id: "server-only", exports: {}, loaded: true };' +
    '  const R = rq("react");' +
    "  const asli = R.useState; let benih = null;" +
    "  R.useState = (init) => { const v = typeof init === \"function\" ? init() : init; const o = benih ? benih(v) : undefined; return o !== undefined ? [o, () => {}] : asli(init); };" +
    '  const { createElement: h } = await import("react");' +
    '  const { renderToStaticMarkup } = await import("react-dom/server");' +
    '  const dari = (f) => import("file://" + process.cwd() + f);' +
    "  const mod = {};" +
    '  for (const [n, f] of [["AkunPlatform", "/src/components/keamanan/AkunPlatform.tsx"], ["KartuUlang", "/src/components/aktivasi/KartuUlang.tsx"], ["CariTunggu", "/src/components/aktivasi/CariTunggu.tsx"], ["FormAktivasi", "/src/components/aktivasi/FormAktivasi.tsx"], ["FormCabut", "/src/components/sertifikat/FormCabut.tsx"], ["FormTerbitUlang", "/src/components/sertifikat/FormTerbitUlang.tsx"]]) {' +
    "    const m = await dari(f); mod[n] = m.default?.default ?? m.default;" +
    "  }" +
    '  const { AppRouterContext } = await import("next/dist/shared/lib/app-router-context.shared-runtime.js");' +
    "  const r = { refresh() {}, push() {}, replace() {}, back() {}, forward() {}, prefetch() {} };" +
    '  const { readFileSync } = await import("node:fs");' +
    '  const { SearchParamsContext, PathnameContext } = await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js");' +
    '  const out = JSON.parse(readFileSync(0, "utf8")).map((k) => { benih = k.benih === "cabut" ? (v) => (v === false ? true : undefined) : k.benih === "banyak" ? (v) => (v instanceof Set ? new Set((k.props.kelas || []).map((x) => x.id)) : undefined) : null; return renderToStaticMarkup(h(AppRouterContext.Provider, { value: r }, h(SearchParamsContext.Provider, { value: new URLSearchParams(k.sp ?? "") }, h(PathnameContext.Provider, { value: "/aktivasi" }, h(mod[k.komponen], k.props)))));});' +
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
  {
    id: "W1-X04",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const orang = [{ person_id: "p1", display_name: TYPED, institutional_id: "INS-1", institution_id: "i1", boleh_kartu: true }, { person_id: "p2", display_name: TYPED, institutional_id: "INS-2", institution_id: "i1", boleh_kartu: true }];
      const kelas = [{ id: "k1", label: "7A", jumlah: 12, dikecualikan: { AKUN: 2, STAF: 1, PENDATAAN: 3 } }, { id: "k2", label: "7B", jumlah: 20, dikecualikan: { AKUN: 1 } }];
      const kasus: Kasus[] = [];
      const nama: string[] = [];
      for (const locale of ["id", "en"]) {
        kasus.push({ komponen: "FormAktivasi", benih: "banyak", props: { locale, orang, adminSistem: false, kelas, stafMenunggu: { p1: { keadaan: "BERAKHIR", tanggal: TYPED }, p2: { keadaan: "TANPA_PERAN", tanggal: TYPED } } } }); nama.push(`${locale} several classes chosen, staff waiting`);
      }
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        const teks = GALAT(h);
        for (const x of salahKalimat(h)) c.expect(false, `${nama[i]}: ${x}`);
        c.expect(/data-akt-banyak-jumlah="">[^<]*32[^<]*2/.test(teks), `${nama[i]}: the chosen count line carries 32 learners and 2 classes`);
        c.expect(/(Tidak termasuk|Not included): 3 [^<]*, 1 [^<]*3 /.test(teks.replace(/\s+/g, " ")), `${nama[i]}: the «not included» line is drawn with its three counts, in the order account, staff, data`);
        c.expect((teks.match(/32/g) ?? []).length >= 2, `${nama[i]}: the count of 32 learners is in the count line and in the button`);
        c.expect(teks.includes(`data-staf="BERAKHIR"`) && teks.includes(`data-staf="TANPA_PERAN"`), `${nama[i]}: both waiting-staff lines are drawn`);
        c.expect((teks.split(TYPED).length - 1) >= 3, `${nama[i]}: the typed date and the typed name are drawn as typed, in the staff lines`);
      });
      return c.verdict(`${kasus.length} renders in Indonesian and English: the several-classes lines (chosen count, not-included list, button) and both waiting-staff lines draw the typed values as typed, no «undefined», no unfilled gap`);
    },
  },
  {
    id: "W1-X05",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const kasus: Kasus[] = ["id", "en"].map((locale) => ({ komponen: "FormCabut", benih: "cabut" as const, props: { locale, id: "s1", nomor: TYPED } }));
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        const l = i === 0 ? "id" : "en";
        c.expect(/data-konfirmasi-cabut/.test(h), `${l}: the open confirmation is drawn`);
        c.expect(GALAT(h).includes(l === "id" ? `Cabut sertifikat ${TYPED}` : `Revoke certificate ${TYPED}`), `${l}: the act's button names the certificate number as typed`);
        for (const x of salahKalimat(h)) c.expect(false, `${l}: ${x}`);
      });
      return c.verdict("the open revocation confirmation's button names the certificate number as typed, in both languages");
    },
  },
  {
    id: "W1-X06",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const pratinjau = (keadaan: string | null) => ({ status: "ISSUED", nomor: "N-1", berubah: true, nama_tercetak: TYPED, nama_kini: "Zz", sekolah_tercetak: "S1", sekolah_kini: "S1", kursus_tercetak: "K1", kursus_kini: "K1", pengganti: null, dihitung_ulang: keadaan ? { asli: 0.8, baru: 0.65, keadaan } : null });
      const kasus: Kasus[] = [];
      const nama: string[] = [];
      for (const locale of ["id", "en"]) for (const k of ["DITINJAU", "DIKONFIRMASI", null]) { kasus.push({ komponen: "FormTerbitUlang", props: { locale, id: "s1", pratinjau: pratinjau(k) } }); nama.push(`${locale} ${k ?? "not recalculated"}`); }
      const { html, galat } = gambar(repoRoot, kasus);
      if (!c.expect(galat === "", `the cases could not be rendered: ${galat}`)) return c.verdict("");
      html.forEach((h, i) => {
        const teks = GALAT(h);
        for (const x of salahKalimat(h)) c.expect(false, `${nama[i]}: ${x}`);
        const ada = /data-dihitung-ulang/.test(h);
        c.expect(ada === (i % 3 !== 2), `${nama[i]}: the recalculated line is drawn exactly when the result was recalculated`);
        if (ada) c.expect(/80/.test(teks) && /65/.test(teks), `${nama[i]}: both percentages are drawn in the line`);
        c.expect(teks.includes(TYPED), `${nama[i]}: the typed name stands in the comparison as typed`);
      });
      return c.verdict(`${kasus.length} renders in both languages: the recalculated-result line fills its two percentages and its state, and is absent when the result was not recalculated`);
    },
  },
];
