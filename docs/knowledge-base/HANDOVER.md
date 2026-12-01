# HANDOVER · the current state of PINTAR

**As of 1 Dec 2026, 12:50Z (Bob).** Refreshed at each daily or milestone consolidation onto main. **If this date is old, read the plan of record's latest entries on the working branch** (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`). They are work in progress until the next consolidation.

## 1 · Versions

| | Where | State |
|---|---|---|
| **main** | `f807118f` (PR #41 merged) | ci on that commit: see the plan of record. Code, migrations, CI and skills: always read main |
| **staging** | `pintar-staging`, migration 318 (`20270128150000`) | AR-B closed on staging. Synthetic data only |
| **production** | `pintar-prod`, migration **111** | **Untouched.** Every promotion needs the owner's separate authorisation, and gate PR-22 is open |

## 2 · Active work

- **AR-C, «the result in force and the retake»** (Audit 79 Part I), on branch `ar79/ar-c`:
  - rows 0, 1, 2 and 6 are met;
  - row 3 is closing (the full run plus Daisy's PASS);
  - rows 5 (C-5 plus L-59) and 7 come next;
  - migrations 319 and 320 have passed Sharon's review and are queued for staging, by exact sha in the plan of record;
  - the build record is `ARC-BUILD.md` on the branch.
- **Next:** the pre-settle checklist, then «settled», then the independent walk on the frozen sha, then merge and staging under ACTIVE-GOVERNANCE §2.
- **After AR-C:** AR-D to AR-H (`AUDIT-79-AR79-PLAN.md`).

## 3 · Knowledge base and continuity (owner decisions KB-A to KB-G, 1 Dec)

- **Step 1a is merged** (PR #41, `f807118f`): governance, the plans and the knowledge-base index are on main. Next come the daily consolidations, then step 1b (Daisy's word lists and Sharon's public review records).
- A restricted private repository is approved in principle. It needs the owner to create it; Sharon maintains it.
- Sol's two independent assessments come once the knowledge base is complete.

## 4 · Waiting on the owner

See ACTIVE-GOVERNANCE §7 and `docs/roadmap/DECISIONS-TO-TRACK.md`. In short:
- production authorisation (PR-22);
- creating the restricted repository;
- the role address for the staging teacher account;
- R-2 retention and deletion, with counsel;
- the open decisions inside the authoritative roadmap (see I · Roadmap).

## 5 · Known infrastructure faults

- **CI-W54322:** in CI, the Docker port 54322 is «address already in use». It is infrastructure, not a defect: one re-run is allowed, and only when the job died before any test body ran.
- **A recycled cloud container voids a local run.** Run it again; never count a run that didn't finish.

## 6 · The team today

- **Bob:** Chief Architect; the plan, the sequence and this record.
- **Second Eye:** builder of the AR batches.
- **Sharon:** security; her verdicts bind.
- **Daisy:** words and screens; her verdicts bind.
- **The audit builder:** the independent journey walks.
- **Pete:** catalogue, handbook and website; paused.
- **Sol:** the owner's independent advisor.

**No member's conversation is the record. The repository is.**
