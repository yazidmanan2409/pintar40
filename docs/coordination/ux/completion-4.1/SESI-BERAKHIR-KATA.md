# Words: the sign-in is ended from outside during an assessment

Daisy, 22 December 2026, on main `b6a7f2a90`. Asked by the Chief Architect; approved unit (owner). The owner's rule: «PINTAR must never imply that an answer has been saved when it has not.» For Sharon's spec.

Expected words: `alat/sesi-harapan.json`, `alat/sesi-sd-harapan.json`. Key names are a proposal; the words are what is binding.

## 1. The panel

In place of the question area, as the «dilanjutkan di sesi lain» panel is. Order: title, count line, sign-in line, the permission line (Uji Penguasaan only), one button.

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.judul` | Sesi di perangkat ini sudah berakhir. | Your session on this device has ended. | always |
| `pengerjaan.berakhir.kosong` | Tidak ada jawaban yang menunggu dikirim. | No answers are waiting to be sent. | none unsent |
| `pengerjaan.berakhir.belum` | {n} jawaban belum sampai ke PINTAR. | Answers that have not reached PINTAR yet: {n}. | 1 or more unsent |
| `pengerjaan.berakhir.masuk` | Masuk lagi di perangkat ini. | Sign in again on this device. | always |
| `pengerjaan.berakhir.izin` | Untuk melanjutkan Uji Penguasaan ini, guru Anda perlu mengizinkannya. | To continue this Mastery Check, your teacher needs to allow it. | Uji Penguasaan |
| ↳ primary-school row | Untuk melanjutkan Uji Penguasaan ini, gurumu perlu mengizinkannya. | To continue this Mastery Check, your teacher needs to allow it. | |
| `pengerjaan.berakhir.izin_peserta` | Untuk melanjutkan Uji Penguasaan ini, fasilitator Anda perlu mengizinkannya. | To continue this Mastery Check, your facilitator needs to allow it. | see note 3 |
| `pengerjaan.berakhir.tombol` | Masuk lagi | Sign in again | the one button |

Notes:
1. The English count line puts the number last, so 1 needs no singular form.
2. The «none unsent» line does not say everything was saved: an option picked but not yet confirmed with «Simpan jawaban ini» is not an answer and is not counted.
3. The player draws no participant forms today (`ItemPlayer` passes the learner persona only). `.izin_peserta` is needed only if the unit can tell the place is professional learning.
4. No reason for the ending, no promise that signing in works or that anything will be sent.
5. `kunci.berakhir` says «komputer»; this panel says «perangkat», because a learner is often on a phone. `pengerjaan.pulih.perlu_izin_isi` is not reused: it says a request already shows on the teacher's list, which is not so before signing in.

## 2. `sync.offline`, for a network that is really lost

The primary-school row takes the same text (no pronoun).

| ID | EN |
|---|---|
| Tidak tersambung ke internet. Jawaban yang belum sampai ke PINTAR disimpan di perangkat ini. Biarkan halaman ini terbuka; jawaban itu dikirim saat tersambung lagi. | You are offline. Answers that have not reached PINTAR yet are kept on this device. Keep this page open; they are sent once you are back on. |

It takes the place of S4's L-65 text for this key. «Biarkan halaman ini terbuka» is there because a browser that blocks storage keeps unsent answers only in the open page.

## 3. Other lines of the player that are untrue (reported; nothing changed)

- `sync.belum_terkirim` «Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini…»: also shown when the finish request fails because the sign-in has ended, when the network is fine; and «tetap tersimpan» is not so where the browser blocks storage and the page is left.
- `pengerjaan.waktu_habis_kirim` «Jawaban Anda sedang dikirim»: shown whenever anything is unsent, offline included, when nothing is being sent.
- `sync.pending` «Mengirim jawaban yang tertunda…»: shown while online with anything unsent, including after the server refused it and nothing is retrying.
- `pengerjaan.pulih.belum_tersimpan` «{n} jawaban…»: {n} counts unsent attempts, not questions, so one answer changed twice reads as 2.

«Tersimpan» itself is drawn only on the server's acknowledgement, and the «Jawaban yang sudah tersimpan…» lines claim nothing about unsent ones.

## For the build

- {n} on the panel is the number of questions with an unsent answer, not the number of stored entries.
- Where storage is blocked, unsent answers live only in the open page: leaving it for sign-in loses them. The words promise nothing there; whether the button should keep the page is the spec's call.
