# Words: the sign-in is ended from outside during an assessment

Daisy, 22 December 2026, on main `b6a7f2a90`, to `SESSION-ENDED-UNIT-SPEC.md` (Sharon, `4f9a8b5b9`). The owner's rule: «PINTAR must never imply that an answer has been saved when it has not.»

Expected words: `alat/sesi-harapan.json`, `alat/sesi-sd-harapan.json`. Key names are a proposal; the words are what is binding. **No «guru» and no «murid»** (participants read it too), no cause, no promise.

## 1. The panel

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.judul` | Sesi di perangkat ini sudah berakhir. | Your session on this device has ended. | always |
| `pengerjaan.berakhir.belum` | {n} jawaban belum sampai ke PINTAR. | Answers that have not reached PINTAR yet: {n}. | n ≥ 1 (questions) |
| `pengerjaan.berakhir.tak_disimpan` | {m} pilihan jawaban belum disimpan dan tidak tercatat. | Choices made but not saved, and not recorded: {m}. | m ≥ 1 |
| `pengerjaan.berakhir.masuk` | Masuk lagi di perangkat ini. | Sign in again on this device. | always |
| `pengerjaan.berakhir.izin` | Untuk melanjutkan Uji Penguasaan ini, Anda memerlukan izin. | To continue this Mastery Check, you need permission. | Uji Penguasaan |
| ↳ primary-school row | Untuk melanjutkan Uji Penguasaan ini, kamu perlu izin. | To continue this Mastery Check, you need permission. | |
| `pengerjaan.berakhir.tombol` | Masuk lagi | Sign in again | the one button |

- **Primary school:** only `.izin` needs its own row. The other lines address nobody, so the default is their «kamu» form too.
- **The counts** are not drawn at 0. English puts the number last, so 1 needs no singular form.
- **`masuk.sesi_berakhir` is not reused:** «Masuk lagi untuk melanjutkan» reads as a promise, which is not so for an Uji Penguasaan, and it says «komputer» to a learner who is often on a phone.
- **`.izin`** is the Chief Architect's requirement (permission is needed to continue) worded without «guru». The spec's §2 does not list it: Sharon to place or strike it.

## 2. `sync.offline`, for a network that is really lost

Default and primary-school rows take the same text.

| ID | EN |
|---|---|
| Tidak tersambung ke internet. Jawaban yang belum sampai ke PINTAR disimpan di perangkat ini. Biarkan halaman ini terbuka; jawaban itu dikirim saat tersambung lagi. | You are offline. Answers that have not reached PINTAR yet are kept on this device. Keep this page open; they are sent once you are back on. |

This carries S4's plain words (L-65) early; S4's table now holds this same text for the key, so the later unit cannot put the old one back. «Biarkan halaman ini terbuka» is there because a browser that blocks storage keeps unsent answers only in the open page.

## 3. Other lines of the player that are untrue (reported; nothing changed)

- `sync.belum_terkirim` «Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini…»: «tetap tersimpan» is not so where the browser blocks storage and the page is left; on main it also shows when the sign-in has ended.
- `pengerjaan.waktu_habis_kirim` «Jawaban Anda sedang dikirim»: shown with anything unsent, offline included.
- `sync.pending` «Mengirim jawaban yang tertunda…»: shown while online with anything unsent, after a refusal too, with nothing retrying.
- `pengerjaan.pulih.belum_tersimpan`: {n} counts unsent attempts, not questions.
