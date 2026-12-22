// Shared by the gap walks: one signed-in page per synthetic person, at 1280 in the language asked for.
import * as pw from "playwright";
import { mkdirSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP, dunia } from "./lib.mjs";

export { APP, dunia };
export const OUT = process.env.AUDIT_OUT ?? "audit-out/celah";
export const BAHASA = process.env.AUDIT_BAHASA ?? "id";
mkdirSync(join(OUT, "layar"), { recursive: true });
let D = null;
export const orang = (k) => { D ??= dunia(); return typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]; };
// Chromium unless AUDIT_PERAMBAN names another of Playwright's browsers ("firefox", "webkit"). Playwright drives only
// its own builds of those, not an installed Firefox or Safari. Nothing here has been run in any browser but Chromium.
export const PERAMBAN = process.env.AUDIT_PERAMBAN ?? "chromium";
export const browser = await pw[PERAMBAN].launch(process.env.AUDIT_PERAMBAN_PATH ? { executablePath: process.env.AUDIT_PERAMBAN_PATH } : {});
export const tenang = async (p) => { await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(500); };
export const teks = async (p) => (await p.locator("body").innerText().catch(() => "")).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ").trim();
export async function halaman(lebar = 1280) {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 800 }, locale: BAHASA === "en" ? "en-GB" : "id-ID", timezoneId: "Asia/Jakarta", reducedMotion: "reduce" });
  if (BAHASA === "en") await c.addCookies(["127.0.0.1", "localhost"].map((host) => ({ name: "pintar-lang", value: "en", url: `http://${host}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(20000); return p;
}
export async function perangkat(p) {
  if (new URL(p.url()).pathname !== "/perangkat") return;
  await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true });
  await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click();
  await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p);
}
export async function masuk(who, lebar) {
  const p = await halaman(lebar);
  await p.goto(APP + "/masuk"); await tenang(p);
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(p); await perangkat(p);
  return p;
}
export async function lewati(p) {
  const s = p.getByRole("button", { name: /^(Lewati tur|Skip the tour)/ }).first();
  if (await s.isVisible().catch(() => false)) { await s.click(); await p.waitForTimeout(500); }
  const m = p.getByRole("button", { name: /^(Mengerti|Got it)$/ }).first();
  if (await m.isVisible().catch(() => false)) await m.click();
}
export async function catat(nama, p, lebih = {}) {
  const t = await teks(p);
  appendFileSync(join(OUT, "celah.jsonl"), JSON.stringify({ nama, bahasa: BAHASA, url: new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>"), ...lebih, teks: t }) + "\n");
  await p.screenshot({ path: join(OUT, "layar", `${nama}.png`), fullPage: true });
  console.log(`== ${nama} ${new URL(p.url()).pathname}\n${t.slice(0, 700)}`);
  return t;
}
