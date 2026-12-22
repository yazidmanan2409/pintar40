// One look (Bob, 22 Dec): what the «Kegunaan» options read on the new-question form of a draft package that already has
// Pemetaan Awal and Uji Penguasaan questions. The product's audit/studio-ujung.mjs up to its saved draft (U2), then the
// form. Writes audit/studio-ujung-kegunaan.mjs (run it from the product's folder, then remove it).
import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("audit/studio-ujung.mjs", "utf8");
const tanda = 'await step("U3"';
if (s.split(tanda).length !== 2) throw new Error("insertion point not unique or missing");
s = s.replace(tanda, `{
  await g.goto(\`\${APP}/studio/paket/\${course}\`, { waitUntil: "networkidle" });
  await g.getByRole("link", { name: /Tambah soal/ }).or(g.getByRole("button", { name: /Tambah soal/ })).first().click();
  await g.waitForLoadState("networkidle"); await g.waitForTimeout(1000);
  const pilih = g.locator('select[name="kegunaan"]').first();
  console.log("KEGUNAAN", JSON.stringify(await pilih.locator("option").allInnerTexts()));
  console.log("PERAN", sql(\`select coalesce(string_agg(distinct x, ', '), '-') from (select d.mode::text as x from public.assessment_definitions d where d.course_id='\${course}') q\`));
  const borang = g.locator("form", { has: pilih }).first();
  await pilih.selectOption({ index: 1 });
  await borang.screenshot({ path: process.env.OUT_DIR + "/kegunaan.png" });
  await pilih.selectOption({ index: 2 }).then(() => borang.screenshot({ path: process.env.OUT_DIR + "/kegunaan-2.png" })).catch(() => {});
  process.exit(0);
}
` + tanda);
writeFileSync("audit/studio-ujung-kegunaan.mjs", s);
console.log("written audit/studio-ujung-kegunaan.mjs");
