// E14: a certifying pass. The teacher gives a chapter to 8P (bootstrap school, so the certificate is a real one in this
// world), pupil 1 passes it, opens and prints the certificate, and a signed-out stranger checks it by its link.
// Expected end: «berlaku» with the verdict, the school and the date. No name and no chapter: the public record shows only
// pass, predikat, institution, date and validity (INV-38, src/app/verifikasi/[token]/page.tsx). My plan first said
// «with the right name and chapter»; that was wrong, and this is the corrected expectation.
import { execFileSync } from "node:child_process";
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang, halaman } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const BAB = "Persamaan Linear Satu Variabel";
const NAMA = "Putri Ayuningtyas";
const R = rekam("E14", {
  judul: "A certifying pass: the certificate, its print, and a stranger's check by link",
  mulai: "audit world; class 8P, pupil 1, the chapter not yet given to the class",
  peran: "teacher, pupil, signed-out stranger",
  akhir: "«berlaku» with verdict, school and date; no name, no chapter, nothing more",
  skrip: "e14.mjs",
}, LEBAR);
muatUlang();
const K = orang("w18.kelas_p");
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "");
const serahkan = async (p) => {
  await p.getByRole("button", { name: /^(Kumpulkan|Selesaikan|Submit)/ }).filter({ visible: true }).first().click();
  await p.waitForTimeout(1500);
  const tanya = p.locator('[aria-labelledby="kumpulkan-tanya"]');
  if (await tanya.count()) await tanya.getByRole("button", { name: /^(Kumpulkan|Submit)$/ }).click();
  else { const ya = p.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first(); if (await ya.count()) await ya.click(); }
  await p.waitForURL((u) => !/\/(penguasaan|pemetaan)$/.test(u.pathname), { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1500); await siap(p);
};
const buka = async (p, path) => { await p.goto(APP + path); await siap(p); return bersih(p); };
const LEBIH = /\d+\s*%|@|\bNIS\b|tanggal lahir|date of birth|\b\d+ dari \d+\b/i;

try {
  const g = await masuk(orang("w18.guru"), 1280); await siap(g);
  await buka(g, `/mengajar/${K}`);
  await g.getByRole("link", { name: new RegExp(BAB) }).first().click(); await g.waitForURL(/\/siapkan/); await siap(g);
  await g.getByRole("button", { name: /^(Sediakan|Make available)/ }).first().click(); await g.waitForTimeout(2000); await siap(g);
  const tugas = baca(`select a.id from learning_assignments a join courses c on c.id=a.course_id where a.node_id='${K}' and c.title='${BAB}'`);
  const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
  const p = await masuk(orang("w18.murid1"), LEBAR); await siap(p);
  for (const [bagian, mode] of [["pemetaan", "PRE_TEST"], ["penguasaan", "POST_TEST"]]) {
    await buka(p, `/belajar/${tugas}/${bagian}`);
    await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
    await kerjakan(p, bankSoal(baca, `id:${tugas}`, mode), benar); await serahkan(p);
  }
  let t = await buka(p, `/belajar/${tugas}/hasil`);
  await R.langkah({ aksi: "The pupil's result after passing", harap: "«Lulus» and a way to the certificate", teramati: t.slice(0, 500), cocok: /Lulus\./.test(t) && !/Belum lulus/.test(t) && (await p.getByRole("link", { name: /Lihat sertifikat|View certificate/i }).count()) > 0, p });
  await p.getByRole("link", { name: /Lihat sertifikat|View certificate/i }).first().click(); await p.waitForURL(/\/sertifikat/); await siap(p);
  t = await bersih(p);
  const [nomor, token, keadaan] = baca(`select c.certificate_number || '|' || c.verification_token || '|' || c.status::text from certificates c join persons x on x.id=c.person_id where x.display_name='${NAMA}' order by c.created_at desc limit 1`).split("|");
  await R.langkah({ aksi: "Opens the certificate", harap: `the pupil's name, the chapter, the school, the number the database holds, and a way to check it`, teramati: t.slice(0, 900), cocok: t.includes(NAMA) && t.toLowerCase().includes(BAB.toLowerCase()) && t.includes("PINTAR Bootstrap") && !!nomor && t.includes(nomor) && /verifikasi|periksa|check/i.test(t), p });
  const berkas = `${R.dir}/sertifikat.pdf`;
  await p.pdf({ path: berkas, format: "A4", printBackground: true });
  const cetak = execFileSync("pdftotext", ["-layout", berkas, "-"], { encoding: "utf8" });
  const halamanCetak = cetak.split("\f").filter((x) => x.trim()).length;
  await R.langkah({ aksi: "Prints it (a PDF from Chromium, read back as text)", harap: "one page with the name, chapter and number; no other person and no menu", teramati: `${halamanCetak} page(s): ${cetak.replace(/\s+/g, " ").slice(0, 700)}`, cocok: halamanCetak === 1 && cetak.replace(/\s+/g, " ").includes(NAMA) && cetak.includes(nomor) && cetak.replace(/\s+/g, " ").toLowerCase().includes(BAB.toLowerCase()) && !/Keluar|Bantuan|Akun saya|Pandu|Prita|Purnomo|Pelangi/.test(cetak) });

  const s = await halaman(LEBAR);
  await s.goto(`${APP}/verifikasi/${token}`); await s.waitForLoadState("networkidle").catch(() => {}); await s.waitForTimeout(1000);
  t = (await s.locator("body").innerText()).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
  await R.langkah({ aksi: "A signed-out stranger opens the check link", harap: "«Berlaku», «Lulus», the school and the issue date; no name, no chapter, no score or other personal fact; says the holder's name is on the certificate", teramati: t.slice(0, 700), cocok: /STATUS Berlaku|STATUS Valid/i.test(t) && !/tidak berlaku|not valid|dicabut|revoked/i.test(t) && /Lulus|Passed/.test(t) && t.includes("PINTAR Bootstrap") && /20\d\d/.test(t) && !t.includes(NAMA) && !t.toLowerCase().includes(BAB.toLowerCase()) && !LEBIH.test(t) && /Nama pemegang tertera|holder.s name/i.test(t), p: s });
  const j = await s.evaluate(async (u) => { const r = await fetch(u); return `${r.status} ${await r.text()}`; }, `${APP}/api/verifikasi/${token}`);
  await R.langkah({ aksi: "The same check as data (/api/verifikasi/…)", harap: "exactly pass, predikat, institution, date and validity", teramati: j.slice(0, 700), cocok: j.startsWith("200 ") && Object.keys(JSON.parse(j.slice(4))).sort().join() === "date,institution,pass,predikat,validity" && JSON.parse(j.slice(4)).validity === "BERLAKU" && JSON.parse(j.slice(4)).pass === true });
  const salah = token.slice(0, -2) + (token.endsWith("aa") ? "bb" : "aa");
  await s.goto(`${APP}/verifikasi/${salah}`); await s.waitForTimeout(1500);
  t = (await s.locator("body").innerText()).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
  await R.langkah({ aksi: "The stranger tries an address that is nobody's", harap: "says no certificate is found; no name, chapter or school", teramati: t.slice(0, 400), cocok: !t.includes(NAMA) && !t.includes("PINTAR Bootstrap") && /tidak ditemukan|tidak dapat|not found|no certificate/i.test(t), p: s });
  await s.goto(`${APP}/belajar/${tugas}/sertifikat`); await s.waitForTimeout(1500);
  t = (await s.locator("body").innerText()).replace(/\s+/g, " ");
  await R.langkah({ aksi: "The stranger tries the pupil's own certificate page", harap: "sent to sign in; nothing of the certificate", teramati: `${new URL(s.url()).pathname}: ${t.slice(0, 200)}`, cocok: new URL(s.url()).pathname === "/masuk" && !t.includes(NAMA), p: s });
  await R.langkah({ oleh: "fixture", aksi: "The database's certificate", harap: "one, in force", teramati: `${keadaan}, ${baca(`select count(*) from certificates c join persons x on x.id=c.person_id where x.display_name='${NAMA}'`)} certificate(s)`, cocok: /VALID|ISSUED|ACTIVE|BERLAKU/i.test(keadaan ?? "") });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
