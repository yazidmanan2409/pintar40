import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT;
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const ke = async (p, path) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await siap(p).catch(() => {}); await tenang(p); };
const a = await masuk(orang("smp.admin"), 1280); await siap(a).catch(() => {});
await ke(a, "/konfigurasi/pemeliharaan?pm_cek=1&pm_sekolah=5c1c2b29-349d-42c7-bc14-8aec8e835dc1&pm_mulai=2026-12-24T10%3A00&pm_selesai=2026-12-24T12%3A00");
const t = await bersih(a); const i = t.indexOf("Satu kelas atau lebih"); console.log("== sesudah arsip", t.slice(i, i + 130), "||", t.slice(t.indexOf("Periksa waktu ini"), t.indexOf("Periksa waktu ini") + 260)); await a.screenshot({ path: `${OUT}/a-pemeliharaan-sesudah-arsip.png`, fullPage: true });
await browser.close();
