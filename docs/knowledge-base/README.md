# PINTAR Knowledge Base: start here

**Status: IN COMPLETION. Updated 14 Dec 2026 to main `407c5eed` (Pete; accuracy checks marked TO VERIFY). The gaps are listed in [GAPS.md](GAPS.md).** Earlier status (Bob, 7 Dec 2026): All ten domain pages exist; the 7 Dec consolidation brings the working records to main. Open: gap 2 (setup from zero, re-run by a fresh session), the domain owners' AR-C and AR-D updates, and their branch records (HANDOVER §4). Then Bob declares the knowledge base complete, and **the owner assesses it independently for continuity, completeness and accuracy** (owner, 7 Dec).

## What this is

This is the entry point for any engineer, human or AI, taking over or joining PINTAR development without access to earlier conversations. It is an **index pointing to authoritative records**, not a rewrite of them. Where two sources disagree, the one this index names wins, and the other is marked historical.

PINTAR belongs to its mission. It must never depend on one person, AI or provider.

## 1 · Reading paths

**If you know nothing about PINTAR, read these four, in order (about 90 minutes):**
1. **[00-WHAT-IS-PINTAR](00-WHAT-IS-PINTAR.md):** what PINTAR is and is not, in plain language.
2. **[HANDOVER](HANDOVER.md):** what is true today: versions, active work, open decisions.
3. **[B · Governance](B-governance.md):** who decides what, and what needs the owner. **Nothing here authorises production changes.**
4. **[DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md):** the decisions behind the rules, with their reasons.

**Then follow the goal you have:**

