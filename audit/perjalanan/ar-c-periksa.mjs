// AR-C · the cross-surface journey assertions (plan §2 AR-C; Bob 1 Dec 11:46Z, walk plan approved 12:07Z). Like AR-A's
// these JUDGE: each assertion is one JSON line in <out>/ar-c.jsonl, and the walk fails (exit 1) when any is red.
//
//   G3  Sharon C-R3-G3: the past-deadline lock is judged on the SERVER's clock, whatever the device's clock says.
//       (i)  the server is before the deadline, the device's clock 10 minutes AHEAD: the player does not lock
//       (ii) the server is past the deadline (still open, inside the late-sync grace), the device's clock 10 minutes
//            BEHIND: the player locks («Waktu habis», [data-tenggat-lewat]) and stays locked
//       Driven by J4 (W9, Galih): his open Uji Penguasaan, allowed to continue by his teacher (J4's L1, L2), then the
//       fixtures w9-tenggat (deadline in 75 s) and w9-lewat-tenggat (deadline 30 s ago). The device's clock is moved in
//       THIS BROWSER PAGE ONLY (an init script over Date); no product, no database change beyond the labelled fixtures.
//
// The others (C1 the result in force, C1-approved, C2/R-1, C5 + L-59, C6) are added as the walk plan says; C5 stays a
// skeleton until Daisy's row 5 keys exist (Bob 12:07Z).
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP } from "./lib.mjs";

export const AKTIF = process.env.AUDIT_AR_C === "1";
/** AUDIT_AR_C_SAJA=jam: only the G3 block (a partial J4), e.g. the red-first proof on a head before the G3 fix */
export const SAJA = process.env.AUDIT_AR_C_SAJA ?? "";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();

export function pemeriksa(j) {
  const berkas = join(j.out, "ar-c.jsonl");
  let merah = 0;
  function nyatakan(id, titik, ok, rincian) {
    if (!ok) merah++;
    appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
    return ok;
  }

  /** a new page in the signed-in context whose Date runs `geser` ms off the real clock (both Date.now and new Date()) */
  async function halamanBergeser(geser) {
    const p = await j.page.context().newPage();
    await p.addInitScript((d) => {
      const Asli = Date; const kini = Asli.now.bind(Asli);
      class Geser extends Asli {
        constructor(...a) { if (a.length) super(...a); else super(kini() + d); }
        static now() { return kini() + d; }
      }
      globalThis.Date = Geser;
    }, geser);
    return p;
  }

  /** the player of Galih's test on page p: opened, resumed if it offers «Lanjutkan», then watched for `tunggu` ms */
  async function pemain(p, T, tunggu) {
    await p.goto(`${APP}/belajar/${T}/penguasaan`);
    await p.waitForLoadState("networkidle").catch(() => {});
    const lanjut = p.getByRole("button", { name: /^(Coba lagi|Try again|Lanjutkan|Continue)$/i }).first();
    if (await lanjut.isVisible().catch(() => false)) { await lanjut.click(); await p.waitForLoadState("networkidle").catch(() => {}); }
    await p.waitForTimeout(tunggu);   // several of the player's one-second ticks
    const terkunci = await p.locator("[data-tenggat-lewat]").count();
    const pilihanAktif = await p.locator("main button:not([disabled])").count();
    const teks = RAPI(await p.locator("main").innerText().catch(() => ""));
    return { terkunci: terkunci > 0, pilihanAktif, teks: teks.slice(0, 400), jamPerangkat: await p.evaluate(() => new Date().toISOString()) };
  }

  /** G3 (i): device +10 min, server before the deadline → no lock */
  async function g3Maju(T, tenggat, foto) {
    const p = await halamanBergeser(10 * 60_000);
    const r = await pemain(p, T, 4000);
    if (foto) await p.screenshot({ path: join(j.out, "screens", "arc-g3-maju.png"), fullPage: true }).catch(() => {});
    const sebelum = Date.now() < Date.parse(tenggat);
    await p.close();
    return nyatakan("G3-i", "perangkat +10 menit, server sebelum tenggat", sebelum && !r.terkunci && /Sisa waktu|Time left/i.test(r.teks),
      { tenggat, server_sebelum_tenggat: sebelum, ...r });
  }

  /** G3 (ii): device −10 min, server past the deadline (still open) → locked */
  async function g3Mundur(T, tenggat, status, foto) {
    const p = await halamanBergeser(-10 * 60_000);
    const r = await pemain(p, T, 4000);
    if (foto) await p.screenshot({ path: join(j.out, "screens", "arc-g3-mundur.png"), fullPage: true }).catch(() => {});
    await p.close();
    const lewat = Date.now() > Date.parse(tenggat);
    return nyatakan("G3-ii", "perangkat −10 menit, server lewat tenggat, belum ditutup", lewat && /IN_PROGRESS|PAUSED|CREATED/.test(status) && r.terkunci,
      { tenggat, server_lewat_tenggat: lewat, status_sesi: status, ...r });
  }

  return { nyatakan, g3Maju, g3Mundur, merah: () => merah };
}
