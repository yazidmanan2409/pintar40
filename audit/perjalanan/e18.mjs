// E18: a member of staff reports a problem with a picture from the page it happened on, the school's admin and then
// Admin platform handle it, and the reporter sees the outcome. With it: who may not see the report or its picture.
// Local stack, synthetic people.
import { join } from "node:path";
import { muatUlang, baca } from "./lib.mjs";
import { APP, BAHASA, orang, browser, tenang, teks, halaman, perangkat, masuk, lewati } from "./bantu.mjs";
import { rekam } from "./rekam.mjs";

const LEBAR = Number(process.env.AUDIT_LEBAR ?? 1280);
const rata = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const ISI = {
  lakukan: "Saya membuka kelas 4A untuk melihat siapa yang sudah mengumpulkan.",
  harapan: "Daftar murid dan keadaan tiap murid tampil.",
  terjadi: "Daftar murid tidak berubah setelah murid mengumpulkan.",
};
const LANGKAH1 = "Admin sekolah memeriksa kelas itu hari ini.";
const LANGKAH2 = "Sudah diperbaiki. Muat ulang halaman kelas.";

const R = rekam("E18", {
  judul: "a problem is reported with a picture, handled, and the reporter sees the outcome",
  mulai: "base world (fixture); a teacher on their class page",
  peran: "teacher (reporter), school admin, platform admin; another school's admin, another teacher and a pupil as those who must not see",
  akhir: "the reporter sees the outcome",
  skrip: "e18.mjs",
}, LEBAR);

const siap = async (p) => {
  await p.waitForFunction(() => !/Memuat halaman|Loading page/.test(document.querySelector("main")?.innerText ?? "Memuat halaman"));
  await tenang(p); await lewati(p);
};
const isi = async (p) => rata(await p.locator("main").innerText());
// a link in the side navigation; on a phone it is behind «Buka menu»
async function lewatNav(p, nama) {
  const t = () => p.getByRole("link", { name: nama }).filter({ visible: true });
  if (!(await t().count())) { await p.getByRole("button", { name: /^(Buka menu|Open menu)/ }).click(); await p.waitForTimeout(500); }
  await t().first().click();
}
// «Laporan saya», as the reporter finds it again: the menu under their own name, from their class page
async function laporanSaya(p, dariHalaman) {
  await p.goto(dariHalaman); await siap(p);
  const namaSendiri = () => p.locator("button.pin-menu-tombol").filter({ visible: true });
  if (!(await namaSendiri().count())) { await p.getByRole("button", { name: /^(Buka menu|Open menu)/ }).click(); await p.waitForTimeout(500); }
  await namaSendiri().first().click();
  await p.getByRole("menuitem", { name: /^(Laporan saya|My reports)/ }).click();
  await p.waitForURL(/\/lapor\/saya/); await siap(p);
}
async function triase(p) {
  await p.goto(`${APP}/konfigurasi`); await siap(p);
  await p.getByRole("link", { name: /^(Laporan masalah|Problem reports)/ }).filter({ visible: true }).first().click();
  await p.waitForURL(/laporan-masalah/); await siap(p);
  return p.locator("#laporan-masalah");
}
const baris = () => baca(`select coalesce(string_agg(status||' · role '||reporter_role||' · page '||page||' · stops a class '||stops_class||' · picture '||(screenshot_path is not null)||' · next step '||coalesce(next_step,'none'), ' | '), 'no report') from support_reports`);

