# HANDOVER · the current state of PINTAR

**As of 7 Dec 2026, 11:50Z (Bob).** Refreshed at every completed milestone; that is a closure condition (ACTIVE-GOVERNANCE §2 and §4, owner 7 Dec). **If this date is old, read the latest entries of the plan of record** (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`) on the working branch `claude/bob-41-master-plan`. Until the next consolidation, they are work in progress.

## 1 · Versions

| | Where | State |
|---|---|---|
| **main** | `735eb057` (PR #55; before it PR #54 `f0a03fd0`, AR-D `49399e9d`) | ci green. Code, migrations, CI and skills: always read main |
| **staging** | `pintar-staging`, migration **324** (`20270130100000`) | AR-A to AR-D and the service-account correction closed on staging. Synthetic data only |
| **production** | `pintar-prod`, migration **111** | **Untouched.** It holds no real results (aggregate count, 7 Dec). Every promotion needs the owner's separate authorisation; gate PR-22 is open |

## 2 · Active work (Audit 79 Part I)

- **Closed on staging since 1 Dec:**
  - **AR-C**, the result in force and the retake (main `2fb7a377`, staging 322);
  - **AR-D**, «Menunggu Anda», one count of every decision a person owns (main `49399e9d`, staging 323). The two-step route to «Siapa» was accepted by Bob on a measured condition.
- **Merged 7 Dec** (delegated, ACTIVE-GOVERNANCE §2):
  - **PR #54**, `npm run preflight`: one command mirrors every ci.yml job locally. Its first full run passed: 1633 tests, 12 of 12 steps.
  - **PR #55**, the service-account correction: migration 20270130100000 revokes service_role from three learner functions. Closed on staging (Sharon, 11:41Z).
- **Awaiting the owner's merge:** PR #57, the CLAUDE.md clarification that commit messages carry no AI or model identification (owner ruling, 7 Dec).
- **AR-D2**, the /pimpinan grid integrity (owner option A, 7 Dec):
  - built on `ar79/ar-d2`, migration 20270130110000. The upgrade step's first real walk passed (previous schema, then this migration; the db contract holds);
  - the rules: mixed-test cells never show a combined percentage; versions and periods are distinguishable; an unidentified topic stays unidentified; school-level figures pool across classes but never across tests; privacy suppression comes first;
  - next: the full preflight finishes, then freeze, Z-UX's walk over the deliberately mixed fixtures, Daisy, ci and journeys, Sharon FINAL, merge, and staging S8 BEFORE and AFTER.
- **Then:**
  - AR-E (ARE-K01 first), AR-F, AR-G, AR-H (`docs/post-4.1/AUDIT-79-AR79-PLAN.md`);
  - Audit 79 Part II;
  - rationalisation, whose first deliverable is the shared component foundation: «Design once. Build once. Verify once. Reuse everywhere.»;
  - then 4.5.
- **Pace:** when AR-D2 closes, economical mode until 7 Dec 22:00Z (owner).

## 3 · The team and how work moves

- **Roles and current sessions:** `docs/coordination/handover/` has one pack per role (Bob, Second Eye, Sharon, Daisy, Z-UX, Pete), a README with the standing constraints and messaging mechanics, and RECONCILIATION.md.
- **Sessions are renewed at each completed AR batch.** A new session passes the three-point continuity check:
  1. its sources;
  2. its exact task and commit;
  3. its acceptance conditions and prohibited actions.
  The outgoing session first reconciles its knowledge into the permanent records (mandatory, owner 7 Dec).
- **Each batch, in order:**
  1. the pre-settle checklist;
  2. Z-UX's independent walk on the exact remote head;
  3. Daisy;
  4. Sharon MET;
  5. «settled»;
  6. the PR, with ci and journeys once;
  7. Sharon FINAL from the API;
  8. a merge commit at the exact sha;
  9. staging AFTER and Sharon's verdict;
  10. the owner informed;
  11. **the knowledge base made current.**
- **Local evidence:** `npm run preflight` and `scripts/dev/siap.sh`. siap.sh pulls images by the lock's digest and verifies them against the lock (C2/C3).
  - Local database results from a run whose log shows «digests ok» may be cited on the pinned stack, with the log attached.
  - They never stand in for ci.

## 4 · Knowledge base and continuity

- **On main:** the domain pages A to J and the reference pages.
- **The 7 Dec consolidation brings:**
  - governance;
  - the plan of record and the ledger to 7 Dec;
  - the handover packs and RECONCILIATION;
  - Rev 3.4 PROPOSED;
  - the roadmap direction documents;
  - DEV-SETUP §9a.
- **Gap 2, setup from zero:**
  - open until a fresh session with no prior context runs DEV-SETUP from zero, green, after #54 merges;
  - this also tests whether the knowledge base alone is enough.
- **Still on branches**, to come through their owners:
  - Sharon's public review records since PR #46;
  - Daisy's current word lists and reviews (`lane-daisy`);
  - Pete's design direction (`docs/design/ux-elevate`, proposals);
  - the walk tooling and guards (`claude/audit-79-world`, through a scripts/dev PR).
- **The restricted repository (KB-A)** is approved; the owner creates it and Sharon maintains it.
- **Sol's two assessments** come once the gaps close (KB-F).

## 5 · Known faults and traps

- **CI-W54322**, the Docker port already in use: infrastructure. A job gets one re-run at most, and only when it died before any test body ran.
- **The hosting reclaims an idle sandbox** and reboots it on the next message (23 of 23 boots). siap.sh recovers. A build straight after recovery can fail once.
- **Message latency:** a sleeping session reads a message 20–40 minutes late, sometimes after its correction. Every instruction names the exact sha it applies to.
- **Baseline-count tests** (the migration count in `selftest/experience.test.ts`) move with every migration. When two PRs each add one, the second to merge updates the count.

## 6 · Waiting on the owner

See ACTIVE-GOVERNANCE §7 and `docs/roadmap/DECISIONS-TO-TRACK.md`. In short:
- production authorisation (PR-22);
- creating the restricted repository;
- approval of Roadmap Revision 3.4, which is a proposal until then;
- R-2 retention and deletion, with counsel.
