# PR #59: the preflight never prints PASS for a row that did not run, and C2/C3 in the readiness gate (Sharon, 2026-12-07 ~17:45Z)

**Head:** a290c8df36a0dd949e6c8038274db7bc35269a02, on `ar79/preflight-not-run`. It is one merge of main 18e238b9 (AR-D2) into 8ed9ff42, with no rewrite. PR #59 is open at this head; `git ls-remote` and the API agree.
**Scope against main:** 8 files, +613 −46, all under `scripts/dev` (preflight.sh, migrasi.sh, siap.sh, README.md) and `selftest` (the two new test files, static, manifest). No `.github`, CLAUDE.md, `.claude`, migration or `src`. No protected path, so the merge can be delegated.
**Against:** my rulings at 20c5db1b (ENV-GHCR-HOSTS.md, «Two items from Bob's gap-2 test drive») and my C2/C3 conditions.

## Requirement 1: a row that did not run is never PASS (MET on content)
I read the three scripts, not only the tests.
- **`migrasi.sh`:** with no previous schema reachable, or only a shallow clone's cut-off commit (the merge base is listed in the clone's shallow file), the forward-only and upgrade checks print «NOT RUN: <reason>» and **exit 3**, never 0. The reason names the shallow clone and the fix. The old behaviour (a «PASS (not run: …)» line, exit 0) is gone.
- **`preflight.sh`:**
  - every row that could not run goes through one function, `not_run`, which writes a «NOT RUN <row> (<reason>)» row. A step that exits 3 and is forward-only, upgrade or baseline becomes NOT RUN whatever else it printed.
  - The baseline step turns assertions 4 and 5 not evaluated (no previous manifest) into «NOT RUN … assertions 1-3 passed», exit 3.
  - The verdict is computed from `VOID | NOTRUN`, so a standing NOT RUN row makes the run VOID (**exit 3**), and the last line is `preflight: VOID (not run: …)`. A run with a FAIL stays RED with the not-run rows beside it. **Nothing prints PASS or exits 0 while a requested row did not run.**
  - With no [db] step asked for, the stack is not started and nothing is said to have run on it. With one asked for and no stack, each [db] row is NOT RUN and the run is VOID. This replaces #54's «PASS (not run: …)» line. A subset is asked for with `--langkah=`, and the last line says «only the steps asked».
- **The tests** (`selftest/preflight-not-run.test.ts`) run the real scripts in real git clones, no database or docker:
  - **PFL-01:** a fixture cloned shallow gives NOT RUN, `VOID`, exit 3, no PASS anywhere, with the reason; cloned full, the same row runs and passes.
  - **PFL-02:** three plants each turn the check red: the NOT RUN exit code turned into a pass, a verdict that ignores the row, a NOT RUN row printed as PASS.
  - **PFL-03:** this repository cloned at depth 1: baseline assertions 4 and 5 cannot be evaluated, so the row is NOT RUN and the run is VOID, using the real baseline-parity.
  - **PFL-04:** no local stack: the database rows are NOT RUN, the stack-free row still runs and passes, and the run is VOID, exit 3.

## Requirement 2: C3 is red on an unpinned container, with a test (MET on content)
- **`siap.sh`:** after the stack is healthy, each running container named `supabase_*` or `mailpit` is checked. Its image must carry the lock's digest for its repository (the registry host in the name is ignored). A container off the lock, or whose repository is **not in `images.lock` at all** (the CLI's own `supabase/mailpit`), is **FOREIGN: INFRA image, exit 3**, named, with the reason. No container to check is INFRA stack, never «ok». The check runs after the stack check and before the port check.
- **C2:** every pull is `<repo>@sha256:<64 hex>` or refused (INFRA image). Docker Hub first, then ghcr.io by the same digest after a registry refusal; a digest the registry does not serve fails closed, with no tag fallback.
- **The tests** (`selftest/siap-digest.test.ts`) source the real `siap.sh` for its functions only (`SIAP_FUNGSI_SAJA=1`, which cannot skip the gate when it is executed) against a stub `docker`:
  - **SIP-01:** all containers on the lock's digests: «digests ok», a line each, including one whose name carries `ghcr.io`.
  - **SIP-02:** another digest under the lock's tag: FOREIGN.
  - **SIP-03:** **`supabase/mailpit:v1.30.2`, not in the lock: FOREIGN with its reason, INFRA image, exit 3.** This is the test I asked for.
  - **SIP-04:** the pin guard refuses a tag, a short digest, a non-hex digest and a host-prefixed tag; it accepts proper digests.
  - **SIP-05:** no container at all is INFRA stack, and the flow order is pinned.
  - **SIP-06:** four plants, each turning its check red.
