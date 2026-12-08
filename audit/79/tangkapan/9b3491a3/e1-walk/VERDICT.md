# E1 walk — frozen 9b3491a37ca9cc5e38fa332ab5a855cc42331267 (ar79/e1-b, PR #65; base main 6671ab42), ID and EN at 1280/390/320

ACCEPTED on own assertions (ar-e1.mjs): 27 of 27 green in ID and 27 of 27 in EN; Remote head SAME and «siap: digests ok» in both packages.
Learner w6 Sinta Maharani (Belum lulus, limit 1, 1 used), world reloaded per width:
- E1-kartu: home before the result is opened: the top card and the chapter card read «Selesai · Belum lulus» (EN «Finished · Not passed yet»)
- E1-lanjut: /belajar/{tugas}/lanjut: the new heading and line; not «Tidak ada lagi yang menunggu», not «Semua yang disediakan…»
- E1-hasil: /belajar/{tugas}/hasil: the two sentences in one; not «Anda dapat mengerjakan Uji Penguasaan lagi…»
- E1b-beranda: home after the result is opened: «Tidak ada lagi yang menunggu» + «Hasil tiap bab tertulis di bawah. …»
- must-nots green: the passed learner (w14.murid_benar) and the within-limit learner (l166.murid) see none of the new lines; no sideways scroll.
Plants on this build (1280, ID): «lama» (the old sentences written back) and «hapus» (the new sentences removed) each turn E1-lanjut, E1-hasil and
E1b-beranda red; on main 18e238b9 «lulus» and «batas» turned the two must-nots red. E1-kartu has no plant of its own (stated).
Stated limits: the BELUM_CAPAI arm cannot be reached by product calls (POST_TEST certifies); SD «gurumu» is AR-G.
Red first on main ec4b494a (audit/79/tangkapan/ec4b494a/ar-e1-merah/): the same four were red there.
