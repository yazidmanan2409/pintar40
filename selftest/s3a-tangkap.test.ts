/**
 * AR-79 · S3a · MENGAJAR ON THE DESIGN BLOCKS: the scheduling rules, CAPTURED BEFORE THE PAGE IS TOUCHED (spec docs/post-4.1/S3A-SPEC.md row 6 and S3A-U07; Pete; claude/s3a-spec @ 429e152ed).
 * This file is committed FIRST and is test-only: it describes what «Ubah jadwal» does today, so that the rewrite of the class page is proved not to change a rule.
 *
 *   S3A-U07a  the typed time on a school's clock (waktuSekolah) in the three zones PINTAR keeps, and the rules of the action ubahJadwalAksi, read from its source
 *
 * Spec amendment (Second Eye, read by Sharon): a school's zone is held by a database check to Asia/Jakarta, Asia/Makassar and Asia/Jayapura (all fixed offsets),
 * so a daylight-saving school cannot exist; a value outside the three reads as WIB (zonaSah / geserZona).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const AKSI = "src/app/mengajar/pengerjaan-aksi.ts";
const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** the action's own text: from its declaration to the next doc comment */
export function badanJadwal(src: string): string {
  const i = src.indexOf("export async function ubahJadwalAksi");
  if (i < 0) return "";
  const j = src.indexOf("\n/**", i);
  return src.slice(i, j < 0 ? undefined : j);
}

/** the rules of «Ubah jadwal», as the action holds them today (a source check: the action needs the running app and the database to be called) */
export function periksaJadwalAksi(src: string): string[] {
  const m: string[] = [];
  const b = badanJadwal(src);
  if (!b) return ["source: S3A-U07a: ubahJadwalAksi was not found"];
  const kode = b.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
  if (!/if \(!UUID\.test\(kelas\)\) redirect\("\/mengajar"\);/.test(kode)) m.push("source: S3A-U07a: a class id that is not a UUID is no longer sent back to /mengajar");
  if (!/if \(!ctx \|\| !UUID\.test\(la\)\) redirect\(`\/mengajar\/\$\{encodeURIComponent\(kelas\)\}`\);/.test(kode)) m.push("source: S3A-U07a: an unknown class or a malformed assignment id is no longer sent back to the class page");
  if (!/const zona = await zonaSekolah\(db, ctx!\.ini\.institusi\);/.test(kode)) m.push("source: S3A-U07a: the times are no longer read on the school's own clock (zonaSekolah of the class's institution)");
  if (!/const dari = waktuSekolah\(mulaiTeks, zona\), sampai = sampaiTeks \? waktuSekolah\(sampaiTeks, zona\) : null;/.test(kode)) m.push("source: S3A-U07a: the opening and the closing are no longer read as waktuSekolah(text, zone), the closing only when typed");
  const iTolak = kode.search(/if \(sampaiTeks && !sampai\) return tolakBentuk\(prev, fd, NAMA_JADWAL, "WINDOW_INVALID", "sampai"\);/);
  const iRpc = kode.indexOf('db.rpc("ubah_jadwal_penugasan"');
  if (iTolak < 0) m.push("source: S3A-U07a: a closing that is typed but unreadable is no longer refused as WINDOW_INVALID on the field «sampai» (it could be read as «no end»)");
  else if (iRpc < 0 || iTolak > iRpc) m.push("source: S3A-U07a: the unreadable-closing refusal no longer comes BEFORE the database function is called");
  if (!/p_la: la, p_dari: dari, p_sampai: sampai,\s*p_alasan: bersih\(fd\.get\("alasan"\)\)/.test(kode)) m.push("source: S3A-U07a: the database function no longer gets exactly the assignment, the opening, the closing and the reason");
  if (!/const kode = kodePengerjaanDariGalat\(error\);/.test(kode)) m.push("source: S3A-U07a: a refusal no longer takes its code from kodePengerjaanDariGalat");
  if (!/return tolakBentuk\(prev, fd, NAMA_JADWAL, kode, kode === "SITTING_REASON_REQUIRED" \? "alasan" : null\);/.test(kode)) m.push("source: S3A-U07a: a refusal no longer gives the typed values back, with SITTING_REASON_REQUIRED bound to the field «alasan»");
  if (!/if \(kode === "SITTING_FAILED"\) catatGalat\("jadwal", null, "ubah_jadwal_penugasan", error\);/.test(kode)) m.push("source: S3A-U07a: an unexpected failure (SITTING_FAILED) is no longer logged");
  if (!/redirect\(`\/mengajar\/\$\{encodeURIComponent\(kelas\)\}\?jadwal_diubah=ok#materi`\);/.test(kode)) m.push("source: S3A-U07a: a success no longer returns to the class page at ?jadwal_diubah=ok#materi");
  if (!/const NAMA_JADWAL = \["mulai", "sampai", "alasan"\] as const;/.test(src)) m.push("source: S3A-U07a: the fields given back after a refusal are no longer mulai, sampai and alasan");
  return m;
}