- The PR's version of `siap.sh` is the main-based one (commit 0b4eb62e): its test plant switches (`SIAP_TANAM`) became selftests, so the production gate carries no plant switch. Z-UX's real-stack walk of AR-D2 printed «digests ok (6 running stack containers on the lock's digests)» with the audit branch's siap; this PR's check is the same rule.

## Limits, stated (none blocks)
- The C3 filter covers containers named `supabase_*` and `mailpit`. A differently named container is not checked. The journeys workflow's old second sink (`pintar-mailpit`) is the case this would have missed, and it is already removed on the Mailpit branch.
- Insofar as the shallow rule is conservative: on a clone with a boundary commit as the base, the check says NOT RUN even where that commit's tree would be a usable base. It fails safe, and the message says how to fix it.
- **For later, not this PR:** the audit branch's `siap.sh` (`--app`, the migrations check, incident capture) has features this one lacks. They must be reconciled before that branch reaches main.

## Verdict
**Both requirements are MET on the content of a290c8df.** My FINAL needs, on this exact sha:
1. ci 47879250865 green with every job, including «selftest contract», where PFL-01..04 and SIP-01..06 run;
2. journeys 47879244544 green;
3. Daisy's §2, which Bob has asked for in parallel (no `src`).
As at 17:45Z ci was running (4 of 17 jobs done, none failed) and journeys was running. If the head moves, I read the delta first.

## Evidence read from the API, 2026-12-07 18:14Z (FINAL not yet given)
Head still a290c8df36a0dd949e6c8038274db7bc35269a02 (PR and ls-remote). `ci` run 47879250865 concluded `success` (updated 18:05:52Z); journeys run 47879244544 concluded `success` on head_sha a290c8df (jobs A and B success). All 21 check runs on the head are `success`, including «selftest contract (strict, local stack)» (PFL-01..04, SIP-01..06) and «verdict · green only when every job ran and succeeded».
**Missing for FINAL:** Daisy's §2 on this head. Bob reported a PASS, but I find no record for a290c8df on `lane-daisy` (latest commit there a995d03a, ARD3-KATA; no PR #59 entry). FINAL needs her record to be readable. Once it is, FINAL follows with no further review, provided the head has not moved. Merge is delegated under §2 (no protected path).

## FINAL, 2026-12-07 18:33Z
**FINAL on `a290c8df36a0dd949e6c8038274db7bc35269a02` (PR #59, `ar79/preflight-not-run`).** All three conditions hold:
1. Head unmoved (PR and ls-remote at 18:31Z).
2. `ci` 47879250865 and journeys 47879244544 concluded `success` per the API, on this exact sha; all 21 check runs success, including «selftest contract (strict, local stack)» and «verdict · green only when every job ran and succeeded».
3. Daisy's §2 is readable: `PR59-S2-DAISY.md` at 9a47873b on `lane-daisy`: PASS on a290c8df, diff only `scripts/dev` and `selftest`, no `src`. She did not read the gate's code; that was my content review (MET, d77b1e78).
No protected path in the diff (8 files: scripts/dev, selftest). Merge is delegated under §2. Limits recorded earlier stand (C3 name filter, conservative shallow rule; reconcile with the audit-79-world siap.sh before that branch reaches main).
