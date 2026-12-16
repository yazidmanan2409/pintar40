# B · Governance and decision authority

**Owner: Bob.** This page is an index. Where it and a named record differ, the record governs. **Nothing here authorises a production deployment, migration or configuration change.**

## 1 · What is in force

| Record | What it is |
|---|---|
| `docs/completion-4.1/ACTIVE-GOVERNANCE.md` | **The active rule set** (ruling 117, in force from AR-B): who decides (§1), the owner's gates (§2), safety and evidence (§3), how we engineer (§4), product commitments (§5), scope (§6), open items and dated owner decisions (§7) |
| `docs/completion-4.1/OWNER-RULINGS-4.1.md` | Rulings 1–117. **The index is history, but each ruling's text stays binding** unless a later ruling replaces it. An omission in ACTIVE-GOVERNANCE never cancels a ruling |
| `CLAUDE.md` and `.claude/skills/` | The working rules every session loads: the «Never» list, and the release, security, verification and wording skills |
| `docs/completion-4.1/PRODUCTION-READINESS-REGISTER.md` | What must be true before any production promotion (PR-1…PR-26). The owner decides each promotion separately |

## 1a · If you are the incoming lead: what you may decide, and what you may not

A summary for orientation. **ACTIVE-GOVERNANCE §1 and §2 govern;** read them before acting. Status: summary written from the records, TO VERIFY: Bob.

