# A proposal: keep the word list in code, not only in documents (Daisy, 30 Nov 2026)

**Not in the plan. A better way, I think.**

## What we do now

- I write words before code in a KATA file.
- The builder copies them into `hle.ts`.
- I check the copy at each freeze, by reading.

**It works, but it lets the same slip back in.** Three examples from this week:
- «satu soal» had to be found by hand on four certificate surfaces and then on the result page.
- «classroom card» survived the word list's «class card».
- My own AR-A EN «Not passed» missed the binding «Not passed yet». **Nothing caught it but a later read.**

Every batch reopens the same question: are the retired words really gone?

## The better way: our own principle, applied to words

§4 of the governance draft says: one authority, and CI fails if a second copy appears. The word list is that authority for words, but nothing enforces it.

**Proposal:** one small check in CI over `hle.ts` (ID and EN), driven by a short file I keep (`kata-terlarang.json`). Each entry has:
- the retired word or pattern;
- where it is forbidden (all keys, or a key prefix such as `hasil.`, `sertifikat.`, `siklus.`);
- the word to use instead.

For a start:

| Retired | Where | Use |
|---|---|---|
| «satu soal» / «one question» in a correction clause | `hasil.`, `sertifikat.`, `verifikasi.`, `config.tinjau_` | «penilaian soal» / «the marking of its assessment» |
| «tercapai» alone as a verdict | `hasil.`, `siklus.`, `hasilbelajar.`, `mengajar.murid1.` | the verdict pair |
| «classroom card» | all EN | «class card» |
| «Peserta» | leaders' pages | «murid» / «students» |
| «percobaan» | learner and teacher UI | «kesempatan» |
| EN «session» for a sitting | `pengerjaan.`, `hasil.` | «sitting» |
| a percent sign | certifying learner surfaces (`sertifikat.fakta.`, `hasil.lulus*`) | counts (ruling 91) |
| «Not passed» not followed by «yet» | all EN | «Not passed yet» |

## Why it's better

- **Each slip is caught once, when it's typed,** not at every freeze by reading.
- **My freeze checks shrink** to what a machine can't judge: meaning, order and tone.
- **It costs one test and one JSON file.** There is no new review, gate or document cycle: it is §4's «proportionate process», and it removes reading work rather than adding it.
- **Plants can prove it:** put «satu soal» back into `hasil.dikoreksi`, and CI goes red.

## What it isn't

- Not a style linter, and not a replacement for reading.
- It holds only the words we have already decided, so it can't invent rules.
- The file is mine, the check is Second Eye's, and where it runs is Bob's.

**If agreed,** I'll write the first `kata-terlarang.json` from the word list, and Second Eye adds the check in whichever batch is open (AR-C touches most of these keys).
