# D · Product and functional architecture

**Owners: Second Eye and Bob.** This page is an index. It defines no capability and adds no rule. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration or configuration change.**

## 1 · What PINTAR does, and where that is written down

| Record | Standing |
|---|---|
| `docs/completion-4.1/SCOPE-REGISTER.md` | **Partly in force.** The capability definitions (§1, C1–C8) and the truth tables (§2) still stand, as amended by the owner's decisions of 11 Nov. **§4 (sequence), §5 (effort) and §6 (delivery dates) are superseded** by `EXECUTION-PLAN.md`, which ACTIVE-GOVERNANCE and the Audit 79 plan of record supersede in turn. The «State» column and the §7 status log are dated (9 Nov) |
| `docs/completion-4.0/acceptance/ACCOUNT-LIFECYCLE-INVENTORY.md` | Acceptance inventory from 4.0: every account state and transition |
| `docs/completion-4.0/acceptance/ACTION-CONSEQUENCE-INVENTORY.md` | Acceptance inventory from 4.0: every action and what it changes |
| `docs/completion-4.0/acceptance/REPORTING-ACCEPTANCE-MATRIX.md` | Acceptance matrix from 4.0: every report, who reads it and what it must show |
| `docs/adr/0017-studio-governance-and-surfaces.md` | **Accepted.** Studio governance and the one calm state |
| `docs/adr/0024-institution-report-configuration.md` | **Accepted.** An institution assembles its own report and defines nothing |
| `docs/coordination/design/SCHOOL-PASS-MARK-ARCHITECTURE.md` | **Ruled** (D-081, 30 Sep). The school's pass mark: per school and lesson, set by the school admin, explicit, a whole number 0–100%, with no 60% fallback for new configuration |
| `docs/coordination/design/PASS-MARK-AND-GRADE-SEMANTICS-REVIEW.md` | **Historical review** (30 Sep). Read-only: the trace that led to D-081 and the amendment of D-078 |
| `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md` | **In force**: when a certificate may be issued |

The 4.0 acceptance documents describe 4.0. Where 4.1 or Audit 79 changed a behaviour, the ruling or ledger row that changed it governs.

## 2 · The result in force

**The rule:** historical truth is preserved, and current decisions reflect the result in force. The original result, the recalculated result and the current validity are stated truthfully and separately. No CONFIRMED or BERLAKU unless the result in force passes.

| Record | Standing |
|---|---|
| `docs/completion-4.1/STANDING-PRINCIPLE-ONE-SYSTEM.md`, item 4 | **In force**: the principle |
| `docs/completion-4.1/ACTIVE-GOVERNANCE.md` §5 | **In force**: the product commitment (rulings 96 and 97; 78 K-05) |
| `docs/post-4.1/AUDIT-79-AR79-PLAN.md`, AR-A and AR-C | **In force**: one helper (`hasil_murid_id`). AR-A reads certificates through it; AR-C builds on the same helper, with no second one |
| `docs/completion-4.1/batches/verify-58/V2-RESULT-IN-FORCE.md` | **Historical finding** (22 Nov, main `706fe8c5`): the learner's and teacher's readers applied two different rules. It is the reason for the above |

**Standing today:** AR-A is on main (PR #36). AR-C is on `ar79/ar-c` and **not merged**: work in progress, not the record. Its build record is `ARC-BUILD.md` on that branch.

## 3 · Where each capability's state is recorded

Read the status words in README §3 first: implemented, verified, accepted, on staging and available to users are different claims.

| Question | Where |
|---|---|
| What a capability is meant to do | SCOPE-REGISTER §1 and §2, and the rulings that amend them (`OWNER-RULINGS-4.1.md`) |
| What is wrong with it, and what is being fixed | `docs/post-4.1/AUDIT-79-LEDGER.md` (L-nnn findings, each with its batch) |
| Which batch is doing what, and when it was decided | `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md` |
| What is true today (main, staging, production) | [HANDOVER.md](HANDOVER.md) |
| What must be true before production | `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` |

## 3a · What changed since 7 Dec (units closed on staging)

TO VERIFY: Second Eye and Daisy, for each capability description; the unit titles are from the plan of record (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`), whose dated entries govern.

| Unit | What it changed (as recorded) |
|---|---|
| **AR-D2** | A class figure on /pimpinan says which test and when it was earned; a mixed-test cell never shows a combined percentage; school-level figures pool across classes ~~but never across tests~~. **As of 22 Dec this holds for the figures AR-D2 and AR-D3 changed, by test definition only:** the cohort comparison still averages across tests, and two recorded versions of one definition are still pooled (owner, 22 Dec: to be corrected in 4.1). |
| **AR-D3** | The chapter figure across tests, as a preventive guard |
| **KC1** | The key-correction rule (a correction notifies the affected people; key corrections clear stale explanations) |
| **E2a / E2b** | The content check: a package carries a check state before it can be approved; nobody acknowledges or downgrades an ERROR |
| **E4a, E4c** | E4a: the Pustaka (library) page and the owner page (reports and their stale-press behaviour). E4c: the certificate-review queue and the «result still in force» figure. **E4d:** subject not summarised here; see the plan of record, 11 Dec |
| **E7** | A teacher can report a wrong answer key; the owner school's administrator can dismiss; the reporter's school sees the outcome |
| **E7b** | A head of department can report a wrong key within their own department, through a bounded, paged read |
| **E1, E3a, E3b, E5, E6, T1, #80** | Not summarised here: see HANDOVER §2 and the plan of record. E3b, E6 and T1 are test-only; #80 repairs the CI gate |

## 4 · Gaps (named, not filled)

- **No single current capability-state table.** SCOPE-REGISTER's «State» column stops at 9 Nov; the current state has to be read across the ledger, the plan of record and HANDOVER.
- **No single statement of the educational policy on evidence sufficiency and uncertainty** (INVENTORY §3, item 3). It is scattered across the D2 certificate spec, ADR-0006, ADR-0007, ADR-0009 and rebuild/06. A · Product already names it.
