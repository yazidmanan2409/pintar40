// C87-2, the school admin's and the person's own forms. Synthetic world; every act is on throwaway data.
import { muatUlang } from "./lib.mjs";
import { APP, browser, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas", "dua-sekolah");
const mau = (process.env.BORANG ?? "1,2,3,5,6,11").split(",");
const ke = async (p, path) => { await p.goto(APP + path); await tenang(p); await lewati(p); };
const a = await masuk(orang("smp.admin"));
if (mau.includes("1")) { await ke(a, "/konfigurasi/roles"); await uji(a, "B01", "Konfigurasi, Peran & akses: find a person (search box, 2 letters or more)", { form: "form[data-cari-orang]", field: "input[name=cari_orang]", salah: { "input[name=cari_orang]": "a" }, benar: { "input[name=cari_orang]": "Galuh" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("2")) { await ke(a, "/konfigurasi/pindah"); const nilai = await a.locator("select[name=dari] option").evaluateAll((o) => o.map((x) => x.value).filter(Boolean)); await uji(a, "B02", "Konfigurasi, Pindah kelas: choose the class to move from", { form: "form[action^='/konfigurasi/pindah']", field: "select[name=dari]", salah: {}, benar: { "select[name=dari]": nilai[0] }, kirim: ["button[type=submit]"] }); }
if (mau.includes("3")) { await ke(a, "/konfigurasi/transfers"); await uji(a, "B03", "Konfigurasi, Perpindahan murid: find the other school (3 letters or more)", { form: "form:has(input[name=cari_sekolah])", field: "input[name=cari_sekolah]", salah: { "input[name=cari_sekolah]": "" }, benar: { "input[name=cari_sekolah]": "Sintetis" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("5") || mau.includes("6")) {
  await ke(a, `/konfigurasi/staf?orang=${orang("smp.guru8a").person}`);
  const peran = await a.locator("#staf-tambah-peran option").evaluateAll((o) => o.map((x) => ({ v: x.value, t: x.textContent })));
  const admin = peran.find((x) => /Admin sekolah|School admin/i.test(x.t))?.v;
  await uji(a, "B05", "Peran & akses, one person: review a change of roles (reason, 10 to 300 characters)", { form: "form[data-staf-ubah]", field: "#staf-ubah-alasan", salah: { "#staf-tambah-peran": admin, "#staf-ubah-alasan": "abc" }, benar: { "input[name=tambah_sampai]": "2027-06-30", "#staf-ubah-alasan": "Sintetis: memeriksa isian dengan keyboard" }, kirim: ["button[type=submit]"] });
  if (mau.includes("6")) await uji(a, "B06", "Peran & akses, the review: tick the confirmation for a second school admin", { form: "form[data-staf-terapkan]", field: "input[name=konfirmasi_admin]", salah: { "input[name=konfirmasi_admin]": false }, benar: { "input[name=konfirmasi_admin]": true }, kirim: ["button[type=submit]"] });
}
if (mau.includes("11")) {
  const g = await masuk(orang("w18.guru")); await ke(g, "/akun");
  await uji(g, "B11", "Akun saya: ask to close the account (tick box)", { form: "form[data-minta-akun=CLOSE]", field: "input[name=konfirmasi]", salah: { "input[name=konfirmasi]": false }, benar: { "input[name=konfirmasi]": true }, kirim: ["button[type=submit]"] });
}
await browser.close();
