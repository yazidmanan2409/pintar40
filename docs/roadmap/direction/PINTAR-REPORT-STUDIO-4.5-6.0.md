# PINTAR — Report Studio & Visual Intelligence

**Date:** 5 December 2026 (WIB)  
**Revision:** 3.0  
**Classification:** Strategic product concept and phased implementation proposal  
**Proposed placement:** 4.5 reporting foundations; 5.0 custom reporting and template sharing; 6.0 intelligent report composition  
**Companion capability:** PINTAR Karya  
**Authority:** Owner direction on custom report creation and sharing, combined with Sol's proposed implementation approach. Detailed specifications, scope reconciliation and implementation remain subject to the appropriate planning and approval gates. No production action, procurement or expenditure is authorised.

## 1. Vision

PINTAR should give educators and institutions the ability to understand educational evidence and communicate it beautifully, in the form that best serves their needs.

Twenty predesigned reports will not cover every school's reporting requirements. PINTAR will therefore provide two complementary capabilities:

1. **PINTAR Standard Reports:** thoughtfully designed, reliable reports that work immediately, without configuration.
2. **PINTAR Report Studio:** a simple report creation environment in which authorised users choose data, arrange meaningful information blocks and generate a reusable report using their own authorised institutional evidence.

The objective is not to build a generic business intelligence tool, spreadsheet engine or unrestricted database query builder. It is to make educational reporting as intuitive as assembling LEGO blocks.

> Beautiful information is not decoration. It is information presented with care.

**Understanding at a glance. Evidence at your fingertips.**

## 2. Product principles

- **Create, arrange, generate:** a user chooses what matters, organises the information and generates the report without programming, formulas or manual data collection.
- **Beautiful by default:** reports should feel like carefully designed publications that educators enjoy reading, not administrative documents displayed on a screen.
- **One source of truth:** standard, custom, shared and AI-assisted reports use the same authoritative metrics, eligibility, provenance, calculation and evidence rules.
- **Personalise the presentation, not the facts:** users define the information they want to communicate without changing an official metric's meaning, certification rules or confidentiality boundaries.
- **Human authority:** PINTAR presents evidence and relevant options; educators decide what the evidence means in their professional context.
- **Share designs, not data:** a reusable template may be shared across eligible users without transferring the underlying records.
- **Accessibility and containment:** keyboard and touch alternatives, readable layouts and explicit permissions are intrinsic to the experience.

## 3. Implementation split

| Release | Capability | Outcome |
|---|---|---|
| 4.5 | Standard Reports and reusable information blocks | Establish the accepted visual language and authoritative reporting foundation |
| 5.0 | Report Studio | Authorised educators and institutions design, save, preview, generate, export and share reusable templates |
| 6.0 | Intelligent Report Studio | Quiet Intelligence assists in report composition, relevant block selection and contextual explanations |

4.5 must not acquire the entire report builder as an accidental prerequisite. Design its standard components for responsible reuse, verify their semantics, and preserve accepted behaviour. 5.0 adds the composition interface and sharing controls. 6.0 adds intelligent assistance only after the underlying reports and evidence model are trustworthy.

5.5's Karya rewards and commerce are independent: report templates are shareable educational resources in 5.0; no template monetisation or points eligibility is implied by this proposal. Should the owner later consider rewarding template creators, assess this as part of the separately approved commercial and contribution rules.

### 3.1 Coordinated implementation increments

| Increment | Report Studio work package | Karya dependency / coordination |
|---|---|---|
| 4.5 | Governed registry, reusable information blocks, standard reports, visual grammar and responsive rendering | Prepare reusable Studio/Library and curriculum/evidence foundations; verify in the post-4.5 audit |
| 5.0 A — Compose | Create/adapt/arrange/preview/save and generate using eligible blocks | Common creation controls alongside Karya authoring; separate evidence/permission contracts |
| 5.0 B — Share | Review, publish, discover, copy and version data-free designs | Karya catalogue and governed contribution publication |
| 5.0 C — Guide | Simple contextual block and completeness guidance; evidence-limit explanations | Coordinate with bounded Karya evidence-informed discovery; no unrestricted AI-query generation |
| 5.5 | Preserve accepted functionality | Karya rewards and commerce, with report-template compensation still undecided |
| 6.0 | Intelligent report composition | Contextual Intelligence, subject to independent verification |

