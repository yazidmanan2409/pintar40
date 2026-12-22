// C87-2: the two activation forms, on SD Sintetis Melati.
import { muatUlang } from "./lib.mjs";
import { APP, browser, catat, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang();
const a = await masuk(orang("sd.admin")); await lewati(a);
const ke = async (path) => { await a.goto(APP + path); await tenang(a); await lewati(a); };
const mau = (process.env.BORANG ?? "9,10").split(",");
if (mau.includes("10")) {
  await ke("/aktivasi");
  const kotak = a.getByLabel(/Cari nama murid/).last(); console.log("kotak:", await a.getByLabel(/Cari nama murid/).count());
  await kotak.fill(orang("w1.murid3").nama); await a.waitForTimeout(2500);
  const pilih = a.locator("li[data-orang] > button").filter({ visible: true }).last();
  console.log("pilih:", (await a.locator("main button:visible").allInnerTexts()).join(" | "));
  await pilih.click(); await tenang(a); await a.waitForTimeout(1000);
  await uji(a, "B10", "Aktivasi, a pupil who becomes staff: the card becomes an e-mail account (address and reason)", { form: "form.pin-akt-staf", field: "input[name=email]", salah: { "input[name=alasan], textarea[name=alasan]": "Sintetis: murid ini menjadi staf", "input[name=email]": "bukan-email" }, benar: { "input[name=email]": "jadi.staf.uji@dunia.pintar.test" }, kirim: ["button[type=submit]"] });
}
if (mau.includes("9")) {
  await ke("/aktivasi/orang");
  await catat("B09-0-orang", a, { tombol: (await a.locator("main button:visible, main summary").allInnerTexts()).join(" | ") });
  const t = a.locator("main table button, main table a, main table summary").filter({ hasText: /^Koreksi$/ }).first(); console.log("koreksi:", await t.count(), await t.count() ? await t.evaluate((e) => e.tagName + " " + e.outerHTML.slice(0, 120)) : "");
  if (await t.count()) { await t.click(); await tenang(a); await uji(a, "B09", "Koreksi data orang: the new e-mail address and the reason", { form: "form[data-koreksi=email]", field: "input[name=email]", salah: { "input[name=alasan], textarea[name=alasan]": "Sintetis: alamat salah ketik", "input[name=email]": "bukan-email" }, benar: { "input[name=email]": "jadi.staf.benar@dunia.pintar.test" }, kirim: ["button[type=submit]"] }); }
}
await browser.close();
