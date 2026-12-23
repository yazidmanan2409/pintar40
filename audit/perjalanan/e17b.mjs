// E17, the emergency part: Admin PINTAR stops one class while a pupil is inside Pemetaan Awal, then ends the stop.
// World: fiksasi mulai-kelas (8M).
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const R = rekam("E17b", {
  judul: "Emergency stop of one class across an open sitting",
  mulai: "class 8M of fiksasi mulai-kelas; a chapter given",
  peran: "Admin PINTAR, a pupil, the teacher",
  akhir: "the sitting is held with its answers and time; screens say what is true; after the stop ends the pupil finishes",
  skrip: "e17b.mjs",
}, LEBAR);
muatUlang("mulai-kelas");
const bab = orang("mulai.bab"), sekolah = String(orang("smp.sekolah")).replace(/"/g, "");
const kelas = baca(`select node_id from learning_assignments where id='${bab.tugas}'`);
const pid = orang("mulai.m4").person;
const bersih = async (p) => { await isi(p).catch(() => {}); return (await p.locator("body").innerText()).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " "); };
const ke = async (p, path) => { await p.goto(APP + path); await siap(p).catch(() => {}); await tenang(p); return bersih(p); };
const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const bank = bankSoal(baca, `id:${bab.tugas}`, "PRE_TEST");
const duduk = () => baca(`select coalesce((select s.status::text || ' ' || (select count(distinct r.presented_item_id) from responses r join presented_items pi on pi.id=r.presented_item_id where pi.session_id=s.id)::text || '/' || (select count(*) from presented_items pi where pi.session_id=s.id)::text || coalesce(' frozen ' || s.frozen_remaining_seconds, '') from assessment_sessions s where s.person_id='${pid}' and s.learning_assignment_id='${bab.tugas}' order by s.created_at desc limit 1), 'none')`);