export const s3aTangkapTests: SelfTest[] = [
  {
    id: "S3A-U07a", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const { waktuSekolah } = await import("../src/lib/pemeliharaan-kontrak");
      const ws = waktuSekolah as (n: string | null | undefined, z?: string | null) => string | null;
      // the typed time on the school's clock: 07.30 in each of the three zones PINTAR keeps, an instant
      c.expect(ws("2026-10-09T07:30", "Asia/Jakarta") === "2026-10-09T00:30:00.000Z", `07.30 WIB reads ${ws("2026-10-09T07:30", "Asia/Jakarta")}`);
      c.expect(ws("2026-10-09T07:30", "Asia/Makassar") === "2026-10-08T23:30:00.000Z", `07.30 WITA reads ${ws("2026-10-09T07:30", "Asia/Makassar")}`);
      c.expect(ws("2026-10-09T07:30", "Asia/Jayapura") === "2026-10-08T22:30:00.000Z", `07.30 WIT reads ${ws("2026-10-09T07:30", "Asia/Jayapura")}`);
      // no zone, and a zone outside the three (a school cannot hold one: institutions_zona_waktu_check), read as WIB; there is no daylight saving anywhere in it
      c.expect(ws("2026-10-09T07:30") === "2026-10-09T00:30:00.000Z" && ws("2026-10-09T07:30", "Australia/Sydney") === "2026-10-09T00:30:00.000Z", "a missing zone or a zone outside the three is not read as WIB");
      c.expect(ws("2026-01-15T07:30", "Asia/Makassar") === "2026-01-14T23:30:00.000Z" && ws("2026-07-15T07:30", "Asia/Makassar") === "2026-07-14T23:30:00.000Z", "the offset of a zone changes between January and July (it is fixed)");
      // what is not a date and a time is no instant, so the action can refuse it or send it as none
      for (const x of ["", "  ", "07:30", "2026-10-09", "2026-10-09 07:30", "2026-10-09T24:00", "2026-10-09T07:60", "bukan waktu"]) c.expect(ws(x, "Asia/Jakarta") === null, `«${x}» is read as an instant (${ws(x, "Asia/Jakarta")})`);
      // TODAY'S QUIRK, captured as it is and not changed here (a finding for Bob in the PR): a calendar date that does not exist rolls over instead of being refused; the form's own datetime-local control cannot send one
      c.expect(ws("2026-13-09T07:30", "Asia/Jakarta") === "2027-01-09T00:30:00.000Z" && ws("2026-02-31T07:30", "Asia/Jakarta") === "2026-03-03T00:30:00.000Z", `an impossible date is read as ${ws("2026-13-09T07:30", "Asia/Jakarta")} / ${ws("2026-02-31T07:30", "Asia/Jakarta")} (today it rolls over)`);
      c.expect(ws(null, "Asia/Jakarta") === null && ws(undefined, "Asia/Jakarta") === null, "a missing value is read as an instant");
      // the action's own rules
      const src = baca(repoRoot, AKSI);
      const sekarang = periksaJadwalAksi(src);
      c.expect(sekarang.length === 0, `today's rules of ubahJadwalAksi are not as captured: ${sekarang.join(" | ")}`);
      // plants: a rewrite that changes one rule
      // a plant changes the action's own text only (the same lines occur in the other acts of the file)
      const badan = badanJadwal(src);
      const tanam = (cari: RegExp, ganti: string) => { const b2 = badan.replace(cari, ganti); if (b2 === badan) throw new Error("PLANT_MISSED"); return periksaJadwalAksi(src.replace(badan, b2)); };
      tolak(c, "an unreadable closing read as «no end»", tanam(/if \(sampaiTeks && !sampai\) return tolakBentuk\(prev, fd, NAMA_JADWAL, "WINDOW_INVALID", "sampai"\);/, ""), /no longer refused as WINDOW_INVALID/);
      tolak(c, "the closing refusal moved after the database call", tanam(/(  if \(sampaiTeks && !sampai\) return tolakBentuk\(prev, fd, NAMA_JADWAL, "WINDOW_INVALID", "sampai"\);\n)([\s\S]*?)(  if \(error\) \{)/, "$2  if (sampaiTeks && !sampai) return tolakBentuk(prev, fd, NAMA_JADWAL, \"WINDOW_INVALID\", \"sampai\");\n$3"), /BEFORE/);
      tolak(c, "the times read on a fixed clock", tanam(/waktuSekolah\(mulaiTeks, zona\), sampai = sampaiTeks \? waktuSekolah\(sampaiTeks, zona\)/, 'waktuSekolah(mulaiTeks), sampai = sampaiTeks ? waktuSekolah(sampaiTeks)'), /school's own clock|no longer read as waktuSekolah/);
      tolak(c, "the typed values no longer given back", tanam(/return tolakBentuk\(prev, fd, NAMA_JADWAL, kode, kode === "SITTING_REASON_REQUIRED" \? "alasan" : null\);/, "redirect(`/mengajar/${encodeURIComponent(kelas)}`);"), /typed values back/);
      tolak(c, "the success redirect changed", tanam(/\?jadwal_diubah=ok#materi/, "?ok#materi"), /jadwal_diubah=ok/);
      tolak(c, "the reason no longer sent", tanam(/p_alasan: bersih\(fd\.get\("alasan"\)\)/, 'p_alasan: null'), /exactly the assignment/);
      return c.verdict("captures, before S3a touches the class page: a typed 07.30 read on the school's clock in WIB, WITA and WIT (00:30Z, 23:30Z and 22:30Z of the day before), a missing or unkept zone read as WIB, a value that is not a date and a time read as no instant, and today's roll-over of a date that does not exist (captured as it is); and the source file src/app/mengajar/pengerjaan-aksi.ts's ubahJadwalAksi rules (UUID guards, the school's zone, the opening sent as none when unreadable, a typed but unreadable closing refused as WINDOW_INVALID on «sampai» before the database is asked, the refusal code through kodePengerjaanDariGalat with the typed values given back, the success return); plants: six rewrites that each change one rule are each red");
    },
  },
];