| I need to… | Read |
|---|---|
| **Explain the product** to someone | [00-WHAT-IS-PINTAR](00-WHAT-IS-PINTAR.md); [A · Product](A-product.md); [D · Functional](D-functional.md); the twelve journeys (`docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md`); [H · Experience](H-experience.md) for the words, accessibility and design grammar |
| **Understand the system and why it is safe** | [ARCHITECTURE-OVERVIEW](ARCHITECTURE-OVERVIEW.md); [C · Architecture](C-architecture.md); [E · Security](E-security.md); [EDUCATIONAL-EVIDENCE-POLICY](EDUCATIONAL-EVIDENCE-POLICY.md); [DECISIONS-AND-REASONS](DECISIONS-AND-REASONS.md) |
| **Set up an isolated environment and verify a change** | [DEV-SETUP](DEV-SETUP.md) (from an empty workspace); [F · Development](F-dev-verification.md); the skills `pintar-impact` and `pintar-verification` (`.claude/skills/`); [J · Lessons](J-lessons.md) |
| **Trace a real user journey** | A journey in `AUDIT-79-SKRIP-PERJALANAN.md`, then the screen in `src/app/`, the server action, the RPC in `supabase/migrations/` (use the `pintar-impact` skill) |
| **Operate or recover PINTAR** | [OPERATIONS-AND-RECOVERY](OPERATIONS-AND-RECOVERY.md) (and the four unadopted proposals in [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md)); [G · Release](G-release.md); [JOBS-AND-SERVICES](JOBS-AND-SERVICES.md) |
| **Lead the work, and know what you may decide** | [B · Governance](B-governance.md); `docs/completion-4.1/ACTIVE-GOVERNANCE.md` (§1 who decides; §2 the owner's gates); [I · Roadmap](I-roadmap.md); how a handover works: `docs/coordination/handover/` |
| **Find what is missing** | [GAPS](GAPS.md) |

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
| — | [Operating and recovering PINTAR](OPERATIONS-AND-RECOVERY.md) | Bob and Sharon |

### Reference pages (cross-domain)

- [00-WHAT-IS-PINTAR.md](00-WHAT-IS-PINTAR.md): the plain-language opening.
- [DECISIONS-AND-REASONS.md](DECISIONS-AND-REASONS.md): decisions with their reasons and rejected alternatives.
- [DATA-MODEL.md](DATA-MODEL.md): tables and foreign keys, generated from the migrations.
- [PROPOSALS-OPERATIONS.md](PROPOSALS-OPERATIONS.md): four operating procedures as PROPOSALS for the owner (not adopted).
- [GAPS.md](GAPS.md): what is documented, what needs verification, what could not be established.
- [ARCHITECTURE-OVERVIEW.md](ARCHITECTURE-OVERVIEW.md): orientation to main as it stands.
- [EDUCATIONAL-EVIDENCE-POLICY.md](EDUCATIONAL-EVIDENCE-POLICY.md): when evidence is enough, and the three outcomes.
- [JOBS-AND-SERVICES.md](JOBS-AND-SERVICES.md): scheduled jobs (including which are switched off) and external services.
- [history/](history/): records of how PINTAR came to be, such as the brief that began 4.0.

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

## 4 · Where records live

**Main is the authoritative location for maintained knowledge** and holds **the latest authoritative record**. Working records (the plan of record, the ledger, governance edits) are written during the day on the working branch, and reach main daily or at a milestone through a docs-only pull request (owner, 1 Dec). **Anything on a working branch and not yet on main is work in progress**, not the authoritative record. Governance, the plans, the Audit 79 plan of record, ledger and common causes, the production-readiness register and the roadmap documents are under `docs/completion-4.1/`, `docs/post-4.1/` and `docs/roadmap/`. Change them only through a docs-only pull request to main.

`claude/bob-41-master-plan` is **historical**: its commit history is the original decision record (who changed what, when). It is kept, not deleted. Its code is stale; never read code from it.

Still on branches, to be brought to main in step 1b once each owner confirms what is authoritative and public:

| Branch | Holds |
|---|---|
| `ux-1/daisy-experience` | the word lists and Daisy's reviews |
| `claude/gracious-lamport-0m1qjr` | Sharon's review records (some restricted by her rule; those stay off the public repository) |
| `claude/roadmap-45-50` | the 11 Nov roadmap, PINTAR-ROADMAP.md: **historical evidence** (the authoritative roadmap is Revision 3.3, see I · Roadmap) |
| `claude/audit-79-world` | journey and audit evidence |
| `ar79/ar-c` | the AR-C build record (ARC-BUILD.md), until AR-C merges |

**Code, migrations, CI and skills: always read `main`.**

### Reading a document's standing

A file being on main does not make it approved. Each document's own header says what it is. Read it with these rules:

- **In force:** `ACTIVE-GOVERNANCE.md` (the current rule set), `OWNER-RULINGS-4.1.md` (rulings, newest wins), the Audit 79 plan of record, ledger and AR79 plan, `PRODUCTION-READINESS-REGISTER.md`, `D2-CERTIFICATE-CONDITIONS-SPEC.md`, `STANDING-PRINCIPLE-ONE-SYSTEM.md`.
- **Historical record:** dated `STATUS-*`, `OWNER-RETURN-*`, `POST-REVIEW-*`, the batch and promotion evidence (`batches/**`, `*-evidence/`, `rehearsal/`), and `THE-PLAN.md` with its addendum and the `PLAN-*` files, which ACTIVE-GOVERNANCE and the plan of record supersede where they differ.
- **Proposal or assessment, not a decision:** `*-PROPOSAL.md`, `*-ASSESSMENT.md`, `E-*` and `C3*` provider work. The decision, if any, is the ruling that cites it.
- **Not authorisation:** nothing here authorises a production deployment, migration or configuration change. That needs the owner's separate authorisation every time.
- **Two distinctions the owner requires (7 Dec):**
  - **Completing the public knowledge base does not authorise publishing restricted material.** Restricted items (security weaknesses, production protection items, commercial and partner details, anything Sharon restricts) stay in the restricted location (KB-A). A public page names their class only. Sharon reviews confidentiality before every consolidation reaches main.
  - **A roadmap record on main is not an approval.** `PINTAR-ROADMAP-REV3.4-PROPOSED.md` and `docs/roadmap/direction/*` are **proposals**. Revision 3.3, with the later rulings, stays authoritative until the owner explicitly approves 3.4.

## 5 · Keeping it current

**A permanent responsibility, across every future version (owner, 7 Dec): «PINTAR must never depend on the memory of any individual, agent or provider.»** Knowledge-base currency is a **milestone closure condition** (ACTIVE-GOVERNANCE §2 and §4):
- **At every completed milestone,** the affected domains and HANDOVER are updated, and the working records reach main by a docs-only PR. Sharon reviews it for confidentiality first.
- **Significant decisions are recorded with their rationale when they are made,** in the plan of record (decisions) or ACTIVE-GOVERNANCE (rules).
- **Approved, proposed and historical stay distinct:** every item is labelled APPROVED (who, when), PROPOSAL, OBSERVATION or HISTORICAL REASONING.
- **Before a session retires,** it reconciles its knowledge into these records (`docs/coordination/handover/RECONCILIATION.md`).

**After every PINTAR version or major accepted milestone, and before the next development phase**, this knowledge base is brought up to date with the actual accepted architecture, capabilities, educational policies, engineering lessons, outstanding work and environment state. This is part of normal version closure, not an extra process (owner, 1 Dec; ACTIVE-GOVERNANCE §4).

- **Update the existing authoritative record; never duplicate it.** These pages point to records; they don't copy them.
- **Between milestones:** the daily or milestone consolidation brings working records to main. HANDOVER is refreshed in each one.
- **Each domain owner keeps their page accurate** (§2). Bob checks at each closure that no page contradicts main.
