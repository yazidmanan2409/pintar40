# Eleven ledger rows on main 49201880c (Z-UX, 22 Dec)

Head of main 49201880 at the start and end of every run. Synthetic world, local stack. ID and EN.

| Row | Result | What a user sees | Kind | Capture |
|---|---|---|---|---|
| L-97 | STILL THERE (EN) | /pimpinan: «Gaya», 10 learners, withheld for privacy (database: `withheld=moved`), reads «Not enough evidence to say yet.» ID reads «Belum dapat disimpulkan.» with no reason beside it. The old «— · 10 murid» is gone. | **False** (EN); confusing (ID) | `id-1280`, `en-1280`: `01-led-dekan-pimpinan.png` |
| L-98 | STILL THERE | «dari 10» / «from 10» under «Capaian kompetensi», which lists nine items; ten of what is not said. | Confusing | same |
| L-138 | STILL THERE | «Kesiapan bukti» is section E on /pimpinan and D on the school summary. | Confusing | `id-1280-kedua`, `en-1280-kedua`: `ar-s1.jsonl` (`huruf`, `ringkas`) |
| L-139 | STILL THERE (the list half) | The summary's «Perbandingan angkatan» still gives a screen reader an empty list. The uneven regions are gone: all five sections are regions. | Untidy | same (`ringkas.pohon`) |
| L-153 | STILL THERE | /konfigurasi/staf at 1280: on the Guru and Kepala departemen cards the place and end date are squeezed to a word a line and print over «Tanggung jawab». | Confusing (text unreadable) | `id-ketiga-1280/02-led-staf.png` |
| L-05 | STILL THERE | At 390 and 320 a wrapped breadcrumb's next line starts with a bare «/». Seen with a long school name; «SMP Sintetis Cendekia» does not wrap. | Untidy | `id-ketiga-320/02-led-remah-1.png`, `en-ketiga-390/02-led-remah-1.png`; `*-kelima-*` |
| L-03 | GONE | At 320 titles wrap on up to four lines; no word split, nothing cut off, no sideways scroll on the staff and learner pages measured. | — | `*-320`, `*-keempat-320` |
| L-73 | STILL THERE | Key correction: the same long sentence twice, once for option A and once for B. | Untidy | `id-1280/06-led-kunci.png` |
| L-95 | STILL THERE | Year-end review: «4 naik ke 8A · 2027/28» twice, one under the other. | Untidy | `id-1280/05-led-kenaikan.png` |
| L-137 | STILL THERE | EN: «4 up to 8A · 2027/28» twice, and «I know 8A · 2027/28 have no teacher yet» (one class). | Untidy | `en-1280` |
| L-145 | GONE | The Quick Assessment pages say only «submitted»; no «handed in» in any user-facing string. | — | `en-1280-kedua` (`LED-CEPAT`) |

The «Tanda — berarti data belum cukup» legend under the class table is true on this screen: every dash there is a class below the minimum (database: `below_minimum`).

**Void records:** in `*-390` and `*-320` (first runs) and `*-ketiga-*` the field `remah_di_awal_baris` is empty whatever the page showed: the detector looked for the part before a separator in the wrong element. `*-kelima-*` is the corrected run. A red assertion in the first 1280 runs (`LED-STAF`, no cards) was the walk not reaching a person's page.
