# The guard unit: specification (DRAFT, for review)

**Status: DRAFT r2 by Pete (17 Dec), revised on Sharon's review of the first draft (her conditions are folded in below). Docs only, no code. Not approved.** It is placed after L2 in the owner's order (S2a → L2 → guard unit → S2b → S3a → S3b → S4). It needs Sharon's review. This unit changes no workflow (the CI red-case count and the journeys floor are a separate owner request); a workflow change would need the owner before merge; `scripts/guard/**` is a guidance path and needs Sharon's review; `scripts/dev/**` is not, but every unit needs Sharon's verification-method review. The unit adds guards and tests only: no product code, no migration, no words.

Built from: the plan of record entries of 16 and 17 Dec (§4 precisions, Sharon's conditions 1 and 4, the owner's note on the silent loss of tests, the identifier lapse, L1's carried note); `scripts/dev/preflight.sh`; `.github/workflows/ci.yml`; `selftest/run.ts`; `selftest/s1-manifest.test.ts`; `selftest/preflight-not-run.test.ts`; `scripts/guard/rules.mjs`; `selftest/l1-log.test.ts`. Every claim below about what exists was read from main `62911280`.

## 0 · Why one unit

Each part answers the same defect: **a check that can quietly stop checking.** A preflight step with no CI counterpart gives local PASS that CI never repeats (or the reverse). A runner that loses tests, or runs none, still prints green. A platform identifier that reaches the tree is found only by luck. A log rule that knows three variable names misses a fourth. Each is closed by a guard that fails loudly and is itself proved red first.

## 1 · Part A: the parity guard (preflight step ⇄ CI counterpart)

**What exists.** `preflight.sh` lists twelve steps (`lint, typecheck, build-identity, build, scan, baseline, forward-only, migrations, upgrade, suite, plants, redcase`) and says in a comment which CI job each mirrors. Nothing checks that comment, the step list and `ci.yml` agree. Second Eye's coverage table (16 Dec) was made by hand and holds only for the two files as they stood; any change reopens it.

**The guard.** One committed table, `scripts/dev/parity.json`: for each preflight step, the `ci.yml` job (and step name) it mirrors, or an explicit «local only» entry with its reason **and how it is shown (the quoted last line, or the carrying job)** (the clone-depth check, port and Docker state, the resume marker, as Sharon listed); for each `ci.yml` job, the preflight step that mirrors it, or an explicit «CI only» entry with its reason **and how it is shown** (for example the verdict job, `guard-scan` as the CI form of `scan`, the journeys workflow). A static self-test (`GU-P01`) reads `preflight.sh`'s `ALL=` list, the job and step names in `ci.yml`, and the table, and fails when:
1. a preflight step has no table row, or a row names a step that does not exist;
2. a `ci.yml` job has no row, or a row names a job that does not exist;
3. a row's mirrored CI step name is not found in that job (a rename leaves a stale pairing);
4. a «local only» or «CI only» row has no reason or has an empty «how it is shown».

**Red first.** The test is written before the table exists and fails on main (no table). Plants (each must turn `GU-P01` red, each with its own message): a step added to `preflight.sh` with no row; a job added to `ci.yml` with no row; a CI step renamed; a row whose reason is emptied; a row whose «how it is shown» is emptied; a row for a step that was removed.

**Not covered, said plainly.** The guard proves the two files name each other consistently. It does not prove that two steps do the same work; that remains the coverage table and Sharon's reading. The unit adds one line saying so to the table's header.

## 2 · Part B: a static-only mode in `preflight.sh`

**What exists.** `--langkah=STEP,...` already selects steps; the last line says «(only the steps asked: …)». Sharon confirmed the static checks «by preflight step names (no static-only mode yet)» with the last line quoted.

**The mode.** A named mode, `--statik`, that selects exactly the steps that need no database (`lint, typecheck, build-identity, build, scan, baseline, forward-only`; read from the same `DB_STEPS` list so it cannot drift from it) and prints a last line that cannot be mistaken for the full answer. The exit code of a passing static run is **10** (Sharon's ruling): not 0, not 1, not 3 (3 already means VOID). The last line begins `preflight: STATIC PASS (` and names what did not run; **the bare full-PASS line never appears in this mode.**

**Red first (`GU-S01`).** Against the real script in the fixture clone `preflight-not-run.test.ts` already builds: (1) `--statik` runs no `[db]` step and starts no stack; (2) its last line begins with the words `preflight: STATIC PASS (`, names what did not run, and the bare full-PASS line is absent from the output; (3) its step list equals «all steps minus `DB_STEPS`». Plants: the mode's step list hard-coded (a db step added to `DB_STEPS` is then missed); the last line printed without the «not run» clause; the mode returning exit 0, 1 or 3 (the test asserts the code is exactly 10). This part also adds the static mode's step list to the parity table (Part A), so the two cannot disagree.

**Equivalence.** Sharon's confirmation covers `preflight.sh` and `ci.yml` as on main; this unit changes the first, so **the unit reopens that confirmation and re-states it** (a table, the same six conditions, now by the mode's name instead of by step names). It is part of the unit's evidence, not an afterthought.

## 3 · Part C: no silent loss of tests on any runner

**What exists (so the gap is exact).** `selftest/run.ts` already fails when a manifest id is not reported by its runner, when a runner reports an id the manifest does not list, and when a test is skipped for a missing facility without a justification; `S1-M01` fails on a duplicate manifest key and on a registered test with no entry. The manifest has 1,857 entries (db 531, static 1,188, app 138). **What is not covered:** (a) a test removed from the test file **and** from the manifest together: every check above still agrees, and the suite is simply smaller; (b) a runner that runs zero tests and reports none: with an empty list there is no id to be «not reported»; (c) the runners outside the manifest: the plants harness, the red cases, the database-function suite (`selftest:db`), the crawl and the journeys, none of which has a count anyone compares.

**The guard.** A committed floor, `selftest/floor.json`: for each runner, the number of tests it must run at least (manifest runners: db, static, app; and the plants, the red cases, `selftest:db`, the journeys). Each runner's own run ends by comparing its **actual count of tests executed and passed** (not the manifest's count of entries) with its floor:
1. an actual count **below** the floor is a failure, naming the runner, the floor and the count;
2. an actual count of **zero** is a failure whatever the floor, and a floor of zero is itself refused;
3. a floor is **lowered only by a deliberate, reasoned entry** in the same file (a `removed` list: ids, the reason, the unit and the date) which the test reads; a bare drop in the number is a failure («the floor fell without a removal on record»);
4. the floor **equals the actual count at merge** (the equality check stays, so a runner cannot lose tests it never recorded), but it is not edited by hand: **a helper, `npm run floor`, writes the floor and prints the diff**, and the guard's failure message gives the exact line to commit. This keeps parallel units from conflicting on the number; the equality is checked in the pull request's own CI.

