// C87-2, Admin PINTAR's forms (test e-mail tool and account security). Synthetic world.
import { execFileSync } from "node:child_process";
import { muatUlang } from "./lib.mjs";
import { APP, browser, catat, halaman, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas", "dua-sekolah");
const a = await masuk(orang("pintar.admin1"));
const pintu = a.locator("[data-konteks]").filter({ hasText: /Seluruh platform|Whole platform|All platform/ }).first();
if (await pintu.count()) { await pintu.click(); await tenang(a); }
const ke = async (path) => { await a.goto(APP + path); await tenang(a); await lewati(a); };
const bentuk = () => a.locator("main form").evaluateAll((els) => els.map((f) => `${Object.keys(f.dataset).join(",")}.${f.className}[${[...f.elements].filter((e) => e.name && e.type !== "hidden").map((e) => e.name + ":" + e.type).join(" ")}]`).join(" ; "));
if (process.env.BORANG === "lihat") {
  for (const path of ["/konfigurasi/email-uji", "/konfigurasi/keamanan"]) { await ke(path); await catat("lihat" + path.replaceAll("/", "-"), a, { bentuk: await bentuk() }); console.log(await bentuk()); }
}
const mau = (process.env.BORANG ?? "12,13,15,14,16").split(",");
if (mau.includes("12")) { await ke("/konfigurasi/email-uji"); await uji(a, "B12", "Kirim email uji: the address to send to", { form: "form:has(input[name=ke])", field: "input[name=ke]", salah: { "input[name=ke]": "bukan-email" }, benar: { "input[name=ke]": "uji.sintetis@dunia.pintar.test" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("13")) { await ke("/konfigurasi/email-uji"); await uji(a, "B13", "Kirim email uji: look up one send", { form: "form:has(input[name=cari])", field: "input[name=cari]", salah: { "input[name=cari]": "" }, benar: { "input[name=cari]": "uji" }, kirim: ["button[type=submit]"] }); }
const pid = (k) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-c", `select pintar_id from public.persons where id = '${orang(k).person}'`], { encoding: "utf8" }).trim();
const buka = async () => { await ke("/konfigurasi/keamanan"); await a.locator("input[name=pid]").fill(pid("smp.guru8b")); await a.locator("input[name=pid]").press("Enter"); await tenang(a); await a.waitForTimeout(1500); };
if (mau.includes("15")) { await buka(); const kat = await a.locator("select[name=kategori] option").evaluateAll((o) => o.map((x) => x.value).filter(Boolean)); await uji(a, "B15", "Keamanan akun: suspend an account (category)", { form: "form[data-tangguhkan-akun]", field: "select[name=kategori]", salah: {}, benar: { "select[name=kategori]": kat[0] }, kirim: ["button[type=submit]"] }); }
if (mau.includes("14")) { await buka(); await uji(a, "B14", "Keamanan akun: reactivate an account (reason, 10 characters or more)", { form: "form[data-aktifkan-akun]", field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: diaktifkan kembali untuk uji isian" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("16")) {
  // an account closed by its owner through «Akun saya», then asked to be reopened from the public page
  const g = await masuk(orang("smp.guru8a")); await g.goto(APP + "/akun"); await tenang(g); await lewati(g);
  await g.locator("form[data-minta-akun=CLOSE] input[name=konfirmasi]").check(); await g.locator("form[data-minta-akun=CLOSE] button[type=submit]").click(); await tenang(g); await g.waitForTimeout(3000);
  const u = await halaman(); await u.goto(APP + "/masuk/buka-kembali"); await tenang(u);
  await u.locator("main input:not([type=hidden])").first().fill(orang("smp.guru8a").email); await u.locator("main textarea").first().fill("Sintetis: meminta akun dibuka kembali untuk uji isian."); await u.getByRole("button", { name: /Kirim permintaan|Send/ }).first().click(); await tenang(u); await u.waitForTimeout(2000);
  await ke("/konfigurasi/keamanan");
  await uji(a, "B16", "Keamanan akun: decide a request to reopen (how you checked, and the tick)", { form: "form[data-buka-kembali]", field: "textarea[name=cara]", salah: { "textarea[name=cara]": "abc", "input[name=diverifikasi]": true }, benar: { "textarea[name=cara]": "Sintetis: diperiksa lewat telepon sekolah" }, kirim: ["button[type=submit]"] });
}
await browser.close();