These are internal work packages, not additional public releases or competing roadmaps. Bob should coordinate their actual sequencing with Karya Revision 7, permitting parallel work where dependencies and review gates allow.

## 4. The common PINTAR creation grammar

Content Studio and Report Studio should feel like siblings, not unrelated applications. Once someone learns one, the other should be immediately familiar.

| Interaction | Content Studio | Report Studio |
|---|---|---|
| Start | Choose a contribution type | Choose a report purpose or template |
| Create | Add educational content blocks | Add information/report blocks |
| Arrange | Organise a learning sequence | Organise sections and report layout |
| Preview | View as learner or educator | View with authorised data as intended reader |
| Validate | Educational quality and publication eligibility | Metric validity, scope, disclosure and layout |
| Save | Preserve content draft/version | Preserve reusable template/version |
| Share | Submit eligible content for Karya publication | Share an eligible data-free template through Karya |

The shared interface should use consistent block palettes, add/duplicate/reorder/remove controls, contextual help, autosave, preview, validation messages, draft recovery and publication/share status. Drag-and-drop must have equivalent keyboard and touch controls. Role-specific capabilities are offered only where the user may use them. A report template cannot confer access to data or otherwise expand an item's authorisation.

**Dynamic preview:** both Studios should make creation and its result visible together where practical. The recommended desktop workspace has an editable block composition beside a faithfully rendered preview, updated as the user adds, arranges or configures blocks. Offer full-screen preview and an explicit refresh when a computation cannot responsibly be live. Clearly distinguish draft, synthetic and authorised-data previews from issued reports. Preview is read-only with respect to official evidence and never automatically issues or shares a document. Avoid expensive repeated queries for purely presentational changes; use the same canonical reporting and access rules as final generation, indicate stale or unavailable results honestly, and revalidate access before any data retrieval. Tablet layouts adapt to available space; complex authoring may be desktop-only when justified, while supported mobile viewing, generated reports, and appropriate simplified editing remain usable. Save/recover drafts across devices and clearly state any device limitations. Design keyboard-accessible controls and preview without requiring a mouse or split screen.

```text
                         Shared PINTAR creation experience
                                       |
               +-----------------------+----------------------+
               |                                              |
        Content Studio                                  Report Studio
        Educational blocks                              Information blocks
        Review and publish                              Validate and generate
               |                                              |
               +--------------------- PINTAR Karya ------------+
                                    Share creations
```

Reuse interface patterns and common infrastructure where justified; do not force educational content and report datasets into one inappropriate underlying data model. Bob and Second Eye should map actual existing capabilities before deciding the architecture.

## 5. Report catalogue and initial report blocks

### 5.1 PINTAR Standard Reports (4.5)

The initial catalogue should cover the most common needs of permitted teachers, department heads, school leaders and administrators. Use existing roadmap commitments and evidence authority to determine final scope; do not treat the following examples as authorisation for new institutional analytics.

| Report family | Typical purpose |
|---|---|
| Class learning report | Understand participation, evidence by objective, result distribution and areas for further attention |
| Individual learning record | Understand one learner's own official results, evidence and history without peer comparison |
| Subject or department summary | Understand authorised aggregated subject/class evidence and relevant limitations |
| School educational summary | Understand school-level participation and educational evidence within role permissions |
| Assessment evidence report | Review the applicable assessment, source, outcomes and permitted question evidence |
| Intervention follow-up (5.0) | Record actions and subsequent comparable evidence, without causal claims |

Each standard report should open with a meaningful evidence-supported finding, provide an intelligible overview, and allow the reader to examine its basis. No unsupported headline, imagined narrative or decorative chart that obscures the facts.

### 5.2 Reusable block library

Design 4.5 standard reports using reusable information blocks where practical. Introduce eligible custom composition in 5.0. Additional blocks require reviewed semantics rather than arbitrary promises of access to all database fields.

**Information first, visuals second.** The fundamental unit is a meaningful educational information block, not a chart, table or text box. Select “Assessment participation” or “Learning objective evidence”; PINTAR offers the approved presentation options. Each block knows its metric, eligible population, evidence limitations, confidentiality requirements and appropriate formats. The educator never has to construct a calculation or chart encoding. The approved block catalogue may additionally include verified certificate status, comparable assessment observations and evidence-supported options for next steps, subject to existing role and educational policy.

