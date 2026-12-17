# The guard unit: specification (DRAFT, for review)

**Status: DRAFT by Pete (17 Dec), docs only, no code. Not approved.** It is placed after L2 in the owner's order (S2a → L2 → guard unit → S2b → S3a → S3b → S4). It needs Sharon's review. Where a part changes `.github/workflows`, the owner approves that part before merge; `scripts/guard/**` is a guidance path and needs Sharon's review; `scripts/dev/**` is not, but every unit needs Sharon's verification-method review. The unit adds guards and tests only: no product code, no migration, no words.

Built from: the plan of record entries of 16 and 17 Dec (§4 precisions, Sharon's conditions 1 and 4, the owner's note on the silent loss of tests, the identifier lapse, L1's carried note); `scripts/dev/preflight.sh`; `.github/workflows/ci.yml`; `selftest/run.ts`; `selftest/s1-manifest.test.ts`; `selftest/preflight-not-run.test.ts`; `scripts/guard/rules.mjs`; `selftest/l1-log.test.ts`. Every claim below about what exists was read from main `62911280`.

## 0 · Why one unit

Each part answers the same defect: **a check that can quietly stop checking.** A preflight step with no CI counterpart gives local PASS that CI never repeats (or the reverse). A runner that loses tests, or runs none, still prints green. A platform identifier that reaches the tree is found only by luck. A log rule that knows three variable names misses a fourth. Each is closed by a guard that fails loudly and is itself proved red first.

## 1 · Part A: the parity guard (preflight step ⇄ CI counterpart)

**What exists.** `preflight.sh` lists twelve steps (`lint, typecheck, build-identity, build, scan, baseline, forward-only, migrations, upgrade, suite, plants, redcase`) and says in a comment which CI job each mirrors. Nothing checks that comment, the step list and `ci.yml` agree. Second Eye's coverage table (16 Dec) was made by hand and holds only for the two files as they stood; any change reopens it.

**The guard.** One committed table, `scripts/dev/parity.json`: for each preflight step, the `ci.yml` job (and step name) it mirrors, or an explicit «local only» entry with its reason and how it is shown (the clone-depth check, port and Docker state, the resume marker, as Sharon listed); for each `ci.yml` job, the preflight step that mirrors it, or an explicit «CI only» entry with its reason (for example the verdict job, `guard-scan` as the CI form of `scan`, the journeys workflow). A static self-test (`GU-P01`) reads `preflight.sh`'s `ALL=` list, the job and step names in `ci.yml`, and the table, and fails when:
1. a preflight step has no table row, or a row names a step that does not exist;
2. a `ci.yml` job has no row, or a row names a job that does not exist;
3. a row's mirrored CI step name is not found in that job (a rename leaves a stale pairing);
4. a «local only» or «CI only» row has no reason.

**Red first.** The test is written before the table exists and fails on main (no table). Plants (each must turn `GU-P01` red, each with its own message): a step added to `preflight.sh` with no row; a job added to `ci.yml` with no row; a CI step renamed; a row whose reason is emptied; a row for a step that was removed.

**Not covered, said plainly.** The guard proves the two files name each other consistently. It does not prove that two steps do the same work; that remains the coverage table and Sharon's reading. The unit adds one line saying so to the table's header.

## 2 · Part B: a static-only mode in `preflight.sh`

**What exists.** `--langkah=STEP,...` already selects steps; the last line says «(only the steps asked: …)». Sharon confirmed the static checks «by preflight step names (no static-only mode yet)» with the last line quoted.

**The mode.** A named mode, `--statik`, that selects exactly the steps that need no database (`lint, typecheck, build-identity, build, scan, baseline, forward-only`; read from the same `DB_STEPS` list so it cannot drift from it) and prints a last line that cannot be mistaken for the full answer: `preflight: PASS (static mode: db steps not run: migrations, upgrade, suite, plants, redcase)`, never the bare `preflight: PASS`. The exit code for a static run that passes is its own (not 0 for a run that is the whole preflight, so a script cannot take it for the full result; the exact code is for Second Eye and Sharon to choose, with `3` already meaning VOID).

**Red first (`GU-S01`).** Against the real script in the fixture clone `preflight-not-run.test.ts` already builds: (1) `--statik` runs no `[db]` step and starts no stack; (2) its last line names what did not run and never reads as the bare full PASS; (3) its step list equals «all steps minus `DB_STEPS`». Plants: the mode's step list hard-coded (a db step added to `DB_STEPS` is then missed); the last line printed without the «not run» clause; the mode returning the full-PASS exit code. This part also adds the static mode's step list to the parity table (Part A), so the two cannot disagree.

**Equivalence.** Sharon's confirmation covers `preflight.sh` and `ci.yml` as on main; this unit changes the first, so **the unit reopens that confirmation and re-states it** (a table, the same six conditions, now by the mode's name instead of by step names). It is part of the unit's evidence, not an afterthought.

## 3 · Part C: no silent loss of tests on any runner

**What exists (so the gap is exact).** `selftest/run.ts` already fails when a manifest id is not reported by its runner, when a runner reports an id the manifest does not list, and when a test is skipped for a missing facility without a justification; `S1-M01` fails on a duplicate manifest key and on a registered test with no entry. The manifest has 1,857 entries (db 531, static 1,188, app 138). **What is not covered:** (a) a test removed from the test file **and** from the manifest together: every check above still agrees, and the suite is simply smaller; (b) a runner that runs zero tests and reports none: with an empty list there is no id to be «not reported»; (c) the runners outside the manifest: the plants harness, the red cases, the database-function suite (`selftest:db`), the crawl and the journeys, none of which has a count anyone compares.

