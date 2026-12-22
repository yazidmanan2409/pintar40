// Only the screens E07's captures did not hold (asked by the coordinator): the correction upload after its check and
// before «Simpan ke Studio»; the school admin's package page between the lock and «Terbitkan»; and every link and
// button on the published page, per role. Each screen's text is kept too. Over e07-sisip's copy of studio-ujung.mjs.
import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("audit/studio-ujung-e07.mjs", "utf8");
const letak = (tanda, mulai = 0) => { const i = s.indexOf(tanda, mulai); if (i < 0) throw new Error(`insertion point missing: ${tanda}`); return i; };
const sisipDi = (i, blok) => { s = s.slice(0, i) + blok + s.slice(i); };

sisipDi(letak('await step("U0"'), `
const layar = {};
const simpanLayar = async (p, nama) => {
  await p.waitForTimeout(1200);
  layar[nama] = {
    teks: (await p.locator("main").innerText()).replace(/\\s+\\n/g, "\\n"),
    tombol: await p.locator("main a[href], main button, main summary").filter({ visible: true }).evaluateAll((es) => es.map((e) => (e.innerText.replace(/\\s+/g, " ").trim() || e.getAttribute("aria-label") || "?") + (e.getAttribute("href") ? " → " + e.getAttribute("href").replace(/[0-9a-f-]{36}/g, "<id>") : ""))),
  };
  writeFileSync(join(OUT, "layar.json"), JSON.stringify(layar, null, 1));
  await p.screenshot({ path: join(OUT, nama + ".png"), fullPage: true });
};
`);
sisipDi(letak('  await g.getByRole("button", { name: "Simpan ke Studio" }).click();', letak('await step("U6"')), `  await simpanLayar(g, "unggah-perbaikan-sebelum-simpan");
`);
sisipDi(letak('await step("U9"'), `
await step("W-sebelum-terbit", "the school admin's page between the lock and «Terbitkan»", async (rec) => {
  await sesi.admin.page.goto(\`\${APP}/studio/paket/\${course}\`, { waitUntil: "networkidle" });
  await simpanLayar(sesi.admin.page, "admin-sebelum-terbit");
});
`);
sisipDi(letak('await step("U10"'), `
await step("W-terbit", "every link and button on the published page, per role", async (rec) => {
  for (const [nama, k] of [["terbit-admin", "admin"], ["terbit-penyusun", "guru"], ["terbit-kaprodi", "kaprodi"]]) {
    const p = sesi[k].page;
    await p.goto(\`\${APP}/studio/paket/\${course}\`, { waitUntil: "networkidle" });
    await simpanLayar(p, nama);
    for (let n = 2; n <= 2; n++) { await p.goto(\`\${APP}/studio/paket/\${course}?pelajaran=\${n}\`, { waitUntil: "networkidle" }); await simpanLayar(p, nama + "-pelajaran-" + n); }
  }
  const adm = sesi.admin.page;
  await adm.goto(\`\${APP}/studio/bank\`, { waitUntil: "networkidle" }); await simpanLayar(adm, "bank-admin");
});
`);
writeFileSync("audit/studio-ujung-e07c.mjs", s);
console.log("written audit/studio-ujung-e07c.mjs");
