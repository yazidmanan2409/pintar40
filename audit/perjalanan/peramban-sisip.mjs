// The product's Studio walk (audit/studio-ujung.mjs, and the copies e07*-sisip.mjs write) starts Chromium by name.
// This writes a copy beside the given file, <name>-lain.mjs, that takes AUDIT_PERAMBAN instead. Nothing else changes.
// Run from the product's folder: node audit/perjalanan/peramban-sisip.mjs audit/studio-ujung.mjs
import { readFileSync, writeFileSync } from "node:fs";

const asal = process.argv[2];
let s = readFileSync(asal, "utf8");
for (const [dari, jadi] of [
  ['import { chromium } from "playwright";', 'import * as pw from "playwright";'],
  ["const browser = await chromium.launch();", 'const browser = await pw[process.env.AUDIT_PERAMBAN ?? "chromium"].launch();'],
]) {
  if (s.split(dari).length !== 2) throw new Error(`expected exactly once: ${dari}`);
  s = s.replace(dari, jadi);
}
const hasil = asal.replace(/\.mjs$/, "-lain.mjs");
writeFileSync(hasil, s);
console.log(`written ${hasil}`);
