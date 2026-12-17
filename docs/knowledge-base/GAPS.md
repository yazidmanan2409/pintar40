# Gaps: what a newcomer still cannot get from the knowledge base

**As of 17 Dec 2026 (main `18cdd644b`). The one gap list.** It answers three questions: what can now be checked independently, what still needs an owner or specialist decision, and what can be carried forward with a named follow-up. «TO VERIFY: <owner>» on a page means written from the records and not yet confirmed by the person who owns the fact. Verification is batched by Bob between F/G/H units; no development unit waits on this list. Production actions always need the owner's separate authorisation.

**Measure of completion:** a newcomer can pick up the work, explain decisions, verify a change and respond safely when something goes wrong. The cold-takeover exercise ([COLD-TAKEOVER](COLD-TAKEOVER.md)) is the test; it has not yet been run.

## 1 · Independently verifiable and demonstrated

| Subject | Where | What a reader can check for themselves |
|---|---|---|
| Purpose, product, journeys | [00-WHAT-IS-PINTAR](00-WHAT-IS-PINTAR.md); [A · Product](A-product.md); D; H | Read against the product commitments (ACTIVE-GOVERNANCE §5) |
| Data model | [DATA-MODEL](DATA-MODEL.md) | Generated from the migrations (tables and foreign keys); regenerate and compare |
| Decisions and their reasons | [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md) | Each row names its source; the «Still applies while…» column says when a constraint stops applying. ADR rows were re-read from the ADR texts on 16 Dec |
| Which record wins | [README](README.md) «If two records disagree»; [B · Governance](B-governance.md) §1a | Six-point rule; table of where each authority is written |
| Setup from zero | [DEV-SETUP](DEV-SETUP.md) | Corrected 16 Dec from the 7 Dec test drive (36 steps: 28 green, 5 red, 3 not run, on `f0a03fd0`). **A fresh-reader run on the closing commit is pending** (see §3) |
| Operating and recovery | [OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md) | Who executes each native-restore step; the state of each rehearsal is read from the readiness register, not restated |
| Handover record | [CLOSURE-RECORD-4.1](CLOSURE-RECORD-4.1.md) | Prepared, **not complete**: accepted commit and evidence are filled by their owners |

## 2 · Awaiting an owner or specialist decision

