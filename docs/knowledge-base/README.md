# PINTAR Knowledge Base: start here

**Status: DRAFT STRUCTURE (Bob, 1 Dec 2026).** Domain pages are being filled by their owners; see §4.

## What this is

This is the entry point for any engineer, human or AI, taking over or joining PINTAR development without access to earlier conversations. It is an **index pointing to authoritative records**, not a rewrite of them. Where two sources disagree, the one this index names wins, and the other is marked historical.

PINTAR belongs to its mission. It must never depend on one person, AI or provider.

## 1 · Read in this order (about 2 hours)

1. **[HANDOVER.md](HANDOVER.md):** the actual current state today. Main, staging and production versions; the active batch; what's next; blockers.
2. **[A · Product and philosophy](A-product.md):** what PINTAR is for, and why.
3. **[B · Governance](B-governance.md):** who decides what, and what needs the owner. **Nothing here authorises production changes.**
4. **[F · Development and verification](F-dev-verification.md):** set up, run, verify.
5. **[J · Lessons](J-lessons.md):** mistakes already paid for. Don't repeat them.
6. Then whichever of C, D, E, G, H and I your task touches.

## 2 · Domains

| | Domain | Owner (accuracy) |
|---|---|---|
| A | [Product vision and educational philosophy](A-product.md) | Bob, with Dr Gladys's guidance referenced |
| B | [Governance and decision authority](B-governance.md) | Bob |
| C | [System architecture](C-architecture.md) | Second Eye |
| D | [Product and functional architecture](D-functional.md) | Second Eye and Bob |
| E | [Security, privacy and evidence integrity](E-security.md) | Sharon |
| F | [Development and verification runbook](F-dev-verification.md) | Second Eye; journeys: audit builder |
| G | [Release and deployment runbook](G-release.md) | Bob and Sharon |
| H | [Design and human experience](H-experience.md) | Daisy |
| I | [Roadmap and outstanding work](I-roadmap.md) | Bob |
| J | [Engineering lessons and common causes](J-lessons.md) | Bob |

## 3 · Status words: never interchangeable

| Word | Means |
|---|---|
| **Implemented** | the code exists on a branch |
| **Verified** | CI and the journeys are green on an exact sha, read from the API |
| **Accepted** | verified, with the independent reviews (Sharon, Daisy) passed on that sha |
| **On staging** | merged to main, promoted, with AFTER evidence |
| **Available to users** | in production. Owner-gated; see G |
| **Planned** | approved and sequenced, not built |
| **Proposed** | not yet approved |
| **Deferred** | approved to wait, with a named trigger |

## 4 · Where records live today (and the gap being closed)

Many authoritative records are **not yet on main**; see [INVENTORY.md](INVENTORY.md) §1. Until they are moved:

| Branch | Holds |
|---|---|
| `claude/bob-41-master-plan` | live governance, owner rulings, the plan, the Audit 79 plan of record, ledger and common causes, the production-readiness register (docs only; its code is stale) |
| `ux-1/daisy-experience` | the word lists and Daisy's reviews |
| `claude/gracious-lamport-0m1qjr` | Sharon's review records |
| `claude/roadmap-45-50` | the approved roadmap |
| `claude/audit-79-world` | journey and audit evidence |
| `ar79/ar-c` | the AR-C build record (ARC-BUILD.md) |

**Code, migrations, CI and skills: always read `main`.**

## 5 · Keeping it useful

Update this knowledge base when a material decision, an architectural change, an accepted milestone or a handover changes what an incoming engineer needs to know. Don't update it for every commit. The domain owner keeps their page accurate.
