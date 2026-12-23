// E19: suspend a pupil who is inside an assessment and reactivate; a teacher closes their own account, asks to reopen,
// Admin PINTAR reopens; a teacher's assignment at the school is ended while they are signed in.
// World: fiksasi mulai-kelas.
import { baca, muatUlang, dunia } from "./lib.mjs";
import { APP, browser, tenang, masuk, orang, halaman } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";
import { siap } from "./pendataan.mjs";
import { bankSoal, kerjakan } from "./duduk.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const R = rekam("E19", {
  judul: "Suspend, close, ask to reopen, end a staff assignment",
  mulai: "class 8M of fiksasi mulai-kelas; a pupil, a teacher, a school admin, Admin PINTAR",
  peran: "pupil, teacher, school admin, Admin PINTAR",
  akhir: "access follows each act at once; the record stays; each person is told what happened and what to do",
  skrip: "e19.mjs",
}, LEBAR);
muatUlang("mulai-kelas");
let bab = orang("mulai.bab"), sekolah = String(orang("smp.sekolah")).replace(/"/g, "");
let kelas = baca(`select node_id from learning_assignments where id='${bab.tugas}'`);
let murid = orang("mulai.m4"), guru = orang("mulai.guru");
const pid = (o) => baca(`select pintar_id from persons where id='${o.person}'`);
const badan = async (p) => (await p.locator("body").innerText()).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const ke = async (p, path) => { await p.goto(APP + path).catch(() => {}); await siap(p).catch(() => {}); await tenang(p); return badan(p); };
const di = (p) => new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>") + new URL(p.url()).search.replace(/[0-9a-f-]{36}/g, "<id>").slice(0, 60);
const pesan = async (p) => (await p.locator("[role=status], [role=alert]").allInnerTexts()).join(" ").replace(/\s+/g, " ").trim().slice(0, 300);
const cobaMasuk = async (o) => { const p = await halaman(LEBAR); await p.goto(APP + "/masuk"); await tenang(p); await p.locator("#identitas").fill(o.email); await p.locator("#password").fill(o.password); await p.keyboard.press("Enter"); await p.waitForTimeout(4000); await tenang(p); return p; };
const benar = (q) => ({ opsi: q.opsi.filter((o) => o.benar), benar: true, kata: "right" });
const bank = bankSoal(baca, `id:${bab.tugas}`, "PRE_TEST");
const duduk = () => baca(`select coalesce((select s.status::text || ' ' || (select count(distinct r.presented_item_id) from responses r join presented_items pi on pi.id=r.presented_item_id where pi.session_id=s.id)::text || '/' || (select count(*) from presented_items pi where pi.session_id=s.id)::text from assessment_sessions s where s.person_id='${murid.person}' and s.learning_assignment_id='${bab.tugas}' order by s.created_at desc limit 1), 'none')`);
// Admin PINTAR has many places: the door of «Seluruh platform» first
const platform = async (p, path) => { let t = await ke(p, path); if (await p.locator("[data-konteks]").count()) { await p.locator("[data-konteks]").filter({ hasText: /Seluruh platform/ }).first().click(); await p.waitForTimeout(2000); t = await ke(p, path); } return t; };
const bagian = async (nama, f) => { try { await f(); } catch (e) { R.tulis(`${nama}: ${String(e.message ?? e).slice(0, 300)}`); console.log("STOPPED", nama, e.message.slice(0, 300)); process.exitCode = 1; } };

const adm = await masuk(orang("pintar.admin1"), 1280); await siap(adm).catch(() => {});

await bagian("suspend", async () => {
  const a = await masuk(murid, LEBAR); await siap(a);
  await ke(a, `/belajar/${bab.tugas}/pemetaan`);
  await a.getByRole("button", { name: /^Mulai/ }).filter({ visible: true }).first().click();
  await kerjakan(a, bank, benar, null, 1);
  await R.langkah({ aksi: "A pupil is inside Pemetaan Awal with 1 answer", harap: "one answer received", teramati: duduk(), cocok: / 1\//.test(duduk()), p: a });
  let t = await platform(adm, `/konfigurasi/keamanan?pid=${pid(murid)}`);
  await adm.locator("#akun-kategori").selectOption({ label: "Keamanan akun" }); await adm.locator("#akun-catatan").fill("Sintetis: uji penangguhan");
  await adm.getByRole("button", { name: /^Tangguhkan akun/ }).click(); await adm.waitForTimeout(3000); await tenang(adm); t = await badan(adm);
  await R.langkah({ aksi: "Admin PINTAR suspends the pupil's account", harap: "done; the account reads as suspended, with the way to reactivate", teramati: `${await pesan(adm)} || ${t.slice(t.indexOf("PENANGGUHAN DAN"), t.indexOf("PENANGGUHAN DAN") + 450)}`, cocok: /ditangguhkan/i.test(t) && /Pulihkan akun/.test(t), p: adm });
  const lanjut = a.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
  if ((await lanjut.count()) && (await lanjut.isEnabled())) await lanjut.click(); await a.waitForTimeout(1500);
  const op = a.locator("button.pin-op").filter({ visible: true }).first(); if (await op.count()) await op.click().catch(() => {});
  const simpan = a.getByRole("button", { name: /^Simpan jawaban/ }).filter({ visible: true }).first(); if ((await simpan.count()) && (await simpan.isEnabled())) await simpan.click().catch(() => {});
  let detik = 0; for (; detik < 30; detik += 5) { await a.waitForTimeout(5000); if (/ditangguhkan|\/masuk/i.test((await badan(a)) + a.url())) break; }
  t = await badan(a);
  await R.langkah({ aksi: "The pupil, without reloading, answers the next question", harap: "refused at once: nothing more is saved; the pupil is told what happened and whom to ask", teramati: `after about ${detik + 5} s, ${di(a)}: ${t.slice(0, 500)} || ${duduk()}`, cocok: / 1\//.test(duduk()) && /ditangguhkan/i.test(t), p: a });
  await a.reload().catch(() => {}); await a.waitForTimeout(2000); t = await badan(a);
  await R.langkah({ aksi: "The pupil reloads", harap: "signed out to the sign-in page, which names the way to ask for reopening (the account's state is not said, by design)", teramati: `${di(a)}: ${t.slice(0, 600)}`, cocok: a.url().includes("/masuk") && /Minta dibuka kembali/.test(t), p: a });
  const b = await cobaMasuk(murid); t = await badan(b);
  await R.langkah({ aksi: "The pupil tries to sign in with the right password", harap: "refused in the same words as a wrong password (by design), with the way to ask for reopening", teramati: `${di(b)}: ${t.slice(0, 600)}`, cocok: b.url().includes("/masuk") && /Minta dibuka kembali/.test(t), p: b });
  await platform(adm, `/konfigurasi/keamanan?pid=${pid(murid)}`);
  await adm.locator("#akun-aktif-alasan").fill("Sintetis: pemeriksaan selesai"); await adm.getByRole("button", { name: /^Pulihkan akun/ }).first().click(); await adm.waitForTimeout(3000); await tenang(adm);
  await R.langkah({ aksi: "Admin PINTAR reactivates", harap: "done; says what the pupil does now", teramati: await pesan(adm), cocok: /Akun|aktif/i.test(await pesan(adm)), p: adm });
  const c = await cobaMasuk(murid); await siap(c).catch(() => {}); t = await badan(c);
  await R.langkah({ aksi: "The pupil signs in again with the same password", harap: "signed in, or told exactly what to do instead", teramati: `${di(c)}: ${t.slice(0, 600)}`, cocok: !new URL(c.url()).pathname.startsWith("/masuk") || /password atau PIN baru|Lupa password|minta/i.test(t), p: c });
  if (!new URL(c.url()).pathname.startsWith("/masuk")) {
    t = await ke(c, `/belajar/${bab.tugas}/pemetaan`);
    await R.langkah({ aksi: "Opens the assessment again", harap: "the same sitting with the saved answer", teramati: `${t.slice(0, 500)} || ${duduk()}`, cocok: /IN_PROGRESS [12]\//.test(duduk()), p: c });
  }
});

await bagian("close", async () => {
  const g = await masuk(guru, LEBAR); await siap(g);
  let t = await ke(g, "/akun");
  const tutup = g.locator("form:has(input[name=jenis][value=CLOSE])").first();
  await R.langkah({ aksi: "A teacher opens «Akun saya» and reads how to close the account", harap: "says what closing does, before the act", teramati: t.slice(t.indexOf("MENINGGALKAN"), t.indexOf("MENINGGALKAN") + 1500), cocok: (await tutup.count()) === 1, p: g });
  await tutup.locator("input[name=konfirmasi]").check(); await tutup.getByRole("button", { name: /^Tutup akun saya/ }).click(); await g.waitForTimeout(9000); await tenang(g); t = await badan(g);
  await R.langkah({ aksi: "Closes it", harap: "signed out at once, onto a page that says the account is closed and how to ask to reopen", teramati: `${di(g)}: ${t.slice(0, 600)}`, cocok: /ditutup/i.test(t), p: g });
  t = await ke(g, `/mengajar/${kelas}`);
  await R.langkah({ aksi: "Tries the class page again", harap: "not shown", teramati: `${di(g)}: ${t.slice(0, 300)}`, cocok: !/Ayu Lestari/.test(t), p: g });
  const b = await cobaMasuk(guru); t = await badan(b);
  await R.langkah({ aksi: "Signs in with the right password", harap: "refused (same words as a wrong password, by design), with the way to ask for reopening", teramati: `${di(b)}: ${t.slice(0, 600)}`, cocok: b.url().includes("/masuk") && /Minta dibuka kembali/.test(t), p: b });
  await ke(b, "/masuk/buka-kembali");
  await b.locator("#bk-identitas").fill(guru.email); await b.locator("#bk-pesan").fill("Sintetis: saya menutup akun karena keliru, mohon dibuka lagi.");
  await b.getByRole("button", { name: /Kirim/ }).first().click(); await b.waitForTimeout(3000); await tenang(b); t = await badan(b);
  await R.langkah({ aksi: "Sends a reopening request, signed out", harap: "told it waits for Admin PINTAR; what happens next", teramati: t.slice(0, 700), cocok: /Admin PINTAR/.test(t), p: b });
  t = await platform(adm, "/konfigurasi/keamanan");
  const i = t.indexOf("Permintaan dari pemilik akun");
  await R.langkah({ aksi: "Admin PINTAR reads the request queue", harap: "the request with the person and their message", teramati: t.slice(i, i + 700), cocok: t.includes("karena keliru"), p: adm });
  const baris = adm.locator("li, article, tr, div.pin-kartu").filter({ hasText: "karena keliru" }).last();
  console.log("KONTROL", JSON.stringify(await baris.locator("button, input, textarea, select").evaluateAll((x) => x.map((c) => c.tagName + ":" + c.type + ":" + c.name + ":" + (c.innerText || "").slice(0, 40)))));
  for (const al of await baris.locator("textarea:visible, input[type=text]:visible").all()) await al.fill("Sintetis: identitas dipastikan lewat sekolah");
  for (const c of await baris.locator("input[type=checkbox]:visible").all()) await c.check();
  await baris.getByRole("button", { name: /Buka kembali|Setujui|Buka akun|Pulihkan/ }).first().click(); await adm.waitForTimeout(3000); await tenang(adm);
  await R.langkah({ aksi: "Admin PINTAR reopens the account", harap: "done; says the owner can sign in and how", teramati: await pesan(adm), cocok: /dapat dipakai lagi|dibuka/i.test(await pesan(adm)), p: adm });
  const c = await cobaMasuk(guru); await siap(c).catch(() => {}); t = await badan(c);
  await R.langkah({ aksi: "The teacher signs in with the old password", harap: "signed in, or told plainly to make a new password and how", teramati: `${di(c)}: ${t.slice(0, 600)}`, cocok: !new URL(c.url()).pathname.startsWith("/masuk") || /password atau PIN baru|Lupa password/i.test(t), p: c });
});

await bagian("end", async () => {
  muatUlang("mulai-kelas");
  const segar = (k) => { const v = dunia()[k]; return typeof v === "string" && v.startsWith("{") ? JSON.parse(v) : v; };
  bab = segar("mulai.bab"); guru = segar("mulai.guru"); murid = segar("mulai.m4"); sekolah = String(segar("smp.sekolah")).replace(/"/g, ""); kelas = baca(`select node_id from learning_assignments where id='${bab.tugas}'`);
  const g = await masuk(guru, LEBAR); await siap(g);
  let t = await ke(g, `/mengajar/${kelas}`);
  await R.langkah({ aksi: "(world reloaded) The teacher is on the class page", harap: "the class and its pupils", teramati: t.slice(0, 250), cocok: /8M/.test(t), p: g });
  const s = await masuk(segar("smp.admin"), 1280); await siap(s);
  await ke(s, `/konfigurasi/staf?orang=${guru.person}`);
  const akhiri = s.locator("form:has(button:has-text('Akhiri tugas di sekolah ini'))").first();
  console.log("AKHIRI", JSON.stringify(await akhiri.locator("button, input, textarea, select").evaluateAll((x) => x.map((c) => c.tagName + ":" + c.type + ":" + c.name))));
  const sel = akhiri.locator("select").first(); if (await sel.count()) await sel.selectOption({ label: "Pindah tugas ke sekolah lain" });
  for (const r of await akhiri.locator("input[type=radio][value]").all()) { if (/Pindah/.test(await r.evaluate((e) => e.closest("label")?.innerText || ""))) await r.check(); }
  await akhiri.locator("textarea, input[name=alasan]").first().fill("Sintetis: pindah tugas ke sekolah lain");
  await akhiri.getByRole("button", { name: /^Akhiri tugas di sekolah ini/ }).click(); await s.waitForTimeout(2000);
  const ya = s.getByRole("button", { name: /^(Ya,|Akhiri tugas|Konfirmasi)/ }).filter({ visible: true }).last(); t = await badan(s);
  await R.langkah({ aksi: "The school admin fills the reason and presses «Akhiri tugas di sekolah ini»", harap: "asks first, naming the roles that end; nothing has ended yet", teramati: t.slice(t.indexOf("Akhiri tugas Galuh"), t.indexOf("Akhiri tugas Galuh") + 250), cocok: /Akhiri tugas .* di SMP Sintetis Cendekia\?/.test(t) && baca(`select count(*) from role_assignments where person_id='${guru.person}' and revoked_at is null and valid_until > now()`) !== "0", p: s });
  if (!/diakhiri|✓/.test(await pesan(s)) && (await ya.count())) { await ya.click(); await s.waitForTimeout(3000); await tenang(s); }
  await R.langkah({ aksi: "Confirms", harap: "the assignment has ended; the record stays", teramati: `${await pesan(s)} || live roles here: ${baca(`select count(*) from role_assignments ra join org_nodes n on n.id=ra.scope_node_id where ra.person_id='${guru.person}' and ra.revoked_at is null and ra.valid_until > now()`)} · rows kept: ${baca(`select count(*) from role_assignments where person_id='${guru.person}'`)}`, cocok: baca(`select count(*) from role_assignments where person_id='${guru.person}' and revoked_at is null and valid_until > now()`) === "0", p: s });
  t = await ke(g, `/mengajar/${kelas}/bukti`);
  await R.langkah({ aksi: "The signed-in teacher presses on: the class's evidence", harap: "not shown; told why or where to go", teramati: `${di(g)}: ${t.slice(0, 500)}`, cocok: !/Ayu Lestari/.test(t), p: g });
  t = await ke(g, "/mengajar");
  await R.langkah({ aksi: "Goes to «Mengajar»", harap: "says they no longer teach there, not an empty or broken page", teramati: `${di(g)}: ${t.slice(0, 600)}`, cocok: !/8M/.test(t), p: g });
  t = await ke(g, "/");
  await R.langkah({ aksi: "Goes to the start page", harap: "tells the person what they can still do", teramati: `${di(g)}: ${t.slice(0, 500)}`, cocok: null, p: g });
});
await browser.close();
