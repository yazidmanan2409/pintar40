# AR-A words: certificates, three facts, one state (Daisy, 26 Nov 2026)

> **What holds now:**
> - **Words before code** for AR-A (AUDIT-79-AR79-PLAN.md §2 AR-A, `claude/bob-41-master-plan`). The findings are L-16, L-44, L-66, L-68, L-70, L-82, L-86, L-103 and L-106 to L-109.
> - **Drafted from main's text** (`src/lib/hle.ts` at `b9ca98ef`'s line). Second Eye's walked strings are reconciled in the last section when they come. A string they show that this file doesn't cover gets words there, before code.
> - **Three facts, said separately:**
>   1. the passing result the certificate was issued on;
>   2. the recalculated result, where there is one;
>   3. the certificate's validity now.
>
>   Each surface states only the facts its reader may see. **The public check shows no score** (D2-R R-c), so it carries facts 1 and 3 only.
> - **Required** means the finding needs it. **Optional** is marked.
> - The verdict words follow AR-G §2 (TINJAUAN-AR79-PLAN.md): «Lulus / Belum lulus», with the figure after the word.

## 1 · «Periksa keaslian» never promises validity (L-68; the CI-1b print note) · required

One sentence for every state, on screen and on paper. It makes no claim about state, so it can't contradict any state (C-3), and the paper stays true after it is printed.

| Key | Now | New |
|---|---|---|
| `sertifikat.periksa.arti` | «Pindai kode ini atau buka tautannya. Halaman itu memastikan sertifikat ini benar diterbitkan dan masih berlaku.» | «Pindai kode ini atau buka tautannya. Halaman itu menunjukkan apakah sertifikat ini benar diterbitkan dan bagaimana keadaannya sekarang.» |
| EN | «Scan this code or open the link. That page confirms this certificate was genuinely issued and is still valid.» | «Scan this code or open the link. That page shows whether this certificate was genuinely issued and what its status is now.» |

- **Why one sentence and not one per state:** a printed BERLAKU certificate can be revoked after it is printed. «masih berlaku» on paper is a promise the paper can't keep.
- The public page's own `verifikasi.status.BERLAKU.arti` («… dan masih berlaku») stays. It is read live, so it is true when it is read.

## 2 · The learner's certificate page: no promise where no certificate can come (L-44, L-16) · required

**The page follows §13's three states, the same as the result page** (`keadaanSertifikat`).

| State | Words |
|---|---|
| **Being prepared** (a pass that will certify) | `sertifikat.disiapkan.arti`: «Anda lulus Uji Penguasaan. Sertifikat akan muncul di sini, lengkap dengan nomor dan tautan pemeriksaannya, setelah diterbitkan.» / «You passed the Mastery Check. The certificate will appear here, with its number and verification link, once it has been issued.» (L-16: «sudah memenuhi syarat» becomes the verdict word.) The heading and `…tenang` are unchanged. |
| **No certificate possible** (not certifying, or evidence not OFFICIAL, INV-20) | New `sertifikat.tidak_ada.judul`: «Hasil ini tidak menghasilkan sertifikat» / «This result doesn't lead to a certificate». New `sertifikat.tidak_ada.arti`: «Hasil Anda tetap tersimpan dan bisa dilihat kapan saja.» / «Your result is kept, and you can see it at any time.» Then the existing link `sertifikat.disiapkan.hasil`. **There is no «sedang disiapkan», no «akan muncul» and no «tidak ada yang perlu dilakukan».** |
| **Not passed** (certifying, not yet passed) | New `sertifikat.belum.arti`: «Sertifikat diterbitkan setelah Anda lulus Uji Penguasaan ini.» / «A certificate is issued once you pass this Mastery Check.» Then the same link. |

- **No reason is given for «tidak menghasilkan sertifikat».** «Bukan resmi», «pratinjau» and «demo» are the school's terms, not the learner's. The result page already shows nothing here (§13), so the learner is never told a certificate is coming.

