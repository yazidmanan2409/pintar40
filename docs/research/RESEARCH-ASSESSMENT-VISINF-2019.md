# Research assessment · three papers from *Visual Informatics* 3 (2019), for PINTAR

**From:** Pete. **To:** the owner, for deliberation. **Date:** 1 December 2026.
**Status:** research and strategic assessment only. It changes no roadmap, implements nothing and does not interrupt the current work. **The owner decided the three questions in §7 on 1 December 2026; see §9.**

## The papers

| # | Paper | What it is |
|---|---|---|
| **P1** | Deng et al., *PerformanceVis: Visual analytics of student performance data from an introductory chemistry course*, VI 3 (2019) 166–176 | A learning-analytics dashboard for a 949-student university chemistry course. It has four linked views: grade pathways (a Sankey diagram), student trajectories with demographic filters (parallel coordinates), item correlation clusters, and an exam-to-homework correlation tree. It also has a neural-network grade predictor |
| **P2** | Ceneda, Gschwandtner and Miksch, *You get by with a little help: The effects of variable guidance degrees on performance and mental state*, VI 3 (2019) 177–191 | A user study (65 students) of three degrees of guidance in visual data analysis: none, directing and prescribing. Users were novice or knowledgeable, and tasks were operational or domain. It measures performance and mental state |
| **P3** | Lu et al., *A unified framework for exploring time-varying volumetric data based on block correspondence*, VI 3 (2019) 157–165 | A GPU method (BlockMatch) for 3D scientific simulation data, such as hurricanes and turbulence. It covers dense block correspondence, keyframe selection by k-medoids, and feature tracking by graph cut |

**How to read this report.**
- **"Research says"** marks what the paper itself reports.
- **"My interpretation"** marks my own reasoning.
- **"Outside the papers"** marks established education research I bring in. Those points are from general knowledge, are not verified for this report, and should be checked before anyone relies on them.
- **PINTAR facts** come from the code and records I verified in my independent review (`docs/independent-review/PETE-INDEPENDENT-REVIEW-4.0-5.0.md`) and the feature record (`docs/katalog-fitur/REKAM-FITUR.json`).

**Disposition key.**
- **Adopt:** take as it is.
- **Adapt:** take the idea, change the form.
- **Dungeon:** do not take. The reason is recorded so nobody has to argue it again.

---

## 1 · The short answer

**One paper is worth real attention: P2, on guidance.** It does not give PINTAR a feature. It gives PINTAR a design rule, and one distinction I think the team should adopt explicitly:

> **Guide people firmly on how to use PINTAR. Never prescribe what to teach or what a learner should be.**
> PINTAR may give step-by-step help with *operational* knowledge (how to assign a chapter, read a report or request a retake). It must stay *directing at most*, with its basis shown, on *domain* decisions (what a class needs, what to teach next). This is because P2's own data show novices over-trusting directing hints, and because educators keep authority over teaching.

**P1 is mostly a cautionary example.**
- **One component is useful:** item analysis. Difficulty, and correlation between items as a way to find a flawed question. PINTAR already plans this in 4.5 as Question Intelligence, so P1 confirms the direction rather than adding to it.
- **Its signature components should be refused:** grade prediction, demographic profiling of students, and the cohort comparison used to claim a programme worked. They conflict with PINTAR's approved principles, and P1's own evidence for them is weak.

**P3 has no application to PINTAR.** Dungeon, entirely.

The single most valuable thing I take from the three papers is a **measurement instrument**, not a feature. P2's five mental-state questions (lost, frustrated, confident, easy, the help suited me) plus its task measures (time, correctness, steps) form a ready-made way to observe the post-5.0 walkthrough. They fit the owner's *First Experience* letter exactly: observe whether people hesitate, discover and understand, not only whether they finish. See §5.

---

## 2 · P1 · PerformanceVis

### 2.1 Scientific validity and limitations (research says, then my assessment)

**What the paper reports**
- One course, one semester (Fall 2018), one US private university, 949 students.
- Four views and a grade predictor. Evaluation is by four author case studies and an "ad-hoc expert evaluation" by "a campus team of learning scientists, designers, and engineers".
- **Predictor:** 77% accuracy on four grade bands and 61% on nine, after Exam 1, on a single 80/20 split. Adding three background features (SAT/ACT, academic readiness, AP score) did not help: 76% and 59%.

