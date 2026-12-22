# I · Roadmap and outstanding work

**Owner: Bob.** This page is an index. **"Planned" is not "built", and "on staging" is not "available to users"** (see the status words in README §3).

## 1 · Where PINTAR is going

- **Sequence:** 4.1 → 4.5 → 5.0. The comprehensive walkthrough with real users comes after 5.0 (ACTIVE-GOVERNANCE §6; rulings 71 and 72).
- **4.5’s richer comparative analytics** come later and are bound by the [three educational decisions of 22 December](DECISIONS-AND-REASONS.md#comparable-versions-before-and-after-teaching-equal-weight-of-learners-owner-22-dec-2026): they are not permission to combine versions, to merge before and after teaching, or to show an average as overall mastery.
- **The authoritative roadmap (owner, 1 Dec):** `docs/roadmap/PINTAR-CONSOLIDATED-ROADMAP-4.0-TO-5.0-REV3.md`, **Revision 3.3** (16 Nov). It is read together with the owner decisions approved since, which prevail where they differ:
  - the rationalisation milestone (ruling 54);
  - one continuous sequence to 5.0 (ruling 71);
  - 4.5 absorbs 4.2, and 4.2 is retired (ruling 72);
  - the strategic audits: Audit 79 (rulings 79, 99, 111 and 117) and the post-4.5 audit;
  - PINTAR Support's direction (ruling 90b).
- **Proposals and open decisions inside it stay proposals and open decisions** until the owner explicitly approves them.
- **The sequence:** `docs/roadmap/MASTER-SEQUENCE-4.1-TO-5.0.md` (ruling 71) orders the work and points to the same roadmap. It authorises no implementation.
- **Proposed, not approved: Revision 3.4** (`docs/roadmap/PINTAR-ROADMAP-REV3.4-PROPOSED.md`) and the direction documents (`docs/roadmap/direction/`: continuity, Karya 5.0–6.0, Report Studio 4.5–6.0). **At main `407c5eed` these files are not on main** (they are on the consolidation branch, in PR #56 or later; TO VERIFY: Bob). The sentence below about their presence on main applies once they are. **Their presence on main records the proposal; it is not approval** (owner, 7 Dec). Revision 3.3 governs until the owner approves 3.4. Partner and pricing details are withheld from the public versions (owner, 5 Dec).
- **Historical:** the 11 Nov roadmap (`PINTAR-ROADMAP.md`, on `claude/roadmap-45-50`) is kept as evidence of the earlier direction.
- The record of this decision is ACTIVE-GOVERNANCE §6.

## 2 · What is happening now (14 Dec 2026)

- **Audit 79 Part I, the AR batches:** AR-A to AR-E are closed. **What remains of 4.1 is AR-F, AR-G and AR-H as restructured, 19 units in the owner's count of 17 Dec (18 done), merged strictly in order:** P1 → W1 → F1 → H1 → K1 → M1 → S1 → S2a → L2 → the guard unit → D1 → D2 → unit 19 (start-ownership database tests, approved 17 Dec; tests only, merged 18 Dec) → S2b → S3a → S3b (all merged) → S4, the last unit of 4.1. Decisions 1 to 8 were approved on 14 Dec; 9 to 11 stay deferred.
  - **Post-4.1 list (owner, 17 Dec; neutral wording, held in the plan of record):** move one contact address from application source into configuration; security hardening items referred to the security review (held by message, not listed); recovery refinement (the code-read recovery data files and the three runbook-linked documents, without weakening existing verification); the school administrator's printed menu shows no rows; two inline links below the touch-target size; the transfer-requests row on the decision card; an inventory of database functions callable by signed-in users, each with its ownership rule and an executed refusal test, checked by CI against the grants (owner, 17 Dec); D1 notes (a momentary chevron shift while a link is pending; three review markers not yet in the annotation scan). **Owner workflow request (later):** three CI steps: the red-case count, the journeys floor, the database and plants runners. No unit opens before Sharon's review of it. **Added 21 and 22 Dec (owner):** name the reason for a refused «Mulai» that shows one neutral line (considered during rationalisation; needs a database change); professional-learning participant wording that is purely terminology; ~~whether participants get additional attempts, with the educational policy.~~ the professional-learning assessment policy, approved and not built ([EDUCATIONAL-EVIDENCE-POLICY §6](EDUCATIONAL-EVIDENCE-POLICY.md)); a consistent authorship and attribution policy that preserves accurate provenance and commit verification. PINTAR does not record whether an institution is a school or higher education, so its words cannot yet differ by it. Guidance from Dr Gladys, through the owner: schools use «Tujuan Pembelajaran»; higher education uses «Kompetensi» and «Capaian Pembelajaran Lulusan (CPL)». The owner's rule with it: a single learning objective is never labelled CPL unless the data really is a graduate learning outcome. The exact higher-education headings are not decided; they are asked when PINTAR records the type of institution. For S4 the heading «Capaian Pembelajaran» is final and is not reopened. Handbook (owner, 22 Dec): work on the user handbook resumes after 4.1 is formally accepted, as its own documentation assignment (Pete); its first step is a status report for the owner's review; it must not delay closure. The earlier drafts are under `docs/handbook/` on the branch `claude/design-final` and are not on main; the branch clean-up at closure must keep that branch. A staff settings page repeats the subject beside a course title that already names it (`konfigurasi/page.tsx:1087`). On the teacher's class page at phone width, a material's title and its status run together. `tindakan.lihat_topik` names a heading that is not drawn when only the overall figure shows.
  - Plan: `docs/post-4.1/AUDIT-79-AR79-PLAN.md`.
  - Running log: `docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md`.
  - Findings: `docs/post-4.1/AUDIT-79-LEDGER.md`.
- **Audit 79 Part II** is approved in principle; its scope is set after Part I closes. **Part II and rationalisation may run in parallel where dependencies permit** (owner, 16 Dec; ACTIVE-GOVERNANCE §7, «Parallel where independent»).
- **The current state, today:** see [HANDOVER.md](HANDOVER.md).

## 2a · Recorded for after 4.1 (PROPOSALS and owner directions; none is built)

Revision 3.3 is **not amended** by this list. Each item is recorded in the plan of record under the date shown, and each enters the roadmap only when the owner reconciles it.

| Item | Standing | Where |
|---|---|---|
| **Rationalisation: shared component foundation and design grammar** | APPROVED priority (owner, 7 Dec): first deliverable, before any 4.5 build. The grammar pages are PROPOSALS (`docs/design/ux-elevate`) | Plan of record 7 Dec 06:30Z **Order set in ACTIVE-GOVERNANCE §7, «Sequence after 4.1» (reconciled 16 Dec).** |
| **Rationalisation: engineering resilience and verification efficiency** | Owner direction (14 Dec). Principle: an optimisation must never become a single point of failure; degraded operation may be slower but must stay correct and secure. Scope: the failures actually met in 4.1 (container restarts during verification, shared fixtures contaminating tests, missing environment variables, late findings that forced extra preflights, late function-classification omissions, external API dependencies blocking CI), their root causes and preventive measures. **A focused examination, not a broad audit.** Measures: fewer repeated preflights and infrastructure interruptions, less rework, shorter acceptance cycles | Plan of record 14 Dec **Order set in ACTIVE-GOVERNANCE §7, «Sequence after 4.1» (reconciled 16 Dec).** |
| **Test isolation** (deterministic fixture isolation, a pre-run reset built into the harness) | Owner note (11 Dec); a rationalisation candidate, not AR-E | Plan of record 11 Dec 03:00Z, 14 Dec lessons **Order set in ACTIVE-GOVERNANCE §7, «Sequence after 4.1» (reconciled 16 Dec).** |
| **Administered-form reproducibility** | Owner, 13 Dec: the future architectural objective is complete reproducibility of the exact administered question and answer-option mapping, not only the shuffle setting. The optional hardening is **parked** with PINTAR Paper and Post-Assessment Mode. **No randomisation migration in 4.1.** The interim F1–F4 findings are recorded as missing proofs, resolved by test-only additions during F/G/H | Plan of record 13 Dec |
| **The Paper contract** (PINTAR Paper, Post-Assessment Mode, discussion sheets) | Review-only recommendation requested 13 Dec; the integrated recommendation was approved in principle with ten refinements (14 Dec), for future roadmap reconciliation. Recorded outside the repository as a private review page. **No implementation, repository, infrastructure or roadmap change is authorised** | Plan of record 13 and 14 Dec |
| **Release doctrine** | Recorded for the roadmap, changing no approved scope: 4.1 → engineering rationalisation → 4.5 → 4.8 → 5.0 → Beta 1 → Beta 2 → Release Candidate → Public Release. Beta 1 only when all approved 5.0 functionality is implemented and verified; educational acceptance rests on the educational adviser walking the complete platform. TO VERIFY: Bob (exact wording; entry under 13 Dec, 12 Dec 24:00 area) | Plan of record, December |
| **Narrower heads-of-department read; least privilege for learner evidence** | Owner decision on scope and placement pending. The 14 Dec direction asks for an authority review of `presented_items` and `responses` early in F/G/H. Not rationalisation by default | Plan of record 14 Dec 03:35Z, 08:15Z, 08:45Z |
| **Design refinement as one batch** (PINTAR design language) | Owner, 2 Dec: after 4.1. Product screens keep the current look until then | ACTIVE-GOVERNANCE §7 |

## 3 · What waits, and on what

| Item | Waits on |
|---|---|
| Codebase rationalisation (`docs/post-4.1/RATIONALISATION-MILESTONE.md`) | **Order: ACTIVE-GOVERNANCE §7, «Sequence after 4.1» (16 Dec): 4.1-closure assurance, Audit 79 Part II (preserved; scope set by the owner after Part I), rationalisation as the first development priority, substantive 4.5.** Older wording («after Part II, before substantive 4.5», ruling 54) is read through it. **Its first deliverable is the shared component foundation and design grammar, immediately after 4.1 and before any 4.5 build: «a priority, not a backlog item» (owner, 7 Dec).** Each guarantee is verified once at its level (unit, component or browser); from 4.5 every new screen inherits them by default |
| Production promotion | The readiness register (PR-22 above all) and the owner's separate authorisation each time |
| Guest mode | Deferred (ruling 66) |
| Pilot | 10 adults first, then a classroom (rulings 55 and 57) |
| Owner decisions still open | `docs/roadmap/DECISIONS-TO-TRACK.md` and ACTIVE-GOVERNANCE §7 |
