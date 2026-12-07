# Service-account grants on three older functions: assessment for the owner

Sharon, 2026-12-07. Read-only. Written at Bob's request after the owner (02:20Z) said this is to be assessed separately from AR-D.
Severity: Low, hardening only. Not a finding against AR-C or AR-D. No staging query by me; Bob runs any read.

## What is in the code

| Function | Grant to the service account (service_role) | Where | Called with it? |
|---|---|---|---|
| `my_cycle_state(uuid)` | Granted in the first version (20260913094000:47). The later restatement (20261010100000:567-568) revokes from public and anon and grants authenticated, but does not revoke service_role, and a replaced function keeps its earlier grants. So it very likely still holds. | migrations | No caller found |
| `session_outcome(uuid)` | Granted explicitly twice (20260913091500:253, 20261102100000:380). | migrations | No caller found |
| `daftar_pengerjaan` | Kept from its base (20270128170000:168). | migrations | No caller found |

Callers searched: `.github/workflows`, `scripts`, `audit`, `src/proxy.ts`, `src/app/api`, and `src/lib/assessment-engine`. The engine's header says the service-account client appears only under `src/app/api/`; none of those routes calls these three functions. The app calls them with the signed-in person's own client.

## Why it matters (and why it is only Low)

All three read as the person asking (`auth.uid()` inside). Under the service account `auth.uid()` is empty, so they should return nothing or refuse, not leak. The risk is a future caller that passes a service-account client and gets a quiet empty or mis-keyed answer, plus a grant nobody declared (ADR-0021 asks that every grant be declared). Same family as 322-G1 and 319-S1.

## Suggested handling (owner's choice)

1. One small migration revoking service_role on these three, with a DO assert on the grants and a plant that fails if one returns. Run the catalogue query first (Bob reads staging) so the revoke matches the live state, not my reading of the files.
2. Or leave as is and record the three as declared exceptions in the registry. I prefer 1: no caller exists, so nothing can break.
3. Not for AR-D. Keep it a separate change so AR-D stays reviewable on its own.

Could reasonably have been anticipated: yes. The default of giving the service account execute on a new function is documented, and the 20261010 restatement shows the author intended authenticated only.

---

## Addendum, 2026-12-07 ~02:55Z: the owner's two conditions, and what the correction must carry

Owner (via Bob, 02:36Z): option 1 as a separate, focused correction, if (i) the access is unnecessary and (ii) removing it preserves legitimate functionality.
(i) Unnecessary: no caller in `src` (the app calls all three with the signed-in client; the service client appears only under `src/app/api/`, and none of those routes calls them), `.github/workflows`, `scripts`, `audit`, `src/proxy.ts`, `supabase/functions` (none), or any seed. The scheduled jobs run inside the database as its owner, and other definer functions that call these run as their own owner, so neither uses the service account's grant. What I cannot see from files is a caller outside this repository; Bob's live read of the grants and, if he wishes, one look at the project's API logs for these three names under the service key settles that. Said plainly: established from the repository, not from production.
(ii) Preserved: with an authenticated-only grant every signed-in use is unchanged.
What the correction must carry (red first):
1. A migration revoking service_role on `my_cycle_state(uuid)`, `session_outcome(uuid)` and `daftar_pengerjaan(uuid, uuid)` by name, granting authenticated (already held), with a DO assert on all three.
2. Two existing tests pin the present state and must change with it, or the suite fails for the right reason: selftest/arc-c4.test.ts:222 expects `true|true|false|false` for daftar_pengerjaan (authenticated|service_role|anon|PUBLIC) and must expect `true|false|false|false`; selftest/arc-c1.test.ts's header says service_role may execute my_cycle_state and its check must follow. Search the selftest for the other two functions' grant pins before the migration is written.
3. A plant per function (a re-grant to service_role is caught), the registry rows unchanged, and the older restatements' grants read at the base head, not from this note.
4. Timing as the owner says: right after AR-D merges, as its own change with its own sha; I review it then.

---

