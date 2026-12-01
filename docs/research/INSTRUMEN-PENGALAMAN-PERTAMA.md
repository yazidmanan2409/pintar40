# The first-experience instrument · draft

**Status:** draft, approved by the owner on 1 December 2026, to be **kept for the comprehensive walkthrough after 5.0**. It can also be used in any interim educator review or classroom pilot the owner approves. It changes nothing in the product and adds nothing to it.

**What it adds** to the walkthrough's existing observer sheet (`docs/coordination/walkthrough-gladys/OBSERVER-SHEET.md` on the master-plan branch):
1. **Five short questions after each journey,** asked in Indonesian. They record how the participant felt (lost, frustrated, confident, at ease, well helped), not only whether they finished.
2. **Independent repetition.** The participant later repeats an equivalent task with no help. This records whether the first success becomes the ability to do it alone.

The existing sheet's rules all stay in force: don't lead, give the smallest help only when someone is genuinely stuck, write their words first, and fix or promise nothing.

**Source:** adapted from Ceneda, Gschwandtner and Miksch (2019), *Visual Informatics* 3: 177–191. Their study asked five such questions on a 5-point scale and measured time, correctness and steps. It never measured whether people could do the task again alone. The independent repetition fills that gap, as recommended in `RESEARCH-ASSESSMENT-VISINF-2019.md`, P2-e.

---

## 1 · Ground rules

- **Consent first.** The participant agrees, in writing, to be observed and to answer the questions. They may stop at any time without giving a reason.
- **What is recorded:** a participant code (for example, P3), never a name. Their role in the session, the device and browser, and the date. Recordings of the screen or voice are made only if the participant agrees, as in the existing sheet.
- **Invented data only.** The school, the learners and every name on screen are fictional.
- **Nothing is collected by PINTAR itself.** The observer records the times and answers on paper or in a separate form. The product does not track the participant, and this instrument must never be turned into product tracking of teachers or learners.
- **It evaluates PINTAR, not the person.** No result is ever used to judge a participant, ranked, or shared with their school or employer. Every report says so.

## 2 · For each journey

### 2.1 First attempt (the observer records)