**Red first (`GU-T01`).** Written against main: it fails because no floor exists. Plants, per runner family: remove a test from file and manifest together (floor red); empty a runner's list (zero red, floor zero refused); lower the floor without a `removed` entry (red); a `removed` entry with no reason (red); a runner that crashes before listing anything (red, as «zero», not as «none reported»). The count of each plant is asserted on the failure message, not only the exit code.

**Journeys count floor: not in this unit** (Sharon). It is a workflow change and the owner's. It is listed as an **open gap**, and goes in the same owner request as the CI red-case count, after L2 and S2a. Until then the compensating control is Sharon's and Bob's reading of the jobs and the PASS lines at each FINAL.

**What changes where.** The manifest runners and `selftest:db` are checked in `selftest/run.ts` and the test files: no workflow change. The plants harness and the local red-case runner count in `scripts/dev/plants.mjs` and `redcase-local.mjs`: no workflow change, under Sharon's verification-method review. **The CI red-case job and the journeys job are defined in the workflows:** a count check there is a `.github/workflows` change, so **that sub-part is not in this unit and goes to the owner in one request (red-case count and journeys floor)**; until it is approved those two runners are covered locally and by the reading above, and the gap is recorded as open in the unit's report, not hidden.

## 4 · Part D: the «pengenal-platform» scan rule

**The rule.** `scripts/guard/rules.mjs` gains a rule, `pengenal-platform`: **no platform session, trigger, environment, pool, agent or routine identifier shape anywhere in the tree.** Identifier shapes are a fixed prefix naming the kind, an underscore and a long tail of letters and digits. **The kinds (Sharon): session, trigger, environment, pool, agent and routine** (all the same shape), **one constant, one test per kind.** The rule matches a prefix from that closed list (one constant, the forms in use: session as `session` and `cse`; trigger as `trig`; environment as `env`; pool as `ccpool`; agent as `agent`; routine: covered by `trig` (same id form); no separate prefix observed (Bob, 17 Dec); Sharon confirms when she writes the constant) followed by `_` and a tail that has **no underscore, is at least twenty characters long, contains at least one digit and begins with a digit** (the forms in use do; a real function or test name in the tree, such as a snake_case name whose tail is a word, does not), or matches the closed form Sharon writes in the constant. **Sharon's constant (17 Dec, accepted at the re-read): the closed prefixes are session, cse, trig, env, ccpool and agent (`routine` is covered by `trig`; no separate prefix; one test per prefix in the constant), and the expression is, case-sensitive, `(?<![A-Za-z0-9_])(?:session|cse|trig|env|ccpool|agent)_[0-9][A-Za-z0-9]{19,}`: the prefix not preceded by a letter, digit or underscore, an underscore, then a tail that begins with a digit and has at least nineteen more letters or digits (twenty or more, no underscore). The «or a closed form Sharon writes» line stays as the way to add a form that does not begin with a digit; none is needed today.** (The tail is not required to mix cases.) The exact expression is written in the unit and read by Sharon; **this document gives no example identifier**, so it cannot trip the rule it describes.

