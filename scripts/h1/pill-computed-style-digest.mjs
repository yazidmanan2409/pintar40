import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node-tools/node_modules/playwright");
const fs = require("fs");
const body = `<body><main>
${["ok","info","neutral","attention","blocked"].map(t=>`<p><span class="pin-pill pin-${t}" id="p-${t}">Teks</span></p>`).join("")}
<p><span class="pin-pill" id="p-bare">Teks</span></p>
<p><strong class="pin-pill pin-ok pin-pill-ikon" id="p-ok-ikon"><svg class="pin-ikon" viewBox="0 0 8 8"></svg>Teks</strong></p>
<p><span class="pin-pill pin-attention pin-pill-ikon" id="p-att-ikon"><svg class="pin-ikon" viewBox="0 0 8 8"></svg>Teks</span></p>
<div class="pin-row" id="row"><span class="pin-pill pin-info" id="p-row">Teks</span><div class="pin-rowmeta"><span class="pin-pill pin-ok" data-salinan-sempit id="p-meta">Teks</span></div></div>
<div class="pin-ganti-banding"><span class="pin-pill pin-neutral" id="p-banding">Teks</span></div>
<table class="pin-tabel"><tr><td><span class="pin-pill pin-ok" id="p-td">Teks</span></td></tr></table>
</main></body>`;
async function digest(page, cssFiles, w, dark) {
  const css = cssFiles.map(f=>fs.readFileSync(f,"utf8").replace(/@import[^;]*;/g,"")).join("\n");
  await page.setViewportSize({width:w,height:800});
  await page.emulateMedia({colorScheme: dark?"dark":"light"});
  await page.setContent(`<style>${css}</style>${body}`);
  return await page.evaluate(() => {
    const out = {};
    const keys = (cs) => { const o = {}; for (let i=0;i<cs.length;i++){ const k=cs[i]; o[k]=cs.getPropertyValue(k);} return o; };
    for (const el of document.querySelectorAll("[id^=p-]")) {
      out[el.id] = keys(getComputedStyle(el));
      out[el.id+"::before"] = keys(getComputedStyle(el, "::before"));
      const ik = el.querySelector(".pin-ikon"); if (ik) out[el.id+" .pin-ikon"] = keys(getComputedStyle(ik));
    }
    return out;
  });
}
(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  let diffs = 0, total = 0;
  for (const w of [1280, 390, 320]) for (const dark of [false, true]) {
    const a = await digest(page, ["old-glob.css","old-exp.css"], w, dark);
    const n = await digest(page, ["new-glob.css","new-exp.css"], w, dark);
    for (const id of Object.keys(a)) for (const k of Object.keys(a[id])) { total++; if (a[id][k] !== n[id]?.[k]) { diffs++; if (diffs < 8) console.log("DIFF", w, dark, id, k, a[id][k], "->", n[id]?.[k]); } }
    if (Object.keys(a).length !== Object.keys(n).length) { diffs++; console.log("KEYSET DIFFERS"); }
  }
  console.log(`properties compared: ${total}; differences: ${diffs}`);
  await b.close();
})();
