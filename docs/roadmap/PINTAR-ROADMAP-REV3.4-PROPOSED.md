# PINTAR roadmap · Revision 3.4 (PROPOSED) · 4.1 → 4.5 → 4.8 → 5.0 → 5.5 → 6.0

| Field | Record |
|---|---|
| Status | **Proposal for the owner's approval. It does not replace Revision 3.3 until approved.** Prepared by Bob (6 Dec 2026) under the owner's direction of the same day. No development, 4.1 change, implementation, expenditure or production change is authorised. |
| Sources | Revision 3.3 (16 Nov) with the amendments approved since (rulings 54, 66–68, 71, 72, 79, 90b, 99, 111, 117 and the post-4.5 audit; `ACTIVE-GOVERNANCE.md` §6). `PLANNING-AUDIT-4.2-4.5-5.0.md` (item identifiers). `MASTER-SEQUENCE-4.1-TO-5.0.md`. The Audit 79 ledger (rows bound to 4.5). The three direction proposals in `docs/roadmap/direction/` (Report Studio Rev 3.0; PINTAR Karya Rev 7, public version; PINTAR Continuity). The owner's design-language decisions (2 Dec). |
| What changes | The release sequence, the version sections for 4.5, 5.0 and the beyond-5.0 horizon, the new 4.8, 5.5 and 6.0 sections, the disposition table, the decisions table and Appendix A's version column. |
| What does not change | 4.0 and 4.1 (approved scope, THE PLAN and its rulings); the shared records, rules and time; the release acceptance principles; the post-4.1 rationalisation standard; the lasting principles of ruling 79 (master sequence §2c). These carry over from 3.3 word for word. |
| Draft history | **Draft 1** (6 Dec): Bob's proposal. **Draft 2** (6 Dec): it incorporates the owner's and Sol's directions on D34-1 to D34-14 and their refinements: educator safeguards (§2.2), interim educator reviews (§2.1), 4.8's two streams (§3.8), long-lead work (§4.1), the audit emphasis (§2.1) and the estimate's standing (§6). **Those directions shape the proposal; they are not implementation authorisation or final approval of Revision 3.4.** |
| Not decided here | Revision 3.4 as a whole stays a proposal until the owner's final approval. Nothing proposed here becomes approved by being written down. |
| Kept out | Commercially sensitive partner and pricing material is not in this repository. |

**Legend.**
- **Approved:** approved scope or direction under 3.3 and later rulings.
- **New proposal:** from the 5–6 Dec direction documents.
- **Research:** a direction with no commitment.
- **Deferred:** moved out with a recorded decision.
- **Excluded:** explicitly out of the horizon.
- **Open:** version or policy not decided.
- **Moves:** a change of version that this revision proposes.

---

## 1 · Summary and recommendation

**Same destination, smaller steps.**
- **4.5 Understand** keeps what later versions stand on:
  - the operational foundation (the former 4.2);
  - measurement before interpretation;
  - Quiet Intelligence;
  - explainable history;
  - one governed information registry, with standard reports built from reusable blocks;
  - verified educator roles and teaching levels.
- **4.8 Create and Connect** (internal, not a launch) builds the shared platform capabilities:
  - the refined design language;
  - PINTAR Continuity;
  - one creation grammar, with Content Studio and Report Studio composition;
  - the contribution foundation inside one school;
  - governed learning journeys;
  - PINTAR Support;
  - the remaining sign-in work.
- **5.0 Act and Contribute** completes and integrates:
  - educator growth, interventions and institution-level improvement;
  - PINTAR Karya beyond the school;
  - Guest Mode;
  - whole-platform integration;
  - the comprehensive walkthrough.
- **5.5** activates commerce and rewards behind their own gates.
- **6.0** is a research-led contextual-intelligence release, with no commitment to new infrastructure.

**What genuinely lightens each milestone:**
1. **Five items leave 4.5:**
   - Guest Mode;
   - WhatsApp sign-in;
   - adaptive staff checks;
   - PINTAR Support;
   - formal evaluation, unless R-1 is decided in time.
2. **Five pieces of 5.0 move forward to 4.8:**
   - governed journeys;
   - Report Studio composition;
   - the contribution lifecycle;
   - the creation grammar;
   - Continuity.

   5.0 then integrates rather than invents.
3. **The design grammar is defined once, early.** It is written in the post-4.1 window and applied to 4.5's new report surfaces. That way 4.5's reports aren't built twice, and 4.8 applies the same grammar product-wide.

**What it does not do.** The three new proposals add real scope. Spreading it across three milestones lowers the risk and size of each step. It does **not** reduce the total. The timeline grows (§6).

---

## 2 · Release sequence and gates

```
4.1 ─► Audit 79 Part I ─► rectification + verification ─► Audit 79 Part II ─► its rectification + closure
    ─► Rationalisation & efficiency (ruling 54) ─► owner approval
4.5 UNDERSTAND   planning gate ─► OF gate (former 4.2) ─► intelligence + registry + standard reports ─► 4.5 CLOSE
                 ─► POST-4.5 AUDIT (focused: foundation resilience)
4.8 CREATE & CONNECT  planning gate ─► design language ─► Continuity A ─► creation grammar + Report Studio compose
                 ─► contribution foundation (one school) ─► governed journeys ─► Support ─► 4.8 CLOSE (incl. human-experience review)
5.0 ACT & CONTRIBUTE  planning gate ─► growth + interventions + institution level ─► Karya beyond the school ─► Guest Mode
                 ─► WHOLE-PLATFORM INTEGRATION VERIFICATION ─► production readiness ─► COMPREHENSIVE WALKTHROUGH (owner, Dr Gladys)
5.5 REWARD & MONETISE  each capability activates separately, behind its legal, financial, safeguarding and partner gate
6.0 ANTICIPATE & ASSIST  research → evidence of need → bounded build
```