**Within the authority the owner has delegated, engineering leadership may:**
- decide architecture, sequencing, placement between batches and what runs in parallel (Bob's role);
- assign work, and let any team member open pull requests for assigned 4.1 work (owner's standing instruction, 8 Dec);
- **merge routine batches to main and the staging promotion they trigger**, only when every condition in ACTIVE-GOVERNANCE §2 holds: the independent reviews passed on the exact frozen commit, CI and the journeys green from the API, a merge commit at that commit, an updated branch accounted for with no rewrite, migrations' before and after evidence taken, and the owner informed the same day. This delegation is a trial and lapses if real data ever reaches staging;
- merge routine documentation-only knowledge-base pull requests, **only with Sharon's confidentiality PASS and green CI** (owner, 1 Dec; ACTIVE-GOVERNANCE §7). This covers recording approved decisions, handovers and engineering evidence. It does **not** cover new decisions, policy changes, approval boundaries, code, workflows, `CLAUDE.md` or `.claude`;
- **standing CI rule (owner, 16 Dec):** no re-run except one, for a runner fault before any test body has run. A timeout while tests are running gets no re-run.

**Always the owner's, delegation or not:**
- anything that changes production: a deployment, migration, configuration or data change, and every **production** promotion (the staging promotion that a delegated merge triggers is delegated);
- spending, paid services and provider activation;
- adding to, removing from or reordering a release (4.1, 4.5, 5.0), and any new workstream;
- any change to `.github/workflows`, `CLAUDE.md` or `.claude` (never delegated), and the request files `.github/*-request.txt`;
- material security or integrity changes, destructive data operations, unresolved disagreements, Critical findings, and changes to authorisation boundaries;
- approval of a roadmap revision. **Approving a direction is not authority to build or release it:** build and release each need their own sequencing and, for production, the owner's separate authorisation.

**Where each authority is written (verified 16 Dec by Pete against the live records; TO VERIFY: Bob):**

| Authority | Written in |
|---|---|
| Who decides what (security, words, engineering, architecture, the owner's reserved list) | ACTIVE-GOVERNANCE §1 and §2 |
| Merge and staging delegation, with its conditions and when it lapses | ACTIVE-GOVERNANCE §2 (ruling 117) |
| The engineering lead's full command of 4.1; team members open pull requests; only the lead merges routine ones; escalate only production, spending, material scope | **the plan of record, 8 Dec 07:05Z** (the owner's standing instruction). **It is not written in ACTIVE-GOVERNANCE**, so a reader of governance alone would miss it; adding it there is a decision for the owner (see [CLOSURE-RECORD-4.1](CLOSURE-RECORD-4.1.md) §3) |
| Entry conditions and the revision discipline | the plan of record, 15 Dec 01:30Z and 04:30Z; §2b below |
| No AI or model identification in commits | ACTIVE-GOVERNANCE §3 (owner ruling, 7 Dec) |
| The «Never» list (production, merges, protections, tests, data, credentials, supply chain) | CLAUDE.md |

**Who reviews what:** security, privacy and integrity classification belong to Sharon (a FAIL blocks a merge); words, screens and accessibility to Daisy; engineering design and test design to the builder (Second Eye); architecture and sequencing to Bob. Where records conflict: [README](README.md) §4 and [INVENTORY](INVENTORY.md) §4 name the authority for each subject; a later ruling prevails over an earlier one; a delayed message never reverses a newer agreed decision; when two instructions conflict, ask. **When to escalate:** the table in ACTIVE-GOVERNANCE §1 gives, for each decision, the only conditions that justify bringing it to the owner.

**Where reviewers disagree.** A Sharon FAIL blocks a merge until it is resolved, or until the owner accepts the residual risk in writing (§1). Where a word touches confidentiality or integrity, Sharon's rule wins. A disagreement between Daisy and the builder over screen behaviour is settled by Bob. Case decisions are noted in the batch record; their reasoning lapses at batch close, but the product stays (ACTIVE-GOVERNANCE §1). TO VERIFY: Bob (his check of 16 Dec supplied these points; he marks §1a VERIFIED once they are in).

**A formal handover** is: the outgoing role reconciles its knowledge into the permanent records (RECONCILIATION), the incoming one reads its pack and passes the three-point continuity check (sources; its exact task and commit; its limits and prohibited actions) against the records, and only then is the old session retired (`docs/coordination/handover/`). Session identifiers never enter the repository.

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
- **No session retires before knowledge reconciliation** (`handover/RECONCILIATION.md`, not yet on main at `5576e3e6`, checked by Bob 15 Dec 00:21Z).
- **Acceptance belongs to the exact version released.**
- **Restricted material is never published by completing the public knowledge base.**

## 2b · Entry conditions and the revision discipline (read before you start a unit)

**These are conditions a unit must meet, not lessons.** They were adopted on 15 Dec 2026 on the owner's direction («we really need to apply lessons learned and not just jot them down as a paper exercise»). **The authoritative text is the plan of record** (`docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`, entries «15 Dec 01:30Z» and «15 Dec 04:30Z»), whose latest ACTIVE REVISIONS block decides. **The objective is to eliminate avoidable waiting and rework, not introduce additional administrative overhead** (owner, 15 Dec 04:45Z). Bob checks each gate; a step that skips one does not count. No evidence on the same sha means the step does not count. A knowledge-base pull request is never an acceptance dependency for a development unit.

| Gate | The condition | Who checks |
|---|---|---|
| **Before S2** | **One full-suite result on the exact candidate**, from whatever run produced it, quoted with its sha. If the preflight already runs the full suite on that tree, its own full-suite line is the evidence and no separate run is needed. The only rule: a candidate is not frozen on targeted tests alone. **When a unit replaces markup or wording that tests read, grep every replaced string across `selftest/` and `audit/` (the journey scripts) and fix every reader before freezing; the journeys are not part of the local suite.** | Bob accepts S2 only with that result |
| **Before opening a pull request** | The **head commit carries no «[skip ci]»**. A pull request into main needs a pull_request-event run to produce the required verdict; a head commit with that tag suppresses it, a dispatched run does not substitute, and the merge is refused. | Bob reads the head commit's message before subscribing |
| **Before any verdict** | A **freshness check** against the last ACTIVE REVISIONS block, and the verdict **pinned to «unit-rN @ sha»**. | Bob does not count an unpinned verdict |
| **At every check-in** | **No mutual waiting:** no two parties idle while each waits for the other. **A measure counts as delivered only when the builder confirms the result.** **Thirty minutes without movement triggers a look, not an interruption:** Bob checks the session state and branch activity first, leaves a specialist doing legitimate work alone, and steps in only on a real mutual wait or a lost handoff. | Bob |

**Push rule, as amended by the owner on 16 Dec (07:10Z; plan of record; ACTIVE-GOVERNANCE §4):** a builder may use the complete pull-request CI as the full-suite evidence instead of repeating the whole suite locally before push, on seven conditions. (1) Before push, the required local static checks on the exact candidate, recorded. (2) Targeted functional tests, red-first evidence, regression tests and impact analysis stay mandatory where they apply. (3) Before merge, the complete PR CI passes on the exact frozen candidate; nothing removed, weakened or bypassed. (4) Second Eye and Sharon confirm equivalent coverage; anything CI does not cover is demonstrated separately. (5) A full local run remains for investigating failures, environment-specific behaviour or a specific acceptance requirement. (6) Review, journeys, screen verification, and the merge, main and staging requirements are unchanged. (7) The infrastructure-failure, failed-test and re-run rules are unchanged. Earlier deviations are recorded as deviations, not authorised. It applies to S1 once equivalence is confirmed; until then S1 stays on the full local preflight. TO VERIFY: Bob (current wording in ACTIVE-GOVERNANCE §4).

**The revision discipline (owner, 15 Dec 01:30Z; five rules, no more):**
1. **One revision per unit**, named `<unit>-r<N>`, kept in the plan of record's ACTIVE REVISIONS block. It lists the records that make up the specification, each pinned to a branch and sha. Only Bob raises N, by appending a new block.
2. **Every assignment and every verdict is pinned** to `<unit>-r<N>` and the code sha it was made on. A verdict without both is not counted.
3. **Check freshness twice:** before starting, and again before sending a finding or approval (fetch the plan-of-record branch and read the last block). If the revision is not the current one, stop, re-read the specification, and redo only the part that changed.
4. **Supersession is explicit.** When N rises, the new block says what is superseded and what carries over; a finding, test or commit the change does not touch keeps its standing.
5. **No inherited approval.** An approval made against `rN` counts for `rN+1` only for the parts the new block lists as unchanged.

**How the team is expected to work (owner, 15 Dec ~20:50Z, as recorded in the plan of record):** think before acting: what else changes, what depends on it, have we seen this before, can a cheap check prevent an expensive one. One coordinated team. Deliver findings as soon as they exist, and make unresolved dependencies known at once. Prevention over cure. No new process layers. Bob is accountable for coordination, and every specialist for the implications of their own change.

**Messages notify; the plan of record decides.** When a message and the plan of record disagree, the plan of record wins, and the agent asks Bob.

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
