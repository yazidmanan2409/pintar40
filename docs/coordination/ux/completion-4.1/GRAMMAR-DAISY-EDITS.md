# Daisy's edits to Pete's 03-GRAMMAR-DRAFT (99e24f17), 7 Dec 2026

**For Pete to apply** (or tell me to edit the file directly on your branch). Order: §4 interaction and recovery, §5 language, §6 accessibility (mine to lead), then small corrections elsewhere. Each line cites its source; nothing here asks for new behaviour.

## Corrections to what is already in the draft

| Where | Change | Why |
|---|---|---|
| §1 Colour: info | **CORRECTED (my earlier advice was wrong).** The product already has `--status-info: #3D5A80` and `--status-info-soft: #E7EDF5` (globals.css:148; used by pills, banners, `.pin-kesiapan`, `.pin-kp.pin-info`): 7.06:1 on white, 6.0:1 on the soft tint. A reviewer's note (Studio) may use **that existing token** with the word «Catatan» and a corner mark; no new colour. Info means «information», which a note is. | I had told Pete and Bob «the product has no info token»; it does. Withdrawn. |
| §1 Amber | The warm token **already exists: `--status-attention: #8A5F00`** (soft `#F7EED8`), globals.css:137; 5.65:1 on white. The decision is therefore its **meaning**, not a new token: reserved in the grammar for «di bawah target» (and the existing attention uses stay as they are). | Bob's «one named token» is met by naming the existing one. |
| §2 Outline square | «Outline square: **not answered correctly, counted. A tally, never which question.**» | «one question, counted» reads as a per-question state. |
| §2 Numbered tile | Add: «a number inside a square = one question; no number = a tally.» | My rule, accepted. |
| §3 Syarat lulus / Pemahaman keliru | Add the note: these are block names for the team; on screen the words are «Persentase memenuhi target», «Soal penting dijawab tepat», «tafsiran penulis soal». | A block name never appears on a screen. |
| §4 «Menunggu Anda» | Replace «decisions others put to you» with **«a responsibility already waiting on this person»**; add «a row the reader cannot open is plain text, not styled as a link; the chevron is drawn in CSS and not announced.» | Integrity notes, held sittings and key corrections are not "put to you". |
| §4 Navigation | Mark «phone: a bottom bar of four» **«usulan, belum ada»**: it is a new navigation, not today's product. | New behaviour goes to Second Eye. |
| §5 Register | «**«kamu» for primary learners (AR-G, not built)**; «Anda» everywhere else; never both on one page.» | Today's product says «Anda» everywhere. |
| §5 Result words | Add the binding set: «Lulus» / «Belum lulus»; «Belum dapat ditentukan»; «Tidak dapat dihitung»; for a figure «Belum dapat disimpulkan». English: **«Mastery Check»**, «Passed.», «Not passed yet». | D2R and binding words. |

## §4 · Interaction grammar (replacement text)

- **Order on a page:** «Menunggu Anda» first; then «Layak dikerjakan lebih dulu» (a suggestion, only when there is one) or «Langkah berikutnya» (the next step of a path). A waiting decision always comes before a suggestion.
- **One shape for «Menunggu Anda»:** a small uppercase label, one row per kind (count and its own words), each row one link to where it is decided, a clear gap before whatever follows. The same component for every role. Where the count line above already says «menunggu Anda», the label is dropped.
- **Empty is said once, and only when true:** «Tidak ada yang menunggu keputusan Anda.», plain small text, after a *successful* empty read. A *failed* read never draws that line (*open: Second Eye, what the page draws instead on a failed read*).
- **A button follows the real rule**, never a count of what was opened or looked at.
- **Recovery: say what happened, then what changed, then one next step.** The product already does this; keep the order:
  - the act did not happen: «Keputusan belum tercatat. Coba sekali lagi.» (`pimpinan.aksi.gagal`);
  - nothing was done by the refusal: «Halaman perlu dimuat ulang; tidak ada yang diperiksa.» (`akuntabilitas.hasil.permintaan_ditolak`), «Cetakan belum dapat dicatat, jadi belum dicetak. Coba lagi.» (`laporan.cetak.gagal`);
  - something changed underneath: «Ada yang berubah sejak pemeriksaan, jadi belum ada yang dicatat. Periksa daftarnya sekali lagi.» (`pendataan.konfirmasi.gagal`);
  - the reader's own page cannot be opened: «PINTAR belum bisa membuka soal paket ini. Muat ulang halaman ini; jika tetap gagal, hubungi admin sekolah Anda.» (`studio.soal.gagal`).
  - **Refusal says who the page is for, not who the reader is not:** «Halaman ini untuk Kepala departemen dan Dekan, dalam lingkup yang mereka pimpin.» (`pimpinan.ditolak`). A refusal never names what lies beyond the reader's scope.
  - Never «Terjadi kesalahan»; never a code; never blame («Anda salah»). One next step, or none when nothing can be done.
