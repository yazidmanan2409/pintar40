# AR-E words (Daisy, 7 Dec 2026): first item ARE-K01, the used-up not-passed end

**Placement:** Bob, 7 Dec 02:53Z: AR-E's first item, not AR-D, not AR-G (it is an untrue sentence to a learner, not polish). It gets its own red-first test and walk. No policy change, no time promise.
**Found by:** Pete's independent review (w6 Sinta Maharani, SMP Sintetis Cendekia 8B, chapter «Persamaan Linear Satu Variabel», `batas_percobaan` 1, one attempt used, none requested or approved; main 2fb7a377). Classified by Daisy: the used-up end, not a defect in policy; the words are the defect.

## ARE-K01 · What is wrong today (main 2fb7a377)

For a learner whose Uji Penguasaan is «Belum lulus» with no attempt on offer and nothing else waiting:

| Where | Says now | Why it is untrue or inconsistent |
|---|---|---|
| `/belajar/{tugas}/lanjut`, the honest end (`siklus.habis.judul` / `.isi`) | «Tidak ada lagi yang menunggu» / «Semua yang disediakan untuk Anda sudah selesai. Materi baru, jika ada, akan muncul di halaman Belajar.» | The chapter is not passed, and a teacher can still put forward an extra attempt. «Everything is finished» is a false calm. |
| the result page, same state (`hasil.ulang_boleh`) | «Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah. Tanyakan kepada guru Anda kapan dapat mengulang.» | Says «you can take it again», two taps before «everything is finished». Two sentences for one fact. |
| home, the «Langkah berikutnya» card (`siklus.di.hasil`, via `kataPanel`) | «Selesai» | The chapter card below says «Selesai · Belum lulus». One fact, two phrases. |

## ARE-K01 · The words

The two sentences are always true when no attempt is on offer (the limit is used, or the database refuses another start for any reason). I did not use «sudah terpakai»: it would be untrue when the database says no for another reason.

| Key | ID | EN |
|---|---|---|
| **New** `siklus.habis.belum_judul` | Uji Penguasaan ini belum dapat dikerjakan lagi | This Mastery Check can't be taken again yet |
| **New** `siklus.habis.belum_isi` | Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan. | Ask your teacher whether an extra attempt can be requested. |
| **Reworded** `hasil.ulang_boleh` (same state, same two sentences) | Uji Penguasaan ini belum dapat dikerjakan lagi. Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan. | This Mastery Check can't be taken again yet. Ask your teacher whether an extra attempt can be requested. |
| The home card and the verdict (no new key) | `siklus.di.hasil` + « · » + `siklus.putusan.{BELUM \| LULUS \| CAPAI \| BELUM_CAPAI}`, exactly as `KartuTugas` already composes it | «Selesai · Belum lulus» / «Finished · Not passed yet» |

**EN check:** «Mastery Check» is the site's own (`jenis.mode.POST_TEST`); «Not passed yet» is `siklus.putusan.BELUM`; «kesempatan tambahan» / «extra attempt» is the site's own word for a teacher-granted attempt (`atur.meta.tambahan`, `pengerjaan.galat.passed_in_force`, `kesempatan.gugur_lulus`). (Corrected 7 Dec 08:45Z: the old `hasil.ulang_boleh` EN says «retake», not «extra attempt».)

## ARE-K01 · Conditions

1. `/lanjut`, honest end: the new heading and line show **only** when `target` is `BELUM` or `BELUM_CAPAI` and the page would otherwise reach `habisBoleh`. For a passed or non-certifying-and-met chapter, `siklus.habis.judul`/`.isi` stay (they are true there).
2. Never beside an offer: with an attempt on offer (`ulangBatas`) or an approved retake (`disetujui`), the page shows its own block and none of these lines (unchanged; F1 stays).
3. The result page's `hasil.ulang_boleh` line is drawn only in the state it is drawn in today (no offer, no approved retake); only its words change.
4. The home's top card gets the same suffix rule as the chapter card: «Selesai · {verdict}» for a finished chapter with a verdict. It appears nowhere else.
5. 5b states (`TIDAK_DIHITUNG`, `TANPA_HASIL_RESMI`) keep their own words and are not touched.
6. No time promise («segera», «dalam … hari»); no statement that an extra attempt will be granted.
7. **Register (AR-G):** these are `siklus.*`/`hasil.*` keys, so an SD learner gets «gurumu»: «Tanyakan kepada gurumu apakah kesempatan tambahan dapat diajukan.» Not before AR-G.