| Block | Content / configuration | Suitable presentation |
|---|---|---|
| Report title and period | User title, authorised reporting period, institutional context | Editorial title and subtitle |
| Overview / summary | Reviewed summary metrics and source | Key findings and compact metric cards |
| Class overview | Eligible class details and period | Summary and small table |
| Assessment participation | Eligible, submitted, in-progress, not-started and relevant other states | Exact counts, denominator, simple dot display or table |
| Learning objective evidence | Approved objective-level indicators and sufficiency state | Labelled bars, table, evidence detail |
| Results distribution | Governed result bands and numbers of outcomes | Dot or bar distribution, accessible count table |
| Individual learning progress | A learner's own authorised evidence and result in force | Chronological observations or comparable trend |
| Question performance | Authorised final-answer counts and approved response distributions | Table or labelled stacked bars |
| Recurring answer patterns | Governed counts, denominator and interpretation limits | Evidence note, optionally illustrative example |
| Intervention follow-up | Recorded action and subsequent comparable evidence, where available in 5.0 | Event timeline or table |
| Commentary | Author's own note, visibly distinguished from PINTAR facts | Text block |
| Evidence limitations | Scope, coverage, sufficiency, metric version and relevant caveats | Contextual note, source appendix |
| Section heading / divider / page break | Presentation structure | Editorial hierarchy and print layout |

The exact block library must be validated by Daisy, Pete and the relevant educational and engineering reviewers. For every block specify permitted roles/scopes, metric definitions, essential disclosures, configuration options, valid visual formats, empty/insufficient/excluded states, accessible equivalents and export behaviour. Mandatory caveats attached to a metric cannot be removed even if a separate limitations block is omitted. The limits of any content or data block apply equally to preview, print, export and sharing.

## 6. End-to-end report creation flow (5.0)

### Step 1 — Choose the purpose

The user opens Report Studio and sees three approachable entry points: **Buat laporan** (a sensible starting structure, not a daunting blank canvas), **Sesuaikan laporan** (adapt a standard or saved report), and **Jelajahi Karya** (discover a reviewed community template). These labels are illustrative and for Daisy to refine. Test whether adaptation is the most useful starting point rather than assume it.

Examples of purposes: monthly class review, learner progress record, department review, or school leadership summary. Report purpose is descriptive, not an authorisation role.

### Step 2 — Choose the scope

Select an authorised school, class/subject, learner or educational period, as relevant to the report. The available choices reflect the user's current institutional authority. Relative periods (e.g. current semester) and explicit date ranges should have meaningful previews and stable boundaries. The report states the effective scope and date of its evidence.

### Step 3 — Create and arrange

Choose from the permitted block library. Add or remove optional blocks, reorder them, choose supported visual formats, select meaningful filters and provide commentary.

Illustrative report canvas:

```text
▧ Report title and period
▧ Class overview
▧ Assessment participation
▧ Learning objective evidence
▧ Results distribution
▧ Individual learning progress (if authorised and applicable)
▧ Commentary
▧ Evidence limitations
```

The builder provides sensible defaults. It prevents inconsistent combinations (for example, a learner-specific result in an incompatible class summary scope) and offers a clear explanation and correction rather than silently adjusting the meaning of a report.

### Step 4 — Preview

Render the report using authorised data as the final reader would see it. Show a clearly labelled synthetic preview when editing a template without access to real data. If evidence is insufficient, display the governed insufficient-evidence state, never an invented zero. If a block cannot be populated under current permissions, explain the restriction without exposing the underlying facts.

Maintain dynamic preview throughout composition on suitable devices, not solely at this formal preview checkpoint. This checkpoint allows the user to inspect the complete result, including screen and print presentation, before saving or generating. Karya listings always use synthetic previews; live preview data remains within its authorised scope and is never included in a shared template.

### Step 5 — Validate and save

Validate scope, metric/block eligibility, evidence limits, layout, disclosures and current data permissions. Save the template separately from any generated output, give it a version, and allow the user to return later. Preserve a recoverable draft through interruptions and failed preview or generation. A template may contain unresolved parameter slots; the report cannot be generated until required slots are appropriately resolved.

### Step 6 — Generate

