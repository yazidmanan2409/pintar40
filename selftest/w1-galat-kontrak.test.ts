/**
 * AR-79 · W1 step 8 (Sharon's W1 call-site review, condition 8): src/lib/galat-kontrak.ts, the refusal mapper behind the
 * form-error line of every form including sign-in, is converted ALONE and FIRST, and its own L3 is this file:
 *
 *   W1-G01  the visible banner sentence (kalimatHasil) of EVERY code the file knows, ok and refused, with no count, 0, 1
 *           and 25, in Indonesian and English, and once with a reference and a package problem, is digest-equal to the
 *           digests captured from the file BEFORE the conversion (selftest/w1-galat-kontrak.golden.json, written from
 *           main 8598a1e5). One digest per code, so a difference names its code.
 *           RESTATED IN THE G2b COMMIT: six digests (AI_DATA_PRIBADI, MAINTENANCE_EXTENDED, MAINTENANCE_EXTEND_NOT_LATER,
 *           MOVE_OTHER_YEAR, ROLLOVER_DONE, ROLLOVER_INPUT_INCOMPLETE) were recaptured because Daisy's AR-G words ("learner" to
 *           "student", "academic year" to "school year") and the {jam_zona} token changed those codes' own sentences; the other
 *           192 digests are the ones captured before the conversion.
 *           RESTATED AGAIN IN S1-r1 (flagged to Sharon): AI_DATA_PRIBADI, once more: Daisy's L-125 sentence replaced the one that described what
 *           matched («Sumber ini tidak dapat dikirim. Pernyataan hak tidak dicentang lagi…»); the one digest is recaptured, the 197 others are untouched.
 *   W1-G02  the digest is sensitive: one character changed in one code's sentence changes that code's digest, and a
 *           code the file does not know still gives the generic sentence
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import * as K from "../src/lib/galat-kontrak";
import { KODE_TERBITAN_DB } from "../src/lib/terbitan-kontrak";
import { KODE_PERAN } from "../src/lib/peran-kontrak";
import { KODE_MASALAH_PAKET, KODE_TOLAK_PAKET, LEMBAR } from "../src/lib/unggah-kontrak";
import { t, type HleEvent } from "../src/lib/hle";

/** every code the mapper reads (the same set as its SEMUA_KODE), and one it does not know */
export function semuaKode(): string[] {
  const dari: string[] = [];
  for (const [nama, v] of Object.entries(K)) if (/^KODE_[A-Z_]+$/.test(nama) && Array.isArray(v)) dari.push(...(v as string[]));
  return [...new Set([...dari, ...KODE_TERBITAN_DB, ...KODE_TOLAK_PAKET, ...KODE_PERAN, "RELEASE_INPUT_INVALID", "RELEASE_FAILED",
    "PACKAGE_HAS_PROBLEMS", "PACKAGE_INPUT_INVALID", "PACKAGE_FAILED", "NOT_A_CODE_OF_THE_CONTRACT"])].sort();
}

const AWAL = { ok: "config.result.ok" as HleEvent, gagal: "config.result.failed" as HleEvent };

/** per code: a digest of the banner sentences of every variant */
export function rangkumGalat(ubah?: (kode: string, kalimat: string) => string): Record<string, string> {
  const hasil: Record<string, string> = {};
  const masalah = `${KODE_MASALAH_PAKET[0]}:${LEMBAR[0]}:3`;
  for (const kode of semuaKode()) {
    const h = createHash("sha1");
    for (const locale of ["id", "en"] as const) {
      const s = (k: HleEvent) => t(k, "staff", { locale });
      const varian = [
        ...["ok", "gagal"].flatMap((hasil2) => [undefined, "0", "1", "25"].map((n) => ({ hasil: hasil2, kode, n }))),
        { hasil: "gagal", kode, ref: "AB12CD", masalah },
      ];
      for (const q of varian) {
        let kalimat = K.kalimatHasil(q, s, AWAL) ?? "<null>";
        if (ubah) kalimat = ubah(kode, kalimat);
        h.update(JSON.stringify([locale, q, kalimat]));
      }
    }
    hasil[kode] = h.digest("hex").slice(0, 12);
  }
  return hasil;
}

const GOLDEN = "selftest/w1-galat-kontrak.golden.json";

export const w1GalatKontrakTests: SelfTest[] = [
  {
    id: "W1-G01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const golden = JSON.parse(readFileSync(join(repoRoot, GOLDEN), "utf8")) as Record<string, string>;
      const nu = rangkumGalat();
      const beda = Object.keys({ ...golden, ...nu }).filter((k) => golden[k] !== nu[k]);
      c.expect(Object.keys(golden).length >= 190, `the golden holds ${Object.keys(golden).length} codes`);
      c.expect(beda.length === 0, `the banner sentence differs from before the conversion for: ${beda.join(", ")}`);
      return c.verdict(`${Object.keys(nu).length} codes, every banner sentence equal to before`);
    },
  },
  {
    id: "W1-G02",
    run: async () => {
      const c = new Checks();
      const a = rangkumGalat();
      const [kode] = Object.keys(a);
      const b = rangkumGalat((k, kalimat) => (k === kode ? kalimat + "." : kalimat));
      c.expect(a[kode] !== b[kode] && Object.keys(a).filter((k) => a[k] !== b[k]).length === 1, "one character in one code's sentence changes only that code's digest");
      const s = (k: HleEvent) => t(k, "staff", { locale: "id" });
      const asing = K.kalimatHasil({ hasil: "gagal", kode: "NOT_A_CODE_OF_THE_CONTRACT" }, s, AWAL);
      c.expect(asing === K.kalimatHasil({ hasil: "gagal" }, s, AWAL), `an unknown code is dropped: «${asing}»`);
      return c.verdict("the digest sees one character; an unknown code gives no code sentence");
    },
  },
];
