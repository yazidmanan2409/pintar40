/**
 * E5 · L-38 transfer: the screen's half (source and the executed words; the database half is E5-D01..D03).
 *
 *   E5-A02  (Sharon's E5-POINT4-RULING) the writers of `transfers.reason` are held in place: every function that inserts a `reason` into transfers or updates it, by the
 *           LAST definition of each function in the migrations, is on the classified list (today transfer_request and transfer_minta: the SENDING school's request
 *           reason, meant for the receiver); transfer_reject writes `rejection_reason`; a writer not on the list fails until it is classified; plants: an unclassified
 *           insert, an unclassified update, and transfer_reject writing `reason` again, are each seen.
 *   E5-A01  executes kodeAntarSekolah / kunciKode / t over the two refusals: TRANSFER_SOURCE_CLOSED (the sender, unchanged word for word) and the receiver's
 *           TRANSFER_NOT_EXECUTABLE → TRANSFER_TAK_DAPAT_DIJALANKAN → galat.transfer_tak_dapat_dijalankan, Daisy's words exactly, in both languages; the receiver's
 *           line holds none of the sender's facts; no code falls to ACTION_FAILED. Source: the transfers list asks transfer_actions for each AUTHORIZED row, draws the
 *           sender's key only for TRANSFER_SOURCE_CLOSED and the neutral key for the rest, and holds no copy of the closed-source rule (no read of the enrolment's
 *           status for a transfer); plants: the page choosing the key from the row's own institution, and the neutral line given the sender's words, are each seen.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const ID = "Perpindahan ini tidak dapat dijalankan saat ini. Tanyakan kepada admin sekolah asal.";
const EN = "This transfer cannot be carried out right now. Ask the sending school's admin.";
const KATA_PENGIRIM = ["kenaikan kelas", "sudah ditutup", "pendaftaran", "year-end", "promotion", "closed", "enrolment"];

/** The functions that write transfers.reason (an insert naming the column, or an update setting it; rejection_reason is another column), by each function's LAST definition. */
export function penulisAlasan(sumber: ReadonlyArray<{ berkas: string; isi: string }>): Map<string, string> {
  const akhir = new Map<string, { berkas: string; badan: string }>();
  for (const { berkas, isi } of [...sumber].sort((a, b) => a.berkas.localeCompare(b.berkas))) {
    const hit = [...isi.matchAll(/create\s+(?:or\s+replace\s+)?function\s+public\.(\w+)\s*\(/gi)];
    hit.forEach((m, i) => akhir.set(m[1], { berkas, badan: isi.slice(m.index!, hit[i + 1]?.index ?? isi.length) }));
  }
  const keluar = new Map<string, string>();
  for (const [nama, { berkas, badan }] of akhir) {
    const menyisip = [...badan.matchAll(/insert\s+into\s+public\.transfers\s*\(([^)]*)\)/gi)].some((m) => /\breason\b/.test(m[1].replace(/rejection_reason/g, "")));
    const mengubah = [...badan.matchAll(/update\s+public\.transfers\s+set([^;]*);/gi)].some((m) => /(^|[\s,])reason\s*=/.test(m[1]));
    if (menyisip || mengubah) keluar.set(nama, berkas);
  }
  return keluar;
}
/** classified: the SENDING school's request reason, read by the receiving school to decide (Sharon, E5-POINT4-RULING: acceptable as designed) */
export const PENULIS_ALASAN_TERKELAS = ["transfer_minta", "transfer_request"];

