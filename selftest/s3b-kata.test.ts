/**
 * AR-79 · S3b · THE CERTIFICATE LIST DRAWS NO NUMBER, LINK OR QR, AND THE PLACES K1 KEEPS «ANDA» STILL READ «ANDA» (spec docs/post-4.1/S3B-SPEC.md S3B-U08; KEPUTUSAN-KAMU-SD «What stays Anda»;
 * Daisy's ruling of 21 Dec: a learner page that DRAWS a certificate is an official-record page, every sentence it owns is the default «Anda» register from the sertifikat.* keys).
 * Committed test-only first: it describes main; each plant shows it can fail.
 *
 *   S3B-U08  (a) the list page's source draws no certificate number, verification token or link, QR or code, and the ten columns of UX1-S1-CERT-COLS-01 are the list's read;
 *            (b) the kept places: every sertifikat.* and verifikasi.* key (the certificate, its print, the public check) and the shared-computer and sign-in lines have no stage row, give an SD learner
 *            the text of the default register, and say «Anda» in the ones that address the person; a flattened one fails
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import { LIST_COLUMNS } from "../src/lib/sertifikat-kontrak";
import { kunciTahap } from "./k1-kata.test";

const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
const SEPULUH = ["id", "session_id", "institution_id", "certificate_number", "verification_token", "status", "issued_at_iso", "revoked_at", "revoked_reason", "supersedes_certificate_id"];
/** the lines a primary-school learner shares with an adult, or that are an official record: they stay in the default register */
export const TETAP_ANDA_KUNCI = ["sesi.bukan_anda", "kunci.judul"] as const;
/** the keys that must carry the word «Anda» (they address the person); the others of the kept places are held by having no stage row and the default text */
export const MENYAPA_ANDA = ["sesi.bukan_anda"] as const;

/** (a) the list page draws no number, token, link or code */
export function periksaDaftar(src: string, kolom: string): string[] {
  const m: string[] = [];
  const kode = src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  for (const [re, nama] of [[/certificate_number|nomor_sertifikat|\bnomor\b/i, "the certificate number"], [/verification_token|\/verifikasi|KodeVerifikasi|SalinTautan|\bQR\b|qrcode/i, "a verification token, link or code"]] as const)
    if (re.test(kode)) m.push(`source: S3B-U08: the certificate list draws ${nama}`);
  const actual = kolom.split(",").map((x) => x.trim());
  if (JSON.stringify(actual) !== JSON.stringify(SEPULUH)) m.push(`source: S3B-U08: the list reads ${actual.length} columns (${actual.join(", ")}), not the ten of UX1-S1-CERT-COLS-01`);
  return m;
}
/** (b) the kept places read «Anda» */
export function periksaTetapAnda(hle: string, ambil: (k: string, tahap?: "SD") => string, tahap: string[]): string[] {
  const m: string[] = [];
  const kunci = [...new Set([...hle.matchAll(/^  "((?:sertifikat|verifikasi)\.[^"]+)": \{/gm)].map((x) => x[1]!)), ...TETAP_ANDA_KUNCI];
  if (kunci.length < 140) m.push(`source: S3B-U08: only ${kunci.length} kept keys found (the dictionary read changed)`);
  for (const k of kunci) {
    if (tahap.includes(k)) m.push(`source: S3B-U08: ${k} has a stage row: a kept place was given the primary-school register`);
    if (ambil(k, "SD") !== ambil(k)) m.push(`source: S3B-U08: ${k} reads differently for a primary-school learner: «${ambil(k, "SD").slice(0, 80)}»`);
  }
  for (const k of MENYAPA_ANDA) if (!/\bAnda\b/.test(ambil(k, "SD"))) m.push(`source: S3B-U08: ${k} no longer says «Anda» for a primary-school learner (flattened)`);
  for (const k of kunci) if (/\bkamu\b/i.test(ambil(k, "SD"))) m.push(`source: S3B-U08: ${k} addresses a primary-school learner as «kamu»`);
  return m;
}

export const s3bKataTests: SelfTest[] = [
  {
    id: "S3B-U08", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const daftar = readFileSync(join(repoRoot, "src/app/belajar/sertifikat/page.tsx"), "utf8");
      const hle = readFileSync(join(repoRoot, "src/lib/hle.ts"), "utf8");
      const ambil = (k: string, tahap?: "SD") => t(k as HleEvent, "learner", { locale: "id", stage: tahap });
      const salah = [...periksaDaftar(daftar, LIST_COLUMNS), ...periksaTetapAnda(hle, ambil, kunciTahap(hle))];
      c.expect(salah.length === 0, salah.join(" | "));
      // plants
      const k0 = /^  "(sertifikat\.[^"]+)": \{/m.exec(hle)![1]!;
      tolak(c, "a number drawn on the list", periksaDaftar(daftar + "\n<span>{row.certificate_number}</span>", LIST_COLUMNS), /certificate number/);
      tolak(c, "a verification link on the list", periksaDaftar(daftar + "\n<a href={`/verifikasi/${tok}`}>cek</a>", LIST_COLUMNS), /verification token, link or code/);
      tolak(c, "a QR on the list", periksaDaftar(daftar + "\n<SalinTautan />", LIST_COLUMNS), /verification token, link or code/);
      tolak(c, "an eleventh column", periksaDaftar(daftar, LIST_COLUMNS + ", signature"), /not the ten/);
      tolak(c, "a stage row given to a certificate key", periksaTetapAnda(hle, ambil, [...kunciTahap(hle), "sertifikat.judul"]), /has a stage row/);
      tolak(c, "a flattened «Anda» (a certificate key read as «kamu» for SD)", periksaTetapAnda(hle, (k, th) => (th && k === k0 ? "Belum ada sertifikatmu" : ambil(k, th)), kunciTahap(hle)), /reads differently for a primary-school learner/);
      tolak(c, "the sign-in line flattened", periksaTetapAnda(hle, (k, th) => (th && k === "sesi.bukan_anda" ? "Bukan akunmu?" : ambil(k, th)), kunciTahap(hle)), /no longer says «Anda»|reads differently/);
      return c.verdict("reads the source files src/app/belajar/sertifikat/page.tsx, src/lib/hle.ts and src/lib/sertifikat-kontrak.ts: the certificate list draws no certificate number, verification token, link, QR or code and reads exactly the ten columns of UX1-S1-CERT-COLS-01; every sertifikat.* and verifikasi.* key and the shared-computer and sign-in lines have no stage row, give a primary-school learner the default text, and the sign-in line says «Anda»; plants: a number, a verification link, a QR, an eleventh column, a stage row on a certificate key, a flattened certificate key and a flattened sign-in line are each red");
    },
  },
];