- **Navigation:** Bantuan, Laporkan masalah, ID/EN and Keluar are reachable on every page, phone included (the name menu holds the last three). A result page always has a visible way to «Laporkan masalah».

## §5 · Language (replacement text)

- **Result words:** «Lulus» / «Belum lulus»; chapter card «Selesai · Lulus» / «Selesai · Belum lulus»; undecided «Belum dapat ditentukan»; no figure «Tidak dapat dihitung». A figure not yet readable: «Belum dapat disimpulkan». A class: today's «Belum cukup bukti…» or «belum dapat dibaca» (*open: AR-G picks one*).
- **Headlines are written from the data** and say only what it supports; never a sentence that judges one learner, never a mastery claim per objective to a learner.
- **Register:** «Anda» today everywhere; «kamu» for primary learners is decided but unbuilt (AR-G); one register per page; ID and EN are a pair, so no string ships without both, and English uses the product's glossary («Mastery Check», never «Mastery Test»).
- **One fact, one phrase.** «Persentase memenuhi target», «Soal penting dijawab tepat», «dibuka {tanggal}», «jadwal ditutup {tanggal}», «tanpa jadwal tutup». No bare dates.
- **Numbers:** digits in counts and lines («1 keputusan», not «Satu keputusan»), words only in sentences that read as prose.
- **Policy sentences:** «Bukan peringkat…» beside any list of names, short; the others at the foot or beside the control they concern. The leader's footer sentence is static and generic (Sharon).
- **Forbidden words** (kata-terlarang v3.3, scoped by key): checked before any string ships.

## §6 · Accessibility (replacement text; WCAG 2.2 AA)

- **Contrast:** text ≥4.5:1, non-text ≥3:1, from the product's tokens; computed, not eyeballed (ink-3 #5F6A73 5.53:1 on white; amber #8A5F00 5.65:1; white on #245F55 7.39:1). The light band teal needs a darker outline.
- **Colour is never alone:** every state also has a word or a shape; bands: ring, hatch, fill; below target: outline, hatch and the words «di bawah target».
- **Type:** nothing below 12 px; 16 px body on the phone; text reflows at 200% zoom with no horizontal scroll at 320 px.
- **Targets:** ≥44 px (`--control-md`); a row that is a link is ≥44 px high across its whole width; visible focus ring on every control; the first stop after a headline is the primary action, never a dismiss.
- **Names:** every block has one accessible sentence that carries its numbers (a dot strip: «26 dari 28 sudah mengumpulkan»; a spread: «7 di pita Perlu penguatan, 10 Berkembang, 9 Mantap; 2 belum mengumpulkan; target 60%»; squares: «5 dari 6 soal dijawab tepat»). The marks are decorative. A chevron is not announced.
- **Charts and maps:** each has «Lihat sebagai tabel»; the objective map is a real table with named cells; a table at 320 stacks (class name, then its figure).
- **Order:** reading order is the visual order at every width; the same order at 390 and 320.
- **Disclosure:** an explanation a learner needs («Soal penting belum tepat») is open by default; a folded one has a visible button («Apa artinya?»), `aria-expanded`, ≥44 px.
- **Language:** the page `lang` follows ID/EN; a mixed-language phrase is marked.
- **Motion:** none beyond what helps orientation; honours reduced motion.
- **Keyboard:** every action reachable in order, focus never lost on redraw (*to check against the audit harness's keyboard walks*).
