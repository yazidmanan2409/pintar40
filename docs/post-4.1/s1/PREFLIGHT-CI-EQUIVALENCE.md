# S1 · preflight.sh against ci.yml: an equivalence table (for Sharon's review with the unit)

Read from the tree of this branch (`.github/workflows/ci.yml`, `scripts/dev/preflight.sh`, `selftest/plants/plants.json`) at the candidate named in the PR. «Same» means the same command, on the PR sha, with the same settings. It is a table to read and to check, not a claim of a machine: every row names the file it comes from.

## 1. The steps

| preflight step | its command | CI job that runs it on the PR sha | same? |
|---|---|---|---|
| lint | `npm run lint` | `check` · install · lint · typecheck · build | same; CI starts from `npm ci` on a clean runner, the local tree uses an install made from the same `package-lock.json` |
| typecheck | `npm run typecheck` | `check` | same |
| build-identity | `npm run selftest:build-identity` | `check` | same |
| build | `npm run build` with CI's placeholder public environment, the stack's values unset | `check` · Production build | same |
| scan | `node scripts/guard/sensitive-scan.mjs --tree` | `guard-scan` | same (and the pre-commit hook runs the staged scan on every commit) |
| baseline | `node scripts/baseline-parity.mjs` | `baseline-parity` (full history) | CI is stronger: a shallow local clone cannot evaluate assertions 4 and 5 and preflight says NOT RUN (exit 3) |
| forward-only | `scripts/dev/migrasi.sh --maju` | `migrations-upgrade-path` | same |
| migrations | `scripts/dev/migrasi.sh --riwayat`, after a forced `supabase db reset --local` | `migrations-clean` | same |
| upgrade | `scripts/dev/migrasi.sh --naik` | `migrations-upgrade-path` | same |
| suite | `selftest/run.ts --accept-justified-skips`, after a forced reset, the local stack, the Mailpit sink and CI's synthetic environment | `selftest` · selftest contract (strict, local stack): `npm run selftest` | CI is stricter: it accepts no justified skip; the manifest is the same, so every S1 test (static and `S1-C01`) runs on the PR sha |
| plants | `node scripts/dev/plants.mjs run` | `red-case` matrix groups (section 2 names each plant and its group) | same definition: `selftest/plants/plants.json` is read by both |
| redcase | `node scripts/dev/redcase-local.mjs` | `red-case` matrix, 11 groups (section 2) | same definition: the local runner reads the job from `ci.yml` itself |

CI only: `reuse` (skip a sha already proven) and `verdict` (green only when every job ran and succeeded).

## 2. Every red case and every plant, with the CI job that runs it

### 2a. Red-case matrix (`red-case · <group>`): the cases of each group

- **red case · static-permissive-policy**: `static-permissive-policy`
- **red case · static-raw-evidence-read**: `static-raw-evidence-read`
- **red case · static-duplicate-engine**: `static-duplicate-engine`
- **red case · static-second-verification-route**: `static-second-verification-route`
- **red case · static-fable06-gates**: `static-fable06-gates`
- **red case · db-table-without-rls**: `db-table-without-rls`
- **red case · db · fable06 task2 bob06 bob50 bob25 d2r**: `db-fable06-gates`, `db-task2-gates`, `db-bob06-gates`, `db-bob50-gates`, `db-bob25-gates`, `db-d2r-gates`, `db-zr1-gates`
- **red case · db · wp1 task1 bob36 bob02 wp8**: `db-wp1-gates`, `db-task1-gates`, `db-bob36-gates`, `db-bob02-gates`, `db-wp8-gates`
- **red case · db · tour r1 fable05 bob12 bob03**: `db-tour-gates`, `db-r1-gates`, `db-fable05-gates`, `db-bob12-gates`, `db-bob03-gates`
- **red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t**: `db-bob37-gates`, `db-bob24-gates`, `db-bob39-gates`, `db-bob04-gates`, `db-fable04-gates`, `db-l1f4-gates`, `db-b2-gates`, `db-l1f2-gates`, `db-l1f4-tutup-gates`
- **red case · db · bob01 bob35 wp7 bob26**: `db-bob01-gates`, `db-bob35-gates`, `db-wp7-gates`, `db-bob26-gates`