Generate using the current authorised evidence, canonical calculations and the selected template version. Record the generation time, scope, relevant source/result version and sufficient provenance to explain or reproduce the report subject to the retention policy. The report clearly distinguishes live evidence from an issued historical snapshot. A later correction must not silently alter an already issued document.

### Step 7 — Export or reuse

Provide the same meaningful information in screen and approved printable/export formats, initially a well-designed print/PDF path if feasible. Use the identical metric and permission contract for all formats. Confirm appropriate accessibility, page breaks, titles and required disclosures; no raw unrestricted export by default. Saved templates may be reused with a new authorised period/scope, with a fresh generation and permission check every time.

## 7. Template sharing through PINTAR Karya

The owner wishes to encourage users to share their report formats. Recommend making a sharing choice obvious and convenient in the save/generate experience, rather than silently publishing drafts to the wider community. Sharing settings can default to a safe private state with a clear invitation to publish a data-free design; any more permissive default requires an approved policy and user comprehension testing.

Report templates become the proposed fourth contribution pathway in Karya, alongside educator learning materials, educator professional resources and student quizzes. Prefer free template sharing in 5.0; any creator compensation or Poin PINTAR eligibility remains a separate future decision.

| Sharing scope | Meaning |
|---|---|
| Private | Only the creator or permitted personal workspace users |
| Institution | Eligible authorised users of the institution can reuse the template |
| PINTAR Karya | Eligible users across institutions can discover approved shareable designs |

### 7.1 What is shared

- Approved block types, order, layout and visual presentation settings.
- Generic metric selections and parameter schemas (e.g. “class”, “subject”, “period”).
- Generic title, description, intended audience/purpose, author attribution if permitted, and design version.
- Approved reusable instructional placeholder text.

### 7.2 What is never shared with a template

- Real learner results, names, identifiers, attendance, assessment answers or institutional academic records.
- Real school or class identifiers, saved selections, restricted audience memberships or access tokens.
- Generated charts, embedded data snapshots, real preview images, source payloads or hidden metadata carrying confidential information.
- Personal commentary that contains private details; exclude it by default from public templates. Any reusable text must be reviewed as content in its own right.
- Attachments or embedded external links capable of leaking data without approval.

It is not enough to say a template contains no data. Titles, comments, filters, references, preview screenshots and exported metadata may carry sensitive information. Use a restricted shareable-template representation containing only allowed design fields, replace concrete scope selections with typed parameters, and validate it independently before publication. Preview Karya listings using synthetic data only. The recipient creates or imports a template design, selects their own authorised parameters, and generates under their own current permissions.

### 7.3 Sharing and reuse flow

```text
Creator saves template
    → Selects sharing scope
    → PINTAR prepares data-free design and synthetic preview
    → Creator confirms what will be shared
    → Required validation / publication review
    → Template appears in eligible Karya catalogue
    → Another educator selects and copies the template
    → Chooses their own authorised school/class/period
    → PINTAR validates and generates from their data only
```

Save copies or references under a deliberately specified version policy. A creator's template update must not silently change another institution's previously issued reports. Indicate updated template versions and allow an authorised decision to adopt them. Define ownership, attribution, withdrawal, institution-owned templates, creator departure and compatibility with PINTAR's standard publishing terms. No public ranking or financial reward is introduced solely for template sharing.

### 7.4 Template-specific quality assurance

Review shareable designs through five dimensions: authoritative evidence integrity, essential context and completeness, truthful visual presentation, confidentiality and usability on screen/print. Structural and permission checks should be automated where feasible; qualified reviewers concentrate on potential misinterpretation, educational relevance and communication quality. Mandatory dependencies (e.g. denominator, population, required uncertainty note) follow the information block automatically and cannot be removed independently. Optional blocks may be removed; essential context cannot. No design is labelled universally useful merely because it passes structural validation.

## 8. Reporting architecture — one authoritative engine, many compositions

```text
Authorised educational and institutional records
                         ↓
Canonical evidence / result / metric services
                         ↓
Approved report blocks and parameter validation
                         ↓
     Standard reports | Custom templates | AI-proposed templates
                         ↓
        Accessible screen / print / approved exports
```

### 8.1 Authoritative information registry (governed metric catalogue)

Each metric should have a reviewed identifier, meaning, version, eligibility/scope, calculation authority, denominator, unit, source/result-in-force logic, evidence sufficiency, valid grouping/aggregation, permitted outputs and required caveats. Reuse existing authoritative services; do not create a parallel reporting truth. If a metric is inconsistent or unsupported, correct or defer it before the report block is offered.

