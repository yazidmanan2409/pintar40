# Verification method, per unit: rigorous, and without avoidable repetition

**Status: PROPOSAL for the consolidated F/G/H plan and for Sharon's review. Nothing here changes a rule or a gate; it proposes how a unit is verified.** Author: Second Eye, 14 Dec 2026. Base: main `407c5eed`. Direction (owner, 14 Dec, plan of record `1abad15d`): *rigour is required; avoidable repetition is not.* Constraint (owner and Sharon): **nothing may reduce security assurance or rely on an unreliable result.** Every claim below about today's work is something I ran; every claim about the method is a proposal until it has been tried, and says so.

## 1 · The method in one view

For each unit, four stages, each cheaper than the next, none replacing the last:

| Stage | What | Cost | Replaces |
|---|---|---|---|
| **S0 · static dependency classification** | a script reads the tree and the catalog and says, for each test and each reader, which objects it depends on; it is **calibrated against a measured ground truth** and may only over-approximate | seconds to minutes; every change | the need to *run* tests to find out which ones matter |
| **S1 · targeted runtime checks** | only what S0 cannot settle (the files it flags, the unit's own new tests), each in a **fresh database clone** | minutes | repeated full loops |
| **S2 · one comprehensive regression** | the full preflight (lint, typecheck, build, scan, suite, plants, redcase) **once, on the final candidate tree** | about 70 minutes | nothing: it is never skipped |
| **S3 · the existing gates** | CI, journeys, walks, Sharon's FINAL, staging BEFORE/AFTER, as the plan of record has them | as today | nothing |

S0 and S1 exist so that S2 is **run once and passes**, not so that S2 can be skipped.

## 2 · What I hit today: difficulty, root cause, remedy

Each row is something that happened in the 14 Dec work. «Done» means already in the repository or already practised; «proposed» means not yet tried.

| # | Difficulty | Root cause | Remedy | Status |
|---|---|---|---|---|
| 1 | A full preflight **failed at the suite, 20 minutes in**, on `D2R-H18`: the new read was on none of the function-classification lists | the check is a database test; the cheap static gate cannot see it | **S0 for functions:** a script lists every function that names an answer-bearing table or is `authenticated`-executable and compares it with the registry and the D2R lists, with no database. The owner named this «fail early, fail cheaply, verify comprehensively» | proposed (the rationalisation lesson of 13–14 Dec) |
| 2 | A **paging defect** (a report raised between page loads made a question skip) was found by Daisy's observation, not by a test | the keyset included state that can change between loads; no test interleaved a write between two page reads | a generic **stability property** for any cursor: read page 1, write, read page 2, assert every id exactly once; `E7B-D07` is the instance | done for E7b; proposed as a pattern for any keyset |
| 3 | The **static gate shows 8 failures** on this machine and on clean main | the local shell lacks the Supabase keys and the card pepper that CI has | a named **local environment profile** that supplies them, so the gate is clean locally and a red is a real red; until then compare **by set** against clean main (done today) | partly done (set comparison); profile proposed |
| 4 | The local **stack was down** twice (after a container restart); a symlinked `node_modules` gave a misleading static run | the container is ephemeral; the app facility needs real files, not links | one idempotent **bring-up and readiness script** run before any database work (`scripts/dev/siap.sh` exists), plus a note: `cp -al`, never a symlink | done (script); the symlink note proposed for the handover skill |
| 5 | A suite (`fable03.sql`) **aborted** with a foreign-key violation inside the harness's own purge; its 531 rows reported FAIL | **shared-database contamination**: earlier runs in the same database left integrity rows on a seeded sitting; the suites are order-dependent | **fixture isolation by template clone** (§4): every suite runs on its own clone of one clean, harness-installed snapshot; never on the shared database | **spike done (§9):** the failure reproduces on a shared clone and disappears on a fresh one; limits in §9 |
| 6 | **Resets in the middle of work** (after a preflight the local database is in a different state; each batch of runs needed `db reset` and the harness reinstalled) | the shared database is also the working database | the same clone mechanism; the base snapshot is built once per tree | spike done (§9): base build 2.5 s, clone 0.1 s |
| 7 | My **probe broke five lint-style tests** (`F03-T10`, `F04-T04c`, `F04-T14`, `F05-T21`, `F06-P08`) | instrumentation added a function and changed two policy texts that surface-registry tests pin | instrument **in a clone only**, pre-declare the probe-affected ids, and run those ids once on an **uninstrumented** clone as the reference (I did this by hand: all five phase files passed without the probe) | done by hand; proposed as a rule |
| 8 | The first probe counted **grants only** and would have missed a test that asserts a role is *refused*; a second and third whole-set run followed | I did not state the question before building the measurement: «does this file evaluate the policy for a non-owner, granted or not» | **write the question and the control first;** a one-file dry run of every measurement before the loop; review of the probe by a second reader when it is the evidence for a security statement | done after the fact; proposed as practice |
| 9 | The loop **crashed on a lookup error** after 18 files and had to be made resumable | the script was written for the 18 files I had looked at | scripts are **idempotent and resumable from the start**, and are dry-run on the whole input list (without running tests) first | proposed |
| 10 | **73 false hits** from a log search | my pattern `PROBE` matched an unrelated string (`ROLLBACK_PROBE`) in a test | patterns are **unique tokens** and the measurement is first shown to return **zero** where zero is known and the expected number where it is known | done after the fact |
| 11 | Test ids **attributed to the wrong file** (a file that merely mentions another file's id) | I took any quoted id as owned | ownership comes from **registration** (`id: "…"`), not mention (the script now does) | done |
| 12 | A **background waiter killed at its time limit** looked like an end | a time limit is not a result | long limits and re-arming; **a killed waiter is no result:** the log is read directly | done |
| 13 | **Wrong totals**: «41 files» (a listing I had cut with `head`) and a **«closed» reading** of L-135/136/140 from an absent signal (no literal text found, while the cause was a locale-less reader) | a count taken from truncated output; the absence of a symptom taken as closure | **totals come from scripts, never from a listing;** an absent signal is closure only when a **positive control** (a plant that the same search must find) shows the search can see | done after correction |
| 14 | A **full 20-minute suite for one function-list omission** (row 1), and **three whole-set loops** of about 10 minutes (rows 7, 8, 9) | the sum of the above | stage S0 and S1 before S2; one S2 per final tree | proposed |

**The pattern behind most rows:** a question answered by running everything when a cheaper, reliable answer existed, and instrumentation or scripts used before their own failure modes were known. The remedies are about asking first and isolating state, not about running less of what protects security.

## 3 · Stage S0: static dependency classification

### 3.1 What it produces
For a unit's change set, a table: **object or file → every test and every reader that depends on it**, generated by script and committed with the unit's record. Two parts:
- **Source dependency:** the import graph of `src/` and `selftest/` (which pages and tests reach a changed file), by AST, as the route reach of `W1-DESIGN.md` §10 does.
- **Database dependency:** for each changed or affected database object (function, policy, view, grant), the functions, views and policies that name it, to two levels, from the catalog of a database built from the tree's migrations (the method of `HOD-NARROW-READ-NOTE.md` §2), and the tests that name or exercise them.

### 3.2 Fingerprints
A **catalog fingerprint**: a hash of `pg_get_functiondef` for every function, the text of every policy, view and trigger, the table grants, the column privileges, the role capability table, from a database built from each tree. The difference between two trees' fingerprints is the **database touch set** of a delta, exact and cheap to compute.

### 3.3 A calibration rule
**A static classifier is trusted only if it reproduces a measured ground truth and never misses.** It may over-approximate (flag too many), never under-approximate. Today's calibration (`HOD-NARROW-READ-NOTE.md` §7 gives the measurement): the 46 test and phase files that name `presented_items` or `responses`:
- a **lexical pass** (a role switch such as `as_user_uid`, `sebagai(`, `set local role`, then a mention of either table before the next `as_owner()`) flagged 19 files and **missed `bob43.test.ts`**, which reaches the tables through a helper that takes the table's name as a string: a false negative, the unacceptable direction;
- adding **name resolution** (a quoted table name or a `%I` argument in a file that switches role) flagged **20 of 46, including both files the measurement found, and missed none**; 18 are over-approximation;
- so the pass cuts the files needing a runtime look from 46 to **20**, not to 2. That is the honest figure; it is a reduction of 57%, and the remaining 20 are S1's list.

The rule for the future: **every change to the classifier is rerun against the ground truth; a miss is a defect in the classifier, fixed before it is used.**

### 3.4 What S0 cannot settle
Dynamic names built at run time, reads inside generated SQL, anything reached only through the running application. Those go to S1 by name, listed, not assumed safe.

## 4 · Stage S1: targeted runtime checks on isolated fixtures

**The files S0 flags and the unit's new tests, and nothing else, each against its own database clone.**

**Isolation by template clone (proposal; one-suite spike first).**
1. Per tree: `supabase db reset`, install the harness (`selftest/run.ts --only=F05-T14`), then **freeze the result as a template database** (`create database pintar_base template …` after disconnecting).
2. Per suite: `create database suite_X template pintar_base`, run the suite with `SUPABASE_DB_URL` pointing at it, drop it afterwards. A clone of a development-size database takes seconds.
3. **Order-independence is checked once per tree:** two suites are run in both orders on clones and must agree; this is what would have caught row 5 at its first occurrence.
4. **Limits stated:** the application and the HTTP API are bound to the primary database, so application-facility tests cannot use a clone and run on the primary against a freshly rebuilt template; the migration upgrade test and the preflight keep their own sequence; whether every selftest helper tolerates a database name other than `postgres` is what the spike must show before this is relied on.

**Instrumented checks** (a probe, a plant) run **only in clones**; the ids the instrumentation is known to disturb are declared in advance and run once uninstrumented as the reference (row 7). **A probe is reviewed by a second reader and first run on one file** (row 8).

## 5 · Stage S2: the comprehensive regression, once

The full preflight on the **implementation candidate**, once per final tree, as `CLAUDE.md` and the plan of record already require: a result is quoted only from the script's last line with the time read; the worktree is not edited while it runs; **a result from a killed, skipped or probe-affected run is not a result** (it is listed as «not run», with the reason). S2 is where the whole suite, the plants and the redcase prove that nothing outside the change set moved.

## 6 · What evidence carries over, and how that is proven

**Rule.** A piece of evidence E obtained at tree T **carries** to tree T' only if all of the following hold, and the proof is a record, not an argument:

| # | Condition | How it is proven |
|---|---|---|
| 1 | **The delta touches none of E's source dependencies.** | `git diff T..T'` file set ∩ the dependency set of E (S0's table) is empty; the diff is attached |
| 2 | **The delta touches none of E's database objects.** | the catalog fingerprint difference between T and T' (built from each tree's migrations) names no object in E's two-level object closure |
| 3 | **E's own test file, manifest entry and fixtures are byte-identical.** | file hashes at T and T' |
| 4 | **The harness and runner are byte-identical** (`selftest/run.ts`, `selftest/lib*`, `selftest/suite-db*`, the helper SQL, `package-lock.json` digests, the stack digests `siap.sh` prints). | file hashes; the stack digest line |
| 5 | **E was a reliable result**: a completed run with its last line read, not killed, skipped, probe-affected or run on a contaminated database. | the run record |
| 6 | **Sharon agrees the rule for that unit** (for a security-relevant unit, the carry-over table is part of her review). | her record |

**What carries (with the proof above):** results of tests whose closure the delta does not touch; the measured static classification; walks and word reviews of pages whose files and shared dependencies the delta does not touch. **Example from today:** E7b `9197d2b2` to `2cef414a`: ten of the fifteen E7b files were byte-identical; Z-UX nevertheless re-walked because the cursor and ordering code **was** in the touch set of that evidence, which is the rule working as written.

**What never carries:** the S2 comprehensive regression on the final candidate (always runs once); anything whose closure contains a changed object; plants on changed code; application and browser evidence for a page the delta can change; anything taken in an instrumented database as proof about an uninstrumented one; and any result that was not reliable.

**Relation to the existing proof reuse.** PR #80's gate (`audit/ci/proof-reuse.mjs`) already reuses a CI proof for an **identical tree** or a merge-gate case. This proposal does **not** extend CI's reuse; it concerns local and review evidence, and any extension of what CI may reuse would be its own change with Sharon's review of the guard path.

## 7 · What this changes and does not change

**Does not change:** any required check, the preflight, Sharon's reviews, the independent-review rule, red-first, plants, the quoting rule, or what counts as a result. **Changes:** the order (cheap and certain first), the isolation of fixtures, the discipline around instrumentation, and the written proof that makes carried evidence checkable by someone else.

**Cost and benefit, as I can say them today:** for the read-access unit, S0 reduces 46 files to 20 runtime checks before any full run; row 1's failure would have been found in seconds rather than at minute 20; rows 5 and 6 would not have occurred. The template-clone spike has since been run (§9); its measured cost is small, and its limits decide where §4 applies.

## 8 · To agree, and by whom

1. The staged method and the rule «a static classifier must reproduce a ground truth and never miss» (Sharon, Chief Architect).
2. The carry-over table of §6 as the standing proof, unit by unit (Sharon).
3. ~~A one-suite clone spike~~ **done, §9**; what remains is the decision whether to adopt it for DB-only suites, with the limits stated there.
4. The local environment profile (row 3) and the function-classification static check (row 1): small units of their own, outside F/G/H, if the owner wants them.

## 9 · Spike result: clone isolation (run 14 Dec, approved decision 6; preparation only)

**Question.** Does running a suite on its own clone of a clean base isolate it from other suites, with the same results, and what does it cost? **Environment:** the local stack of `407c5eed`'s tree (PostgreSQL 17.6), database rebuilt from the 336 migrations, harness installed (5 s). Nothing in the repository, staging or production was touched; the scratch databases were dropped afterwards. All figures are single runs on this machine.

| Step | Result |
|---|---|
| Clone the live database directly (`create database … template postgres`) | **Refused** after 5 s: «source database "postgres" is being accessed by other users» (4 service sessions: storage, pg_cron, pg_net, PostgREST). Not possible while the stack is up. |
| Build a separate base: `pg_dump -Fc` (inside the database container, the host's client is version 16 against a 17.6 server) then `pg_restore --no-owner` into a new database | dump 0.5 s (7.2 MB), restore 2.0 s. **50 restore errors, all platform parts, none in `public` or `selftest`:** the `pg_cron` extension (creatable only in the `postgres` database), the `cron` schema and sequences, the vault's secrets, `alter default privileges` for platform roles, a server parameter, a `realtime` function. |
| **A fidelity trap, caught by a test** | the first restore used `--no-privileges`; the clone then **lost the table grants**, and `E7B-D06` failed with «permission denied for table `ingest_batches`». Privileges must be kept (`--no-owner` only). |
| Fidelity of the base against the primary | function count (1169), tables (153), policies (129), triggers (229), rows in key tables, migrations (336) equal; **a hash over every function definition with its ACL, over column privileges and over policy text is identical.** Relation ACLs differ in 23 relations only as «owner's privileges written out» against the default of the same meaning; no real difference (checked line by line). |
| Clone from the base | **about 100 ms**, 26 MB each, three in a row |
| A suite on a clone against the primary | `E7B-D01..D07`: 7 passed in 14 s on the clone, 7 passed in 15 s on the primary; the primary's and the base's row counts unchanged |
| **Contamination reproduced** | 19 earlier files run in sequence in one clone (258 s) left committed rows (`integrity_signals` 0 → 5, sittings 2 → 5); `fable03.sql` then failed **531 of 531**, as on the shared database. On a **fresh** clone `fable03.sql` passed **11 of 11**. The primary and the base stayed at 0 and 2. |

**Limits found (so the adoption is bounded, not assumed):**
1. **`pg_cron` is absent in a clone.** Seven test files and one helper read `cron.*` (`a1-layar`, `a1`, `a2a-c-darurat`, `b1`, `dr150b`, `e4b1-db`, helper `a2a-skala`); on a clone `A1-S03`, `A1-S08`, `A1-S09`, `A2A-C705` and `A2A-C714` failed, each with a `cron` relation missing or `show cron.log_run`; they pass on the primary. They must run on the primary (a static search for `cron.` finds them, so S0 can route them).
   **A file search is not enough to find them (found 14 Dec):** `pg_cron` is also reached **through a function body**. `fable05.sql` step `F05-T21` never names `cron.` itself; it calls `jalur_pengecualian_cacat`, whose body reads `cron.job`, so the whole phase fails on a clone although a grep of the test files finds nothing. Stage S0 therefore has to search **database function bodies as well as files**, to a fixpoint: (a) list every function whose definition mentions `cron.` (from `pg_get_functiondef` over the catalog of a database built from the tree's migrations); (b) add every function that calls one of those, and repeat until no new function is added; (c) classify every test file or phase that names any function in the set, or any `cron.` relation, as **primary-only**. The same fixpoint applies to any other thing a clone does not carry (role settings such as `statement_timeout`, extensions, application-facility objects). Until that fixpoint is built into the S0 script, a unit's S0 table must say which of the two searches (files only, or files and function bodies) it ran, and a clone result counts only after the two-order check passes on that tree.
2. **Application-facility tests are bound to the primary** and cannot use a clone (as §4 already said).
3. **Not tested:** the whole 1777-id suite on clones; parallel clones; the migration-upgrade test; whether every helper tolerates a database name other than `postgres` beyond the ~25 files run here (all of those that do not need `pg_cron` did).

**What it costs and gains, as measured:** the base is built once per tree (about 2.5 s plus the 5 s harness install); each suite then costs 0.1 s and 26 MB of disk; there was no measurable time overhead on the suite itself. It removes the failure class of row 5 (order-dependent contamination) and the shared-database resets of row 6 for DB-only suites. It does **not** remove the need for a full run on the primary for the `pg_cron` and application suites, nor for the single comprehensive regression of S2. **Adoption, if wanted, is a decision of the Chief Architect and Sharon, for DB-only suites, with the cron files routed to the primary by the static search; no gate changes.**