### 2b. Plants (`selftest/plants/plants.json`, 195 plants): each runs in the gate's red-case group, in CI and locally

| gate | CI job | plants |
|---|---|---|
| `db-bob12-gates` | red case · db · tour r1 fable05 bob12 bob03 | `bob12-1`, `bob12-2`, `bob12-3`, `bob12-4`, `bob12-5`, `bob12-6`, `bob12-7`, `bob12-8`, `bob12-9` |
| `db-wp7-gates` | red case · db · bob01 bob35 wp7 bob26 | `wp7-a`, `wp7-b`, `wp7-c`, `wp7-d`, `wp7-e`, `wp7-f`, `wp7-g`, `wp7-h`, `wp7d-1`, `wp7d-2`, `wp7d-3`, `wp7d-4`, `wp7d-5`, `wp7d-6` |
| `db-wp8-gates` | red case · db · wp1 task1 bob36 bob02 wp8 | `wp8-1`, `wp8-2`, `wp8-3`, `wp8-4`, `wp8-5`, `wp8-6`, `wp8-7`, `wp8-8`, `wp8-9`, `wp8-10`, `wp8-11`, `wp8-12`, `wp8-13`, `wp8-14`, `wp8-15`, `wp8-16`, `wp8-17`, `wp8-18`, `wp8-19` |
| `db-r1-gates` | red case · db · tour r1 fable05 bob12 bob03 | `r1-4`, `r1-5`, `r1-1`, `r1-2`, `r1-3`, `f02-1`, `f01-1`, `f03-1` |
| `db-bob01-gates` | red case · db · bob01 bob35 wp7 bob26 | `bob01-1`, `bob01-2`, `bob01-3`, `bob01-4`, `bob01-5`, `bob01-6`, `bob01-7`, `bob01-8`, `bob01-9`, `bob01-10`, `bob01-11`, `bob01-12`, `bob01-13`, `bob01-14`, `bob01-15`, `bob01-16`, `bob01-17`, `bob01-18`, `bob01-19`, `bob01-20`, `bob01-21`, `bob01-22`, `bob01-23`, `bob01-24` |
| `db-bob02-gates` | red case · db · wp1 task1 bob36 bob02 wp8 | `bob02-1`, `bob02-2`, `bob02-3`, `bob02-4`, `bob02-5`, `bob02-6`, `bob02-7`, `bob02-8`, `bob02-9`, `bob02-10`, `bob02-11` |
| `db-bob03-gates` | red case · db · tour r1 fable05 bob12 bob03 | `bob03-1`, `bob03-2`, `bob03-3`, `bob03-4`, `bob03-5`, `bob03-6`, `bob03-7`, `bob03-8`, `bob03-9`, `bob03-10`, `bob03-11` |
| `db-bob04-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `bob04-1`, `bob04-2`, `bob04-3`, `bob04-4`, `bob04-5`, `bob04-6`, `bob04-7`, `bob04-8`, `bob04-9`, `bob04-10`, `bob04-11`, `bob04-12`, `bob04-13`, `bob04-14`, `bob04-16`, `bob04-17`, `bob04-18`, `bob04-19`, `bob04-20`, `bob04-21`, `bob04-15` |
| `db-l1f2-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `l1f2-1` |
| `db-l1f4-tutup-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `l1f4-2`, `l1f4-3`, `l1f4-4`, `l1f4-5` |
| `db-b2-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `b2-1` |
| `db-l1f4-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `l1f4-1` |
| `db-bob06-gates` | red case · db · fable06 task2 bob06 bob50 bob25 d2r | `bob06-1`, `bob06-2`, `bob06-3`, `bob06-4`, `bob06-5`, `bob06-6` |
| `db-bob24-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `bob24-1`, `bob24-2`, `bob24-3`, `bob24-4`, `bob24-5`, `bob24-6`, `bob24-7`, `bob24-8`, `bob24-9`, `bob24-10`, `bob24-11`, `bob24-12`, `bob24-13`, `bob24-14` |
| `db-bob35-gates` | red case · db · bob01 bob35 wp7 bob26 | `bob35-1`, `bob35-2`, `bob35-3`, `bob35-4`, `bob35-5` |
| `db-bob36-gates` | red case · db · wp1 task1 bob36 bob02 wp8 | `bob36-1`, `bob36-2`, `bob36-3`, `bob36-4` |
| `db-bob39-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `bob39-1`, `bob39-2` |
| `db-bob37-gates` | red case · db · bob37 bob24 bob39 bob04 fable04 l1f4 b2 l1f2 l1f4t | `bob37-1`, `bob37-2`, `bob37-3` |
| `db-bob25-gates` | red case · db · fable06 task2 bob06 bob50 bob25 d2r | `bob25-1`, `bob25-2`, `bob25-3`, `bob25-4`, `bob25-5` |
| `db-bob26-gates` | red case · db · bob01 bob35 wp7 bob26 | `bob26-1`, `bob26-2`, `bob26-3`, `bob26-4`, `bob26-5`, `bob26-6`, `bob26-7`, `bob26-8` |
| `db-bob50-gates` | red case · db · fable06 task2 bob06 bob50 bob25 d2r | `bob50-1`, `bob50-2`, `bob50-3`, `bob50-4` |
| `db-d2r-gates` | red case · db · fable06 task2 bob06 bob50 bob25 d2r | `d2r-1`, `d2r-2`, `d2r-3`, `d2r-4`, `d2r-5`, `d2r-6`, `d2r-7`, `d2r-8`, `d2r-9`, `d2r-10`, `d2r-11`, `d2r-12`, `d2r-13`, `d2r-14`, `d2r-15`, `d2r-16`, `d2r-17`, `d2r-18`, `d2r-19` |
| `db-zr1-gates` | red case · db · fable06 task2 bob06 bob50 bob25 d2r | `zr1-1` |

**Plants that only the local run covers:** none: every plant's gate is a case of a red-case group.

## 3. Local-only rows, and how each is shown instead

| local-only | why CI does not need it, or how S1 shows it instead |
|---|---|
| the clean or shallow clone check (the ENV-GHCR finding): preflight says NOT RUN for baseline assertions 4 and 5 in a shallow clone | CI checks out the full history for `baseline-parity`, so CI runs assertions 4 and 5; locally the step is NOT RUN and the run is never PASS in a shallow clone |
| local port and Docker state: `siap.sh`, the heartbeat, `kelas.sh`, `bersih.sh` | machine health, not code evidence; CI's runners are fresh per job. A local run on a lost machine is VOID, never red or green |
| resume marker | not on main (`ar79/preflight-resume`, parked and unmerged: `lanjut.sh` and its marker); if it merges, the equivalence is re-opened. `preflight.sh` on main has none: every run is a complete run in a new evidence directory |
| the REBOOT check (previous run ended by a reboot) | local machine evidence; CI runners are fresh per job. A rebooted local run is VOID, never counted |
| `npm run preflight:rpc` (`scripts/dev/reachability.mjs`, RPC argument reachability) | in neither `preflight.sh` nor `ci.yml`. S1 adds no RPC, no RPC argument and no grant; shown separately: the empty diff on `supabase`, `.github`, `src/lib/supabase`, the last line of `npm run preflight:rpc` on the frozen sha, and `S1-A02`, which executes the nine converted actions and the two step-panel actions |
| local timing | `selftest-timing` is a CI-T2 artifact; S1 makes no timing claim |
| `S1-C01`, the real-app canary, and the build the app tests use | CI's `selftest` job builds against the stack and runs the app tests; `S1-C01` is a manifest test, so it runs there on the PR sha; locally it passed in the preflight suite on the pre-merge candidate |
| journeys (`audit/*.mjs`) | in neither preflight nor the PR's ci: dispatched from the branch with `RELEASE_SHA` |

Follow-up after S1, not inside it: a named static mode in `preflight.sh`, and a selftest that turns red when the mode and this table disagree.