The registry should be the governed interface linking block definitions to the canonical evidence/metric authority, not necessarily a new database or service. A metric-definition change requires reviewed compatibility, version and provenance behaviour. It must not alter historical issued results silently or invalidate existing templates without an intelligible resolution. If an old block/metric can no longer be safely used, mark the template as requiring review and explain the supported alternative; do not silently substitute a different measure.

Examples include the difference between participation and mastery, percentage points versus relative percentage change, an assessment result versus a certificate state, and a known unsuccessful result versus an indeterminate or excluded result. Users cannot redefine these facts with formulas, filters that violate evidence policy, or invented thresholds. Filters and grouping must still be authorised and meaningful; show the population actually represented.

### 8.2 Template versus report instance

| Entity | Purpose |
|---|---|
| Metric definition | Authoritative meaning and governed calculation |
| Block definition | Approved representation and supported configuration |
| Template | Reusable layout and block configuration; no actual output data |
| Report configuration | Private recipient-specific bound parameters (institution, class, period, permitted filters); separate from shareable template |
| Template version | Reproducible design and compatibility history |
| Report instance | Generated report tied to effective scope, generation time, sources and template version |
| Shareable template | Sanitised design representation safe for the approved audience |

These are conceptual boundaries, not final tables or API contracts. Bob and Second Eye determine the smallest architecture that satisfies them after reviewing current code and roadmap. Keep the template portable independently of institutional data, and avoid an arbitrary query language or user-supplied executable code.

### 8.2.1 Live, issued and corrected reports

| State | Expected behaviour |
|---|---|
| Draft template | Editable composition, recoverable through interruption |
| Published template | Controlled shareable design version |
| Live report | Reflects current eligible evidence under current permissions |
| Issued report | Preserves evidence and composition at issuance, subject to approved retention and access policy |
| Corrected report | A new traceable version; identifies which issued version is current and preserves the correction lineage |

If an assessment is corrected in January after a December report was issued, the live report reflects current authoritative evidence; the issued report does not silently change. If an issued report needs correction, an authorised workflow creates an explicitly superseding document. Retain approved template/metric versions, scope, generation date and evidence provenance. Generated reports are not eligible for cross-institution Karya publication; only authorised institutional sharing or export under applicable policy.

### 8.3 Access and integrity

Evaluate current role, institutional scope and block permissions whenever records are retrieved or a report is generated, viewed or exported. Template ownership/sharing is not data access. Avoid permitting cross-school comparisons, restricted question details or individual records merely because a template asks for them. Enforce the same authoritative restrictions server-side and consistently across outputs. Consider stale cached output, staff/learner departures, transfers, school-year rollover, changed permissions, corrections, abandoned sessions and issued report history.

Persist only what the approved retention, deletion and operational policies permit. A document exported by a user cannot necessarily be recalled; provide a clear handling policy and appropriate export boundaries. Prevent generated reports from crossing access scopes and ensure job status, if background generation is eventually needed, does not reveal restricted information. Do not assume an email distribution feature or external connector is needed initially.

## 9. Visual Intelligence design language

The report should function as a carefully composed publication, not merely an assortment of dashboard cards. Daisy and Pete should jointly design the standard report grammar: typography, hierarchy, spacing, grids, visual emphasis, consistent semantic colours, captions, tables, source notes and print layout. Report Studio exposes curated layout choices and beautiful defaults from that grammar rather than an unlimited formatting canvas.

Users choose information, sequence, purpose, audience, period, supported presentation preferences, title and attributed commentary. PINTAR manages typography, spacing, hierarchy, responsive composition, pagination, metric semantics and confidentiality. Evaluate a small set of professionally designed styles (e.g. detailed analysis, executive summary or parent-facing communication) with audience-specific permissions; these are candidates, not compulsory new report families.

### Three reading levels

1. **At a glance:** the reader recognises the central findings and any important uncertainty.
2. **On closer inspection:** the reader understands the relevant measures, denominators and distribution.
3. **Through exploration:** the reader can reach the supporting evidence within their authority.

