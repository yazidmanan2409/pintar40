# PINTAR · Elevating the Human Experience
## 2 · Proposed design language · 3 · Concepts · 4 · What to do first

**Status:** second draft, 7 December 2026, revised after Daisy's review and Sharon's recommendations (passed on by Bob). Recommendations and visual concepts only. No product code, database or deployment was touched. Every name and number in the images is invented.

**Read with:** `01-INDEPENDENT-ASSESSMENT.md` (what I found). The images are in `konsep/`, with their HTML sources beside them.

---

## 2 · The design language, in five rules

Sheet: `konsep/PINTAR-00-bahasa-desain.png`

PINTAR's colour, typeface and calm stay exactly as they are. The proposal changes emphasis and form.

| # | Rule | What it means on a screen |
|---|---|---|
| 1 | **Satu layar, satu hal** (one screen, one thing) | Each screen opens with what the person came for, set largest. Everything else is smaller or one tap away. |
| 2 | **Tunjukkan, lalu katakan sekali** (show it, then say it once) | What can be drawn is drawn. Each fact has one home. |
| 3 | **Bukti punya bentuk** (evidence has a shape) | A dot is a learner, a square is a question, a bar is a learning objective, a black line is the target. «Belum cukup bukti» has one shape too. |
| 4 | **Setiap klaim membawa dasarnya** (every claim carries its basis) | One line under each finding: from what, from how many learners, as of when. Limits are stated once, at the foot. |
| 5 | **Bentuk mengikuti keadaan** (form follows the situation) | Phone for "what now". Desktop for understanding. Paper for discussing and keeping. Same evidence, same meaning. |

**What would make a PINTAR screen recognisable without the wordmark:**
- a sentence written from the data as the headline;
- the dot, the square, the bar and the black target line, used the same way everywhere;
- the dashed «belum cukup bukti» state, which shows how close the evidence is instead of hiding it;
- the basis line under every claim.

No other educational product I know makes "we cannot conclude this yet" a visible, designed part of its identity. PINTAR already believes it. This makes it seen.

## 3 · The concepts

| Image | What it shows | What it replaces today |
|---|---|---|
| `PINTAR-01-murid-ponsel.png` | A learner on a phone: sign-in with the class card first; home as one labelled path with one button; the result when passed; the result when not passed. | Card sign-in as the last link; three header rows; the chapter shown twice; five unlabelled dots; a seven-step tour; a result page whose largest element is the word «Hasil». |
| `PINTAR-02-guru-kelas.png` | One class page for a teacher on desktop: headline, one suggestion with its basis, where the class stands, which objectives need another look, what is running, what can be done. | Three pages («8A», «Lihat bukti», «Langkah berikutnya»), five equal buttons, a 560px column, policy sentences as openers. |
| `PINTAR-04-pimpinan.png` | The head of school's first page: one sentence, the decisions waiting, «Kesiapan bukti» as the opening picture, and objectives per class as a coloured map. No names and no per-learner dots. | Three overlapping pages (leader home, school page, Ringkasan Sekolah) built from cards of sentences; the class × objective table as text. |
| `PINTAR-05-admin-sekolah.png` | A new school's administrator: the existing «Persiapan sekolah» checklist as the first page, drawn as a numbered path with the current step opened (which classes are done, which are not) and one next step. The settings index becomes the six most used, each with what is waiting. | The checklist sitting on top of a 17-link settings index; six side menus; «Sistem & Konfigurasi» inside «Konfigurasi». |
| `PINTAR-06-studio.png` | A reviewer in Studio: the same shell as Mengajar, the seven steps to publication as the shared path, «Giliran Anda» as the decision card, misconceptions shown as labels on each option. Nothing added to what the page holds today. | Studio's own layout (tabs, full width, no breadcrumb); the steps as a wrapped row of dots; misconceptions as grey lines of text. |
| `PINTAR-03-guru-ponsel-cetak.png` | The same evidence on a phone (two screens) and on one composed A4 page with room to write. | A 3,600px phone page; a three-page printout that is the screen reflowed. |

The learner's question screen is deliberately not redrawn. It is the best screen in the product.

## 4 · What would help users most, in order

| Order | Refinement | Who gains | Size of change |
|---|---|---|---|
| 1 | **The result moment** (passed and not passed), including saying plainly what comes next | Every learner, at the moment that matters most | One page |
| 2 | **One designed «belum cukup bukti» state** in place of repeated empty cards | Teachers and leaders, on most evidence pages today | One component, many pages |
| 3 | **Headline sentence and basis line on every evidence page**; policy explanations moved to the foot | Teachers, leaders | Pattern, applied page by page |
| 4 | **One class page** in place of three, using the full width | Teachers, daily | One page; the largest single piece |
| 5 | **Phone layouts designed for the phone** (learner header, teacher "today" view) | Learners on phones, teachers between lessons | Per page |
| 6 | **Sign-in with the class card first; exceptions behind one door** | The youngest learners, on day one | One page |
| 7 | **The tour replaced by screens that explain themselves**, with the tour kept in Bantuan | Everyone, on first use | Small |
| 8 | **One printed page per report**, composed for paper | Teachers, leaders, meetings | Per report |
| 9 | **One layout grammar** across Mengajar, Studio, Konfigurasi and Pimpinan | Staff with more than one role | Gradual |

