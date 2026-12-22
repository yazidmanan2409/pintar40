import { APP, browser, lewati, masuk, orang, tenang } from "./bantu.mjs";
const s = await masuk(orang("ds.a.admin")); await lewati(s);
await s.goto(APP + "/studio/kanonik"); await tenang(s); await lewati(s);
console.log("ALAMAT58", await s.locator("main a[href^='/studio/kanonik/']").first().getAttribute("href", { timeout: 5000 }).catch(() => null), "|", (await s.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300));
await browser.close();
