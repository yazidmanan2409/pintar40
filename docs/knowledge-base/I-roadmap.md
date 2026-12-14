# I · Roadmap and outstanding work

**Owner: Bob.** This page is an index. **"Planned" is not "built", and "on staging" is not "available to users"** (see the status words in README §3).

## 1 · Where PINTAR is going

- **Sequence:** 4.1 → 4.5 → 5.0. The comprehensive walkthrough with real users comes after 5.0 (ACTIVE-GOVERNANCE §6; rulings 71 and 72).
- **The authoritative roadmap (owner, 1 Dec):** `docs/roadmap/PINTAR-CONSOLIDATED-ROADMAP-4.0-TO-5.0-REV3.md`, **Revision 3.3** (16 Nov). It is read together with the owner decisions approved since, which prevail where they differ:
  - the rationalisation milestone (ruling 54);
  - one continuous sequence to 5.0 (ruling 71);
  - 4.5 absorbs 4.2, and 4.2 is retired (ruling 72);
  - the strategic audits: Audit 79 (rulings 79, 99, 111 and 117) and the post-4.5 audit;
  - PINTAR Support's direction (ruling 90b).
- **Proposals and open decisions inside it stay proposals and open decisions** until the owner explicitly approves them.
- **The sequence:** `docs/roadmap/MASTER-SEQUENCE-4.1-TO-5.0.md` (ruling 71) orders the work and points to the same roadmap. It authorises no implementation.
- **Proposed, not approved: Revision 3.4** (`docs/roadmap/PINTAR-ROADMAP-REV3.4-PROPOSED.md`) and the direction documents (`docs/roadmap/direction/`: continuity, Karya 5.0–6.0, Report Studio 4.5–6.0). **Their presence on main records the proposal; it is not approval** (owner, 7 Dec). Revision 3.3 governs until the owner approves 3.4. Partner and pricing details are withheld from the public versions (owner, 5 Dec).
- **Historical:** the 11 Nov roadmap (`PINTAR-ROADMAP.md`, on `claude/roadmap-45-50`) is kept as evidence of the earlier direction.
- The record of this decision is ACTIVE-GOVERNANCE §6.

## 2 · What is happening now

- **Audit 79 Part I:** the AR batches, AR-A to AR-H. AR-A to AR-D are closed on staging; AR-D2 is in build; then AR-E to AR-H.
  - Plan: `docs/post-4.1/AUDIT-79-AR79-PLAN.md`.
  - Running log: `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`.
  - Findings: `docs/post-4.1/AUDIT-79-LEDGER.md`.
- **Audit 79 Part II** is approved in principle; its scope is set after Part I closes.
- **The current state, today:** see [HANDOVER.md](HANDOVER.md).

## 3 · What waits, and on what

| Item | Waits on |
|---|---|
| Codebase rationalisation (`docs/post-4.1/RATIONALISATION-MILESTONE.md`) | After Audit 79 Part II and before substantive 4.5 work (ruling 54). **Its first deliverable is the shared component foundation and design grammar, immediately after 4.1 and before any 4.5 build: «a priority, not a backlog item» (owner, 7 Dec).** Each guarantee is verified once at its level (unit, component or browser); from 4.5 every new screen inherits them by default |
| Production promotion | The readiness register (PR-22 above all) and the owner's separate authorisation each time |
| Guest mode | Deferred (ruling 66) |
| Pilot | 10 adults first, then a classroom (rulings 55 and 57) |
| Owner decisions still open | `docs/roadmap/DECISIONS-TO-TRACK.md` and ACTIVE-GOVERNANCE §7 |
