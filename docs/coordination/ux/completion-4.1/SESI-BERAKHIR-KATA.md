# Words: the sign-in is ended from outside during an assessment

Daisy, 22 December 2026, on main `b6a7f2a90`, to `SESSION-ENDED-UNIT-SPEC.md` (Sharon, `4f9a8b5b9`). The owner's rule: «PINTAR must never imply that an answer has been saved when it has not.»

Expected words: `alat/sesi-harapan.json`, `alat/sesi-sd-harapan.json`. Key names are a proposal; the words are what is binding. **No «guru» and no «murid»** (participants read it too), no cause, no promise.

## 1. The panel

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.judul` | Sesi di perangkat ini sudah berakhir. | Your session on this device has ended. | always |
| `pengerjaan.berakhir.belum` | {n} jawaban belum sampai ke PINTAR. | Answers that have not reached PINTAR yet: {n}. | n ≥ 1 (questions) |
| `pengerjaan.berakhir.tak_disimpan` | {m} pilihan belum disimpan dengan «Simpan jawaban ini», jadi tidak tercatat. | Choices not saved with «Save this answer», so not recorded: {m}. | m ≥ 1 |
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

## 2a. After the sitting is over, when this browser still holds answers (spec §5a)

| Key | ID | EN |
|---|---|---|
| `pengerjaan.berakhir.belum_dipastikan` | PINTAR tidak pernah memastikan menerima {n} jawaban dari perangkat ini. | Answers from this device that PINTAR never confirmed receiving: {n}. |
| `pengerjaan.berakhir.beri_tahu` | Beri tahu yang memberikan asesmen ini. | Tell whoever gave you this assessment. |

- No pronoun, so no primary-school row.
- **The button that closes the line** (spec `ae39d048f`): «Mengerti» / «Got it», the existing `tur.tip.mengerti`; no new key, no primary-school row. It says the learner has seen the line and nothing about removing: «Tutup» or «Hapus» could be read as removing the answers.
- **Not «not received» and not «not part of the result»:** an acknowledgement can be lost after the server has stored the answer, so either could be false.
- **`.beri_tahu`** is the Chief Architect's «tell your teacher», without «guru». I recommend it: no teacher screen says anything was not received, so the learner is the only way it is heard.
- **The clause asked for the panel** (only answers taken with «Simpan jawaban ini» are kept): no separate sentence. It would be false after «Kumpulkan», which holds a choice that was never taken. The `.tak_disimpan` line now names the button and counts only what is not held.

**The home line beside it.** «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.» (`siklus.di.penguasaan_dikumpulkan_arti`, with a «Kamu» row) does **not** read as one truth with the line above: one says nothing is needed, the other that something may be missing. Proposal, not applied: cut the key to «Hasilnya sedang disiapkan.» / «Its result is being prepared.» in both registers. It is true in every case and needs no code.

## 3. Other lines of the player that are untrue (reported; nothing changed)

- `sync.belum_terkirim` «Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini…»: «tetap tersimpan» is not so where the browser blocks storage and the page is left; on main it also shows when the sign-in has ended.
- `pengerjaan.waktu_habis_kirim` «Jawaban Anda sedang dikirim»: shown with anything unsent, offline included.
- `sync.pending` «Mengirim jawaban yang tertunda…»: shown while online with anything unsent, after a refusal too, with nothing retrying.
- `pengerjaan.pulih.belum_tersimpan`: {n} counts unsent attempts, not questions.