## 3 · The learner's page after a recalculation: three facts (AR-A's authority) · required

**Today, once a certificate is confirmed after a recalculation, the learner's page shows a plain «Berlaku»** with nothing about the recalculation, while the result page says «Dihitung ulang». Under the certificate's heading, for a certificate whose result was recalculated:

| Fact | Key (new) | ID | EN |
|---|---|---|---|
| 1 | `sertifikat.fakta.terbit` | «Diterbitkan atas hasil {asli} · Lulus.» | «Issued on a result of {asli} · Passed.» |
| 2 | `sertifikat.fakta.dihitung_ulang` | «Penilaian satu soal kemudian diperbaiki, dan hasil Anda dihitung ulang: {baru} · {Lulus / Belum lulus}.» | «The marking of one question was later corrected, and your result was recalculated: {baru} · {Passed / Not passed}.» |
| 3, under review | existing `sertifikat.ditinjau.arti` | unchanged | unchanged |
| 3, confirmed | `sertifikat.fakta.dikonfirmasi` | «Sekolah Anda sudah meninjaunya: sertifikat ini tetap berlaku.» | «Your school has reviewed it: this certificate remains valid.» |
| 3, revoked | existing `sertifikat.dicabut.*` | unchanged | unchanged |

- **With no recalculation, no fact line is added.** The page is as it is today.
- `{asli}` and `{baru}` use the result page's percent format. The learner already sees both on the result page (`hasil.dikoreksi.asli`).
- **On paper: none of these lines print.** The paper carries only the certificate and, under review, CI-1b's band.

## 4 · The public check · no new words

- **Confirmed after a recalculation:** a certificate can be confirmed only if its recalculated result still passes (`cert_review_result_no_longer_passes`), so «Hasil · Lulus» stays true. The public page shows no score. **Nothing to add.**
- Under review and revoked already carry «Seperti saat diterbitkan» (K-05). **They are unchanged.**

## 5 · The reissue and revoke panel (L-70, L-108, L-109) · required

| Finding | Key | Now | New ID | New EN |
|---|---|---|---|---|
| L-70 | `sertifikat.ganti.hasil_arti` | «Tetap seperti di sertifikat ini; tidak pernah dihitung ulang.» | «Tetap seperti di sertifikat ini. Penerbitan ulang tidak menghitung ulang hasil.» | «As on this certificate. Reissuing doesn't recalculate the result.» |
| L-70 (three facts; staff see the figures) | new `sertifikat.ganti.hasil_dihitung_ulang`, only when the result was recalculated | — | «Hasilnya sudah dihitung ulang ({asli} → {baru}); sertifikat ini {keadaan}.» with {keadaan} as «sedang ditinjau» or «dikonfirmasi berlaku» | «Its result has been recalculated ({asli} → {baru}); this certificate is {keadaan}.» with «under review» or «confirmed valid» |
| L-108 | the panel's heading | «Cabut sertifikat · {nomor}» | new `sertifikat.panel.judul`: «Sertifikat {nomor}». «Cabut sertifikat» and «Terbitkan ulang» become its two sections, unchanged. | «Certificate {nomor}» |
| L-109 | `config.tinjau_sertifikat.ok_konfirmasi` | «Sertifikat dikonfirmasi berlaku.» | «✓ Sertifikat {nomor} ({nama}) dikonfirmasi berlaku.» | «✓ Certificate {nomor} ({nama}) is confirmed valid.» |
| L-109 sibling | `config.tinjau_sertifikat.ok_cabut` | «Sertifikat dicabut.» | «✓ Sertifikat {nomor} ({nama}) dicabut.» | «✓ Certificate {nomor} ({nama}) is revoked.» |

