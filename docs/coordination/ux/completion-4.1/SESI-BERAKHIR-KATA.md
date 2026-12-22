# Words: the sign-in is ended from outside during an assessment

Daisy, 22 December 2026, on main `b6a7f2a90`, to `SESSION-ENDED-UNIT-SPEC.md` (Sharon, `29746343a`). Expected words: `alat/sesi-harapan.json`, `alat/sesi-sd-harapan.json`. Key names are a proposal; the words are what is binding. No «guru», no «murid», no cause, no promise.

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

## 2. After the sitting is over (spec §5a)

| Key | ID | EN | When |
|---|---|---|---|
| `pengerjaan.berakhir.belum_dipastikan` | {n} jawaban di perangkat ini belum pasti tersimpan di PINTAR. | Answers on this device that may not be saved in PINTAR: {n}. | always |
| `pengerjaan.berakhir.tak_bisa_dikirim` | Jawaban itu tidak bisa dikirim lagi. | They can no longer be sent. | **see below** |
| `pengerjaan.berakhir.beri_tahu` | Beri tahu yang memberikan asesmen ini. | Tell whoever gave you this assessment. | always |
| `tur.tip.mengerti` (existing) | Mengerti | Got it | the button; it removes nothing |

**The condition on «tidak bisa dikirim lagi».** The database refuses every answer only for a sitting that is FINALIZED or TERMINATED. A SUBMITTED or EXPIRED sitting that is not yet scored still takes a late answer (`20261005100000`: `enforce_response_write`, `record_answer`). So draw `.tak_bisa_dikirim` for FINALIZED and TERMINATED only, unless the spec establishes that no screen can send after SUBMITTED or EXPIRED.

`.beri_tahu` is kept everywhere: no sitting a learner starts alone uses the player on this main.

## 3. The two sentences the owner approved

| Key | ID, now → new | EN, new |
|---|---|---|
| `siklus.di.penguasaan_dikumpulkan_arti` (both registers) | «Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.» → «Hasilnya sedang disiapkan.» | Its result is being prepared. |
| `pengerjaan.waktu_habis_kirim` (both registers) | «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.» → «Waktu sudah habis. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini. Belum diketahui apakah masih bisa tersimpan. Biarkan halaman ini terbuka.» | Time is up. Answers that may not be saved in PINTAR are still on this device. It is not known yet whether they can still be saved. Keep this page open. |

The time-up line holds online and offline. It sits in the status bar and is four short sentences: walk it at 320 px.

## 4. `sync.offline` (both registers)

«Tidak tersambung ke internet. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi.»

«You are offline. Answers that may not be saved in PINTAR are still on this device. Keep this page open; PINTAR tries to send them once you are back on.»

S4's table holds the same text for this key.

## 5. Ready for Sharon's ruling (not in the expected-words files)

| Key | ID | EN |
|---|---|---|
| `sync.belum_terkirim` (both registers) | Belum tersambung. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini. Biarkan halaman ini terbuka, lalu coba lagi. | Not connected yet. Answers that may not be saved in PINTAR are still on this device. Keep this page open, then try again. |
| `sync.pending` | Ada jawaban yang belum pasti tersimpan di PINTAR. | Some answers may not be saved in PINTAR yet. |

Left as they are: `sync.belum_tersimpan` (already says «tersimpan di server») and `pengerjaan.pulih.belum_tersimpan` (after 4.1).

Tests holding old texts: `selftest/arc-c3.test.ts` 203 (home line) and 416 (time-up line).