**Unchanged before 4.5:** the owner's six steps (Audit 79 Part I → rectification → Part II → closure → rationalisation → approval).

### 2.1 Gates (proposed)

Every milestone closes with:
- technical verification;
- independent review (Sharon for security and integrity, Daisy for words and journeys, Second Eye's evidence);
- human journey verification at 1280, 390 and 320 px, by keyboard and with a screen reader;
- accepted evidence of completion;
- an updated knowledge base and **continuity record** (handover, state of every open item, what the next milestone inherits);
- the status of the production-readiness register and the long-lead items (§4.1), so production readiness advances with development.

| Gate | Emphasis (owner, 6 Dec) | What it proves | Why not more, or less |
|---|---|---|---|
| **4.5 OF gate** (inside 4.5) | Engineering | The former 4.2 items are built and reviewed, their journeys pass, cross-feature regressions are green | Unchanged from the master sequence §2a; dependent intelligence is accepted only after it |
| **4.5 closure** | **Technical, educational and evidence integrity** | Measurement reproduced against append-only evidence (RD-4 first); insufficient-evidence outcomes proven; traceability from evidence to the teacher's explanation; standard reports agree with the registry; history reconstruction; **the 4.5 educator protections (§2.2) in force** | As in 3.3's definition of done, plus the registry, report agreement and protections |
| **Interim educator review 1** (end of 4.5) | Educational usefulness | Educators judge: is the evidence understood correctly, is Quiet Intelligence useful, are the standard reports clear | Focused, controlled, synthetic data; **separately authorised**; not a launch |
| **Post-4.5 focused audit** | **Resilience of the newly established foundations** | It examines **specifically the capabilities that did not exist during Audit 79**, and their interactions with what did: the operational foundation, measurement and Question Intelligence, the registry and standard reports, explainable history, positions and teaching levels, Exam Mode against A3; one interpretation per fact; permissions and history; behaviour at scale and under correction; cross-surface consistency (ruling 79's dimensions on these surfaces only) | Audit 79 Part II is the comprehensive one before 4.5. Re-auditing what it already covered would duplicate it. Auditing the new foundations before creation and sharing are built on them catches the expensive weaknesses early. It runs **before 4.8 starts** |
| **4.8 closure** | **Human experience, creation, continuity and shared platform capabilities** | Each platform capability proven where it is reused (at least two consumers each); Continuity's security boundaries (Sharon); the design language applied consistently (Daisy and Pete); creation journeys walked on synthetic data | 4.8 changes how PINTAR feels, so its gate includes an experience review, not only tests. It is **not** a public launch |
| **Interim educator review 2** (end of 4.8) | Human experience | Educators try the design language, Continuity, Content Studio and Report Studio | Focused, controlled, synthetic data; **separately authorised**; not a launch |
| **5.0 closure** | **Comprehensive integration, production readiness and First Experience** | The complete platform across all journeys, roles and devices; resilience, migration, restore, performance; the integrated journeys A–J plus Karya's and Continuity's; the production-readiness register closed for the owner's decision | The one comprehensive verification before the public experience; it replaces any separate "pre-5.0 audit" |
| **Production authorisation** | Owner gate | PR-22 and the production-readiness register; R-2 enforced; counsel items; separate owner authorisation | Unchanged rule: production is always a separate decision |
| **Comprehensive walkthrough** | First Experience | Dr Gladys and educators experience the complete PINTAR (ruling 71) | Unchanged and preserved |

**Net:**
- Two comprehensive checks: Audit 79 Part II and the 5.0 closure.
- One focused audit, after 4.5, on what is new.
- An experience review at 4.8.
- Two focused educator reviews before the walkthrough.

No extra comprehensive audit is added because 4.8 exists. New capabilities and their interactions are still each assessed once.

**Interim reviews (D34-14):** each needs its own authorisation, uses synthetic data where appropriate, and feeds findings into the next milestone's planning. The first may take the role of decision D-C (one interim educator review). Using real data in a review would require retention controls in force first (§4.1).

### 2.2 Educator safeguards by milestone (D34-5)

**The rule.** No educator intelligence or evaluation capability becomes operational without its required educational, privacy and institutional protections. Moving formal evaluation to 5.0 defers only what formal evaluation itself needs. It never defers a protection that an earlier capability already needs.

| Protection (from 4.5-07 and 3.3) | First needed by | Milestone |
|---|---|---|
| **P1 · Layered access and access audit** for any evidence about an educator's classes read by someone other than that educator (heads of department, school leaders) | Standard reports above class level (department and school summaries); Quiet Intelligence read by leaders | **4.5** |
| **P2 · No automatic ranking or comparison of named educators**, enforced in the registry's block eligibility, not just hidden on screen | Standard reports; Question Intelligence (question quality must not become an author ranking) | **4.5**, and it binds Report Studio in 4.8 |
| **P3 · Developmental and formal records kept separate**: 4.5 outputs cannot feed a formal judgement | Every 4.5 intelligence output | **4.5** (formal use is impossible until evaluation exists, and stays governed after) |
| **P4 · Educator visibility**: an educator can see what aggregate views about their classes show to others | Department and school reports | **4.5** |
| **P5 · Private, constructive review feedback**, with no public grade of a creator | Review in the contribution foundation | **4.8** |
| **P6 · Template eligibility**: a Report Studio template cannot compose a block its reader may not see, nor compare named educators | Report Studio | **4.8** |
| **P7 · Correction and response rights; sealing; readership; retention of evaluation records** | Formal evaluation (4.5-06) | With evaluation: **4.5 if R-1 is decided in time, otherwise 5.0** |
| **P8 · The Shared Growth Compact** (visibility, non-penalisation, private developmental work) | Educator Growth | **5.0** |

If a protection cannot be ready at its milestone, the capability that needs it waits, not the protection.

---

## 3 · Capability-by-capability redistribution

Columns:
- **Now:** placement and status under 3.3 and later rulings.
- **Proposed:** the recommended placement.
- **Why:** the reason for any move.
- **Needs:** dependencies.
- **Accepted when:** the acceptance outcome.

Identifiers are kept (`PLANNING-AUDIT-4.2-4.5-5.0.md`). Only versions move.

### 3.1 Former 4.2: the operational foundation (ruling 72)

| Capability | Now | Proposed | Why | Needs | Accepted when |
|---|---|---|---|---|---|
| 4.2-01 Exam Mode | Approved, 4.5 (O41-9) | **4.5**, unchanged | It must exist before Continuity (4.8), so Continuity is designed around the strict exam boundary and cannot weaken it | A3; A2b; A1 | Exam conditions, authorised recovery and governed controls; no handover of an exam sitting |
| 4.2-02 positions, acting appointments, future-dated starts | Approved, 4.5 | **4.5**, extended (next row) | Assessor authority (4.5-06/07) and Karya's level rule need it | Identity; X-2 | Dated grants; preserved attribution; no access carried across schools |
| **Verified teaching levels and subject specialisations** | **New proposal** (Karya §4.1) | **4.5**, the data model only, inside 4.2-02 | Karya's own-stage-and-below rule (4.8 and 5.0) is unenforceable without it; built once, with positions | 4.2-02 | Verified, dated, institution-attested; no self-declaration |
| 4.2-03 two-school roles | Approved, 4.5 | 4.5, unchanged | — | ID; MEM | Context switching; no cross-school leakage (H-02) |
| 4.2-04 school data export | Approved, 4.5 | 4.5, unchanged | Feeds snapshots and retention (X-4) | D-4; R-2 | Scoped export with its accountability event |
| 4.2-05 past reports and period selector | Approved, 4.5 | 4.5, unchanged | One definition of "the past" with 4.5-08 (X-1) | Result chain | Labelled historical view under current access |
| 4.2-06a/06b add one person; correct a name | Approved, 4.5 | 4.5, unchanged | — | ID; CRT | One identity; sealed certificates keep the name as issued |
| 4.2-07 decline a request; 4.2-08 password change | Approved, 4.5 | 4.5, unchanged | — | ID; B1 | Neutral sign-in; audited |
| 4.2-09 classes without a teacher | Approved, 4.5 | 4.5, unchanged | — | MEM | Read-only, school scope |
| 4.2-10 PD corrections; 4.2-11 structure corrections | Approved, 4.5 | 4.5, unchanged | — | PD; CRT | Governed corrections, attribution kept |
| 4.2-12 scheduled Question Health | Approved [execution plan], 4.5 | 4.5, after RD-4's proof | Unchanged order (X-3) | RD-4 | Proven figures refreshed with visible freshness |
| 4.2-13 teacher's handover view | Approved [execution plan], 4.5 | 4.5, unchanged | Not related to device handover; the name stays | MEM | New teacher sees open work, no wider access |
| Assessment-specific time limits | Candidate | Candidate, **4.5 if approved** (with Exam Mode) | Shares timing semantics with Exam Mode | Owner approval | — |
| Audit 79 rows bound to 4.5: L-26 to L-30; L-35 with PR-3 | Approved, 4.5 | 4.5, unchanged | Their record | Maintenance, A3 time, notices | As in the ledger |

### 3.2 4.5 Understand: intelligence and foundations

| Capability | Now | Proposed | Why | Needs | Accepted when |
|---|---|---|---|---|---|
| RD-4 runtime proof (4 findings) | Approved, early 4.5 | 4.5, first | Measurement before interpretation | Append-only evidence | Reproduced and corrected, or refuted, at runtime |
| 4.5-01 Question Intelligence; 4.5-09 misconception mapping | Approved | 4.5 | — | RD-4; C1w lineage; R-3 for coded misconceptions | Versioned calculations or "insufficient" |
| 4.5-02 comparability; 4.5-03 competency identity | Approved | 4.5 | Also the anchor for Karya's objective identity and the evidence-informed discovery in 5.0 | R-5 | Human-confirmed comparisons; stable identity |
| 4.5-04 evidence classification; 4.5-10 scoring-policy prerequisite | Approved | 4.5 | — | D-060 | Every statement classified; recomputation uses the sitting's own policy |
| 4.5-05 Quiet Intelligence (with Performance Distribution) | Approved | 4.5 | Delivered **as reusable information blocks** (below) | 4.5-01 to 04 | Priorities in about a minute, with denominators and limits |
| **Governed information registry** (one metric catalogue linking blocks to canonical services) | **New proposal** (Report Studio §8.1) | **4.5** | The single source of truth that Quiet Intelligence, standard reports, Report Studio (4.8) and Karya templates (5.0) all read. Reuses D-060's metric catalogue; **no new reporting engine** | D-060 catalogue; 4.5-04 | Each block's metric has a versioned definition, population, denominator and mandatory caveats |
| **Standard reports from reusable information blocks** | **New proposal** (Report Studio §5) | **4.5, as the delivery form of reporting already in scope** (Quiet Intelligence, past reports, history). **No builder in 4.5** | Avoids a second report family list; the blocks are 4.8's composition parts | Registry; 4.5-05; 4.5-08; the design grammar (§4, D34-12) | Standard and block outputs agree with the registry; print; accessible equivalents |
| 4.5-08 explainable history (snapshots, as-of, versioned templates) | Approved | 4.5 | Also gives Report Studio its issued and corrected report versions | 4.2-05; 4.2-04; R-2 | Reproduces what was issued, and labels it |
| 4.5-06 formal educator evaluation | Approved direction, 4.5 | **D34-5 (owner, 6 Dec): 4.5 if R-1 is decided at the 4.5 planning gate; otherwise 5.0, with Educator Growth** | R-1 is a long-lead policy and must not hold 4.5 open | R-1; R-2; 4.2-02; P7 | As in 3.3 (seal, inspection, response) |
| 4.5-07 educator protections | Approved direction, 4.5 | **Split by need (§2.2):** P1–P4 in **4.5**, P5–P6 in **4.8**, P7 with evaluation, P8 in **5.0** | A protection moves only with the capability that needs it; it is never deferred because evaluation moves | 4.2-02; the registry | Each protection proven at the milestone that first needs it |
| Studio and Library foundations: curriculum and objective identity; content versioning | Partly built (C1w lineage); 4.5-03 | **4.5, limited to identity and versioning already in scope** | The creation grammar itself is 4.8 | 4.5-03 | Every content item carries a stable objective identity and version |
| 4.5-11 WhatsApp sign-in | Approved, 4.5 (carried) | **Moves → 4.8 [D34-4]** | Not "Understand". It reviews well with Continuity's session and sign-in boundaries (one Sharon review); it needs a provider and cost decision | Provider; cost; card and PIN rules | Governed sign-in and recovery; no change to the card-and-PIN rule unless approved |
| 4.5-12 adaptive unusual-access checks (staff) | Approved, 4.5 (carried) | **Moves → 4.8 [D34-4]** | Same reason | B1 events | Approved signals; challenge and recovery |
| 4.5-OF-SUP PINTAR Support (ruling 90b) | Approved, 4.5 | **Moves → 4.8 [D34-2]** | Large and independent of intelligence. It shares notification and «Yang menunggu» surfaces with Continuity and the design language. It must be complete before real users at 5.0, and 4.8 gives that. 4.1's «Laporkan masalah» stays meanwhile | SUP-O1 to O3; R-2 | As in the 4.5-OF-SUP specification framework |
| Guest Exploration Mode (G0–G5; rulings 66–68) | Approved direction, 4.5 (paused until 4.1 is accepted) | **Moves → 5.0 [D34-3]** | Its "one demonstration truth" and honest capability representation need the complete product. Built earlier, it would show and then rebuild an incomplete PINTAR | 5.0 scope; the isolation model, **assessed earlier, as design only, at the 4.8 planning gate** (D34-3) so that 4.8's data and session work does not foreclose it | As in its plan |
| Quiet Intelligence usefulness evaluation | Proposed in 3.3 | 4.5, unchanged (walkthroughs and voluntary feedback; no tracking) | — | — | — |

### 3.3 4.8 Create and Connect (new milestone)

| Capability | Now | Proposed | Why | Needs | Accepted when |
|---|---|---|---|---|---|
| **Refined design language** (Daisy and Pete) | Owner decision 2 Dec: after 4.1, one refinement batch | **Defined in the post-4.1 window** (Pete's whole-site review, then the grammar as a document), **applied to 4.5's new surfaces**, **applied product-wide in 4.8** **[D34-12]** | Builds 4.5 reports once, in the final grammar; 4.8 then restyles the existing product in one pass | Pete's review; Daisy's words | One grammar across screens; the five points from 2 Dec settled (comparisons, learner verdicts, dot plots, question access, sidebar) |
| First-use guidance for heads of department, deans and administrators | Approved for future design assessment only (1 Dec) | **4.8, design assessment**; build only if approved | It belongs with the design language and the First Experience philosophy | — | Assessed; no mandatory tours |
| **PINTAR Continuity A:** «Lanjutkan pekerjaan», saved work, progress, playback position, context, one saved/unsaved indicator, conflict detection | **New proposal** (Continuity; it absorbs D-125's ordinary handoff) | **4.8** | A reusable capability that Studio, Report Studio and Karya then consume | A3 (unchanged); Exam Mode (4.5) | No unsaved work shown as transferred; no new authentication; Sharon's review |
| Continuity: certifying-recovery refinements (no manual refresh; the teacher is informed; the old device is told promptly) | New proposal | **4.8**, with A | UX on the existing A3 policy; **no policy change** | AR-D's «Yang menunggu» | A3's rules and audit unchanged |
| **PINTAR Continuity B:** deliberate handover (QR or short code) | New proposal | **4.8, conditional [D34-7]**: built only if 4.8 A's evidence shows a need it does not meet | With both devices signed in, A may already cover it, and a code mainly helps an unsigned device (excluded) | Continuity A | — |
| Shared creation grammar; building-block authoring; dynamic preview; device-appropriate creation | New proposal (Karya §4.3; Report Studio §4) | **4.8** | One familiar creation experience for both Studios, with distinct permissions | Design language; Continuity A | Keyboard and touch alternatives; preview never publishes |
| Content Studio enhancements | New proposal | **4.8** | — | Creation grammar; 4.5-03 | — |
| **Report Studio composition** (create, adapt, arrange, preview, save, version, generate, print; deterministic guidance) | New proposal (Report Studio 5.0 A and C) | **Moves earlier → 4.8** | Uses 4.5's registry and blocks; lightens 5.0 | Registry; 4.5-08; creation grammar | Custom outputs agree with standard reports for the same facts; mandatory caveats cannot be removed |
| Report templates shared **within the institution** | New proposal (Report Studio §7, institution scope) | **4.8** | The data-free template representation is proven inside one school before Karya | Registry; Sharon's sanitisation review | No data, identifiers or real previews in a template |
| **Contribution foundation inside one school:** draft, version, review, publish, withdraw lifecycle; ownership and licensing model; own-stage-and-below level rule; a reviewer role | New proposal (Karya 5.0 A) | **4.8** | The lifecycle Karya needs, proven within one school, before anything crosses institutions | Teaching levels (4.5); creation grammar; licensing decision | Level rule enforced at authoring and publication; review is human-accountable |
| 5.0-04 governed journey shapes and server-enforced progression | Approved direction, 5.0 | **Moves → 4.8 [D34-6]** | A structural platform capability with no dependency on 4.5 measurement. Interventions (5.0) consume it | Server enforcement; A1 | Governed shapes; progression enforced on the server |
| Retention enforcement | Unassigned; R-2 before production data | **4.8 [D34-13]**, once R-2 is decided (by 4.5 planning). **Overriding condition:** retention controls are implemented and verified **before any use of real data that needs them**, whatever the release number | Must be in place before real data; R-2 now also covers support records, the knowledge base and contributed content | R-2 | Approved disposition with traceable outcomes |
| 4.5-OF-SUP; 4.5-11; 4.5-12 | See §3.2 | 4.8 | See §3.2 | — | — |

### 3.4 5.0 Act and Contribute

| Capability | Now | Proposed | Why | Needs | Accepted when |
|---|---|---|---|---|---|
| 5.0-01 Educator Growth and the Shared Growth Compact | Approved direction | 5.0, unchanged (with 4.5-06/07 if D34-5 moves them) | — | 4.5; protections | As in 3.3 |
| 5.0-02 interventions and follow-up; 5.0-03 the three claims | Approved direction | 5.0, unchanged | Consumes 4.8's governed journeys | 4.5-02; 4.5-04; R-4 | The three claims kept distinct; necessary assistance protected |
| 5.0-05 institution-level improvement | Approved direction | 5.0, **within one institution**; cross-institution aggregates stay with the open institution model | — | Department scope; aggregates | Individual records protected |
| **PINTAR Karya beyond the school:** catalogue, cross-institution publication of **reviewed content and data-free templates**, discovery, private feedback | New proposal | **5.0** | Builds on 4.8's lifecycle. **Content and template sharing across schools does not depend on the broader institution model**; it depends on catalogue authority, the reviewer model and licensing | 4.8 foundation; reviewer model; licensing; terms | Institutional isolation of evidence; no commercial bias |
| Educator student materials; educator-to-educator professional resources | New proposal | 5.0 (authoring from 4.8) | — | Teaching levels and specialisations | Within verified role and level |
| Student-created quizzes | New proposal | **5.0, within the institution first**, then controlled wider publication **[D34-8]** | Safeguarding, legal and Dr Gladys's input have the longest lead; start them at 4.8 planning | Safeguarding policy; age rules; reviewer capacity pilot | Non-certifying; private participation counts; no identities exposed |
| Evidence-informed learning discovery (students); simple creator opportunities | New proposal | 5.0, **same-school evidence and catalogue coverage only** | **Cross-institution aggregation of confidential evidence is a different dependency** (institution model, privacy and sufficiency rules) and stays out until separately approved | 4.5-03; 4.5-04; sufficiency rules | No learner labelled; the basis is shown |
| Share & Learn (4.5-S; unverified source) | Reported direction, unreconciled | **Absorbed into Karya [D34-10]**, after Bob **verifies the original intent** from its source (M-03) at the 5.0 planning gate, preserving that intent: links and sharing of learning with governed audience, expiry and revocation | Avoids two sharing concepts. Its unresolved points (audience, consent, expiry) become Karya requirements | M-03 | — |
| Guest Exploration Mode | See §3.2 | 5.0 | — | — | — |
| Whole-platform integration; production readiness; comprehensive walkthrough | Approved (rulings 71, 72) | 5.0 | — | All | §2.1 |
| Commercial readiness (boundaries only: identity, ownership, licences, entitlement seams) | New proposal | 5.0, **readiness, not activation** | — | — | Works fully with commerce off |

### 3.5 5.5 Reward and Monetise (new section; every item a new proposal)

| Capability | Proposed | Gate before activation |
|---|---|---|
| Poin PINTAR; funded student educational rewards; partner redemption | 5.5, each switch separate | Legal, financial, child-safeguarding and partner agreements; funding; owner approval |
| Educator monetisation; commercial entitlements; periodic settlement | 5.5, separate switch | Accounting, tax, payments and identity verification; owner approval |
| Paid access to premium lessons | 5.5 | Buyer mechanism and economics validated |
| C3w AI-drafting add-on: billing and commercial activation | **Placement proposed: 5.5** (rulings 39–41 kept the billing and activation decisions separate) | Pricing and billing approval |
| Continuity's transaction-specific safeguards | 5.5 | With the financial flows |
| Report-template compensation | **Open**, undecided | Separate owner decision |

### 3.6 6.0 Anticipate and Assist (new section; research-led)

| Capability | Status | Condition |
|---|---|---|
| Contextual Intelligence | **Research** (it was a possible 6.0 direction in 3.3) | Evidence of need; sufficiency; access control; educator oversight |
| Intelligent report composition (plain language → proposed template) | Research | Accepted 5.0 usage; simple rules compared before AI; no new provider or spend presumed |
| Contextual discovery and contribution opportunities | Research | No learner profiling, no commercial bias, no new telemetry |
| Assistance with unfinished activities and institutional responsibilities | Research | Built on Continuity's records; no behavioural tracking |

### 3.7 Unassigned, deferred, excluded and research items carried from 3.3

| Item | 3.3 standing | Proposed standing | Note |
|---|---|---|---|
| **Report Intelligence and composable dashboards** | Replaced by Quiet Intelligence; "general dashboard assembly excluded" | **Reworded [D34-9]:** "General dashboard assembly, unrestricted query, user-defined computed metrics and ungoverned joins remain **excluded**. A **curated Report Studio** composes only governed information blocks from the registry (proposed 4.8 and 5.0)." | The exclusion's purpose is kept; the curated studio is a new proposal, not a loophole |
| Learning System Composer and student-created activities | Deferred beyond 5.0 | **Deferred beyond 5.0, unchanged.** Student-created **quizzes** (one simple approved format, non-certifying, reviewed) are a **narrower new proposal** for 5.0 **[D34-8]** | Avoids silently overriding the deferral |
| "General workflow composer" and user-assembled dashboards (5.0 exclusions) | Excluded | Excluded, unchanged | Block authoring is not a workflow composer |
| Continuous PINTAR | Unassigned, historically excluded | **To be considered for consolidation into PINTAR Continuity [D34-10]**, only after its original intent is verified at the 4.8 planning gate | Its intent was never defined; until verified it stays unassigned |
| QR continuity; outward Context Passport and Context QR | Unassigned; outward items deferred beyond 5.0 | Unchanged. Continuity's own-device handover code (4.8 B) is **internal** and carries context only | Distinct purposes and permissions kept |
| Parent portal | Unassigned | Unchanged | — |
| Broader institution model (the 4.5-or-5.0 marker) | Unassigned | Unchanged, **now explicitly not a prerequisite for Karya content sharing**; it remains a prerequisite for cross-institution evidence aggregation and reports | Per the owner's 5 Dec distinction |
| Question weighting; conversational drill-down and plugin API | Deferred beyond 5.0 | Unchanged. Conversational drill-down stays deferred; 6.0's plain-language report composition is a **separate research item** | — |
| Controlled theming and presets | Deferred (5.x marker) | Unchanged. Report Studio's few curated styles are not theming | — |
| Local Experience Layer; small-class privacy aggregation | Studied or candidate | Unchanged | — |
| The eight "later than 4.2" items | Later, exact versions open | Unchanged. **"Schools adapting platform content"** touches Karya and Studio: flag it for the 4.8 planning gate | — |
| Beyond-5.0 research horizon (calibrated banks, cross-school research and others) | Research | Unchanged | — |
| First-experience instrument | Kept for the walkthrough after 5.0 | Unchanged | — |

### 3.8 Organising 4.8: two complementary streams (owner's suggestion, 6 Dec)

| Stream | Content |
|---|---|
| **A · Human Experience & Continuity** | Product-wide design refinement; Continuity A (and B if earned); device-appropriate experiences; operational guidance (first-use guidance if approved); PINTAR Support; WhatsApp and adaptive staff checks; retention enforcement |
| **B · Creation & Contribution** | The common creation grammar; educational building blocks; dynamic preview; Content Studio; Report Studio composition and institution templates; the governed contribution and publication foundation; governed learning journeys |

**Shared contracts first** (agreed and frozen at the 4.8 planning gate, before either stream builds on them):
1. the design grammar's components and tokens;
2. the saved-state contract: draft, version, the one saved/unsaved indicator, conflict detection;
3. the database-owned «may do / why not» read for creating, publishing and sharing;
4. the registry's block interface (from 4.5);
5. the content lifecycle states (from C1w, extended).

**Genuine dependencies between the streams:**
- B uses A's design components and the saved-state contract.
- A's Continuity consumes B's drafts and compositions.

Beyond the contracts, the streams are independent, so they can run in parallel.

**Builder capacity.** Two streams can run with one builder only in sequence. A second builder helps materially **only once the contracts are frozen**, and only if review capacity keeps pace. Sharon's and Daisy's reviews, not building, are the more likely bottleneck, so reviews are staggered by stream. Recommendation: decide at the 4.8 planning gate from the measured pace of 4.5. Do not assume that more parallelism means more productivity.

---

## 4 · Dependency map (4.5 → 6.0)

```
4.1 (A3 single writer, C1w lineage, result chain, B1/B2, reviewer notes, AI drafting)
 │
 ├─► 4.5 OF: positions + TEACHING LEVELS ──────────────┬─► 4.5-06/07 evaluation (R-1) ─► 5.0-01 Growth
 │          export, past reports ──► 4.5-08 history ───┼─► Report Studio issued/corrected (4.8)
 │          Exam Mode ─────────────────────────────────┼─► Continuity boundary (4.8)
 │                                                      └─► Karya level rule (4.8 one school → 5.0 wider)
 ├─► RD-4 ─► 4.5-01/09 ─► 4.5-02/03 (R-5) ─► 4.5-04 ─► 4.5-05 Quiet Intelligence
 │                                   │                        │
 │                                   │        REGISTRY ◄──────┘ (D-060 catalogue)
 │                                   │           └─► STANDARD REPORTS (blocks) ─► Report Studio (4.8) ─► Karya templates (5.0)
 │                                   └─► objective identity ─► Karya discovery (5.0) ─► contextual discovery (6.0)
 │
 Design grammar (defined post-4.1) ─► 4.5 report surfaces ─► 4.8 product-wide ─► creation grammar (4.8)
 Continuity A (4.8) ─► Studio, Report Studio, Karya (4.8/5.0) ─► 5.5 transaction safeguards ─► 6.0 resume assistance
 Governed journeys (4.8) ─► 5.0-02/03 interventions (R-4)
 Contribution lifecycle, one school (4.8) ─► Karya cross-school (5.0) ─► 5.5 rewards and commerce
 R-2 (by 4.5 planning) ─► retention enforcement (4.8) ─► production readiness (5.0)
 Safeguarding policy for minors (start at 4.8 planning) ─► student quizzes (5.0) ─► student rewards (5.5)
```

### 4.1 Long-lead decisions and assessments (owner, 6 Dec: prepared early so they never become avoidable engineering blockers)

| Item | Decided by | Needed before | Prepared by (Bob drafts the options; specialists assess) |
|---|---|---|---|
| **R-2 retention and deletion** (now also support records, the knowledge base, contributed content) | Owner, with counsel | **Any use of real data that needs it**, whatever the release; enforcement in 4.8 | Options drafted during the post-4.1 window; decided by the 4.5 planning gate |
| **Learner safeguarding** (student contributions, ages, guardians, identity exposure) | Owner, Dr Gladys, counsel | Student quizzes (5.0) | Assessment opened at the 4.8 planning gate |
| **R-5 competency identity**, and the measurement approach | Owner, educational input | 4.5-02/03 | Investigation in the post-4.1 window; decided at the 4.5 planning gate |
| **R-1 educator evaluation** | Owner, institutions, counsel | 4.5-06 (and so D34-5) | Options by the 4.5 planning gate |
| **R-4 intervention ethics** (staggered starts, necessary assistance) | Owner, ethics review | 5.0-02 | Opened at the 4.8 planning gate |
| **Content ownership and licensing** | Owner, counsel | The 4.8 contribution foundation | Options by the 4.8 planning gate |
| **Student-created content publication** (school first, then wider) | Owner, Dr Gladys | 5.0 | With safeguarding |
| **Reviewer eligibility and quality assurance** (distributed reviewers, calibration, conflicts of interest) | Owner, educational input | The 4.8 reviewer role; Karya (5.0) | Model drafted at the 4.8 planning gate |
| **Commercial and rewards feasibility** | Owner, counsel, finance, partners | 5.5 activation | Feasibility only; no engagement |

**Production readiness advances with development.** The production-readiness register (PR-22 and the rest) is reported at every gate in §2.1, with a target milestone for each open item. Nothing is left to be discovered at 5.0.

**Authority.** Preparing options is planning work. **No legal engagement, spending or external provider activation** is authorised by this list. Each needs the owner.

---

## 5 · Reuse and simplification

| Reuse | Instead of |
|---|---|
| A3's controller and generation, unchanged | Any new assessment-handover mechanism |
| D-060's metric catalogue as the registry | A new reporting engine or metric store |
| 4.5-08's snapshots and versioned templates | A separate store for issued reports |
| C1w's lineage, draft, review and publish | A new content lifecycle for Karya |
| AR-D's «Yang menunggu» (menunggu_saya, designed in Audit 79 AR-D, code pending) for teacher notices | A new notification service for recovery or review requests |
| The database-owned «may do / why not» read (ruling 79 principle 3) | Per-screen eligibility logic for creation and sharing |
| One saved/unsaved indicator | Each studio inventing its own |
| Polling while a screen waits | Push infrastructure |

**Simplifications to consider:**
1. Continuity B (handover codes) only on evidence (D34-7).
2. Report Studio sharing inside the institution before Karya.
3. Student quizzes inside the school first.
4. Guest Mode built once, on the complete product.
5. Formal evaluation not allowed to hold 4.5 open.

---

## 6 · Relative complexity (estimate, low confidence)

The baseline is the master sequence §4 (23 Nov).

| Milestone | Main new build | Main risk | Relative size |
|---|---|---|---|
| 4.5 | Former 4.2 (14 items, 3–6 weeks on 23 Nov's estimate); RD-4; Question Intelligence; comparability; competency identity; classification; Quiet Intelligence; registry; standard reports; history; teaching levels | Measurement validity; R-5; the OF gate's breadth | **About 9–14 weeks** (was 10–18 with Guest Mode, Support and the carried items) |
| Post-4.5 audit | Focused | Findings size | About 1–2 weeks |
| 4.8 | Design language product-wide; Continuity A; creation grammar; Report Studio compose; contribution foundation; governed journeys; Support; WhatsApp and adaptive checks; retention enforcement | Breadth across many screens; Sharon's session and sharing reviews | **About 10–16 weeks**, the broadest milestone, but mostly platform capabilities with clear contracts |
| 5.0 | Growth; interventions; institution level; Karya beyond the school; Guest Mode; integration | R-4; safeguarding; reviewer capacity; integration | **About 8–13 weeks**, plus 2–3 weeks of integration verification |
| 5.5 | Commercial capabilities | Legal, financial and partner readiness | Not estimated; driven by agreements |
| 6.0 | Research-led | Evidence of need | Not estimated |

**The estimate's standing (owner, 6 Dec):** an initial planning indication, **not a delivery commitment**. Each milestone is re-estimated when its planning gate opens, from:
- the reusable capabilities actually found;
- the measured development and verification pace;
- independent-work opportunities;
- policy and specialist dependencies;
- review capacity;
- operational readiness.

**Readiness determines the release, not the calendar.**

**Honest total.** From the rationalisation milestone's close to an internally verified 5.0 is roughly **8–12 months**, against about 5½–9½ months under 3.3. Most of the increase is the new scope (Report Studio, Karya, Continuity), not the extra milestone. Each milestone is smaller and checkable on its own, and each has fewer cross-dependencies than the old 5.0 would have had. The estimate is re-made at each planning gate from the measured pace.

---

## 7 · Risks, open decisions and recommendations

**Material risks:**
1. **Scope creep into 4.5** through "foundations". Mitigation: a foundation is accepted only with its named later consumer; no builder, catalogue or handover in 4.5.
2. **No real use before 5.0** (D-C, Review P's top risk). **Addressed by D34-14:** focused interim educator reviews at the end of 4.5 and the end of 4.8 (§2.1).
3. **Policy lead times** (R-1, R-2, R-4, R-5, safeguarding, licensing). They now set the critical path more than engineering does.
4. **A single builder** (Second Eye) across broad milestones. **Addressed by §3.8:** 4.8's two streams with shared contracts first; capacity decided from measured pace.
5. **Production readiness bunched at 5.0.** **Addressed by §4.1:** the register is reported at every gate.
6. **Educator protections slipping with evaluation.** **Addressed by §2.2:** each protection sits with the first capability that needs it.

**Decisions D34-1 to D34-14, with the owner's directions (6 Dec).** These are directions for this proposal, not implementation authorisation or final approval:

| ID | Decision | Owner's direction (6 Dec) | Where incorporated |
|---|---|---|---|
| D34-1 | The 4.5 / 4.8 / 5.0 redistribution | Supported | Throughout |
| D34-2 | PINTAR Support to 4.8 | Move | §3.2, §3.8 Stream A |
| D34-3 | Guest Mode to 5.0 | Move; consider its isolation requirements earlier | §3.2 (assessed at the 4.8 planning gate) |
| D34-4 | WhatsApp sign-in and adaptive staff checks to 4.8 | Move, subject to their existing prerequisites | §3.2 |
| D34-5 | Conditional placement of formal evaluation | Accepted, with safeguards preserved | §2.2, §3.2 |
| D34-6 | Governed learning journeys to 4.8 | Move | §3.3, §3.8 Stream B |
| D34-7 | Deliberate handover conditional on evidence after Continuity A | Adopted | §3.3 |
| D34-8 | Student-created quizzes, a bounded 5.0 capability | Supported, subject to safeguarding and educational approval | §3.4, §4.1 |
| D34-9 | The revised dashboard exclusion | Accepted | §3.7 |
| D34-10 | Share & Learn into Karya; Continuous PINTAR into Continuity | Consolidate Share & Learn; consider Continuous PINTAR; both after verifying original intent | §3.4, §3.7 |
| D34-11 | The audit and acceptance structure | Supported, with the refinements in §2.1 | §2.1 |
| D34-12 | The common design grammar defined early, after Pete's review | Define early; apply progressively | §3.3 |
| D34-13 | Early R-2 and retention enforcement | Supported, with the real-data condition | §3.3, §4.1 |
| D34-14 | Interim educator reviews | End of 4.5 and end of 4.8, focused, separately authorised; the walkthrough preserved at 5.0 | §2.1 |
| D34-15 (owner, 7 Dec) | Shared component foundation | «Design once. Build once. Verify once. Reuse everywhere.» The design grammar and shared components are the first priority of rationalisation, immediately after 4.1 and before any 4.5 build. Every later release builds on them. Each guarantee is verified once at its proper level (unit, component or browser); from 4.5, every new screen inherits them by default. | §3.3 |

**Independent team review (at the appropriate planning gate).** Sharon, Daisy, Pete, Second Eye and Sol each challenge this roadmap independently, from their own perspective. They are asked for:
- overlooked dependencies;
- opportunities for reuse;
- unnecessary complexity;
- better sequencing;
- educational, architectural and human-experience risks.

Their views are attached to this proposal, not merged silently. Agreement is not the aim; the best sequence is. Revision 3.4 then returns to the owner for final approval. **Revision 3.3 stays authoritative until then.**

**Boundaries carried from the Karya, Report Studio and Continuity proposals, binding on every milestone:**
- one authoritative interpretation of each educational fact;
- one governed information registry;
- a shared creation grammar with distinct educational and permission requirements;
- beautiful information by default;
- dynamic preview wherever practical;
- frictionless continuity without weakened security;
- human educational judgement;
- no commercial bias in learning recommendations;
- no unnecessary behavioural tracking;
- no speculative infrastructure.

Cross-institution sharing of reviewed resources and data-free templates stays distinct from cross-institution disclosure or aggregation of confidential evidence, with no dependency created between them.
