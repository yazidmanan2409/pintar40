# PINTAR information blocks: Daisy's lines («Says», «Words», «Reads aloud as») for the first five (7 Dec 2026)

> **Standing (17 Dec 2026):** PROPOSAL for after 4.1 (the rationalisation foundation). Daisy's lines for the first five information blocks; the block pages under `docs/design/ux-elevate/blok/` copy them. Added when the file moved to main; the text below is unchanged.

**Status:** draft for Pete («Looks like»), Second Eye («Built from»), Sharon («Never», direct, copy Bob). Bob accepted the division (D4, 03:24Z). Where a block would need new behaviour it is marked **«usulan, belum ada»** and goes to Second Eye after AR-D. Nothing here is built in 4.1.
**Rule for every line:** each string is tied to an existing key, or marked **new (AR-G)**. A block's name is for the team; a screen never shows it.

## 1 · Kartu keputusan (decision card): one shape, three names by meaning

**Says:** «This is for you to do or decide, and why.» One action, its basis, and who decides.

| Name on screen | Meaning | When drawn | Key / source |
|---|---|---|---|
| **Menunggu Anda** | A responsibility already waiting on this person | First. Always when anything waits; the one empty line only after a successful empty read | `menunggu.judul`; rows `menunggu.guru.lepas`, `.lanjut`, `menunggu.pimpinan.keputusan`, `.ulang`, `menunggu.koreksi`, `menunggu.integritas`; empty `menunggu.kosong` |
| **Layak dikerjakan lebih dulu** | A suggestion the person may decline | Only when there is one; never an empty card | `mengajar.layak.eyebrow` (EN «Worth doing first») and the existing `mengajar.layak.*` |
| **Langkah berikutnya** | The next step of a governed path | On a package head or admin path | `studio.state.explain.ACTION_REQUIRED` «Langkah berikutnya, «{langkah}», menunggu Anda.» |

- **Words:** the name is chosen by meaning, never by role («Giliran Anda» is retired as a name). A waiting decision comes before any suggestion. «PINTAR mengusulkan, manusia memutuskan.» is drawn only under real proposals, never under «Menunggu Anda» rows.
- **«usulan, belum ada»:** a suggestion derived from evidence (e.g. «membaca lagi») and a «Lewati» action are new behaviour. Not drawn as settled.
- **Reads aloud as:**
  - The block is one landmark region named by its heading («Menunggu Anda»).
  - Each row is **one link**; its accessible name is the row's own sentence. The chevron is CSS and not announced.
  - Row height ≥44 px, visible focus ring, whole row the target. A row the reader cannot open is plain text, not styled as a link.
  - The empty line is plain text, not a live region.
  - Focus order: the rows, then the suggestion's primary action; a dismiss action is never the first stop.

## 2 · Kotak and Partisipasi (the square and the dot): one rule

**Says:** «How many» (a count drawn as marks), never «which».

