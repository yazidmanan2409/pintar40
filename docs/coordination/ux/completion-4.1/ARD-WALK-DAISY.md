# AR-D: Daisy's judgement of the walk's captures (7 Dec 2026, 03:30Z)

**Judged:** Z-UX's green run on `ar79/ar-d` **c95ab6f0** (ACCEPTED, 72 green / 0 red; `audit/79/tangkapan/c95ab6f0/ar-d-hijau`, 57 PNGs at 1280, 390, 320), read against ARD-KATA §1–§6 and §8, twice: as a word list, then as a first-time user (a teacher, a head of school, a Studio reviewer).
**Not judged:** the link rows (the captures predate the link build: the rows are plain text), and the failed-read case (no capture). Words: `ard-harapan.json` against ar-d **99b77fe8** = 11 SAME, 1 BEDA (`menunggu.pimpinan.keputusan` EN must read «{n} management decisions waiting for you»), 0 BELUM.

## Verdict

**The words and the logic are right. The screens are not yet one block.** AR-D can be accepted when the four items in M are fixed; the rest are carried. I decide M because they are the words and the shape of the block AR-D itself builds.

## What I saw that is right (against §8)

| §8 check | Seen |
|---|---|
| 1. Teacher home: «Menunggu Anda» first, above the class list; with nothing, only the one empty line | ✓ held sitting «1 pengerjaan ditahan, menunggu keputusan Anda», continue request «1 murid meminta izin melanjutkan»; the requester's home: «Tidak ada yang menunggu keputusan Anda.», plain, small, no «hari ini» |
| 2. `/pimpinan`: one count that equals the rows | ✓ «2 keputusan menunggu Anda.» above the two rows (key correction, retake request); with one integrity note: «Satu keputusan…» and «1 catatan integritas menunggu tinjauan Anda»: a count only, no learner |
| 3. Second person | ✓ Studio home and queue: «1 perbaikan kunci menunggu konfirmasi Anda»; the proposer's Studio home says «Tidak ada yang menunggu tindakan Anda di Studio.» and nothing about the correction |
| 4. Package head names its step | ✓ «Langkah berikutnya, «Susun isi», menunggu Anda.» |
| 5. R-2 | ✓ «dibuka … · jadwal ditutup …» labelled on every «Sedang berjalan» row; no bare date |
| M6 must-not | ✓ no retake row on the teacher's page |
| 320 | ✓ no horizontal scroll on the teacher home, `/pimpinan`, or the «Penguasaan per topik» table (it stacks cleanly: class name, then «Sekarang 1 murid; perlu 5.») |
| `/pimpinan` «Penguasaan per topik» at 1280 | ✓ three class columns readable; the note «Belum ada target kelas yang dapat dibaca di sini…» is honest |

## M · Fix before AR-D is accepted

| # | Where | What I see | Change |
|---|---|---|---|
| **M1** | `/pimpinan` (1280, 320) and the Studio queue | **«Menunggu Anda» is not one shape.** On the teacher home, class page and Studio home it is a small uppercase label with the rows under it and a clear gap. On `/pimpinan` and the Studio queue it is plain body text with the rows jammed under it, and on `/pimpinan` the next line, «PINTAR mengusulkan, manusia memutuskan.», runs straight on from the last row (at 320 four lines read as one paragraph). ARD-KATA §1: one shared shape for every role. | One component everywhere: the same label, the same row spacing, the same gap before whatever follows. On `/pimpinan` the count line «2 keputusan menunggu Anda.» above it already says «menunggu Anda»: the block label is dropped there (three times «menunggu Anda» in 100 px is noise). |
| **M2** | `/pimpinan` section A | **«PINTAR mengusulkan, manusia memutuskan.» sits under rows that are not PINTAR's proposals** (a retake request, a key correction, an integrity note: other people put those to the reader). It is untrue there. | Draw the sentence only under real decision cards (kind «keputusan»), never under the AR-D rows. |
| **M3** | Teacher class page | **The block touches the stat row below it** (~8 px; on the home it has ~60 px). | The same bottom spacing as everywhere. |
| **M4** | Teacher home, class card | **R-2 is half done.** I agreed in ARD-KATA §6 that the class row keeps only its count. With four running assessments the card shows four **unlabeled** fractions («2/6 mengumpulkan 1/6 mengumpulkan 1/6 mengumpulkan 1/6 mengumpulkan»), then «Lihat murid yang belum mengumpulkan — 4 murid», and the same four fractions again, labelled, under «Sedang berjalan». A reader cannot tell which fraction is which, or what «4 murid» counts. (The walk passed because its world had one assessment per class.) | Remove the four fractions from the class card. Keep one line, «Lihat murid yang belum mengumpulkan — {n} murid», and say what {n} is **[2nd Eye]**: if it is «learners who have not submitted something», the words must say so. |

## C · Carried (not blocking AR-D)

| # | What I see | Where it goes |
|---|---|---|
| C1 | **The product-tour notice is cut off at the left edge at 1280** («Anda masuk / ka dari», with «Mengerti» half out of view, over «Laporkan masalah»); at 390 it covers the page title. Pre-existing, not AR-D. A first-time user cannot read it. | AR-H (small fix) |
| C2 | The chip **«Berjalan»** repeats the heading «Sedang berjalan» on every row. | If the per-assessment marker is built, the chip says only what differs («n menunggu keputusan Anda»), else drop it. AR-E |
| C3 | «**Satu** keputusan menunggu Anda.» directly above «**1** catatan integritas…»: two forms of one number in 30 px. | Digits in the count lines. AR-E (tiny) |
| C4 | The empty line has two forms: plain small text on the teacher home, a bordered box on Studio home. | One form (AR-H) |
| C5 | Package head: «Tujuh langkah» but eight markers (the last, «Terbit», is a state). | AR-H |
| C6 | **My ARD-KATA §4 is amended:** on the Studio queue page the block is **not** drawn. The list's own heading («Perbaikan kunci menunggu konfirmasi») and the card already say it; the block says it a third time. Studio home and `/pimpinan` keep it. | ARD-KATA §4, this note |
| C7 | `/pimpinan` «Penguasaan per topik» with no topic rows still says «Tanda — berarti data belum cukup», though no dash is drawn. | With no rows, say only the first sentence. AR-E |
| C8 | Dates: «Minggu, 6 Des 2026» (weekday, no time) vs ARD-KATA §6/§9's «25 Nov 2026, 17.41 WIB». And «2/6 mengumpulkan» reads better as «2 dari 6 sudah mengumpulkan». | Ask **[2nd Eye]** whether these are date-only fields; if so keep the weekday, drop nothing. Words nit, AR-H |
| C9 | The page title carries a focus ring after sign-in redirect («Selamat pagi, …» boxed) in three captures. | Check that it is not shown to a mouse user after a normal sign-in; AR-H |
| C10 | The 320 header: «Mengajar» wraps to a second line under the buttons (already carried). | AR-H |

## What I will judge when the link build lands

Per my note to the builder (02:57Z): chevron drawn but not announced; whole row ≥ 44 px at 390 and 320; visible focus ring; the anchor lands with the heading in view and not under the header; no overflow at 320; plain-text rows not styled as links; the marker «{n} menunggu keputusan Anda» on «Sedang berjalan» rows if it is built; the closed-window held sitting (count and destination must agree).
