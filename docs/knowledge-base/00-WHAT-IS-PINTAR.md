# What PINTAR is, in plain language

**Read this first.** It needs no knowledge of the repository or the architecture. It was written from the product philosophy, the owner's governance, the journey scripts and the design records, and it points to them. Where a claim could not be checked against a record it is marked «TO VERIFY: <owner>». Where this page and a named record differ, the record governs. **If two records disagree** on anything else, use the six-point rule at the top of the [README](README.md); the live records are on `claude/bob-41-master-plan`, and main's copies may be older.

## 1 · The short answer

PINTAR is a learning platform for schools in Indonesia. A school teaches a chapter; PINTAR helps each learner see where they stand, what to study next and whether they have **really** mastered it; teachers see which learners need attention; school leaders see how well the evidence supports what they are told. When a learner masters a chapter under test conditions, PINTAR issues a certificate that anyone can check.

Its central idea (the founder's, and binding on every decision) is:

> **Knowledge is the beginning. Learning is the purpose. Evidence is the compass. Humans remain responsible. AI accelerates creation.** PINTAR turns knowledge into measurable learning, and uses evidence to improve that knowledge.
> (`docs/product/PINTAR-3.0-PHILOSOPHY.md`, binding)

The same philosophy asks of every screen: *what is the next thing this person needs to accomplish?* The founder's wish is that a first-time user says «This makes sense» without being taught (see [A · Product](A-product.md), «The First Experience»).

## 2 · Who uses it, and what each person is trying to do

| Person | Their question | Where it is written |
|---|---|---|
| **Learner** (young children on a class card, older learners with their own account) | «What should I learn next?» | journeys J1–J4 |
| **Teacher** (educator) | «Which learners need my attention?» | J5 |
| **Content author and reviewer** (in *Studio*) | «Is this educationally ready?» | J6, J7 |
| **School administrator** | «Is my school set up, and who needs something from me?» | J8, J9, J10 |
| **School leader** (head of department, head of school, dean) | «How well do the evidence and results support what I read?» | J11 |
| **PINTAR platform administrator** | «Is the platform healthy?» | J12 |

The twelve journeys are written out, step by step, with their branches and the checks applied to them, in `docs/coordination/ux/roadmap/AUDIT-79-SKRIP-PERJALANAN.md`. Start there when you want to see what a person actually does.

## 3 · A learner's chapter, from first screen to certificate

1. **Sign in.** A young learner uses a printed class card and its PIN; the school-issued card is for learners only, never for staff. Older learners have an account.
2. **Pemetaan Awal** (a starting map): a short diagnostic of what the learner already knows.
3. **Peta Bacaan** (the reading map): an ordered list of what to study, built from the diagnostic.
4. **Lessons** with step-by-step help.
5. **Uji Penguasaan** (the mastery check): a sitting without help. Its result is **«Lulus.»** («Passed») or **«Belum lulus.»** («Not passed yet»). A learner who does not pass is shown the reason and what to study, and may try again: retakes of a certifying check are allowed until they pass, within any attempt limit the school has set (beyond a limit, a teacher's approval is needed). TO VERIFY: Daisy, the wording of the retake rule against ACTIVE-GOVERNANCE §5 and the 7 Dec ruling L-166.
6. **Hasil** (the result): the verdict first, in words. The latest completed result is the one in force; a retake in progress is shown beside it, not instead of it.
7. **Sertifikat** (the certificate): issued when the result in force passes. Anyone can verify it on a public page; the page confirms it against the school that issued it.

Things that go wrong are part of the design, not afterthoughts: a lost connection, a changed device, time running out, a key correction after results exist. Each has a defined recovery that tells the person what happened and what to do next (journey J4; `docs/coordination/ux/completion-4.1/A3-KODE-PEMULIHAN.md`).

## 4 · How PINTAR treats evidence (what makes it different)

- **It says when it cannot say.** A figure with too little evidence behind it is not shown as zero or guessed; PINTAR says «Belum dapat disimpulkan» and, on the teacher’s own class, states what would make the figure appear. On a leader’s page (owner, 17 Dec; since S2b) a withheld row is the phrase alone, with one neutral sentence for the block: no reason per row, no count and no way to the figure. Three outcomes are never confused: *not passed* (known, not met), *cannot yet be decided* (not enough evidence) and *cannot be calculated* (excluded). See [EDUCATIONAL-EVIDENCE-POLICY.md](EDUCATIONAL-EVIDENCE-POLICY.md).
- **One verdict everywhere.** The learner, the teacher and the public certificate page must agree about the same result.
- **Learners are compared only with their own earlier results.** No ranking, no cheering. Class dots and lists are positions and bands, never an order of merit.
- **A certifying result shows no answer key and no per-question marks to the learner.** Feedback is qualitative first.
- **A certificate means mastery under test conditions.** If an answer key is later corrected, the original result, the recalculated result and the current validity are stated truthfully and separately.
- **Every screen answers one question, offers the next step, and promises only what PINTAR does.** The words are controlled in one word list, Indonesian first and English complete.

(Sources: ACTIVE-GOVERNANCE §5; `docs/completion-4.1/D2-CERTIFICATE-CONDITIONS-SPEC.md`.)

## 5 · Where PINTAR's remit ends

- **PINTAR recommends; people decide.** A suggestion carries its basis, the evidence and its limits; the teacher decides and may disagree.
- **It does not rank learners or schools,** and never shows a figure it cannot support.
- **AI is for educators only, never for learners,** and no learner's personal information goes to an outside provider. AI drafts are reviewed by people before anything is used. At the time of writing the AI features are inactive (no provider integration is installed).
- **It is not yet available to users.** The platform is on a staging environment with synthetic data only; the production environment has not been promoted. The plan is a pilot (ten adults first, then a classroom), then the comprehensive walkthrough after PINTAR 5.0. Every production release is the owner's separate decision.
- **It protects institutional boundaries.** A school's evidence belongs to that school; people see only what they legitimately need and nothing more.

## 6 · Why it exists

PINTAR was built from a pedagogy designed with its educational adviser (the learning cycle: diagnose, map, learn, test, measure), and from a conviction that schools hold knowledge and examination evidence they cannot easily use. The founder's aim is a product that makes a teacher discover something meaningful about a learner that would otherwise stay hidden among papers and spreadsheets, and that tells a learner not only that an answer was wrong but what to learn next, without discouragement. «Perfection is the aspiration. Trustworthiness is the standard.» (the founder's First Experience message, [A · Product](A-product.md)).

TO VERIFY: Bob, that this paragraph states the educational adviser's role accurately (the governance records the adviser's educational acceptance of the complete platform as pending).

## 7 · What to read next

Choose by what you need to do: see [README](README.md) §1, «Reading paths». For the decisions behind the rules above, and the reasons future teams are likely to revisit, read [DECISIONS-AND-REASONS.md](DECISIONS-AND-REASONS.md).
