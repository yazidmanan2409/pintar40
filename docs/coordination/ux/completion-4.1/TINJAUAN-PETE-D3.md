# Daisy's review of Pete's boards 04–06 and the grammar check «Does the grammar hold?» (7 Dec 2026)

**Read:** `claude/hopeful-turing-43hvpr` 663c7a03, `docs/design/ux-elevate/` (boards PINTAR-04 leader, -05 admin, -06 Studio; `02-DESIGN-DIRECTION.md` §5 and §6; `pintar.css`), against `main` 2fb7a377 and `ar79/ar-d`. Boards 00–03 are in TINJAUAN-PETE-D2 (461e79db) and are not repeated.
**Order, as Pete asked:** words, then accessibility, then layout, then the four grammar questions. Recommendations only. **[Sharon]** = evidence, permissions or privacy: goes via Bob. **[2nd Eye]** = a fact about the product to check.
**Owner's rule I judge by:** show what can be understood visually; explain what needs explaining.
**Overall:** the grammar idea is right and it shows: the shell, the path (5, 3 and 7 steps) and the basis line really are one thing on all six boards. 04 is the best leader page I have seen drawn for PINTAR: one headline from the data, the basis line, the «belum» shape, classes in name order. Below: what must change before 04–06 can be a reference, and my answers on the grammar.

## A. Must change (the board says something untrue, contradicts its own rule, or invents behaviour)

| # | Board | Issue | Change |
|---|---|---|---|
| A1 | 04 | **Dots on a leader's page.** The «Soal wajib» card draws ten dots (8 filled, 2 empty), but the board's own header says «tanpa titik per murid», note 4 says dots «tidak pernah tampil di halaman pimpinan», and §6 marks Partisipasi as absent for the leader. | Replace the dots with the sentence and a plain thin bar with its threshold mark («8 dari 10 murid yang diperlukan»). **[Sharon]** only if you want dots kept. |
| A2 | 04 | **«PINTAR mengusulkan, manusia memutuskan.»** sits under «Menunggu Anda». Those rows are decisions other people put to the leader, not PINTAR's proposals. The sentence is untrue there. | Delete it. Keep it only under a real suggestion. |
| A3 | 04 | **«Menunggu Anda» is not the AR-D block.** (a) Two buttons with two verbs and two weights («Tinjau» filled, «Buka» outlined) draw an importance the order does not have. AR-D: the row's own sentence is the link, with a quiet chevron. (b) The line «Diajukan guru 8B · alasan tercantum» cannot be produced: the read (`menunggu_saya`) carries counts only, no class and no id (D-4). (c) **«Dua paket menunggu tinjauan · Studio»** is not an AR-D kind for a leader (the kinds are: keputusan, ulang, koreksi, integritas). | Draw the AR-D rows: «1 permintaan kesempatan tambahan menunggu persetujuan Anda» (the row is the link), no second line, no buttons. Draw «paket menunggu tinjauan» only after **[2nd Eye]** confirms it is a kind the leader owns. |
| A4 | 04 | **The numbers do not reconcile.** The bar says 7 + 3 + 2 = 12 classes; the grid shows six columns, four with a figure, and 8F «versi 1.1»; 8F is in none of the three buckets. The Dasar line says the 7 classes are on «Uji Penguasaan versi yang sama», yet a class on another version is drawn beside them. The headline counts «3 dari 7»; the grid shows three below target out of four figures. A first-time leader counts the columns. | Make the sample consistent: 7 readable classes (all one version) drawn as 7 columns; a class on another version is a **separate** one of the 12, and needs its own bucket or a stated place («lain versi: 1 kelas»). Say «Tampil 7 dari 12 kelas» where it is fewer than all. |
| A5 | 05 | **The headline is untrue.** «Dua langkah lagi sebelum guru dan murid bisa mulai.» Ten of 12 classes already have learners and nine have teachers; those can start. | «Dua langkah lagi sebelum semua kelas siap.» |
| A6 | 05 | **«Jalan ini saran urutan, bukan kunci.»** In PINTAR «kunci» is the answer key (Studio, this very set of boards), not a lock. | «Urutan ini hanya saran. Semua halaman tetap bisa dibuka.» Also drop «jalan» on screen («jalan», «jalur», «langkah» all appear): the screen says «langkah» only. |
| A7 | 06 | **Invented state: «sudah Anda buka».** Per-question «opened by the reviewer» is not recorded today (note 6 says so), and the card's sentence «10 dari 12 soal sudah Anda buka» nudges a reviewer to open all twelve. Recording what a person opened is new behaviour about a person. | Remove it from the card and from the squares. Draw only what exists: «ada catatan Anda». This also settles grammar problem 1 (below). **[Sharon]** if it is ever wanted. |
| A8 | 06 | **«Murid tidak pernah melihatnya»** (footer, key and reasons). If a learner sees the right answer or its reason after a practice question, this sentence is untrue. | **[2nd Eye]** check; keep as is only if true everywhere, else narrow to «Uji Penguasaan». |

