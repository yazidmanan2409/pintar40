// H1-03, the notice that follows «Lewati tur»: where it lands at 1280 and 320. Fresh sign-in each time. Records facts.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang } from "./gerbang.mjs";
import { APP, dunia, jalan } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
gerbang({ appDir: AKAR, out: process.env.AUDIT_OUT });
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "tujuh3", lebar: 1280, nama: "pemberitahuan sesudah tur dilewati", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
for (const [nama, k] of [["guru", "w10.guru"], ["guru2", "sd.guru4a"], ["murid", "w5.murid"]]) for (const w of [1280, 320]) {
  const c = await browser.newContext({ viewport: { width: w, height: w > 700 ? 900 : 700 }, locale: "id-ID" }); const p = await c.newPage(); const who = orang(k);
  await p.goto(APP + "/masuk"); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await p.waitForLoadState("networkidle").catch(() => {});
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); }
  await p.waitForTimeout(1500); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Mengerti"); if (!b) return null; let e = b; while (e.parentElement && !/fixed|absolute/.test(getComputedStyle(e).position)) e = e.parentElement; const k = e.getBoundingClientRect(); return { teks: e.innerText.replace(/\s+/g, " ").trim().slice(0, 200), kiri: Math.round(k.left), atas: Math.round(k.top), kanan: Math.round(k.right), bawah: Math.round(k.bottom), layar: [innerWidth, innerHeight] }; });
  await p.screenshot({ path: join(j.out, `${nama}-${w}.png`) });
  appendFileSync(join(j.out, "tujuh3.jsonl"), JSON.stringify({ nama, lebar: w, kotak: r }) + "\n"); await c.close();
}
await j.selesai();
process.exit(0);
