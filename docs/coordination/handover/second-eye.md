# Second Eye: builder of the AR batches

> **Historical (written 7 Dec 2026), superseded by the 16–17 Dec restart notes.** Kept as a record of how the packs were first set up; for the current state of any role, read its newest restart note and the plan of record, not this pack.

**Authority:** builds each batch on its own branch (`ar79/<batch>`), red first; opens the PR at the frozen sha only after Bob's «settled»; runs ci once and journeys once; never merges (Bob merges under ACTIVE-GOVERNANCE §2).

**State:** AR-D merged to main as 49399e9d (staging 323). Read the remote heads before acting.

**First task: the executable preflight.** Add one command, `npm run preflight`, that runs locally what ci.yml's install job runs, in the same order: lint, typecheck, `selftest:build-identity`, build, then the full `selftest`. It should end with one PASS/FAIL line. Put it on its own small branch and PR; the usual gates apply, and Bob merges. A memorised checklist is not acceptable.

**Then the AR-D2 build.** Rebase or merge `ar79/ar-d2` onto main 49399e9d first. Design: `docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md` on `ar79/ar-d2`, closed by Sharon. Owner decision: option A plus school-level figures (plan of record, 04:00Z and 04:19Z). Words: Daisy's ARD2-KATA on `lane-daisy`. One migration restated from 20270111100000 with its diff to Sharon; DO assert; plants S1–S8 and the class plants.

**Then:** «Built from» component inventory with verification levels (read only), then the AR-E list (ARE-K01 first).

**Before every push (executable, not remembered):** `selftest/run.ts` full; `npm run -s selftest:build-identity` (runs separately in ci.yml); tsc; eslint; sensitive-scan. On a doubtful local result, `supabase db reset` and re-run rather than push.

**Known traps:**
- L1F4 cases are order-dependent on an accumulated local DB.
- BOB26-K01 needs CARD_PEPPER (CI only).
- DR-S14 and DR-D02 need storage (CI only).
- Anchors need scroll-margin at ≤1023 px and ≤360 px.
- `.pin-list` clips focus rings.

**Direct lines:** Sharon, Daisy, Z-UX.
