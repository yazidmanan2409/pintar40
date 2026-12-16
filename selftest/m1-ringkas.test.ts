/**
 * AR-79 · M1 · M1-D01 · the refusal, status and reset texts of the sign-in family, before and after (Sharon's M1-STEP0-REVIEW condition 6; W1-G1 method).
 *
 * Every copy-table entry whose key begins lupa. (the PIN-recovery statuses), masuk. (sign-in, its two static non-match lines),
 * buka_kembali. (the four reopening lines and the rest) or aktifkan. (code requests, confirmations and activation codes) -- ID and EN
 * together -- is read from src/lib/hle.ts and digested; the digest was captured from the tree BEFORE M1 (main 710b5148) and is pinned here.
 * M1 adds exactly two entries, buka_kembali.galat.isian_identitas and .isian_pesan, which are excluded by name; any other entry in
 * these families that differs by one character, is added or is removed turns it red. The plant changes one text and must turn it red.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const PREFIKS = ["lupa.", "masuk.", "buka_kembali.", "aktifkan."];
const BARU = new Set(["buka_kembali.galat.isian_identitas", "buka_kembali.galat.isian_pesan"]);
/** the digest of the families, captured from main 710b5148 (the tree before M1) */
export const RINGKAS_SEBELUM = "c67ce56d442329762bfed5dac241f6c12b94035aab1e1b5f497616efa2d755b0";
export const JUMLAH_SEBELUM = 121;

export function ringkasKeluarga(sumber: string): { ringkas: string; jumlah: number } {
  const baris = sumber.split("\n").filter((b) => /^ {2}"[a-z_0-9.]+": \{/.test(b));
  const dipilih = baris.filter((b) => {
    const k = /^ {2}"([^"]+)"/.exec(b)![1]!;
    return PREFIKS.some((p) => k.startsWith(p)) && !BARU.has(k);
  });
  return { ringkas: createHash("sha256").update(dipilih.join("\n")).digest("hex"), jumlah: dipilih.length };
}

export const m1RingkasTests: SelfTest[] = [
  {
    id: "M1-D01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const sumber = readFileSync(join(ctx.repoRoot, "src", "lib", "hle.ts"), "utf8");
      const kini = ringkasKeluarga(sumber);
      c.expect(kini.jumlah === JUMLAH_SEBELUM, `the families hold ${kini.jumlah} entries, ${JUMLAH_SEBELUM} before M1`);
      c.expect(kini.ringkas === RINGKAS_SEBELUM, `a text of the sign-in family differs from the tree before M1 (${kini.ringkas.slice(0, 12)} vs ${RINGKAS_SEBELUM.slice(0, 12)})`);
      for (const k of BARU) c.expect(sumber.includes(`"${k}":`), `the new entry ${k} is missing`);
      // plants: one character of a refusal text changed, an entry removed
      const garis = sumber.split("\n");
      const j = garis.findIndex((b) => b.startsWith('  "lupa.pin.') && b.includes('default: "'));
      c.expect(j > 0, "no lupa.pin entry to plant on");
      const ubah = [...garis.slice(0, j), garis[j]!.replace(/(default: ")(.)/, "$1X$2"), ...garis.slice(j + 1)].join("\n");
      c.expect(ringkasKeluarga(ubah).ringkas !== RINGKAS_SEBELUM, "plant not caught: one character of a lupa.pin text changed");
      const baris = sumber.split("\n"); const i = baris.findIndex((b) => b.startsWith('  "masuk.'));
      c.expect(i > 0 && ringkasKeluarga([...baris.slice(0, i), ...baris.slice(i + 1)].join("\n")).ringkas !== RINGKAS_SEBELUM, "plant not caught: a masuk. entry removed");
      return c.verdict("reads the copy table src/lib/hle.ts and digests every entry (ID and EN) of the families lupa., masuk., buka_kembali. and aktifkan. -- the PIN-recovery statuses, sign-in's static lines, the reopening lines, code requests and activation codes -- and finds the digest and count equal to those of main 710b5148, the tree before M1, apart from the two named new entries; two plants (one character changed, one entry removed) are each red");
    },
  },
];