Prefer purposeful visuals: exact counts for small cohorts, clearly labelled bars for comparisons, accessible distributions when averages conceal variation, and discrete observations unless comparable longitudinal evidence supports a trend. Use text and shape, not colour alone. Avoid implying growth from unlike instruments, equating a high score with mastery without sufficient evidence, or confusing commercial popularity with educational quality. Any summary headline must be supported by authoritative evidence; a narrative template must have a truthful fallback for missing or insufficient evidence.

Every generated report must remain legible on the approved desktop/tablet/phone widths and in print. Long tables, page breaks and very small or very large populations require deliberate handling. Accessible tables or equivalent text must accompany charts; no unnecessary animation or complex visualisation library is presumed.

One responsive template describes sequence, semantic relationships and intended emphasis, not absolute screen coordinates. Desktop can support exploration/comparison, mobile concise reading and action, print a self-contained record. All retain essential facts, disclosures and accessible alternatives; the user need not maintain three separate designs.

## 10. Quiet Intelligence and 6.0 intelligent composition

After the canonical reporting engine and 5.0 creation experience are accepted, consider an optional intelligent assistant. A user may describe a report purpose in plain language; PINTAR proposes an eligible template structure, required parameters, supported blocks and an explanation of why it chose them.

Example:

> Buat laporan perkembangan Matematika Kelas VIII selama semester ini.

The assistant may propose the reporting period, participation, objective evidence, comparable observations and limits. The educator previews, adjusts and confirms the proposed design. The canonical reporting engine retrieves and calculates the authorised data. AI must not invent results, manufacture educational claims, change metric definitions, silently access wider data, or approve or distribute a final report on the user's behalf. Unclear requests require a meaningful clarification; unsupported requests receive an honest explanation. No additional AI provider or spend is presumed necessary or authorised.

Potential contextual opportunities include suggesting a useful report when an authorised educator is reviewing a decision, recommending relevant existing data-free templates, or explaining which block could clarify the current evidence. No automated institutional judgement, predictive learner labelling, commercial prioritisation or behavioural surveillance. Evaluate the simplest deterministic approach before adding complexity.

In 5.0 C, allow simple deterministic operational guidance on eligible blocks, missing parameters and dependencies without auto-composing educational conclusions. Reserve natural-language intelligent report composition for 6.0.

## 11. Implementation and acceptance gates

### 4.5 — Reporting foundation

1. Reconcile existing report requirements, research-informed evidence policy, and the approved post-4.1/Pete–Daisy design direction.
2. Map current canonical evidence and report services; identify contradictory or ambiguous metrics and correct within approved scope.
3. Define reusable, accessible report blocks and standard layout grammar; prototype against realistic synthetic journeys.
4. Implement the approved standard reports with common calculations and explicit provenance.
5. Verify cross-surface consistency, authorisation, evidence limits, accessibility, print and report comprehension; include relevant findings in the post-4.5 audit.

**Completion gate:** standard reports are beautiful, trustworthy, understandable and reusable. No commitment to shipping a custom builder in 4.5.

### 5.0 — Report Studio

1. Reuse the common Studio creation grammar; introduce permitted block composition and preview.
2. Introduce save/version/reuse, generation, and approved export/print.
3. Implement data-free template sharing and recipient-side parameter binding through Karya after appropriate privacy and publication review.
4. Verify complete teacher and institutional journeys, including users with different permission scopes, missing evidence, historic corrections and withdrawn templates.

**Completion gate:** users create a useful report without technical knowledge, reuse it with current permitted data, and share a design without transferring confidential information. Reports agree with canonical standard reports when they use the same facts and effective scope.

### 6.0 — Intelligent Report Studio

1. Evaluate actual authorised 5.0 usage and human comprehension without adding behavioural profiling.
2. Identify meaningful composition assistance; compare simple rules and optional AI approaches.
3. Validate proposed templates, permissions, factual explanation and unsupported-request handling.
4. Introduce only approved assistance with human preview and confirmation.

**Completion gate:** assistance demonstrably reduces reporting effort or improves clarity without introducing a competing calculation engine or weakening access, evidence or human decision boundaries.

## 12. Example verification matrix

