/**
 * AR-79 · H1 · L-06, A REFUSAL READ OUT TWICE (Z-UX, measured on /konfigurasi/struktur at 320/390/1280, ID and EN: the sentence of every refusal and of the
 * success line sat in two live nodes, a polite wrapper AND the line's own role). BarisHasil already carries the role (alert for a refusal, status for a
 * success), so a second live region around it only says the sentence twice.
 *
 *   H1-L06  src/components/struktur/PanelStruktur.tsx draws every <Pesan> (the result line) inside a wrapper with no live-region attribute, and the file
 *           holds no aria-live at all. Three plants (a polite wrapper put back on the first, on the second, an assertive one) each turn it red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export function periksaStrukturHasil(tsx: string): string[] {
  const salah: string[] = [];
  if (/aria-live/.test(tsx)) salah.push("PanelStruktur.tsx holds an aria-live attribute: the result line is announced by its own role, a wrapper says it twice");
  const jumlah = (tsx.match(/<Pesan /g) ?? []).length;
  if (jumlah < 2) salah.push(`expected the two <Pesan> result lines, found ${jumlah}`);
  return salah;
}

export const h1StrukturHasilTests: SelfTest[] = [
  {
    id: "H1-L06",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const tsx = readFileSync(join(repoRoot, "src/components/struktur/PanelStruktur.tsx"), "utf8");
      const nyata = periksaStrukturHasil(tsx);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      // RESTATED, S2a (L-90): the plants name the two <Pesan> lines by their new props (id=, no apa=: a success is the panel's one line); every assertion is unchanged
      const tanam: Array<[string, string, string]> = [
        ["a polite wrapper on the first line", "<div>\n        <Pesan jejak={jejak} id={idNama}", "<div aria-live=\"polite\">\n        <Pesan jejak={jejak} id={idNama}"],
        ["a polite wrapper on the second line", "<div>\n        <Pesan jejak={jejak} id={simpul.node_id}", "<div aria-live=\"polite\">\n        <Pesan jejak={jejak} id={simpul.node_id}"],
        ["an assertive wrapper on the second line", "<div>\n        <Pesan jejak={jejak} id={simpul.node_id}", "<div aria-live=\"assertive\">\n        <Pesan jejak={jejak} id={simpul.node_id}"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!tsx.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaStrukturHasil(tsx.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the structure panel's two result lines sit in wrappers with no live-region attribute, so a refusal or a success is announced once by the line's own role; three plants (a polite wrapper on each line, an assertive one) each turn it red; no word changes");
    },
  },
];
