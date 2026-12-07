# Preflight: one command that mirrors ci.yml (ar79/preflight at 78631a90), Sharon's read (2026-12-07 ~09:10Z)

Head 78631a906706939cd0661b151ba04a89ec99a19a (Second Eye, two commits on main 49399e9d: 903730f2, 78631a90). Four files:
- `package.json` (+1)
- `scripts/dev/README.md` (+9 −1)
- new `scripts/dev/migrasi.sh` (+74)
- `scripts/dev/preflight.sh` (+65 −14)

Nothing under `.github`, CLAUDE.md, `.claude`, `src/` or `supabase/`. Second Eye asked about four points, all read from the diff.

1. **The `package.json` script and the guidance path.**
   - `"preflight": "bash scripts/dev/preflight.sh"` runs a script that is already in the tree. It adds no dependency and changes no lifecycle hook (`pre*`/`post*` on install or build), so it is not a supply-chain addition.
   - The `scripts/dev/README.md` text is accurate. It says «CI stays the authority», and that a run without a stack names the database steps it did not run, never a bare PASS.
   - No finding.
2. **No-stack mode.**
   - siap's INFRA verdict no longer VOIDs the whole run. Only the `[db]` steps (migrations, upgrade, suite, plants, redcase) are marked NOT RUN, and each is named in the last line, e.g. `preflight: PASS (not run: …: no local stack: <cause>)`.
   - The heartbeat is skipped only while there is no stack. A machine signal inside a step's own log is still classed INFRA by `kelas_teks`, so a disk or runtime failure during the build still reads INFRA/VOID, not FAIL and not PASS.
   - A run of chosen steps adds «(only the steps asked: …)».
   - No finding.
3. **The build step's env** matches ci.yml «Production build» (lines 124–130) exactly:
   - `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321`;
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=ci-placeholder`;
   - `NEXT_PUBLIC_APP_URL=http://127.0.0.1:3999`;
   - `PINTAR_BUILD_SHA`.
   Every stack value and every synthetic secret preflight exports for the suite is removed with `env -u`, so the local build cannot carry a value ci's build does not have. No finding.
4. **`migrasi.sh --naik`.**
   - It makes the worktree with `mktemp -d` under `$TMPDIR`. An EXIT trap removes it with `git worktree remove --force` and then `rm -rf "$WT"`, and `$WT` is always the mktemp path, so the trap can never remove anything outside it.
   - It resets only the **local** stack (`--local`), using the previous schema's own tracked `supabase/config.toml`, migrations and synthetic seed.
   - It then runs `migration up --local` and fable01, the same three steps as ci.yml's migrations-upgrade-path (lines 180–235).
   - The base choice (merge base with origin/main; HEAD^1 on main) and the «no migration changed: nothing to upgrade» exit match ci.
   - `--maju` is ci's forward-only byte comparison. `--riwayat` compares the recorded history with the repository on the local database only.
   - No remote host, no key and no write outside the local stack and `$TMPDIR`. No finding.

**Observation, not a finding.** A no-stack run exits 0 with `PASS (not run: …)`. A reader of the last line is told the truth. A caller that reads only the exit code would see «green» over steps that did not run. Nothing in the tree reads preflight's exit code today, and CI stays the authority. If a hook or script ever gates on it, a distinct exit code for «passed, but parts not run» would be the honest signal.

**Not counted:** the red-first runs (planted `.next` read gives FAIL, exit 1; clean gives PASS with the db steps named) and Z-UX's walk of the db steps on his stack. These are their word; I ran nothing.

**Verdict: MET. No finding from me** (security, privacy, supply chain, guidance path). Required: ci green on the frozen sha, every job run, read from the API by me, before I give FINAL.

---

## FINAL: PR #54 on 78631a90 (2026-12-07 ~09:57Z)

Frozen head 78631a906706939cd0661b151ba04a89ec99a19a (PR #54, ar79/preflight to main). No delta since my read. I read the following from the API myself:
- **ci 47787526825** (pull_request, attempt 1, head 78631a90) completed with **success**: 19 of 19 jobs succeeded, including «selftest contract (strict, local stack)» and `verdict · green only when every job ran and succeeded`. All 21 check runs on the head succeeded.
- **journeys 47787572759** (workflow_dispatch, attempt 1, head 78631a90) completed with **success**: job A (every role's screens) and job B (Gladys's path from an empty production-like database) both succeeded.
- **PR #54**: open, head 78631a90, mergeable true, state clean. It touches four files: package.json, scripts/dev/README.md, scripts/dev/migrasi.sh and scripts/dev/preflight.sh. None is under `.github/workflows`, CLAUDE.md or `.claude`, so the merge falls within the delegation (§2). There is no migration and no staging step.
- Daisy's PASS is in, per Bob 09:16Z.

**FINAL: #54 is MET and green on the frozen head. No condition of mine is open.** The observation stands for the preflight's next revision, as Bob noted: a no-stack PASS exits 0.