try {
  const a = await masuk(orang("mulai.m4"), LEBAR); await siap(a);
  await ke(a, `/belajar/${bab.tugas}/pemetaan`);
  await a.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
  await kerjakan(a, bank, benar, null, 1);
  await R.langkah({ aksi: "A pupil starts Pemetaan Awal and answers 1", harap: "one answer received", teramati: duduk(), cocok: / 1\//.test(duduk()), p: a });

  const adm = await masuk(orang("pintar.admin1"), 1280); await siap(adm).catch(() => {});
  let t = await ke(adm, `/konfigurasi/pemeliharaan?hk_sekolah=${sekolah}&hk_kelas=${kelas}`);
  // Admin PINTAR has many places: the chooser first, then the door of the school being stopped
  if (/Mau ke mana/.test(t)) { await adm.locator("[data-konteks]").filter({ hasText: /SMP Sintetis Cendekia/ }).first().click(); await adm.waitForTimeout(2000); await siap(adm).catch(() => {}); t = await ke(adm, `/konfigurasi/pemeliharaan?hk_sekolah=${sekolah}&hk_kelas=${kelas}`); }
  const i = t.indexOf("Hentikan sekarang");
  await R.langkah({ aksi: "Admin PINTAR picks class 8M under «Hentikan sekarang»", harap: "says how many pupils are signed in and how many assessments are being worked on", teramati: t.slice(i, i + 700), cocok: /1 asesmen sedang dikerjakan/.test(t), p: adm });
  const f = adm.locator("form#henti, form:has(input[name=konfirmasi])").first();
  const alasan = f.locator("[name=alasan], textarea").first(); if (await alasan.count()) await alasan.fill("Sintetis: uji penghentian kelas");
  const pilihan = f.locator("select").first(); if (await pilihan.count()) await pilihan.selectOption({ index: 1 }).catch(() => {});
  const radio = f.locator("input[type=radio]").first(); if (await radio.count()) await radio.check();
  await f.locator("input[name=konfirmasi]").fill("HENTIKAN SEKARANG");
  await f.getByRole("button", { name: /^Hentikan PINTAR sekarang/ }).click(); await adm.waitForTimeout(3000); await tenang(adm); await siap(adm).catch(() => {});
  t = await bersih(adm);
  const pesan = (await adm.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").trim();
  await R.langkah({ aksi: "Confirms with the typed phrase", harap: "stopped; the list shows the class as stopped", teramati: `${pesan.slice(0, 300)} || ${duduk()}`, cocok: /Dihentikan/.test(t), p: adm });

  await a.locator("button.pin-op").filter({ visible: true }).first().waitFor({ timeout: 5000 }).catch(() => {});
  const lanjut = a.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
  if ((await lanjut.count()) && (await lanjut.isEnabled())) await lanjut.click(); await a.waitForTimeout(1500);
  const op = a.locator("button.pin-op").filter({ visible: true }).first(); if (await op.count()) await op.click().catch(() => {});
  const simpan = a.getByRole("button", { name: /^Simpan jawaban/ }).filter({ visible: true }).first(); if ((await simpan.count()) && (await simpan.isEnabled())) await simpan.click().catch(() => {});
  let detik = 0; for (; detik < 60; detik += 5) { await a.waitForTimeout(5000); if (/dihentikan/i.test(await bersih(a))) break; }
  t = `after about ${detik + 5} s: ${await bersih(a)}`;
  await R.langkah({ aksi: "The pupil, without reloading, tries to answer the next question", harap: "not counted as saved; told PINTAR is stopped for the class, that saved answers are safe", teramati: `${new URL(a.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${t.slice(0, 600)} || ${duduk()}`, cocok: / 1\//.test(duduk()) && /dihentikan/i.test(t), p: a });
  // the pupil carries on: next question, an answer, then hand in, all while stopped
  const maju = a.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
  if ((await maju.count()) && (await maju.isEnabled())) await maju.click(); await a.waitForTimeout(2000);
  const op3 = a.locator("button.pin-op").filter({ visible: true }).first(); if (await op3.count()) await op3.click().catch(() => {});
  const smp = a.getByRole("button", { name: /^Simpan jawaban/ }).filter({ visible: true }).first(); if ((await smp.count()) && (await smp.isEnabled())) await smp.click().catch(() => {});
  await a.waitForTimeout(3000);
  const kumpul = a.getByRole("button", { name: /^(Kumpulkan|Selesaikan)/ }).filter({ visible: true }).first();
  const bisa = (await kumpul.count()) && (await kumpul.isEnabled());
  if (bisa) { await kumpul.click().catch(() => {}); await a.waitForTimeout(1500); const q = a.locator('[aria-labelledby="kumpulkan-tanya"]'); if (await q.count()) await q.getByRole("button", { name: /^Kumpulkan$/ }).click().catch(() => {}); await a.waitForTimeout(6000); }
  t = await bersih(a);
  await R.langkah({ aksi: `The pupil goes on to question 3, answers${bisa ? " and presses «Kumpulkan»" : " (no hand-in offered)"}, still stopped`, harap: "told the answers are not received and why; nothing reads as handed in", teramati: `${new URL(a.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${t.slice(0, 500)} || ${duduk()}`, cocok: /dihentikan/i.test(t) && !/FINALIZED/.test(duduk()), p: a });
  await a.reload(); await a.waitForTimeout(1500); t = await bersih(a);
  await R.langkah({ aksi: "The pupil reloads", harap: "the stop page: held with the saved answers and the time left", teramati: t.slice(0, 700), cocok: /dihentikan/i.test(t) && /tersimpan/i.test(t), p: a });

  const g = await masuk(orang("mulai.guru"), 1280); await a.waitForTimeout(500);
  t = await ke(g, `/mengajar/${kelas}`);
  await R.langkah({ aksi: "The class's teacher opens the class", harap: "told the class is stopped", teramati: t.slice(0, 700), cocok: /dihentikan/i.test(t), p: g });

  await ke(adm, "/konfigurasi/pemeliharaan");
  // the entry lists its reason box beside «Akhiri penghentian»: type the reason, press, then answer the question
  const baris = adm.locator("form:has-text('Akhiri penghentian')").first();
  if (!(await baris.locator("[name=alasan]:visible").count())) { await adm.getByRole("button", { name: /^Akhiri penghentian/ }).or(adm.getByRole("link", { name: /^Akhiri penghentian/ })).first().click(); await adm.waitForTimeout(1500); }
  await baris.locator("[name=alasan]:visible").first().fill("Sintetis: masalah selesai");
  await baris.getByRole("button", { name: /^Akhiri penghentian/ }).filter({ visible: true }).first().click(); await adm.waitForTimeout(1500);
  t = await bersih(adm);
  const k = t.indexOf("Akhiri penghentian untuk kelas");
  await R.langkah({ aksi: "Admin PINTAR types the reason and presses «Akhiri penghentian»", harap: "asks first: pupils and teachers can use PINTAR again; 1 held assessment can be reopened with its time", teramati: k >= 0 ? t.slice(k, k + 250) : t.slice(t.indexOf("Dihentikan ·"), t.indexOf("Dihentikan ·") + 300), cocok: k >= 0 && /1 asesmen yang ditahan/.test(t), p: adm });
  if (k >= 0) { await adm.getByRole("button", { name: /^Akhiri penghentian|^Ya/ }).filter({ visible: true }).last().click(); await adm.waitForTimeout(3000); await tenang(adm); }
  await R.langkah({ aksi: "Confirms", harap: "ended", teramati: (await adm.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").slice(0, 300), cocok: baca(`select count(*) from maintenance_windows w where to_jsonb(w)->>'ended_at' is not null`) !== "0", p: adm });

  console.log("SESUDAH-AKHIR db", duduk());
  t = await ke(a, `/belajar/${bab.tugas}/pemetaan`); await a.waitForTimeout(4000); t = await bersih(a);
  if (/Masuk/.test(t) && /\/masuk/.test(a.url())) console.log("DI masuk");
  await R.langkah({ aksi: "The pupil opens the assessment again", harap: "the same sitting, open again; the answers chosen while stopped are delivered, not lost", teramati: `${t.slice(0, 600)} || ${duduk()} · replayed ${baca(`select count(*) from responses r join presented_items pi on pi.id=r.presented_item_id join assessment_sessions s on s.id=pi.session_id where s.person_id='${pid}' and r.receipt_mode='REPLAYED'`)}`, cocok: /IN_PROGRESS [23]\//.test(duduk()), p: a });
  const balik = a.getByRole("button", { name: /^(Lanjutkan|Buka lagi|Mulai)/ }).filter({ visible: true }).first();
  if (await balik.count()) { await balik.click(); await a.waitForTimeout(2000); }
  await kerjakan(a, bank, benar, null, 12).catch((e) => console.log("kerjakan", e.message.slice(0, 120)));
  await a.getByRole("button", { name: /^(Kumpulkan|Selesaikan)/ }).filter({ visible: true }).first().click(); await a.waitForTimeout(1500);
  const tanya = a.locator('[aria-labelledby="kumpulkan-tanya"]');
  if (await tanya.count()) await tanya.getByRole("button", { name: /^Kumpulkan$/ }).click();
  else { const ya = a.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first(); if (await ya.count()) await ya.click(); }
  await a.waitForTimeout(4000); await siap(a).catch(() => {}); t = await bersih(a);
  await R.langkah({ aksi: "Finishes and hands in", harap: "one sitting, finalized, every question answered", teramati: `${t.slice(0, 250)} || ${duduk()} · sittings ${baca(`select count(*) from assessment_sessions where person_id='${pid}' and learning_assignment_id='${bab.tugas}'`)}`, cocok: /^FINALIZED (\d+)\/\1\b/.test(duduk()), p: a });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