## B. Wording: change / keep

| Board | Item | Verdict |
|---|---|---|
| 04 | «Kelas mana yang angkanya sudah boleh **ditafsirkan**» vs the headline's «sudah bisa **dibaca**» | One verb: **«dapat dibaca»** in both («7 dari 12 kelas Anda sudah dapat dibaca.»). «Ditafsirkan» is a word for analysts. |
| 04 | «Kelas yang belum cukup **bukan kelas yang buruk**; artinya belum.» | **Cut.** It puts the idea «bad class» in the reader's head, and «artinya belum» says nothing. Keep: «Kelas dibaca setelah cukup murid mengerjakan Uji Penguasaan. Hanya kelas dalam lingkup Anda yang dihitung.» |
| 04 | Four phrases for «not enough»: «belum cukup» (header), «belum» (cell), «Sudah ada, belum cukup» (bar), «belum dapat disimpulkan» (legend) | Two words only, by what they refer to. A **class**: «**belum dapat dibaca**» (header, bar: «Ada hasil, belum dapat dibaca»). A **figure**: «**Belum dapat disimpulkan**» (legend; the dashed cell needs no text of its own when the legend sits beside it, but must then be on the same screen). If «belum cukup» is Sharon's own phrase for a leader's page, she says so. |
| 04 | Cell «**lain**» | A bare word. Cell: **«versi lain»**; legend: «diuji dengan versi lain: tidak dibandingkan» (Sharon's words). |
| 04 | «**Soal wajib**» (card) | I cannot tell what is being counted. The label says questions; the figure says learners. Name what it is (existing key?) **[2nd Eye]**. |
| 04 | «Perbandingan angkatan» (link) | Check it exists. A comparison between year groups is a ranking waiting to happen. **[Sharon]** |
| 04 | «Angka gabungan sekolah tidak ditampilkan bila **bisa membuka** hasil kelas kecil.» | Unclear and it explains the suppression rule. **[Sharon]** owns it; plain version if she keeps it: «…bila dapat menunjukkan hasil kelas yang kecil.» |
| 04, 05, 06 | «Senin, 7 Des 2026, 09.05 WIB» | The product's one-timestamp format has no weekday: «7 Des 2026, 09.05 WIB». Small, but one fact, one form. |
| 05 | Tile «**belum ada**» | «belum ada murid». |
| 05 | Next-step card «Tambahkan murid ke 3A dan 3B» **and** the step's own filled button «Tambahkan murid ke 3A» | Two filled buttons for one act. One filled button per screen: the card's. The step's own becomes the quiet link. |
| 05 | «Aktivasi akun · 12 menunggu», «Perpindahan… · 1 permintaan» as grey fine print | See D (question 4): these are waiting decisions, not menu counts. |
| 06 | «**Giliran Anda**» | Use **«Langkah berikutnya»**, which is what AR-D already built: «Langkah berikutnya, «Setujui isi», menunggu Anda.» (`studio.state.explain.ACTION_REQUIRED`). «Giliran Anda» is a third name for a thing that has one. |
| 06 | Path steps: «Setujui isi · peninjau», «Buat terbitan · admin sekolah», then «Kunci terbitan» and «Terbitkan» without an actor | Every step names its actor, or none does. «Kunci» is also the answer key on the same screen (chip «Kunci» on option B): **[2nd Eye]** is «Kunci terbitan» existing wording? If so, leave it and note the double sense for AR-G. |
| 06 | Three chips «Variabel dianggap angka tetap · CDK-VAR» on A, C, D | The point of note 4 is that the reviewer sees at once that three options mark the same misunderstanding. Three identical chips make them read three times. **Draw it once, as a group:** one label, «Pemahaman keliru: variabel dianggap angka tetap (CDK-VAR)», with «A, C, D» beside it. |
| 06 | «Anda peninjau kedua, bukan penyusun paket.» | **Keep.** It tells the person why they, and not the author, decide. |
| 06 | «Catatan Anda: C dan D menandai pemahaman keliru yang sama…» | Keep as sample. It speaks of how learners think, with no name or data. |

## C. Accessibility (WCAG 2.2 AA; ratios computed from `pintar.css`)

| # | Finding | Change |
|---|---|---|
| C1 | **Concept tokens, again.** `--ink-3 #7A8B8E` is **3.40:1** on the paper `#FBFAF7` and **3.05:1** on the «lain» cell `#EEEDE8`. It is used for the «belum» cell text, the «lain» cell, the 11 px labels, legends, the future steps in the path (06), and the counts «12 menunggu» (05). Real information in all of them. (Bob has made the product's tokens binding.) | Use the product's `--ink-3 #5F6A73` (5.53:1 on white). |
| C2 | **Warm is not a product token.** `--warm #A8551F` is 5.04:1 on paper, but the chip text on `--warm-tint #F7EBDD` is **4.49:1** at 11.5 px: one hundredth short of 4.5. | If warm stays (see D, question 3), name it as one token with one meaning, and darken it slightly or set chip text in ink. |
| C3 | **Text sizes.** «di bawah» in the cells is 9.5 px; labels 10.5–11 px; legends 11.5 px; 06's path sublabels 11.5 px. | ≥ 12 px everywhere. The cell can grow from 42 to about 52 px to hold the word at 12 px. |
| C4 | **The class × objective map needs a real table.** Row and column headers (`th scope`), and each cell's accessible name as one sentence: «8B, Menyusun persamaan dari soal cerita: 52%, di bawah target». Colour is already redundant with the number, and below target also has the word and the outline: good. | Add to notes for build. |
| C5 | **320 and 390 are not drawn for 04.** Twelve classes at 64 px cannot sit in a row on a phone. | Draw 390: each class becomes a row (name · n murid · its figures), no horizontal scroll; and 320. A leader on a phone is likely. |
| C6 | **Studio's question tiles** (06) are about 40 × 28 px; our target is 44 px. The «ada catatan» state (warm outline) differs from «belum dibuka» (grey outline) **by colour alone** (WCAG 1.4.1). | ≥ 44 px, or number tiles with adequate spacing; a mark (corner dot) for «ada catatan». |
| C7 | **The path (05, 06).** Future steps are a grey ring and a grey number: the ring is 1.4:1 against the paper (non-text). The number carries the meaning (fine), but it is C1's grey. | Same fix as C1. Mark the current step in the accessible tree (`aria-current="step"`) and give the path a text equivalent: «Langkah 4 dari 7: Setujui isi». |
| C8 | **Danger action into the row menu (05, note 6).** I agree with the proposal. | The menu button ≥ 44 px, its name carries the class: «Menu untuk kelas 3A»; the confirmation that exists stays. |
| C9 | **Chevrons and arrows** («Yang bisa dilakukan →»). | Decorative only; the link text is the name. |

## D. The four grammar questions

### 1 · A filled square means two things

**Decision: fill is reserved.** A **filled square** means one thing only: *a question the learner answered correctly* (learner result). Everywhere else:
- **Studio's list** is not data, it is navigation: draw **numbered tiles** (a different component, «nomor soal»), with a corner mark for «ada catatan». No «opened» state (A7).
- **«Soal per tujuan»** counts questions: draw them as **outline** squares (neutral), a count and not a result.

### 2 · Three one-off pieces

I propose one test: **a piece becomes a named block only if it (a) has one meaning, (b) appears, or will, on more than one board, and (c) has a known rule for what it may disclose. Otherwise it is an ordinary page element.** By it:
- **The two pass conditions** on the learner's result → a named block, **«Syarat lulus»** (one row per condition: met / not met). It appears on every certifying result, and it is the visual form of D2R's «Lulus»/«Belum lulus».
- **The admin's class tiles** → not a block. Use the existing **class label** (name + n murid) as a small component, and the **«belum» shape** (dashed, neutral) for a class without learners. The leader's page and the teacher's home use the same label.
- **Studio's misconception label** → a named block, **«Pemahaman keliru»**: a neutral label (ink, not warm), shown once per group of options (B above), and ready for a teacher's report later.

### 3 · The warm colour

**Decision: warm has one meaning, «di bawah target»: a figure under a line the school itself set.** It is not for a reviewer's note, not for an empty class, not for a person.
- **Studio's note**: neutral ink with the corner mark (C6).
- **An empty class** (05): the dashed neutral «belum» shape. An empty class during setup is the next step, not a failure; warm on a class reads as a judgement of it.
- And warm must be **one named product token** with its contrast checked (C2). That decision is Bob's, since the product has no warm token today.

### 4 · One name for the decision card

**Decision: one name per meaning, never per role.** A teacher is also a reviewer; a leader may also be a reviewer. Pete's «Kartu keputusan» is really three different things that share a *shape*:

| Meaning | Name on screen | What it holds | Form |
|---|---|---|---|
| Decisions others have put to you | **«Menunggu Anda»** | counts, one row each, the row is the link; empty only for a successful empty read | white list |
| PINTAR's suggestion | **«Layak dikerjakan lebih dulu»** | one suggestion, its basis, «Anda yang memutuskan»; skippable | teal card |
| The next step of a path | **«Langkah berikutnya»** | the step, who takes it, its button | teal card |

- The teal card means «this is what to do now»; the white list means «these are waiting». That already matches how 04 (white) and 05/06 (teal) are drawn: make it the rule.
- **Open for the admin (05):** «Aktivasi akun · 12 menunggu», «Perpindahan · 1 permintaan» are decisions the admin owns. By the AR-D rule («a waiting decision comes before any suggestion»), they belong in «Menunggu Anda» above the next-step card, not as grey counts in «Sering dipakai». Whether `menunggu_saya` covers them is **[2nd Eye]**; that is a scope item for Bob (AR-E/F), not a design change to make unseen.

## E. A vocabulary register (proposal, for the grammar to grow without drifting)

The deliverable the owner asked for lasts if **every visual element has one meaning and a new use needs an entry.** From the six boards:

| Element | One meaning | Never |
|---|---|---|
| Filled square | learner answered correctly | Studio, counts |
| Outline square | not answered correctly (learner); a counted question (Studio) | state of a reviewer |
| Numbered tile | go to this item | data |
| Dot | one learner, unnamed (teacher pages) | a leader's page; ordered as a list |
| Dashed outline («belum») | not enough to read yet | empty class as an alarm |
| Warm | below target | note, class, person |
| Teal card | the one thing to do now | a list of waiting items |
| White list | things waiting for you | a suggestion |
| Black line | the target, one scale 0–100 | |
| Chevron | this row is a link | decoration on plain text |
| Plum band | the certificate | anything in the interface |

I will fold this into the language sheet's «never» if Pete agrees; the table is his to redraw.

## F. Not judged / for others

- **English, 320 and 390** for 04–06: not drawn.
- **[Sharon]:** the comparable-cells test (her six rules, 3e9a091f; today's `/pimpinan` grid does not test version), the leader's footer sentences, «Perbandingan angkatan», any recording of what a reviewer opens, the count of learners under a class's minimum on a leader's page (the column header for a tiny class).
- **[2nd Eye]:** A3 («paket menunggu tinjauan»), A8, «Soal wajib», «Kunci terbitan», admin kinds in `menunggu_saya`.
- **Bob:** the warm token; whether the admin's waiting decisions are a scope item.
