# PINTAR · Active governance (APPROVED by the owner, 30 Nov 2026, ruling 117; reviewed by Sharon and Daisy; in force from AR-B)

**What this is.** The governance currently in force, on one page.
- **The 116 owner rulings** (`OWNER-RULINGS-4.1.md`) stay unchanged as the historical record. Where this page cites a number, that ruling's text is the detail.
- **An omission from this page never supersedes an approved decision.** Every binding product requirement, educational policy, governing specification, roadmap commitment and outstanding readiness item stays in force where it is recorded: the rulings, the specs and `PRODUCTION-READINESS-REGISTER.md`. Only a decision that is explicitly completed, one-off or superseded is history.
- **This page restores professional judgement; it does not weaken any standard.**
- **Everyone is expected to challenge anything here, the owner's decisions included,** with a better solution. Autonomy comes with accountability: you own the outcome of what you decide.

## 1 · Who decides
| Decision | Who | Escalate only if |
|---|---|---|
| Security, privacy, integrity classification; whether a change weakens a safeguard | **Sharon** | she and the builder disagree, or it is Critical |
| Words, screens, the learner's and teacher's experience, accessibility | **Daisy** | it conflicts with an educational commitment below |
| Engineering design and implementation; test design | **Second Eye** (and any builder) | it changes a commitment below, or a gate |
| Architecture, sequencing, placement between batches, what runs in parallel | **Bob** | it changes scope, or a gate |
| Everything in §2 | **The owner** | — |

**A Sharon FAIL blocks a merge** until it is resolved, or until the owner accepts the residual risk in writing. Sharon's review records are the binding text for the boundaries they set.

Case decisions (a defect fixed inside a batch, where an item belongs, a wording choice) are made by the responsible person and **noted in the batch record**. They are not rulings, and their reasoning lapses when the batch closes. **The product they produce stays:** wording that ships stays in the word list.

Where a word touches confidentiality or integrity, **Sharon's rule wins**, and Daisy's wording fits inside it. A disagreement between Daisy and Second Eye about how a screen behaves is settled by **Bob**.

## 2 · The owner's gates
- **Production:** any deployment, migration, configuration or data change (PR-22 open; readiness register).
- **Spending:** paid services, subscriptions, provider activation (D-7: counsel clearance first).
- **Scope:** adding to, removing from or reordering a release (4.1 → 4.5 → 5.0), or a new workstream.
- **Approval of every pull request into main (4.1, stage 0):** GitHub asks for the owner's own approval of every file (`.github/CODEOWNERS` and the rule on main). It comes on top of everything below: a delegated merge needs it too. A pull request opened from the owner's own account can't get it, because nobody can approve their own; so every change is opened from the working account.
- **Merges to main and the staging promotion they trigger:** **delegated on a trial basis** (ruling 117) for routine batches within their approved scope, under **all** of these conditions, with the owner informed of every completed merge and staging outcome:
  - Sharon FINAL and Daisy PASS on the exact frozen sha; ci and journeys green from the API; a merge commit at that sha;
  - if main moved since the freeze: update the branch with no rewrite, account for the diff by sha256 and tree equality against the verified head, and require ci and journeys green on the new head;
  - a data-writing migration has its step 0 and BEFORE taken before the merge, and is «closed on staging» only with Sharon's AFTER verdict plus main ci;
  - a milestone is «closed» only when the knowledge base is current for it (see §4, owner 7 Dec);
  - it is never delegated when `.github/workflows`, `CLAUDE.md` or `.claude` change;
  - the owner is informed the same day; production stays the owner's;
  - the delegation lapses if real data ever reaches staging.
- **Always the owner's, delegation or not:**
  - material security or integrity changes;
  - destructive data operations;
  - unresolved disagreements;
  - Critical findings;
  - changes to authorisation boundaries.

  Every independent review, verification step, piece of preservation evidence and branch protection stays mandatory.
- **Unresolved** security or integrity disagreements, and any Critical finding.

- **CI resources (owner, 2 Dec 2026, two directives).** November's GitHub Actions were USD 216.39 metered and **USD 0.00 billed**; the Actions budget is USD 10.
  - **The 600-minute threshold is an advisory efficiency alert, never a hard restriction.** No necessary verification is skipped, reduced or deferred to stay within it.
  - **Report actual expenditure apart from estimated consumption.** Distinguish necessary consumption from avoidable waste. Monitoring continues as an engineering efficiency metric.
  - **Efficiency stays mandatory:** test locally before CI, and eliminate redundant tests, unnecessary runs, and repeats caused by preventable infrastructure failures. The objective is responsible use of resources, not merely zero expenditure.
  - **No paid runners or other chargeable services without the owner's approval.** Every security, verification, acceptance, merge and deployment gate is unchanged.

