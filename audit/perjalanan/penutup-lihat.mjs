// Bob, 23 Dec (question 8): what each screen states after the year closed. Text of each screen is printed and captured.
import { baca } from "./lib.mjs";
import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT;
const bab = orang("mulai.bab"), K8M = orang("smp.kelas8m") ?? baca(`select id from org_nodes where name='8M' limit 1`);
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const lihat = async (p, nama, path) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await siap(p).catch(() => {}); await tenang(p);
  const kepala = (await p.locator("header, .pin-sesi, nav").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 120);
  console.log(`== ${nama} ${new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")} | top: ${kepala}\n${(await bersih(p)).slice(0, 900)}`);
  await p.screenshot({ path: `${OUT}/${nama}.png`, fullPage: true }); };
const pilihan = (process.env.PENUTUP ?? "guru,murid,admin,kedua").split(",");
if (pilihan.includes("guru")) { const g = await masuk(orang("mulai.guru"), 1280); await siap(g).catch(() => {});
  await lihat(g, "g-mengajar", "/mengajar"); await lihat(g, "g-kelas8M", `/mengajar/${K8M}`); await lihat(g, "g-siapa8M", `/mengajar/${K8M}/siapa?penugasan=${bab.up}`); await lihat(g, "g-kelas9M", `/mengajar/${orang("tutup.kelas9m")}`); await g.context().close(); }
if (pilihan.includes("murid")) for (const [n, m] of [["naik", "mulai.m1"], ["tinggal", "mulai.m5"], ["lulus", "mulai.m2"]]) { const p = await masuk(orang(m), 1280); await siap(p).catch(() => {});
  await lihat(p, `m-${n}-awal`, "/belajar"); await lihat(p, `m-${n}-hasil`, `/belajar/${bab.tugas}/hasil`); await lihat(p, `m-${n}-penguasaan`, `/belajar/${bab.tugas}/penguasaan`); await lihat(p, `m-${n}-hasilbelajar`, "/belajar/hasil"); await lihat(p, `m-${n}-sertifikat`, "/sertifikat"); console.log("TAUTAN", n, JSON.stringify(await (async () => { await p.goto(APP + "/belajar"); await siap(p).catch(() => {}); await tenang(p); return p.locator("main a, header a, nav a").allInnerTexts(); })())); await p.context().close(); }
if (pilihan.includes("admin")) { const a = await masuk(orang("smp.admin"), 1280); await siap(a).catch(() => {});
  await lihat(a, "a-laporan-kelas8M", `/edukator/ringkasan?kelas=${K8M}`); await lihat(a, "a-laporan-sekolah", `/dekan/ringkasan?simpul=${orang("smp.sekolah")}`); await lihat(a, "a-pemeliharaan", "/konfigurasi/pemeliharaan"); await lihat(a, "a-struktur", "/konfigurasi/struktur"); await a.context().close(); }
if (pilihan.includes("kedua")) { const s = await masuk({ email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" }, 1280); await siap(s).catch(() => {});
  await lihat(s, "k-murid-awal", "/belajar"); const t = baca(`select la.id from learning_assignments la join institutions i on i.id=la.institution_id where i.slug like 'synth-siklus%' order by la.created_at desc limit 1`); await lihat(s, "k-murid-bab", `/belajar/${t}`); await lihat(s, "k-murid-pemetaan", `/belajar/${t}/pemetaan`); await s.context().close();
  const g = await masuk({ email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" }, 1280); await siap(g).catch(() => {});
  await lihat(g, "k-guru-mengajar", "/mengajar"); const k = baca(`select node_id from learning_assignments where id='${t}'`); await lihat(g, "k-guru-kelas", `/mengajar/${k}`); await g.context().close(); }
await browser.close();
