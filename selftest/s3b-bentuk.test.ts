/**
 * AR-79 · S3b · THE TWO CERTIFICATE FORMS ON THE SHARED FORM WRAPPER (spec docs/post-4.1/S3B-SPEC.md row 9, S3B-U07; Sharon's design ruling S3B-FORMS-DESIGN-RULING @ 46452de93, proposal (a): FormAksi also takes a URL
 * action, a NATIVE form post, used only by FormTerbitUlang). Committed RED on main where the forms are not on the wrapper; what main already does (the fields and limits, the confirmation, the origin check) is held.
 *
 *   S3B-U07  FormCabut and FormTerbitUlang are drawn through FormAksi and TeksAksi; the URL action's users are exactly FormTerbitUlang and its address is a relative /api/ constant; the same method and target and the same
 *            two fields and limits (500; 10 to 300), no field in an action address; noValidate; a refusal about the reason is said by the field (announced, the field marked); the two-step confirmation is kept (the first state holds
 *            no submit); the redirect carries a code and the field NAME «alasan» from a closed map, never a request value; the typed reason is kept by SimpanIsian for each form whenever the panel is drawn
 *   S3B-U07o a post to /api/sertifikat/ganti from a foreign origin is refused before anything is read (app)
 */
import { readFileSync, readdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { randomBytes } from "node:crypto";
import { render } from "./s3b-blok05.test";
import { masuk, dunia, bersihkan, muat, type Dunia } from "./a1-layar.test";
import type { Komputer } from "./bob29.test";

const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const kode = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
const CABUT = "src/components/sertifikat/FormCabut.tsx", GANTI = "src/components/sertifikat/FormTerbitUlang.tsx", PEMAKAI_URL = ["src/components/sertifikat/FormTerbitUlang.tsx"];
const UUID = "0b1c2d3e-4f50-4a61-8b72-93a4b5c6d7e8";
const PRATINJAU = { status: "ISSUED", nomor: "X/1", berubah: true, nama_tercetak: "A", nama_kini: "B", sekolah_tercetak: "S", sekolah_kini: "S", kursus_tercetak: "K", kursus_kini: "K", pengganti: null, dihitung_ulang: null };

/** FormCabut imports a server action (server-only), which a plain child process cannot load: the form is rendered from a copy of its own source whose one import of the action is replaced by a no-op of the same name */
function renderTanpaAksi(root: string, rel: string, kasus: Array<Record<string, unknown>>): string[] | string {
  const salinan = rel.replace(/\.tsx$/, ".s3b-uji.tsx");
  try {
    writeFileSync(join(root, salinan), readFileSync(join(root, rel), "utf8").replace(/import \{ cabutSertifikatAksi \} from "@\/app\/konfigurasi\/sertifikat\/actions";/, "const cabutSertifikatAksi = async () => {};"));
    return render(root, salinan, kasus);
  } finally { rmSync(join(root, salinan), { force: true }); }
}

/** the source of the two forms: on the wrapper, and what the URL variant's users are */
export function periksaBungkus(src: Record<string, string>): string[] {
  const m: string[] = [];
  for (const f of [CABUT, GANTI]) {
    const k = kode(src[f] ?? "");
    if (!/from "@\/components\/bentuk\/FormAksi"/.test(k) || !/<FormAksi\b/.test(k)) m.push(`source: S3B-U07: ${f} is not drawn through FormAksi`);
    if (!/\bTeksAksi\b/.test(k)) m.push(`source: S3B-U07: ${f} does not draw its reason through TeksAksi`);
  }
  const pemakai = Object.entries(src).filter(([f, s]) => /<FormAksi\b[^>]*\baksi=\{\{\s*url:/.test(kode(s)) && !f.endsWith("FormAksi.tsx")).map(([f]) => f).sort();
  if (JSON.stringify(pemakai) !== JSON.stringify(PEMAKAI_URL)) m.push(`source: S3B-U07: the users of the URL action are [${pemakai.join(", ")}], not exactly FormTerbitUlang`);
  const url = /aksi=\{\{\s*url:\s*"([^"]*)"/.exec(kode(src[GANTI] ?? ""))?.[1];
  if (url !== "/api/sertifikat/ganti") m.push(`source: S3B-U07: the URL action is «${url ?? "none"}», not the constant /api/sertifikat/ganti`);
  return m;
}
/** the rendered forms: method, target, fields, limits, no field in the address, noValidate, the first state holds no submit */
export function periksaBentuk(cabut: string, ganti: string): string[] {
  const m: string[] = [];
  const tag = (h: string, re: RegExp) => re.exec(h)?.[0] ?? "";
  const alasanC = tag(cabut, /<textarea[^>]*name="alasan"[^>]*>/), alasanG = tag(ganti, /<textarea[^>]*name="alasan"[^>]*>/);
  if (!/\brequired\b/.test(alasanC) || !/maxLength="500"/i.test(alasanC) || /minLength/i.test(alasanC)) m.push("form: S3B-U07: FormCabut's reason is not required, at most 500 characters and with no minimum");
  if (!/\brequired\b/.test(alasanG) || !/minLength="10"/i.test(alasanG) || !/maxLength="300"/i.test(alasanG)) m.push("form: S3B-U07: FormTerbitUlang's reason is not required, 10 to 300 characters");
  const formG = tag(ganti, /<form\b[^>]*>/), formC = tag(cabut, /<form\b[^>]*>/);
  if (!/method="post"/i.test(formG) || !/action="\/api\/sertifikat\/ganti"/.test(formG)) m.push(`form: S3B-U07: FormTerbitUlang's method and target changed: ${formG}`);
  if (/action="[^"]*[?=]/.test(formG)) m.push("form: S3B-U07: a field is in the action address");
  for (const [n, f] of [["FormCabut", formC], ["FormTerbitUlang", formG]] as const) if (!/noValidate/i.test(f)) m.push(`form: S3B-U07: ${n} is not noValidate (the server says the refusal by the field)`);
  for (const [n, h] of [["FormCabut", cabut], ["FormTerbitUlang", ganti]] as const) {
    const hidden = [...h.matchAll(/<input[^>]*type="hidden"[^>]*>/g)].map((x) => /name="([^"]+)"/.exec(x[0])?.[1]).filter(Boolean);
    if (JSON.stringify(hidden) !== JSON.stringify(["sertifikat"])) m.push(`form: S3B-U07: ${n} posts [${hidden.join(", ")}], not exactly the hidden certificate id`);
  }
  if (/type="submit"/.test(cabut) || /type="submit"/.test(tag(cabut, /<button[^>]*pin-bahaya[^>]*>/))) m.push("form: S3B-U07: FormCabut's first state holds a submit: the first press would post");
  return m;
}
/** a refusal about the reason is said by the field */
export function periksaGalatBidang(h: string, awalan: string, kalimat: string): string[] {
  const m: string[] = [];
  const area = /<textarea[^>]*name="alasan"[^>]*>/.exec(h)?.[0] ?? "";
  if (!/aria-invalid="true"/.test(area)) m.push(`form: S3B-U07: ${awalan}: the reason field is not marked invalid`);
  if (!new RegExp(`aria-describedby="[^"]*${awalan}-alasan-galat`).test(area)) m.push(`form: S3B-U07: ${awalan}: the reason field is not described by its refusal line`);
  if (!new RegExp(`id="${awalan}-alasan-galat"`).test(h) || !h.includes(kalimat)) m.push(`form: S3B-U07: ${awalan}: the refusal line is not drawn by the field`);
  return m;
}
/** the redirect carries a code and the field NAME from a closed map, never a request value */
export function periksaPengalihan(nama: string, src: string): string[] {
  const k = kode(src);
  const m: string[] = [];
  if (!/\bBIDANG\b|\bbidangDariKode\b/.test(k)) m.push(`source: S3B-U07: ${nama}: the field name in the redirect does not come from a closed map`);
  if (/\.set\("alasan"|\.set\('alasan'|alasan=\$\{|\+\s*alasan\b/.test(k)) m.push(`source: S3B-U07: ${nama}: the typed reason is put in the redirect`);
  if (/q\.set\("bidang",\s*(?!BIDANG|bidang\b|\s)/.test(k)) m.push(`source: S3B-U07: ${nama}: the field name in the redirect is not from the closed map`);
  return m;
}
/** SimpanIsian is mounted for each form whenever the panel is drawn, not only while a form is on offer */
export function periksaSimpan(page: string): string[] {
  const k = kode(page);
  const m: string[] = [];
  const awal = k.indexOf('<section className="pin-sec" id="cabut"'), kondisi = k.indexOf('dipilih.status === "ISSUED" ?', awal);
  for (const f of ["cabut", "ganti"]) {
    const i = k.search(new RegExp(`<SimpanIsian\\b[^>]*form=\\{\`${f}-\\$\\{dipilih\\.id\\}\`\\}`));
    if (i < 0) m.push(`source: S3B-U07: the page does not mount SimpanIsian for the ${f} form`);
    else if (awal >= 0 && kondisi >= 0 && !(i > awal && i < kondisi)) m.push(`source: S3B-U07: SimpanIsian for the ${f} form is mounted only inside a state of the panel, so a typed reason can stay after a success`);
  }
  return m;
}

export const s3bBentukTests: SelfTest[] = [
  {
    id: "S3B-U07", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const src: Record<string, string> = {};
      const jalan = (d: string) => { for (const e of readdirSync(join(repoRoot, d), { withFileTypes: true })) { const r = `${d}/${e.name}`; if (e.isDirectory()) jalan(r); else if (/\.tsx?$/.test(e.name)) src[r] = readFileSync(join(repoRoot, r), "utf8"); } };
      jalan("src/components"); jalan("src/app/konfigurasi");
      for (const g of periksaBungkus(src)) c.expect(false, g);
      const c1 = renderTanpaAksi(repoRoot, CABUT, [{ locale: "id", id: UUID, nomor: "X/1" }, { locale: "id", id: UUID, nomor: "X/1", hasil: { bidang: "alasan", kalimat: "Alasan wajib diisi (uji)." } }]);
      const g1 = render(repoRoot, GANTI, [{ locale: "id", id: UUID, pratinjau: PRATINJAU }, { locale: "id", id: UUID, pratinjau: PRATINJAU, hasil: { bidang: "alasan", kalimat: "Alasan 10 sampai 300 huruf (uji)." } }]);
      if (c.expect(Array.isArray(c1) && Array.isArray(g1), `${String(c1)} ${String(g1)}`)) {
        for (const g of periksaBentuk((c1 as string[])[0]!, (g1 as string[])[0]!)) c.expect(false, g);
        for (const g of periksaGalatBidang((c1 as string[])[1]!, "cabut", "Alasan wajib diisi (uji).")) c.expect(false, g);
        for (const g of periksaGalatBidang((g1 as string[])[1]!, "ganti", "Alasan 10 sampai 300 huruf (uji).")) c.expect(false, g);
        // plants on the rendered-form checker
        const [pc, pg] = [(c1 as string[])[0]!, (g1 as string[])[0]!];
        tolak(c, "a limit changed (300 to 400)", periksaBentuk(pc, pg.replace('maxLength="300"', 'maxLength="400"')), /10 to 300/);
        tolak(c, "the minimum dropped", periksaBentuk(pc, pg.replace(' minLength="10"', "")), /10 to 300/);
        tolak(c, "a field in the address", periksaBentuk(pc, pg.replace('action="/api/sertifikat/ganti"', 'action="/api/sertifikat/ganti?alasan=x"')), /field is in the action address/);
        tolak(c, "the method changed", periksaBentuk(pc, pg.replace('method="post"', 'method="get"')), /method and target changed/);
        tolak(c, "a new hidden field", periksaBentuk(pc, pg.replace('<input type="hidden"', '<input type="hidden" name="x" value="1"/><input type="hidden"')), /not exactly the hidden certificate id/);
        tolak(c, "the first press posts (a submit in the first state)", periksaBentuk(pc.replace('type="button"', 'type="submit"'), pg), /first state holds a submit/);
        tolak(c, "the form not noValidate", periksaBentuk(pc.replace(/ noValidate=""/, ""), pg), /not noValidate/);
        tolak(c, "the refusal not by the field", periksaGalatBidang((c1 as string[])[0]!, "cabut", "Alasan wajib diisi (uji)."), /not marked invalid/);
      }
      // the redirect, the closed map, the kept reason
      for (const [n, f] of [["actions.ts", "src/app/konfigurasi/sertifikat/actions.ts"], ["ganti/route.ts", "src/app/api/sertifikat/ganti/route.ts"]] as const) for (const g of periksaPengalihan(n, baca(repoRoot, f))) c.expect(false, g);
      tolak(c, "the typed reason put in the redirect", periksaPengalihan("x", 'const BIDANG = {}; q.set("alasan", alasan);'), /typed reason is put in the redirect/);
      tolak(c, "the field name from a request value", periksaPengalihan("x", 'const BIDANG = {}; q.set("bidang", String(fd.get("bidang")));'), /not from the closed map/);
      for (const g of periksaSimpan(baca(repoRoot, "src/app/konfigurasi/sertifikat/page.tsx"))) c.expect(false, g);
      tolak(c, "SimpanIsian only inside the ISSUED state", periksaSimpan('<section className="pin-sec" id="cabut" x>{dipilih.status === "ISSUED" ? (<><SimpanIsian form={`cabut-${dipilih.id}`} ditolak={false} pemilik="p" /><SimpanIsian form={`ganti-${dipilih.id}`} ditolak={false} pemilik="p" /></>) : null}</section>'), /only inside a state of the panel/);
      tolak(c, "no SimpanIsian", periksaSimpan('<section className="pin-sec" id="cabut" x>{dipilih.status === "ISSUED" ? (<p/>) : null}</section>'), /does not mount SimpanIsian/);
      tolak(c, "the forms not on the wrapper", periksaBungkus({ ...src, [CABUT]: "export default function F() { return <form />; }" }), /not drawn through FormAksi/);
      tolak(c, "a second user of the URL action", periksaBungkus({ ...src, "src/components/x/Y.tsx": '<FormAksi aksi={{ url: "/api/x" }} awalan="y">z</FormAksi>' }), /not exactly FormTerbitUlang/);
      return c.verdict("the two certificate forms of Konfigurasi · Sertifikat, drawn through the shared FormAksi and TeksAksi (the URL action's users are exactly FormTerbitUlang, its address the constant /api/sertifikat/ganti, a native post), keep their method and target and the same two fields and limits (the reason required, at most 500 for FormCabut, 10 to 300 for FormTerbitUlang; only the hidden certificate id besides; no field in the address; noValidate), say a refusal about the reason by the field (the field marked invalid, described by its line), hold no submit in the first state of FormCabut (the first press does not post), carry in the redirect a code and the field name from a closed map and never the typed reason, and mount SimpanIsian for each form whenever the panel is drawn (the kept reason is read and removed after a success); plants are each red");
    },
  },
  {
    // Sharon's condition 1: the route's own same-origin check stays untouched and is planted: a post from a foreign origin is refused before anything is read
    id: "S3B-U07o", requires: ["app", "network"],
    run: async (ctx) => {
      const c = new Checks();
      const tag = randomBytes(3).toString("hex");
      muat(ctx.repoRoot);
      const d0 = dunia(tag);
      if (!c.expect(typeof d0 !== "string", String(d0))) return c.verdict("");
      const d = d0 as Dunia;
      try {
        // the school's administrator, signed in (an anonymous post is a 401 before the route: the foreign origin must be refused by the route's own check, not by the door)
        const admin0 = await masuk(ctx.appUrl!, { identitas: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" }, `MENGELOLA:${d.inst}`);
        if (!c.expect(typeof admin0 !== "string", String(admin0))) return c.verdict("");
        const admin = admin0 as Komputer;
        const kirim = async (asal: string) => {
          const r = await fetch(`${ctx.appUrl}/api/sertifikat/ganti`, {
            method: "POST", redirect: "manual",
            headers: { "content-type": "application/x-www-form-urlencoded", origin: asal, referer: `${asal}/konfigurasi/sertifikat`, cookie: [...admin.kue].map(([k, v]) => `${k}=${v}`).join("; ") },
            body: new URLSearchParams({ sertifikat: UUID, alasan: "uji asal asing yang cukup panjang" }).toString(),
          });
          return { status: r.status, lokasi: r.headers.get("location") ?? "" };
        };
      for (const asing of ["https://asing.example.invalid", "http://127.0.0.1:1", "null"]) {
        const r = await kirim(asing);
        c.expect(r.status === 403 || (r.status === 303 && /hasil=gagal/.test(r.lokasi) && !/hasil=ok/.test(r.lokasi)), `a post from the origin «${asing}» is not refused: ${r.status} ${r.lokasi}`);
        c.expect(!r.lokasi.includes("alasan") && !r.lokasi.includes("uji%20asal") && !r.lokasi.includes("uji+asal"), `the refusal puts the typed reason in the address: ${r.lokasi}`);
      }
      } finally { bersihkan(); }
      return c.verdict("in the running app, a post to /api/sertifikat/ganti from a foreign origin (a foreign host, a loopback port, «null») is refused before anything is read: a 403 (the app's own cross-origin refusal, before the route) or a 303 back to the panel with the refusal, never the success, and the typed reason is not in the address; the route's own same-origin check is the defence of the native post (Sharon's condition 1)");
    },
  },
];
