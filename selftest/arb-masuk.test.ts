/**
 * AR-79 · AR-B, THE SIGN-IN ROWS (pre-build §2; Daisy's ARB-KATA; Sharon's binding answers). RED FIRST, each finding its
 * own red and fix:
 *
 *   L160-S01  (Daisy b71e77c5) a refused class card clears the PIN on EVERY refusal (one branch), keeps the card
 *             number, and focuses it with the caret at its end; the PIN is never focused on the card path; the clear
 *             comes before the focus moves
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const buang = (x: string) => x.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1").replace(/\{\s*\}/g, "{}");
const baca = (root: string, f: string) => buang(readFileSync(join(root, f), "utf8"));

export const arbMasukTests: SelfTest[] = [
  {
    id: "L160-S01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const layar = baca(repoRoot, "src/components/masuk/LayarMasuk.tsx");
      const kartu = layar.slice(layar.indexOf("async function masukKartu("), layar.indexOf("// ─", layar.indexOf("async function masukKartu(")) > 0
        ? layar.indexOf("// ─", layar.indexOf("async function masukKartu(")) : layar.indexOf("if (layar.k === \"terkirim\")"));
      const bersih = kartu.indexOf("pinRef.current.value = \"\"");
      const fokus = kartu.lastIndexOf("pindahFokus(\"kartu\")");
      c.expect(bersih > 0 && fokus > bersih, `the PIN is cleared (${bersih}) before the focus moves to the card number (${fokus})`);
      c.expect((kartu.match(/pindahFokus\(/g) ?? []).length === 1 && !/if \([^)]*gagal[^)]*\)\s*\{?\s*pinRef/.test(kartu),
        "one branch: every refusal clears the PIN and focuses the card number");
      c.expect(/<KolomRahasia[\s\S]{0,400}ref=\{pinRef\}[\s\S]{0,200}id="pin"|<KolomRahasia[\s\S]{0,400}id="pin"[\s\S]{0,400}ref=\{pinRef\}/.test(layar),
        "the card PIN field carries pinRef");
      c.expect(!/pinRef\.current\??\.focus\(/.test(layar), "the PIN is never focused on the card path");
      c.expect(/setSelectionRange\(/.test(layar) && /fokus\.ke === "kartu"/.test(layar), "the card number is focused with the caret at its end");
      return c.verdict("reads the source of LayarMasuk: a refused class card clears the PIN on every refusal before the focus moves to the card number, caret at its end; the PIN is never focused");
    },
  },
];
