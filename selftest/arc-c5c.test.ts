/**
 * AR-79 · AR-C row 5c (Daisy, ARC-KATA ux-1/daisy-experience 1367341f; placed by Bob 01:28Z; found by the audit builder's
 * C6-waktu check, fixture w9-tanpa-batas): ON THE TEACHER'S «ATUR», AN UNTIMED OPEN SITTING WITH NO SCHEDULED CLOSE SAYS
 * WHAT IS TRUE, NOT NOTHING.
 *
 *   ARC-C5C1  the copy table and the source of AturPengerjaan: atur.tanpa_batas_polos in Daisy's words («Tanpa batas
 *             waktu» / «No time limit»), drawn in the same place as atur.tanpa_batas, only for an open sitting that is
 *             untimed (berbatas_waktu false) and has no close (no tenggat); atur.tanpa_batas stays for the case with a
 *             close. Neither is drawn where «Tambah waktu» is offered (that form keys on tindakanUntuk, ARC-C406). A plant
 *             (the panel as at 1d8978db) is caught.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { telling, type HleEvent } from "../src/lib/hle";

const PANEL = "src/components/mengajar/AturPengerjaan.tsx";
const kode = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

/** The faults in the panel's two «no time limit» lines (empty: the rule holds). Exported for the plant. */
export function salahTanpaBatas(src: string): string[] {
  const k = kode(src);
  const f: string[] = [];
  if (!/\{baris\.keadaan === "OPEN" && baris\.berbatas_waktu === false && baris\.tenggat \? \(\s*<p[^>]*data-atur-tanpa-batas=""[^>]*>\{isi\(s\("atur\.tanpa_batas"\)/.test(k)) {
    f.push("atur.tanpa_batas is no longer drawn for an open untimed sitting with a close");
  }
  const polos = /\{baris\.keadaan === "OPEN" && baris\.berbatas_waktu === false && !baris\.tenggat \? \(\s*<p[^>]*data-atur-tanpa-batas-polos=""[^>]*>\{s\("atur\.tanpa_batas_polos"\)\}<\/p>\s*\) : null\}/;
  if (!polos.test(k)) f.push("atur.tanpa_batas_polos is not drawn, alone, for an open untimed sitting with no close (no tenggat)");
  if ((k.match(/s\("atur\.tanpa_batas_polos"\)/g) ?? []).length !== 1) f.push("atur.tanpa_batas_polos is drawn other than once");
  return f;
}

export const arcC5cTests: SelfTest[] = [
  {
    id: "ARC-C5C1",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const w = (telling("atur.tanpa_batas_polos" as HleEvent) ?? {}) as Record<string, string | undefined>;
      c.expect(w.default === "Tanpa batas waktu" && w.en === "No time limit",
        `atur.tanpa_batas_polos reads «${w.default}» / «${w.en}»; Daisy's words are «Tanpa batas waktu» / «No time limit»`);
      let src = "";
      try { src = readFileSync(join(repoRoot, PANEL), "utf8"); } catch { /* reported */ }
      if (!c.expect(src.length > 0, `${PANEL} is missing`)) return c.verdict("");
      const f = salahTanpaBatas(src);
      c.expect(f.length === 0, `«Atur»: ${f.join("; ")}`);
      const tanam = salahTanpaBatas(`{baris.keadaan === "OPEN" && baris.berbatas_waktu === false && baris.tenggat ? (
        <p className="pin-sub" data-atur-tanpa-batas="">{isi(s("atur.tanpa_batas"), { tanggal: x })}</p>
      ) : null}`);
      c.expect(tanam.length > 0, "plant (the panel as at 1d8978db, silent with no close) passes the check");
      return c.verdict("atur.tanpa_batas_polos in Daisy's words, drawn once, only for an open untimed sitting with no close; atur.tanpa_batas kept for the case with a close; the plant is caught");
    },
  },
];
