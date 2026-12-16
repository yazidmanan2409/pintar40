/**
 * AR-79 · S1 · THE MANIFEST KEEPS EVERY TEST IT IS HANDED (Bob 09:04Z; found when a merge dropped S1-N01's entry and the gate quietly ran without it).
 *
 *   S1-M01  reads selftest/manifest.json as text and as data: (1) no entry has the same key twice (JSON allows it and the later one silently wins: the way a
 *           lost brace between two entries hides one of them); (2) every id registered in the static and the app test files has an entry, and every
 *           static or app entry has a registered test. Plants: a lost brace between two entries (the first entry's id lost to the next), an entry removed,
 *           a registered test with no entry.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

/** the entries of the manifest with a key twice, by the id that survived */
export function periksaKunci(teks: string): string[] {
  const salah: string[] = [];
  JSON.parse(teks, undefined);
  const hook = (pasangan: Array<[string, unknown]>): Record<string, unknown> => {
    const k = pasangan.map(([a]) => a);
    const ganda = k.filter((a, i) => k.indexOf(a) !== i);
    if (ganda.length > 0) salah.push(`an entry has the key «${ganda[0]}» twice (it is ${String(pasangan.find(([a]) => a === "id")?.[1] ?? "?")} that survives)`);
    return Object.fromEntries(pasangan);
  };
  // JSON.parse has no hook for duplicates: read every `{ … }` entry of the tests array by its keys
  const i = teks.indexOf('"tests"');
  const entri = teks.slice(i).split(/\n {4}\{\n/).slice(1);
  for (const e of entri) {
    const k = [...e.matchAll(/^ {6}"([a-z_]+)":/gm)].map((m) => m[1]!);
    hook(k.map((a) => [a, ""]));
  }
  return salah;
}

export function periksaDaftar(manifestIds: string[], terdaftar: string[]): string[] {
  const salah: string[] = [];
  const m = new Set(manifestIds), t = new Set(terdaftar);
  for (const id of terdaftar) if (!m.has(id)) salah.push(`${id} is registered as a test but has no manifest entry (it would not run)`);
  return salah;
}

export const s1ManifestTests: SelfTest[] = [
  {
    id: "S1-M01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const teks = readFileSync(join(repoRoot, "selftest", "manifest.json"), "utf8");
      const manifest = JSON.parse(teks) as { tests: Array<{ id: string; runner: string }> };
      const { staticTests } = await import("./static.test");
      const { appTests } = await import("./app.test");
      const terdaftar = [...staticTests, ...appTests].map((t) => t.id);
      const ids = manifest.tests.map((t) => t.id);
      const n1 = periksaKunci(teks), n2 = periksaDaftar(ids, terdaftar);
      c.expect(n1.length === 0, n1.join("; "));
      c.expect(n2.length === 0, n2.join("; "));
      c.expect(new Set(ids).size === ids.length, "an id is in the manifest twice");
      if (n1.length + n2.length > 0) return c.verdict("");
      // the plants
      const i = teks.indexOf('"id": "S1-N01"');
      const j = teks.indexOf('"id": "CIT2-D01"');
      const a = teks.lastIndexOf("\n    }", j); // the closing brace between the two entries
      if (i < 0 || j < 0 || a < 0 || a < i) throw new Error("PLANT_MISSED: lost brace");
      const hilang = teks.slice(0, a) + "," + teks.slice(teks.indexOf("\n", a + 7) + 1).replace(/^ *\{\n/, "\n");
      c.expect(periksaKunci(hilang).length > 0, "plant not caught: a lost brace between two entries");
      c.expect(periksaDaftar(ids.filter((x) => x !== "S1-N01"), terdaftar).length > 0, "plant not caught: an entry removed");
      c.expect(periksaDaftar(ids, [...terdaftar, "S1-ZZ99"]).length > 0, "plant not caught: a registered test with no entry");
      return c.verdict("reads selftest/manifest.json as text and as data and the ids registered in the static and the app test files: no manifest entry has a key twice (a lost brace between two entries makes the later key win and hides the first entry), and every registered test has an entry; three plants (a lost brace, an entry removed, a registered test with no entry) are each red");
    },
  },
];
