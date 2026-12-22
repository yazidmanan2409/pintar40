# H · Principles of the human experience

**Owner: Daisy.** These are the rules behind PINTAR's words and screens, each with a real example from the work and its source. The source governs. The test for all of them is [A · Product](A-product.md) §1, the First Experience: would a teacher between lessons, a parent on a phone and a ten-year-old each understand this screen without being told?

## 1 · Three outcomes, never mixed

| Words | Means |
|---|---|
| **«Belum lulus»** | Known: assessed, and it didn't meet the bar. It never hedges. |
| **«Belum dapat ditentukan»** | No outcome yet: the data needed to decide is missing. It's never told as a failure. |
| **«Tidak dapat dihitung»** | Excluded. It carries no verdict word. |

- **One text names one outcome.**
- **A teacher ending a sitting** («tidak dihitung») is the excluded case with another cause, not a fourth outcome.
- **A sitting with no official result** is not an outcome at all: «Tidak ada hasil resmi untuk kesempatan ini.»
- **«Belum dapat ditentukan» is not «Belum dapat disimpulkan».**
  - The first is a verdict whose deciding data is missing or can't be read.
  - The second is a figure with too little evidence, followed, on the teacher’s own class, by why and by what would make it possible (KOSAKATA §4). On a leader’s page (owner, 17 Dec; since S2b) a withheld row is the phrase alone, with one neutral sentence for the block: no reason per row, no count and no way to the figure.
- **«Tidak dapat dihitung» means excluded,** not «cannot be computed». The result may exist; it isn't counted.
- **Why:** a child told «Belum lulus» when the truth is «we couldn't decide» carries a failure home that never happened.
- **Source:** `KATA-TERLARANG-CATATAN.md` §v3, enforced in CI by `kata-terlarang.json`.

## 2 · Never promise what isn't true

- **Time left rounds down.**
  - «Sisa 5 menit» became «Waktu tinggal kurang dari 5 menit…», because a learner reloading at 3 minutes would otherwise read 5.
  - Source: ARC-KATA «Row 4 words judged».
- **«Saved» only when the server says so.**
- **No response-time promise without a measured fact.** Source: TINJAUAN §2 L-31.
- **A sentence about saved answers speaks only of saved answers:** «Waktu sudah habis. Jawaban yang sudah tersimpan akan dinilai.» It stays true whatever is ruled about answers still in flight.

## 3 · Every state says what happens next

- **A screen with no button says why there's nothing to do.** For example: «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.»
- **A screen that can't continue names the one next step.**
  - Recovery: one screen, one sentence, one next step, and no loops (`A3-KODE-PEMULIHAN.md`).
  - Ended without a result: «Tanyakan langkah berikutnya kepada guru Anda.»
- **On the teacher’s own class, «Not enough to conclude» is always followed by why, and by what would make it possible.** On a leader’s page (owner, 17 Dec; since S2b) a withheld row is the phrase alone, with one neutral sentence for the block: no reason per row, no count and no way to the figure. Source: KOSAKATA §4.

## 4 · A screen never contradicts itself

- **Two sentences on one card mustn't disagree.** «Anda tidak perlu melakukan apa pun» was followed by «Mulailah dari kartu paling atas»; the map's intro now belongs to reading steps only (ARC-KATA row 3, R3-A).
- **A locked screen shows nothing answerable.** A held or past-deadline sitting disables every control, and hides even the hint «Pilih satu jawaban dulu» (R4-F).
- **A button doesn't sit on a warning it doesn't belong to.** A retake approval no longer sits on top of «Belum lulus. Bab ini sudah selesai.» (R3-B).
- **Two sources stay two.** The Pemetaan Awal's suggestions and the Mastery Check's «Baca lagi» are separate blocks, each labelled «Saran dari …», and neither is computed from the other.

## 5 · Judgement-free about the learner