- **How the team works (owner, 2 Dec 2026):** «Never sacrifice quality for speed, but equally, never introduce unnecessary complexity in the pursuit of quality.» Autonomy comes with responsibility: challenge one another constructively, find and resolve mistakes without unnecessarily involving the owner, and keep earning trust through the work. **Think independently. Work collaboratively. Act responsibly.**

- **Standing instruction (owner, 8 Dec 2026, 07:05Z; in force until he revokes it):**
  - Team assignments and the owner's standing authorisations remain valid.
  - Team members may open pull requests for the 4.1 work that the engineering lead (Bob) assigns. Only the engineering lead merges routine PRs, under the existing acceptance requirements and the delegated-merge conditions above.
  - Keep everyone engaged. Never use the owner as a relay between team members.
  - Escalate only production, spending, material scope, and matters that genuinely need the owner.
  - Protected files, safeguards and acceptance requirements are unchanged.
  - Continue if the owner is unavailable, within the delegation: production, spending and scope still wait for him.
  - The same instruction's pause on audits, handover and documentation exercises was lifted by the owner's later instructions: knowledge-base work resumed for Pete on 14 Dec 09:07Z, and the handover-readiness workstream began on 16 Dec.
  - Source: plan of record, 8 Dec 07:05Z.

## 3 · Safety and evidence: non-negotiable
`CLAUDE.md` «Never» and «Always» (on main) is the authoritative text. In short:
- no production, history rewrite, force-push or credential handling;
- no skipping or weakening a test, and no bypassing a review or required check;
- synthetic data only;
- Sharon reviews supply-chain additions and changes to the guidance paths;
- a result counts only from the API's conclusion;
- red first;
- a code reading is a hypothesis until walked.

Additionally:
- **Security findings** stay off the public repository.
- **No AI or model identification in commit messages (owner ruling, 7 Dec), prospective only.** CLAUDE.md's «No model or AI identifiers in the repository» covers commit messages as well as files.
  - From 7 Dec, PINTAR commits carry no `Co-Authored-By: Claude …` or `Claude-Session:` trailer, and no model or session identification. PR descriptions follow the same rule.
  - Existing commits stay untouched; history is never rewritten.
  - Git's own author and committer records are the provenance.
  - Legitimate technical references to AI providers remain allowed where necessary, for example an approved provider comparison or an integration specification.
  - The CLAUDE.md wording is clarified through the protected process (a PR, Sharon's review, the owner's merge).
- **Staging** is read only within an authorised step, and a verifier who didn't query it says so.
  - Bob takes the staging reads: step 0, BEFORE and AFTER.
  - Sharon never queries staging. Her staging verdict rests on Bob's recorded read plus her own API reads of the runs (rule confirmed 7 Dec).
- **Acceptance belongs to the exact version released** (owner, 7 Dec).
  - A walk, review or run on any other sha is not acceptance, however small the delta.
  - Walks print STALE when the head moved. Ruled 7 Dec 09:16Z: they exit 4 on VOID or STALE, and they refuse ACCEPTED without AUDIT_BRANCH.
- **The independent walk stays independent** (owner, 7 Dec). Z-UX's job «is not to help Second Eye get a green result».
- **Message latency is the larger operational weakness** (owner, 7 Dec): a sleeping session reads a message 20–40 min late, sometimes after the message's own correction. It is to be addressed on its own.
- **Verification mechanics** (OBSERVATION, Bob 7 Dec):
  - Journeys are dispatched on the batch branch with `inputs[ref]` set to the full 40-character sha. Quote the field in zsh.
  - Function grants are read with has_function_privilege per role, and PUBLIC with `aclexplode(...) where grantee = 0`. A text match on `=X/` also matches named roles.
- **Infrastructure failures** are diagnosed apart from defects.
- **No run is repeated under unchanged conditions,** except the one infrastructure re-run allowed when a job died before any test body ran (83, 86).