Items 1, 2 and 3 are small and would change how PINTAR feels more than anything else.

## 5 · PINTAR information blocks

The owner's observation: the same few pieces recur across every board, and they could become the reusable building blocks of the standard reports and, later, Report Studio. Each block has a visual meaning (Daisy, Pete), an educational meaning (Daisy), a disclosure meaning (Sharon) and a data meaning (Second Eye). None of these is mine to settle alone; this table is the starting list.

| Block | What it says | Rules already known | Open, to settle together |
|---|---|---|---|
| **Kesiapan bukti** (evidence readiness bar) | How much can be read yet: enough, some, none | Counts only the reader's own scope, stated as «Lingkup Anda: n kelas». A class the reader may not see is absent without a word: no gap, no «n hidden» (Sharon) | Thresholds per level (class, objective, school) |
| **Batang tujuan** (learning-objective bar) | One objective, 0–100, with the black target line | Always the same scale; below target uses outline and hatching, not colour alone | Whether a per-objective figure is ever shown to a learner (74b says no mastery claim) |
| **Partisipasi** (participation dots) | Who has submitted, as one dot per learner | One dot is always one learner; never named in the dots | Above which class size a thin bar replaces dots |
| **Sebaran kelas** (class spread) | The class's spread on the result scale | Position and band colour only; no order as a list; only above the class minimum; never on a leader's page; «bukan peringkat» (Sharon) | — |
| **Peta tujuan** (objective map) | Objectives across classes, each class's own figure | Approved by Sharon as a change of form of the existing grid: cell = that class's own figure, minimum 5; below it the one «belum» shape, never estimated; number beside colour and «di bawah target» in words; no school-wide row or column figure; classes in name order; no names, dots or drill to a learner; the chapter selector never combines chapters | The exact test of "comparable": same test version, same window, minimum per cell |
| **Kartu keputusan** (decision card) | One suggestion, its basis, and that the person decides | One per screen, always skippable; names only from an existing list | — |
| **Belum dapat disimpulkan** | How close the evidence is, and what is missing | One state instead of a card per figure; one dot per learner up to the threshold. Inside it, each withheld figure is named compactly by class and topic: what it is, how far, what will make it appear (Sharon). A figure the reader may not see never appears in it. On a leader's page a tiny class shows «belum cukup» without its number | — |
| **Dasar dan batas** (basis line and limits) | What a claim rests on, and what it cannot say | One line under each finding; limits once, at the foot | — |

## 6 · Does the grammar hold? A check across the six boards

The owner's point (7 December): the lasting deliverable is not the mock-ups but the grammar that lets PINTAR grow without losing its identity, its educational integrity or its simplicity. So the test is whether six different experiences can be built from the same few pieces, and where they cannot.

| Block | 01 Learner | 02 Teacher | 03 Phone and paper | 04 Leader | 05 Admin | 06 Studio |
|---|---|---|---|---|---|---|
| Shell (side or top bar, breadcrumb, label, title, basis line, foot) | ● phone | ● | ● | ● | ● | ● |
| Headline written from the data | · | ● | ● | ● | ● | · |
| Kartu keputusan (one action, its basis, the person decides) | · | ● | ● | ● «Menunggu Anda» | ● «Langkah berikutnya» | ● «Giliran Anda» |
| Jalur (path of steps) | ● 5 steps | · | · | · | ● 3 steps | ● 7 steps |
| Kotak (one square = one question) | ● result | · | · | · | · | ● list, per objective |
| Partisipasi (one dot = one learner) | · | ● | ● | · | · | · |
| Sebaran kelas | · | ● | ● | never | · | · |
| Batang tujuan (0–100, black target line) | · | ● | ● | · | · | · |
| Peta tujuan | · | · | · | ● | · | · |
| Kesiapan bukti | · | · | · | ● | · | · |
| Belum dapat disimpulkan | · | ● | ● | ● | · | · |
| Dasar dan batas | ● | ● | ● | ● | ● | ● |

**What the check shows**
- **The shell, the decision card and the basis line appear on all six boards.** Those three carry most of the identity, and they need no data.
- **The path is one component in three places,** with 5, 3 and 7 steps, vertical and horizontal.
- **The evidence blocks belong to teachers and leaders.** The learner sees only the result and the squares, which matches ruling 74b (no mastery claim per objective to the learner).