| # | Item | Why it matters | Who decides | Recommendation / where |
|---|---|---|---|---|
| 1 | ~~**Live governance and plan records are not on main.**~~ Not an owner decision: the owner already decided it (KB-G, 1 Dec): main holds the latest authoritative record, and working records reach main through docs-only PRs at milestones. #56 was held outside the queue on 7 Dec and not brought back. Main's plan of record stops at 2 Dec; the branch copy runs to 16 Dec | A newcomer who reads main reads old rules until #56 merges | Bob (his lapse, by his own account) | At the break after S1 merges Bob refreshes #56 (main's copy where main is newer; current plan of record and working records added; Sharon's KB-E FINAL; own ci), then consolidates at every unit merge. Until then the README and HANDOVER pointer («live copy: branch, last-read date») stands; **a follow-up PR removes it after #56 merges** (Pete) |
| 2 | **Operating procedures O-1 to O-4** (access, maintenance, alerting, incident response) are PROPOSALS, not adopted | No one is authorised to act on them | Owner | The eight policy decisions with a recommendation each are in [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md) |
| 3 | ~~**The 8 Dec standing instruction** is written in the plan of record, not in ACTIVE-GOVERNANCE.~~ Not an owner decision: it is the recording of an approved decision. | The incoming lead's authority rests on a log entry until recorded | Bob | Recorded in ACTIVE-GOVERNANCE §2 on 16 Dec (live copy on the branch until the #56 refresh reaches main); [B · Governance §1a](B-governance.md) points to it |
| 4 | ~~**First authorised work after 4.1.**~~ Decided by the owner, 16 Dec: rationalisation first, beginning with the shared-component foundation; order in ACTIVE-GOVERNANCE §7, «Sequence after 4.1». **Part II's scope is the owner's to set after Part I closes; the owner has decided that Part II and rationalisation may run in parallel where dependencies permit (ACTIVE-GOVERNANCE §7, «Parallel where independent»); Bob brings the proposed scope and its dependencies** | Not a transfer blocker: Part II is an audit that adds assurance, and the order is written | Owner | Sets Part II's scope; Bob names any Part II work already done inside F/G/H in [CLOSURE-RECORD-4.1](CLOSURE-RECORD-4.1.md) §4 |
| 5 | **Last verified production state** | Production is owner-gated; the KB does not assert it | Bob, owner | Fill [CLOSURE-RECORD-4.1](CLOSURE-RECORD-4.1.md) §2 from the register |
| 6 | ~~**Restricted repository (KB-A)** approved, not created.~~ Created by the owner on 17 Dec; first records transferred and verified by him; Sharon confirmed the public trim (#96). Still to do: the remaining restricted terms enter it through the owner's own sign-in | Restricted detail has a home; its contents are not described here | Owner; Sharon maintains | The owner enters what is still held outside it |
| 7 | Policy and legal items inside the proposals: notification duties on an incident, retention | Counsel's judgment, not documentation | Owner, counsel | Named in the proposals' decision table |

## 3 · Carried forward, with a named owner, reason and follow-up

| Item | Owner · follow-up | Reason it can be carried |
|---|---|---|
| Cold-takeover exercise on the closing commit, including setup from zero by a reader with no context | Reader approved by the owner (own environment, synthetic data, no credentials, own scratch branch); starts after S1 merges, created by Bob; brief in [FRESH-READER-BRIEF](FRESH-READER-BRIEF.md); observer by Bob; [COLD-TAKEOVER](COLD-TAKEOVER.md); run record stays empty until then | Needs a fresh reader after S1 and the documentation merge; nothing can be shown earlier |
| Rehearsed restore, timed (proposal 8) | Owner approval, then the coordinator and custodians | Needs the owner's approval; production actions are separately authorised |
| Pages marked «TO VERIFY» (C, D, E, F, G refreshed 14 Dec; ARCHITECTURE-OVERVIEW still at 1 Dec counts) | Second Eye, Sharon, Bob; Bob batches them between units | Written from the records; a wrong line is caught by the reader, not a safety risk |
| A current capability table by role (SCOPE-REGISTER stops at 9 Nov) | Second Eye, Bob | Reconstructible from the ledger and plan of record |
| Journey map of screens and recovery for J1 to J12 | Daisy | Journeys are scripted; the map is an aid |
| Column-level data model and a per-function catalogue (the registry and migrations are the catalogue) | Second Eye, after F/G/H | The migrations and registry are the catalogue |
| Known technical debt as one list; ADRs for the 4.1 decisions | Bob | Spread across the ledger and plan of record, which are readable |
| Where the product's remit ends, in one statement | Owner and Daisy | Held by the commitments and rulings together |
| A «latest entries» pointer into the plan of record | Bob | The plan of record is searchable by date |
| The CI-W54322 port fault (root cause open) | Bob; tracked in the plan of record | Tracked as an open fault; does not change the handover |

## 3a · Gaps that genuinely prevent safe transfer

A documentation gap is not automatically a blocker, and a real operating or security gap is not closed because a document exists. These are the ones that would stop a successor acting safely; each names who closes it. Nothing here is closed by this knowledge base alone.

| # | Gap | Why it blocks | Closed by |
|---|---|---|---|
| B1 | **Operating procedures O-1 to O-4: policy adopted (owner, 16 Dec); procedures written and awaiting review; named people pending** (the stand-in and the watchers are recorded privately) | Until reviewed and the people are named, no one is authorised to act on them in practice | Sharon reviews; the owner names the people privately; then a demonstration |
| B2 | **Recovery is not demonstrated end to end** (state read from the register rows PR-6 to PR-8 and PR-18; this page does not restate it). **Stays open until the timed restore rehearsal (policy 8, approved 16 Dec), which happens before real data enters production** | A document is not a restore | Owner authorises the rehearsal; the people in the step table execute it |
| B3 | ~~**KB-A does not exist.**~~ KB-A exists (17 Dec). **Open part:** the standing recovery authorisation and the custodians' arrangements are unsigned and unrehearsed (see B1, B2); a successor can obtain the restricted index only through the owner | The restricted location is real; the content that makes recovery safe is not yet in force | Owner; Sharon | The owner signs after the custodians demonstrate the isolated restore |
| B4 | **Setup and takeover not yet shown by a fresh reader** | The claim «a newcomer can set up and verify» is untested on the closing commit | Fresh reader after S1 and the documentation merge; three outcomes recorded apart |
| B5 | **Main lags the live records until #56 merges** (temporary; mitigated by the live-copy pointer) | A reader of main reads old rules | Bob, at the refresh after S1 |
| B6 | **Closure record not complete** (accepted commit, evidence, production baseline by read-only verification) | The handover record cannot be used before its evidence exists | Bob, at formal closure |

## 4 · Wording and design records: how a newcomer reaches them

These are reached by **branch and commit**, not by path on main, because they are not yet on main. Read from the branch named; a path on main may be older or absent.

| Record | Where | Note |
|---|---|---|
| Per-batch word records (`*-KATA.md`), the forbidden-word list, the word history and refusals | `docs/coordination/ux/completion-4.1/` on Daisy's lane branches (`lane-daisy`, `lane-daisy-k1-prep`, `lane-daisy-fgh-prep`); older ones also on main | The lane branches hold the newest; main holds an earlier subset. Rules: skill `pintar-words`, [H-KOSAKATA](H-KOSAKATA.md) |
| Design grammar proposals (including the vocabulary block) | `docs/design/ux-elevate/` on `claude/hopeful-turing-43hvpr` at `d7a9366e` | Proposals only, post-4.1; not on main |
| Sharon's review records | `docs/coordination/reviews/sharon/` (163 files on main; newest on `claude/gracious-lamport-0m1qjr`) | Class named here; contents stay in the records |
| Roadmap direction, audit-79 working files, REV3.4 | Branch `claude/bob-41-master-plan` | Absent from main (checked 16 Dec); Bob confirms |

**Restricted records.** The pattern is: a public page names the class and the person who holds it, never the detail. KB-A now exists; a public page still names the class only and points to KB-A by name, never by link or content. No credential, key or real-person data is in the knowledge base.

## 5 · Not a gap

F/G/H planning, the narrower head-of-department read, least privilege for learner evidence and the Paper contract are open owner decisions, not missing documentation ([HANDOVER](HANDOVER.md) §6).
