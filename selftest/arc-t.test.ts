/**
 * AR-79 · AR-C row T-F22-K06 (Bob 03:20Z, the owner's addition: F22-K06 stays visible as a test-reliability issue, never an
 * accepted exception). A targeted run (--only=…) picks the db suites that own the ids asked for; the local app run asks
 * for F22-A01/F22-A02, so fable22.sql ran ALONE, and F22-K06 inside it could not find its persona
 * (qac-guru-a@synthetic.pintar.test), which only fable05t1_quick_canonical.sql makes: «the test could not run: persona …
 * not found» (app 235/1, then 236/1, on every local run). A suite now declares the suites whose world it needs, and a
 * targeted run executes those first, in the file order.
 *
 *   ARC-T01  selftest/suite-db.ts's pilihSuiteDb, executed: a needed suite is added (transitively) in file order, a full run
 *            is unchanged, an unneeded suite is not pulled in; the run.ts source declares fable22's need of fable05t1
 *            and picks its targeted suites through pilihSuiteDb.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export const arcTTests: SelfTest[] = [
  {
    id: "ARC-T01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      type S = { file: string; emits: string[]; needs?: string[] };
      const m = await import("./suite-db").catch(() => null) as null | { pilihSuiteDb?: (r: readonly S[], only: readonly string[] | null) => S[] };
      const pilih = m?.pilihSuiteDb;
      if (c.expect(typeof pilih === "function", "selftest/suite-db.ts has no pilihSuiteDb (a targeted run cannot run a suite's prerequisites)") && pilih) {
        const runners: S[] = [
          { file: "a.sql", emits: ["A-"] },
          { file: "b.sql", emits: ["B-"] },
          { file: "c.sql", emits: ["C-"], needs: ["b.sql"] },
          { file: "d.sql", emits: ["D-"], needs: ["c.sql"] },
        ];
        const nama = (x: S[]) => x.map((r) => r.file).join(",");
        for (const [only, mau, apa] of [
          [["C-01"], "b.sql,c.sql", "a suite's need runs first"],
          [["D-01"], "b.sql,c.sql,d.sql", "needs are followed transitively, in file order"],
          [["A-01"], "a.sql", "a suite with no need pulls nothing in"],
          [null, "a.sql,b.sql,c.sql,d.sql", "a full run is unchanged"],
        ] as const) {
          const dapat = nama(pilih(runners, only as readonly string[] | null));
          c.expect(dapat === mau, `${apa}: «${dapat}» (expected «${mau}»)`);
        }
      }
      const run = readFileSync(join(repoRoot, "selftest/run.ts"), "utf8");
      c.expect(/\{ file: "fable22\.sql", fn: "selftest\.run_fable22\(\)", done: "F22-DONE", emits: \["F22-"\], needs: \["fable05t1_quick_canonical\.sql"\] \}/.test(run),
        "run.ts does not declare that fable22.sql needs fable05t1_quick_canonical.sql (F22-K06's persona)");
      c.expect(/return pilihSuiteDb\(DB_RUNNERS, only \?\? null\);/.test(run), "run.ts does not pick its targeted db suites through pilihSuiteDb");
      return c.verdict("a targeted run runs a suite's prerequisites first (fable22 needs fable05t1, so F22-K06 finds its persona)");
    },
  },
];
