# B · Governance and decision authority

**Owner: Bob.** This page is an index. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration or configuration change.**

## 1 · What is in force

| Record | What it is |
|---|---|
| `docs/completion-4.1/ACTIVE-GOVERNANCE.md` | **The active rule set** (ruling 117, in force from AR-B): who decides (§1), the owner's gates (§2), safety and evidence (§3), how we engineer (§4), product commitments (§5), scope (§6), open items and dated owner decisions (§7) |
| `docs/completion-4.1/OWNER-RULINGS-4.1.md` | Rulings 1–117. **The index is history, but each ruling's text stays binding** unless a later ruling replaces it. An omission in ACTIVE-GOVERNANCE never cancels a ruling |
| `CLAUDE.md` and `.claude/skills/` | The working rules every session loads: the «Never» list, and the release, security, verification and wording skills |
| `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` | What must be true before any production promotion (PR-1…PR-26). The owner decides each promotion separately |

## 2 · Who decides

- **The owner:** production, spending and scope, without exception. Also any change to `CLAUDE.md`, `.claude` or `.github/workflows`; material security or integrity changes; destructive data operations; unresolved disagreements; Critical findings; authorisation boundaries. He enters every credential himself.
- **Delegated (trial, ruling 117):** routine batch merges and staging promotions, **only under every condition in ACTIVE-GOVERNANCE §2**. The owner is informed afterwards.
- **Independent reviews bind:**
  - **Sharon (security):** a FAIL blocks a merge until it is resolved, or until the owner accepts the residual risk in writing.
  - **Daisy (words and screens):** her PASS is required for anything a person sees.
- **Bob (Chief Architect):** sequences the work, settles placements, sends «settled» when a batch is ready for acceptance, and keeps this record.

## 2a · Continuity rules (owner, 7 Dec)

- **Knowledge-base currency closes every milestone** (ACTIVE-GOVERNANCE §2 and §4). Decisions are recorded with their rationale when made; approved, proposed and historical items stay labelled and distinct.
- **Sessions are renewed at each completed batch,** with role packs in `docs/coordination/handover/` and the three-point continuity check. A handover transfers responsibility; it does not reproduce conversation history.
- **No session retires before knowledge reconciliation** (`handover/RECONCILIATION.md`).
- **Acceptance belongs to the exact version released.**
- **Restricted material is never published by completing the public knowledge base.**

## 3 · Historical decision registers (read for history, not for current rules)

| Register | Standing |
|---|---|
| `docs/coordination/DECISIONS.md` (D-nnn) | Historical, from 3.x and 4.0. Superseded where 4.1 rulings or ACTIVE-GOVERNANCE differ |
| `docs/recovery/*` (the 4.0 charter and recovery board) | Historical |
| `docs/completion-4.1/OWNER-DECISIONS-2026-11-11.md`, `EXECUTION-PLAN.md`, `THE-PLAN.md` and its addendum, `PLAN-*` | Historical plans. ACTIVE-GOVERNANCE and the Audit 79 plan of record supersede them where they differ |
| `claude/bob-41-master-plan` (branch) | The original working branch. **Its commit history is the decision record:** who changed what, and when. It is kept, not deleted |

## 4 · Where to find a decision quickly

1. Search `ACTIVE-GOVERNANCE.md` first, then `OWNER-RULINGS-4.1.md` by ruling number.
2. For Audit 79 work, look in the plan of record (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`), which logs each decision with its time and commit.
3. For a security verdict, look in Sharon's review index (see E · Security).
