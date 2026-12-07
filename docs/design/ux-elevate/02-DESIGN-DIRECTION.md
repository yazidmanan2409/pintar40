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
| Whether each withheld figure must be named individually inside the single «belum cukup bukti» state. Daisy's view: one compact list inside the one state. | Sharon, through Bob |
| Daisy will judge the concepts for wording and accessibility first, then layout. | Daisy |

**On my 2 December mock-ups:** the Pemetaan Awal to Uji Penguasaan line and the «+34 poin» are withdrawn; the two assessments use different questions and must not be joined. Evaluative sentences about one learner are withdrawn. Bantuan, Laporkan masalah, ID/EN and Keluar are present in every frame here.

## Not yet done

- Studio is assessed in part 1 but not redrawn. The certificate stays as it is.
- Concept 04 (head of school) asks Sharon one question: may the class × objective map for a chosen chapter appear at school level with today's thresholds.
- Widths below 390px and English were not drawn.
