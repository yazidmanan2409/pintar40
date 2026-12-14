# Gaps: what a newcomer still cannot get from the knowledge base

**As of 14 Dec 2026, evening (main `1c3d6829`). The one gap list.** For each subject the brief names: what is **documented**, what **needs verification** (written from the records, not yet checked by the person who owns the fact; each marked «TO VERIFY: <owner>» on its page), and what **could not be established** from the records. «Owner» is who can close the item. Verification is batched by Bob between F/G/H units; no development unit waits on this list.

## 1 · By subject

| Subject | Documented (and where) | Needs verification | Could not be established |
|---|---|---|---|
| **Purpose and philosophy** | [00-WHAT-IS-PINTAR](00-WHAT-IS-PINTAR.md); [A · Product](A-product.md) (the founder's message, verbatim); the binding philosophy; the product commitments (ACTIVE-GOVERNANCE §5) | Dr Gladys's role and the retake wording in 00 (Bob, Daisy) | **Where the product's remit ends** is spread over the commitments, the rulings and the design rules; no single boundary statement exists |
| **Product and human journeys** | The twelve journeys (script by Daisy); D · Functional; H · Experience incl. the design grammar (§6) | **A current state-by-state capability table** is absent: SCOPE-REGISTER stops at 9 Nov, so current capability is read across the ledger, the plan of record and HANDOVER (Second Eye, Bob) | Business rules and exceptions **by role in one place**; a journey map of screens and recovery for J1 to J12 (Daisy) |
| **Architecture, security, integrity** | ARCHITECTURE-OVERVIEW; C; E; the 25 ADRs; [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md); [DATA-MODEL](DATA-MODEL.md) (generated from the migrations: tables and foreign keys) | C, D, E, F, G were refreshed 14 Dec from the repository and the plan of record (Second Eye, Sharon, Bob to confirm); ARCHITECTURE-OVERVIEW still carries 1 Dec counts (Second Eye). ADR one-line reasons (Second Eye) | A column-level data model and a **per-function catalogue** (the registry and migrations are the catalogue); **known technical debt as a list** (it is spread across the ledger and the plan of record); ADRs for the **4.1 decisions** (none exist) |
| **Developing and verifying** | DEV-SETUP; F · Development; the skills (`pintar-impact`, `pintar-verification`, `pintar-release-governance`); J · Lessons; CLAUDE.md | The three DEV-SETUP corrections from the 7 Dec test drive (Second Eye) | **Setup from zero run green by someone with no context** (gap 2). The cold-takeover exercise will test it |
| **Operating and recovering** | [OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md); G; JOBS-AND-SERVICES; `docs/recovery/*` | Whether the 6 Oct «NOT PASS» recovery verdict has since changed (Sharon); that page's table against the register | Four operating procedures: **access (O-1)**, **maintenance (O-2: the feature exists, the operating rule does not)**, **alerting (O-3: a GitHub-issue watch is designed and off)**, **incident response (O-4)**. Each is drafted as a PROPOSAL for the owner in [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md), not adopted. Restore of files, Auth and SMTP settings and secrets (PR-8) is not demonstrated |
| **Governance and direction** | B; ACTIVE-GOVERNANCE (§1 who decides, §2 gates); I · Roadmap incl. post-4.1 items; handover packs and the continuity check | The status of PR #57 and of production (Bob). Release-doctrine wording in I (Bob) | **How conflicting records are resolved** is stated in README §4 and INVENTORY §4 but not as one rule a newcomer finds first; the incoming lead's decision authority is now summarised in [B · Governance](B-governance.md) §1a (TO VERIFY: Bob) |
| **Current state and history** | [HANDOVER](HANDOVER.md); J · Lessons 1 to 31; the plan of record | Lessons 18 to 31 wording (Bob) | A **short «latest N entries» pointer** into the 3,400-line plan of record; the per-batch word records are on a branch, not main (Daisy, Bob) |

## 2 · Items that block the cold-takeover exercise

1. Setup from zero, run green (above).
2. The four operating gaps O-1 to O-4: drafted as proposals; they stay «could not be established» until the owner adopts them.
3. ~~«What you may decide alone»~~ Drafted in B · Governance §1a; awaits Bob's check.
4. The per-batch word records and Pete's design folder reaching main (PR #56).
5. Accuracy checks on the pages marked «TO VERIFY».

## 3 · Not a gap

F/G/H planning, the narrower head-of-department read, least privilege for learner evidence and the Paper contract are open owner decisions, not missing documentation ([HANDOVER](HANDOVER.md) §6). The restricted repository (KB-A) is approved and not yet created: restricted detail belongs there, and a public page names its class only.
