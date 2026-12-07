# PINTAR · Elevating the Human Experience
## 1 · Independent assessment (before any collaboration)

> **Standing (7 Dec 2026):** OBSERVATION. Pete's independent first reading of `main` at `2fb7a377`, before any collaboration. It approves nothing and changes nothing; what grew from it is a PROPOSAL for after 4.1 (see 02 and 03).

**Status:** my own first-time reading of the product, written before I spoke with anyone about it. Recommendations only; nothing in the product was changed.

**What I looked at:** `main` at `2fb7a377`, run locally against the synthetic audit world (five invented schools). I used PINTAR as a first-time learner (class card, phone), an older learner who passed and one who did not, a teacher with a running class, a teacher new to PINTAR, a school administrator of a set-up school and of an empty one, a head of school, a staff member who teaches, leads and reviews, a content author and reviewer, and the platform operator. Widths 1280 and 390, and the browser's print path. About 250 screens.

**A limit to state first:** the classes with enough results to show real figures live in the development school, which may not be used for shared screenshots. I studied those screens but none appears in this work; the concepts use invented data.

**How the walk and the captures were made** — *OBSERVATION (operational, for whoever repeats it):*
- **Setup.** A separate worktree on `main` with `audit/dunia` taken from `claude/audit-79-world`. Run `scripts/dev/siap.sh`, then `audit/dunia/muat.sh`, then build and `next start -p 3999 -H 127.0.0.1`. The synthetic certificates are issued with the walk's `terbitkan.mjs`.
- **What may not appear in a shared capture:** the development school, the evaluation personas, and the bootstrap tenant with its classes. The product footer names a real person, so captures hide it with `.pin-kaki{display:none!important}`.
- **Traps.** A generic click-walker misclicked inside Uji Penguasaan, and a test resumes at the first unanswered question, so the sitting needed its own short script. Tour screenshots came out blank until the walker opened `/belajar` first.
- **Boards.** The HTML in `konsep/` is rendered with Playwright at 2× (CSS width 1148 for board 01, 1150 for 04, 920 for the rest; `blok-gambar` 1500). The 12 px floor is checked on computed font size, not by eye. A review from the PNG read 12 px cell text as 11 px, while the same measure found real 11 px phone-tab labels.

---

### The one-sentence finding

PINTAR is honest, careful and calm, and it says so in sentences. Almost nothing is drawn, almost nothing is large, and the same fact is often stated in two or three places, so the product's intelligence reads as caution rather than as insight.

### What already works and should be kept

| Strength | Where I saw it |
|---|---|
| **One question, nothing else.** The learner's question screen: one question, four large answers, two buttons, quiet progress dots. | Pemetaan Awal and Uji Penguasaan on a phone |
| **One thing worth doing first.** A new teacher's home shows a single suggestion with its action. | «Materi yang diterbitkan sekolah belum disediakan untuk 8C» |
| **Plain first-person choices.** | «Mau ke mana hari ini?» · «Saya mengajar» · «Komputer siapa ini?» |
| **Honesty about evidence.** PINTAR declines to show a figure it cannot support, and says how far away it is. | «Belum cukup data: 3 murid; perlu 5» · «Kesiapan bukti» |
| **A readiness checklist for a new school.** It names what is left and where to do it. | «Persiapan sekolah» |
| **The reviewer's view of a question.** Each wrong option shows why it is wrong and what misunderstanding it signals. | Studio, package page |
| **A report that starts with a sentence written from the data, then draws it.** Newer than the screens I was shown in December. | Ringkasan Kelas, Ringkasan Sekolah (section A) |
| **Verification.** One large answer, then the facts. | «Status: Berlaku» |
| **Reporting a problem.** Three plain questions and «Masalah ini menghentikan kelas saya sekarang». | Laporkan masalah |
| **Colour, type and restraint.** Teal, warm paper, Plus Jakarta Sans. No decoration, no applause. | Everywhere |
| **The Kartu PINTAR.** The one object with a visual identity of its own. | Akun saya |

### What holds the experience back

**1 · Everything is the same size.** Section labels are 12px grey capitals, values are 14px, headings are modest. A class's single most important fact and a footnote about data sources carry the same weight. Nothing tells the eye where to land.

**2 · The product explains itself more than it shows.** Nearly every page opens with a sentence defending a policy: «PINTAR tidak menandai kelas sebagai milik seseorang…», «Bukan peringkat, bukan penilaian, dan tidak menyebut sebabnya…», «Menyediakan materi tidak sama dengan menerbitkannya…». Each is true and well meant. Together they make the page read as a disclaimer, and they push the content down.