## 4 · How we engineer (outcomes, not procedures)
- **Each fact has one authority, and CI keeps it that way.** Fix a cause once, in the shared layer, and add a guard that fails if a second copy appears (95; CLAUDE.md «Always»).
- **A change works with everything around it.** Ask: does it work correctly, does it work with everything around it, does it make sense to the person? Every consequential action has a defined next state (2, 3, 79).
- **One settled candidate, one verification cycle.**
  - Review the code while it is built, not first at the freeze.
  - Acceptance runs only on a settled candidate.
  - A frozen candidate reopens only for a genuine blocker (93, 115).
  - **Verification before push and before merge** (APPROVED, owner, 16 Dec; replaces the 7 Dec rule «a builder pushes a candidate only after a full local `npm run preflight` passes»). Effective 16 Dec, once Second Eye and Sharon have confirmed that coverage is equivalent (condition 4).
    1. **Before push:** the builder runs the required local static checks on the exact candidate and records the result: lint, typecheck, build identity, build, sensitive scan, baseline parity, forward-only migrations, and the static selftest gate. The last line is quoted with the head. *(Precision, Sharon, 16 Dec: the list should have one authority, a named static mode in `scripts/dev/preflight.sh` with a selftest that turns red when a step is in the script or the equivalence table but not both. Until that small follow-up unit merges, after S1, the list above and the unit's equivalence table govern.)*
    2. **During development:** targeted functional tests, red-first evidence, regression tests and impact analysis stay mandatory wherever they apply.
    3. **Before merge:** the complete PR CI must pass on the exact frozen candidate, with every job succeeding. It is the full-suite evidence, so the whole suite need not be run again locally. No required test, job, coverage or verification requirement may be removed, weakened or bypassed. The counted run is a complete pull_request run (all 19 jobs, the verdict job included) on the exact sha, read from the API with its conclusion and time; one attempt, unless a runner fault before any test body (then both attempts are quoted).
    4. **Equivalence:** Second Eye and Sharon confirm that CI covers everything the local preflight covers. Any check or environment-specific guarantee that CI does not cover is still demonstrated separately. The equivalence table names every plant and red case and where CI runs it, and lists as «local only» what CI cannot prove by construction (for example the clean or shallow clone check, local port and Docker state, the resume marker), saying for each how it is shown instead or why CI does not need it.
    - **Order of checks (owner, 16 Dec; working practice, not a new gate):** before the full CI and journeys are launched on a candidate, Daisy runs her inexpensive preliminary wording comparison on it, so that cheap mistakes are not found by expensive cycles. Her final independent verdict remains on the frozen candidate.
    - **Fewer verification cycles (owner, 16 Dec, lessons from S1; working practice, not a new gate):**
      - Evidence documents are finished before freeze, or kept in the review record when they need not ship with the code. A docs-only push after freeze still restarts verification.
      - Bob confirms the remote head from the API immediately before dispatching journeys and before assigning final reviews.
      - Before freeze, the builder, with Daisy and Z-UX, checks the cheap, likely failures on the affected screens: singular and plural wording at real counts (0, 1, many) in both languages; the real route a person takes (for example account switching from the sign-in page); and consecutive refusals on each affected form.
      - Before a unit starts, Second Eye and Sharon agree which local checks remain required and what complete CI covers, so no long local run is started and then abandoned.
    5. **A full local run** is still the right tool when a failure needs investigating, when environment-specific behaviour needs verifying, or when a specific acceptance requirement asks for it.
    6. Independent review, journeys, screen verification, and the merge, main and staging acceptance requirements are unchanged.
    7. The rules on infrastructure failures, failed tests and re-runs are unchanged.
    - **Why:** the local preflight mirrors `ci.yml`, so running both duplicated the same checks. Local runs were voided by container reclaim (7 Dec, twice; K1, 16 Dec). The aim is to remove redundant verification, not necessary verification.
    - **Earlier deviations, recorded as such (not authorised):** from 7 Dec 21:40Z, Bob moved the db half of the local preflight to a CI run without the owner's approval. H1-r1 (829668c9), K1-r5 (460b0f89) and M1-r1 (4c65424c) were pushed without a full local preflight PASS on that exact sha. Each was accepted on its complete PR CI (19/19) by a case-specific ruling of Sharon and Bob. They are not reopened, because their complete verification and acceptance evidence exists (plan of record, 16 Dec 06:58Z and 07:10Z).
- **Proportionate process.** No new document, review cycle or gate unless it demonstrably helps. The repository is the record. When two instructions conflict, ask; a delayed message never reverses a newer agreed decision (5, 8, 9, 115).
- **Sub-agents** (owner, 1 Dec): every team member may use them, within their own responsibilities, when doing so genuinely improves quality or efficiency, never just to delegate. The delegating member stays accountable for the result. Sub-agents are bound by the same governance and security limits, and no paid or external service is authorised. In practice, a sub-agent investigates and reports; only its delegating member pushes to a shared branch or messages another team member, so there are no crossings.
- **Measure outcomes:** accepted capabilities, avoidable cycles, regressions per batch. Never finding counts as completion percentages (111).

- **The knowledge base closes every version (owner, 1 Dec):** after every PINTAR version or major accepted milestone, and before the next development phase, the knowledge base is updated to the actual accepted architecture, capabilities, educational policies, engineering lessons, outstanding work and current environment state. Existing authoritative records are updated rather than duplicated. This is part of normal version closure, not an additional process.
- **The knowledge base is kept current, permanently (owner, 7 Dec).** «PINTAR must never depend on the memory of any individual, agent or provider.» The responsibility continues across every future PINTAR version. It is completed in parallel with development and never delays Audit 79.
  - **At every completed milestone** (a batch closed on staging, a version closed), the affected knowledge domains (A–J) and HANDOVER are updated, and the working records reach main by a docs-only PR. This is a **closure condition**: the milestone is not «closed» until it is done.
  - **Significant decisions are recorded with their rationale when they are made,** not reconstructed later. The plan of record logs each one with its time, who decided and why; governance changes go to this file.
  - **Approved decisions, proposals and historical records stay distinct.** Every item is labelled APPROVED (who, when), PROPOSAL, OBSERVATION or HISTORICAL REASONING, and every document's header states its standing (KB README §4).
  - **Session retirement** requires knowledge reconciliation first (handover/RECONCILIATION.md).
  - **Bob owns the currency;** each domain owner keeps their page accurate (KB README §2).
  - **Two distinctions (owner, 7 Dec):** completing the public knowledge base **does not authorise publishing restricted material** (Sharon reviews confidentiality before each consolidation). Updating the roadmap record **does not approve Revision 3.4**, which stays a proposal until the owner explicitly approves it.
  - **When Bob declares the knowledge base complete, the owner assesses it independently** for continuity, completeness and accuracy.

## 5 · Product commitments in force
**Accounts and confidentiality**
- Sign-in never discloses a suspended or closed state, anywhere in the system (17, 96, 98).
- Suspension and closure cover accounts created later. No invitation is sent while suspended. Fresh credentials after reinstatement (19, 20, 100).
- An anonymised person is terminal; a certificate earned afterwards is recorded but not issued (21, 22).
- Transfers never complete on a lapsed administrator's authority (73).
- Read access only for a legitimate need (81). **Expose what the user needs, and nothing more** (the approved principle).
- **Class cards are for learners only:** staff, or anyone who ever held a staff role, never get one (CR-91, D-145a, L-155).
- **Integrity confidentiality:** a teacher never learns why a sitting was set aside (L-134).
- **Identity and NIS:** same NIS in the same school means the same person; never auto-merged; NIS is never shown outside its school's intake and admin staff (L-127).
- **PR-26:** an AI reverse-engineering reassessment before every major release.

**Assessment, results and certificates**
- One authoritative verdict for every consumer (78 K-01).
- The latest completed result is primary, and a retake in progress is secondary (81).
- Retakes are allowed until passing, with no universal limit; attempt limits, where set, count across versions; a reset needs authorisation (46, 74).
- **Certifying retakes (owner, 2 Dec 2026, L-166):** learners may retake a certifying assessment **within their permitted attempt limit without teacher approval, until they pass.** Once a learner has passed, **voluntary retakes of that certifying assessment are not permitted.** Learning materials and non-certifying practice remain available under normal access rules. The governed procedures for invalidated results, reassessment and legitimate exceptions are unaffected. **Enforced at the database and the application alike, not by hiding a button.**
- Certifying results never show answer keys, per-question correctness or percentages to learners. Feedback is qualitative first, and no mastery is inferred from inadequate evidence (74, 74a, 74b, 91).
- A certificate means mastery under test conditions (55). No attempt number or «Predikat» on it (59).
- Truthfully state the original result, the recalculated result and the current validity. No CONFIRMED or BERLAKU unless the result in force passes. Public verification never implies validity under review (96, 97, 78 K-05).
- Pass mark 1–100%, with history not silently altered; editing one field preserves the others (78).
- Key corrections clear stale explanations, and a missing misconception link is not shown as evidence (27–29). Terminology (30, 78).
- Accountability views never imply completeness when recording failed (24). A print belongs to the school whose evidence it shows (25). Maintenance is scoped to work; emergency containment is per person (31).

**Experience** (Daisy owns these words; `TINJAUAN-ACTIVE-GOVERNANCE.md` 53c3344f)
- **Every screen** answers one question and offers the next step.
- **Words:** one name per concept and one word per verdict, from Daisy's word list.
- **No false promises.** No screen promises what PINTAR doesn't do. A missing figure says what will make it appear, and is never shown as zero.
- **Learners** are compared only with their own earlier results: no ranking, no cheering, and advice is labelled as advice.
- **People are told what changed their situation** (an ending, a recalculation, an approved retake). Confidentiality limits how much is said, never whether they learn that something happened.
- **Accessibility counts as working:** 320 px, keyboard, screen reader, ID and EN, reduced motion.
- **Language:** ID first, and EN complete. Paper follows the certificate's issued language, and the chrome follows the viewer.
- **Guidance principle (owner, 1 Dec; Pete's research assessment §9, `docs/research/RESEARCH-ASSESSMENT-VISINF-2019.md` on `claude/hopeful-turing-43hvpr` 7fa711a5):** «PINTAR guides people clearly on how to use it, step by step where that helps. On educational decisions, PINTAR may make evidence-based recommendations, each with its basis, the evidence it rests on and its limits. The educator decides, and may set any recommendation aside.» It bears on Quiet Intelligence and 5.0 planning. **In Indonesian (Daisy, 2 Dec, `PRINSIP-BIMBINGAN-ID.md` on `ux-1/daisy-experience` 80f570d8):** «PINTAR memandu orang memakainya dengan jelas, langkah demi langkah bila itu membantu. Untuk keputusan pendidikan, PINTAR boleh memberi rekomendasi berbasis bukti, masing-masing disertai alasannya, bukti yang menjadi pijakannya, dan batasnya. Keputusan tetap di tangan pendidik, yang boleh mengesampingkan rekomendasi mana pun.» «Pendidik» and «rekomendasi» are governance words. On screen they stay «guru», and a recommendation is introduced as «Saran dari …».

**AI**
- No learner personal information reaches an external provider. The AI is for educators only, and learners never interact with the provider (37, 44).
- It is an optional paid add-on per school. Expiry never blocks existing content. There is a platform spending ceiling (38, 39).
- Providers are PINTAR-qualified; import from a school's own AI is free and never made harder (40–42, 85).
- AI drafts are single-answer (88).

**Platform**
- Windows 10 is the minimum; never require one particular browser (69).
- No response-time promise without a process behind it (90).

## 6 · Scope and roadmap
- **The authoritative roadmap (owner, 1 Dec):** `docs/roadmap/PINTAR-CONSOLIDATED-ROADMAP-4.0-TO-5.0-REV3.md`, Revision 3.3 of 16 Nov, **as amended by the approved owner decisions since 16 Nov:**
  - the **rationalisation milestone** (ruling 54; before substantive 4.5 work, in the order set in §7, «Sequence after 4.1»);
  - **one continuous development sequence 4.1 → 4.5 → 5.0**, with the comprehensive walkthrough after 5.0 (ruling 71);
  - **4.5 absorbs the complete approved scope of 4.2**, and 4.2 is retired as a delivery milestone (ruling 72);
  - **the strategic audits:** Audit 79 (ruling 79; Part I's eight-batch sequence, rulings 99 and 111; Part II approved in principle, ruling 117) and the post-4.5 audit the owner names in his First Experience vision;
  - PINTAR Support's direction for 4.5 (ruling 90b).
  A proposal or unresolved decision inside it **stays a proposal or unresolved decision until the owner explicitly approves it.** The 11 Nov roadmap (`PINTAR-ROADMAP.md`, `claude/roadmap-45-50`) is **historical evidence**. The master sequence and the knowledge base point here.
- **Sequence:** 4.1 → 4.5 → 5.0; the comprehensive walkthrough comes after 5.0 (71, 72). 4.5-bound items stay there (89).
- **Pilot:** 10 adults first, then a classroom pilot (55, 57).
- **Deferred:** Guest Mode (66). Rationalisation: see §7.
- **External institutional, IP or governance changes** need the owner and legal review (71).
- **Other projects:** the `pintar` project is not modified, and `pintar-prod` and `pintar-staging` are left untouched without the owner (66–68).
- **Rejected tools:** claude-mem, Find Skills, third-party Agent Skills and Caveman (108).
- **Kept for later (owner, 1 Dec; documentation only, no build, no change to the current plan):**
  - the **first-experience instrument** (`docs/research/INSTRUMEN-PENGALAMAN-PERTAMA.md`: five questions after each journey, and independent repetition of an equivalent task without help) is kept for the walkthrough after 5.0;
  - **first-use guidance for heads of department, deans and administrators** is approved for future design assessment only: no mandatory tours, and no interruption to current development.

## 7 · Open items
- **PINTAR design language (owner, 2 Dec):**
  - **Direct line between Pete and Daisy:** approved. Daisy keeps the final say on words and Pete on layout and visuals. Anything that changes which data a screen shows, or how it compares learners or results, goes to Sharon, and to Bob for placement.
  - **When the design is refined:** after 4.1 is done, as one refinement batch. Until then, product screens keep the current look, and AR-D to AR-H build in it.
  - **Next week:** Pete reviews the complete PINTAR site and writes his recommendations, as a document only, with no product change. He has not yet been brought back from his pause. Access to staging uses audit-world test accounts only, never real-person data or production, and any credential is entered by Yazid himself.
  - **Points on Pete's mock-ups for that review:**
    - the line from Pemetaan Awal to Uji Penguasaan, since they are different instruments;
    - evaluative sentences about a learner;
    - the class dot plot, against «tidak dibandingkan … bukan peringkat»;
    - access to the question text and learners' chosen answers on the per-question view;
    - restoring Bantuan, Laporkan masalah, ID/EN and Keluar.
- **Production gate PR-22,** including the hosted Auth check (18, 98, 103).
- **PR-23:** L-112 is closed on staging by AR-B (main `40eb7cce`, staging 318). Production shared-computer use waits on a promotion that takes it.
- **IP protection,** parked until 4.1 closes (105).
- **Audit 79:** AR-B to AR-H (99, 111). **Part II is approved in principle**, with its scope set after Part I closes.
- **Session renewal (owner, 7 Dec):** at each completed batch, sessions are renewed from handover packs (docs/coordination/handover/). **Knowledge reconciliation (RECONCILIATION.md) is a mandatory prerequisite for every session retirement, Bob's included**, followed by the new session's three-point continuity check.
- **Sequence after 4.1 (reconciled 16 Dec, owner's instruction of 16 Dec 06:55Z; this line governs where older wording differs).** One order, nothing dropped:
  1. **4.1-closure assurance:** S1 to S4 under the F/G/H plan, the closure record and the authorised read-only production baseline. Formal 4.1 closure is the owner's.
  2. **Audit 79 Part II, preserved:** approved in principle (117); its scope is set by the owner after Part I closes. It is an audit, so it adds assurance, not development. Part II work already done inside F/G/H is named in the closure record and not repeated.
  3. **Rationalisation (54), the first development priority after formal 4.1 closure:** it begins with the shared component foundation and design grammar (owner, 7 Dec), then the focused examination of engineering resilience and verification efficiency (owner, 14 Dec) and test isolation (owner, 11 Dec). Each structural change is a reviewed unit.
  4. **Substantive 4.5 development,** after rationalisation's foundation and the owner's approval.
  - Older wording («follows Audit 79 Part II», «immediately after 4.1») is read through this line: Part II is assurance and rationalisation is the first development.
  - **Parallel where independent (owner, 16 Dec):** all approved audit obligations are preserved. Part II and rationalisation may run in parallel where their dependencies permit. Where an audit examination could materially affect a rationalisation decision, that examination is completed first. No blanket sequential execution where work is genuinely independent, and no change ahead of the assurance findings relevant to it. Bob brings the owner the proposed Part II scope and its dependencies at the appropriate time.
  - **Rationalisation candidate (owner, 16 Dec):** repeated verification caused by documentation-only changes to a candidate is examined during rationalisation. The current acceptance rules are unchanged until then.
- **Rationalisation milestone (54):** see the sequence above; it comes before substantive 4.5 development.
  - **First priority within it (owner, 7 Dec):** «Design once. Build once. Verify once. Reuse everywhere.» The design grammar and a shared component architecture come first, immediately after 4.1 and before any 4.5 build, as a priority rather than a backlog item.
  - The aim is that fundamental behaviours are guaranteed once by shared components, each tested once: anchor landing, focus visibility, tap targets and wrapping, and block presentation. The evidence is plan of record dea50629.
  - Each guarantee is verified once, at its proper level (unit, component or browser), and named with that level in the inventory. The shared foundation is rationalisation's **first deliverable**, not something introduced gradually during 4.5. **From 4.5 onward, every new screen inherits these guarantees by default** (owner, 7 Dec).
  - Until 4.1 closes, only non-code preparation is allowed: the grammar (Pete and Daisy), the «Never» lines (Sharon), and a «Built from» component inventory (Second Eye, between batches). There is no product change in 4.1.
- **Operational policies (owner, 16 Dec; decisions on the eight recommendations in the knowledge base's operations proposals).** Adopted as policy; each becomes operational only when its procedure is written, reviewed and, where stated, demonstrated:
  1. **APPROVED:** a named human stand-in, within the stated containment, inspection and credential restrictions. The name is recorded privately, not in this repository.
  2. **APPROVED WITH CLARIFICATION:** emergency containment begins with the narrowest effective scope. Authority to stop an incident does not authorise access to confidential answer evidence; that access needs separate authorisation.
  3. **APPROVED:** at least 24 hours' notice of planned maintenance, protecting scheduled certifying sittings, with an emergency exception.
  4. **APPROVED WITH CLARIFICATION:** two named watchers and a business-hours human response commitment. Automated monitoring and alerting continue outside business hours, with an emergency escalation route for serious incidents. Staffed 24/7 coverage is not promised.
  5. **APPROVED:** no additional paid monitoring service before the pilot; reassessed on actual evidence.
  6. **APPROVED:** incident severity reflects the nature of harm as well as the number of people affected. The stated immediate escalation and legal-review requirements are preserved.
  7. **APPROVED IN PRINCIPLE:** a standing emergency recovery authorisation is prepared for the owner's review, defining triggers, permitted actions, custody, revocation, review and accountability. Recovery stays restricted to a separate environment. No production overwrite, traffic redirection or promotion without the owner's explicit authorisation.
  8. **APPROVED:** a timed restore rehearsal before real data enters production, verifying restored application functionality, educational evidence and access boundaries, and recording the demonstrated recovery time and recoverable data point.
  - The operational and knowledge-base workstreams stay independent of current development.
- **Owner decisions, 17 Dec (restart):**
  - **Logging unit L1 before S2a:** the shared logging helper applied to the remaining sites in src that log a database or Auth message (about twenty; the account activation route first), with one app-wide static test whose allow-list starts empty. Paired with carry item 19 where it touches the same failure paths. Order is now L1 → S2a → S2b → S3a → S3b → S4.
  - **Guard unit after S2a (test-only):** a check that fails when a preflight step has no CI counterpart or the reverse, and a static-only preflight mode as the single authority for §4 condition 1.
  - **KB-A:** the restricted repository on the free plan under the owner's ownership, ~~write access only for the engineering account~~ superseded (owner, 17 Dec): owner-only; no collaborator and no installed application; the owner copies in and commits himself, detection rather than prevention (the owner's local copy as the reference), and the owner's manual encrypted backup. No paid plan now; reconsidered when the pilot starts.
  - **L2 after S2a, before the guard unit.** Units are counted as built units: sixteen, of which the design units are added when sized.
  - **Design Rules Version 1 APPROVED (owner, 17 Dec).** Order: S2a → L2 → guard unit → D1 (design foundation) → D2 (decision card) → S2b → S3a → S3b → S4; no separate design pass; the approved grammar is implemented, verified and documented across PINTAR before 4.1 formally closes; no further design review cycle. Owner rulings with it:
    - insufficient evidence reads one phrase everywhere, classes included: «Belum dapat disimpulkan» / «Not enough evidence to say yet»;
    - «nobody has sat» is told apart from «too few» only where the reader is already authorised for the same group and period; on any leader's class view (the Dekan's included) the two look the same and no class count is shown in 4.1; subgroup figures read the phrase alone; only the school's own total and sample sizes on results already eligible are shown;
    - a figure withheld for a class or a moved learner carries one neutral reason that points to no learner, class or named objective; Sharon checks the exact wording before it ships;
    - the learner's score reads as an aggregate («5 dari 6»), at most a single progress bar, no per-question boxes; each pass condition carries a text status;
    - suggestions and «Lewati» stay in 4.5; K1's address rule stays for 4.1 (a later correction only from a reliable school-level field);
    - the school administrator keeps reading their own school's aggregate report (metric catalogue MC-1);
    - the permission catalogue and the governing rules are made consistent;
    - every design unit: no unnecessary repetition; no design-review annotations in production; existing authorised functionality and navigation preserved; withheld-result explanations never compromise learner privacy; desktop, mobile, accessibility and both languages verified.
  - **Team working rule (17 Dec):** parallel work wherever it does not compete for the same files or reviewer; nobody waits idle when the next step is clear from the plan.
  - **The new design is part of 4.1 (owner, 17 Dec).** «Apply the new design and this will be part of 4.1. You decide the timing.» This supersedes, for the design, the 7 Dec placement after 4.1. First Pete re-reviews the design grammar and language and submits final recommendations; then Bob sets the way forward, the units and their timing. Each design unit is a reviewed unit under the existing acceptance rules.
- **R-2, retention and deletion (PR-2):** including backup retention (O11), a restore resurrecting deleted data (M-2), and its extension to support records **and to the knowledge base and operational records** (owner, 1 Dec, KB-C: covered without pre-empting the policy or legal decisions). An outstanding policy and production-readiness requirement; counsel per PRQ-3.
- **Knowledge base and continuity (owner, 1 Dec).** Keep it comprehensive in substance and simple in structure; reuse authoritative records; no new governance layer. AR-C stays the priority.
  - **KB-A · Restricted knowledge:** a separate private GitHub repository is approved in principle. Sharon proposes:
    - its structure;
    - access responsibilities and confidentiality boundaries;
    - backup and continuity;
    - how the public index points to restricted records.

    The proposal comes to the owner **before implementation**. Neither repository holds credentials or operational secrets. Sensitive material already in public history is reported separately to the owner, with Sharon's assessment. Removing a file from a branch does not undo past exposure.
  - **KB-A approved (owner, 1 Dec ~11:50Z):** Sharon's restricted-repository proposal (`KB-A-RESTRICTED-REPOSITORY-PROPOSAL.md`, b9bb9315) is approved in principle, on these conditions:
    - least-privilege access and independent review;
    - no credentials or operational secrets in either repository;
    - authorised successors can obtain the restricted knowledge without depending on any AI session;
    - sensitive records are kept out of AI-session contexts that don't need them;
    - historical public-exposure concerns go to the owner separately.
  - **KB-A decisions (owner, 16 Dec):**
    - The private restricted repository is created under the owner's ownership, with the proposed confidentiality restrictions.
    - Before access is finalised, Sharon establishes the minimum permissions actually required. Elevated access for the shared engineering account is not granted by default.
    - Technically enforced branch protection is preferred over review by practice. The options, their costs and any simpler secure alternative go to the owner before any expenditure.
    - An owner-controlled local clone, an encrypted offsite backup and private human succession arrangements are supported in principle. The specific backup workflow change comes to the owner for approval before implementation.
    - No credentials, keys, tokens or personal data in either repository.
  - **KB-G · Consolidating working records (owner, 1 Dec):** working records reach main daily or at milestones, through docs-only PRs. **Main holds the latest authoritative record.** Work in progress since that merge is on the working branch, clearly marked as such.
  - **Merging daily knowledge-base consolidations (owner, 1 Dec):**
    - **Bob may merge routine documentation-only knowledge-base consolidations** once Sharon passes the confidentiality review and CI is green.
    - **Covers:** recording existing approved decisions, updating handovers, and preserving engineering evidence.
    - **Does not cover:** new product decisions, policy changes, or changes to existing approval boundaries.
    - Any change to code, workflows, `CLAUDE.md` or `.claude` stays under the existing governance.
    - Completed consolidations are reported in normal status updates; no separate approval is needed.
  - **The First Experience vision** is preserved in the knowledge base as product philosophy, **not** as a governance requirement.
  - **KB-E · Public-history sweep (Sharon, `KB-E-PUBLIC-HISTORY-SWEEP.md` d81f2259); recommendations approved (owner, 1 Dec):**
    - the owner's personal email is replaced in current records by a role-based address, through new commits. The workflow and the protected request file go through the existing authorisation;
    - the scanner's personal-information rule is improved, under Sharon's independent review;
    - future commits use non-personal author emails;
    - restricted finding detail moves to the private repository once it exists;
    - **no history rewrite is authorised.**

    **The sweep's limits, as recorded:** it covered every branch, commit and text blob, deleted files included. It **did not** examine pull-request refs, forks, comments, Actions logs and artifacts, binary files, home addresses, or generic high-entropy strings. **Those sources are unexamined, not verified clean.**
  - **Owner decisions, 1 Dec (~15:20Z):**
    - **Scanner email rule:** approved as Sharon's narrowly scoped correction:
      - the allow-list entry is scoped to the two functional files;
      - GitHub's no-reply addresses are allowed;
      - nothing broader.

      The optional CI author-email check (a workflow change) is **deferred until there is demonstrated need**.
    - **Safeguarding (KB-B):** the outline is approved. **A named safeguarding contact and an alternate are required before a school activates sensitive reporting** (the owner's recommendation, carried into the policy). It is finalised with Dr Gladys's educational input and appropriate legal advice.
    - **The restricted repository (KB-A):** proceed as agreed.
    - **The backup and recovery jobs** (PR-4, PR-5, PR-6 and PR-27) stay explicitly visible as production-readiness conditions. **Documenting that they exist is never confirmation that they operate.**
  - **KB-B · Learner-safeguarding policy:** approved for preparation. Sharon leads, with Daisy's contribution and Dr Gladys's educational input. It covers:
    - institutional responsibilities;
    - confidentiality;
    - sensitive reporting;
    - human oversight;
    - the limits of PINTAR's responsibility.

    It informs PINTAR Support. It adds no unapproved functionality and does not interrupt AR-C. Any legal or external engagement stays under existing authorisation.
  - **KB-D · Audit and verification continuity:** consolidating the synthetic world, the journeys and the evidence onto main is supported. Preserving verification means preserving the ability to reproduce it. The proposal, including any workflow change, comes for separate approval.
  - **KB-E · Step 1a:** Sharon's confidentiality verdict, then full verification, then a request for merge authorisation. Main becomes authoritative once the consolidation is accepted. Being publicly available already does not remove the need for review before further publication.
  - **KB-F · Sol's two assessments** come once the knowledge base is complete:
    1. **Knowledge preservation:** architectural, educational, operational and historical knowledge.
    2. **Continuity:** can an independent engineer, using only the knowledge base and the repository, understand PINTAR, find its current state and resume authorised work safely?

    Material gaps are corrected. A collection of documents is not proof of continuity; using them successfully is.
- **Efficiency measures:** the Agent Skills measurement runs to 10 Dec; G and H1 come after that, with Sharon's clearance (108, 109).
- **D-7:** counsel questions and fees (85).
- **Smaller pending items:**
  - post-4.1 compatibility items (69);
  - the O-5 accommodations review (59);
  - the 90b items still awaiting approval;
  - the K5 Vercel plan (67);
  - the username wording (77).
- **Delegated merge and staging: trial approved (ruling 117).** Its effectiveness is judged on engineering outcomes.
- ~~Owner, to decide: may a batch's merge and staging promotion be delegated?~~
  - **Proposed condition:** Sharon PASS, Daisy PASS, and green ci and journeys on the frozen candidate. The owner is informed afterwards, and production stays the owner's without exception.
  - **Why:** staging holds only synthetic data, and a merge commit can be reverted.
  - **Until decided,** the merge stays with the owner.
- **«kamu» on SD learner pages:** Daisy settles its age-appropriate use, keeping appropriate formality in official records and communications (ruling 117).
- **To reconcile:**
  - 46 and 74 read together, which are compatible: limits apply only where set.