**The guard.** A committed floor, `selftest/floor.json`: for each runner, the number of tests it must run at least (manifest runners: db, static, app; and the plants, the red cases, `selftest:db`, the journeys). Each runner's own run ends by comparing its **actual count of tests executed and passed** (not the manifest's count of entries) with its floor:
1. an actual count **below** the floor is a failure, naming the runner, the floor and the count;
2. an actual count of **zero** is a failure whatever the floor, and a floor of zero is itself refused;
3. a floor is **lowered only by a deliberate, reasoned entry** in the same file (a `removed` list: ids, the reason, the unit and the date) which the test reads; a bare drop in the number is a failure («the floor fell without a removal on record»);
4. the floor is **raised** by a separate small step when a unit adds tests (a check that the floor equals the actual count at merge, so a runner cannot lose tests it never recorded: the floor then also rises with the suite).

**Red first (`GU-T01`).** Written against main: it fails because no floor exists. Plants, per runner family: remove a test from file and manifest together (floor red); empty a runner's list (zero red, floor zero refused); lower the floor without a `removed` entry (red); a `removed` entry with no reason (red); a runner that crashes before listing anything (red, as «zero», not as «none reported»). The count of each plant is asserted on the failure message, not only the exit code.

**What changes where.** The manifest runners and `selftest:db` are checked in `selftest/run.ts` and the test files: no workflow change. The plants harness and the local red-case runner count in `scripts/dev/plants.mjs` and `redcase-local.mjs`: no workflow change, under Sharon's verification-method review. **The CI red-case job and the journeys job are defined in the workflows:** a count check there is a `.github/workflows` change, so **this sub-part is separable and goes to the owner for approval on its own**; until it is approved those two runners are covered locally and the gap is recorded as open in the unit's report, not hidden.

## 4 · Part D: the «pengenal-platform» scan rule

**The rule.** `scripts/guard/rules.mjs` gains a rule, `pengenal-platform`: **no platform session, trigger, environment or pool identifier shape anywhere in the tree.** Identifier shapes are a fixed prefix naming the kind, an underscore and a long tail of letters and digits; the rule matches a prefix from a short, closed list (session, trigger, environment, pool and the platform's own short codes for them) followed by `_` and a tail of at least twenty characters that mixes upper-case letters and digits (the mix keeps ordinary snake_case names out). The exact expression is written in the unit and read by Sharon; **this document gives no example identifier**, so it cannot trip the rule it describes.

**Where it runs.** Wherever `sensitive-scan.mjs` runs: the pre-commit hook and CI's `guard-scan` job (a new rule in the existing file, so no workflow change). History is not rewritten: the rule scans the tree, not old commits.

**Red first (`GU-I01`).** Written before the rule: a synthetic file carrying each shape (built at run time from parts, never stored whole in the tree) must be refused; it passes on main today only because nothing yet refuses it. Plants: each kind of identifier; an identifier inside a code block, a table cell, JSON and a comment; one split by a line break at the underscore (must **not** be caught, and the test says so, as a known limit). Controls that must stay clean: snake_case names with a short tail (`session_cookie`, `env_name`), a 40-character hash with no prefix, a UUID, a run id (digits only).

**Main is clean now** (Sharon's grep over `62911280` returns zero), so the rule is not red on arrival. The unit proves that by running the rule over the tree and quoting the count (zero), and **adds the allow-list entry only if a legitimate hit appears** (none expected; any entry needs Sharon's review).

## 5 · Part E: L1's carried note, the bare-object log rule

**The gap.** L1's rule (`L1-N01`) finds a log call that passes the database's or Auth's message, details, hint, stack or **a bare error object**. The bare-object part matches only an identifier named `error`, `e` or `err`. A catch clause that binds another name (`ex`, `exception`, `cause`, `dbError`, `erro`) and logs it whole is not seen, and it carries the same message.

**The fix, to be chosen by Sharon and Second Eye.** Option 1 (smaller): widen the name list to a closed, justified set, and add a plant per added name. Option 2 (right, larger): decide by binding, not by name: parse each `.ts`/`.tsx` file, collect every identifier bound by a `catch` clause and every `error` destructured from a call result, and refuse a log call that passes that binding whole. **Recommendation: Option 2**, because Option 1 repeats the same blind spot with the next name; it needs the TypeScript compiler API the repository already uses for type checking (no new dependency; Sharon confirms).

**Red first (`GU-L01`).** Plants, each must turn `L1-N01`'s family red: a catch bound as `ex` and logged whole; `exception`; a destructured `error` renamed on the way (`{ error: dbError }`) and logged whole; the binding passed inside an object literal. Controls that must stay green: a log of a closed code only; a log of `error.code` or the closed detail token L1 allows; a caught binding that is rethrown, not logged.

## 6 · Order, cost and what goes to whom

1. **Sharon:** review this spec; choose Option 1 or 2 in Part E; confirm Part A's table meets her six conditions; judge Part D's list of kinds (the kinds are named only here, never an example).
2. **The owner:** approves only the separable CI-job sub-part of Part C (a workflow change). The rest changes no workflow.
3. **Second Eye:** builds A, B, C (the runner-side), D, E as separate commits by concern, red first, so each can be reviewed alone. Re-states the equivalence table for the changed `preflight.sh` (Part B).
4. **Bob:** sequence (after L2) and the freeze evidence.

**Out of scope, said plainly.** This unit does not make the guards themselves un-editable (a person with merge rights could still delete a guard in the same change; that stays Sharon's and Bob's review). It does not scan history. It does not make `preflight.sh` and `ci.yml` identical, only consistent.

## 7 · Open questions for Sharon and the owner

1. Part B: the exit code of a passing static run.
2. Part C: whether the journeys job's count floor is worth a workflow change now, or waits.
3. Part E: Option 1 or 2.
4. Part D: any further kind of platform identifier to add to the closed list.
