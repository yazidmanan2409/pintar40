# The «before» record: per answer, on main b6a7f2a9 (Bob 07:32Z), Z-UX, 22 Dec

Browser with JavaScript. All four cases walked on main b6a7f2a9 (head the same at start and end); they agree with the
earlier record on 0e62d00b and 49201880c.
Database = `public.responses`. Questions 1, 2 saved, then a second browser signs out every device, then 3, 4 taken
with «Simpan jawaban ini», 5 chosen only, 6 untouched.

## At that moment

| Answer | On screen, word for word | In the browser | In the database |
|---|---|---|---|
| (a) 1, 2: saved before | button «Tersimpan»; «Sudah dijawab: 2 dari 6.»; list «1 — Sudah dijawab», «2 — Sudah dijawab» | no (dropped once acknowledged) | yes (LIVE) |
| (b) 3, 4: «Simpan jawaban ini» after | «Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung lagi.»; button stays «Simpan jawaban ini»; option stays highlighted; «Sudah dijawab: 2 dari 6.»; list «3 — Belum dijawab», «4 — Belum dijawab» | yes (held for sending) | no |
| (c) 5: chosen, not taken | the same banner; button «Simpan jawaban ini»; option highlighted; list «5 — Belum dijawab» | only in the open page's memory | no |

## After each return

| Answer | Same browser, after the teacher permits | Another browser, then handed in there | Time (the window) ran out while away |
|---|---|---|---|
| (a) | in the database | in the database | in the database |
| (b) | sent when the page is opened (REPLAYED); then «Tersimpan», «Sudah dijawab: 4 dari 6.» | **not in the database**; that browser shows «Belum dijawab»; the first browser, back later, still holds them and never sends | **not in the database**; never sent (the page says nothing to continue, so no player mounts) |
| (c) | gone: «5 — Belum dijawab»; not in the database | gone | gone |

«Kumpulkan» pressed while gone: a chosen-only answer is queued like (b); screen «Belum tersambung. Jawaban Anda tetap
tersimpan di perangkat ini; coba lagi saat tersambung.»; not handed in; after the permit, same browser, it arrives.

## Text or marks that would make a learner believe (b) or (c) is saved in PINTAR

1. «Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung lagi.» (says saved and will be sent; (c) is not even held)
2. At time-up: «Waktu sudah habis. Jawaban Anda sedang dikirim. Biarkan halaman ini terbuka.»
3. «Kumpulkan»: «Belum tersambung. Jawaban Anda tetap tersimpan di perangkat ini; …» (names the device, promises a later send)
4. «Waktu tinggal kurang dari 5 menit. Jawaban yang sudah tersimpan tetap dinilai.» shown together with 1.
5. The chosen option stays highlighted for (b) and (c).
6. After time ran out, the learner's home: «Waktu Uji Penguasaan sudah habis. Hasilnya sedang disiapkan. Anda tidak perlu melakukan apa pun.»

Marks that do **not** claim it: the button never turns to «Tersimpan», the question list stays «Belum dijawab», the
count stays at 2.

## Does any screen say something was not received?

No. Learner: result page, home and chapter page say nothing of it. Teacher: class page, evidence page, the learner's
record and «Siapa yang sudah mengumpulkan» say nothing of it (time-out case: «Sudah mulai, belum mengumpulkan»).