| Scenario | Required outcome |
|---|---|
| Standard and custom versions display same official metric and scope | Identical authoritative value, denominator and caveats |
| User changes layout or filters | Presentation changes; facts and governed meaning remain correct |
| Evidence missing, excluded or insufficient | Correct explicit state; not a fabricated zero or unsupported conclusion |
| Different assessment instruments or periods | No unsupported comparison or causal growth statement |
| Teacher tries institution-wide or unrelated class block | Refusal or unavailable block; no restricted information disclosed |
| User loses role after saving template | Re-generation checks current authority; no access inherited from saved design |
| Shared template contains private title, note or concrete learner filter | Not publicly shared; require safe generalisation or removal |
| Recipient selects different school/class | Generates only recipient-authorised data; no creator records |
| Result corrected after report generation | New generation reflects authorised correction; historical instance not silently rewritten |
| Template version changed or withdrawn | Existing legitimate instances remain governed; future use follows version/withdrawal policy |
| Metric or block definition changes | Existing templates safely migrate or clearly request review; no silent semantic substitution |
| The network disconnects during editing or generation | Draft is recoverable; failed generation is clearly distinguished from successful issuance |
| User adapts a standard report and omits optional blocks | Required evidence context remains attached to each displayed metric |
| Phone, keyboard, screen reader and print | All meaningful information usable through appropriate alternatives |
| Dynamic preview while moving or configuring blocks | Faithful draft rendering; authorised or clearly synthetic data only; no issuance, sharing or misleading stale output |
| Complex authoring is unavailable on mobile | Clear device-appropriate guidance; saved design and published/generated output remain accessible on supported devices |
| 6.0 assistant requests or proposes unsupported metric | Honest explanation; no fabricated result or expanded data scope |

Use synthetic worlds for verification. Apply independent review, failing-first tests for material defects and complete human journeys. Test what a user understands, not only whether a chart renders. Any real-world pilot requires separate approval and appropriate safeguarding.

## 13. Success criteria and deliberate exclusions

Measure report creation effort, unassisted task completion, successful reuse, interpretation accuracy, consistency with official facts, accessibility, confidentiality and institutional usefulness. Use consented observation and already-authorised records; do not add tracking of hesitation, mouse movement or inferred mental state. Evaluate whether an educator can grasp the major finding, locate its basis and correctly explain the limitations. Exact counts and contextual observations are preferable to unwarranted statistical claims from small samples.

Community-informed improvement of standard reports is worth exploring: recurring adaptations or template adoption may indicate unmet needs. Use only approved aggregate measures derivable from ordinary authorised template/publication records, not new behavioural tracking or individual profiling. Adoption is a signal for Daisy, Pete and educators to investigate, not proof of usefulness. Any new collection or cross-institution aggregation requires separate justification and privacy/evidence review.

Deliberately exclude initially: unrestricted SQL, arbitrary computed fields that redefine official metrics, ungoverned data joins, unrestricted export or report sharing, general-purpose visual-programming systems, public template popularity rankings, automated pedagogical verdicts and speculative paid report-template commerce. A feature may be reconsidered only with evidence, approved scope and explicit safeguards.

## 14. Responsibilities and planning questions

- **Bob:** reconcile with roadmap and plan increments, map dependencies and determine engineering sequencing.
- **Daisy and Pete:** co-design the common Studio grammar, visual report language, safe template-sharing experience and prototypes.
- **Second Eye:** examine existing metric/report services and component reuse; design a small extensible architecture and verifiable contracts.
- **Sharon:** assess role and data boundaries, template sanitisation, snapshot/export/retention and correction implications.
- **Dr Gladys / educational input:** validate meaning, useful reporting questions and interpretation limits.
- **Sol:** assess adoption/adaptation, strategic placement and pace; challenge unnecessary complexity and verify research-informed reasoning.
- **Owner:** retain material scope, spending, production and policy decisions.

Before implementation, resolve the exact initial report families and blocks, metric and grouping eligibility per role, whether and how immutable generated reports are retained, supported print/export formats, institutional and Karya sharing policy, template ownership/attribution/versioning, and the relationship between 5.0 intervention evidence and report availability. Decide these at the relevant planning gates rather than expanding current 4.1 work.

## 15. Closing direction

PINTAR's own reports establish the quality standard. Report Studio gives educators and institutions the freedom to design their own formats. PINTAR Karya lets them share the design, and Quiet Intelligence eventually helps them compose and discover useful reports.

**One creation grammar. One authoritative evidence engine. Many beautiful ways to communicate knowledge.**

**Choose. Arrange. Generate.**

PINTAR SELALU.