**My assessment of the evidence: weak for any claim PINTAR would rely on**
- **No outcome evaluation.** Nobody measured whether instructors, students or administrators made better decisions with the tool. Its "effectiveness" is established by its designers' case studies and a review by colleagues who also helped write its requirements.
- **The predictor has no baseline.** It doesn't say how often simply carrying the Exam 1 grade band forward would be right, or what the majority class rate is. The authors also chose not to balance an imbalanced test set and used no cross-validation. 77% may be close to what a trivial rule achieves. The useful finding is the opposite of the headline: **after the first exam, background characteristics add nothing.**
- **The "difficulty" bands are ad hoc.** "Medium" is 88.5–95.5% correct on Exam 1, 81–91% on Exam 2 and 64–84% on Exam 3. They were recalibrated per exam to spread the colours, not set by a principle. The paper's own quoted "accepted range" is 30–70%, and almost every item sits above it.
- **Correlation cut-offs were chosen to reduce visual clutter** (0.23, 0.15, 0.12, 0.11), not for meaning. Significance at p < 0.05 with about 900 students is near-automatic. The authors note that correlations "as low as 0.06" count as significant, which says nothing about whether two items measure the same thing.
- **Discrimination and reliability are absent.** The evaluators asked for discrimination as an improvement; the tool doesn't compute it.
- **Case study 2 makes a causal claim the design cannot support.** It compares the Scholars programme with a control group and concludes "the smaller class size and extra tutorial sessions… had a positive impact" (10.3% vs 19.0% C-or-below). Students chose, or were selected into, the programme, so the groups differ in ways the filters do not remove. This is precisely the inference PINTAR 5.0's three-claims rule is designed to prevent.
- **Context mismatch.** A 949-student university lecture with SAT/ACT, AP and ethnicity data is very far from an Indonesian SD/SMP/SMA class of 30 to 40 learners. PINTAR holds no such data and should not.

### 2.2 Concept by concept

#### P1-a · Item difficulty index (share of correct answers per question)
- **WHAT:** the percentage of learners who answer a question correctly, used to flag questions that are too easy or too hard.
- **DISPOSITION: Adopt. PINTAR already has it.**
  - PINTAR fact: `correctness_rate` in `service_item_statistics`, with a minimum of 30 responses. As verified in my review, it currently counts every changed answer, not only final answers (RD-4 finding 1), and it is refreshed by no scheduled job.
- **WHERE:** Question Health now; Question Intelligence in 4.5.
- **HOW:** nothing new from P1. Correct the count to final answers (RD-4, early 4.5) before relying on it.
- **WHEN:** 4.5, as planned.
- **WHY:** authors and reviewers find a key error or an ambiguous question. Teachers stop reading a flawed question as learners not understanding.
- **Note:** P1's ad hoc bands show what *not* to do. Thresholds must be fixed and versioned before real data arrives, as the planning audit already says (G-4/5), not tuned per exam to spread colours.

#### P1-b · Correlation between questions, clustered, to find a question that does not belong
- **WHAT:** questions intended to measure the same topic should behave alike; an outlier may be badly written, mis-keyed or off-topic. P1 shows this as a force-directed graph.
- **DISPOSITION: Adapt.** Keep the purpose, drop the graph.
- **WHERE:** 4.5 Question Intelligence, for the content owner and reviewer, never for teachers or learners.
- **HOW:**
  - Use the established, simpler statistic: each question's correlation with the rest of the assessment (item–rest or point-biserial), plus a table of how often each wrong option was chosen. Flag a question only in plain words: «Soal ini perlu diperiksa: hasilnya tidak sejalan dengan soal lain di bab yang sama.»
  - A force-directed graph adds visual drama and no decision.
