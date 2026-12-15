/**
 * AR-79 · H1 · L-01, LINKS IN RUNNING TEXT (WCAG 1.4.1; Sharon's condition 1 on H1 step 0). The link teal is 1.98:1 against the ink, so a classless
 * link in a paragraph, list item, small line, meta or hint line or result line carries an underline; the global `a` is NOT flipped, and navigation,
 * header, footer, tab strips and the sign-in, activation and recovery screens (.pin-auth, .pin-masuk: M1 owns them) are left as they are.
 *
 *   H1-L01  the rule in src/app/experience.css names exactly those containers and the `a:not([class])` link, underlines it, and excludes each of the
 *           chrome and sign-in ancestors; the global `a` rule in globals.css still has no underline at rest; the link teal against the ink is
 *           under 3:1 (the reason). Five plants (an ancestor exclusion removed, the global flipped, the underline removed, a class-bearing link
 *           opted in, a container dropped) each turn the predicate red.
 *
 * The behaviour of the selector (which element computes an underline) is shown in Chromium by the records branch's fixture and digest; this test
 * holds the text of the rule the digest was run on.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const KONTAINER = ["p", "li", "small", ".pin-meta", ".pin-hint", ".pin-msg"];
const PENGECUALIAN = ["nav", "header", "footer", '[role="navigation"]', '[role="tablist"]', ".pin-auth", ".pin-masuk"];

/** the opt-in rule, when it is in the stylesheet exactly; empty when all conditions hold */
export function periksaTautan(experience: string, globals: string): string[] {
  const salah: string[] = [];
  const m = /:where\(([^)]*)\):not\(:is\(([^)]*)\) \*\) a:not\(\[class\]\) \{([^}]*)\}/.exec(experience);
  if (!m) return ["the opt-in rule for links in running text is not in experience.css"];
  const kontainer = m[1]!.split(",").map((x) => x.trim());
  const kecuali = m[2]!.split(",").map((x) => x.trim());
  for (const k of KONTAINER) if (!kontainer.includes(k)) salah.push(`the container ${k} is not opted in`);
  for (const k of kontainer) if (!KONTAINER.includes(k)) salah.push(`an unexpected container is opted in: ${k}`);
  for (const k of PENGECUALIAN) if (!kecuali.includes(k)) salah.push(`the ancestor ${k} is not excluded`);
  if (!/text-decoration:\s*underline/.test(m[3]!)) salah.push("the rule does not underline");
  if (!/^a \{[^}]*text-decoration: none;[^}]*\}/m.test(globals)) salah.push("the global `a` rule no longer has no underline at rest (it must not be flipped)");
  return salah;
}

function kontras(a: string, b: string): number {
  const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

export const h1TautanTests: SelfTest[] = [
  {
    id: "H1-L01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const exp = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      const glob = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
      const nyata = periksaTautan(exp, glob);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const teal = /--pintar-primary:\s*(#[0-9A-Fa-f]{6})/.exec(glob)?.[1] ?? "";
      const tinta = /--ink-1:\s*(#[0-9A-Fa-f]{6})/.exec(glob)?.[1] ?? "";
      c.expect(teal !== "" && tinta !== "" && kontras(teal, tinta) < 3, `the link colour against the ink is ${teal && tinta ? kontras(teal, tinta).toFixed(2) : "unread"}:1; the underline is only justified while it is under 3:1`);
      const tanam: Array<[string, string, string, "exp" | "glob"]> = [
        ["the sign-in ancestor is not excluded", ", .pin-auth, .pin-masuk) *)", ", .pin-masuk) *)", "exp"],
        ["the navigation ancestor is not excluded", ":is(nav, header,", ":is(header,", "exp"],
        ["the underline is removed", "text-decoration: underline; text-underline-offset: 3px;\n}", "text-underline-offset: 3px;\n}", "exp"],
        ["a link with a class is opted in", "a:not([class]) {", "a {", "exp"],
        ["a container is dropped", ":where(p, li, small,", ":where(p, small,", "exp"],
        ["the global link is flipped", "a { color: var(--pintar-primary); text-decoration: none; }", "a { color: var(--pintar-primary); text-decoration: underline; }", "glob"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "exp" ? exp : glob;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const r = mana === "exp" ? periksaTautan(sumber.replace(dari, ke), glob) : periksaTautan(exp, sumber.replace(dari, ke));
        c.expect(r.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the L-01 opt-in rule in experience.css names the six prose containers and the classless link, underlines it, and excludes navigation, header, footer, tab strips and the sign-in screens, while the global link has no underline at rest and the link teal is under 3:1 against the ink; six plants (a sign-in ancestor, navigation, the underline, the class condition, a container, the global link) each turn it red");
    },
  },
];
