// E17: a planned maintenance window opened while a pupil is inside an assessment. Admin schedules it; the pupil inside
// finishes; a second pupil's start is held; the teacher sees it; the admin ends it; the second pupil starts.
// World: fiksasi mulai-kelas (8M). The emergency stop is a separate part (e17b).
import { baca, muatUlang } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap, isi } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const R = rekam("E17", {
  judul: "Planned maintenance across an open sitting",
  mulai: "class 8M of fiksasi mulai-kelas; a chapter given, nobody has started",
  peran: "school admin, two pupils, the teacher",
  akhir: "nothing lost; the pupil inside finishes; new starts held while it runs and possible after; screens say what is true",
  skrip: "e17.mjs",
}, LEBAR);
muatUlang("mulai-kelas");
const bab = orang("mulai.bab"), sekolah = String(orang("smp.sekolah")).replace(/"/g, "");
const kelas = baca(`select node_id from learning_assignments where id='${bab.tugas}'`);
const pid = (k) => orang(k).person;
// the whole page, not only <main>: the maintenance banner sits above it
const bersih = async (p) => { await isi(p); return (await p.locator("body").innerText()).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " "); };
const ke = async (p, path) => { await p.goto(APP + path); await siap(p).catch(() => {}); await tenang(p); return bersih(p); };
const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const bank = bankSoal(baca, `id:${bab.tugas}`, "POST_TEST");
// the learner's newest sitting of this chapter: status, answers received / questions
const jawabDb = (k) => baca(`select coalesce((select s.mode::text || ' ' || s.status::text || ' ' || (select count(*) from responses r join presented_items pi on pi.id=r.presented_item_id where pi.session_id=s.id)::text || '/' || (select count(*) from presented_items pi where pi.session_id=s.id)::text from assessment_sessions s where s.person_id='${pid(k)}' and s.learning_assignment_id='${bab.tugas}' order by s.created_at desc limit 1), 'none')`);
const mulai = async (p) => { await p.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click(); };

