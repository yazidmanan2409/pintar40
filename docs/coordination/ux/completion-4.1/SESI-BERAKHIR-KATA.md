# Words: the sign-in is ended from outside during an assessment

Daisy, 22 December 2026, on main `b6a7f2a90`, to `SESSION-ENDED-UNIT-SPEC.md` (Sharon, §9 at `3c955c6f0`). Expected words: `alat/sesi-harapan.json`, `alat/sesi-sd-harapan.json`. Key names are a proposal; the words are what is binding. No «guru», no «murid», no cause, no promise.

**The owner, 22 December, verbatim:** «Approved. Correct both sentences as part of the ended-session fix. PINTAR must distinguish between answers received by the server, answers stored locally awaiting transmission, and answers that can no longer be submitted. Wording must reflect the actual state, particularly when an assessment expires. No changes to scoring, time limits or assessment rules.»

## 0. One wording per state, the same everywhere

| State | ID | EN |
|---|---|---|
| The server has it | tersimpan (di PINTAR) | saved (in PINTAR) |
| Not confirmed by the server | belum pasti tersimpan di PINTAR | may not be saved in PINTAR |
| Held here | masih di perangkat ini | still on this device |
| No longer sendable | tidak bisa dikirim lagi | can no longer be sent |

«Tersimpan» is what the button already says when the server acknowledges, so it means the server and nothing else. «simpan» is never used for the device. «belum pasti», because an acknowledgement can be lost after the server has stored the answer.

## 1. The panel

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.judul` | Sesi di perangkat ini sudah berakhir. | Your session on this device has ended. | always |
| `pengerjaan.berakhir.belum` | {n} jawaban belum pasti tersimpan di PINTAR. | Answers that may not be saved in PINTAR: {n}. | n ≥ 1 (questions) |
| `pengerjaan.berakhir.tak_disimpan` | {m} pilihan belum disimpan dengan «Simpan jawaban ini», jadi tidak tercatat. | Choices not saved with «Save this answer», so not recorded: {m}. | m ≥ 1 |
| `pengerjaan.berakhir.masuk` | Masuk lagi di perangkat ini. | Sign in again on this device. | always |
| `pengerjaan.berakhir.izin` | Untuk melanjutkan Uji Penguasaan ini, Anda memerlukan izin. | To continue this Mastery Check, you need permission. | Uji Penguasaan |
| ↳ primary-school row | Untuk melanjutkan Uji Penguasaan ini, kamu perlu izin. | To continue this Mastery Check, you need permission. | |
| `pengerjaan.berakhir.tombol` | Masuk lagi | Sign in again | the one button |

Only `.izin` needs its own primary-school row. The counts are not drawn at 0. `masuk.sesi_berakhir` is not reused («untuk melanjutkan» reads as a promise, and it says «komputer»).

## 2. After the sitting is over (spec §5a and §9)

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.terlambat` | {n} jawaban di perangkat ini tidak bisa dikirim lagi, dan belum pasti tersimpan di PINTAR. | Answers on this device that can no longer be sent and may not be saved in PINTAR: {n}. | too late: SUBMITTED, FINALIZED, TERMINATED, EXPIRED in a session that cannot write, or a PR002 refusal |
| `pengerjaan.berakhir.belum_dipastikan` | {n} jawaban di perangkat ini belum pasti tersimpan di PINTAR. | Answers on this device that may not be saved in PINTAR: {n}. | cannot be known: EXPIRED with this session still the writer |
| `pengerjaan.berakhir.beri_tahu` | Beri tahu yang memberikan asesmen ini. | Tell whoever gave you this assessment. | after either line |
| `tur.tip.mengerti` (existing) | Mengerti | Got it | the button; it removes nothing |

No pronoun, so no primary-school row. `.beri_tahu` is kept everywhere: no sitting a learner starts alone uses the player on this main.

## 3. The two sentences the owner approved

| Key | ID, now → new | EN, new |
|---|---|---|
| `siklus.di.penguasaan_dikumpulkan_arti` (both registers) | «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.» → «Hasilnya sedang disiapkan.» | Its result is being prepared. |
| `pengerjaan.waktu_habis_kirim` | «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.» → «Waktu sudah habis. PINTAR belum memastikan menerima semua jawaban Anda. Biarkan halaman ini terbuka.» | Time is up. PINTAR has not confirmed receiving all your answers. Keep this page open. |
| ↳ primary-school row | «… Jawabanmu sedang dikirim …» → «Waktu sudah habis. PINTAR belum memastikan menerima semua jawabanmu. Biarkan halaman ini terbuka.» | the same |

The time-up line is the owner's approved wording and the text of record (Chief Architect, 22 December 08:11Z). It holds online and offline and claims neither sent nor too late. It keeps «menerima», an exception to §0's one wording per state, because it is the approved sentence. `sync.offline` is drawn beside it when the device is offline (spec §12, which withdraws §9 on this point): it says the unconfirmed answers are on the device and that PINTAR tries to send them, so it promises nothing. It sits in the status bar and is four short sentences: walk it at 320 px.

## 4. `sync.offline` (both registers)

«Tidak tersambung ke internet. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi.»

«You are offline. Answers that may not be saved in PINTAR are still on this device. Keep this page open; PINTAR tries to send them once you are back on.»

S4's table holds the same text for this key.

## 5. The two other lines, ruled into the unit (spec §9)

| Key | ID | EN |
|---|---|---|
| `sync.belum_terkirim` (both registers) | Asesmen ini belum pasti terkumpul. Coba lagi saat tersambung. | This assessment may not be handed in yet. Try again once you are connected. |
| `sync.pending` | Ada jawaban yang belum pasti tersimpan di PINTAR. | Some answers may not be saved in PINTAR yet. |

`sync.belum_terkirim` says nothing about where answers are: when the hand-in request itself fails, every answer may already be saved and none left on the device.

Left as they are: `sync.belum_tersimpan` (already says «tersimpan di server») and `pengerjaan.pulih.belum_tersimpan` (after 4.1).

Tests holding old texts: `selftest/arc-c3.test.ts` 203 (home line) and 416 (time-up line). None holds the two lines of this section.
