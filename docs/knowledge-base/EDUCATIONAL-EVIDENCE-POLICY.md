# Educational policy: when evidence is enough, and what PINTAR says when it isn't

**Owner: Bob** (accuracy), with Daisy for the words. This closes INVENTORY §3, gap 3. ~~**It states no new rule.**~~ **It states no rule of its own:** §§1 to 5 gather rules decided elsewhere, and §6 records a policy approved for after 4.1. It gathers in one place the approved rules on evidence sufficiency and uncertainty, which were scattered. **Each rule's source governs.** Where this page and a source differ, the source wins and this page is corrected.

## 1 · The principle

PINTAR judges learning **only from evidence it can stand behind**, and says honestly when that evidence is not enough.
- A result is a statement about **evidence under known conditions**, never a guess.
- When the evidence doesn't support a verdict, PINTAR says so rather than inventing one.
- No mastery is inferred from inadequate evidence.

Sources: ACTIVE-GOVERNANCE §5, «Assessment, results and certificates» (rulings 74, 74a, 74b and 91); `docs/product/PINTAR-3.0-PHILOSOPHY.md`.

## 2 · The three outcomes: never interchangeable

| Outcome | Means |
|---|---|
| **«Belum lulus»** (Not passed yet) | A known outcome: the certifying Uji Penguasaan was assessed, and it does not yet meet the bar. It never hedges. (Not certifying: «Belum mencapai target».) |
| **«Belum dapat ditentukan»** (Can't be decided yet) | No outcome yet: the data needed to decide is missing or can't be read. It's never told as a failure. |
| **«Tidak dapat dihitung»** (Can't be counted) | The result is excluded: set aside by an integrity review, or ended by the teacher as not counted. It carries no verdict word. |

- One text names one outcome. A sitting with no official result (a non-official channel) is none of the three: «Tidak ada hasil resmi untuk kesempatan ini.»
- «Belum dapat disimpulkan» (Not enough to conclude yet) is the separate phrase for a figure with too little evidence (KOSAKATA-RIWAYAT-DAN-PENOLAKAN §4).

Wording: Daisy, 1 Dec. Authority: H · Experience, H-PRINSIP §1, and KATA-TERLARANG-CATATAN §v3.

They must stay distinct on every surface (owner, 1 Dec; Daisy's forbidden-word list v3 and the binding word list). **Authority: H · Experience** (`docs/knowledge-base/H-experience.md`) and the records it names.

## 3 · The rules, by question

| Question | The rule | Source |
|---|---|---|
| **Which result counts?** | One authoritative verdict for every consumer. The **latest completed** result is primary; a retake in progress is secondary. «The result in force» is computed by one shared helper | ACTIVE-GOVERNANCE §5 (rulings 78 K-01, 81); `docs/post-4.1/AUDIT-79-AR79-PLAN.md` (AR-A and AR-C); `batches/verify-58/V2-RESULT-IN-FORCE.md` (historical) |
| **What makes a certificate?** | Mastery **under test conditions** (ruling 55). The certificate's conditions are in the spec. No attempt number and no «Predikat» on it (59) | `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md`; ADR-0009; ADR-0010 |
| **When is a certificate valid?** | Never CONFIRMED or BERLAKU unless the result in force passes. Public verification never implies validity under review. State the original result, the recalculated result and the current validity truthfully | ACTIVE-GOVERNANCE §5 (96, 97, 78 K-05) |
| **What may a learner see of a certifying result?** | No answer keys, per-question correctness or percentages. Feedback is qualitative first | ACTIVE-GOVERNANCE §5 (74, 74a, 74b, 91) |
| **Which assessment modes count as evidence?** | Each mode's completion and evidential standing | ADR-0006; ADR-0008; ADR-0011; ADR-0018 |
| **How is a result scored?** | By the declared scoring policy. Pass mark 1–100%, with history never silently altered | ADR-0007; `docs/coordination/design/SCHOOL-PASS-MARK-ARCHITECTURE.md` (ruled); ruling 78 |
| **When an answer key is corrected?** | Stale explanations are cleared, and a missing misconception link is never shown as evidence | ADR-0025; rulings 27–29 |
| **Assistance and retakes?** | Certifying assistance, retakes and attempt limits (counted across versions; a reset needs authorisation) | `batches/verify-58/V1-…`; ACTIVE-GOVERNANCE §5 (46, 74). Professional learning after 4.1: §6 (approved, not built) |
| **Reading before testing; question health; gain counts** | The reading gate, changed answers and question health, and gain measured on question counts | `batches/verify-58/V3-…`, `V4-…` and `V7-…` |
| **Evidence that may never silently change** | Frozen assessment evidence is immutable; derived analytics never become source-of-truth evidence | `docs/rebuild/03-PINTAR-INVARIANTS.md`; `06-…EVIDENCE-AND-TELEMETRY-CONTRACT.md`; `07-…ASSESSMENT-ENGINE-CONTRACT.md`; `08-…CONTENT-VERSIONING-CONTRACT.md` (frozen baseline) |
| **A sitting set aside for integrity** | A teacher never learns why (L-134). The person is told that something changed, within confidentiality | ACTIVE-GOVERNANCE §5; E · Security |
| **Missing figures** | Never shown as zero. A missing figure says what will make it appear | ACTIVE-GOVERNANCE §5, «Experience»; KOSAKATA-RIWAYAT-DAN-PENOLAKAN §4; TINJAUAN-AR79-PLAN §2 L-97 («—» means «belum cukup data») |
| **Comparison** | Learners are compared only with their own earlier results. No ranking | ACTIVE-GOVERNANCE §5, «Experience» |

## 4 · The pedagogy behind it

The learning cycle (pre-test diagnosis → personal reading → post-test mastery) is in `docs/product/SPEC - Siklus Belajar Dr. Gladys.md`. Its pedagogy is current; its technical detail is historical. ADR-0005 covers the learning-cycle engine.

## 5 · Known gap

**There is no statement yet of minimum evidence quantities** (for example, how many items make a domain judgement sufficient) beyond what each mode's ADR and the D2 spec define. If one is needed, it is a product decision for the owner with Dr Gladys's educational input. **It is not to be invented in code.**

## 6 · Professional-learning assessment policy — approved (22 Dec), NOT built

**Status:** approved for implementation after 4.1. Until it is built, the product keeps today's rule and today's words.

**Approval:** the owner, 22 Dec; and, by the owner's word the same day, endorsed by Dr Gladys: «We now have both owner approval and educational endorsement from Dr Gladys».

**Purpose and reach** (owner, 22 Dec): «Professional-learning participants may repeat an assessment, subject to a minimum interval of 14 days between attempts. The purpose is to discourage repetitive trial-and-error attempts and encourage genuine learning, reflection and improvement before reassessment.» «Applies to teachers undertaking professional learning as learners. The 14-day waiting period begins upon completion of the previous attempt. PINTAR displays the earliest date the participant may attempt the assessment again. The restriction must be enforced by the database, not merely by disabling the button. Existing certificate integrity and assessment rules remain unchanged. Implementation is post-4.1, with no expansion of current development scope.»

**The policy, verbatim:**
- «Minimum 14-day interval between formal assessment attempts.»
- «No fixed maximum number of attempts.»
- «No additional approval solely for a repeat, subject to existing assessment governance.»
- «Voluntary practice after passing, without altering certified achievement.»
- «Ordinary practice and self-directed learning remain unrestricted by the waiting period.»
- «Database-enforced eligibility, with the next available assessment date clearly displayed.»
- «No change to the current closure scope.»

## How a sitting ends, and whether it uses an attempt (22 Dec)

The owner asked to distinguish authorised termination, ordinary expiry and voluntary submission; the table says for each whether it uses an attempt. What the code does was read by the reviewer on main `35fac7b16`; a test or walk is named where one was found.

| How it ends | Attempt used | Scored | Held by |
|---|---|---|---|
| The learner hands it in | yes | yes | none identified |
| Time runs out | yes | yes, what was saved | `a1.test.ts` A1-S03 (school class) |
| The teacher ends it «Dinilai» | yes | yes | `a1.test.ts` A1-S02 |
| The teacher ends it «Tidak dihitung», a held sitting included | no | no | `a1.test.ts` A1-S02, A1-S04 |
| The assignment is ended or withdrawn | no | no | none found |
| The class is moved up or kept back | no | no | none found |
| The learner transfers or leaves | no | no | none found |

In the last three rows, a sitting already past its deadline ends by time instead. The record keeps the kinds apart (status, closure kind, termination cause); some screens do not (the «handed in» wording). The table covers endings a person causes through a screen; the reviewer's record holds the rest.
