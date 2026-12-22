# PINTAR 4.1: final closure verification directive (owner, 22 December 2026)

> **Standing: APPROVED by the owner, 22 December 2026.** The owner's text, word for word, except: eight rows are held in the restricted record until their correction is verified (C07, C08, C10 to C14, D06); the example record is left blank; one person outside the team is described by role; one line on a confidential matter and the owner's covering note are left out. It adds no functionality and does not widen 4.1.
>
> The owner's three questions: **(1) Did we build everything we agreed to build? (2) Does it actually behave as intended? (3) Can someone independent of the original developer establish that from the evidence?** «No green by assertion. Green by evidence.»

# **PINTAR 4.1 — Final Closure Verification Directive**

**To:** Bob, Pete, Sharon, Second Eye, Daisy and Z-UX\
**Authority:** Owner\
**Objective:** Demonstrate that PINTAR 4.1 has fulfilled every approved requirement and is ready for formal acceptance and handover.

## **1. Non-negotiable verification principles**

1.1. Do not assume that a previously passed test, merged pull request or approved development unit proves that its original requirements were fully implemented.

1.2. Every approved requirement must be traced from its original authoritative source through specification, implementation, verification and final disposition.

1.3. Where a requirement was omitted from a specification, the omission does not constitute approval to defer it.

1.4. Verify observable behaviour, not merely the presence of code, components, tests or documentation.

1.5. A test must demonstrate the intended behaviour. A test that passes without exercising that behaviour is not valid evidence.

1.6. All findings must distinguish independently verified facts, developer assertions, assumptions and unverified matters.

1.7. Reuse valid existing verification evidence where its applicability to the final version can be established. Do not repeat expensive work merely to produce a new timestamp.

1.8. No material defects may be silently deferred. Exceptions require explicit owner approval.

1.9. No new functionality, speculative architecture, broad refactoring or future roadmap implementation is authorised by this directive.

1.10. The owner alone formally accepts 4.1.

# **A. Requirements reconciliation**

**Lead: Pete | Independent review: Bob and Sharon**

| ID  | Verification task                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------- |
| A01 | Inventory every approved 4.1 requirement.                                                                                       |
| A02 | Reconcile all 19 original development units against their original approved scope.                                              |
| A03 | Account for all subsequent approved corrections and supplementary work.                                                         |
| A04 | Reconcile all applicable owner rulings.                                                                                         |
| A05 | Reconcile all applicable Audit 79 findings.                                                                                     |
| A06 | Reconcile Design Grammar Version 1 against the original approved document, not merely subsequent implementation specifications. |
| A07 | Identify requirements omitted, narrowed, misinterpreted or silently deferred during development.                                |
| A08 | Confirm that every approved exception has an identifiable owner decision.                                                       |
| A09 | Confirm that no requirement is marked complete solely because its parent development unit was merged.                           |
| A10 | Identify contradictory, obsolete or superseded requirements and state their authoritative replacements.                         |
| A11 | Confirm that deferred 4.5 and 5.0 requirements have not been mistakenly represented as delivered.                               |

**Required evidence:** A consolidated requirements traceability matrix, referencing original approvals, implementation locations, verification evidence and dispositions.

This reconciliation must begin with the original requirements, not with what the development team happens to have built.

# **B. Educational correctness**

**Lead: Sharon | Verification: Second Eye and Z-UX**

| ID  | Verification task                                                                                                       |
| --- | ----------------------------------------------------------------------------------------------------------------------- |
| B01 | Single-answer scoring correctness.                                                                                      |
| B02 | Multi-answer scoring correctness.                                                                                       |
| B03 | Mandatory-question conditions and pass thresholds.                                                                      |
| B04 | Consistency between assessment results, mastery conclusions and certificates.                                           |
| B05 | Correct distinction between certifying assessments and practice.                                                        |
| B06 | Initial mapping results and resulting learning recommendations.                                                         |
| B07 | Answer-key correction and recalculation of affected results.                                                            |
| B08 | Appropriate preservation of historical evidence after corrections.                                                      |
| B09 | Correct treatment of exhausted attempts and authorised additional attempts.                                             |
| B10 | Correct handling of professional-learning participants.                                                                 |
| B11 | Correct exclusion of late, rejected or otherwise non-qualifying responses from scoring.                                 |
| B12 | Consistency of educational figures across learner, teacher, leader and administrative views.                            |
| B13 | Correct treatment of insufficient evidence, missing evidence and withheld evidence.                                     |
| B14 | No misleading educational conclusions from unavailable or incomplete evidence.                                          |
| B15 | Correct capture and interpretation of existing assessment response and interaction evidence, within approved 4.1 scope. |
| B16 | No unapproved disclosure of answers, answer keys or worked solutions in certifying assessments.                         |

