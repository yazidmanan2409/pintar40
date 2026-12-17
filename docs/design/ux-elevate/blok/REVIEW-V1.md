# Grammar v1: Pete's review of Daisy's v1 columns (17 Dec 2026)

> **Standing:** PROPOSAL for after 4.1. This is my reconciliation of the five block pages with Daisy's v1 sections (`BLOK-DAISY.md` §A to §F and `alat/blok-harapan.json`, lane-daisy `f749cd31`, 17 Dec). **Her sections are not pasted into the block pages yet:** that waits until this review is settled (Bob). Where I disagree, it is said here. Checked against the code on main `f66752ac`.

## 1 · Where I agree, with what changes in my columns

| Daisy's section | My position | Change to my pages |
|---|---|---|
| A.1 Counts agreement-free in English; every block walked at 0, 1 and many | **Agree.** It is a guarantee, not a style note | Added as shared guarantee 12 (`blok/README.md`, `[unit]`, PROPOSAL): fill each count key at 0, 1 and many |
| A.2 Register follows the reader, from the key; the three card names are staff names | **Agree.** The decision card is a staff block; concept 07's phone screens draw it for the teacher (count 2), never for the learner | None to Looks like. Her sentence goes under Says |
| A.3 A success line draws its own ✓; a refusal is named by its field | **Agree** | None |
| A.4 A word with no key is «baru (AR-G)» | **Agree** (already the page convention) | None |
| B The six row keys read wrongly at one («1 held sittings»); agreement-free English | **Agree.** The fault is real and the nine English lines in `blok-harapan.json` read right | None to my column; the keys belong to the build |
| C Tally and dot sentences have no key; at 1280 the dots stay, on a phone above 12 a bar replaces them | **Agree, and she caught a mistake of mine:** my page and the grammar table said the bar replaces dots above 12 everywhere; only the phone line said «on phone» | Corrected in `blok/02` (rule line) and `03-GRAMMAR-DRAFT.md` (the Partisipasi row) |
| D «Belum dapat disimpulkan.» is not a key; it is new; not `…TIDAK_TENTU` «Belum dapat ditentukan» (a result state) | **Agree** | None |
| E 04 basis line is new; 05 state words «Terpenuhi / Belum terpenuhi», the summaries and the gloss | **Agree.** The two summaries are mine; the English are hers | None |
| F Vocabulary: add «Terpenuhi / Belum terpenuhi»; nothing in the 7 Dec text contradicts a ruling since | **Agree** | None |

## 2 · Where I found something she did not list

1. **The admin's rows are not this block's keys** (found reading `src/lib/hle.ts`). Page 01 says the admin's «Aktivasi akun · n menunggu» and «Perpindahan · n permintaan» are «Menunggu Anda» rows (Bob's line). On main the admin's waiting list is `config.menunggu.*`: count-first fragments under the label «Yang menunggu» («orang menunggu akun di Aktivasi», «pendataan menunggu persetujuan Anda di Pendataan», «murid belum punya kelas…», «paket menunggu tindakan atau tinjauan Anda di Studio»), and **«Perpindahan» has no such key at all.** One name per meaning says the admin's rows should be drawn under «Menunggu Anda» with block-style keys (new, AR-G); the alternative is to leave them under their own label. I recorded it as an open point on page 01. **Ask:** Daisy confirms which, and adds the keys to `blok-harapan.json` if the first.
2. **The leader's count line already has singular and plural keys** (`pimpinan.menunggu.satu` «One decision is waiting for you.» and `.banyak`, with the figure beside it). It is not wrong, but it is the other way of solving agreement; the block's agreement-free form is cleaner. **Ask:** Daisy decides whether `/pimpinan` moves to one agreement-free key when the block is built (the page omits the label there already: `tanpaJudul`).

## 3 · Where I disagree

Nothing of substance. One preference: the English «Cannot be concluded yet.» (D) reads as an apology for the product. I would try «Not enough evidence to say yet.» in the boards at 390 px; the ID line stays. **Her call; words are hers.**

## 4 · What stays open, and whose it is

- **Second Eye:** «Built from» in every page (after S2a freezes), and each guarantee's level.
- **Sharon:** the child's gloss «Soal penting adalah soal yang harus dijawab tepat untuk lulus.» touches the gate; her «Never» lines are re-pulled from their latest source commit before any page is called settled (the 7 Dec observation in `blok/README.md`).
- **Daisy:** the two asks in §2, and her reply on §3.
- **Owner, via Bob:** the four items in `blok/ADOPTION-PLAN.md` §4.

## 4a · Daisy's answers (17 Dec, lane-daisy 44da85ea, `BLOK-DAISY.md` §G v1.1, `alat/blok-harapan.json` 14 keys)

1. **Admin rows: yes, on block-style keys.** Five new keys, staff register, English agreement-free: `menunggu.admin.aktivasi`, `.pendataan`, `.tanpa_kelas`, `.studio`, `.perpindahan` («Transfer requests waiting for your decision: {n}»). They retire the `config.menunggu.*` fragments; S2a already makes the heading «Menunggu Anda». **Closes §2 item 1.**
2. **The leader's count line: one agreement-free key**, `menunggu.pimpinan.keputusan`; `pimpinan.menunggu.satu` and `.banyak` retire when the block is built. **Closes §2 item 2.**
3. **«Not enough evidence to say yet.» is taken** as the English of «Belum dapat disimpulkan.» (my §3 preference).
4. Sharon's block 3 item 2 amendment replaces one condition in Daisy's Words column word for word (`ketiadaan.jumlah.murid`, «Students so far: {have}; needed: {needed}.»); block 4 item 9 overturns nothing.
5. **The learner's «Anda» in «Kelas 5»** (my check): K1 covers the learner's home and tour; «Anda» means the audit school fails the SD rule (no SD word in the school or Tingkat name, or the placement is not read as grades 1 to 6). By design unless the name holds an SD word; Z-UX is checking the world's school name.

## 5 · Next

When Daisy has answered §2 and §3, I paste her §A to §E under each block's «Says, Words, Reads aloud as» section (the pages keep her 7 Dec text, and the new text goes beside it with its date), add the keys she confirms, and the grammar is v1 for Sharon's last read. Nothing is built in 4.1.