**Where the grammar does not yet hold: for Daisy and me to settle**
1. **A filled square means two things.** On the learner's result, a filled square is a question answered correctly. In Studio, it is a question the reviewer has opened. Same shape, different meaning of fill. Either Studio's squares need their own state vocabulary (outline only, with a mark for "has a note"), or Studio uses a different shape.
2. **Three one-off pieces.** The two pass conditions on the learner's result, the class tiles on the admin's path, and the misconception label in Studio. Each should become a named block or be removed.
3. **The warm colour does two jobs.** In evidence it means "below target". In Studio it marks a reviewer's note, and on the admin board a class with no learners. The language sheet says warm is only for "needs attention". These last two may fit that rule, but it should be decided, not drifted into.
4. **Wording of the blocks' own labels.** «Belum dapat disimpulkan» against «Belum cukup untuk menyimpulkan», «Layak dikerjakan lebih dulu», «Giliran Anda», «Menunggu Anda»: three names for the decision card in three places. One name, or one per role, is Daisy's call.

## After the owner's review of concept 04 (7 December)

| Owner's point | Change |
|---|---|
| The headline implied a school-wide conclusion | Now «7 dari 12 kelas sudah bisa dibaca. Di 3 dari 7 itu, soal cerita di bawah target.», and the basis line says no conclusion is drawn about the other 5 classes. |
| Insufficient evidence is not insufficient permission | The two are kept apart in the logic. On screen, «belum cukup» is shown and named; a class outside the reader's scope is absent without a word, so the page does not reveal that it exists (Sharon). I first drew a grey "outside your scope" line and removed it on her advice. The page states its scope positively instead: «Lingkup Anda: 12 kelas». |
| Side by side creates an impression of comparability | Each row compares only classes with the same Uji Penguasaan version and enough evidence; a class on another version shows «lain», with no figure. The exact test of comparability is listed for Sharon, Daisy and Second Eye. |
| The map must not rank teachers | Classes always in name order, stated on the page and added to the language sheet's "never". |
| Five dots for ten results broke the grammar | Now ten dots for ten learners. The language sheet adds the rule: one dot is always one learner; above a threshold of 12, a thin bar with a threshold mark. |

## What changed after review

| Point | What the reviewers said | What I changed |
|---|---|---|
| Names on a printed class page | Only the «Murid yang perlu penguatan» list may carry names, only for the class's own teacher, and only on a recorded print with the printer's name, a reference and a line that the sheet is the teacher's own. "Below target" is a count. No names on a leader's print. (Sharon) | Concept 03 redrawn to exactly this. The plain browser print stays as it is today and carries no names. |
| The unnamed dot strip | Consistent with «bukan peringkat» if each dot is position and band colour only, never ordered as a list, drawn only where the class minimum is met, never on a leader's page, and described as the spread of the class. (Sharon) | Wording and notes changed on concepts 02 and 03 and the language sheet. |
| The suggestion card | It named "7 learners below target", a wider group than today's named list. | Now refers to the «Perlu penguatan» band and opens that existing list. |
| A learner who has not passed | A retake within the limit is already offered with «Mulai»; no retake button after a pass. (Daisy) | Concept 01, screen 4 now shows «Kesempatan ke-2 dari 3 dapat dikerjakan» and «Mulai» directly under the reading step. |
| Voice for primary learners | «kamu», already decided, one register per page. (Daisy) | The primary learner's screens use «kamu». |
| Policy sentences | «Bukan peringkat… PINTAR tidak tahu sebabnya» must stay beside any list of names, short. The class-assignment sentence can move. The publishing fact belongs beside its control. (Daisy) | Language sheet and concepts say this instead of "move them all to the foot". |
| Result words | «Lulus» / «Belum lulus» only; «Selesai · Lulus» / «Selesai · Belum lulus» on the chapter card. (Daisy) | Used as given. |
| No certificate after a pass | The reason I drew (the class card) was a guess and is untrue: eligibility does not depend on how a learner signs in. (Daisy) | Removed. The passed screen shows «Sertifikatmu sedang disiapkan.», and nothing where no certificate can exist. |
| Certificate | The plum band is deliberate and separate from the interface. (Daisy) | Added to "never" on the language sheet. I no longer propose redrawing the certificate's colour. |

## Still open

| Point | For |
|---|---|
| Daisy will judge the concepts for wording and accessibility first, then layout. | Daisy |

**On my 2 December mock-ups:** the Pemetaan Awal to Uji Penguasaan line and the «+34 poin» are withdrawn; the two assessments use different questions and must not be joined. Evaluative sentences about one learner are withdrawn. Bantuan, Laporkan masalah, ID/EN and Keluar are present in every frame here.

## Not yet done

- No further boards are planned. The certificate stays as it is. The next work is refining the grammar with Daisy (§6).
- Concept 04 (head of school) asks Sharon one question: may the class × objective map for a chosen chapter appear at school level with today's thresholds.
- Widths below 390px and English were not drawn.
