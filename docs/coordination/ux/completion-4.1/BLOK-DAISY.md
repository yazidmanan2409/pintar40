# PINTAR information blocks: Daisy's lines («Says», «Words», «Reads aloud as») for the first five · v1 (17 Dec 2026)

**v1:** the 7 Dec text below stands (the five block pages copy it from `c1cc2d4b`; block 03's grid row from `2bafd817`). §A to §G at the end are what changed or was checked since: every cited key re-read on `main` f66752ac, the rules learnt in K1, M1, S1 and S2a, and the words the blocks still need that no key holds yet. Words only; nothing here is built.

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


---

# v1 additions (17 Dec 2026; G.7 supersedes G.5 and G.6)

## A · Rules for every block (new since 7 Dec)
1. **Counts are agreement-free in EN** (S1 and S2a lesson): the number comes after its label («Students: 3», «Handed in: 26 of 28»), so the sentence is right at 0, 1 and many with no singular branch. ID has no plural and keeps its form. Every block is walked at 0, 1 and many before it is called built.
2. **Register follows the reader, from the key, never from the component** (K1): the staff blocks (01, the leader's 03 and 04) speak «Anda»; the learner-side blocks (02 tally, the learner's 03 figure, 05 criteria) take the sentence the key gives the learner: an SD learner reads «kamu»/«-mu» through the stage table, everyone else «Anda». A component holds no «Anda» or «kamu» of its own. Official records (certificate pages) stay «Anda». The three card names are staff names and never appear on a learner's screen.
3. **A success line is drawn with its own ✓** (`BarisHasil`), so no key carries one; a refusal is named by its field (F1) and says no cause the reader may not know; the same sentence is drawn whoever the person is.
4. **A word with no key is «baru (AR-G)»** until it has one. Re-checked on `main` f66752ac: §C to §E list them.

## B · Block 01, Kartu keputusan: keys and the one fault
All eight cited keys exist: `menunggu.judul`, `menunggu.guru.lepas`, `.guru.lanjut`, `.pimpinan.keputusan`, `.pimpinan.ulang`, `.koreksi`, `.integritas`, `menunggu.kosong`, `mengajar.layak.eyebrow`, `studio.state.explain.ACTION_REQUIRED`. **Fault:** the six row keys read «1 held sittings», «1 students asking», «1 management decisions» in EN at a count of one. Agreement-free EN (ID unchanged, in `alat/blok-harapan.json`, 9 keys with block 03 and 04's): «Held sittings waiting for your decision: {n}», «Students asking to continue: {n}», «Management decisions waiting for you: {n}», «Requests for an extra attempt waiting for your approval: {n}», «Key corrections waiting for your confirmation: {n}», «Integrity notes waiting for your review: {n}». A row with a count of 0 is not drawn; the empty line is `menunggu.kosong`, only after a read that succeeded. Reads aloud as: unchanged (a row is one link, its name is its sentence, label first then the number).

## C · Block 02, Kotak dan Partisipasi: the sentences exist only as words
No key holds the tally or the dot sentence yet. **Baru (AR-G):** tally ID «{n} dari {m} soal dijawab tepat.» / EN «Questions answered correctly: {n} of {m}.» (the learner's own sentence: an SD row follows K1's rules); dot ID «{n} dari {m} sudah mengumpulkan.» / EN «Handed in: {n} of {m}.»; numbered square: `studio.soal.posisi` («Soal {i} dari {n}» / «Question {i} of {n}») plus the state word, ID «ada catatan Anda» / EN «has your note». At 1280 the dots stay; on a phone, above 12 a thin bar with its threshold mark replaces them, and the threshold is said in a sentence (page 02 already states 12; add «at 1280 the dots stay»).

## D · Block 03, Belum dapat disimpulkan: the phrase has no key
Re-read: `laporan.metrik.belum_cukup_data` («Belum cukup data untuk menampilkan angka ini.»), `laporan.komposisi.tertahan` and `kisi.tes.banyak` / `kisi.tes.banyak_alasan` exist. **«Belum dapat disimpulkan.» is not a key anywhere on main; it is new (AR-G):** ID «Belum dapat disimpulkan.» / EN «Cannot be concluded yet.» (not `siklus.putusan.TIDAK_TENTU` «Belum dapat ditentukan», which is a result state). The progress line: today `ketiadaan.jumlah.murid`, `laporan.bab.belum` and `laporan.kisi.dasar` read «1 students» at one; agreement-free EN in the harapan: «Students so far: {have}; needed: {needed}.», «Not enough data yet. Students so far: {n}; needed: {m}.», «Students: {n} of {m}». The block's own «{n} dari {perlu} murid yang diperlukan.» is baru: EN «Students needed: {perlu}. So far: {n}.»

## E · Blocks 04 and 05
- **04 Dasar dan batas:** the limits sentences exist (`mengajar.cepat.hasil.rincian.arti`, `mengajar.siapa.catatan`). The basis line is **baru (AR-G):** ID «Dasar: {alat} · {n} dari {m} murid mengumpulkan · dihitung {waktu}» / EN «Basis: {alat} · handed in: {n} of {m} · counted {waktu}».
- **05 Syarat lulus:** `hasil.lulus`, `hasil.belum_lulus`, `hasil.target.*` and `hasil.target.belum_gerbang` exist; today's target words are «Mencapai target.» / «Belum mencapai target.», not «Target tercapai» (retired). **Baru (AR-G):** the state words ID «Terpenuhi.» / «Belum terpenuhi.», EN «Met.» / «Not met yet.»; the summaries ID «Satu dari dua syarat belum terpenuhi.» / «Dua syarat belum terpenuhi.» (Pete's), EN «One of the two conditions is not met yet.» / «Neither condition is met yet.»; the button «Apa artinya?» / «What does this mean?»; the child's gloss «Soal penting adalah soal yang harus dijawab tepat untuk lulus.» (Sharon to check, it touches the gate).

## F · Vocabulary page (00) and the page text
Add to the register: **Terpenuhi / Belum terpenuhi** (a condition's state; never «lulus» for one condition). Note under the table: the three card names are staff names; the learner-side words come from the learner's own keys. The pages' «Says, Words, Reads aloud as» sections stay as copied; Pete pastes §A to §E under each block's section. Checked against the sources: nothing in the 7 Dec text contradicts a ruling since (option A on the grid row is in; «versi lain» retired; «Giliran Anda» retired).

## G · v1.1 (17 Dec 2026, after Pete's review and Sharon's two amendments)
1. **The admin's waiting rows: yes, they become «Menunggu Anda» rows** (one name per meaning). Five new block-style keys, staff register, EN agreement-free, in `alat/blok-harapan.json` (14 keys now): `menunggu.admin.aktivasi` «{n} orang menunggu akun di Aktivasi» / «People waiting for an account in Aktivasi: {n}»; `.pendataan` «{n} pendataan menunggu persetujuan Anda di Pendataan» / «Imports waiting for your go-ahead in Pendataan: {n}»; `.tanpa_kelas` «{n} murid belum punya kelas: masukkan di Pindah kelas» / «Students without a class, to place under Pindah kelas: {n}»; `.studio` «{n} paket menunggu tindakan atau tinjauan Anda di Studio» / «Packages waiting for your action or review in Studio: {n}»; `.perpindahan` (no key exists today) «{n} permintaan perpindahan menunggu keputusan Anda» / «Transfer requests waiting for your decision: {n}». They retire the `config.menunggu.*` fragments and the heading «Yang menunggu» (the heading is already «Menunggu Anda» in the S2a build). A row is a count and a place, a link only where a page serves it; the longer reasons stay as the hint under the row.
2. **The leader's count line:** yes, one agreement-free key. No new key: `/pimpinan` draws `menunggu.pimpinan.keputusan` (EN «Management decisions waiting for you: {n}», in the harapan) and `pimpinan.menunggu.satu` / `.banyak` retire when the block is built.
3. **EN of «Belum dapat disimpulkan.»: Pete's «Not enough evidence to say yet.» is taken** (it matches the class report's «not yet enough evidence», which I wrongly called a different register). ID unchanged. It replaces «Cannot be concluded yet.» in §D.
4. **Sharon's two amendments checked against my lines.** Block 3 item 2 (the school total «Sekarang N murid; perlu M» beside a withheld school figure, only where the participants figure on the same page shows N, whole scope only): it overturns one condition of mine, in the Words column of block 3: I wrote «x dari y yang diperlukan» only where x is the whole of the reader's scope «and already at or above the minimum». **Replace that condition by hers, word for word**; the sentence itself (`ketiadaan.jumlah.murid`, EN «Students so far: {have}; needed: {needed}.») is the one her amendment names. Block 4 item 9 (R-3: only an empty section's method text may be shortened): overturns nothing in my lines; if a shorter method text is wanted it is a new key, worded words-first when the unit names the section.

5. **The one phrase for «not yet readable» (owner's list, my recommendation, 17 Dec).** Today a figure says «Belum dapat disimpulkan» (new key) and a class report says «Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.» (`laporan.komposisi.tertahan`). Recommend **one state phrase on every surface, «Belum dapat disimpulkan.» (EN «Not enough evidence to say yet.»), with the existing sentence kept as the line that follows it** («Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.», or the figure's progress line). Why: it is the short name of a state (it is in the vocabulary page), it fits a figure, a cell and a class alike, and no existing key changes: the only new key is the state phrase itself. The cost of the other choice, «Belum cukup bukti» everywhere, is a longer label and a change to figure lines that already read well. Not the owner's to settle if Sharon agrees; the owner's only if she does not.

6. **[SUPERSEDED by the owner's decision of 17 Dec 07:00Z (G.7), recorded at Bob's word: I proposed a class and figure split; the decision is one phrase for both, and it governs. Kept for the record.]** Correction to 5 (17 Dec, after Bob's framing: the question is for a CLASS). Two objects, two phrases, one per object: **a class (grid cell or class report): «Belum dapat dibaca.»** (EN «Cannot be read yet.»), which is Sharon's own wording for a tiny class on the leader's grid (1edea684), with the class report's sentence kept as the line after it: «Belum dapat dibaca. Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.»; **a figure: «Belum dapat disimpulkan.»** (EN «Not enough evidence to say yet.»). A class is read; a figure is concluded. «Belum cukup bukti…» stops being a lead and stays as the reason. Only one new key beyond the figure phrase («Belum dapat dibaca.», already new in the grid row). Disclosure side is Sharon's.

7. **Owner's decision (17 Dec, 07:04Z): one phrase across the blocks: «Belum dapat disimpulkan.» / «Not enough evidence to say yet.»** G.5 and G.6 are withdrawn; «Belum dapat dibaca» is retired (it never became a key), and «Belum cukup bukti…» is retired wherever it names the same state. One shared key, `laporan.belum_dapat_disimpulkan`; the rows in `alat/blok-harapan.json` (22 keys now) carry the change through the keys that said the state in other words (22 keys after the class sentence was kept, G.9):
   - **The grid (D2):** `laporan.kisi.belum` (cell label), and the three legends `laporan.kisi.kunci`, `.tanpa_target`, `.kunci_sebagian` («Tanda — berarti belum dapat disimpulkan.»). The dash glyph stays; only its word changes.
   - **The reports and chapters:** `laporan.komposisi.tertahan` **stays as it is** (Bob, 07:07Z: today's class sentence is kept as the line after the phrase, so a class reads «Belum dapat disimpulkan. Belum cukup bukti untuk menyimpulkan apa pun tentang {kelas}.»; the phrase comes from the shared key, drawn first), `laporan.bab.belum` (the phrase, then the progress line), and `laporan.metrik.belum_cukup_data`, whose lead the shared key replaces (retire it when the block is built).
   - **S2b (Pimpinan):** `pimpinan.kesiapan.catatan` (the note that «not yet» is not a poor result, now in the phrase); the leader's pages draw the grid and report keys above.
   - **Teacher side and tours (unit to be placed by Bob):** `mengajar.bukti.intro` and the tour step `tur.pg.6.isi`, which quote the old label.
   - Not changed: `laporan.kisi.kunci`'s other sentences; `ketiadaan.jumlah.murid` (the progress line); `kisi.tes.banyak` («Lebih dari satu tes» is another state, Sharon 5c).
8. **«Nobody has sat» and «too few», both ready (Sharon writes the condition; they are told apart only where the leader is already authorised to know it).** Everywhere else, one wording: the phrase alone (plus the school total beside a withheld school figure only as her amendment allows). **Too few:** «Belum dapat disimpulkan. Sekarang {have} murid; perlu {needed}.» (EN «Not enough evidence to say yet. Students so far: {have}; needed: {needed}.»). **Nobody:** «Belum dapat disimpulkan. Belum ada murid yang mengerjakannya.» (EN «Not enough evidence to say yet. No student has taken it yet.»); the existing `laporan.metrik.belum_ada_bukti` («Belum ada bukti yang memenuhi syarat untuk angka ini.») is the figure-level wording of the same case and is kept only on that condition. Suggestions and «Lewati» stay in 4.5.

9. **Class sentence kept (Bob, 17 Dec 07:07Z).** On a leader's grid, where Sharon's 1edea684 wording «belum dapat dibaca» appears it becomes «Belum dapat disimpulkan»: a wording change, not a disclosure change; Sharon confirms. A class reads the phrase, then today's `laporan.komposisi.tertahan` as the line after it; that key is therefore not rewritten (removed from the harapan). The owner's decision stands over my class and figure split (G.6).

10. **Placement (Bob, 17 Dec 07:12Z):** `mengajar.bukti.intro` and `tur.pg.6.isi` go in S3a (Mengajar and the teacher chrome); the grid keys (`laporan.kisi.belum` and the three legends) go in D2; `pimpinan.kesiapan.catatan` goes in S2b.

## H · Block 05, the learner's result: a text status for each pass condition (owner, 17 Dec, decision 2)
Each condition is a line the learner can read without a tick or a colour: **its title, then its status in words; an unmet condition adds one line of what is still to do** (yes or no, never how many questions; never which). Read aloud as one sentence per condition («Soal penting dijawab tepat. Belum terpenuhi. Masih ada soal penting yang belum Anda jawab dengan tepat.»). Two conditions today: the mastery percentage and the important questions.
| key (new) | standard («Anda») ID / EN | SD («kamu») ID |
|---|---|---|
| `hasil.syarat.persen` / `.gerbang` (titles) | «Persentase penguasaan memenuhi target» / «Soal penting dijawab tepat»; EN «Mastery percentage meets the target» / «Important questions answered correctly» | same (no pronoun) |
| `hasil.syarat.terpenuhi` | «Terpenuhi.» / «Met.» | «Sudah terpenuhi.» |
| `hasil.syarat.belum` | «Belum terpenuhi.» / «Not met yet.» | same |
| `.persen_belum_arti` (unmet only) | «Persentase penguasaan Anda masih di bawah target.» / «Your mastery percentage is still below the target.» | «Persentase penguasaanmu masih di bawah target.» |
| `.gerbang_belum_arti` (unmet only) | «Masih ada soal penting yang belum Anda jawab dengan tepat.» / «An important question has not been answered correctly yet.» | «Masih ada soal penting yang belum kamu jawab dengan tepat.» |
| `.satu_belum` / `.dua_belum` | «Satu dari dua syarat belum terpenuhi.» / «Dua syarat belum terpenuhi.» (EN «One of the two conditions is not met yet.» / «Neither condition is met yet.») | same |
Why these words: «Terpenuhi» / «Belum terpenuhi» is the register already used for the grades' own state («Belum lulus»); for an SD learner the one change is «Sudah terpenuhi.» (a child's «already»), and the unmet lines carry «kamu»/«-mu» from the K1 rules. The state word comes first and is the same whether met or not, so the line is read the same way each time. The explanation of an unmet condition stays open by default (the button «Apa artinya?» for any longer gloss). «Lulus.» / «Belum lulus.» stay the result of the check; a condition is never «lulus» or «gagal». In `alat/blok-harapan.json` the standard rows are in `kunci` (not built, so BELUM) and the SD rows under `sd`.

## I · The neutral reason line under a named withheld row (Pete's request, Sharon's rule, 17 Dec)
Key `laporan.belum_dapat_disimpulkan.alasan`, ID «Angka ini tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» / EN «This figure is not shown so that the result of a smaller part cannot be worked out from it.» (**final, 17 Dec after the owner's approval**: it follows the register of the existing `laporan.metrik.dilindungi` («Angka gabungan ini tidak ditampilkan agar hasil bagian yang dikerjakan sedikit murid tidak dapat dihitung darinya.»), as Bob asked; the first draft, «…hasil perorangan tidak dapat dibaca darinya», is withdrawn.) It holds no «kelas»/«class», no «pindah»/«moved», no «murid»/«student», no number. It sits under the row's phrase «Belum dapat disimpulkan.» as plain text in the same row (not a tooltip, not an alert), read after the phrase: «{tujuan}. Belum dapat disimpulkan. Angka ini tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» One line for both causes (a learner moved and sat again; a class too small). **Not for** the «learners» reason (that row reads the progress line «Sekarang {n} murid; perlu {needed}.» and only while learners are below needed) and **not for** «Lebih dari satu tes» (another state). It is not copied to the list-level summary sentences, and the «moved» sentence is never copied to a new surface. It states a purpose, names no group, and is the same for every row that carries it.

**Both language versions are verified in every design unit** (owner, 17 Dec): each unit's walk records the ID and the EN text of every line it changes, and my check runs on both.

**I.2 · Owner's terms (17 Dec, 07:58Z) replace the per-row line.** The reason is ONE sentence in the withheld block, not on any row, for the «class» and «moved» causes together; the rows carry only the phrase «Belum dapat disimpulkan.» The row-level key `laporan.belum_dapat_disimpulkan.alasan` is withdrawn. New key `laporan.belum_dapat_disimpulkan.blok`, ID «Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» / EN «Figures are not shown here so that the result of a smaller part cannot be worked out from them.» No class, learner, objective, number or event; generic plural, right at one figure and at many (it makes no count). **Read aloud as** one paragraph, plain text, directly after the withheld block's heading and before its list: «Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.»; the list rows then read «{tujuan}. Belum dapat disimpulkan.» Sharon checks the exact wording before it ships. **Flag for Sharon (the «too few learners» aggregate):** `laporan.sekolah.ranah_tertahan.murid.satu` («1 tujuan pembelajaran lain belum ditampilkan karena dikerjakan kurang dari {m} murid.») singles out one objective by its count of 1; the number {m} is the minimum, not a number below it. A count-free form, if she wants one, is ID «Ada tujuan pembelajaran yang belum ditampilkan karena masing-masing dikerjakan kurang dari {m} murid.» / EN «Some learning objectives are not shown because each was taken by fewer than {m} students.»

**I.3 · Pete's refinement (17 Dec, 07:58Z) and the learner's tally.** The block sentence of I.2 covers the **too-few cause as well** (a part with few learners is a smaller part), so no second clause is needed: ONE sentence replaces the two aggregate sentences. Keys that retire when the block is built: `laporan.sekolah.ranah_tertahan.murid.satu/.banyak`, `.kelas.satu/.banyak`, `.pindah.satu/.banyak` and the `ranah_tertahan_semua.murid/.kelas/.pindah` variants (the `.uji.*` ones, «more than one test», are another state and stay). No count of objectives is drawn in the block. The row reads only «{tujuan}. Belum dapat disimpulkan.» **The learner's tally:** one sentence, ID «5 dari 6 soal dijawab tepat.» (key `hasil.tepat_dari`, ID «{n} dari {m} soal dijawab tepat.» / EN «Questions answered correctly: {n} of {m}.»; SD ID «{n} dari {m} soal kamu jawab dengan tepat.»), the box row removed, one progress bar in its place as decoration only: hidden from assistive technology (guarantee 11), never the only carrier, no percent beside it, and the sentence is its name; certifying sittings keep «counts only, never which question».

**I.4 · Pete's three cases, checked in both languages (17 Dec, head 1a21e28c).** (1) the phrase with the withheld names beneath it: right. (2) The block sentence must be the I.2 wording, `laporan.belum_dapat_disimpulkan.blok` («Angka **tidak ditampilkan di sini** agar…» / «Figures are not shown here so that…»): the earlier «Angka **ini**…» / «This figure…» is singular and a block holds several. (3) The tally: ID right; EN must be «Questions answered correctly: {n} of {m}.», not «5 of 6 questions answered correctly.» (wrong at 1 of 1). (4) The attempt line, new key `hasil.tepat_dari.catatan`: ID «Kesempatan ke-{n}. Ini jumlah keseluruhan, bukan hasil tiap soal.» / EN «Attempt {n}. This is the overall number, not the result of each question.»; SD ID «Kesempatan ke-{n}. Ini jumlah semuanya, bukan hasil tiap soal.»; it says counts only and names no question. (5) «14 dari 14 murid.» is `laporan.kisi.dasar` and its EN must be «Students: {n} of {m}» (not «14 of 14 students», wrong at 1 of 1); the label `laporan.murid_seluruh_sekolah`, ID «Murid (jumlah seluruh sekolah)» / EN «Students (whole school total)»: right.

## J · Sharon's ruling on the progress line (17 Dec, 08:06Z; her record OPEN-POINT-1-WITHHELD-OBJECTIVE-REASON.md). It corrects G.8 and I.1 above.
**On a leader's page every withheld objective row reads «Belum dapat disimpulkan.» alone**: no progress line («Sekarang {n} murid; perlu {needed}.») and no count, because an objective's learner count is a subgroup figure (Bob's F3 ruling); only the school's own total may carry a count. The shortage is already said without a number by the block sentence (`laporan.belum_dapat_disimpulkan.blok`) and the allowed aggregate sentence. **On the educator's own class the progress line stays** («Belum dapat disimpulkan. Sekarang {n} murid; perlu {needed}.»), and only while learners are below needed (at 10 of 10 it would contradict the withholding). For any other cause the phrase alone; no reason line per row for «moved», «class» or «definitions» (not worded, by agreement). The row that drew «— · 10 murid» reads the phrase alone, count dropped. No new key beyond the shared phrase key and `ketiadaan.jumlah.murid` (the latter now educator-side only); `laporan.bab.belum` (phrase + progress) is likewise educator-side.

## K · The row line is back (Bob's decision, Sharon's correction of 08:11Z; it supersedes the «no reason line» in J for these two causes only)
A named objective row withheld for **«moved» or «class»** carries ONE neutral reason line under the phrase, the same line for both causes. Key `laporan.belum_dapat_disimpulkan.alasan`, ID «Angka ini tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» / EN «This figure is not shown so that the result of a smaller part cannot be worked out from it.» (the wording Pete drew from `45f67c80`; Kenaikan register; no «pindah», «kelas», learner or number.) Read aloud as, in the row: «{tujuan}. Belum dapat disimpulkan. Angka ini tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» **Unchanged:** a «learners» row reads the phrase alone (no progress line, J); «definitions» keeps its own label («Lebih dari satu tes»); the block sentence `laporan.belum_dapat_disimpulkan.blok` (I.2) stays as the block's one sentence. Note for Pete: the same row sentence repeats on every row held for these causes; whether to draw it once per block when several rows carry it is a layout call (finding S-1 was about a repeated sentence), the words are the same either way.

**K.2 (Sharon, 17 Dec 08:12Z):** the exact wording is hers and mine agree on the ID; the EN has **no comma** after «shown» («…is not shown so that…»). The first draft's «perorangan» is not used anywhere (it was untrue for the «class» cause and pointed at one person for «moved»).

## L · FINAL: the owner's refinement (07:55Z) governs; Sharon's six checks (17 Dec, 08:18Z). It supersedes I.2, J (for the row) and K, K.2.
**No reason line on any row.** The per-row line of `979c958e` / `454c26a2` (`laporan.belum_dapat_disimpulkan.alasan`) is **superseded and dropped** (Bob 08:18Z, Sharon 08:18Z): every withheld row reads «Belum dapat disimpulkan.» alone. **One sentence, once, at the list level** (the withheld block), for the «class» and «moved» causes together; key `laporan.belum_dapat_disimpulkan.blok`, in Sharon's wording (hers is better than my «Angka tidak ditampilkan di sini…»: it says what is protected, the school figure, and that it concerns some objectives, with no count): ID «Sebagian tujuan pembelajaran tidak ditampilkan agar hasil bagian yang lebih kecil tidak dapat dihitung dari angka sekolah.» / EN «Some learning objectives are not shown so that the result of a smaller part cannot be worked out from the school figure.» Drawn only when some objective is withheld for these causes. Read aloud as one plain paragraph at the list level, before the rows; the rows read «{tujuan}. Belum dapat disimpulkan.» Checks against her six: (1) true for both causes; (2) no individual, perorangan, learner, moved, pindah, class or kelas; (3) no number, no count of objectives; (4) once at the list level, attached to no row; (5) plain text, the same meaning in ID and EN; (6) no promise, no hint what would reveal the figure. Sharon checks the exact wording before it ships. The `.uji.*` aggregate («more than one test») and the educator-side progress line are unchanged. `alat/blok-harapan.json`: the `.alasan` key is removed, `.blok` carries this text.
