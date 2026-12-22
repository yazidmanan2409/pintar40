# The 4.1 closure record (handover at formal closure)

**Standing: PREPARED, NOT COMPLETE.** This is the page a newcomer reads to establish the starting state after PINTAR 4.1 without reconstructing it from branch histories or messages. **Its blanks are filled at formal closure** by the person named in each row, and nothing in it is a fact until its row is filled and confirmed. What is already known is entered, with its source and the date it was read. Where a source is a record on a branch, the branch and the date are named, because the copy on main may be older (see §6). Nothing here authorises a production change or any release.

**Prepared 16 Dec 2026 by Pete from the repository and the plan of record. TO VERIFY: Bob** for every row marked «confirm».

## 1 · The accepted commit and its evidence (filled at closure)

| Item | Value | Source to link | Filled by |
|---|---|---|---|
| The closing unit (the last unit of 4.1) | _to fill_ (the F/G/H order ends with S4) | AUDIT-79-AR79-PLAN | Bob |
| The accepted commit on main (full sha) and its merge pull request | _to fill_ | GitHub; the plan of record's merge entry | Bob |
| Main ci on that commit: run id, conclusion, time read | _to fill_ (quote only the API's `conclusion`, with the time read) | the run | Bob |
| Journeys on that commit: run id, `RELEASE_SHA` confirmed | _to fill_ | the run's log | Bob / Z-UX |
| Security verdict (FINAL) pinned to «unit-rN @ sha» | _to fill_ | Sharon's review record (`docs/coordination/reviews/sharon/`) | Sharon |
| Words and screens verdict pinned to the same | _to fill_ | Daisy's record | Daisy |
| Independent walk | _to fill_ | the walk record | Z-UX |
| The full-suite evidence on the closing tree (the preflight's last line, or the complete PR CI, per ACTIVE-GOVERNANCE §4 as amended 16 Dec) | _to fill_ | the preflight run directory | Second Eye |
| Staging S8 verdict (read-only AFTER matched BEFORE) | _to fill_ | Sharon's S8 record | Sharon |

**Entry conditions:** every row above is pinned to a unit revision and a sha, as [B · Governance §2b](B-governance.md) requires.

## 2 · The last verified states (filled at closure; known values as of 16 Dec)

| | Known value | Read | To fill at closure |
|---|---|---|---|
| **main** | `666a6336` (CI-T2, #91) | 16 Dec, from GitHub | the closing sha (§1) |
| **staging** | migration 337, latest `20270202100000`, synthetic data only | plan of record, 14 Dec (P1 AFTER) | the migration count and latest at closure, with Sharon's AFTER record |
| **production** | migration 111, **untouched**; no real results held | last stated in the readiness register and the plan of record (TO VERIFY: Bob, read-only, at closure) | the state at closure; production is the owner's to read |
| **Branch protection and required check** | main requires the verdict from a pull_request-event run | plan of record, 15 Dec | confirm |
| **Open pull requests** | see §3 | GitHub | the list at closure |

## 3 · What remains open, and who owns each item (filled at closure; known items as of 16 Dec)

**Class:** **D** = needs a decision (the owner's unless stated); **F** = carried forward with a named follow-up; **B** = blocks a safe handover (must be closed or decided first).

| Item | Class | Owner | Source |
|---|---|---|---|
| **Live records not yet on main**: the plan of record, governance, register and ledger on main are older than the working branch; PR #56 (the 7 Dec consolidation) is open | **B** | Bob / owner (decide: merge, or name the branch the live record) | [GAPS](GAPS.md); README §4 |
| **Production gate PR-22** and the readiness register's open items | D | owner | PRODUCTION-READINESS-REGISTER |
| **R-2, retention and deletion** (with backups and a restore that resurrects deleted data), and legal items PR-1 and PR-19 | D | owner with counsel | register; ACTIVE-GOVERNANCE §7 |
| **The four operating procedures** (access, maintenance, alerting, incident response) | D | owner | [PROPOSALS-OPERATIONS](PROPOSALS-OPERATIONS.md) |
| **Recovery rehearsal items** (restore of files, settings and secrets; point-in-time recovery) | D / F | owner, Sharon | the register rows PR-7 to PR-9 |
| ~~**The restricted repository (KB-A)** is approved and not created~~ Created 17 Dec by the owner; first records transferred and verified | D | owner, Sharon | ACTIVE-GOVERNANCE §7 |
| **Setup from zero re-run green by a fresh reader** on the closing commit | F | Pete with a fresh reader; Bob observes | [COLD-TAKEOVER](COLD-TAKEOVER.md) |
| **CI-W54322**, the port fault: root cause open | F | Second Eye | F · Development §3 |
| **PR #57**, the one-line CLAUDE.md clarification | D | owner | GitHub; plan of record |
| **Revision 3.4 of the roadmap** (a proposal) and the roadmap direction documents | D | owner | I · Roadmap |
| **Narrower head-of-department read**, and **least privilege for learner evidence** beyond P1 | D | owner, with Sharon's inventory review | plan of record, 14 Dec |
| **The Paper contract** (approved in principle; no implementation authorised) | D | owner | plan of record, 14 Dec |
| **Randomisation hardening** (exact reproducibility of the administered form) parked; no migration in 4.1 | F | owner / rationalisation | plan of record, 13 Dec |
| **Decisions 9 to 11 of the F/G/H plan** (deferred) | D | owner | plan of record, 14 Dec |
| **The professional-learning assessment policy** (approved 22 Dec, not built) | F | Bob | [EDUCATIONAL-EVIDENCE-POLICY §6](EDUCATIONAL-EVIDENCE-POLICY.md) |
| **Rationalisation**: shared component foundation, engineering resilience, verification efficiency, test isolation | F | Bob | I · Roadmap §2a |
| **IP protection** (parked until 4.1 closes) | D | owner | ACTIVE-GOVERNANCE §7 |
| **AI reverse-engineering reassessment (PR-26)** before every major release | F | Sharon | ACTIVE-GOVERNANCE §5 |
| **Items still marked «TO VERIFY»** in the knowledge base | F | the owner named in each | [GAPS](GAPS.md) |

_The list above is what the records show on 16 Dec. At closure, Bob and each owner add what the final units leave open and strike what is closed (strike through, never delete)._

## 3a · Accepted exceptions and limitations (strike through, never delete)

| Exception or limitation | What the learner sees | Requirement excepted | Decision | Follow-up |
|---|---|---|---|---|
| A refused start whose reason is not named | One neutral line with the way back, not the reason, and no error page; or, where the screen already sends the learner on, that page. ~~**Delivered by the «Mulai» unit; strike this sentence when it is merged:** until then a refused start can still show an error page~~ Delivered by the «Mulai» unit (PR #152). The cases that are not named: the standalone start screen where the learner holds no sitting of their own; an assignment ended or taken from the learner where no sitting of their own there shows it (a learner who holds their own sitting on a standalone quick assessment reads the reason by name); the refusals `may_start_assessment` does not give (an Uji Cepat whose material was withdrawn or is no longer shared); and a screen that sends the learner on before a line could be drawn. A suspended person is never named, by ruling | `docs/post-4.1/AUDIT-79-AR79-PLAN.md` line 143: «a refusal at press time is shown by name» | Owner, 22 Dec, verbatim: «Option A approved. Record this as an explicitly accepted exception to the named-refusal requirement for 4.1. Carry the more precise explanation forward for consideration during rationalisation. No additional scope. Proceed as planned.» | Post-4.1: name the reason for these refused starts; considered during rationalisation; needs a database change for some of them |
| A suspended person's «Mulai», pressed with JavaScript | The error page. The start is refused and no sitting is made | No error page for a refused start | Chief Architect's ruling, 22 Dec: a stated limit of PR #152. The same before that unit, and for the report form's «Kirim» | After 4.1 |
| A refusal page reloaded after the teacher reopens | It still says there is nothing to start here; the way back works | None named | Chief Architect's ruling, 22 Dec: a stated limit of PR #152 | After 4.1 |
| The author name set automatically by the environment on commits | Nothing: it is in the commit history only | The repository's rule on identifiers, for this name only; the rule for everything we write is unchanged | Owner, 22 Dec, verbatim: «Historical commits: leave untouched permanently.» «Remaining 4.1 commits: retain the existing authorship configuration.» «Closure record: document the automatic attribution as an accepted limitation.» Reason: «Preserving repository history, commit verification and the integrity of our acceptance evidence is far more important than removing the author name.» «No further investigation or development time should be spent on this before closure.» | Post-4.1: «establish a consistent authorship and attribution policy that preserves accurate provenance and commit verification» |
| One intermittent failure of a «Mulai» test (A2B-SP2): **UNRESOLVED** | Not established | None named | Owner, 22 Dec: «Unless new evidence establishes its cause and demonstrates its resolution, it should remain classified as unresolved.» | Evidence only: One way of making it fail was reproduced locally and removed (a leftover of our own fixture; the same state fails without the change and passes with it). CI never recorded its own reason, so it is not established that this caused the CI failures; the test now prints the server's reason if it fails again. |
| The primary-school tour promises what the result page does not show (the tour is not in use) | A tour step says the results show what has been mastered; the result page shows no such label | Ledger row L-15 (AR-79 plan) | Owner, 22 Dec, verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.» | After 4.1 |
| No report link on the error page | A reference code and no «Laporkan masalah» link. Its learner sentence is corrected in S4; only the link is excepted | Ledger row L-32 (AR-79 plan) | Owner, 22 Dec, verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.» | After 4.1 |
| A key change is shown as letters | Staff only: the old and new key as letters, with the choices listed above them | Ledger row L-72 (AR-79 plan) | Owner, 22 Dec, verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.» | After 4.1 |
| No AI allowance shown before a draft request | Staff only: the remaining allowance is not shown; a refusal says when the limit is reached | Ledger row L-85 (AR-79 plan) | Owner, 22 Dec, verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.» | After 4.1 |
| Two English phrases read awkwardly | «a direction to think in» and «An Admin PINTAR» in English | Ledger row L-146 (AR-79 plan) | Owner, 22 Dec, verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.» | After 4.1 |
| A figure withheld for privacy reads as not yet concluded | «Belum dapat disimpulkan.» / «Not enough evidence to say yet.», with one neutral reason for the block. Deferred «preserving the shared privacy protection». For a future review the owner suggests «No conclusion can be drawn yet» as a neutral English, without revealing why a figure is withheld; Sharon confirms its suitability in all contexts then | Ledger row L-97 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| A section letter differs between two leader pages | The same section is E on one page and D on the other | Ledger row L-138 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| A wrapped breadcrumb line starts with a separator | At phone width a line starts with «/» | Ledger row L-05 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| A long sentence appears twice on the key-correction page | Staff only: the same sentence once per option | Ledger row L-73 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| The year-end review repeats a line | Staff only: «4 naik ke 8A · 2027/28» twice | Ledger row L-95 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| The same repetition in English, and a verb that does not agree | Staff only: «4 up to 8A · 2027/28» twice, and «have» for one class | Ledger row L-137 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |
| An empty list in the school summary | A screen reader meets an empty list in the cohort section | Ledger row L-139 (AR-79 plan) | Owner, 22 Dec: deferred as an accepted exception. «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.» | After 4.1 |

## 3b · How 4.1 is closed (owner, 18 Dec)

The fresh-reader exercise is genuinely independent: a fresh session with no history, the repository and the knowledge base only, no team member, and nothing prepared beyond the knowledge base. The 19 units are verified without another development cycle, each finding classed as a genuine closure blocker or carried forward. Valid existing evidence is reused. The owner gets one consolidated decision list and a proportionate package. Formal closure and production activation are separate owner decisions.

## 3c · Owner actions after closure

- A one-time cleanup, by the owner directly on GitHub, of the affected pull request descriptions: a footer added by the tooling. Once the owner has cleaned a description nobody on the team edits it again, because each save adds the footer back. The list of affected pull requests is given to the owner at closure (Bob).
- **Branches the closure clean-up keeps** (to be completed at closure, Bob): `claude/design-final` (the earlier handbook drafts under `docs/handbook/`, 39 files, not on main); `claude/bob-41-master-plan` (the historical decision record); `claude/gracious-lamport-0m1qjr` (Sharon's records, as CLAUDE.md names it); `claude/ledger-recon` (the S4 acceptance list); `lane-daisy-k1-prep` (the S4 words); `claude/audit-79-world` (the walk records).

## 4 · The first authorised work after 4.1

**Decided (owner, 16 Dec): after formal 4.1 closure, rationalisation is the first development priority, beginning with the shared-component foundation.** This reaffirms the direction of 7 Dec (06:30Z) and supersedes ruling 54's order where the two conflict. The owner also asked that Audit 79 Part II work is preserved and sequenced, not dropped. **The order is in ACTIVE-GOVERNANCE §7, «Sequence after 4.1» (live copy on `claude/bob-41-master-plan` until the records refresh reaches main):** 4.1-closure assurance; Audit 79 Part II, preserved (approved in principle; its scope is set by the owner after Part I closes; it adds assurance, not development); rationalisation, the first development priority; substantive 4.5. **Part II work already done inside F/G/H:** none; Part II has not started (ruling 99; plan of record header). Verified by Bob, 16 Dec. **Decided (owner, 16 Dec):** Part II and rationalisation may run in parallel where their dependencies permit; an audit examination that could materially affect a rationalisation decision is completed first (ACTIVE-GOVERNANCE §7).

Earlier records, kept for the history: ~~ACTIVE-GOVERNANCE §6 and §7 and ruling 54: Part II first, then rationalisation, then substantive 4.5 work.~~ The release doctrine recorded for the roadmap: 4.1, then engineering rationalisation, then 4.5, 4.8, 5.0, Beta 1, Beta 2, Release Candidate, Public Release.

**Still to fill at closure:** the date and authority to build. **Approval of a direction is not authority to build or release it** ([B · Governance §1a](B-governance.md)).

## 5 · Who confirms the closing baseline

| Part | Confirmed by | Date and record |
|---|---|---|
| The commit, the runs and the open-item list | Bob | _to fill_ |
| Security and staging state | Sharon | _to fill_ |
| Words, screens and the design records | Daisy | _to fill_ |
| Setup from zero and the technical statements | Second Eye | _to fill_ |
| The decisions in §4 and every class **D** item | the owner | _to fill_ |

## 6 · Where the live records are

**Check this before trusting any page that says «on main».** On 16 Dec the plan of record, ACTIVE-GOVERNANCE, the readiness register, the ledger and the AR79 plan on main were older than the copies on `claude/bob-41-master-plan`; PR #56 was open. A reader should compare a record's last entry date with the latest date in HANDOVER, and read the live copy from the branch named in [README §4](README.md) until the working records reach main. Restricted records (security finding detail, production protection items, commercial and partner detail) are **not** in this repository and are named by class only; they are held in the restricted location (KB-A) once it exists.