## Review prepared for the correction, read at main 49399e9d (2026-12-07 ~08:45Z)

Bob set the order at 08:37Z: the preflight PR, then this correction (Second Eye builds), then AR-D2. Nothing is pushed yet. This section is the read I hold ready, taken from the base head, not from my earlier note. Bob's live read of staging (read-only, 08:35:41Z; his word, I query nothing) shows service_role execute TRUE, authenticated TRUE and anon FALSE on all three functions.

**The latest grants at the base head, and why service_role still holds execute:**

| Function | Latest restatement | What it does | Effect |
|---|---|---|---|
| `my_cycle_state(uuid)` | 20270128160000:147–148 | `revoke all … from public, anon; grant … to authenticated` | Leaves the 20260913094000:47 grant to service_role in place. A revoke that does not name service_role never removes it. |
| `session_outcome(uuid)` | 20270128180000:91–92 | grants `authenticated, service_role` | Its DO assert (lines 118–121) **requires** service_role execute. |
| `daftar_pengerjaan(uuid, uuid)` | 20270128190000:500–501 | grants `authenticated, service_role` | Its DO assert (lines 580–584) checks authenticated and anon only. |

**No service_role caller exists at the base head.**
- `src/lib/assessment-engine/index.ts` calls `my_cycle_state` and `session_outcome` through the injected user client. Its header says the service client is used only under `src/app/api/`, and that directory has no reference to any of the three functions.
- `scripts/diagnostics/journeys.mjs:648` and `audit/perf/l1.mjs:243` call with a user token.
- `supabase/functions` has no reference.
- Nothing under `scripts/recovery` or `audit/staging` names them.
So the revoke breaks no caller.

**What I will require of the pushed change:**
1. One migration, timestamped after the latest file at the base head. It runs `revoke execute … from service_role` on each function by full signature, keeps `authenticated` and leaves `anon` and PUBLIC without execute. It is DDL only and writes no data.
2. A DO assert per function: authenticated true; service_role, anon and PUBLIC false (PUBLIC read via `aclexplode(coalesce(proacl, acldefault('f', proowner)))`, grantee 0). A failed assert raises, so the migration fails.
3. **The function bodies are not restated** (`create or replace` is not needed; grants only). If the builder restates one anyway, it is restated from the latest definition, with the diff shown to me.
4. The old DO assert in 20270128180000 stays as it is. Migrations apply in order, so it passes when it runs and the new migration revokes after it. It is history and must not be edited. No later migration at the base head restates any of the three.
5. **Pins changed, not relaxed:**
   - `selftest/arc-c4.test.ts:222` expects exactly `true|false|false|false`.
   - The `selftest/arc-c1.test.ts` header (line 24) and ARC-C102's `siklusTipe` check add service_role false for `my_cycle_state`.
   - The manifest «proves» text for ARC-C102 and for arc-c4 (manifest.json ~4104 and ~4203) says what the test now proves.
   - A new pin for `session_outcome`. Today nothing in selftest pins its grants except the old migration's assert.