try {
  const a = await masuk(orang("mulai.m3"), LEBAR); await siap(a);
  await ke(a, `/belajar/${bab.tugas}/penguasaan`); await mulai(a);
  await kerjakan(a, bank, benar, null, 2);
  await R.langkah({ aksi: "Pupil A starts Uji Penguasaan and answers 2", harap: "two answers received", teramati: jawabDb("mulai.m3"), cocok: /POST_TEST IN_PROGRESS 2\//.test(jawabDb("mulai.m3")), p: a });

  const adm = await masuk(orang("smp.admin"), 1280); await siap(adm);
  const sampai = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16);
  let t = await ke(adm, `/konfigurasi/pemeliharaan?pm_cek=1&pm_sekolah=${sekolah}&pm_selesai=${encodeURIComponent(sampai)}`);
  const i = t.indexOf("Periksa waktu ini");
  await R.langkah({ aksi: "The school admin checks a window starting now, two hours long", harap: "says an assessment is being worked on or scheduled in the period", teramati: t.slice(i, i + 400), cocok: /asesmen/i.test(t.slice(i, i + 400)), p: adm });
  const radio = adm.getByRole("radio", { name: "Pemeliharaan rutin" });
  if (await radio.count()) await radio.first().check(); else await adm.locator("main select").first().selectOption({ label: "Pemeliharaan rutin" });
  await adm.getByRole("button", { name: /^Jadwalkan pemeliharaan/ }).first().click(); await adm.waitForTimeout(2500); await tenang(adm); await siap(adm).catch(() => {});
  const pesan = (await adm.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").trim();
  t = await bersih(adm);
  await R.langkah({ aksi: "Schedules it", harap: "confirmed; the window reads as running, with its end time", teramati: `${pesan} || ${t.slice(t.indexOf("Pemeliharaan Belum") > 0 ? t.indexOf("Pemeliharaan Belum") : t.indexOf("Akhiri sekarang") - 250, t.indexOf("Pengumuman Satu baris"))}`.slice(0, 500), cocok: /Akhiri sekarang/.test(t), p: adm });

  await a.reload(); await siap(a).catch(() => {}); await tenang(a);
  t = await bersih(a);
  await R.langkah({ aksi: "Pupil A reloads the sitting while the window runs", harap: "still inside the sitting; the two answers are there", teramati: t.slice(0, 500), cocok: /penguasaan$/.test(new URL(a.url()).pathname) && (await a.locator("button.pin-op").count()) > 0, p: a });
  await kerjakan(a, bank, benar, null, 12);
  t = await bersih(a);
  await R.langkah({ aksi: "Pupil A answers the rest", harap: "every answer received", teramati: `${jawabDb("mulai.m3")} || ${t.slice(0, 200)}`, cocok: /IN_PROGRESS (\d+)\/\1\b/.test(jawabDb("mulai.m3")), p: a });
  await a.getByRole("button", { name: /^(Kumpulkan|Selesaikan)/ }).filter({ visible: true }).first().click(); await a.waitForTimeout(1500);
  const tanya = a.locator('[aria-labelledby="kumpulkan-tanya"]');
  if (await tanya.count()) await tanya.getByRole("button", { name: /^Kumpulkan$/ }).click();
  else { const ya = a.getByRole("button", { name: /^(Ya, |Selesaikan sekarang)/ }).filter({ visible: true }).first(); if (await ya.count()) await ya.click(); }
  await a.waitForTimeout(4000); await siap(a).catch(() => {}); t = await bersih(a);
  await R.langkah({ aksi: "Pupil A hands in during the window", harap: "accepted; the screen says what happens next, truthfully", teramati: `${new URL(a.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}: ${t.slice(0, 500)} || ${jawabDb("mulai.m3")}`, cocok: /POST_TEST FINALIZED/.test(jawabDb("mulai.m3")), p: a });
  t = await ke(a, "/belajar");
  await R.langkah({ aksi: "Pupil A goes on to «Belajar»", harap: "says maintenance is running and until when; does not invite a start that will be refused", teramati: t.slice(0, 700), cocok: /emeliharaan/.test(t), p: a });

  const b = await masuk(orang("mulai.m4"), LEBAR); await siap(b).catch(() => {});
  t = await ke(b, `/belajar/${bab.tugas}/pemetaan`);
  await R.langkah({ aksi: "Pupil B opens Pemetaan Awal during the window", harap: "told it cannot start now and until when; no start that will be refused", teramati: t.slice(0, 700), cocok: /emeliharaan/.test(t), p: b });
  const tombol = b.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first();
  if ((await tombol.count()) && (await tombol.isEnabled())) { await tombol.click(); await b.waitForTimeout(2500); await tenang(b); t = await bersih(b);
    await R.langkah({ aksi: "Pupil B presses «Mulai» anyway", harap: "refused in words that name maintenance; no sitting made", teramati: `${t.slice(0, 500)} || ${jawabDb("mulai.m4")}`, cocok: jawabDb("mulai.m4") === "none" && /emeliharaan/.test(t), p: b }); }
  else await R.langkah({ aksi: "Is there a way to start?", harap: "no live start button; no sitting made", teramati: jawabDb("mulai.m4"), cocok: jawabDb("mulai.m4") === "none", p: b });

  const g = await masuk(orang("mulai.guru"), 1280); await siap(g).catch(() => {});
  t = await ke(g, `/mengajar/${kelas}`);
  await R.langkah({ aksi: "The teacher opens the class during the window", harap: "says maintenance is running and what is on hold", teramati: t.slice(0, 500), cocok: /emeliharaan/.test(t), p: g });

  const jadwal = () => baca(`select coalesce(available_until::text, 'none') || ' ' || status::text from learning_assignments where id='${bab.tugas}'`);
  const semula = jadwal();
  await g.getByRole("link", { name: /^Ubah jadwal/ }).or(g.getByRole("button", { name: /^Ubah jadwal/ })).first().click(); await g.waitForTimeout(1500); await tenang(g);
  await g.locator("#jadwal-sampai").fill("2027-03-01T10:00"); await g.locator("form:has(#jadwal-sampai) [name=alasan]").fill("Sintetis: tenggat dimajukan untuk uji");
  await g.locator("form:has(#jadwal-sampai) button[type=submit], form:has(#jadwal-sampai) button:has-text('Simpan')").first().click(); await g.waitForTimeout(1500);
  const ya = g.getByRole("button", { name: /^(Ya,|Ubah jadwal|Simpan jadwal|Konfirmasi)/ }).filter({ visible: true }).first(); if ((await ya.count()) && (await ya.isEnabled())) await ya.click(); await g.waitForTimeout(2500); await tenang(g);
  t = await bersih(g);
  await R.langkah({ aksi: "The teacher changes the chapter's end date during the window", harap: "refused in words that name maintenance; nothing changed", teramati: `${(await g.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").slice(0, 300)} || db: ${jadwal()} (before: ${semula})`, cocok: jadwal() === semula && /emeliharaan/.test((await g.locator("[role=status], [role=alert]").allInnerTexts()).join(" ")), p: g });

  t = await ke(adm, "/konfigurasi/pemeliharaan");
  await adm.getByRole("button", { name: /^Akhiri sekarang/ }).or(adm.getByRole("link", { name: /^Akhiri sekarang/ })).first().click(); await adm.waitForTimeout(1500); await tenang(adm);
  const alasan = adm.locator("main input[name=alasan]:visible, main textarea[name=alasan]:visible").last(); await alasan.fill("Sintetis: pekerjaan selesai lebih cepat");
  t = await bersih(adm);
  await R.langkah({ aksi: "The admin chooses «Akhiri sekarang»", harap: "asks to confirm, says what follows", teramati: t.slice(t.indexOf("Akhiri pemeliharaan sekarang?"), t.indexOf("Akhiri pemeliharaan sekarang?") + 200), cocok: null, p: adm });
  await adm.getByRole("button", { name: /^(Akhiri sekarang|Ya)/ }).filter({ visible: true }).last().click(); await adm.waitForTimeout(3000); await tenang(adm); await siap(adm).catch(() => {});
  t = await bersih(adm);
  await R.langkah({ aksi: "Confirms", harap: "ended", teramati: `${(await adm.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ")} || ${baca(`select string_agg(to_jsonb(w)->>'ended_at', ',') is not null from maintenance_windows w`)}`, cocok: baca(`select count(*) from maintenance_windows w where to_jsonb(w)->>'ended_at' is not null`) !== "0", p: adm });

  await ke(g, `/mengajar/${kelas}`);
  await g.getByRole("link", { name: /^Ubah jadwal/ }).or(g.getByRole("button", { name: /^Ubah jadwal/ })).first().click(); await g.waitForTimeout(1500); await tenang(g);
  await g.locator("#jadwal-sampai").fill("2027-03-01T10:00"); await g.locator("form:has(#jadwal-sampai) [name=alasan]").fill("Sintetis: tenggat dimajukan untuk uji");
  await g.locator("form:has(#jadwal-sampai) button[type=submit]").first().click(); await g.waitForTimeout(3000); await tenang(g);
  await R.langkah({ aksi: "Control: the teacher makes the same change after it ends", harap: "saved", teramati: `${(await g.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").slice(0, 200)} || db: ${jadwal()}`, cocok: jadwal() !== semula, p: g });

  t = await ke(b, `/belajar/${bab.tugas}/pemetaan`); await mulai(b); await b.locator("button.pin-op").first().waitFor();
  await R.langkah({ aksi: "Pupil B starts after it ends", harap: "the sitting opens; no maintenance wording left", teramati: `${jawabDb("mulai.m4")} || ${(await bersih(b)).slice(0, 250)}`, cocok: /(CREATED|IN_PROGRESS)/.test(jawabDb("mulai.m4")) && !/emeliharaan/.test(await bersih(b)), p: b });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
