# E2a page walk with Daisy's three new words, red first on c5ab6cbe (ID, 1280; not an acceptance run)

ar-e2a.mjs now expects Daisy's whole sentences (are2-harapan.json, lane-daisy 1df03a2c) for studio.langkah.periksa.keadaan.basi,
studio.konten.kode.content_mark_stale and studio.konten.kode.content_approve_check_errors, and has a new step E2A-P7 (the reviewer approves a package an older
build left IN_REVIEW with the author's check run and an ERROR open: the database refuses it).
On c5ab6cbe: E2A-P4 RED (the line reads «…Periksa dan tandai lagi.», the refusal «…memeriksa dan menandai lolos lagi…»), E2A-P7 RED (the refusal is reached, status
stays IN_REVIEW, the sentence ends «…lalu menandai lolos lagi.»); P1, P2, P3, P5, P6 green. Banners recorded in langkah.json (jawaban_P2, jawaban_P4, jawaban_P7).