6. **A plant per function** in a rolled-back transaction: re-grant execute to service_role, then require the check to fail. Each plant must fail for the right reason, so the check cannot pass by asserting nothing.
7. The `client_rpc_registry` rows (`my_cycle_state` and `session_outcome` as LEARNER, plus `daftar_pengerjaan`'s row) are unchanged.
8. Merge conditions:
   - ci and journeys green on the frozen sha, read by me from the API.
   - On staging, after the merge: Bob's read-only AFTER on the three grants and my staging verdict.
   - Production promotion stays the owner's decision.

**Classification:** Low (no caller; least privilege). This is still a change to an authorisation boundary. The owner approved it conditionally (addendum 02:55Z), so the merge follows that approval and §2, and nothing beyond these three functions is in scope.

---

## Build read: ar79/service-role at 4175056f (2026-12-07 ~09:10Z)

Head 4175056f296c5e5bb3ed7ac13d227af1dcc7f61e (Second Eye; one commit on main 49399e9d; 6 files, +127 −7). Nothing under `.github`, CLAUDE.md or `.claude`. Read from the diff itself.

**My requirements from the prepared section, each met in code:**

1. **The migration.** `20270130100000_three_learner_reads_executable_by_authenticated_alone.sql` sorts after the latest file at the base (20270129100000). It contains only:
   - `revoke execute … from service_role, anon, public` on each function, by full signature;
   - `grant execute … to authenticated`.
   No body is restated, no data is written, and client_rpc_registry is untouched.
2. **The DO assert** loops over all three functions and raises on each of four conditions: authenticated lacks execute; service_role, anon, or PUBLIC holds it. PUBLIC is read via `aclexplode(coalesce(proacl, acldefault('f', proowner)))`, grantee 0, EXECUTE.
3. **Old migrations unedited.** 20270128180000 and its assert are untouched. The ci forward-only check enforces this.
4. **Pins changed, not relaxed:**
   - ARC-C405 expects exactly `true|false|false|false`.
   - ARC-C102's `siklusTipe` adds service_role and expects `|truefalsefalse|`.
   - The arc-c1 header and both manifest «proves» texts say what is now proven.
5. **New pins with plants.** `selftest/service-role-grants.test.ts` adds HSR-01..03, one per function; HSR-02 is the first pin on session_outcome's grants. Each test:
   - reads the four grants and requires exactly `true|false|false|false`;
   - then re-grants service_role inside `begin … rollback` and requires the same read to see `true|true|false|false`, so a read that sees nothing cannot pass;
   - then re-reads to show the rollback restored the grant.
   The tests are registered in static.test.ts, and the manifest has HSR-01..03 with `requires: ["db"]`.
6. **Registry unchanged.**

**A correction to my own reading (prepared section, row 1).** I wrote that `my_cycle_state` kept service_role because the 20260913094000 grant was never revoked. That is wrong. 20270128160000:110 **drops** the function and creates it again, so Supabase's default privileges gave service_role execute on the new function. Second Eye's migration comment says exactly this and is correct. The fix is the same either way: an explicit revoke from service_role, with the assert and HSR-01 catching any future drop-and-create.

**Not counted by me:** Second Eye's red-first run on a golden-DB clone (5 FAIL, then 5 PASS with the migration) and their preflight (7 stack-free steps PASS, db steps NOT RUN). Both are their word. The db evidence is ci on a real stack.

**Verdict: MET in code. No finding.**

**Required for my FINAL:**
- A PR at the frozen sha.
- ci green with every job run, including «selftest contract (strict, local stack)» where HSR-01..03, ARC-C102 and ARC-C405 run, and the verdict job.
- journeys green.
- Both read from the API by me.

After the merge (delegated under §2, but this is a change to an authorisation boundary already approved by the owner, 02:36Z, conditions 02:55Z):
- Bob's read-only staging AFTER on the three grants.
- My staging verdict.
Production stays the owner's.

**Note carried to AR-D2:** its restated migration(s) must sort after 20270130100000, and must not re-grant service_role on any of the three. HSR-01..03 would catch that.

---

## Delta 4175056f → 022ebac7 (2026-12-07 ~09:55Z)

PR #55's head moved to 022ebac760e53f36a69a95ec543a01c4ffad935d («the migration count moved to 324»). The delta is `selftest/experience.test.ts` only (+5 −2): the two migration-count pins move 323 → 324, with the reason in a comment. `supabase/` shows no diff, and nothing is relaxed.

Runs 47787530549 (ci) and 47787577409 (journeys) on 4175056f were cancelled, and I do not count them. My FINAL is read on 022ebac7: ci 47791661023 and journeys 47792595329. Could reasonably have been anticipated: yes (my miss; see CLASS-GRID-VERSION-RESPONSE.md, AR-D2 build read).

---

## FINAL: PR #55 on 2e5e46c0 (2026-12-07 ~10:45Z)

Frozen head 2e5e46c038033132747aa0cb6b9b16215c91d210 (PR #55, ar79/service-role into main). Its parents are 022ebac7 and main f0a03fd0: main was merged in under §2 after #54 merged, with no rewrite.

**The delta, accounted for by me:**
- sha256 of `diff(f0a03fd0, 2e5e46c0)` equals sha256 of `diff(49399e9d, 022ebac7)`: d1498086…. The change set is unchanged at 7 files.
- `diff(022ebac7, 2e5e46c0)` is exactly #54's change.
- The migration 20270130100000 has sha256 ec99ecc7373e0ab5… at 4175056f, 022ebac7 and 2e5e46c0 alike.

**Read from the API by me:**
- **ci 47795454352** (pull_request, attempt 1, head 2e5e46c0): **success**. 19 of 19 jobs succeeded, including «selftest contract (strict, local stack)», where HSR-01..03, ARC-C102 and ARC-C405 run, and the verdict job. 21 of 21 check runs on the head succeeded.
- **journeys 47795476149** (attempt 1, head 2e5e46c0): **success**, jobs A and B.
- Not counted: ci 47787530549 and journeys 47787577409 on 4175056f, and ci 47791661023 and journeys 47792595329 on 022ebac7. All four were cancelled by head moves.
- **PR #55:** open at 2e5e46c0, mergeable, state clean. The files are the migration plus six under `selftest/`; nothing under `.github/workflows`, CLAUDE.md or `.claude`.
- Daisy's PASS is in (09:48Z, per Bob).

**FINAL: #55 is MET and green on the frozen head.** It is delegated under §2 (an authorisation-boundary change the owner approved, 02:36Z, conditions 02:55Z).

**What remains before it counts as closed:**
1. Bob's staging BEFORE on the three grants, taken before the merge. It is expected to show service_role TRUE, matching his 08:35Z read.
2. After the merge, his read-only AFTER, with the expected result for each of `my_cycle_state(uuid)`, `session_outcome(uuid)` and `daftar_pengerjaan(uuid, uuid)`:
   - authenticated TRUE;
   - service_role, anon and PUBLIC FALSE.
3. Main `ci` green on the merge commit.
4. My staging verdict.

Production stays the owner's.

## Staging verdict: the sweep is CLOSED on staging (2026-12-07 ~11:40Z)

**Merge, read from the API by me:**
- PR #55 merged at 10:56:18Z. The merge commit is main 735eb05736ccce16f88bf535a36f24a909a08782, and its tree equals the frozen head 2e5e46c0 that I gave FINAL on (`git diff --quiet` is clean). The migration is unchanged (ec99ecc7…).
- **Staging workflow 47805073262** (push, 735eb057): success. Its one job, «migrations, sign-in boundary, and (on request) initialisation», succeeded.
- **Main ci 47805072913** (push, 735eb057): success. 19 of 19 jobs succeeded, including «selftest contract (strict, local stack)» (HSR-01..03) and the verdict job. 20 of 20 check runs on the merge commit succeeded.

**Bob's read-only staging reads.** These are his word, and they match the migration's own DO-assert and the green staging run that applied it:
- **BEFORE (10:56:06Z):** 323 migrations, latest 20270129100000. service_role TRUE on all three.
- **AFTER (10:58:02Z):** 324 migrations, latest 20270130100000. For each of `daftar_pengerjaan(uuid, uuid)`, `my_cycle_state(uuid)` and `session_outcome(uuid)`:
  - authenticated TRUE;
  - service_role FALSE, anon FALSE, PUBLIC FALSE. PUBLIC is read through aclexplode at grantee 0.
  - The acl is `{postgres=X/postgres, authenticated=X/postgres}`, so nothing beyond the owner and `authenticated`.

The staging run applied the migration. The migration aborts if «authenticated alone» does not hold, so a green run is itself proof of the AFTER state. Bob's read agrees with it.

**Verdict: the service-account sweep is CLOSED on staging.** All three learner reads are executable by `authenticated` alone. Production is the owner's, under his separate authorisation.