try {
  muatUlang();
  const kelas = orang("sd.kelas4a");
  const kelasId = kelas;
  const G = await masuk(orang("sd.guru4a"), LEBAR);
  await siap(G);
  await G.goto(`${APP}/mengajar/${kelasId}`); await siap(G);
  const lampiran = join(R.dir, "lampiran.png");
  await G.screenshot({ path: lampiran });
  await R.langkah({ aksi: "Teacher signs in and opens their class", harap: "the class page", cocok: new URL(G.url()).pathname.startsWith("/mengajar/") && baris() === "no report", teramati: `${(await isi(G)).slice(0, 200)} · reports in the database: ${baris()}`, p: G });
  await lewatNav(G, /^(Laporkan masalah|Report a problem)/);
  await G.waitForURL(/\/lapor\?/); await siap(G);
  await R.langkah({ aksi: "«Laporkan masalah» from that page", harap: "the form, naming the page it happened on in words", teramati: (await isi(G)).slice(0, 600), cocok: (await G.locator("textarea").count()) === 3, p: G });
  await G.locator('textarea[name="lakukan"]').fill(ISI.lakukan);
  await G.locator('textarea[name="harapan"]').fill(ISI.harapan);
  await G.locator('textarea[name="terjadi"]').fill(ISI.terjadi);
  await G.locator('input[name="hentikan"]').check();
  await G.locator("#lapor-tangkapan").setInputFiles(lampiran);
  await G.waitForFunction(() => !!document.querySelector('input[name="tangkapan"]')?.value, null, { timeout: 30000 });
  await R.langkah({ aksi: "Fills the three answers, marks that a class is stopped, adds a picture", harap: "the picture is said to be attached", cocok: /terlampir|attached/i.test(await G.locator(".pin-lapor-isian").last().innerText()), teramati: rata(await G.locator(".pin-lapor-isian").last().innerText()), p: G });
  await G.getByRole("button", { name: /^(Kirim laporan|Send report)/ }).click();
  await G.waitForURL(/\/lapor\/saya/); await siap(G);
  const s1 = await isi(G);
  await R.langkah({ aksi: "«Kirim laporan»", harap: "received, said at once, with the status and the next step", teramati: `${s1.slice(0, 700)} · database: ${baris()}`, cocok: /Diterima/.test(s1) && /^DITERIMA .*role EDUCATOR .*stops a class true .*picture true/.test(baris()), p: G });
  const jalur = baca("select screenshot_path from support_reports limit 1");
  const alamatGambar = `${APP}/api/assets/read-url?alih=1&path=${encodeURIComponent(jalur)}`;
  const ambil = async (p) => { const r = await p.context().request.get(alamatGambar, { maxRedirects: 5 }); return `${r.status()} ${(r.headers()["content-type"] ?? "").split(";")[0]}`; };

  // ── those who must not see it
  for (const [kunci, siapa] of [["smp.admin", "another school's admin"], ["smp.guru8a", "another school's teacher"]]) {
    const p = await masuk(orang(kunci), LEBAR);
    await siap(p);
    let lihat;
    if (kunci === "smp.admin") lihat = rata(await (await triase(p)).innerText());
    else { await p.goto(`${APP}/lapor/saya`); await siap(p); lihat = await isi(p); }
    const g = await ambil(p);
    await R.langkah({ aksi: `${siapa} looks at the reports, and asks for the picture by its address`, harap: "neither the report nor the picture", teramati: `${lihat.slice(0, 250)} · picture request: ${g}`, cocok: !lihat.includes(ISI.terjadi) && !/^200 image/.test(g), p });
    await p.context().close();
  }
  // a primary pupil signs in with the class card and its PIN
  const murid = orang("w1.murid1");
  const m = await halaman(LEBAR);
  await m.goto(`${APP}/masuk`); await tenang(m);
  await m.getByRole("button", { name: /kartu kelas|class card/i }).first().click();
  await m.locator("#kartu").fill(murid.kartu); await m.locator("#pin").fill(murid.pin); await m.locator("#pin").press("Enter");
  await m.waitForURL((x) => !x.pathname.startsWith("/masuk")); await tenang(m); await perangkat(m);
  await m.goto(`${APP}/lapor`); await siap(m);
  await R.langkah({ aksi: "A primary pupil, signed in by class card, opens the report page", harap: "told to tell the teacher; no form", teramati: (await isi(m)).slice(0, 250), cocok: (await m.locator("textarea").count()) === 0, p: m });
  await m.context().close();

  // ── the school's admin
  const A = await masuk(orang("sd.admin"), LEBAR);
  await siap(A);
  let bagian = await triase(A);
  const t1 = rata(await bagian.innerText());
  const gA = await ambil(A);
  await R.langkah({ aksi: "School admin: Konfigurasi → «Laporan masalah»", harap: "the report, who sent it, that a class is stopped, and the picture", teramati: `${t1.slice(0, 700)} · picture request: ${gA}`, cocok: t1.includes(ISI.terjadi) && /^200 image/.test(gA), p: A });
  await bagian.locator("[data-buka-ubah]").first().click(); await A.waitForURL(/ubah=/); await siap(A);
  let form = bagian.locator("form");
  await form.locator('[name="langkah"]').fill(LANGKAH1);
  await form.getByRole("button", { name: /^(Perbarui status|Update status)/ }).click();
  await A.waitForURL(/lapor=MOVED/); await siap(A);
  await R.langkah({ aksi: "«Ubah status» → Ditangani, with the next step for the reporter", harap: "moved, and said on the report", teramati: `${rata(await bagian.innerText()).slice(0, 600)} · database: ${baris()}`, cocok: /^DITANGANI /.test(baris()), p: A });

  await laporanSaya(G, `${APP}/mengajar/${kelasId}`);
  const s2 = await isi(G);
  await R.langkah({ aksi: "Teacher returns by the menu under their own name → «Laporan saya»", harap: "Ditangani, with the admin's next step", teramati: s2.slice(0, 700), cocok: /Ditangani/.test(s2) && s2.includes(LANGKAH1), p: G });

  // ── Admin platform
  const P = await masuk(orang("pintar.admin1"), LEBAR);
  await lewati(P);
  await P.goto(`${APP}/`); await siap(P);
  const pintu = P.locator('[data-pemilih="konteks"] button[data-konteks="MENGELOLA:PLATFORM"]');
  await pintu.click(); await P.waitForURL((x) => x.pathname !== "/"); await siap(P);
  bagian = await triase(P);
  const t2 = rata(await bagian.innerText());
  await R.langkah({ aksi: "Platform admin, «Seluruh platform»: «Laporan masalah»", harap: "the same report with its school and the admin's step", teramati: t2.slice(0, 700), cocok: t2.includes(ISI.terjadi) && t2.includes(LANGKAH1), p: P });
  await bagian.locator("[data-buka-ubah]").first().click(); await P.waitForURL(/ubah=/); await siap(P);
  form = bagian.locator("form");
  await form.locator('[name="langkah"]').fill(LANGKAH2);
  await form.getByRole("button", { name: /^(Perbarui status|Update status)/ }).click();
  await P.waitForURL(/lapor=MOVED/); await siap(P);
  await R.langkah({ aksi: "«Ubah status» → Selesai, with the outcome", harap: "finished; nothing further to move", teramati: `${rata(await bagian.innerText()).slice(0, 600)} · database: ${baris()}`, cocok: /^SELESAI /.test(baris()) && (await bagian.locator("[data-buka-ubah]").count()) === 0, p: P });

  await laporanSaya(G, `${APP}/mengajar/${kelasId}`);
  const s3 = await isi(G);
  await R.langkah({ aksi: "Teacher opens «Laporan saya» again", harap: "Selesai, with the outcome written", teramati: s3.slice(0, 700), cocok: /Selesai/.test(s3) && s3.includes(LANGKAH2), p: G });
  await R.langkah({ oleh: "fixture", aksi: "The record of the three acts, read in the database", harap: "received once, moved twice", teramati: baca("select string_agg(action, ', ' order by at) from audit_log where target_table='support_reports'"), cocok: baca("select count(*) from audit_log where target_table='support_reports'") === "3" });
} catch (e) {
  R.tulis(String(e.message ?? e).slice(0, 500));
  console.log("STOPPED:", e.message);
  process.exitCode = 1;
}
await browser.close();
