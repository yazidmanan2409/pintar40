import { readFileSync } from "node:fs";
import { APP, browser, lewati, masuk, orang, tenang } from "./bantu.mjs";
const k = JSON.parse(readFileSync(process.env.ALAMAT, "utf8"))["40"].split("/")[2];
const g = await masuk(orang("mulai.guru")); await lewati(g); await g.goto(APP + `/mengajar/${k}/uji-cepat`); await tenang(g);
console.log("LAMAN", g.url(), (await g.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 600)); console.log("ALAMAT40", await g.locator("main a[href*='/uji-cepat/hasil']").first().getAttribute("href", { timeout: 5000 }).catch(() => null));
const p = await masuk(orang("w14.kaprodi")); console.log("KONTEKS", (await p.locator("[data-konteks]").allInnerTexts()).join(" || ").replace(/\s+/g, " "));
await browser.close();
