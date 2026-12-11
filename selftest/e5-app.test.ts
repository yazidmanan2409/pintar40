/**
 * E5 · L-38 transfer: the screen's half (source and the executed words; the database half is E5-D01..D03).
 *
 *   E5-A01  executes kodeAntarSekolah / kunciKode / t over the two refusals: TRANSFER_SOURCE_CLOSED (the sender, unchanged word for word) and the receiver's
 *           TRANSFER_NOT_EXECUTABLE → TRANSFER_TAK_DAPAT_DIJALANKAN → galat.transfer_tak_dapat_dijalankan, Daisy's words exactly, in both languages; the receiver's
 *           line holds none of the sender's facts; no code falls to ACTION_FAILED. Source: the transfers list asks transfer_actions for each AUTHORIZED row, draws the
 *           sender's key only for TRANSFER_SOURCE_CLOSED and the neutral key for the rest, and holds no copy of the closed-source rule (no read of the enrolment's
 *           status for a transfer); plants: the page choosing the key from the row's own institution, and the neutral line given the sender's words, are each seen.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const ID = "Perpindahan ini tidak dapat dijalankan saat ini. Tanyakan kepada admin sekolah asal.";
const EN = "This transfer cannot be carried out right now. Ask the sending school's admin.";
const KATA_PENGIRIM = ["kenaikan kelas", "sudah ditutup", "pendaftaran", "year-end", "promotion", "closed", "enrolment"];

export const e5AppTests: SelfTest[] = [
  {
    id: "E5-A01",
    run: async (ctx) => {
      const c = new Checks();
      const { kodeAntarSekolah, kunciKode } = await import("../src/lib/galat-kontrak");
      const { t } = await import("../src/lib/hle");
      const pengirim = kodeAntarSekolah({ code: "PR040", details: "TRANSFER_SOURCE_CLOSED", message: "x" } as never);
      const penerima = kodeAntarSekolah({ code: "PR040", details: "TRANSFER_NOT_EXECUTABLE", message: "x" } as never);
      c.expect(pengirim === "TRANSFER_SOURCE_CLOSED" && kunciKode(pengirim) === "galat.transfer_source_closed", `the sender's refusal maps to ${pengirim} → ${pengirim ? kunciKode(pengirim) : ""}`);
      c.expect(penerima === "TRANSFER_TAK_DAPAT_DIJALANKAN" && kunciKode(penerima) === "galat.transfer_tak_dapat_dijalankan", `the receiver's refusal maps to ${penerima} → ${penerima ? kunciKode(penerima) : ""}`);
      c.expect(kunciKode("TRANSFER_TAK_DAPAT_DIJALANKAN") !== "galat.action_failed", "the receiver's refusal falls to ACTION_FAILED");
      const id = t("galat.transfer_tak_dapat_dijalankan" as never, "staff", { locale: "id" }), en = t("galat.transfer_tak_dapat_dijalankan" as never, "staff", { locale: "en" });
      c.expect(id === ID && en === EN, `Daisy's words exactly: «${id}» / «${en}»`);
      for (const k of KATA_PENGIRIM) c.expect(!id.toLowerCase().includes(k) && !en.toLowerCase().includes(k), `the receiver's line holds the sender's fact «${k}»`);
      const lama = t("galat.transfer_source_closed" as never, "staff", { locale: "id" });
      c.expect(/^Pendaftaran murid ini di sekolah asalnya sudah ditutup setelah permintaan pindah ini dibuat, misalnya karena kenaikan kelas\./.test(lama), "the sender's key is unchanged");
      const halaman = baca(ctx.repoRoot, "src/app/konfigurasi/page.tsx");
      const aksi = baca(ctx.repoRoot, "src/app/konfigurasi/actions.ts");
      const salah = (src: string) => {
        const f: string[] = [];
        if (!/rpc\("transfer_actions", \{ p_transfer: x\.id \}\)/.test(src)) f.push("the transfers list does not ask transfer_actions for its AUTHORIZED rows");
        if (!/tindakanPindah\.get\(x\.id\) === "TRANSFER_SOURCE_CLOSED" \? "galat\.transfer_source_closed" : "galat\.transfer_tak_dapat_dijalankan"/.test(src)) f.push("the line's key is not chosen by the code the database returned");
        if (/from_institution_id\s*===\s*satuSekolah\s*\?\s*s\("galat\.transfer_source_closed"/.test(src)) f.push("the page chooses the sender's words from the row's institution");
        return f;
      };
      const f = salah(halaman);
      c.expect(f.length === 0, f.join("; "));
      c.expect(!/from\("enrollments"\)[^;]*status[^;]*from_enrollment/.test(halaman + aksi), "a page or action holds a copy of the closed-source rule");
      // plants
      const tanamSisi = halaman.replace('tindakanPindah.get(x.id) === "TRANSFER_SOURCE_CLOSED" ? "galat.transfer_source_closed"', 'x.from_institution_id === satuSekolah ? "galat.transfer_source_closed"');
      c.expect(tanamSisi !== halaman && salah(tanamSisi).length > 0, "the plant that chooses the words by the row's institution was not seen");
      const tanamKata = halaman.replace(': "galat.transfer_tak_dapat_dijalankan")', ': "galat.transfer_source_closed")');
      c.expect(tanamKata !== halaman && salah(tanamKata).length > 0, "the plant that gives the receiver the sender's words was not seen");
      return c.verdict("the receiver's refusal is TRANSFER_NOT_EXECUTABLE → galat.transfer_tak_dapat_dijalankan in Daisy's exact words, holding none of the sender's facts, never ACTION_FAILED; the sender's key and words are unchanged; the transfers list asks transfer_actions and chooses the key by the code, never by the row's institution; the plants are each seen");
    },
  },
];