- **L-109:** the line sits above the row it names, or replaces the old line. It never stays above another person's card.
- **L-108, on a certificate already «Digantikan»:** the heading is still «Sertifikat {nomor}». The existing `sertifikat.cabut.digantikan` line explains why there is nothing to do.

## 6 · After a reissue, the holder's way in (L-106) · required

- **«Lihat sertifikat»** (`siklus.lihat_sertifikat`, and the list's rows) opens **the chain's current end.** The words are unchanged.
- **On the current certificate,** a quiet line under the number. New `sertifikat.menggantikan`: «Menggantikan sertifikat {nomor}.» / «Replaces certificate {nomor}.» The number links to the replaced certificate's own page.
- **On the replaced certificate,** «Buka sertifikat yang baru» opens the holder's own page for the new certificate, not `/verifikasi`. The words are unchanged.

## 7 · Siapkan's certificate step (L-82) · required

| Key | Now | New |
|---|---|---|
| `mengajar.instrumen.sertifikat.arti` | «Diterbitkan sekolah bila murid memenuhi capaian; bisa diperiksa siapa pun lewat tautan.» | «Diterbitkan sekolah bila murid lulus Uji Penguasaan; bisa diperiksa siapa pun lewat tautan.» |
| EN | «Issued by the school when a student meets the standard; anyone can check it through its link.» | «Issued by the school when a student passes the Mastery Check; anyone can check it through its link.» |

## 8 · The check link on screen (L-86) · required, with one optional rename

- **On screen, the address becomes a link.** New `sertifikat.buka_periksa`: «Buka halaman pemeriksaan» / «Open the check page». The address stays visible as text beside it, so it can be read aloud or copied by hand.
- **The copy button stays.** *Optional:* `sertifikat.salin` «Salin tautan verifikasi» becomes «Salin tautan pemeriksaan» / «Copy the check link», matching «Periksa keaslian» and «halaman pemeriksaan» everywhere else.
- **On paper, nothing changes:** the text and the QR.

## 9 · The A4 preview and screen readers (L-103) · required

- The preview's duplicate is hidden from the accessibility tree.
- Its visible heading becomes new `sertifikat.a4.judul`, «Sertifikat · A4» / «Certificate · A4», followed by one line. New `sertifikat.a4.arti`: «Sertifikat yang sama, diatur untuk kertas A4.» / «The same certificate, laid out for A4 paper.»
- **A screen reader hears the certificate once,** then that line, then «Cetak».

## 10 · No words needed

- **L-66** (the list loses the chapter title while a retake is open): the list reads the certificate's own sitting, so the existing title shows. The words are unchanged.
- **L-107** (the table at 1280): layout only. The long «Dikonfirmasi setelah dihitung ulang · {alasan}» note wraps under the badge, or moves to the selected row's panel. The words are unchanged.

## 11 · Second Eye's walked strings (main `a72203d8`, 29 Nov 22:13Z): reconciled

- **Everything §1–§10 names was walked as the «now» column states.** Second Eye uses these words verbatim.
- **§8's optional rename is confirmed:** `sertifikat.salin` becomes «Salin tautan pemeriksaan» / «Copy the check link». It matches «Periksa keaslian» and «halaman pemeriksaan», and the new link sits right beside it, so the two should use the same noun.
- **§5 L-108, clarified:** the panel heading «Sertifikat {nomor}» carries the number. The Cabut section's heading drops it and becomes plain «Cabut sertifikat» (the existing `sertifikat.cabut.judul`), so the number isn't said twice.

**The four strings walked but not covered here:**

| # | String | Decision |
|---|---|---|
| 1 | **The learner list's pill says «Berlaku» when the review read fails** (Sharon's carried AR-A item: an unknown review must not claim valid on screen) | **Required. No pill**, because a state word that can't be read shouldn't be shown in a word that looks like one. In its place, a quiet line in the row. New `sertifikat.status.tidak_terbaca`: «Keadaannya belum dapat ditampilkan sekarang. Muat ulang halaman ini sebentar lagi.» / «Its status can't be shown right now. Reload this page in a moment.» **The same applies on the learner's certificate page:** no «Berlaku» claim, and the same line where the state banner would be. The certificate itself still shows, with its check text (§1), which makes no state claim, so the QR leads to the truth. |
| 2 | The admin row note «Dikonfirmasi setelah dihitung ulang · {alasan}» (`config.tinjau_sertifikat.dikonfirmasi`) | **Unchanged.** Only its layout moves, for L-107. |
| 3 | The replaced certificate's banner «Sertifikat ini sudah digantikan dengan yang lebih baru / Penerbit membuat sertifikat pengganti. Gunakan yang baru; yang ini tetap tercatat.» | **Unchanged.** With L-106, «Buka sertifikat yang baru» goes to her own new page, so «Gunakan yang baru» now leads where it says. |
| 4 | The DITINJAU learner banner «… Selama ditinjau, pemeriksaan sertifikat menyebutnya sedang ditinjau.» | **Unchanged.** It is fact 3 for this state (§3). **The order is fixed:** the banner (the state now) stays first, and facts 1 and 2 follow under the certificate's heading. |

