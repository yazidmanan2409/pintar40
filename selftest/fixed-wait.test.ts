/**
 * WAIT-01 -- NO NEW FIXED WAIT WITHOUT A REASON (rule and list: selftest/fixed-wait.ts).
 *
 * Seen: a waitForTimeout, a pg_sleep, a setTimeout promise, arrow or function (also over two or more lines), and the calls of a
 * one-statement helper over any of these, in its own file or imported by name.
 *
 * NOT seen, so a reviewer still has to look:
 *  - a helper with a { block } body, or a `function` declaration: its own wait counts once, its calls do not;
 *  - a helper imported under another name, as a default, or through a namespace;
 *  - node:timers/promises, a shell `sleep`, Atomics.wait, a setTimeout behind other statements in a promise;
 *  - one unexplained wait swapped for another in the same file (the count is unchanged);
 *  - whether a reason is a good one.
 */
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { waitProblems, writeList } from "./fixed-wait";

export const fixedWaitTests: SelfTest[] = [
  {
    id: "WAIT-01",
    run: async (ctx) => {
      const c = new Checks();
      const found = waitProblems(ctx.repoRoot);
      c.expect(found.length === 0, `the fixed waits and their list differ: ${found.join("; ")}`);

      const plant = mkdtempSync(join(tmpdir(), "fixed-wait-"));
      const put = (f: string, t: string) => writeFileSync(join(plant, f), t);
      const hit = (f: string) => waitProblems(plant).some((p) => p.startsWith(`${f}:`));
      try {
        mkdirSync(join(plant, "audit"));
        mkdirSync(join(plant, "selftest"));
        const waits: Record<string, string> = {
          "audit/one.mjs": "await page.waitForTimeout(500);\n",
          "selftest/sql.sql": "select pg_sleep(1);\n",
          "audit/two-lines.mjs": "await new Promise((r) =>\n  setTimeout(r, 500));\n",
          "audit/helper.mjs": 'const tunggu = (page) => page.waitForLoadState("networkidle").then(() => page.waitForTimeout(9)); // wait: the helper itself\nawait tunggu(page);\n',
          "selftest/sleeper.ts": "export const tidur = (ms) => new Promise((r) => setTimeout(r, ms)); // wait: the helper itself\n",
          "selftest/imports.ts": 'import { tidur } from "./sleeper";\nawait tidur(50);\n',
        };
        for (const [f, t] of Object.entries(waits)) put(f, t);
        for (const f of Object.keys(waits).filter((x) => x !== "selftest/sleeper.ts")) c.expect(hit(f), `the plant was not caught: ${f}`);
        c.expect(!hit("selftest/sleeper.ts"), "a wait with its reason is still counted");
        for (const f of Object.keys(waits)) put(f, "");
        put("audit/said.mjs", "// waitForTimeout( is only named here\nawait page.waitForTimeout(500); // wait: the toast must have gone\n");
        c.expect(waitProblems(plant).length === 0, "a reasoned wait, or a comment, is counted");

        // the list: an old wait is allowed, one more is not, and the writer will not raise a count
        put("audit/one.mjs", "await page.waitForTimeout(1);\n");
        c.expect(writeList(plant).length === 0 && !hit("audit/one.mjs"), "a listed wait fails");
        put("audit/one.mjs", "await page.waitForTimeout(1);\nawait page.waitForTimeout(2);\n");
        c.expect(hit("audit/one.mjs"), "a second wait in a listed file passes");
        c.expect(writeList(plant).length === 1 && hit("audit/one.mjs"), "the writer raised a count");

        // a removed wait leaves no room for a new one: a list that allows more than a file holds fails too
        put("audit/one.mjs", "");
        c.expect(hit("audit/one.mjs"), "a list with room to spare passes");
        rmSync(join(plant, "audit/one.mjs"));
        c.expect(hit("audit/one.mjs"), "a listed file that is gone passes");
        c.expect(writeList(plant).length === 0 && waitProblems(plant).length === 0, "the writer does not lower a count");

        // a comment before the wait on its line does not hide it; the function form of a promise is a wait
        put("audit/after-comment.mjs", "/* step */ await page.waitForTimeout(500);\n");
        put("audit/after-block.mjs", "/*\n * step */ await page.waitForTimeout(500);\n");
        put("audit/function.mjs", "await new Promise(function (r) { setTimeout(r, 500); });\n");
        for (const f of ["audit/after-comment.mjs", "audit/after-block.mjs", "audit/function.mjs"]) c.expect(hit(f), `the plant was not caught: ${f}`);
        put("audit/after-comment.mjs", "/* page.waitForTimeout(1) */\n// await page.waitForTimeout(1)\n /* a */ // waitForTimeout(\n");
        c.expect(!hit("audit/after-comment.mjs"), "a wait only named in a comment is counted");
      } finally {
        rmSync(plant, { recursive: true, force: true });
      }
      return c.verdict("every file under audit/ and selftest/ holds exactly as many fixed waits without a reason as selftest/fixed-wait.json lists");
    },
  },
];
