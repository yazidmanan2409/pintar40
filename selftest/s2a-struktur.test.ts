/**
 * AR-79 · S2a · THE STRUCTURE PANEL (L-88a, L-90; src/components/struktur/PanelStruktur.tsx).
 *
 *   S2A-S01  reads the source of the panel: (a) every form is noValidate, so an empty name, a missing school year or a missing reason reaches the server, whose own refusal
 *            (the database's STRUCTURE_NAME_INVALID / YEAR_INVALID / REASON_REQUIRED, proved by F10-S06 and F10 in selftest/db/fable10.sql) is said by PINTAR's line, never by the browser's bubble;
 *            (b) a field a refusal is about is marked invalid and described by the line (aria-invalid, aria-describedby); (c) a success is said on ONE line of the panel (L-90: the old ✓ lines do not pile up),
 *            never at each form: exactly one success line in the file; (d) L-91 Option A: the add and the rename name fields select their text on focus. Plants: a form without noValidate, a second success line and a field not marked are each red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export function periksaPanel(t: string): string[] {
  const salah: string[] = [];
  const form = [...t.matchAll(/<form\b[^>]*>/g)].map((m) => m[0]);
  if (form.length < 3) salah.push(`the read found only ${form.length} forms`);
  const tanpa = form.filter((f) => !/\bnoValidate\b/.test(f));
  if (tanpa.length) salah.push(`${tanpa.length} form(s) without noValidate: the browser's bubble would speak before PINTAR's line`);
  const ok = [...t.matchAll(/<BarisHasil\b[^>]*nada="ok"/g)].length;
  if (ok !== 1) salah.push(`${ok} success lines (the panel says a success on one line, L-90)`);
  if (!/aria-invalid=/.test(t) || !/aria-describedby=/.test(t)) salah.push("a field a refusal is about is not marked invalid and described by the line");
  // L-91 Option A (one at a time, fast): a name field takes the focus with its text selected, so the next name replaces the last without clearing it by hand
  const pilih = [...t.matchAll(/onFocus=\{\(e\) => e\.currentTarget\.select\(\)\}/g)].length;
  if (pilih < 2) salah.push(`${pilih} name field(s) select their text on focus (the add form and the rename form need it)`);
  // the add forms put the focus back: on the refused field after a refusal, on the name field after a success (so a second name can be typed at once)
  if (!/isianNama\.current\?\.focus\(\)/.test(t) || !/isianTahun\.current\?\.focus\(\)/.test(t)) salah.push("the add forms do not put the focus on the name field after a success or on the refused field after a refusal");
  return salah;
}

export const s2aStrukturTests: SelfTest[] = [
  {
    id: "S2A-S01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const t = readFileSync(join(repoRoot, "src/components/struktur/PanelStruktur.tsx"), "utf8");
      const nyata = periksaPanel(t);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      c.expect(periksaPanel(t.replace(" noValidate", "")).length > 0, "plant not caught: a form without noValidate");
      c.expect(periksaPanel(t + '\n<BarisHasil nada="ok">x</BarisHasil>').length > 0, "plant not caught: a second success line");
      c.expect(periksaPanel(t.split("isianNama.current?.focus()").join("isianNama.current?.blur()")).length > 0, "plant not caught: no focus on the name field after a success");
      c.expect(periksaPanel(t.split("e.currentTarget.select()").join("e.currentTarget.blur()")).length > 0, "plant not caught: a name field that does not select on focus");
      c.expect(periksaPanel(t.split("aria-invalid=").join("data-x=")).length > 0, "plant not caught: a field not marked invalid");
      return c.verdict("reads the source of src/components/struktur/PanelStruktur.tsx: every form is noValidate (the empty name, the missing year and the missing reason reach the server, whose refusal is said by PINTAR's line), a field a refusal is about is marked invalid and described by the line, a success is said on one line of the panel only (L-90), and the add and rename name fields select their text on focus (L-91, Option A), and the add forms put the focus on the name field after a success and on the refused field after a refusal; five plants are each red");
    },
  },
];
