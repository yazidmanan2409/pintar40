# AR-E E1 (ARE-K01 + K01b) check, red first on main 18e238b9 (not an acceptance run)

Check: audit/perjalanan/ar-e1.mjs; expected strings from Daisy's ARE-KATA.md / alat/are-harapan.json (lane-daisy). World: audit world + fixture l166-dalam-batas,
reloaded per width. Sinta Maharani = w6 (Belum lulus, limit 1, 1 used). Run at 1280, ID and EN; verdict FAILED, 4 MERAH in both languages.

Red for the product's reason (what main says to Sinta):
- home, result unopened: top card «Selesai» (not «Selesai · Belum lulus»); only the chapter card carries the verdict (1 of the 2 expected)
- /lanjut: «Tidak ada lagi yang menunggu» + «Semua yang disediakan untuk Anda sudah selesai…» (new heading and line absent)
- /hasil: «Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah. Tanyakan kepada guru Anda kapan dapat mengulang.» (new sentences absent)
- home, result opened: «Semua yang disediakan…» (K01b line «Hasil tiap bab tertulis di bawah. …» absent)

Green and must stay: a passed learner (w14.murid_benar) sees none of the new lines on the home, /lanjut and /hasil; a learner within the limit (l166.murid, 1 of 2)
sees the offer on /lanjut and none of the new lines; no sideways scroll.
Plants on main (tanam-main/): `lulus` and `batas` each turn their must-not red. `lama` and `hapus` (the old sentences written back, the new ones removed) act on Sinta's
pages and prove the positive checks only on a build where they pass: run on the frozen sha.
Not walked (stated limit): the BELUM_CAPAI arm of condition 1 has no learner in the world; SD «gurumu» is AR-G.
