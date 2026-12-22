// The states of the five pages the sweep did not reach (13, 40, 56, 58, 70). Prints their addresses.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { muatUlang } from "./lib.mjs";
import { APP, OUT, browser, catat, dunia, lewati, masuk, orang, tenang } from "./bantu.mjs";

muatUlang("s3b-pd", "mulai-kelas", "dua-sekolah");
const k8m = String(dunia()["smp.kelas8m"]).replace(/"/g, "");
const sql = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XqAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
const alamat = {};
const g = await masuk(orang("mulai.guru")); await lewati(g);
await g.goto(APP + `/mengajar/${k8m}/uji-cepat`); await tenang(g); await lewati(g);
await g.getByRole("button", { name: /^Tampilkan soal bab ini/ }).first().click().catch(() => {}); await tenang(g);
const kotak = g.locator("main input[type=checkbox]"); for (let i = 0; i < Math.min(3, await kotak.count()); i++) await kotak.nth(i).check();
await g.getByRole("button", { name: /^Lanjut ke tinjauan/ }).first().click(); await tenang(g);
await g.getByRole("button", { name: /^Sediakan/ }).first().click(); await tenang(g); await g.waitForTimeout(2500);
await catat("cepat-disediakan", g);
alamat["40"] = `/mengajar/${k8m}/uji-cepat/hasil`;
const soal = String(dunia()["w14.soal_salah_kunci"]).replace(/"/g, "");
const koreksi = sql(`select dunia.sebagai('w14.admin'); select (public.ajukan_koreksi_kunci('${soal}'::uuid, array['B'], 'Sintetis: kunci soal ini diusulkan untuk dilihat.')) ->> 'koreksi';`).split("\n").pop();
alamat["56"] = `/studio/tinjau/kunci/${koreksi}`;
const s = await masuk(orang("smp.admin")); await lewati(s);
await s.goto(APP + "/studio/kanonik"); await tenang(s); await lewati(s);
alamat["58"] = await s.locator("main a[href^='/studio/kanonik/']").first().getAttribute("href", { timeout: 5000 }).catch(() => null);
writeFileSync(join(OUT, "alamat.json"), JSON.stringify(alamat));
console.log("ALAMAT", JSON.stringify(alamat));
await browser.close();