- **WHEN:** 4.5, after RD-4's correction, and only for questions that pass a fixed, pre-set minimum sample.
- **WHY:** item–rest correlation is the standard check that a question measures what its siblings measure. With PINTAR's small classes, it needs pooled answers to library questions across schools, which is my PETE-16 / OD-P8 (a ruling for the owner).
- **Dependency:** without pooling, a typical school will see «Belum cukup data» for this signal almost always.

#### P1-c · Exam-to-homework alignment tree (OEHA)
- **WHAT:** shows which homework questions correlate with which exam questions, to check that practice prepares for the exam.
- **DISPOSITION: Dungeon** for the visual tool. The purpose is already covered better by design.
- **WHY NOT:**
  - In PINTAR, alignment is declared, not inferred: every question carries learning-objective codes, and Pemetaan Awal, the lessons and Uji Penguasaan are built on the same objectives. Empirical correlation at class size would mostly be noise.
  - The real question ("do practice and test measure the same competency?") is 4.5's competency identity and comparability work, with human confirmation.
- **Simpler alternative:** a content-owner check that every objective tested in the Uji Penguasaan has practice in the lessons. It can be computed from the objective codes with no statistics.

#### P1-d · Grade pathways across exams (Sankey diagram)
- **WHAT:** the flow of students between grade bands from one exam to the next ("how many went from C to A").
- **DISPOSITION: Dungeon.**
- **WHY NOT:**
  - With 30 learners, a Sankey diagram is a picture of a handful of names; a list is clearer.
  - Pathways across *different* chapters compare instruments that are not proven comparable, which 4.5's comparability rule forbids until confirmed.
  - It invites "this learner is a C student" labelling.
- **Simpler alternative:** the question behind it ("did the learners who struggled recover?") is answered, at the right moment, by the existing per-learner record. In 5.0 it is answered by the intervention follow-up, under the three-claims rule.

#### P1-e · Student trajectories filtered by demographics (parallel coordinates)
- **WHAT:** filter students by first-generation status, ethnicity, financial aid or test scores, to see the "characteristics of students who got a C or below".
- **DISPOSITION: Dungeon, firmly.**
- **WHY NOT:**
  - PINTAR does not collect such data and should not.
  - Profiling children by ethnicity, religion or family circumstance is highly sensitive in Indonesia (SARA) and is sensitive personal data under data-protection law (UU PDP).
  - It contradicts PINTAR's approved exclusions: no behaviour tracking, no automated judgements about people, no learner failure prediction.
  - P1's own predictor found these characteristics add no predictive value once the first exam is known. The ethical cost comes with no informational benefit.

#### P1-f · Final-grade prediction after the first exam
- **WHAT:** a neural network predicts each student's final grade band, to identify "students at risk".
- **DISPOSITION: Dungeon.**
- **WHY NOT:**
  - The roadmap's 4.5 exclusions explicitly forbid learner failure prediction.
  - The evidence is weak (§2.1), and a prediction becomes a label a teacher cannot unsee, with a known risk of lowered expectations.
- **Simpler alternative with equal or greater value:** PINTAR already shows, as *recorded* evidence, which learners are below target on which section. That gives the same early signal without a forecast, and points at something to teach rather than at a person.

#### P1-g · Programme evaluation by cohort comparison
- **WHAT:** compare outcomes of students in a support programme with similar students outside it.
- **DISPOSITION: Adapt the question, refuse the method.**
- **WHERE:** 5.0 institution-level improvement.
- **HOW:** P1's case study 2 is a teaching example for the 5.0 design: it is the before-and-after or between-group claim that 5.0's three claims classify as "consistent with improvement" at most, never "the programme worked". Keep it as an illustration in the 5.0 planning pack.
- **WHEN:** 5.0 planning.
- **WHY:** leaders will ask exactly this question. PINTAR's answer should be honest by construction.

#### P1-h · Showing new students how hard each exam was for past students
- **WHAT:** a student-facing view of prior cohorts' grade distributions and the hardest topics, "to make a more efficient study plan".
- **DISPOSITION: Dungeon.**
- **WHY NOT:**
  - For children and adolescents, "most students failed this chapter last year" is more likely to discourage than to plan. *My interpretation*; it is untested in P1 too.
  - It also exposes aggregate results of other learners.