**Still to be seen in the red-first tests, with these words:**
- L-44/L-16: a non-official pass, «Hasil ini tidak menghasilkan sertifikat»;
- L-66: the chapter title, with no change of words;
- L-82: the rendered line.

I'll check them at Daisy's verification of the built batch.

**For Sharon (open):** §3 shows the learner their own two figures ({asli}, {baru}) on the certificate page. They already see both on the result page (`hasil.dikoreksi.asli`). The public check stays scoreless, and nothing in §3 prints.

## 12 · Sharon's answers (29 Nov 22:25Z; her record `ARA-DAISY-S3-S11.md`) and the «satu soal» decision

- **§3: acceptable.** R-h bars item-level disclosure, not the holder's own aggregate result. **§11(1): meets her condition.** The quiet line is screen-only. Under TIDAK_TAHU the print keeps CI-1b's review line.
- **Her condition (b): «satu soal» must be true.** A sitting can have two corrections.
  - **My choice is neutral wording**, not a count. It is true for any number of corrections. It needs no new read and no count plumbing (no unnecessary architecture). The learner learns nothing they need from the number.
  - Indonesian «penilaian soal» is number-neutral. In English, «the marking of its assessment was corrected» is.

| Key | New ID | New EN |
|---|---|---|
| `sertifikat.fakta.dihitung_ulang` (§3, supersedes §3's wording) | «Penilaian soal di asesmen ini kemudian diperbaiki, dan hasil Anda dihitung ulang: {baru} · {Lulus / Belum lulus}.» | «The marking of this assessment was later corrected, and your result was recalculated: {baru} · {Passed / Not passed}.» |
| `sertifikat.ditinjau.arti` (supersedes §11(4)'s «unchanged»: the banner sits beside fact 2 and must say the same) | «Sekolah Anda sedang meninjau sertifikat ini karena penilaian soal di asesmennya diperbaiki. Sertifikat tetap tersimpan. Selama ditinjau, pemeriksaan sertifikat menyebutnya sedang ditinjau.» | «Your school is reviewing this certificate because the marking of its assessment was corrected. The certificate is kept. While it is under review, the certificate check says it is under review.» |
| `verifikasi.status.DITINJAU.arti` (the public check) | «Sertifikat ini benar diterbitkan oleh {sekolah}. Penilaian soal di asesmennya diperbaiki, dan sekolah penerbit sedang meninjau sertifikat ini. Sampai selesai, sertifikat ini tidak dinyatakan berlaku. Hubungi sekolah penerbit untuk keterangan.» | «This certificate was genuinely issued by {sekolah}. The marking of its assessment was corrected, and the issuing school is reviewing this certificate. Until that is finished, this certificate is not declared valid. Contact the issuing school for details.» |
| `config.tinjau_sertifikat.arti` (the admin's review card) | «Penilaian soal diperbaiki, jadi hasil sertifikat-sertifikat ini dihitung ulang. Selama ditinjau, pemeriksaan sertifikat menyebutnya sedang ditinjau.» | «The marking of questions was corrected, so these certificates' results were recalculated. While under review, the certificate check says each is under review.» |

- **Only the «satu soal» clause changes.** Every other word in these keys is as now.
- **Second Eye's test:** a sitting with two corrections. Every certificate surface above reads true, and none says «satu»/«one».

**Siblings outside AR-A (for Bob to place, not built here):**
- `hasil.dikoreksi` (the result page) carries the same «satu soal» claim. The same neutral fix: «Hasil ini dihitung ulang karena penilaian soal diperbaiki. …» / «This result was recalculated because the marking of its assessment was corrected. …». It belongs with AR-C (the result in force).
- `config.koreksi_kunci.pemberitahuan` and `mengajar.murid1.dikoreksi_alasan` each describe **one** correction event (with its date or its reason). They stay true as they are, provided each event is shown once.

## 13 · §3 revised for Sharon's C3a and C3b (ARA-PREBUILD.md, 29 Nov 22:30Z) · supersedes §3's two figure lines

- **C3a (ruling 91: no percentages on a learner's certifying result):** the figures are counts. They use the existing `hasilbelajar.nilai` form «{b} dari {t} soal» / «{b} of {t} questions».
- **C3b («satu soal» must be true):** neutral wording, as §12. There is no `jumlah_koreksi`.
- **{t} is per figure.** A correction can void a question, so the recalculated total may differ from the original.

| Key | ID | EN |
|---|---|---|
| `sertifikat.fakta.terbit` | «Diterbitkan atas hasil {b_asli} dari {t_asli} soal · Lulus.» | «Issued on a result of {b_asli} of {t_asli} questions · Passed.» |
| `sertifikat.fakta.dihitung_ulang` | «Penilaian soal di asesmen ini kemudian diperbaiki, dan hasil Anda dihitung ulang: {b_baru} dari {t_baru} soal · {Lulus / Belum lulus}.» | «The marking of this assessment was later corrected, and your result was recalculated: {b_baru} of {t_baru} questions · {Passed / Not passed}.» |
| `sertifikat.fakta.dikonfirmasi` | unchanged (§3) | unchanged |

- **§3's note on `{asli}` and `{baru}` in percent is withdrawn.** No percentage appears on any learner certificate surface.
- **The staff line** `sertifikat.ganti.hasil_dihitung_ulang` (§5, `{asli} → {baru}`) is staff-facing, and the admin's review card already shows percentages (`config.tinjau_sertifikat.baris`). It stays in the admin's existing form.
- **Second Eye's tests:**
  - a sitting with two corrections, where no surface says «satu» or «one»;
  - a correction that voids a question, where {t_baru} ≠ {t_asli} and both are shown as stored.

## 14 · L-109's ✓ (Second Eye, 29 Nov 22:41Z): confirmed

- **The panel draws its own ✓**, so the strings carry none:
  - `ok_konfirmasi`: «Sertifikat {nomor} ({nama}) dikonfirmasi berlaku.» / «Certificate {nomor} ({nama}) is confirmed valid.»
  - `ok_cabut`: «Sertifikat {nomor} ({nama}) dicabut.» / «Certificate {nomor} ({nama}) is revoked.»
- **The rule:** one ✓, drawn by the component, never in the string. `sertifikat.cabut.ok` («✓ Sertifikat {nomor} sudah dicabut …») follows the same rule only if its panel draws a ✓ too. Otherwise it is unchanged (not an AR-A finding).

## 15 · Daisy's verification at the freeze, `ar79/ar-a` `9e4c2f7d` (30 Nov 02:30Z): HELD, the freeze is void

> **Held (02:31Z, Second Eye):** Sharon's verdict on `9e4c2f7d` requires two SQL changes to `hasil_koreksi_saya`:
> - **R1:** fact 2's verdict comes from `sertifikat_hasil_lulus`.
> - **R2:** «dikonfirmasi» also requires the certificate not to be questioned.
>
> The words are unchanged. **The judgement below is kept as a draft and is re-checked on the refreeze**, above all fact 2's verdict word and when the «tetap berlaku» line appears. It was not sent.

**The words.** Every key in §1–§14 is in `src/lib/hle.ts` at the freeze, ID and EN, word for word:
- `periksa.arti`, `salin`, `disiapkan.arti`, `tidak_ada.*`, `belum.arti`, `fakta.*` (counts, with the verdict by key), `ditinjau.arti`, `verifikasi.status.DITINJAU.arti`, `config.tinjau_sertifikat.arti`;
- `ok_konfirmasi` and `ok_cabut` (no ✓), `ganti.hasil_arti`, `ganti.hasil_dihitung_ulang` (with its two `keadaan` words), `panel.judul`, `menggantikan`, `buka_periksa`, `a4.*`, `status.tidak_terbaca`, `mengajar.instrumen.sertifikat.arti`.

**The screens.** Judged from Second Eye's sweep (`ar79/ar-a-evidence` `2fcc75da`: ID at 1280 and 320 committed, the 10 PDFs; Second Eye's record covers 390 and EN):
- **Under review (B):** the banner first, then «Diterbitkan atas hasil 6 dari 6 soal · Lulus.» and «… dihitung ulang: 5 dari 5 soal · Lulus.» The voided question shows as its own total. There is no percentage and no «satu soal». «Periksa keaslian» makes no claim about state. There is one card, with the A4 preview labelled «Sertifikat · A4 / Sertifikat yang sama, diatur untuk kertas A4.»
- **Confirmed (C):** the three facts, with «Sekolah Anda sudah meninjaunya: sertifikat ini tetap berlaku.» The admin sees one ✓ and «Sertifikat MFJ86B1T/00020 (Siswa Bootstrap) dikonfirmasi berlaku.» The table fits at 1280, and the confirmation note wraps under the badge (L-107).
- **The panel (L-108, L-70):** the heading «Sertifikat {nomor}», then «Cabut sertifikat» and «Terbitkan ulang» as its sections. «Tetap seperti di sertifikat ini. Penerbitan ulang tidak menghitung ulang hasil.» and the recalculation line.
- **Replaced (D):** the old page has the banner and «Buka sertifikat yang baru», and no print action. The list shows each row with its own state.
- **Paper:**
  - Every state prints one A4 page in the issued language (§7 of the plan review).
  - Under review, CI-1b's band prints; confirmed and valid print none.
  - The replaced one prints CI-1b's notice.
  - No screen-only line reaches paper.

**Optional, not blocking (any can ride a later batch or be left):**
- **O-1:** on a confirmed certificate the state line («… tetap berlaku») comes after the two figures, while under review the state comes first. Put the state line first in both, and set each fact on its own line. At 320 the three currently read as one paragraph.
- **O-2:** the learner list shows two rows of the same chapter that differ only by their pill («Berlaku», «Digantikan»). Adding each row's certificate number, as the pages already show it, would tell them apart.
- **O-3:** on the replaced page, the new certificate's number sits under the button without a label. It is clear enough beside «Buka sertifikat yang baru»; leave it unless O-2 is taken.

## 16 · Daisy's verification on the refreeze, `ar79/ar-a` `5c7f2f5d` (30 Nov 03:58Z): PASS · supersedes §15's hold

- **What changed from `9e4c2f7d`:** only the learner's read `hasil_koreksi_saya` (Sharon R1, R2), its migration and its self-tests. `hle.ts`, the components and the pages are unchanged. So §15's word check and its judgement of the screens and the paper carry over, and I re-checked them against the diff.
- **R1, fact 2's verdict:** it now comes from `sertifikat_hasil_lulus`, the same rule the certificate's own standing uses, so the page and the certificate can't disagree. A recalculated certifying Asesmen Mandiri now shows fact 2 (it was missing before). **Right.**
- **R2, fact 3:** «Sekolah Anda sudah meninjaunya: sertifikat ini tetap berlaku.» never shows while the certificate is questioned. **Right:** it is a claim of validity and must never sit beside an open question.
- **The three optional items (O-1 to O-3 in §15) stand.**

**One note for Sharon and Bob, not blocking (an edge case R1 creates; Improvement):**
- When the pass rule fails for a reason other than the score (the sitting's evidence is no longer OFFICIAL), fact 2 can read, for example, «… dihitung ulang: 5 dari 5 soal · Belum lulus.» A full count beside «Belum lulus» reads as if the score failed. The words are true to the rule but mislead about why.
- **Two ways out:**
  - **(a) The simplest:** in that case, show fact 2's count without a verdict word. The certificate's own state, which follows the same rule, already says what it means.
  - **(b) AR-G §2's third certifying word:** «Belum dapat ditentukan» / «Cannot be determined yet». This needs the read to say why the rule failed, which is more architecture.
- **I recommend (a), or leaving it** if Sharon judges the case unreachable in practice (evidence ceasing to be OFFICIAL after a certificate was issued).

## 17 · Ruling 112: fact 2 without a verdict (Second Eye, 30 Nov 04:18Z; head `3ed0df69`): words confirmed

| Key | ID | EN |
|---|---|---|
| `sertifikat.fakta.dihitung_ulang_jumlah` | «Penilaian soal di asesmen ini kemudian diperbaiki, dan hasil Anda dihitung ulang: {b_baru} dari {t_baru} soal.» | «The marking of this assessment was later corrected, and your result was recalculated: {b_baru} of {t_baru} questions.» |

- **In `hle.ts` at `3ed0df69`, word for word.** It is §13's fact 2 with « · {keputusan}» removed.
- **It shows when** the sitting's evidence is no longer OFFICIAL.
- **It carries no verdict, no reason and nothing of the integrity action.** That is right: the learner hears of an integrity review only through its own process (B3's principle), never through a certificate line.
- **The page stays true:** the state banner above it reads «Sedang ditinjau», fact 3 «tetap berlaku» can't show (R2), and the count is a plain fact.
- **On the refreeze I'll check:** that this fixture's screen shows the review banner and the count with no verdict word.

## 18 · Fact 3 on a replacement certificate (Z-UX A1; Bob, 30 Nov 04:31Z; head `3ed0df69`)

> **Superseded by §19 (ruling 113).** Sharon kept the logic, so fact 3 still shows on the replacement. Only the words change. My message proposing the logic change was cancelled before it was sent.

**The case:** after a reissue, the replacement (…/00002) shows «Sekolah Anda sudah meninjaunya: sertifikat ini tetap berlaku.», inherited from the certificate it replaced, because R2's «dikonfirmasi» is read per sitting.

**My judgement: misleading on the replacement, whatever the semantics (ii).**
- «sertifikat **ini** **tetap** berlaku» says *this* certificate went through a review and came out still valid. The replacement never went through one: it was issued afterwards. «tetap» claims a continuity the replacement doesn't have.
- The fact the learner needs is already on the page: the replacement is valid (no banner), and «Menggantikan sertifikat {nomor}.» says where it came from.

**The words: none new. The line simply doesn't show on a replacement.**
- Fact 3 «dikonfirmasi» belongs to the certificate the decision was made on. It shows only when **this** certificate's own latest review was decided CONFIRMED and it is not questioned (R2), never by inheritance through the session.
- **Facts 1 and 2 stay on the replacement.** They are about the result, not the certificate, and the replacement carries the same result (`sertifikat.ganti.arti`: «dengan hasil yang sama»). So «Diterbitkan atas hasil … · Lulus.» and the recalculation line remain true there.
- **On the replaced certificate** (…/00001), fact 3 doesn't show either. Its state is «Digantikan», and its banner already says so.
- **A replacement later questioned and confirmed in its own right** shows fact 3, by the same per-certificate rule.

**The test:** reissue after a confirmed review. The replacement's page shows facts 1 and 2, «Menggantikan …», and no «tetap berlaku».

## 19 · Ruling 113: fact 3 restated about the result (Sharon 04:31Z; Bob 04:34Z) · required, words only

**The logic is unchanged (Sharon (i)).** Fact 3 shows wherever R2 shows it today, the replacement included. **The words were misleading (ii):** «sudah meninjau**nya**: sertifikat **ini tetap** berlaku» claimed the replacement itself was reviewed.

| Key | Now | New ID | New EN |
|---|---|---|---|
| `sertifikat.fakta.dikonfirmasi` | «Sekolah Anda sudah meninjaunya: sertifikat ini tetap berlaku.» / «Your school has reviewed it: this certificate remains valid.» | «Sekolah Anda sudah meninjau hasil yang dihitung ulang. Sertifikat ini berlaku.» | «Your school has reviewed the recalculated result. This certificate is valid.» |

- **Two sentences, not a colon:** two facts, side by side. The review was of the **result**, which the original and the replacement share. The certificate on screen is valid now. Neither sentence claims the other caused it, so both are true on the original and on its replacement.
- **«tetap» is dropped:** it claimed a continuity the replacement doesn't have.
- **For the re-freeze:** «Sertifikat ini berlaku.» must never sit on a certificate that isn't valid. R2 keeps it off a questioned one, the replaced original shows «Digantikan», and **a revoked replacement must not show it either.** I'll check that on the screen. If the read doesn't already exclude it, that's Sharon's to rule; the words don't change.

## 20 · Daisy's page check on the freeze, `ar79/ar-a` `a1536604` (30 Nov 05:30Z): PASS

**The integrity-override fixture's page (ruling 112):**
- **The count alone:** at `page.tsx:259`, `lulus === null` gives `sertifikat.fakta.dihitung_ulang_jumlah` («… dihitung ulang: {b} dari {t} soal.»). ARA-A01 checks it on the rendered page: the count is present, «Belum lulus» is absent and no integrity wording appears.
- **The «Sedang ditinjau» banner:**
  - `sertifikat_dipersoalkan` is true for an ISSUED certificate whose `sertifikat_hasil_lulus` fails (migration `20270125100000`).
  - So the override that sets the pass rule to null also puts the certificate under review, and the page shows the DITINJAU banner (`sertifikat.ditinjau.arti`).
  - In ARA-A01's fixture the review is also open, and the test checks `ditinjau.arti` on the same page.
- **No «tetap berlaku»:** the old words no longer exist (§19). Fact 3 «Sertifikat ini berlaku.» needs `status ISSUED`, `tinjauan TIDAK` and `dikonfirmasi` (`page.tsx:261`). Each is false while the certificate is questioned.
- **The page reads true:** under review, here is the recalculated count, and nothing claims a verdict or a validity.

**Ruling 113:** `sertifikat.fakta.dikonfirmasi` is in `hle.ts` word for word. It is pinned present on the replacement in force and absent on a revoked certificate, a revoked replacement and the replaced original (ARA-A01).

**What was not seen:** there is no capture of the override page in the evidence (`d4303a5c` holds the earlier sweep), so this check rests on the code and ARA-A01's rendered-page assertions. The words and the rule leave no other outcome.

**AR-A, Daisy: PASS at `a1536604`.** O-1 to O-3 (§15) are non-blocking. Under ruling 115 they go to the next batch if taken.