| Field | What to write |
|---|---|
| Journey | From the list in §4 |
| Start and end time | To the minute |
| Completed? | Yes alone · Yes after help · No |
| Help given | Count, and for each: time, where, the exact help (the existing sheet's `HELP REQUIRED` entry) |
| Wrong turns | Each time they went somewhere they then left without doing anything, or used the browser's back button to undo a step |
| Questions they asked aloud | Their words |
| In-product guidance seen | None · tour · step list · suggestion panel · other (name it) |
| Correct outcome? | Yes · partly · no, judged against the journey's stated end state (§4) |

### 2.2 Five questions, asked straight after the journey

The observer reads each question aloud and shows the card with the five answers. The participant points or says a number. Ask in this order, without commenting on any answer.

| # | Pertanyaan | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| T1 | **Selama mengerjakan tadi, seberapa sering Anda bingung harus ke mana atau melakukan apa?** | Tidak pernah | Jarang | Kadang-kadang | Sering | Hampir selalu |
| T2 | **Seberapa kesal atau terhambat yang Anda rasakan?** | Sama sekali tidak | Sedikit | Cukup | Banyak | Sangat |
| T3 | **Seberapa yakin Anda bahwa hasil kerja Anda tadi sudah benar?** | Tidak yakin | Kurang yakin | Cukup yakin | Yakin | Sangat yakin |
| T4 | **Seberapa mudah tugas tadi bagi Anda?** | Sangat sulit | Sulit | Biasa saja | Mudah | Sangat mudah |
| T5 | **Apakah petunjuk yang ada di layar sesuai dengan yang Anda butuhkan?** | Sama sekali tidak | Kurang sesuai | Cukup | Sesuai | Sangat sesuai |

For T5, add the option **«Saya tidak melihat petunjuk apa pun»** and record it separately; it is not a score.

**One open question:** **«Apa yang paling membantu tadi, dan apa yang paling menghambat?»** Write the answer word for word.

**What the questions measure** (for the team, not the participant): T1 how lost they felt; T2 how frustrated; T3 how confident; T4 how easy it was; T5 whether the help suited them.

## 3 · Independent repetition

**Why:** a person who finishes a journey with guidance or help has not yet shown they can do it alone. PINTAR should be learnable, not only followable.

**When:**
- **Same session (required).** Repeat each journey at least 20 minutes later, after at least one other journey in between.
- **Later session (preferred, if the participant agrees).** Repeat again after 3 to 7 days.

**How:**
- **Equivalent task, not the identical one:** the same kind of work with different data. For example, a different class, chapter or learner (see §4), so the participant cannot simply repeat remembered clicks.
- **No help.** The observer gives no help unless the participant is genuinely stuck, and records any help exactly as in §2.1. In-product guidance appears only as PINTAR itself would show it to a returning user. A tour already dismissed is not reopened by the observer.
- **Record the same fields** as in §2.1, and ask T1–T5 again.

**Read the two attempts side by side** (§5).

## 4 · The journeys

Choose the journeys that match the walkthrough's roles. Each has a stated end state, so "correct outcome" can be judged, and an equivalent task for the repetition.

| # | Role | First attempt | Equivalent task for repetition | Correct end state |
|---|---|---|---|---|
| J1 | Teacher | Make chapter A available to class 7A | Make chapter B available to class 7B | The chapter is shown as available to the right class, from the right date |
| J2 | Teacher | Find which section of chapter A class 7A finds hardest, and which learners are below target | The same for chapter B in class 7B | They name the section and the learners correctly, and say why from what the screen shows |
| J3 | Teacher | Ask the learners below target in 7A to re-read the weak section | The same in 7B | The request reaches the right learners for the right lessons |
| J4 | Teacher | Request another attempt for one learner | The same for another learner | The request is sent with a reason, to be decided by the right person |
| J5 | Learner | Complete a chapter's learning cycle up to the Uji Penguasaan, then read the result | Another chapter | The test is completed, and they can say what the result means and what to do next |
| J6 | School administrator | Add a small class of people and prepare their class cards | Another small class | The people exist in the right class, and the cards are ready to print |
| J7 | Head of department or leader | Find, in the school summary, one thing that needs attention and say what the evidence supports | Another subject or class | A correct reading, including what the screen says cannot yet be concluded |

**For the post-5.0 walkthrough,** add the 4.5 and 5.0 journeys when their plans exist. For example: reading a Quiet Intelligence explanation, recording an action taken and reading what followed it. They use the same fields.

## 5 · Reading the results

**Per journey, across participants:**
- completed alone in the first attempt, and in the repetition;
- median time, first attempt and repetition;
- help given and wrong turns, first attempt and repetition;
- the T1–T5 answers, as counts per answer, not averages alone;
- the open answers, grouped by theme in the participants' own words.

**What good looks like:**
- **The repetition is completed alone,** faster and with fewer wrong turns than the first attempt. PINTAR was learnable.
- **T1 and T2 fall, and T3 and T4 rise,** from the first attempt to the repetition.
- **T5 is «Sesuai» or better** among people who saw guidance. If returning users answer «Kurang sesuai», the guidance is too heavy for them.
- **Confidence (T3) matches correctness.** High confidence with a wrong outcome is the most important finding of all. It means PINTAR let someone believe something untrue, for example by misreading a report.

**What it does not show:**
- With a handful of participants, these are **descriptions, not statistics.** Report counts and quotations, not percentages that suggest more precision than there is.
- A journey that fails in the repetition is a finding about PINTAR. It is never a finding about the participant.

## 6 · Materials to prepare before the session

- Consent form (Indonesian).
- An answer card for T1–T5, printed large.
- This sheet, one copy per journey per participant, plus the existing observer sheet.
- Equivalent data prepared in the demonstration school for each repetition task: a second class, chapter and learner.
- A timer.