- **Simpler alternative:** the Peta Bacaan already gives each learner a personal reading order from their own Pemetaan Awal.

---

## 3 · P2 · Variable degrees of guidance

### 3.1 Scientific validity and limitations

**What the paper reports**
- 65 computer-science bachelor students, two sessions in a crossed design, three degrees of guidance: none, directing (highlighting interesting data or actions) and prescribing (step-by-step instructions).
- **Knowledge.** "Knowledgeable" means after a short taught session on either the domain or the tool's interactions; "novice" means before it.
- **Tasks.** Six in all: three operational (finding data by filtering and selecting) and three domain (recognising drought or hyper-salinity in water-quality data).
- **Measures.** Time, correctness, distance from the correct answer and steps, plus self-reported lost, frustrated, confident, easy and guidance-appropriate on 5-point scales.
- **Statistics.** Kruskal–Wallis and Mann–Whitney tests, with Benjamini–Hochberg correction.

**Main findings (research says)**
1. **Prescribing guidance** significantly improved time, correctness and confidence for novices, and reduced their frustration. With it, about 90% completed operational tasks and 85% domain tasks, against 50% and 32% with no guidance.
2. **Directing guidance** mostly showed *no significant* improvement over none for novices. For domain tasks, it helped only knowledgeable users, whose results with directing guidance matched prescribing.
3. **Missing operational knowledge is easier to compensate than missing domain knowledge.** Trial and error helps with the tool; it doesn't help with the concept.
4. **Knowledgeable users were not significantly frustrated by prescribing guidance** (H2.2 rejected). A few reported feeling restricted.
5. **Novices sometimes over-trusted highlights.** They selected everything inside a highlighted region without reasoning. The result was not significant, but the authors warn that "a vague kind of guidance… should be used with caution because it may mislead novice users".
6. **Guidance felt appropriate when it matched the user's knowledge,** and that went with better performance and mental state.

