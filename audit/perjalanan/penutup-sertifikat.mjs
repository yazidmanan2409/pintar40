import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT;
for (const [n, m] of [["naik", "mulai.m1"], ["lulus", "mulai.m2"]]) { const p = await masuk(orang(m), 1280); await siap(p).catch(() => {}); await tenang(p);
  await p.locator("header a, nav a", { hasText: /^Sertifikat$/ }).first().click(); await p.waitForURL(/sertifikat/); await siap(p).catch(() => {}); await tenang(p);
  console.log(`== ${n} ${new URL(p.url()).pathname}`, (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ").slice(0, 400)); await p.screenshot({ path: `${OUT}/m-${n}-sertifikat.png`, fullPage: true }); await p.context().close(); }
await browser.close();
