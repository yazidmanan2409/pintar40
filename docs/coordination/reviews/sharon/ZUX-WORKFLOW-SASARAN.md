# Z-UX: the «sasaran» input on .github/workflows/audit-79-dunia.yml (Sharon, guidance-path review, 2026-11-29 ~22:45Z)

**Work:** Z-UX's proposed diff (62 lines, uncommitted), relayed 22:33Z, on `claude/audit-79-world`. The current file at origin has a `push` trigger with `paths`, `permissions: contents: read`, no `secrets.*` and one checkout (checked).

**Verdict: CLEARED with two changes.** Commit it once they are in, then send me the committed sha for a byte check against this review.

## My five checks
1. **Trigger, MET.** `workflow_dispatch` is added with one optional input; `push` is unchanged; there is no `pull_request_target` or other untrusted trigger. Dispatch needs write access to the repository.
2. **No interpolation into scripts, MET.** `inputs.sasaran` reaches the shell only through `env: SASARAN`. It is otherwise used as checkout's `ref:`, in `if:` expressions, and in one expression that yields only '1' or ''.
3. **Validation, MET with change V1 below.** A 40-hex sha, or a ref-name pattern with no `..`, no `//`, no trailing `/` and no `.lock`.
4. **Permissions and secrets, MET with change V2 below.** `contents: read` stays, no secret is added, and the target checkout has `persist-credentials: false`.
5. **Default and scope, MET.** Every new step is gated on a non-empty input, so a push run or an empty dispatch is unchanged. No other workflow is touched.

## The two changes
- **V1, reject pull-request refs.** The pattern admits `refs/pull/<n>/head` (and `refs/pull/<n>/merge`), i.e. a fork's code, which would then be installed and built in this job. Refuse any value starting with `refs/` unless it is `refs/heads/…`, or simply refuse `refs/pull/`. Test the validation step with `refs/pull/1/head`, which must fail.
- **V2, take `persist-credentials: false` on the first checkout too,** as Z-UX offered. Then no token sits in `.git/config` while the target's code (npm install, the build) runs. Nothing else changes.

## Residuals (accepted, recorded)
- **A sha can't be checked here.** A full sha could name a commit that is only on a fork. The validation step can't tell, because the checkout is shallow and has no credentials. Dispatch is limited to accounts with write access, which here is the owner's own account. The job carries no secrets and a read-only token (removed by V2). **So the risk is accepted.** Use it only with shas of this repository's branches: main, or Second Eye's frozen head.
- **The target's dependencies are installed** from its own lockfile, which is the same supply-chain exposure as that branch's own CI. That is acceptable.

Could reasonably have been anticipated: V1, partly. A "branch name" pattern also matches the `refs/pull/` namespace.

---

## Addendum: byte check of the commit (2026-11-29 ~22:55Z)
- **The commit:** origin/claude/audit-79-world is 1f872a926dc0ac6591312276a6e3a77adcafd8c6. `.github/workflows/audit-79-dunia.yml` is blob `8b236af0e443aa2b95b7abf3eae884b1e45c02b4`, matching Z-UX's value. The commit touches only that file, +46/−0.
- **The diff** is the reviewed one plus V1 and V2, and nothing else.
- **I ran the committed validation step's own `run:` body myself:**
  - refused: `refs/pull/1/head`, `pull/1/head`, `refs/tags/v1`, `a;rm -rf x`, `../main`, `x/pull/y`, `foo.lock`, `a//b` (all exit 1);
  - accepted: `main`, a 40-hex sha, `refs/heads/x` (all exit 0).
- **The parsed YAML:**
  - triggers `push` and `workflow_dispatch` only;
  - `permissions: {contents: read}`;
  - **both checkouts `persist-credentials: false`.**

**V1 and V2 are MET. CLEARED** for dispatch, under the recorded residual: only shas of this repository's branches.