export const e5AppTests: SelfTest[] = [
  {
    id: "E5-A02",
    run: async (ctx) => {
      const c = new Checks();
      const dir = join(ctx.repoRoot, "supabase", "migrations");
      const sumber = readdirSync(dir).filter((f) => f.endsWith(".sql")).map((f) => ({ berkas: f, isi: readFileSync(join(dir, f), "utf8") }));
      const nyata = penulisAlasan(sumber);
      const tak = [...nyata.keys()].filter((n) => !PENULIS_ALASAN_TERKELAS.includes(n));
      c.expect(tak.length === 0, `a function writes transfers.reason and is not on the classified list (${tak.map((n) => `${n} in ${nyata.get(n)}`).join(", ")}): classify it before it ships`);
      c.expect(PENULIS_ALASAN_TERKELAS.every((n) => nyata.has(n)), `a classified writer no longer writes transfers.reason (${PENULIS_ALASAN_TERKELAS.filter((n) => !nyata.has(n)).join(", ")}): remove it from the list`);
      const tolak = sumber.map((x) => x.isi).join("\n");
      c.expect(/create\s+or\s+replace\s+function\s+public\.transfer_reject[\s\S]*?rejection_reason\s*=/i.test(tolak), "transfer_reject no longer writes rejection_reason");
      // plants: an unclassified insert, an unclassified update, and transfer_reject writing `reason` again
      const sisip = [...sumber, { berkas: "99999999999999_plant.sql", isi: "create function public.transfer_lain(p uuid) returns void language sql as $$ insert into public.transfers (person_id, reason) values (p, 'x') $$;" }];
      c.expect(penulisAlasan(sisip).has("transfer_lain"), "the plant that inserts transfers.reason in an unclassified function was not seen");
      const ubah = [...sumber, { berkas: "99999999999999_plant.sql", isi: "create or replace function public.transfer_lain2(p uuid) returns void language sql as $$ update public.transfers set status = 'X', reason = 'y' where id = p; $$;" }];
      c.expect(penulisAlasan(ubah).has("transfer_lain2"), "the plant that updates transfers.reason in an unclassified function was not seen");
      const kembali = [...sumber, { berkas: "99999999999999_plant.sql", isi: "create or replace function public.transfer_reject(p uuid, p_reason text) returns void language sql as $$ update public.transfers set status = 'REJECTED', reason = coalesce(p_reason, reason) where id = p; $$;" }];
      c.expect(penulisAlasan(kembali).has("transfer_reject"), "the plant that makes transfer_reject write reason again was not seen");
      const lain = [...sumber, { berkas: "99999999999999_plant.sql", isi: "create function public.transfer_ok(p uuid) returns void language sql as $$ update public.transfers set rejection_reason = 'z' where id = p; $$;" }];
      c.expect(!penulisAlasan(lain).has("transfer_ok"), "a writer of rejection_reason alone was taken for a writer of reason");
      return c.verdict("the only functions that write transfers.reason, by each function's last definition in the migrations, are transfer_request and transfer_minta (the sender's request reason, meant for the receiver); transfer_reject writes rejection_reason; a new writer fails the test until it is classified; the plants (an unclassified insert, an unclassified update, transfer_reject writing reason again) are each seen");
    },
  },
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
        if (!/x\.status === "AUTHORIZED" && \(tindakanPindah\.get\(x\.id\) === undefined \|\| tindakanPindah\.get\(x\.id\) === "TRANSFER_EXECUTABLE"\) && \(\s*<form action=\{transferExecuteAction\}>/.test(src)) f.push("the «Jalankan» form is drawn for a transfer the database says cannot be executed");
        if (/from_institution_id\s*===\s*satuSekolah\s*\?\s*s\("galat\.transfer_source_closed"/.test(src)) f.push("the page chooses the sender's words from the row's institution");
        return f;
      };
      const f = salah(halaman);
      c.expect(f.length === 0, f.join("; "));
      c.expect(!/from\("enrollments"\)[^;]*status[^;]*from_enrollment/.test(halaman + aksi), "a page or action holds a copy of the closed-source rule");
      const tanamForm = halaman.replace('(tindakanPindah.get(x.id) === undefined || tindakanPindah.get(x.id) === "TRANSFER_EXECUTABLE") && (', '(true) && (');
      c.expect(tanamForm !== halaman && salah(tanamForm).length > 0, "the plant that draws «Jalankan» whatever the database says was not seen");
      // Sharon (07:38Z): «Jalankan» is drawn ONLY for an AUTHORIZED transfer, whatever the read answers (no answer never makes a finished transfer pressable)
      const tanamStatus = halaman.replace('x.status === "AUTHORIZED" && (tindakanPindah.get(x.id) === undefined', '(tindakanPindah.get(x.id) === undefined');
      c.expect(tanamStatus !== halaman && salah(tanamStatus).length > 0, "the plant that draws «Jalankan» for a transfer that is not AUTHORIZED was not seen");
      // plants
      const tanamSisi = halaman.replace('tindakanPindah.get(x.id) === "TRANSFER_SOURCE_CLOSED" ? "galat.transfer_source_closed"', 'x.from_institution_id === satuSekolah ? "galat.transfer_source_closed"');
      c.expect(tanamSisi !== halaman && salah(tanamSisi).length > 0, "the plant that chooses the words by the row's institution was not seen");
      const tanamKata = halaman.replace(': "galat.transfer_tak_dapat_dijalankan")', ': "galat.transfer_source_closed")');
      c.expect(tanamKata !== halaman && salah(tanamKata).length > 0, "the plant that gives the receiver the sender's words was not seen");
      return c.verdict("the receiver's refusal is TRANSFER_NOT_EXECUTABLE → galat.transfer_tak_dapat_dijalankan in Daisy's exact words, holding none of the sender's facts, never ACTION_FAILED; the sender's key and words are unchanged; the transfers list asks transfer_actions and chooses the key by the code, never by the row's institution; the plants are each seen");
    },
  },
];
