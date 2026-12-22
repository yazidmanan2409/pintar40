// C87-2, the teacher's forms. The states are made through the product: a pupil sits and leaves it open, another hands in.
import { muatUlang } from "./lib.mjs";
import { APP, browser, catat, dunia, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas");
const D = dunia(); const id = (k) => String(D[k]).replace(/"/g, ""); const bab = orang("mulai.bab"); const k8m = id("smp.kelas8m");
const mau = (process.env.BORANG ?? "lihat").split(",");
const ke = async (p, path) => { await p.goto(APP + path); await tenang(p); await lewati(p); };
const duduk = async (kunci, serahkan) => {
  const s = await masuk(orang(kunci)); await lewati(s); await ke(s, `/belajar/${bab.tugas}/penguasaan`);
  if (!new URL(s.url()).pathname.endsWith("/penguasaan")) {   // the Pemetaan Awal comes first: sit it through
    await ke(s, `/belajar/${bab.tugas}/pemetaan`); await s.getByRole("button", { name: /^Mulai\b/ }).first().click(); await s.locator("button.pin-op").first().waitFor({ timeout: 60000 });
    for (let i = 0; i < 12; i++) { await s.locator("button.pin-op").first().click(); await s.waitForTimeout(1500); const n = s.getByRole("button", { name: /^Berikutnya$/ }).first(); if (!(await n.isVisible().catch(() => false))) break; await n.click(); await s.waitForTimeout(600); }
    await s.getByRole("button", { name: /^Selesaikan/ }).first().click(); await s.waitForURL((u) => u.pathname.endsWith("/peta"), { timeout: 30000 }); await ke(s, `/belajar/${bab.tugas}/penguasaan`);
  }
  const mulai = s.getByRole("button", { name: /^Mulai\b/ }).first(); if (!(await mulai.waitFor({ timeout: 30000 }).then(() => true, () => false))) { await catat(`duduk-gagal-${kunci}`, s); throw new Error("no «Mulai» button"); }
  await mulai.click(); await s.locator("button.pin-op").first().waitFor({ timeout: 60000 });
  await s.locator("button.pin-op").first().click(); await s.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(s); await s.waitForTimeout(1500);
  if (serahkan) {
    for (let i = 0; i < 8; i++) { const b = s.getByRole("button", { name: /^Berikutnya$/ }).first(); if (!(await b.isVisible().catch(() => false)) || !(await b.isEnabled())) break; await b.click(); await s.waitForTimeout(400); }
    await s.getByRole("button", { name: /^Kumpulkan/ }).first().click(); await s.waitForTimeout(800);
    const ya = s.locator(".pin-pending").getByRole("button", { name: /^Kumpulkan/ }).first(); if (await ya.count()) await ya.click(); await tenang(s);
    await s.context().close(); return null;
  }
  return s;
};
if (process.env.BORANG_DUDUK !== "0") { await duduk("mulai.m5", true); await duduk("mulai.m3", false); }
const g = await masuk(orang("mulai.guru")); await lewati(g);
const atur = async (nama) => {
  await ke(g, `/mengajar/${k8m}/siapa?penugasan=${bab.up}`);
  const baris = g.locator("main tr, main li").filter({ hasText: orang(nama).nama }).first();
  const a = baris.getByRole("link", { name: /^Atur/ }).first(); const href = await a.getAttribute("href");
  await ke(g, href.startsWith("?") ? `/mengajar/${k8m}/siapa${href}` : href); return href;
};
if (mau.includes("lihat")) {
  for (const n of ["mulai.m3", "mulai.m5"]) { const h = await atur(n); await catat(`lihat-atur-${n}`, g, { tautan: h.replace(/[0-9a-f-]{36}/g, "<id>"), bentuk: await g.locator("main form").evaluateAll((els) => els.map((f) => `${f.dataset.aturTindakan ?? f.className}[${[...f.elements].filter((e) => e.name && e.type !== "hidden").map((e) => e.name + ":" + e.type).join(" ")}]{${[...f.querySelectorAll("button")].map((b) => b.innerText.trim() + "/" + b.type).join(",")}}`)) }); }
}
const buka = async (n) => atur(n);
const f = (t) => `form[data-atur-tindakan=${t}]`;
if (mau.includes("21")) { await buka("mulai.m3"); await uji(g, "B21", "Guru, Atur: add time (reason, 10 characters or more; asks «Yakin?»)", { form: f("waktu"), field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: tambahan waktu untuk uji isian" }, kirim: [/^Tambah waktu/, /^Tambah waktu/] }); }
if (mau.includes("26")) { await buka("mulai.m3"); await uji(g, "B26", "Guru, Atur: allow the pupil to continue (reason)", { form: f("izinkan"), field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: diizinkan melanjutkan untuk uji isian" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("25")) { await buka("mulai.m5"); await uji(g, "B25", "Guru, Atur: ask for one more attempt (reason)", { form: f("minta"), field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: satu kesempatan lagi untuk uji isian" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("22")) { await buka("mulai.m3"); await uji(g, "B22", "Guru, Atur: end one pupil's sitting (reason; asks «Yakin?»)", { form: f("akhiri"), field: "textarea[name=alasan]", salah: { "input[name=cara][value=SCORED]": true, "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: diakhiri untuk uji isian" }, kirim: [/^Akhiri dan nilai/, /^(Akhiri dan nilai|Ya)/] }); }
if (mau.includes("beku")) {
  await duduk("mulai.m1", false); await duduk("mulai.m2", false);
  const ap = await masuk(orang("pintar.admin1")); const pintu = ap.locator("[data-konteks]").filter({ hasText: /Seluruh platform/ }).first(); if (await pintu.count()) { await pintu.click(); await tenang(ap); }
  await ke(ap, "/konfigurasi/pemeliharaan");
  const henti = ap.locator("form", { has: ap.getByRole("button", { name: /Hentikan PINTAR sekarang/ }) }).first();
  await henti.getByRole("checkbox").first().check(); await henti.getByRole("textbox").first().fill("Sintetis: henti darurat untuk uji isian."); await henti.getByRole("textbox").nth(1).fill("HENTIKAN SEKARANG");
  await henti.getByRole("button", { name: /Hentikan PINTAR sekarang/ }).click(); await tenang(ap); await ap.waitForTimeout(3000);
  await ke(ap, "/konfigurasi/pemeliharaan"); await ap.getByRole("link", { name: /^Akhiri sekarang/ }).first().click(); await tenang(ap);
  const akhiri = ap.locator("form", { has: ap.getByRole("button", { name: /^Akhiri sekarang/ }) }).first();
  await akhiri.getByRole("textbox").first().fill("Sintetis: sudah aman, diakhiri."); await akhiri.getByRole("button", { name: /^Akhiri sekarang/ }).first().click(); await ap.waitForTimeout(1000);
  const ya = ap.getByRole("button", { name: /^(Akhiri sekarang|Ya)/ }).last(); if (await ap.getByText(/Akhiri jendela pemeliharaan ini sekarang\?/).first().isVisible().catch(() => false)) await ya.click();
  await tenang(ap); await ap.waitForTimeout(2000); await catat("beku-pemeliharaan", ap);
  await ke(g, `/mengajar/${k8m}/siapa?penugasan=${bab.up}`); await catat("beku-siapa", g);
}
if (mau.includes("23")) { await buka("mulai.m1"); await uji(g, "B23", "Guru, Atur: let a held sitting go on (reason)", { form: f("lanjut"), field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: dilanjutkan untuk uji isian" }, kirim: ["button[type=submit]"] }); }
if (mau.includes("24")) { await buka("mulai.m2"); await uji(g, "B24", "Guru, Atur: close a held sitting without counting (reason; asks «Yakin?»)", { form: f("tutup"), field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: ditutup untuk uji isian" }, kirim: [/^Akhiri tanpa menghitung/, /^(Akhiri tanpa menghitung|Ya)/] }); }
if (mau.includes("tangguh")) {
  const { execFileSync } = await import("node:child_process");
  const pid = (k) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-c", `select pintar_id from public.persons where id = '${orang(k).person}'`], { encoding: "utf8" }).trim();
  const ap = await masuk(orang("pintar.admin1")); const pintu = ap.locator("[data-konteks]").filter({ hasText: /Seluruh platform/ }).first(); if (await pintu.count()) { await pintu.click(); await tenang(ap); }
  for (const k of ["mulai.m1", "mulai.m2"]) {
    const cari = async () => { await ke(ap, "/konfigurasi/keamanan"); await ap.locator("input[name=pid]").fill(pid(k)); await ap.locator("input[name=pid]").press("Enter"); await tenang(ap); await ap.waitForTimeout(1500); };
    await cari(); const kat = await ap.locator("select[name=kategori] option").evaluateAll((o) => o.map((x) => x.value).filter(Boolean)); await ap.locator("select[name=kategori]").selectOption(kat[0]); await ap.locator("form[data-tangguhkan-akun] button[type=submit]").click(); await tenang(ap); await ap.waitForTimeout(2000);
    await cari(); await ap.locator("form[data-aktifkan-akun] textarea[name=alasan]").fill("Sintetis: diaktifkan kembali untuk uji isian"); await ap.locator("form[data-aktifkan-akun] button[type=submit]").click(); await tenang(ap); await ap.waitForTimeout(2000);
  }
  await ke(g, `/mengajar/${k8m}/siapa?penugasan=${bab.up}`); await catat("tahan-siapa", g);
}
if (mau.includes("20")) {
  await ke(g, `/mengajar/${k8m}`);
  await g.getByRole("link", { name: /^Akhiri atau tarik/ }).first().click(); await tenang(g);
  console.log("tombol akhiri:", (await g.locator("form.pin-akhiri button").evaluateAll((b) => b.map((x) => x.textContent + "/" + x.type))).join(" | "), "bidang:", (await g.locator("form.pin-akhiri").evaluate((f) => [...f.elements].map((e) => e.name + ":" + e.type))).join(" "));
  await uji(g, "B20", "Guru, «Akhiri atau tarik» an assignment (reason; tick for sittings still running)", { form: "form.pin-akhiri", field: "textarea[name=alasan]", salah: { "input[name=akhiri_berjalan]": true, "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: diakhiri untuk uji isian" }, kirim: [/^(Akhiri|Tarik)/, /^(Ya|Akhiri|Tarik)/] });
}
await browser.close();