**Required evidence:** Independently calculated expected results compared against actual database records and displayed outcomes, using known synthetic assessment scenarios.

Do not use the same scoring implementation to calculate both the expected result and the actual result.

# **C. Assessment continuity and answer integrity**

**Lead: Second Eye | Independent review: Sharon | Observed journeys: Z-UX**

| ID  | Verification task                                                                                                                   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- |
| C01 | Accepted answers survive normal page reloads.                                                                                       |
| C02 | Accepted answers survive permitted device changes.                                                                                  |
| C03 | Genuine internet interruption is handled truthfully.                                                                                |
| C04 | Same-device recovery of unsent answers works within existing rules.                                                                 |
| C05 | Ended authentication sessions are detected and communicated correctly.                                                              |
| C06 | Further answering stops when required after session termination.                                                                    |
| C07 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C08 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C09 | Duplicate or repeated transmissions do not corrupt results.                                                                         |
| C10 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C11 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C12 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C13 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C14 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| C15 | Held and resumed assessments obey approved maintenance rules.                                                                       |
| C16 | Emergency maintenance and interrupted submissions behave according to approved policy.                                              |
| C17 | Refused starts display accurate, safe and actionable messages.                                                                      |
| C18 | The original intermittent «Mulai» failure remains correctly classified unless its cause is actually established.                    |
| C19 | All applicable cases above are verified across Pemetaan Awal, Uji Cepat, Uji Penguasaan and practice.                               |
| C20 | Previously accepted limitations are accurately documented without overstating guarantees.                                           |

**Required evidence:** Observed browser journeys, authoritative database comparisons, regression tests and demonstrated failure-before-fix where applicable.

Particular attention must be given to the scenarios recently discovered by Z-UX.

# **D. Security, privacy and authorisation**

**Lead: Sharon**

