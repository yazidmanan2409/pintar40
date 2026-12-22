// C87-2: one keyboard-only test for a form that keeps the browser's bubble. It sends the form wrong, records where
// focus lands, what assistive technology is given, whether what was typed stays and whether anything left the page,
// then corrects it and sends it again. It records; the verdict is read from the record.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { OUT, BAHASA, tenang } from "./bantu.mjs";

const nilai = (form) => form.evaluate((f) => [...f.elements].filter((e) => e.name && e.type !== "hidden" && !["submit", "button"].includes(e.type))
  .map((e) => `${e.name}=${e.type === "checkbox" || e.type === "radio" ? (e.checked ? "on:" + e.value : "off") : e.value}`));
const tab = async (p, tujuan) => {
  for (let i = 0; i < 80; i++) {
    if (await tujuan.evaluate((e) => e === document.activeElement)) return i;
    await p.keyboard.press("Tab");
  }
  return -1;
};
async function isi(p, el, v) {
  const jenis = await el.evaluate((e) => (e.tagName === "SELECT" ? "select" : e.type));
  await el.focus();
  if (jenis === "checkbox" || jenis === "radio") { if ((await el.isChecked()) !== v) await p.keyboard.press("Space"); return; }
  if (jenis === "date") { await el.fill(v); return; }
  if (jenis === "select") { await el.selectOption(v === "" ? "" : v); return; }
  await p.keyboard.press("Control+A"); await p.keyboard.press("Delete"); if (v) await p.keyboard.type(v);
}
async function diAt(p, el) {
  const s = await p.context().newCDPSession(p);
  await el.evaluate((e) => { window.__uji = e; });
  const { result } = await s.send("Runtime.evaluate", { expression: "window.__uji" });
  const sendiri = (await s.send("Accessibility.getPartialAXTree", { objectId: result.objectId, fetchRelatives: false })).nodes[0];
  const semua = (await s.send("Accessibility.getFullAXTree")).nodes.filter((n) => !n.ignored);
  await s.detach();
  if (process.env.BORANG_RUNUT === "1") console.log("RUNUT", JSON.stringify(semua.filter((n) => /alert|tooltip|status/.test(n.role?.value ?? "") || /Please/.test(n.name?.value ?? "") || /Please/.test(n.description?.value ?? "")).map((n) => [n.role?.value, n.name?.value?.slice(0, 80), n.description?.value?.slice(0, 80)])), (sendiri.properties ?? []).map((k) => k.name + "=" + k.value?.value).join(","), sendiri.description?.value ?? "");
  return { nama: sendiri.name?.value ?? "", invalid: (sendiri.properties ?? []).find((k) => k.name === "invalid")?.value?.value ?? null,
    peringatan: semua.filter((n) => n.role?.value === "alert" && n.name?.value).map((n) => n.name.value) };
}
const hasilLayar = (p) => p.locator('[role="status"], [role="alert"], .pin-baris-hasil, .pin-ok, .pin-err').allInnerTexts().then((a) => [...new Set(a.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean))].join(" | ").slice(0, 300));

/** spec: { form, salah: {css: value}, benar: {css: value}, field: css of the field at fault, kirim: [css or regexp of button text] } */
export async function uji(p, id, nama, spec) {
  const rec = { id, nama, bahasa: BAHASA };
  try {
    const form = p.locator(spec.form).filter({ visible: true }).first();
    await form.waitFor({ timeout: 15000 });
    for (const d of await p.locator("details:has(" + spec.form + "):not([open]) > summary").all()) { await d.focus(); await p.keyboard.press("Enter"); }
    const el = (sel) => form.locator(sel).first();
    const tombol = (t) => (t instanceof RegExp ? form.getByRole("button", { name: t }).filter({ visible: true }).first() : el(t));
    for (const [sel, v] of Object.entries(spec.salah ?? {})) await isi(p, el(sel), v);
    const sebelum = await nilai(form);
    const keluar = []; const dengar = (r) => { if (r.method() !== "GET" || r.resourceType() === "document" || /_rsc/.test(r.url())) keluar.push(`${r.method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")} [${r.resourceType()} ${[...new URL(r.url()).searchParams.keys()].join(",")}]`); };
    const url = p.url();
    const salah = el(spec.field);
    await salah.focus();
    const t1 = tombol(spec.kirim[0]);
    rec.tab = await tab(p, t1);
    if (rec.tab < 0) { await p.keyboard.press("Shift+Tab"); await t1.focus(); rec.tab = "not reached by Tab from the field"; }
    p.on("request", dengar); await p.keyboard.press("Enter");
    // the bubble and the mark are read several times: each is kept if it appeared at any of them
    const bacaan = [];
    for (let i = 0; i < 5; i++) { await p.waitForTimeout(400); bacaan.push(await diAt(p, salah)); }
    p.off("request", dengar);
    rec.fokus_di_kolom = await salah.evaluate((e) => e === document.activeElement);
    rec.fokus = await p.evaluate(() => `${document.activeElement.tagName.toLowerCase()} ${document.activeElement.name || document.activeElement.id || (document.activeElement.textContent || "").trim().slice(0, 30)}`);
    Object.assign(rec, await salah.evaluate((e) => ({ pesan: e.validationMessage, user_invalid: e.matches(":user-invalid") })));
    Object.assign(rec, { nama_kolom: (bacaan.at(-1).nama || "").slice(0, 120), ditandai_invalid: bacaan.some((b) => String(b.invalid) === "true"), pesan_diumumkan: bacaan.some((b) => b.peringatan.some((n) => n.trim().startsWith(String(rec.pesan).trim()) && rec.pesan)) });
    rec.isian_tetap = JSON.stringify(await nilai(form)) === JSON.stringify(sebelum);
    rec.terkirim_saat_salah = keluar.join(",") || "nothing"; rec.url_tetap = p.url() === url;
    await p.screenshot({ path: join(OUT, "layar", `${id}-1-salah.png`) });
    for (const [sel, v] of Object.entries(spec.benar)) await isi(p, el(sel), v);
    const keluar2 = []; const dengar2 = (r) => { if (r.method() !== "GET" || r.resourceType() === "document" || /_rsc/.test(r.url())) keluar2.push(`${r.method()} ${new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}`); };
    p.on("request", dengar2);
    for (const [i, k] of spec.kirim.entries()) {
      const b = i === 0 ? tombol(k) : form.getByRole("button", { name: k }).filter({ visible: true }).last();
      await el(spec.field).focus(); if ((await tab(p, b)) < 0) await b.focus();
      await p.keyboard.press("Enter"); await p.waitForTimeout(i === spec.kirim.length - 1 ? 3000 : 800);
    }
    await tenang(p); p.off("request", dengar2);
    rec.terkirim_sesudah_betul = keluar2.join(",").slice(0, 160) || "nothing"; rec.hasil = await hasilLayar(p);
    rec.url_sesudah = (new URL(p.url()).pathname + new URL(p.url()).search).replace(/[0-9a-f-]{36}/g, "<id>").slice(0, 160);
    await p.screenshot({ path: join(OUT, "layar", `${id}-2-betul.png`) });
  } catch (e) { rec.GAGAL_SKRIP = String(e.message).split("\n")[0].slice(0, 200); await p.screenshot({ path: join(OUT, "layar", `${id}-gagal.png`), fullPage: true }).catch(() => {}); }
  appendFileSync(join(OUT, "borang.jsonl"), JSON.stringify(rec) + "\n");
  console.log(JSON.stringify(rec));
  return rec;
}
