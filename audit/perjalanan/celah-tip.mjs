// The message after the first-visit tour («Tur tidak akan muncul otomatis lagi …»): where is it on the screen?
// Each person is new to the tour (a fresh world). Reads the tour to its end, then measures the message's box.
import { muatUlang } from "./lib.mjs";
import { OUT, orang, browser, tenang, masuk, halaman, perangkat } from "./bantu.mjs";
import { appendFileSync } from "node:fs";
import { join } from "node:path";

async function ukur(p, siapa, w) {
  const k = p.locator(".pin-tur-kartu");
  await k.waitFor({ timeout: 8000 }).catch(() => {});
  if (!(await k.count())) return console.log(siapa, w, "no tour was shown");
  for (let i = 0; i < 20 && (await k.count()); i++) { await k.getByRole("button", { name: /^(Berikutnya|Selesai|Lanjut|Mengerti)/ }).last().click(); await p.waitForTimeout(600); }
  await p.locator(".pin-tip").waitFor();
  const r = await p.locator(".pin-tip").evaluate((e) => {
    const q = e.getBoundingClientRect(), b = e.querySelector("button").getBoundingClientRect();
    const tampak = (x) => Math.round(100 * Math.max(0, Math.min(x.right, innerWidth) - Math.max(x.left, 0)) / x.width);
    return { left: Math.round(q.left), right: Math.round(q.right), window: innerWidth, shownPercent: tampak(q), buttonShownPercent: tampak(b) };
  });
  console.log(siapa, w, JSON.stringify(r));
  appendFileSync(join(OUT, "tip.jsonl"), JSON.stringify({ who: siapa, width: w, ...r }) + "\n");
  await p.screenshot({ path: join(OUT, `tip-${siapa}-${w}.png`) });
}

muatUlang();
for (const [siapa, w] of [["j2.guru", 1280], ["j3.guru", 1440], ["w10.guru", 1024], ["w14.guru", 390]]) {
  const p = await masuk(orang(siapa), w);
  await tenang(p); await ukur(p, siapa, w); await p.context().close();
}
// a pupil, whose «Bantuan» is in the top header
for (const [siapa, w] of [["w1.murid1", 1280]]) {
  const p = await halaman(w);
  await p.goto(`${process.env.APP_URL ?? "http://127.0.0.1:3999"}/masuk`); await tenang(p);
  await p.getByRole("button", { name: /kartu kelas/i }).first().click();
  await p.locator("#kartu").fill(orang(siapa).kartu); await p.locator("#pin").fill(orang(siapa).pin); await p.locator("#pin").press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang(p); await perangkat(p);
  await ukur(p, siapa, w);
}
await browser.close();
