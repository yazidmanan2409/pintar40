# E4d probe (Sharon's request, Bob 06:27Z): what the RECEIVING school sees of distributed content. PARTIAL: stopped at Bob's pause (06:33Z); main 4dc70b3c, ID, 1280, two-school world

ar-e4d-sonde.mjs records, it does not judge. Run 1 (id-1280-lari1) is complete; run 2 (id-1280-lari2-sebagian) was stopped after 5 rows.
Reader: school A's teacher (ds.a.guru) and admin (ds.a.admin), school Rajawali; control: Ayu (w10.guru) on her own school's chapters.

(1) Uji Cepat chapter picker, distributed release: EMPTY. Control Ayu: two chapters, 12 questions. School A's teacher: «Belum ada bab yang disediakan untuk kelas ini, jadi belum ada soal yang bisa diambil.»
    (the class DOES hold the canonical chapter: its class page says «MATERI TERSEDIA 1» and «Siapkan» lists «Barisan Bilangan Kanon»).
(2) Mengajar home «one thing»: NOT SHOWN for school A's teacher («Tidak ada yang menunggu keputusan Anda»). The control's home shows one («Materi yang diterbitkan sekolah belum disediakan untuk 8C»).
    Not proven by the page alone: school A's class has material, so no suggestion may be due. Code reading supports the suspicion: satuHal returns null when terbitan(institusi) (the school's OWN releases) is empty,
    which a receiving school's is; it also reads courses rows. To prove it a class on distributed content that needs a suggestion is needed (not built).
(3) Ulang page (bahanUlang): run 1 used the wrong id (a learning assignment; the control was refused too: inconclusive). Run 2, corrected to the assessment assignment: the control works (own content: «Minta membaca lagi…»);
    school A's teacher on distributed content was NOT reached before the pause: UNKNOWN. Same for the Soal page.
(4) Links into the owner's Studio: school A's teacher's CLASS page carries a link «/studio/paket/<course of the correction>#koreksi»; followed, it lands on «Halaman ini belum tersedia untuk akun Anda» (BROKEN link for the teacher).
    The admin: /studio/paket/<owner's course> and that link are refused the same way; /studio/kanonik (Pustaka PINTAR: «Bisa disediakan untuk kelas, tidak bisa disunting») WORKS and lists the canonical chapter. No /studio/pratinjau link was found on the pages visited;
    the links from /studio/kanonik/<release> onward were not reached before the pause: UNKNOWN.
