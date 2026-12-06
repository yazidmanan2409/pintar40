// AR-C · L-166 (the owner's ruling, 2 Dec 07:43Z via Bob): «retakes within the limit without approval until passing; no
// voluntary retake after a pass, enforced at the database and app levels». The walk's assertions; like AR-C's they
// JUDGE: one JSON line each in <out>/ar-c-l166.jsonl, and the walk fails (exit 1) when any is red.
//   node audit/perjalanan/ar-c-l166.mjs        (AUDIT_LEBAR=1280,390,320 by default)
//
//   L1  within the limit, not passed (fixture l166-dalam-batas: Wahyu Saputra, W14's chapter, limit 2, 1 used, «Belum
//       lulus»): /belajar, /hasil, the chapter page and «Apa berikutnya» (/lanjut) each offer «Mulai Uji Penguasaan»,
//       and he can start: pressing it on /penguasaan opens a NEW sitting (read from the record, attempts 2 of 2)
//   L2  passed (the world as loaded: Ratih Kusuma, W14's chapter, «Lulus», 1 of 2 used): no surface offers «Mulai Uji
//       Penguasaan», and /penguasaan stays on its own address and SAYS the refusal (no silent redirect, no start button)
//   L3  the teacher's «Minta satu kesempatan lagi» (form[data-atur-tindakan="minta"] in «Atur») appears ONLY when the
//       attempts are used up: absent for Wahyu (1 of 2, fixture l166-dalam-batas; W14's teacher, Nur Aisyah), present for
//       Sinta (j3.murid_resmi, J3's chapter, limit 1, 1 used, «Belum lulus»; her teacher j3.guru)
//   L1-kesempatan  the attempt line [data-kesempatan] «Kesempatan ke-2 dari 2 dapat dikerjakan.» on the home, /hasil and
//       the chapter, and on /hasil «Mulai Uji Penguasaan» under [data-ulang-dalam-batas] (Second Eye 08:38Z)
//   L2's refusal as built: section[data-sudah-lulus], h1 «Anda sudah lulus Uji Penguasaan bab ini» holding the focus,
//       «Buka pelajaran bab ini» to the chapter, «Lihat hasil» to /hasil, no form and no start control
//   L4  the lapsed grant (fixture l166-izin-lewat: Sinta's retake approved, then a confirmed key correction makes her
//       pass before she uses it): her teacher's «Siapa» row reads «Tidak lagi diperlukan: murid sudah lulus sebelum
//       memakai kesempatan tambahan ini.», not «disetujui», with no «minta»; the school admin sees neither; Sinta gets
//       the passed page on /penguasaan and no offer anywhere. Plant l4: the old «disetujui» in the teacher's row, a
//       «minta» form on the admin's page (the learner's part is red by itself on a head before L-166)
//   L3-admin  the school admin (no CAN_VIEW_LEARNER_RESULT) sees no «minta» for Sinta (Sharon D322-1); a must-not, its
//       red by the l3 plant
// The words are read from the screen with their hooks.
//
// RED FIRST: on a head before L-166, L1 and L2-penolakan are red by themselves. L2-tawaran (nothing offered after a pass)
// and L3 hold on that head already, so their red is a PLANT: AUDIT_L166_TANAM=l2 adds a «Mulai Uji Penguasaan» button
// to each of Ratih's four surfaces; l3 adds a «minta» form to Wahyu's «Atur» and removes Sinta's, in THIS BROWSER
// ONLY, right before L3 reads it. Never set on an evidence run.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI = /^(Mulai Uji Penguasaan|Start the Mastery Check)$/i;
const TANAM = new Set((process.env.AUDIT_L166_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const SUDAH_LULUS = /^(Anda sudah lulus Uji Penguasaan bab ini|You have passed this chapter's Mastery Check)\.?$/i;
// L1's offer line (Second Eye 08:38Z): [data-kesempatan] «Kesempatan ke-{n} dari {batas} dapat dikerjakan.»
const KESEMPATAN = /^(Kesempatan ke-2 dari 2 dapat dikerjakan\.|Attempt 2 of 2 can be taken\.)$/i;
const LEWAT = /Tidak lagi diperlukan: murid sudah lulus sebelum memakai kesempatan tambahan ini\.|No longer needed: the student passed before using this extra attempt\./i;
// what a passed learner must never be shown (Daisy 6 Dec 22:30Z): an offer to sit it, its readiness, an attempt line, «once more»
// «Kesempatan ke-…» is the OFFER line («Kesempatan ke-{n} dari {batas} dapat dikerjakan.» / «… dapat dikerjakan.»), never the
// result's own label «Kesempatan ke-1», which says which attempt the result in force came from
const SESUDAH_LULUS_TIDAK = /Mulai Uji Penguasaan|Siap untuk Uji Penguasaan|Kesempatan ke-\d+ (dari \d+ )?dapat dikerjakan|Sekali lagi|sekali lagi/;
const KESEMPATAN_KATA = /Kesempatan ke-2 dari 2 dapat dikerjakan\.|Attempt 2 of 2 can be taken\./;
const TIDAK_ADA = /Halaman ini tidak ada|This page does not exist/i;
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)"];
let merahSemua = 0;

for (const lebar of LEBAR) {
  // ── L1 and L3 (absent): Wahyu, within the limit
  muatUlang("l166-dalam-batas");
  let D = dunia();
  const wahyu = D["l166.murid"], W = D["w14.bab"], guru14 = D["w14.guru"], K9 = D["boot.kelas9a"];
  let j = await jalan({ perjalanan: "ar-c-l166", lebar, zona: "WIB", nama: "AR-C L-166 · dalam batas",
    label: [...LABEL, "keadaan fiksasi: murid belum lulus, 1 dari 2 kesempatan (sintetis)"] });
  let P = pemeriksa(j);
  await j.langkah("L1", "within the limit, not passed: «Mulai Uji Penguasaan» on all four surfaces, and he starts", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, wahyu); await lewatiTur(j);
    const n = await tawaran(j, W.tugas, foto, "l1");
    data("offers", { ...n, kata: undefined });
    for (const [k, v] of Object.entries(n.kata)) data(`words_${k}`, v);
    P.nyatakan("L1-tawaran", "4 permukaan", ["beranda", "hasil", "bab", "lanjut"].every((k) => n[k] >= 1), { tawaran_per_halaman: n });
    // the line that says which attempt it is: on /hasil under [data-ulang-dalam-batas], the chapter's step line, the home's card
    P.nyatakan("L1-kesempatan", "beranda, hasil, bab", ["beranda", "hasil", "bab"].every((k) => n.kesempatan[k]) && n.dalamBatas === 1,
      { kesempatan: n.kesempatan, hasil_dalam_batas: n.dalamBatas });
    const sebelum = Number(baca(`select count(*) from public.assessment_sessions where person_id = '${wahyu.person}' and assessment_assignment_id = '${W.up}'`));
    await buka(j, `/belajar/${W.tugas}/penguasaan`);
    const b = j.page.locator("main a, main button").filter({ hasText: MULAI }).first();
    let mulai = false;
    if (await b.count()) { await b.click().catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); mulai = true; }
    await foto("l1-mulai");
    const sesudah = Number(baca(`select count(*) from public.assessment_sessions where person_id = '${wahyu.person}' and assessment_assignment_id = '${W.up}'`));
    P.nyatakan("L1-mulai", `/belajar/${W.tugas}/penguasaan`, mulai && sesudah === sebelum + 1,
      { tombol: mulai, sesi_sebelum: sebelum, sesi_sesudah: sesudah, alamat: new URL(j.page.url()).pathname });
    await keluar(j);
  });
  await j.langkah("L3a", "W14's teacher: no «minta» for Wahyu (1 of 2 used)", async ({ foto, data }) => {
    await masukEmail(j, guru14); await lewatiTur(j);
    const r = await atur(j, K9, W.up, wahyu.nama, TANAM.has("l3") ? "tambah" : null);
    await foto("l3a-atur-wahyu");
    data("words", r.teks.slice(0, 600));
    // with nothing to manage the row may offer no «Atur» at all: then no «minta» anywhere on «Siapa» is the reading
    P.nyatakan("L3-belum-habis", "«Atur» Wahyu", r.minta === 0, { atur_terbuka: r.terbuka, form_minta: r.minta, tanam: TANAM.has("l3") });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── L2 and L3 (present): the world as loaded
  muatUlang();
  D = dunia();
  const W2 = D["w14.bab"];   // the reload gives new ids: never the first load's
  const ratih = D["w14.murid_terbit"], sinta = D["j3.murid_resmi"], J3 = D["j3.bab"], guruJ3 = D["j3.guru"], KJ3 = D["j3.kelas"];
  j = await jalan({ perjalanan: "ar-c-l166-lulus", lebar, zona: "WIB", nama: "AR-C L-166 · lulus · habis", label: LABEL });
  P = pemeriksa(j);
  await j.langkah("L2", "passed: nothing offered, and /penguasaan says the refusal", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, ratih); await lewatiTur(j);
    const n = await tawaran(j, W2.tugas, foto, "l2");
    data("offers", { ...n, kata: undefined });
    // a page that is not there offers nothing too: each surface must be the chapter's own page, not «tidak ada»
    for (const [k, v] of Object.entries(n.kata)) data(`words_${k}`, v);
    P.nyatakan("L2-tawaran", "4 permukaan", ["beranda", "hasil", "bab", "lanjut"].every((k) => n[k] === 0) && n.tidak_ada.length === 0 && n.larangan.length === 0,
      { tawaran_per_halaman: { ...n, kata: undefined }, larangan: n.larangan });
    await buka(j, `/belajar/${W2.tugas}/penguasaan`); await foto("l2-penguasaan");
    const alamat = new URL(j.page.url()).pathname;
    const tombol = await j.page.locator("main a, main button").filter({ hasText: MULAI }).count();
    const t = await teks(j);
    data("words", t.slice(0, 600));
    // the refusal as built (Second Eye 08:38Z): section[data-sudah-lulus], its h1 siklus.di.penguasaan_sudah_lulus with the
    // focus moved to it, «Buka pelajaran bab ini» to the chapter and «Lihat hasil» to /hasil, and no start control at all
    const sec = await j.page.locator("main section[data-sudah-lulus]").count();
    const h1 = RAPI(await j.page.locator("main section[data-sudah-lulus] h1").first().innerText().catch(() => ""));
    const fokus = await j.page.evaluate(() => { const a = document.activeElement; return !!a && a.matches("main section[data-sudah-lulus] h1, main section[data-sudah-lulus] [data-fokus-awal]") && /sudah lulus|have passed/i.test(a.textContent ?? ""); });
    const keBab = await j.page.locator(`main a[href="/belajar/${W2.tugas}"]`).filter({ hasText: /^(Buka pelajaran bab ini|Open this chapter's lessons)$/i }).count();
    const keHasil = await j.page.locator(`main a[href="/belajar/${W2.tugas}/hasil"]`).filter({ hasText: /^(Lihat hasil|See the result|View result)$/i }).count();
    const form = await j.page.locator("main form").count();
    P.nyatakan("L2-penolakan", `/belajar/${W2.tugas}/penguasaan`, alamat.endsWith("/penguasaan") && tombol === 0 && form === 0 && !TIDAK_ADA.test(t)
      && sec === 1 && SUDAH_LULUS.test(h1) && fokus && keBab === 1 && keHasil === 1,
      { alamat, tombol_mulai: tombol, form, bagian: sec, h1, fokus, ke_bab: keBab, ke_hasil: keHasil, kata: t.slice(0, 300) });
    await keluar(j);
  });
  await j.langkah("L3b", "J3's teacher: «minta» for Sinta (1 of 1 used, not passed)", async ({ foto, data }) => {
    await masukEmail(j, guruJ3); await lewatiTur(j);
    const r = await atur(j, KJ3, J3.up, sinta.nama, TANAM.has("l3") ? "hapus" : null);
    await foto("l3b-atur-sinta");
    data("words", r.teks.slice(0, 600));
    P.nyatakan("L3-habis", "«Atur» Sinta", r.terbuka && r.minta === 1, { atur_terbuka: r.terbuka, form_minta: r.minta, tanam: TANAM.has("l3") });
    await keluar(j);
  });
  await j.langkah("L3c", "the school admin (no CAN_VIEW_LEARNER_RESULT): no «minta» for Sinta (Sharon D322-1)", async ({ foto, data }) => {
    await masukEmail(j, D["w14.admin"]); await lewatiTur(j);
    const r = await atur(j, KJ3, J3.up, sinta.nama, TANAM.has("l3") ? "tambah" : null);
    await foto("l3c-atur-sinta-admin");
    data("words", r.teks.slice(0, 600));
    P.nyatakan("L3-admin", "«Atur» Sinta (admin sekolah)", r.minta === 0, { atur_terbuka: r.terbuka, form_minta: r.minta, tanam: TANAM.has("l3") });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── L4: the lapsed grant (fixture l166-izin-lewat; Second Eye 09:01Z, Sharon's case 13)
  muatUlang("l166-izin-lewat");
  D = dunia();
  const sinta4 = D["j3.murid_resmi"], J34 = D["j3.bab"], guru4 = D["j3.guru"], K4 = D["j3.kelas"];
  j = await jalan({ perjalanan: "ar-c-l166-lewat", lebar, zona: "WIB", nama: "AR-C L-166 · izin tak terpakai",
    label: [...LABEL, "keadaan fiksasi: kesempatan tambahan disetujui, murid lulus sebelum memakainya (sintetis)"] });
  P = pemeriksa(j);
  await j.langkah("L4a", "her teacher on «Siapa»: «Tidak lagi diperlukan …», not «disetujui», and no «minta»", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru4); await lewatiTur(j);
    const r = await baris(j, K4, J34.up, sinta4.nama, TANAM.has("l4") ? "lama" : null);
    await foto("l4a-siapa-guru");
    data("row", r.baris);
    P.nyatakan("L4-guru", "«Siapa» Sinta (guru)", LEWAT.test(r.baris) && !/disetujui|approved/i.test(r.baris) && r.minta === 0,
      { baris: r.baris, form_minta: r.minta, tanam: TANAM.has("l4") });
    await keluar(j);
  });
  await j.langkah("L4b", "the school admin: neither that line nor «minta»", async ({ foto, data }) => {
    await masukEmail(j, D["w14.admin"]); await lewatiTur(j);
    const r = await baris(j, K4, J34.up, sinta4.nama, TANAM.has("l4") ? "tambah" : null);
    await foto("l4b-siapa-admin");
    data("row", r.baris);
    P.nyatakan("L4-admin", "«Siapa» Sinta (admin sekolah)", !LEWAT.test(r.halaman) && r.minta === 0, { baris: r.baris, form_minta: r.minta, tanam: TANAM.has("l4") });
    await keluar(j);
  });
  await j.langkah("L4c", "Sinta: the passed page on /penguasaan, nothing offered elsewhere", async ({ foto, data }) => {
    await masukEmail(j, sinta4); await lewatiTur(j);
    const n = await tawaran(j, J34.tugas, foto, "l4");
    await buka(j, `/belajar/${J34.tugas}/penguasaan`); await foto("l4c-penguasaan");
    const alamat = new URL(j.page.url()).pathname;
    const sec = await j.page.locator("main section[data-sudah-lulus]").count();
    const tombol = await j.page.locator("main a, main button").filter({ hasText: MULAI }).count();
    data("offers", { ...n, kata: undefined });
    for (const [k, v] of Object.entries(n.kata)) data(`words_${k}`, v);
    P.nyatakan("L4-murid", `/belajar/${J34.tugas}`, ["beranda", "hasil", "bab", "lanjut"].every((k) => n[k] === 0) && n.tidak_ada.length === 0 && n.larangan.length === 0
      && alamat.endsWith("/penguasaan") && sec === 1 && tombol === 0, { tawaran_per_halaman: { ...n, kata: undefined }, larangan: n.larangan, alamat, bagian: sec, tombol_mulai: tombol });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-c-l166: ${merahSemua} red assertion(s)`);
process.exit(merahSemua ? 1 : 0);

function pemeriksa(j) {
  const berkas = join(j.out, "ar-c-l166.jsonl");
  let merah = 0;
  return {
    nyatakan(id, titik, ok, rincian) {
      if (!ok) merah++;
      appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
      return ok;
    },
    merah: () => merah,
  };
}
async function teks(j) { return RAPI(await j.page.locator("main").first().innerText().catch(() => "")); }
async function buka(j, jalur) {
  await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(500);
  await lewatiTur(j);
  const m = j.page.getByRole("button", { name: /^(Mengerti|Got it|OK)$/i }).first();
  if (await m.isVisible().catch(() => false)) { await m.click().catch(() => {}); await j.page.waitForTimeout(300); }
}
/** how many «Mulai Uji Penguasaan» each of the four surfaces offers (as AR-C's C1-disetujui reads them) */
async function tawaran(j, T, foto, awalan) {
  const n = { tidak_ada: [], kesempatan: {}, dalamBatas: 0, kata: {}, larangan: [] };
  for (const [nama, url] of [["beranda", "/belajar"], ["hasil", `/belajar/${T}/hasil`], ["bab", `/belajar/${T}`], ["lanjut", `/belajar/${T}/lanjut`]]) {
    await buka(j, url);
    if (awalan === "l2" && TANAM.has("l2")) await j.page.evaluate(() => { const b = document.createElement("button"); b.textContent = "Mulai Uji Penguasaan"; document.querySelector("main")?.appendChild(b); });
    await foto(`${awalan}-${nama}`);
    n[nama] = await j.page.locator("main a, main button").filter({ hasText: MULAI }).count();
    const kata = await teks(j);
    n.kata[nama] = kata.slice(0, 900);   // the page's visible words, recorded with the step (Daisy 6 Dec 22:30Z)
    if (TIDAK_ADA.test(kata)) n.tidak_ada.push(nama);
    // after a pass, the must-nots read on the page itself, not only counted
    const larangan = kata.match(SESUDAH_LULUS_TIDAK);
    if (larangan) n.larangan.push(`${nama}: «${larangan[0]}»`);
    // /hasil and /lanjut carry the line as [data-kesempatan]; the home's card line and the chapter's step line carry it as
    // words only (Second Eye 08:38Z), so there it is read from the page's text
    const baris = await j.page.locator("main [data-kesempatan]").allInnerTexts().catch(() => []);
    n.kesempatan[nama] = baris.map(RAPI).some((x) => KESEMPATAN.test(x))
      || ((nama === "beranda" || nama === "bab") && KESEMPATAN_KATA.test(await teks(j)));
    if (nama === "hasil") n.dalamBatas = await j.page.locator("main [data-ulang-dalam-batas] a, main [data-ulang-dalam-batas] button").filter({ hasText: MULAI }).count();
  }
  return n;
}
/** one learner's row on «Siapa» for one assessment (her teacher's or the admin's reading), and the page's «minta» forms */
async function baris(j, K, UP, nama, tanam) {
  await buka(j, `/mengajar/${K}/siapa?penugasan=${UP}`);
  if (tanam === "lama") await j.page.evaluate((nm) => { for (const r of document.querySelectorAll("main tr, main li, main .pin-row")) if (r.textContent?.includes(nm)) { r.textContent = r.textContent.replace(/Tidak lagi diperlukan[^.]*\./, "Kesempatan tambahan disetujui"); } }, nama);
  if (tanam === "tambah") await j.page.evaluate(() => { const f = document.createElement("form"); f.setAttribute("data-atur-tindakan", "minta"); document.querySelector("main")?.appendChild(f); });
  const r = j.page.locator("main tr, main li, main .pin-row").filter({ hasText: nama }).first();
  return { baris: RAPI(await r.innerText().catch(() => "")), halaman: await teks(j), minta: await j.page.locator('form[data-atur-tindakan="minta"]').count() };
}
/** the teacher's «Atur» for one learner on one assessment (as arc-layar-daisy's atur5c opens it), and its «minta» forms */
async function atur(j, K, UP, nama, tanam) {
  await buka(j, `/mengajar/${K}/siapa?penugasan=${UP}`);
  const a = j.page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${nama}`) }).first();
  let terbuka = false;
  if (await a.count()) { await a.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); terbuka = true; }
  if (tanam === "tambah") await j.page.evaluate(() => { const f = document.createElement("form"); f.setAttribute("data-atur-tindakan", "minta"); document.querySelector("main")?.appendChild(f); });
  if (tanam === "hapus") await j.page.evaluate(() => { for (const f of document.querySelectorAll('form[data-atur-tindakan="minta"]')) f.remove(); });
  return { terbuka, minta: await j.page.locator('form[data-atur-tindakan="minta"]').count(), teks: await teks(j) };
}
