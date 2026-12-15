/**
 * AR-79 · H1 · K-3 / L-41 / L-53, THE «KELUAR» CONTROL'S BOUNDARY (WCAG 1.4.11: a boundary that identifies a control is 3:1 against what is behind it).
 *
 *   H1-K03  `.pin-sesi-keluar` draws its border with `--line-control`, whose value is at least 3:1 on both surfaces it sits on (the product surface and
 *           the canvas), and no later rule in experience.css sets a weaker border colour on it; the token it replaced (`--line-strong`, blended
 *           over the surface) is the 1.6:1 that the control had. Three plants (the old token, a later weaker override, a washed-out token value) each
 *           turn it red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
const kontras = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const campur = (fg: string, alfa: number, bg: string) => "#" + [1, 3, 5].map((i) => Math.round(alfa * parseInt(fg.slice(i, i + 2), 16) + (1 - alfa) * parseInt(bg.slice(i, i + 2), 16)).toString(16).padStart(2, "0")).join("");

export function periksaKeluar(experience: string, globals: string): string[] {
  const salah: string[] = [];
  const m = /\n\.pin-sesi-keluar \{([^}]*)\}/.exec(experience);
  if (!m) return ["the .pin-sesi-keluar rule is not in experience.css"];
  const batas = /border:\s*1px solid var\((--[a-z-]+)\)/.exec(m[1]!);
  if (!batas || batas[1] !== "--line-control") salah.push(`the border of «Keluar» is drawn with ${batas?.[1] ?? "no token"}, not --line-control`);
  const nilai = new RegExp(`${"--line-control"}:\\s*(#[0-9A-Fa-f]{6})`).exec(globals)?.[1];
  if (!nilai) salah.push("--line-control has no value in globals.css");
  else for (const [nama, bg] of [["the product surface", "#FFFFFF"], ["the canvas", "#FBFAF7"]] as const) if (kontras(nilai, bg) < 3) salah.push(`--line-control is ${kontras(nilai, bg).toFixed(2)}:1 on ${nama}`);
  if (/\.pin-sesi-keluar[^{]*\{[^}]*border(-color)?:[^;}]*(line-strong|var\(--line\))/.test(experience.replace(/\n\.pin-sesi-keluar \{[^}]*\}/, ""))) salah.push("a later rule sets a weaker border on «Keluar»");
  return salah;
}

export const h1KeluarTests: SelfTest[] = [
  {
    id: "H1-K03",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const exp = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      const glob = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
      const nyata = periksaKeluar(exp, glob);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      // the reason: what the control had
      c.expect(kontras(campur("#1F2A33", 0.24, "#FFFFFF"), "#FFFFFF") < 3, "the previous token (--line-strong over white) is not under 3:1: the reason for the change is gone");
      const tanam: Array<[string, string, string, "exp" | "glob"]> = [
        ["the old token", "border: 1px solid var(--line-control); border-radius: var(--radius-1);\n  background: var(--surface-1); color: var(--ink-1);\n  font: inherit; font-size: var(--type-fine)", "border: 1px solid var(--line-strong); border-radius: var(--radius-1);\n  background: var(--surface-1); color: var(--ink-1);\n  font: inherit; font-size: var(--type-fine)", "exp"],
        ["a later weaker override", ".pin-sesi-keluar:hover { background: var(--surface-2); }", ".pin-sesi-keluar:hover { background: var(--surface-2); }\n.pin-sesi-keluar { border-color: var(--line-strong); }", "exp"],
        ["a washed-out token", "--line-control: #808a91;", "--line-control: #c9ccce;", "glob"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "exp" ? exp : glob;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const r = mana === "exp" ? periksaKeluar(sumber.replace(dari, ke), glob) : periksaKeluar(exp, sumber.replace(dari, ke));
        c.expect(r.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("«Keluar» draws its boundary with --line-control, which is at least 3:1 on the product surface and the canvas, no later rule weakens it, and the token it replaced was 1.6:1; three plants (the old token, a later weaker border, a washed-out token) each turn it red");
    },
  },
];
