# Knowledge reconciliation before a session retires (mandatory)

> **Historical (written 7 Dec 2026), superseded by the 16–17 Dec restart notes.** Kept as a record of how the packs were first set up; for the current state of any role, read its newest restart note and the plan of record, not this pack.

**Owner direction, 7 Dec.** No session is retired until it has reconciled its accumulated PINTAR knowledge against the permanent records. Operational continuity, which the handover pack and the three-point check provide, is not knowledge preservation; this step provides that.

## What the outgoing session does

Read your own conversation memory against the permanent records and add only what is **missing**. The kinds of knowledge to look for:
- the owner's intentions, decisions and their rationale;
- architectural, educational, security and design reasoning;
- discoveries and lessons learned;
- rejected approaches, and why they were rejected;
- direct discussions with other team members that were never copied into a record;
- known weaknesses, dependencies and unresolved matters;
- essential operational and verification knowledge (how things are run and checked, local traps).

## Where it goes (no new sources of truth)

Put each item in the **existing** permanent document that owns its subject, respecting that document's authority:
- governance → ACTIVE-GOVERNANCE.md, and only by Bob;
- decisions and their evidence → AUDIT-79-PLAN-OF-RECORD.md, by Bob, from your report;
- reviews and rulings → the reviewer's own records;
- words → the KATA files;
- design → docs/design/ux-elevate;
- build notes → the batch's BUILD/DESIGN files;
- operations → scripts/dev/README.md or the walk's MENJALANKAN.md.

Where no owning document exists, say so in your report rather than inventing one.

Label every item as one of:
- **APPROVED** (cite who and when);
- **PROPOSAL**;
- **OBSERVATION**;
- **HISTORICAL REASONING**.

Do not restate what is already recorded, and do not contradict a record. Where you believe a record is wrong, report it; do not edit someone else's authority.

## What stays out

- Security weaknesses stay out of the public repository; describe them only to Sharon and Bob.
- Commercially sensitive material stays outside the repository and its history.
- No real-person data, credentials or model or AI identifiers.
- No conversation summaries or transcripts; no expansion of the handover packs.

## The report to Bob (short)

1. **Already preserved:** the documents and commits where your knowledge already lives.
2. **Recovered:** each item added, with its label, file and commit.
3. **Not recovered:** what you know existed but can no longer reconstruct (lost to context compaction or never written), and why.
4. **Discussions:** for each direct discussion with a teammate, whether its outcome is recorded and where.

Then stop. Bob reads the report, checks a sample against the commits, and only then retires the session.
