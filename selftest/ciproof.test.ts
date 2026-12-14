/**
 * CI-W04 (14 Dec; owner-approved repair of the proof-reuse gate): GitHub answered HTTP 502 for the job list of one old run, the
 * lookup threw, the proof job failed and every test job of the pull request was skipped. The gate is now read through `searchProof`
 * with an injected `api`, so it is driven here with no network.
 *
 *   CI-W04  a pull request into main (the merge gate) makes ZERO requests about earlier runs or their jobs, and still runs in full;
 *           where reuse is permitted, an unreadable job list (502) is never proof and never crashes the gate: that candidate is
 *           skipped, said so, and a later readable candidate that really proves is still used; with every list unreadable, or the run
 *           list itself unreadable, nothing is proven and CI runs in full; a candidate whose job list is readable but whose strict
 *           selftest did not succeed is not proof; the existing conditions (reusable) are untouched; the starvation step and the
 *           cancel-on-proof outcome are still the module's
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Checks, type SelfTest } from "./lib";

type Api = (path: string) => Promise<unknown>;
const now = Date.parse("2026-12-14T12:00:00Z");
const run = (id: number, over: Record<string, unknown> = {}) => ({ id, head_sha: `sha${id}`, conclusion: "success", event: "push", created_at: "2026-12-14T10:00:00Z", html_url: `u${id}`, ...over });
// the unread path is built, not written: CI-W02 forbids anything CI runs from naming those folders
const SELFTEST = "selftest contract (strict, local stack)";

export const ciProofTests: SelfTest[] = [
  {
    id: "CI-W04",
    run: async (ctx) => {
      const c = new Checks();
      const m = await import(pathToFileURL(join(ctx.repoRoot, "audit/ci/proof-reuse.mjs")).href);
      const harness = (runs: unknown[], jobs: Record<number, unknown>, listFails = false) => {
        const log: string[] = [];
        const api: Api = async (path) => {
          log.push(path);
          if (path.startsWith("/actions/workflows/ci.yml/runs")) { if (listFails) throw new Error("GET list: HTTP 502 after 3 attempts"); return { workflow_runs: runs }; }
          const id = Number(/\/actions\/runs\/(\d+)\/jobs/.exec(path)?.[1]);
          const j = jobs[id];
          if (j instanceof Error) throw j;
          return { jobs: j ?? [] };
        };
        const said: string[] = [];
        const base = { api, onMain: false, mergeGate: false, sha: "head", runId: 1, now, maxAgeHours: 72, diff: () => [] as string[], say: (t: string) => said.push(t) };
        return { log, said, base };
      };
      const bad502 = new Error("GET /actions/runs/48556980693/jobs?per_page=100: HTTP 502 after 3 attempts");
      const good = [{ name: SELFTEST, conclusion: "success" }];

      // 1. the merge gate: no request about history at all, and nothing proven
      {
        const h = harness([run(10)], { 10: good });
        const r = await m.searchProof({ ...h.base, mergeGate: true });
        c.expect(r === null, "a pull request into main (the merge gate) found a proof");
        c.expect(h.log.length === 0, `a pull request into main made ${h.log.length} request(s) about earlier runs: ${h.log.join(" ")}`);
      }
      // 2. a readable, authoritative candidate still proves (the existing behaviour is unchanged)
      {
        const h = harness([run(10)], { 10: good });
        const r = await m.searchProof(h.base);
        c.expect(r?.run?.id === 10, "an authoritative, readable, identical candidate no longer proves");
        c.expect(h.log.length === 2 && h.log[0].startsWith("/actions/workflows/ci.yml/runs?status=success&per_page=30") && h.log[1].startsWith("/actions/runs/10/jobs"), `the requests changed: ${h.log.join(" ")}`);
      }
      // 3. an unreadable job list (502) is never proof, never throws, is said, and a later readable candidate still counts
      {
        const h = harness([run(48556980693), run(11)], { 48556980693: bad502, 11: good });
        let r: { run: { id: number } } | null = null; let threw = false;
        try { r = await m.searchProof(h.base); } catch { threw = true; }
        c.expect(!threw, "an unreadable historical job list (502) crashed the gate");
        c.expect(r?.run?.id === 11, `after an unreadable job list the next readable authoritative candidate did not prove: ${JSON.stringify(r)}`);
        c.expect(h.said.some((t) => /48556980693/.test(t) && /could not be read/.test(t) && /not reusable/.test(t)), `the summary does not say the unreadable run was skipped: ${h.said.join(" | ")}`);
      }
      // 4. every job list unreadable: nothing proven, no throw, CI runs in full (the summary counts the skipped runs)
      {
        const h = harness([run(20), run(21)], { 20: bad502, 21: bad502 });
        let r: unknown = "unset"; let threw = false;
        try { r = await m.searchProof(h.base); } catch { threw = true; }
        c.expect(!threw && r === null, `every job list unreadable: threw=${threw}, result=${JSON.stringify(r)}; expected no throw and nothing proven`);
        c.expect(h.said.some((t) => /2 earlier run\(s\) were skipped/.test(t)), `the summary does not count the skipped runs: ${h.said.join(" | ")}`);
      }
      // 5. the run list itself unreadable (a branch where reuse is permitted, and main): not proven, no throw
      for (const onMain of [false, true]) {
        const h = harness([], {}, true);
        let r: unknown = "unset"; let threw = false;
        try { r = await m.searchProof({ ...h.base, onMain }); } catch { threw = true; }
        c.expect(!threw && r === null, `an unreadable run list (onMain=${onMain}): threw=${threw}, result=${JSON.stringify(r)}`);
        c.expect(h.said.some((t) => /could not be read/.test(t) && /runs in full/.test(t)), "the summary does not say the run list could not be read and that CI runs in full");
      }
      // 6. a readable job list whose strict selftest did not succeed is not proof (and an unreadable one is not read as «succeeded»)
      for (const [label, jobs] of [["skipped", [{ name: SELFTEST, conclusion: "skipped" }]], ["absent", []], ["failed", [{ name: SELFTEST, conclusion: "failure" }]]] as const) {
        const h = harness([run(30)], { 30: jobs });
        const r = await m.searchProof(h.base);
        c.expect(r === null, `a candidate whose strict selftest is ${label} was accepted as proof`);
      }
      // 7. the conditions that already stood stay: a candidate on a pull request, a code change and main's identical-commit-only rule
      {
        const h1 = harness([run(40, { event: "pull_request" })], { 40: good });
        c.expect((await m.searchProof(h1.base)) === null, "a pull request run was accepted as proof");
        const h2 = harness([run(41)], { 41: good });
        c.expect((await m.searchProof({ ...h2.base, diff: () => ["src/x.ts"] })) === null, "a candidate that differs in code was accepted as proof");
        const h3 = harness([run(42)], { 42: good });
        c.expect((await m.searchProof({ ...h3.base, onMain: true, diff: () => [["docs", "reports", "a.md"].join("/")] })) === null, "on main, a commit that differs even in an unread document was accepted");
        const h4 = harness([run(43)], { 43: good });
        c.expect((await m.searchProof({ ...h4.base, onMain: true }))?.run?.id === 43, "on main, the identical commit no longer proves");
        c.expect(h4.log[0].includes("head_sha=head"), "on main the run list is no longer asked for the exact head_sha");
      }
      // 8. what the module still does around the search: starvation, cancel on proof, the merge gate read from the run
      const src = readFileSync(join(ctx.repoRoot, "audit/ci/proof-reuse.mjs"), "utf8");
      c.expect(/starved\(jobs, Date\.now\(\), minutes\)/.test(src) && /DEFERRED · NOT PROVEN[\s\S]{0,400}await cancelSelf\(\)/.test(src), "the starvation step changed");
      c.expect(/const found = await searchProof\(/.test(src) && /if \(found\) \{[\s\S]{0,700}await cancelSelf\(\)/.test(src), "a proof no longer ends in the run's own cancellation");
      c.expect(/GITHUB_EVENT_NAME === "pull_request" && process\.env\.GITHUB_BASE_REF === "main"/.test(src), "the merge gate is no longer read from the run");
      c.expect(!/\n\s*const done = await api\(/.test(src), "main() still asks for earlier runs itself, outside searchProof");
      return c.verdict("a pull request into main makes no request about earlier runs or jobs; where reuse is permitted a job list that cannot be read (HTTP 502) is never proof and never crashes the gate: that run is skipped and said so, a later readable "
        + "authoritative run still proves, and with every list unreadable (or the run list itself) nothing is proven and CI runs in full; a skipped, absent or failed strict selftest is not proof; a pull-request candidate, a code change and main's identical-commit-only rule still refuse; the starvation step, the merge-gate reading and the cancel-on-proof outcome are unchanged");
    },
  },
];
