// C87-2: the promotion forms (W16: a school with this year and the next).
import { muatUlang } from "./lib.mjs";
import { APP, browser, catat, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang();
const a = await masuk(orang("w16a.admin")); await lewati(a);
await a.goto(APP + "/konfigurasi/rollover"); await tenang(a); await lewati(a);
const kelas = await a.locator("select[name=kn_kelas] option").evaluateAll((o) => o.map((x) => ({ v: x.value, t: x.textContent })).filter((x) => x.v));
console.log("kelas:", kelas.map((k) => k.t).join(" | "));
await uji(a, "B18", "Kenaikan: choose the class to promote", { form: "form[action^='/konfigurasi/rollover']", field: "select[name=kn_kelas]", salah: {}, benar: { "select[name=kn_kelas]": kelas.find((k) => /7A/.test(k.t))?.v ?? kelas[0].v }, kirim: ["button[type=submit]"] });
const bentuk = () => a.locator("main form").evaluateAll((els) => els.map((f) => `${f.className}[${[...f.elements].filter((e) => e.name && e.type !== "hidden").map((e) => e.name.replace(/[0-9a-f-]{36}/g, "<id>") + ":" + e.type + (e.required ? "!" : "") + (e.value ? "" : "(empty)")).join(" ")}]`).join(" ; "));
console.log("sesudah:", await bentuk());
const sel = a.locator("form.pin-kenaikan select[name^='k[']");
if (await sel.count()) {
  const n = await sel.count();
  const opsi = await sel.first().locator("option").evaluateAll((o) => o.map((x) => x.value).filter(Boolean));
  for (let i = 0; i < n - 1; i++) { await sel.nth(i).focus(); await sel.nth(i).selectOption(opsi[0]); }
  const tombol = a.locator("form.pin-kenaikan:has(select[name^='k[']) button[type=submit]").first();
  const tertahan = await tombol.evaluate((e) => ({ disabled: e.disabled, teks: e.innerText, sebab: document.getElementById(e.getAttribute("aria-describedby") || "")?.innerText ?? "" }));
  await sel.nth(n - 1).focus(); await sel.nth(n - 1).selectOption(opsi[0]); await a.waitForTimeout(500);
  const sesudah = await tombol.evaluate((e) => e.disabled);
  await sel.nth(n - 1).focus(); for (let i = 0; i < 40 && !(await tombol.evaluate((e) => e === document.activeElement)); i++) await a.keyboard.press("Tab");
  await a.keyboard.press("Enter"); await tenang(a); await a.waitForTimeout(3000);
  await catat("B17-sesudah-tinjau", a, { id: "B17", tertahan_dengan_satu_kosong: tertahan, terbuka_bila_lengkap: !sesudah });
  await uji(a, "B19", "Kenaikan: tick that the teachers have been checked, then apply", { form: "form.pin-kenaikan:has(input[name=guru_ditinjau])", field: "input[name=guru_ditinjau]", salah: { "input[name=guru_ditinjau]": false }, benar: { "input[name=guru_ditinjau]": true }, kirim: ["button[type=submit]"] });
}
await browser.close();