**3 · Absence of evidence is shown at full size, many times.** On the build I walked, a class with one result shows five cards that each say «Belum ada bukti yang memenuhi syarat untuk angka ini». The printable class report runs seven lettered sections that are nearly all empty. PINTAR's most distinctive trait, declining to conclude too early, appears as repetition instead of as one designed, recognisable state.

**4 · The same thing appears in several places, drawn differently.**
- A learner's chapter appears twice on the home page, and the reading map is repeated on the chapter page.
- A teacher's four running assessments are listed twice on the home page.
- Class evidence is drawn one way on «Lihat bukti» (thin grey bars) and another on «Ringkasan Kelas» (labelled bars, bands, dots).
- A head of school has three overlapping pages for the same figures.

**5 · Four layouts in one product.** Mengajar uses a narrow column with a small label above the title; Studio uses tabs and a wide page; Konfigurasi uses full-width cards; the area chooser is centred with no sidebar. Moving between them feels like changing products. On a 1280 screen, most Mengajar pages use about 560px and leave the right half empty.

**6 · A phone gets the desktop page, stacked.** The teacher's evidence page is about 3,600px tall at 390px, with each label and each number on its own row. The learner's phone header takes three rows (about 160px) before any content. Print is also the screen reflowed: three A4 pages, two of them mostly empty.

**7 · The peak moments are the flattest.** The learner's result, the reason the journey exists, is a heading «Hasil», a small coloured notice and three lines of small grey text. «2 dari 3 soal dijawab tepat» sits in the footnote.

**8 · The first experience is a manual.** Every role's first screen is covered by a seven-step tour. For a grade 4 child it speaks as «Anda». Skipping it does not stop it returning on the next visit unless a box is ticked.

**9 · When a learner has not passed and no attempt is left, the page reads as "done".** After «Belum lulus», «Apa berikutnya» says «Bab ini sudah selesai dikerjakan» and «Tidak ada lagi yang menunggu», and the home card is titled «Selesai». The result page says «Tanyakan kepada guru Anda kapan dapat mengulang».

*What I saw, exactly:* Sinta Maharani, class 8B at SMP Sintetis Cendekia, «Persamaan Linear Satu Variabel», «Kesempatan ke-1», 5 of 6 with the must-be-right question missed. Her school's limit is one attempt, so she had none left: this is the product's honest end state, not a fault. I did not walk a learner who still had attempts; Daisy confirms that such a learner sees the offer («Kesempatan ke-n dari {batas} dapat dikerjakan», «Mulai»). The open question is one of words and feeling, which Daisy owns: «Selesai» beside «Belum lulus» reads as finished, at the moment the learner most needs to know what happens next.

**10 · Small frictions.** The mastery test needs three actions per question (choose, «Simpan jawaban ini», «Berikutnya») where the first assessment needs one; the sign-in page puts four paragraphs of exceptions under the button and offers the class card, the youngest users' door, last and smallest; every class row in the structure editor carries a red «Nonaktifkan».

### What I think this adds up to

The foundations are right and should not be disturbed: the evidence rules, the restraint, the wording's honesty. The opportunity is one of **emphasis and form**:

- decide, on every screen, the one thing a person came for, and make it large;
- draw what can be drawn, with one family of charts used everywhere;
- say each thing once, in one place;
- turn «belum cukup bukti» into a single designed state that people recognise as PINTAR;
- design the phone and the printed page for what people do with them;
- let the result, the certificate and the first screen be the most carefully made moments.

Part 2 sets out the proposed design language. Part 3 shows it.

---

### Corrections after review (7 December)

I wrote the assessment above before speaking with anyone, and I have left it as written apart from the items below.

| Item | Correction | From |
|---|---|---|
| The learner who did not pass (point 9) | Rewritten above: the attempt limit had been used, so it is the honest end state, and a learner with attempts left sees an offer. | Daisy |
| «Sisa waktu 179 hari» | Removed. It is the test world's long window, not a product fault. | Daisy |
| Repeated «belum cukup bukti» (point 3) | The single-lead design already exists (4.0 C1). What I saw is the build I walked; my proposal is the same idea, drawn. | Daisy |
| «Anda» to a grade 4 child (point 8) | Already decided: «kamu» for primary learners, not yet built. | Daisy |
| A learner who passed and saw no certificate | Withdrawn. I had guessed the class card was the reason; nothing in PINTAR depends on card or email sign-in. The test school's evidence is synthetic, which can never earn a certificate, and the result page rightly said nothing about one. | Daisy |
| The plum band on the certificate | Deliberate. It is a ceremony colour that follows the course and stays separate from the teal interface. | Daisy |