## ARE-K01 · Acceptance (the walk)

On w6 Sinta Maharani (limit 1, one used), at 1280, 390, 320, ID and EN:
- `/belajar/{tugas}/hasil` and `/belajar/{tugas}/lanjut` say the same two sentences, and neither says «Tidak ada lagi yang menunggu», «Semua yang disediakan…» or «Anda dapat mengerjakan … lagi».
- `/belajar` top card reads «Selesai · Belum lulus»; the chapter card below reads «Selesai · Belum lulus».
- Must-nots, red by a plant: a passed learner on `/lanjut` still sees «Tidak ada lagi yang menunggu» only when nothing else waits; a learner within the limit sees the offer («Kesempatan ke-n dari {batas} dapat dikerjakan», «Mulai») and none of the new lines.

Word check: `alat/are-harapan.json` (4 keys). `kata-terlarang` has 0 hits in scope on every string above.

## ARE-K01 · Re-read on main 49399e9d (7 Dec 08:45Z, after AR-D merged)

Nothing in the words changes. What I read:
- **Word check, red-first as expected:** `periksa-kata.py` on main's `hle.ts` with `alat/are-harapan.json`: SAMA 1 (`siklus.di.hasil`), BEDA 1 (`hasil.ulang_boleh`, today's words), BELUM 2 (the two new keys). Green means SAMA 4.
- **Banned words:** 0 hits for the 4 keys, ID and EN, against `selftest/kata-terlarang.json` v3.3 (20 rules).
- **The code paths the conditions name are unchanged on main:**
  - `/lanjut`: `habisBoleh(adaSesuatu, target)` draws `siklus.habis.*`; `ulangBatas` and `disetujui` are their own blocks.
  - result page: `HasilBersertifikasi` draws `hasil.ulang_boleh` only when `keputusan === "BELUM"`, with no retake running, none approved and none on offer.
  - home: `PanelLanjut` heading is `kataPanel` → `siklus.di.hasil`, with no verdict, while `KartuTugas` adds « · » + `siklus.putusan.{target}`. The build passes the chapter's `capaian` to the panel. No new key.
- **What the walk will see on `/lanjut` for w6** (for the builder, so nothing is doubled):
  - the existing M3 banner stays as it is: «Belum lulus. Bab ini sudah selesai dikerjakan.» + «Lihat bagian yang perlu dipelajari lagi»;
  - below it, the new heading and line replace «Tidak ada lagi yang menunggu».
  - The two do not contradict: the chapter is finished; the Uji Penguasaan cannot be taken again yet.
- **Coverage gap, for the build's tests:** the `BELUM_CAPAI` arm of condition 1 (non-certifying, below target, no offer) has no learner on the walk. It needs a unit test on the `/lanjut` branch, or a named synthetic learner.
- **Observation, not ARE-K01; Bob places it:** on the home for w6, `menunggu` is true because the finished chapter still leads, so the intro reads «Ini yang sedang berjalan hari ini.» above a card that says «Selesai · Belum lulus». The walk should look at whether that intro is true there.

## Candidate, not a fix (B): the «Sertifikat» tab after a pass on non-official evidence

**Placement (Bob, 7 Dec 03:02Z):** accepted as classified on the code evidence; goes to the **AR-G candidate list**, low priority, **not AR-E**. Sharon owns the words (they state an evidence status). It only arises in demo or synthetic schools. Pete withdrew the finding; the DB check was dropped.

Pete's observation (7 Dec 02:52Z): a learner who passes where the evidence is not official (synthetic school, demo) sees the result page say nothing about a certificate (my D2-R null case, as ruled), and the always-present «Sertifikat» tab say «Belum ada sertifikat untuk Anda di sini.» (`sertifikat.daftar.kosong`), with no way to know why. There is no card-versus-email rule in the code (`certificate_eligibility`: certifying mode, OFFICIAL evidence, pass mark, safety gate). Only a demo or synthetic school reaches this; a real school's official pass gets a certificate row at once. **Candidate only; Bob decides placement; Sharon, because the words state an evidence status.** If wanted, the line would say what is true without a reason that blames anything: «Hasil di sini tidak menerbitkan sertifikat.» / «Results here don't issue certificates.»