| Mark | Means | Words | Reads aloud as |
|---|---|---|---|
| **Square, no number** | A tally for the learner: «answered correctly» | «5 dari 6 soal dijawab tepat.» Fill from the left, always; never a position that maps to a question | The one sentence is the accessible name; the squares are decorative |
| **Square with a number** | One question (Studio), with its own state | The state is a word as well as a mark («ada catatan Anda») | Each square is a control named «Soal 3, ada catatan Anda»; ≥44 px |
| **Dot** | One learner (a teacher's view) | «26 dari 28 sudah mengumpulkan» | The row's sentence is the name; the dots are decorative; never named |

- **Rule:** *a number inside a square = one question; no number = a tally.* One dot is always one learner; on a phone, above 12 dots in a row a thin bar with its threshold mark replaces them (at 1280 the dots stay, as Pete's sheet draws them). Never dots on a leader's page.
- **Colour:** fill is reserved for «answered correctly» (the learner's result) and for «has submitted» (the dot). It carries no judgement of a person.
- **Never:** Sharon's line (position and band only, class minimum, never named) comes via her.

## 3 · Belum dapat disimpulkan (not yet readable)

**Says:** «There is not enough yet to say, and here is how far it is.»

| Level | Words (existing) | Key |
|---|---|---|
| A figure | **«Belum dapat disimpulkan.»** + «{n} dari {perlu} murid yang diperlukan.» The lead «Belum cukup data untuk menampilkan angka ini.» exists | `laporan.metrik.belum_cukup_data` |
| A class (leader's grid) | «**Belum dapat dibaca**» (new, AR-G); a cell at or above the minimum that stands on more than one test: «**Lebih dari satu tes**» with no figure, and the reason once under the grid (`kisi.tes.banyak`, `kisi.tes.banyak_alasan`; ARD2-KATA v2, Sharon-accepted, option A). A cell below the minimum stays the dash. «versi lain» and «diuji dengan versi lain: tidak dibandingkan» are retired | new (AR-D2) |
| A class report | «Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.» exists today | `laporan.komposisi.tertahan` |

- **Sharon's rulings (1edea684), leader's page:** a tiny class shows «Belum dapat dibaca» with **no number**; «x dari y yang diperlukan» only where x is the whole of the reader's scope and already at or above the minimum, never for a class below it. On an **educator's own class** today's «Sekarang {n} murid; perlu {m}.» and «3 dari 5 murid yang diperlukan» stay. No dots on any leader page: participation there is a sentence and a thin bar with a threshold mark, counts only.
- **A correction of mine:** in D2 I wrote that «belum cukup bukti» never appears on a screen. It does, on the class report (`laporan.komposisi.tertahan`). The rule that holds: **a figure says «Belum dapat disimpulkan»; a class may keep today's «Belum cukup bukti…»** until the owner decides one phrase for both (AR-G).
- **Words:** one state instead of a card per figure; the numbers («3 dari 5») always in words as well as dots. Never an estimate, never a percent for a withheld figure.
- **Reads aloud as:** one sentence naming what is withheld, how far, and what will make it appear («Belum dapat disimpulkan. 3 dari 5 murid yang diperlukan.»). The dashed outline is never the only cue.

## 4 · Dasar dan batas (basis line and limits)

**Says:** «What this rests on, and what it cannot say.»

- **Basis line, one per finding:** names the instrument, how many, and when it was counted: «Dasar: Uji Penguasaan · 26 dari 28 murid mengumpulkan · dihitung Senin, 7 Des 2026, 09.05 WIB». The version prints **the real integer from `assessment_definitions.version`** (Sharon, fa4afb11), never «1.0.0».
- **Limits, once, at the foot:** the existing short sentences, kept beside any list of names where they apply: «Diurutkan abjad. Bukan peringkat.» (`mengajar.cepat.hasil.rincian.arti`); «Tiga daftar nama, diurutkan abjad. Bukan peringkat, bukan penilaian, dan tidak menyebut sebabnya — PINTAR tidak tahu sebabnya.» (`mengajar.siapa.catatan`).
- **The leader's footer sentence** is static: the same on every school page whether or not anything was suppressed, never tied to a figure or a class; keep it generic (Sharon). «Perbandingan angkatan» is allowed only as a neutral link to the existing page («perbandingan keadaan, bukan peringkat»): year order, never result order, no best/worst language, only groups in the reader's scope.
- **Reads aloud as:** plain text under its finding, reached in reading order; limits are a real list at the foot, not an image. A date carries its label («dibuka», «jadwal ditutup»), never bare.

## 5 · Kriteria (pass conditions and their state)

**Says:** «These are the conditions, and which are met.»

| Words (existing) | Key |
|---|---|
| «Persentase memenuhi target» / «Soal penting dijawab tepat» | `hasil.target.*`, `mengajar.murid1.gerbang` |
| Row = title (same words met or not) + state word «Terpenuhi.» / «Belum terpenuhi.» + for an unmet condition only, its explanation «Ada soal penting yang belum dijawab dengan tepat.» (open by default; yes or no, never how many) | `hasil.target.belum_gerbang`, `mengajar.murid1.gerbang` |
| One unmet: «Satu dari dua syarat belum terpenuhi.»; both: «Dua syarat belum terpenuhi.» | Pete's, kept (true; fits `hasil.target.belum_gerbang`) |
| Result: «Lulus.» / «Belum lulus.» | `hasil.lulus`, `siklus.putusan.*` |

- **Words:** one phrase per fact. A certifying sitting discloses **counts only, never which question** («5 dari 6 soal dijawab tepat»); the must-be-right gate is **yes or no, never how many required questions were missed** (Sharon, 949b0d20). «Target tercapai» is retired by D2R.
- **Reads aloud as:** each condition is a line with its state in words («terpenuhi», «belum terpenuhi»); the **unmet condition's explanation is open by default**; a folded explanation has a visible button («Apa artinya?»), ≥44 px, with `aria-expanded`.

## Carried for AR-G (Sharon's condition)

«Hasil di sini tidak menerbitkan sertifikat.» is drawn **only from the sitting's structural kind** (practice, mapping, quick), never from a review outcome, an evidence-class override or a set-aside (L-134). A sitting set aside reads exactly as today.

- **AR-G gap (Sharon to check, it touches the gate):** no existing key tells a child what an «important question» is. Candidate, new: «Soal penting adalah soal yang harus dijawab tepat untuk lulus.» Not drawn as settled.

## Vocabulary: the register (one list for the team)

| Word | Means | Never |
|---|---|---|
| **Menunggu Anda** | a responsibility waiting on this person | a recommendation |
| **Layak dikerjakan lebih dulu** | a suggestion that may be declined | a duty |
| **Langkah berikutnya** | the next step of a path | a person's turn |
| **Belum dapat disimpulkan** | a figure not yet readable | «tidak ada» or a zero |
| **Belum lulus** | the result of a certifying check | «gagal»; never a rank |
| **di bawah target** | the one condition drawn warm, always with these words | an alarm for a person |
| **dasar** | what a claim rests on | an explanation of the rule |
| **bukan peringkat** | beside any list of names | a heading |
| **Lebih dari satu tes** | a grid cell whose figure would mix tests: no figure shown (at or above the minimum only) | the dash (not enough data), a rating, or a figure |
| **selesai** | the day a result became final (`finalized_at`), shown small on every grid figure | «dikerjakan» (untrue of a held or resumed sitting) |
| **Saran dari Uji Penguasaan** | a learner's suggestion drawn from a Mastery Check (existing `rekomendasi.dari.penguasaan`; «Baca lagi:» is `hasil.baca_lagi`) | a duty; named by meaning, not a fourth card name |