**Limitations (the authors' and mine)**
- "Knowledgeable" means trained for minutes, not expert. The authors themselves hypothesise that real experts may find prescribing guidance restrictive.
- One lab session, one data domain and simple charts. The authors say the results "should be seen as initial insights".
- **The most important limitation for PINTAR (my interpretation):** the study measures *task completion with the guidance present*. It does not measure whether people can do the task later *without* guidance: no retention, no transfer. For a learning product, that is the outcome that matters.
  - *Outside the papers:* education research on the "expertise reversal effect" and the "assistance dilemma" suggests heavy step-by-step help can raise immediate performance while reducing later independent performance. That is why PINTAR's ruling 74 removes help from certifying assessments. These findings should be verified before being cited formally.
- Self-reported feelings on 5-point scales, from computer-science students in Austria. Cultural transfer to Indonesian teachers and learners is unknown.

### 3.2 Concept by concept

#### P2-a · Operational guidance for staff: prescribe for newcomers, step back for the experienced
- **WHAT:** for *how to use the tool*, step-by-step guidance makes novices faster, more correct, more confident and less frustrated, without frustrating the knowledgeable.
- **DISPOSITION: Adopt as a design rule.**
- **WHERE:** every staff journey: first sign-in, assigning a chapter, reading evidence, requesting a retake, the school administrator's setup, and the guest mode's «Saran langkah».
- **HOW:**
  - Prescriptive help on operational tasks for first use: a short sequence of concrete steps on the screen where the task happens, always dismissible, never blocking.
  - Fade it once the person has done the task (for example, after the third time).
  - Every empty state offers its next step. PINTAR fact: today 1 of 77 empty states does.
  - PINTAR already has a 7-step tour for teachers only, and none for heads of department, deans or administrators (verified). P2 supports extending first-use guidance to those roles, the novices most likely to stall in administrative work.
- **WHEN:** the existing 4.1/4.5 UX work. No new feature is needed; the rationalisation milestone and Daisy's reviews can apply the rule.
- **WHY:** teachers and administrators are the novices here. Indonesian schools vary widely in staff digital confidence *(my interpretation)*. P2's strongest, most consistent effect is on exactly this case.
- **Governance:** fading by "number of times done" needs only a per-person counter of completed tasks, which PINTAR already records as actions. No new tracking of behaviour is needed. Any new measurement must respect the no-behaviour-tracking principle (§6).

#### P2-b · The boundary between operational and domain guidance
- **WHAT (research says):** domain gaps are hard to bridge with guidance, and novices over-trust highlighted hints.
- **DISPOSITION: Adapt into an explicit principle for Quiet Intelligence (4.5) and 5.0.**
- **WHERE:** Quiet Intelligence's explanations, the «Lihat bukti» page, and 5.0's intervention choices.
- **HOW (my recommendation):**
  - **Operational:** prescribe freely ("to ask these learners to re-read section 2, press…").
  - **Domain:** direct, never prescribe. Show *what the evidence shows and its basis* ("8 of 24 chose 2/5 on 1/2 + 1/3"), say what it cannot show ("belum dapat disimpulkan…"), and leave the teaching decision to the educator.
  - Never present a highlighted pattern without its denominator and limit, because P2 shows novices act on highlights without reasoning.
  - This is consistent with PINTAR's existing wording, «PINTAR menunjukkan; langkah berikutnya Anda yang memutuskan», and with the approved exclusion of AI-generated causal claims.
- **WHEN:** written into the 4.5 Quiet Intelligence design principles at its planning; no build.
- **WHY:** it reconciles two goals the team holds:
  - make PINTAR effortless to use;
  - keep educators in charge of teaching.

  It says where firm guidance belongs and where it does not.

#### P2-c · Learner assistance by degree (thinking prompt, then step-by-step)
- **WHAT:** PINTAR's «Bantuan bertahap» already *is* graduated guidance: a thinking direction first, then step by step (PINTAR fact: 4.0 feature `40-bantuan`).
- **DISPOSITION: Adopt what exists, and Adapt one research question.** No change to the feature.
- **WHERE:** lessons, Pemetaan Awal and practice. Never certifying assessments (ruling 74).
- **HOW:** P2 implies that directing help works only when the learner has some domain knowledge, while prescribing help completes the task but (outside the papers) may not build independence. **Hypothesis to test, not to build:** learners whose Pemetaan Awal shows a section is weak may benefit from reaching the step-by-step level sooner on that section.
- **WHEN:** research question for after 5.0 at the earliest. It touches adaptive behaviour, which the roadmap deliberately limits ("autonomous adaptive paths" are excluded).
- **WHY:** potentially better learning per minute. But the measure must be later *unassisted* performance (the Uji Penguasaan), not success while helped. P2 measures only the latter.

#### P2-d · The guest mode's «Saran langkah» panel
- **WHAT:** the planned 4.5 guest mode (direction approved, initial plan available, not approved to build) gives visitors a dismissible «Saran langkah» panel of directing guidance alongside free exploration (PINTAR fact: `GUEST-EXPLORATION-4.5-PLAN.md`).
- **DISPOSITION: Adapt.**
- **HOW:** a guest is the purest novice on both operational and domain knowledge. P2 suggests directing guidance alone helps novices little, and that prescribing guidance helps most. Offer both:
  - a short **guided walk** per perspective (prescribing, a few steps, always leavable);
  - then free exploration with the «Saran langkah» panel (directing).
- **WHEN:** when guest mode planning resumes after 4.1's gates close.
- **WHY:** a guest who stalls in the first two minutes leaves with a wrong first impression; that is the owner's *First Experience* concern exactly.

#### P2-e · Measuring the human experience: the mental-state instrument
- **WHAT:** five self-report questions after a task (lost, frustrated, confident, easy, the help suited me), plus objective measures (time, correctness, steps).
- **DISPOSITION: Adopt for observation studies; Dungeon as product telemetry.**
- **WHERE:**
  - the observed post-5.0 walkthrough;
  - any interim educator review;
  - the classroom pilot I recommended in the independent review (PETE-01).
- **HOW:**
  - Ask the five questions in Indonesian after each journey. Record time and completion by an observer, with consent.
  - Compare first-time and returning participants.
  - Never build this into the product as automatic tracking of teachers or learners. That would contradict the no-behaviour-tracking principle and the educator protections.
- **WHEN:** design the instrument before the walkthrough; it costs a page of questions.
- **WHY:** the owner asked to observe "whether they hesitate, whether they discover things naturally". This instrument measures exactly that, in a validated shape from P2. It also gives the walkthrough numbers to compare over time, not only impressions.

---

## 4 · P3 · Block correspondence for time-varying volumetric data

### 4.1 Scientific validity

**What the paper reports**
- A GPU algorithm extending PatchMatch from 2D images to 3D voxel volumes.
- It is used for keyframe selection (k-medoids on a bidirectional similarity matrix) and feature tracking (block voting with graph cut).
- It was tested on simulated data (tornado, hurricane, earthquake, vortex, turbulent flow) on an NVIDIA GTX980. It runs 20–70 times faster than on a CPU and qualitatively matches or beats one prior method.

**My assessment:** a sound contribution to *scientific visualisation*. Its evaluation is visual comparison on a handful of simulations, which is normal for that field.

### 4.2 Applicability

- **DISPOSITION: Dungeon, entirely.**
- **WHY:**
  - PINTAR's data are discrete educational records (answers, results, events), small per school, with no spatial dimension and no continuous fields. None of the algorithm's machinery (voxel blocks, dense correspondence, graph-cut segmentation, GPU computation) has an object to work on.
  - A GPU dependency would add infrastructure cost and maintenance to a platform that runs on a small database tier.
- **The only transferable ideas are general, and PINTAR already has them:**
  - **"Keyframes" as representative snapshots** of a changing record correspond to 4.5's explainable history (immutable snapshots of what a report or certificate said when issued). That design is already more appropriate: it snapshots at meaningful events, not by clustering.
  - **Medoids (choosing a real example rather than an average)** are an appealing idea for explaining patterns, such as showing a real anonymised answer pattern rather than a mean. In PINTAR it would risk identifying a learner in a small class. Not recommended.
  - **Clustering learners' trajectories over time** would be learner profiling. It is excluded for the same reasons as P1-e and P1-f.
- **Recommendation:** none. Recorded here so the question does not recur.

---

## 5 · Cross-cutting assessment

### 5.1 Applicability to Indonesian schools (my interpretation, from the PINTAR context)

- **Class sizes of 30 to 40 and small schools** make every population statistic in P1 fragile. PINTAR's minimum-sample rules are right, and item statistics need pooling across schools (an owner ruling) to be useful at all.
- **Staff digital confidence and time vary widely.** P2's strongest finding, that operational guidance helps novices, is the most transferable.
- **Kurikulum Merdeka emphasises diagnostic and formative assessment.** PINTAR's Pemetaan Awal and Uji Cepat fit it. None of the papers changes that fit.
- **Demographic analytics** (P1-e) carry particular risk in Indonesia: SARA sensitivities, and children's data under UU PDP.
- **Infrastructure:** P3's GPU computation and P1's client-heavy, multi-view interactive visualisation are mismatched to shared lab computers, phones and unstable connections. P1's own authors recommended a specific browser to avoid display bugs.

### 5.2 Overlap with PINTAR's existing and planned capabilities

| Concept | Already in PINTAR | Planned | New |
|---|---|---|---|
| Item difficulty (P1-a) | Yes (needs correction) | 4.5 Question Intelligence | — |
| Item outlier detection (P1-b) | — | 4.5 (discrimination "where supported") | The statistic choice only |
| Practice–test alignment (P1-c) | By design (objective codes) | 4.5 competency identity | A simple coverage check |
| Grade pathways (P1-d) | Per-learner record | 5.0 follow-up | — |
| Demographic profiling (P1-e) | — | Excluded | — |
| Prediction (P1-f) | — | Excluded (4.5) | — |
| Programme evaluation (P1-g) | — | 5.0 three claims | A teaching example |
| Prior-cohort difficulty for students (P1-h) | — | — | Not wanted |
| Operational guidance (P2-a) | Teacher tour only | Guest «Saran langkah» | Extend to other roles; fade rule |
| Operational/domain boundary (P2-b) | Implicit in wording | Quiet Intelligence | An explicit principle |
| Graduated learner help (P2-c) | `40-bantuan` | — | A research question only |
| Mental-state instrument (P2-e) | — | Walkthrough after 5.0 | The instrument |
| P3, all | — | — | — |

### 5.3 Educational benefits and unintended consequences

| Item | Benefit | Possible unintended consequence | Mitigation |
|---|---|---|---|
| P1-a/b item analysis | Flawed questions found; learners not blamed for bad items | A teacher reads "difficult" as "my class is weak"; thresholds tuned on data | Show to content owners and reviewers; fixed, versioned thresholds; plain wording |
| P2-a operational guidance | Faster, calmer first use | Experienced users feel restricted (a few in P2) | Always dismissible; fades after use |
| P2-b boundary | Educator authority kept; effortless use | None identified | — |
| P2-c learner help timing | Possibly better learning per minute | Dependence on help (outside the papers) | Research only; never in certifying tests |
| P2-e instrument | Evidence of experience, not just completion | Participants answer to please observers | Neutral observer; ask after, not during; combine with observed time and errors |

### 5.4 Technical complexity, dependencies and maintenance

| Item | Complexity | Dependencies | Maintenance |
|---|---|---|---|
| P1-a (correction) | Low | RD-4 runtime proof | Low |
| P1-b (item–rest correlation) | Low to medium: one versioned SQL computation | RD-4; minimum sample; pooling ruling (OD-P8) | Low once versioned |
| P1-c coverage check | Low: computed from objective codes | None | Low |
| P2-a guidance rule | Low per screen; it is copy and placement | Daisy's design grammar | Low; guidance must be updated when screens change, so tie it to the journey tests |
| P2-b principle | None (a design rule) | Quiet Intelligence planning | None |
| P2-e instrument | None (a questionnaire) | Walkthrough plan | None |
| Everything sent to the dungeon | Medium to high (ML models, GPU, visual analytics libraries) | Data PINTAR does not and should not hold | High |

### 5.5 Security, privacy and governance

- **Nothing adopted here needs new personal data.** Item statistics use answers PINTAR already holds. Operational guidance uses actions already recorded. The mental-state instrument is collected only in consented observation sessions, outside the product.
- **Pooled library-question statistics (P1-b)** need the owner's ruling and a school data-agreement clause. No figure may ever be shown per school, and a minimum number of schools must contribute.
- **Everything sent to the dungeon involves profiling, prediction or comparison of people** (P1-e, P1-f, P1-h, P3 clustering). Each would need policy that PINTAR has deliberately not adopted, and would weaken the trust that educator protections exist to create.

### 5.6 Simpler alternatives

In almost every case the simpler alternative is better:
- A **coverage check from objective codes** beats correlation trees (P1-c).
- The **recorded below-target list** beats prediction (P1-f).
- A **plain per-question table with final answers** beats force graphs (P1-b) for teachers. This is my independent review's PETE-09.
- **A page of questions** beats product telemetry for understanding the human experience (P2-e).

### 5.7 How to measure effectiveness

| Item | Measure | Success looks like |
|---|---|---|
| P1-a/b item analysis | Share of flagged questions that reviewers confirm as genuinely flawed (key error, ambiguity, off-topic) | Most flags confirmed; few false alarms. Track per release |
| P1-c coverage check | Objectives tested but never practised, per chapter, before and after authors use the check | Falls to zero for library content |
| P2-a operational guidance | In the pilot and the walkthrough: completion without help, time to complete, and the five mental-state answers for first-time staff, with and without the guided steps (alternate sessions) | Higher completion, lower "lost" and "frustrated", without lower "appropriate" among returning users |
| P2-b boundary | Content review of Quiet Intelligence statements: share that prescribe a teaching act, or show a pattern without basis or limit | Zero |
| P2-d guest guidance | Share of guests who complete one meaningful journey (for example, assign a chapter and read a result) in the first visit; mental-state answers if a feedback form is ever approved | Measured on aggregate counts only, with no tracking of identifiable people |
| P2-e instrument | Itself the measure | Used in every observed session, so results are comparable across sessions |

---

## 6 · Summary of dispositions

| ID | Concept | Disposition | Where | When |
|---|---|---|---|---|
| P1-a | Item difficulty | **Adopt** (exists; correct it) | Question Health and Question Intelligence | 4.5 (RD-4) |
| P1-b | Item outlier detection | **Adapt:** item–rest correlation, plain flags, content owners only | Question Intelligence | 4.5, after pooling ruling |
| P1-c | Exam–homework alignment tree | **Dungeon** (simple objective-coverage check instead) | Studio, content owner | Any time; small |
| P1-d | Grade pathway Sankey | **Dungeon** | — | — |
| P1-e | Demographic trajectories | **Dungeon, firmly** | — | — |
| P1-f | Grade prediction | **Dungeon** (excluded by roadmap) | — | — |
| P1-g | Programme evaluation | **Adapt the question, refuse the method:** a teaching example for the three claims | 5.0 planning pack | 5.0 planning |
| P1-h | Prior-cohort difficulty for students | **Dungeon** | — | — |
| P2-a | Operational guidance for staff | **Adopt as a design rule** | All staff journeys; tours for all roles | Current UX work and rationalisation |
| P2-b | Operational/domain boundary | **Adapt into an explicit principle** | Quiet Intelligence, 5.0 | 4.5 planning |
| P2-c | Timing of learner help | **Adopt existing; Adapt as a research question** | Lessons, practice | After 5.0, research only |
| P2-d | Guest guidance | **Adapt:** guided walk plus «Saran langkah» | Guest mode | When guest planning resumes |
| P2-e | Mental-state instrument | **Adopt for observation; Dungeon as telemetry** | Walkthrough, pilot | Before the walkthrough |
| P3 | Block correspondence, keyframes, tracking | **Dungeon, entirely** | — | — |

## 7 · Questions for the owner

1. **The operational/domain boundary (P2-b).** Do you want it stated as a PINTAR principle beside «PINTAR menunjukkan; Anda yang memutuskan», so Quiet Intelligence and 5.0 are designed against it from the start?
2. **The walkthrough instrument (P2-e).** May I draft the five-question Indonesian instrument and observer sheet for the post-5.0 walkthrough (one page, no product change), or should that wait until the walkthrough is planned?
3. **First-use guidance for every role (P2-a).** Today only teachers get a tour. Should extending it to heads of department, deans and administrators be raised with Daisy for the current UX work?

## 8 · A note on the source set

All three papers come from the same journal issue, *Visual Informatics* 3 (2019), and two share an author. It is a visualisation journal, not an education one. Only P2 runs a controlled study, and none measures learning. A decision about PINTAR's learning design should rest on education research as well. If you want, a second assessment could look at the evidence on learning-analytics dashboards, feedback and graduated help from education journals, to test the conclusions above against that literature.

---

## 9 · The owner's decisions (1 December 2026)

1. **The guidance principle: approved, with revised wording** that keeps evidence-based educational recommendations and educator authority. It replaces the wording in §1 and P2-b:

   > **PINTAR guides people clearly on how to use it, step by step where that helps. On educational decisions, PINTAR may make evidence-based recommendations, each with its basis, the evidence it rests on and its limits. The educator decides, and may set any recommendation aside.**
   >
   > *Bahasa Indonesia (draft, for Daisy's wording):* PINTAR membimbing cara memakainya dengan jelas, langkah demi langkah bila itu membantu. Untuk keputusan pendidikan, PINTAR dapat memberi rekomendasi berbasis bukti, disertai dasarnya, bukti yang mendasarinya, dan batasnya. Pendidik yang memutuskan, dan boleh mengesampingkan rekomendasi apa pun.

   **What this changes from my draft:** PINTAR may recommend an educational step when the evidence supports it. It is not limited to pointing at evidence. What it must never do is present a recommendation without its basis, or as a decision.

2. **The first-experience instrument: drafted, and kept for the walkthrough after 5.0.** See `INSTRUMEN-PENGALAMAN-PERTAMA.md`. It includes independent task repetition: the same kind of task done again later, with no help, to show whether a first success becomes the ability to work alone.
3. **First-use guidance for other roles: approved for future design assessment only.** No mandatory tours, and no interruption to current development.
