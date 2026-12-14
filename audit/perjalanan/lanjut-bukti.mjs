// Proof that a RESUMED walk gives the same verdict as a full one (F/G/H safeguard, AUDIT_LANJUT=1). No product, no database: five steps on data: pages.
//   node audit/perjalanan/lanjut-bukti.mjs                      full run, ends clean: ACCEPTED
//   LANJUT_PATAH=3 node audit/perjalanan/lanjut-bukti.mjs       step 3 throws once: VOID (a step stopped)
//   AUDIT_LANJUT=1 node audit/perjalanan/lanjut-bukti.mjs       resumes: steps 1-2 carried, 3-5 walked: ACCEPTED, the same assertions as the full run
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { jalan, LEBAR } from "./lib.mjs";
const OUT = process.env.AUDIT_OUT ?? "audit-out/lanjut-bukti";
process.env.AUDIT_OUT = OUT;
const PATAH = Number(process.env.LANJUT_PATAH ?? 0);
const MULAI = new Date().toISOString();
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "lanjut", lebar, nama: "resume proof" });
  const dir = join(OUT, "lanjut", `standar-id-${lebar}`); mkdirSync(dir, { recursive: true });
  const tulis = (id, ok) => appendFileSync(join(dir, "lanjut.jsonl"), JSON.stringify({ id, titik: "proof", hasil: ok ? "HIJAU" : "MERAH", waktu: new Date().toISOString() }) + "\n");
  for (let i = 1; i <= 5; i++) await j.langkah(`S${i}`, `step ${i}`, async ({ foto }) => {
    await j.page.goto(`data:text/html,<h1>step ${i}</h1>`); await foto(`s${i}`);
    tulis(`S${i}-a`, true);
    if (i === PATAH && process.env.AUDIT_LANJUT !== "1") throw new Error("planted stop");
    tulis(`S${i}-b`, true);
  });
  await j.selesai();
}
const sah = tulisPaket({ out: OUT, nama: "resume proof", mulai: MULAI, jsonl: "lanjut.jsonl" });
console.log(`resume proof: ${sah}`);
process.exit(kodeKeluar(sah));
