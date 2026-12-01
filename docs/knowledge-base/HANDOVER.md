# HANDOVER · the current state of PINTAR

**As of 1 Dec 2026, 21:10Z (Bob).** Refreshed at each daily or milestone consolidation onto main. **If this date is old, read the plan of record's latest entries on the working branch** (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`). They are work in progress until the next consolidation.

## 1 · Versions

| | Where | State |
|---|---|---|
| **main** | `8d4a0bfa` (PR #48, the scanner correction; PR #45, Daisy's H pages, at `fe52bee1`) | ci green. Code, migrations, CI and skills: always read main |
| **staging** | `pintar-staging`, migration 318 (`20270128150000`) | AR-B closed on staging. Synthetic data only |
| **production** | `pintar-prod`, migration **111** | **Untouched.** Every promotion needs the owner's separate authorisation, and gate PR-22 is open |

## 2 · Active work

- **AR-C, «the result in force and the retake»** (Audit 79 Part I), on branch `ar79/ar-c` (`6dc6e8f2`, code head `79eaad1e`):
  - **rows 0 to 6 are met on code.** Row 5 (C-5 plus L-59) is green on the builder's local full run r21; it waits on Daisy's capture PASS and on Sharon's ruling on the proof for /peta;
  - **row 5b, C-R5-1 (Sharon, Medium), is required before the freeze.** For a set-aside sitting in force, the learner's own result page shows the verdict «Belum lulus» and «Baca lagi», while their list says «Tidak dapat dihitung». The learner's result reads don't consult the set-aside helper. The non-official channel is in scope too («Tidak ada hasil resmi»). It is a small migration, red first, with Daisy's words. Certificates are unaffected, and nothing is disclosed to others;
  - row 7 follows rows 5 and 5b;
  - migrations 319 and 320 have passed Sharon's review and are queued for staging, by exact sha in the plan of record;
  - the build record: `ARC-BUILD.md` on the branch.
- **Next:** the pre-settle checklist, then «settled», then the independent walk on the frozen sha, then merge and staging under ACTIVE-GOVERNANCE §2.
- **After AR-C:** AR-D to AR-H (`AUDIT-79-AR79-PLAN.md`).

## 3 · Knowledge base and continuity (owner decisions KB-A to KB-G, 1 Dec)

- **On main:** step 1a (PR #41), the consolidations (PRs #42, #43, #47), the domain pages A to J, Sharon's public review records (PR #46), Daisy's binding experience records (PR #45), and the narrowly scoped scanner correction (PR #48, KB-E ii).
- **Gap 2, test-driven setup:** every runbook step has now been run locally by the audit builder (preflight RUN GREEN; the journeys GREEN, with two local fixes recorded in DEV-SETUP §9a on `claude/audit-79-world`). What remains is the F §2 amendment and a re-run from zero.
- **Recorded in ACTIVE-GOVERNANCE (§5 and §6):** the owner's guidance principle and two research items kept for later, from Pete's assessment.
- A restricted private repository is approved. It needs the owner to create it; Sharon maintains it.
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
