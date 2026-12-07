# PR #50: the CI spend alarm corrected to the owner's directives of 2 Dec. Review at af1ab6de0aab4207862af04f9546c3effa611c29 (2026-12-02 ~04:05Z)

**Verdict: PASS.** Required before merge: ci green on af1ab6de, read from the API. The PR changes `.github/workflows`, so the merge is the owner's (ACTIVE-GOVERNANCE).

- **Scope:** 5 files:
  - `audit/ci/actions-spend.mjs`;
  - `.github/workflows/actions-spend.yml`;
  - `selftest/ciwaste.test.ts` with the manifest (CI-W01);
  - one line of JOBS-AND-SERVICES.
- **Bob's four checks:**
  1. **Nothing weakens a gate.** This is a scheduled, read-only daily report, not a merge gate. Only the «cost over budget» red is removed, which is the owner's directive. **Waste stays red, and a new red is added** (a chargeable runner). No gate in `ci.yml` or elsewhere is touched.
  2. **The token and permissions are unchanged.** The only non-comment changes in the workflow are the `budget` input's description and the job's name. `permissions: actions: read, contents: read`, the triggers and the runner are unchanged.
  3. **The chargeable-runner rule.** It is red when `runner_group_name` is a non-empty string other than «GitHub Actions» and the job has no `self-hosted` label. **A missing group is not judged.** That is deliberate, and it cannot make a known larger runner pass: the API reports the group for any job that got a runner.
     - CI-W01 executes three cases: a larger runner is red; a standard hosted runner and a self-hosted runner are not.
     - **Note, not a condition:** a self-hosted runner costs nothing on GitHub's bill, but it is still infrastructure. Adding one is an owner act (repository settings), so it stays outside this alarm by design.
  4. **No account or billing detail.** The report shows minutes, run ids, job names, and a runner group or labels only when it flags one. The only money figure is the owner-confirmed November aggregate («about USD 216 metered, USD 0 billed»), in comments and report wording.
- **My own run** (scratch worktree at af1ab6de, removed):
  - CI-W01 and CI-W02 PASS;
  - with `actions-spend.mjs` reverted to main, **CI-W01 FAILS** (`costRed` still true; the report wording is old). That is a genuine red;
  - eslint is clean on the two touched code files.
