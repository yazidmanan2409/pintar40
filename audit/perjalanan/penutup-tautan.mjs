import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT;
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const ke = async (p, path) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await siap(p).catch(() => {}); await tenang(p); };
for (const [n, m] of [["kontrol-w5", "w5.murid"], ["kontrol-j2", "j2.murid"]]) { const p = await masuk(orang(m), 1280); await siap(p).catch(() => {}); await tenang(p);
  await ke(p, "/belajar/hasil");
  const tautan = await p.locator("main a").evaluateAll((x) => x.map((a) => [a.innerText.replace(/\s+/g, " ").slice(0, 60), a.getAttribute("href")]));
  console.log(`== ${n} tautan`, JSON.stringify(tautan.map(([t, h]) => [t, h.replace(/[0-9a-f-]{36}/g, "<id>")])));
  let k = 0; for (const [t, h] of tautan) { if (!/^\/belajar\//.test(h) || /sertifikat/.test(h)) continue;
    await ke(p, "/belajar/hasil"); await p.locator(`main a[href="${h}"]`).first().click(); await p.waitForTimeout(2500); await siap(p).catch(() => {}); await tenang(p);
    console.log(`== ${n} klik «${t}» -> ${new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}:`, (await bersih(p)).slice(0, 250)); await p.screenshot({ path: `${OUT}/m-${n}-klik-${k++}.png`, fullPage: true }); }
  await ke(p, "/belajar/sertifikat"); console.log(`== ${n} sertifikat`, (await bersih(p)).slice(0, 220)); await p.context().close(); }
await browser.close();