**Where it runs.** Wherever `sensitive-scan.mjs` runs: the pre-commit hook and CI's `guard-scan` job (a new rule in the existing file, so no workflow change). History is not rewritten: the rule scans the tree, not old commits.

**Red first (`GU-I01`).** Written before the rule: a synthetic file carrying each shape (built at run time from parts, never stored whole in the tree) must be refused; it passes on main today only because nothing yet refuses it. Plants: each kind of identifier; an identifier inside a code block, a table cell, JSON and a comment; one split by a line break at the underscore (must **not** be caught, and the test says so, as a known limit). Controls that must stay clean (**including a real function-name shape from the tree: a prefix, an underscore and a tail of plain words such as one finishing a response list, which must NOT trip the rule; added 17 Dec on Daisy's sweep**): a snake_case name with a long word and no digit, a snake_case name with a short tail (`session_cookie`, `env_name`), a UUID, a 40-character hash with no prefix, a digits-only run id; **and two controls added at the Part D re-read: a prefix that is the END of a longer name (preceded by a letter, digit or underscore) followed by a long digit-led tail is NOT matched, stated in the test as a known limit (a real identifier stands alone, in quotes, brackets, backticks or spaces); and a tail that begins with a letter, however long, is clean.** **The synthetic identifiers are built from parts at run time, and the test file itself must pass the rule.**

**Main is clean now** (Sharon's grep over `62911280` returns zero), so the rule is not red on arrival. The unit proves that by running the rule over the tree and quoting the count (zero), and **adds the allow-list entry only if a legitimate hit appears** (none expected; any entry needs Sharon's review).

## 5 · Part E: L1's carried note, the bare-object log rule

**The gap.** L1's rule (`L1-N01`) finds a log call that passes the database's or Auth's message, details, hint, stack or **a bare error object**. The bare-object part matches only an identifier named `error`, `e` or `err`. A catch clause that binds another name (`ex`, `exception`, `cause`, `dbError`, `erro`) and logs it whole is not seen, and it carries the same message.

**The fix: Option 2, by binding (Sharon's ruling).** Parse each `.ts`/`.tsx` file, collect every identifier bound by a `catch` clause, every `error` destructured from a call result (renamed or not), every parameter of a promise `.catch(...)` callback **whatever its name**, and the `.reason` of a rejected settled result; refuse any log call that passes such a binding **whole or turned into text**. It uses the TypeScript compiler API the repository already uses for type checking (no new dependency). **L1's pattern also misses these forms, each a red plant:** the error interpolated into a template literal; `String(e)`; `e + ""`; `JSON.stringify(e)`; `e.toString()`; the error inside an array or spread; the shorthand `{ error }`; a promise `.catch((x) => log(x))`; the `.reason` of a rejected `allSettled` result logged whole.

**Red first (`GU-L01`).** Plants, each must turn `L1-N01`'s family red, with the failure message asserted: every form listed above, plus a catch bound as `ex` and as `exception` logged whole, a destructured `error` renamed on the way (`{ error: dbError }`), and the binding passed inside an object literal. Controls that must stay green: a log of `.code`; a log of a closed token; a log of `.name` after an `instanceof Error` check; a binding rethrown; **a binding passed to `catatGalat` or `catatGalatAuth` (the only sinks that may receive a whole error)**; a binding never logged.

## 6 · Order, cost and what goes to whom

1. **Sharon:** reviewed the first draft (record e1846239 on her branch: verdict fit to build on the conditions folded in here); reads the unit at its freeze against her six conditions.
2. **The owner:** nothing is needed for this unit: it changes no workflow. The CI red-case count and the journeys floor go to him in one separate request after L2 and S2a.
3. **Second Eye:** builds A, B, C (the runner-side), D, E as separate commits by concern, red first, so each can be reviewed alone. Re-states the equivalence table for the changed `preflight.sh` (Part B).
4. **Bob:** sequence (after L2) and the freeze evidence.

**Out of scope, said plainly.** This unit does not make the guards themselves un-editable (a person with merge rights could still delete a guard in the same change; that stays Sharon's and Bob's review). It does not scan history. It does not make `preflight.sh` and `ci.yml` identical, only consistent.

## 7 · Decided in Sharon's review, and what remains

1. Part B: exit code 10; the last line starts «preflight: STATIC PASS (». **Decided.**
2. Part C: no journeys floor in this unit; open gap, owner request later. **Decided.**
3. Part E: Option 2, by binding. **Decided.**
4. Part D: kinds are session, trigger, environment, pool, agent, routine. **Decided.**

**Evidence at the freeze (Sharon):** her six conditions, each part's plants seen red first with the failure message asserted, the complete pull-request CI, and `preflight.sh`'s change restated as the equivalence table **by the mode's name**.