- **Suggestions say they are suggestions:** «Saran dari …», «bukan penilaian atas penguasaan Anda».
- **The teacher's learner page** is «untuk mendukung belajarnya … bukan peringkat».
- **No gamification, cheering or decorative celebration.** Source: `PINTAR-DESIGN-SKILL-SPEC.md` §14.

## 6 · Age-appropriate language

- **«kamu» for SD learners, in short sentences and everyday words.** It's the same facts and verdicts in a different register. See [H-KOSAKATA](H-KOSAKATA.md) §5.
- **Plain and kind,** as a good class teacher speaks.

## 7 · Remove as readily as add

- **The best fixes often take something away:** a duplicate «Ditutup», an empty bar, a retake button that shouldn't have been there, a notice that suggested resuming what can't be resumed.
- **Before adding words, ask whether the screen needs fewer.** «di atas» was refused because it is a direction, not a state: it means nothing to a screen reader.

## 8 · Honest about what the record is

- **Official results come only from official evidence.**
- **An excluded result feeds nothing derived from it.**
- **When the result shown is from an earlier attempt, say so:** «Hasil yang tampil dari kesempatan sebelumnya».
- **Confidentiality rules** are Sharon's ([E · Security](E-security.md)). Where words touch them, her rule wins.

## 9 · Show what can be understood visually; explain what genuinely needs explanation

**APPROVED (the owner, 7 Dec 02:36Z, confirming Pete's observation):** «Show what can be understood visually. Explain what genuinely needs explanation.» Preserve precision and reduce cognitive effort.

- **What it changes:**
  - A fact that a mark, a position or a figure can carry is drawn, not written out.
  - A sentence stays only where the reader would otherwise misread: a reason, a limit, a «not compared», a «not counted».
  - The same fact appears once, not in two or three places.
- **What it does not change:**
  - Every rule above still holds: three outcomes, nothing untrue, one next step.
  - A visual never carries a fact by colour alone (H-PERIKSA §3).
  - It never ranks learners.
- **OBSERVATION (Pete's assessment, 7 Dec 02:30Z):** PINTAR is honest, careful and calm, and says so in sentences; almost nothing is drawn; the same fact often appears in several places.

**Applied in AR-D (APPROVED, Daisy, 7 Dec, on `608d9389` / `ee51e051`):**
- **M2, a sentence under rows must be true of every row.** «PINTAR mengusulkan, manusia memutuskan.» is drawn only under real decision cards (kind «keputusan»), never under a retake request, key correction or integrity note: other people put those to the reader.
- **M4, a count stands beside the thing it counts.**
  - The class card keeps its name, subject and learner count, with no fractions and no «Lihat murid…» line.
  - Each «Sedang berjalan» row carries its own «Lihat murid yang belum mengumpulkan — {n} murid», where {n} is that assessment's learners minus its submissions, never below 0.
  - **The threshold:** n = 0 draws no line, and a held sitting on a closed-window assessment draws none.
  - **Why:** four unlabelled fractions and one «{n} murid» on the card left a reader unable to say which assessment either belonged to. An earlier walk passed only because its world held one assessment per class.

## 10 · A count leads somewhere the reader understands

**APPROVED (the owner, 7 Dec 02:36Z):** every non-zero count gives an understandable route to the relevant decisions, where permissions allow.

**The two-step route, APPROVED (Bob, 7 Dec 04:15Z; held by measurement in the walk, 66751509):**
1. The «Menunggu Anda» row (held sittings, requests to continue) goes to `/mengajar#berjalan`.
2. There, each row names its assessment, shows «{n} menunggu keputusan Anda», and is the link to that assessment's «Siapa».

- **Why two steps:** the block counts across classes and assessments. A direct link would land on one class and hide the others, which is a worse false calm.
- **Two labelled steps** that each name what they hold meet «understandable».
- **Conditions measured in the walk:**
  - the anchor lands with its heading visible at three widths;
  - the per-row markers sum to the block's count;
  - each non-zero row opens its own «Siapa».
- **A row with no route** (the reader can't open the target) is plain text, with none of the link styling.
