// A4 by eye: reach each flagged control by Tab and picture what is drawn around it.
import { join } from "node:path";
import { APP, OUT, browser, dunia, lewati, masuk, orang, tenang } from "./bantu.mjs";
const k8m = String(dunia()["smp.kelas8m"]).replace(/"/g, "");
const sampai = async (p, sel, teks) => {
  for (let i = 0; i < 80; i++) { await p.keyboard.press("Tab"); if (await p.evaluate(([s, t]) => !!document.activeElement?.matches(s) && (!t || document.activeElement.innerText.includes(t)), [sel, teks])) return true; }
  return false;
};
const gambar = async (p, nama) => {
  const b = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await p.screenshot({ path: join(OUT, "layar", `${nama}.png`), clip: { x: Math.max(0, b.x - 24), y: Math.max(0, b.y - 16), width: Math.min(b.width + 48, p.viewportSize().width - Math.max(0, b.x - 24)), height: b.height + 32 } });
  console.log(nama, JSON.stringify(await p.evaluate(() => { const g = getComputedStyle(document.activeElement); return { outline: g.outlineStyle + " " + g.outlineWidth + " " + g.outlineOffset, bayang: g.boxShadow.slice(0, 40), visible: document.activeElement.matches(":focus-visible") }; })));
};
const g = await masuk(orang("sd.guru4a")); await lewati(g); await g.goto(APP + process.env.ALAMAT32); await tenang(g);
await g.screenshot({ path: join(OUT, "layar", "32-halaman.png") }); console.log((await g.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 300)); const ada = await sampai(g, "a", "Uji Penguasaan"); console.log("32 tercapai", ada, g.url().replace(/[0-9a-f-]{36}/g, "<id>"), (await g.locator("a", { hasText: "Uji Penguasaan" }).first().evaluate((e) => e.outerHTML.slice(0, 200)).catch(() => "-"))); if (ada) await gambar(g, "A4-32-tab");
if (process.env.HANYA32 === "1") { await browser.close(); process.exit(0); }
const d = await masuk(orang("w18.dekan")); await lewati(d); await d.goto(APP + "/pimpinan"); await tenang(d); await lewati(d);
const unit = await d.locator("main a[href^='/pimpinan/']").first().getAttribute("href");
await d.goto(APP + unit.split("?")[0]); await tenang(d); if (await sampai(d, "ul.pin-list a", "")) await gambar(d, "A4-45-baris");
await d.goto(APP + unit.split("?")[0] + "/murid"); await tenang(d); if (await sampai(d, "ul.pin-list a", "")) await gambar(d, "A4-46-baris");
const s = await masuk(orang("smp.admin"), 390); await lewati(s); await s.goto(APP + "/studio"); await tenang(s); await lewati(s);
if (await sampai(s, "nav.pin-switch a", "Aturan Asesmen")) await gambar(s, "A4-52-tab-390");
if (await sampai(s, "nav.pin-switch a", "Tinjauan Integritas")) await gambar(s, "A4-52-tab-akhir-390");
await browser.close();