| ID  | Verification task                                                                                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01 | Institution isolation across supported application and database access paths.                                                                         |
| D02 | Role-based permissions reflect approved authority boundaries.                                                                                         |
| D03 | Unauthorised actions are refused by authoritative server or database controls.                                                                        |
| D04 | Direct navigation cannot bypass restrictions imposed by the interface.                                                                                |
| D05 | Account suspension, termination and role changes take effect correctly.                                                                               |
| D06 | *(held in the restricted record until its correction is verified; the wording is with the item's lead and reviewers)* |
| D07 | Protected learner information is not disclosed through reports or summaries.                                                                          |
| D08 | Withheld figures cannot be reconstructed from surrounding displayed totals in violation of approved rules.                                            |
| D09 | Printed and exported information respects the same privacy rules as screen views.                                                                     |
| D10 | Assessment answers and answer keys are disclosed only to authorised users.                                                                            |
| D11 | Certificate issuance, verification, revocation and reissuance respect approved authority.                                                             |
| D12 | Sensitive certificate correction reasons are cleared as intended.                                                                                     |
| D13 | Refusal and error messages do not disclose confidential account or institution information.                                                           |
| D14 | Existing accountability and audit requirements are fulfilled.                                                                                         |
| D15 | Secrets, credentials, real personal information and restricted materials are not inadvertently exposed in public repositories or generated artifacts. |
| D16 | Accepted security limitations are clearly separated from verified security guarantees.                                                                |

**Required evidence:** Relevant positive and negative access tests, authoritative permission references, synthetic cross-institution scenarios and documented security verdicts.

Sensitive reproduction details must remain in restricted records.

# **E. Complete human journeys**

**Lead: Z-UX | Support: Daisy and Second Eye**

Verify each journey from the user's actual starting point to its meaningful conclusion.

| ID  | Journey                                                        |
| --- | -------------------------------------------------------------- |
| E01 | New institution setup.                                         |
| E02 | Account creation and activation.                               |
| E03 | Sign-in, sign-out and PIN recovery.                            |
| E04 | Institution, staff, class and learner configuration.           |
| E05 | Learner enrolment and applicable transfers.                    |
| E06 | Lesson creation, approval and publication.                     |
| E07 | Assessment creation, approval and availability.                |
| E08 | Learner initial mapping and recommended learning.              |
| E09 | Reading and practice.                                          |
| E10 | Formal assessment and results.                                 |
| E11 | Additional attempt and recovery scenarios.                     |
| E12 | Teacher examination of learner and class evidence.             |
| E13 | School leader examination of institutional evidence.           |
| E14 | Certificate issuance and external verification.                |
| E15 | Certificate correction, revocation and reissuance.             |
| E16 | Professional lessons and assessments for teachers as learners. |
| E17 | Maintenance, interruption and authorised resumption.           |
| E18 | Problem reporting and review.                                  |
| E19 | Approved account lifecycle actions.                            |
| E20 | Completion of relevant journeys across mobile and desktop.     |

**Required evidence:** Starting state, role, actions, expected outcome, observed outcome and relevant screenshots or execution records.

Where a journey crosses several development units, verify the complete journey rather than the isolated units.


# **F. Design Grammar Version 1**

**Lead: Pete and Daisy | Independent visual verification: Z-UX**

| ID  | Verification task                                                                              |
| --- | ---------------------------------------------------------------------------------------------- |
| F01 | Reconcile every approved design rule against its original source.                              |
| F02 | Account for all 74 identified pages and establish inventory completeness.                      |
| F03 | Verify desktop and mobile presentation.                                                        |
| F04 | Verify Indonesian and English presentation.                                                    |
| F05 | Verify relevant differences between roles.                                                     |
| F06 | Verify sign-in, activation, loading, empty, error and refusal states.                          |
| F07 | Verify printed views.                                                                          |
| F08 | Verify headings, hierarchy and primary actions.                                                |
| F09 | Verify navigation and row-link affordances.                                                    |
| F10 | Verify shared decision-card conventions.                                                       |
| F11 | Verify evidence-basis information, including relevant assessment, population and time context. |
| F12 | Verify participation presentation against the approved rules.                                  |
| F13 | Verify pass conditions and assessment result presentation.                                     |
| F14 | Verify sufficient, insufficient and withheld evidence presentation.                            |
| F15 | Verify approved educational terminology.                                                       |
| F16 | Verify readable layouts without obscured or overlapping content.                               |
| F17 | Verify accessible keyboard navigation, labels and relevant screen-reader behaviour.            |
| F18 | Verify that no displayed instruction promises an action or outcome PINTAR cannot deliver.      |
| F19 | Account for every proposed design exception.                                                   |
| F20 | Reconcile final visual behaviour with the accepted Design Grammar source.                      |

**Required evidence:** Page-by-page compliance matrix, with screenshots or equivalent observable evidence and explicit exception references.

Older code that complies with the design rules is acceptable. New shared components alone do not establish compliance.

# **G. Test integrity — verify the verification**

**Lead: Second Eye | Independent challenge: Sharon**

This is one of the most important sections, given our previous experience.

| ID  | Verification task                                                                                             |
| --- | ------------------------------------------------------------------------------------------------------------- |
| G01 | Each material regression test exercises the condition it claims to verify.                                    |
| G02 | Tests do not pass merely because a component exists or a page loads.                                          |
| G03 | Asynchronous interfaces are inspected after the meaningful state has resolved.                                |
| G04 | Security tests include actual unauthorised attempts.                                                          |
| G05 | Educational correctness tests compare outcomes with independently established expectations.                   |
| G06 | Previously discovered defects have corresponding permanent regression protection.                             |
| G07 | Critical regression safeguards demonstrate failure when the protected behaviour is deliberately broken.       |
| G08 | Skipped tests, expected failures and exclusions are explicitly disclosed.                                     |
| G09 | Test data represents the conditions the test claims to cover.                                                 |
| G10 | Tests do not manufacture impossible product states without clearly identifying the test's limited purpose.    |
| G11 | The original approved assertion is preserved when tests are updated.                                          |
| G12 | Outdated assertions are distinguished from genuine product defects.                                           |
| G13 | Intermittent failures are not declared resolved merely because a subsequent run passes.                       |
| G14 | Infrastructure failures are distinguished from product failures, with evidence supporting the classification. |
| G15 | Test coverage is not misrepresented as requirements coverage.                                                 |
| G16 | Previously approved verification exceptions remain applicable to the final version.                           |

**Required evidence:** Test references, relevant execution logs, deliberately induced failure evidence where appropriate, and independent reviewer verdicts.

No requirement may be marked verified merely because it has several associated tests.

# **H. Engineering and verification infrastructure**

**Lead: Second Eye | Review: Bob and Sharon**

| ID  | Verification task                                                                                         |
| --- | --------------------------------------------------------------------------------------------------------- |
| H01 | Automatic pre-run checks operate as approved.                                                             |
| H02 | Database availability is actually tested.                                                                 |
| H03 | Required database reset and cleanliness conditions are enforced.                                          |
| H04 | Missing required environment settings are detected before expensive runs.                                 |
| H05 | Port checks actually examine the relevant ports.                                                          |
| H06 | Conflicting test processes cannot contaminate one another.                                                |
| H07 | Invalid test-run subdivisions are refused or explicitly identified.                                       |
| H08 | Selected test runs are not represented as full verification.                                              |
| H09 | Exact diagnostic output is preserved when verification fails.                                             |
| H10 | Deliberate failure scenarios demonstrate that preventive checks themselves cannot falsely report success. |
| H11 | Test and journey evidence is traceable to the exact version tested.                                       |
| H12 | Applicable automated checks and complete journeys pass on the final candidate.                            |
| H13 | Changes after verification are evaluated for their effect on existing evidence.                           |
| H14 | The final release candidate is identified by an immutable commit SHA.                                     |

**Required evidence:** Actual execution logs and demonstrated detection of relevant infrastructure faults, not merely documentation describing the safeguards.

# **I. Environment and release-state reconciliation**

**Lead: Bob | Independent review: Sharon**

| ID  | Verification task                                                                      |
| --- | -------------------------------------------------------------------------------------- |
| I01 | Identify the exact accepted candidate commit.                                          |
| I02 | Identify the last independently verified staging deployment.                           |
| I03 | Identify the last independently verified production deployment.                        |
| I04 | Record the migration state of each existing environment.                               |
| I05 | Identify any differences between repository and deployed versions.                     |
| I06 | Document any unmerged or undeployed changes.                                           |
| I07 | Confirm that no real-school production activation has occurred without owner approval. |
| I08 | Record existing branch heads and outstanding work.                                     |
| I09 | Record scheduled actions and automation status.                                        |
| I10 | Preserve essential handover branches, including Pete's handbook drafts.                |
| I11 | Distinguish development closure from deployment and operational readiness.             |

**Required evidence:** Commit references, deployment records, migration references and environment inventories.

No deployment is authorised solely by this closure sweep. The independent delivery-path rehearsal remains a separate responsibility.

# **J. Knowledge base and human maintainability**

**Lead: Pete | Independent fresh reader**

| ID  | Verification task                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------ |
| J01 | Knowledge base accurately reflects the final candidate.                                                |
| J02 | Original owner decisions and subsequent amendments remain traceable.                                   |
| J03 | Superseded information is clearly identified.                                                          |
| J04 | Known limitations are accurately described.                                                            |
| J05 | Architectural authorities and critical responsibilities are discoverable.                              |
| J06 | Development setup instructions remain usable.                                                          |
| J07 | Test and verification instructions reflect actual operation.                                           |
| J08 | Deployment, migration and recovery instructions identify their prerequisites and authority boundaries. |
| J09 | An independent fresh reader can locate authoritative requirements without conversational briefing.     |
| J10 | The fresh reader can identify how a requirement maps to implementation and verification.               |
| J11 | Outstanding work is clearly prioritised, with ownership and dependencies.                              |
| J12 | Handbook drafts are preserved for subsequent continuation.                                             |
| J13 | Restricted information is retained in appropriate private records.                                     |
| J14 | No secret or restricted information is included in public handover artifacts.                          |

**Required evidence:** Knowledge-base references and the independent fresh-reader report, including what the reader could not establish.

The fresh-reader report must not be rewritten to conceal difficulties encountered.

# **K. Engineering retrospective**

**Lead: Pete | Contributions: All team members**

| ID  | Verification task                                                                      |
| --- | -------------------------------------------------------------------------------------- |
| K01 | Cover the whole available development history, not merely recent 4.1 units.            |
| K02 | Separate genuine technical discoveries from avoidable engineering mistakes.            |
| K03 | Identify repeated mistakes despite previously documented lessons.                      |
| K04 | Identify false-green verification incidents.                                           |
| K05 | Identify failures of requirements traceability.                                        |
| K06 | Identify wasted reruns, interrupted execution and preventable infrastructure failures. |
| K07 | Identify shared incorrect assumptions between implementers and reviewers.              |
| K08 | Distinguish root causes from symptoms and consequences.                                |
| K09 | Quantify impacts only where supporting evidence exists.                                |
| K10 | Identify the actual preventive safeguard for each material lesson.                     |
| K11 | Identify whether the safeguard is implemented, verified or still outstanding.          |
| K12 | Explain why previously established safeguards failed where mistakes recurred.          |
| K13 | Assign an owner to outstanding corrective measures.                                    |

**Required evidence:** Incident references, actual corrective measures and proof that implemented safeguards work.

**A documented lesson without an implemented and verified safeguard is an outstanding lesson, not a completed one.**

# **L. Final acceptance and handover**

**Lead: Bob | Independent verdicts: Sharon, Daisy and Z-UX**

| ID  | Verification task                                                                        |
| --- | ---------------------------------------------------------------------------------------- |
| L01 | All 19 original units reconciled and accounted for.                                      |
| L02 | All supplementary approved corrections accounted for.                                    |
| L03 | No unapproved material defect, omitted requirement or unresolved acceptance failure.     |
| L04 | All accepted exceptions traceable to explicit owner rulings.                             |
| L05 | Final verification evidence applies to the exact candidate SHA.                          |
| L06 | Post-4.1 work clearly separated from 4.1 acceptance.                                     |
| L07 | Production prerequisites and limitations clearly distinguished from development closure. |
| L08 | Independent reviewer verdicts recorded without alteration by the implementer.            |
| L09 | Final closure record, retrospective and fresh-reader report delivered.                   |
| L10 | Outstanding branches, scheduled actions and operational responsibilities accounted for.  |
| L11 | No unsaved or unreported work.                                                           |
| L12 | Formal owner acceptance remains pending until explicitly granted.                        |

# **Mandatory evidence submission format**

For every applicable checklist item and every approved requirement, submit a record using this structure.

## **Closure verification record**

Illustrative format — not a completed verification record

| Reference            | *(item reference and short title)* |
| -------------------- | ------------------------------------------------------------------------- |
| Authority            | Original owner approval and exact source reference                        |
| Expected behaviour   | *(one testable sentence)* |
| Implementation       | Relevant file, function and commit reference                              |
| Verification method  | *(observed journey, test, database comparison)* |
| Observed result      | Actual result, including expected versus observed values                  |
| Evidence             | Exact test IDs, logs, captures and artifact references                    |
| Candidate SHA        | Exact commit tested                                                       |
| Independent reviewer | Reviewer identity and verdict                                             |
| Disposition          | Not yet verified                                                          |

References must be sufficiently precise that another person can locate and examine the evidence without asking the original author.

A generic reference to a pull request, a test suite or a knowledge-base chapter is insufficient where that reference does not demonstrate the claimed behaviour.

## **Permitted status classifications**

VERIFIED PASS

Requirement met, supported by applicable evidence.

FAIL

Observed behaviour does not meet the approved requirement.

UNVERIFIED

Evidence is missing, insufficient, inconclusive or stale.

EXCEPTION PROPOSED

Requires explicit owner decision.

EXCEPTION ACCEPTED

Explicitly approved by the owner, with limitations recorded.

NOT APPLICABLE

Demonstrably outside the applicable approved requirement.

**Unverified is not green. An accepted exception is not green. Not applicable is not green.**

# **Final closure dashboard**

Bob must submit a concise consolidated summary containing actual counts derived from the completed records.

| Verification area             | Verified | Failed | Unverified | Accepted exceptions | N/A |
| ----------------------------- | -------- | ------ | ---------- | ------------------- | --- |
| Requirements reconciliation   | —        | —      | —          | —                   | —   |
| Educational correctness       | —        | —      | —          | —                   | —   |
| Assessment continuity         | —        | —      | —          | —                   | —   |
| Security and privacy          | —        | —      | —          | —                   | —   |
| Human journeys                | —        | —      | —          | —                   | —   |
| Design Grammar                | —        | —      | —          | —                   | —   |
| Test integrity                | —        | —      | —          | —                   | —   |
| Engineering infrastructure    | —        | —      | —          | —                   | —   |
| Environment and release state | —        | —      | —          | —                   | —   |
| Knowledge base                | —        | —      | —          | —                   | —   |
| Retrospective                 | —        | —      | —          | —                   | —   |
| Acceptance and handover       | —        | —      | —          | —                   | —   |

No percentage-completion figure may conceal an unresolved material requirement.

The final recommendation must be one of the following:

- **GO:** All applicable requirements verified, with only explicitly accepted exceptions.
- **NO-GO:** One or more material requirements remain failed, unverified or awaiting owner decision.

## **Execution instructions to Bob**

Use the checklist as one coordinated closure exercise. Reuse valid evidence and consolidate overlapping checks. Do not commission twelve separate audits.

Where existing evidence is sufficient, reference it. Where evidence is insufficient, conduct the smallest meaningful verification necessary.

Pete maintains one authoritative reconciliation record. Bob coordinates execution. Independent reviewers retain responsibility for their own verdicts.

Submit one consolidated list of findings requiring correction or owner decision. Do not initiate unnecessary workstreams or widen development scope.

After final corrections, establish which evidence remains valid and which must be renewed.

The final package should enable the owner, the subsequent reviewer or a competent human developer to independently establish why 4.1 was recommended for acceptance.
