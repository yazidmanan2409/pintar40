# E2a targeted re-walk — frozen 93466aed320a50f5f3688bb8bdf1493a4fa63cb3 (ar79/e2a, PR #67), ID and EN at 1280/390/320: ACCEPTED on own assertions

Remote head SAME and «siap: digests ok» in both packages (Product commit 93466aed). Delta from c5ab6cbe: the migration, tests and src/lib/hle.ts only (Daisy's three entries),
so Sharon's carry rule applies: the c5ab6cbe screen walk stands, and this re-walk is the 9-probe plus P4 and P7. (The page walk was run in full: 24 of 24.)

1. 9-probe (database): 9 of 9 green (e2a-sonde-output.txt). Same lines as on c5ab6cbe; E2A-5, the approval with an open ERROR, is REFUSED «run again at approval».
2. Real pages, ID 24 of 24 and EN 24 of 24 (all three widths), including:
   P4 the stale mark: the line reads «Tanda lolos tidak berlaku lagi: isi berubah sesudah diperiksa. Periksa lagi.» (EN «…Check it again.») and «Ajukan untuk ditinjau» is refused with
   «Isi paket berubah sesudah ditandai lolos, jadi tandanya tidak berlaku lagi. Minta penyusun memeriksa isinya lagi, lalu ulangi langkah ini.» (EN «…Ask the author to check the content again, then repeat this step.»);
   P7 the approval refused by the database: «Pemeriksaan isi dijalankan lagi saat Anda menyetujui dan menemukan hal yang wajib diperbaiki, jadi isi belum dapat disetujui. Penyusun perlu memperbaikinya (lihat Temuan), lalu memeriksa isinya lagi.»
   (EN «…The author needs to fix them (see Findings), then check the content again.»); status stays IN_REVIEW. All three equal Daisy's are2-harapan.json (lane-daisy 1df03a2c), whole sentences. Words in langkah.json: baris_P4_basi, jawaban_P4, jawaban_P7.
3. Plant «hapus» (1280 ID): P1, P3, P4, P5 red; P2, P6 and P7 have no plant. Red first on c5ab6cbe: audit/79/tangkapan/c5ab6cbe/e2a-walk-merah-kata/.
4. Limits: P7 is reached from a state an older build left (IN_REVIEW, the author's check run, an ERROR open); a package marked through this build goes stale first. The seal's and the publication's new
   codes are not shown refusing on any page or probe line (accepted by Sharon as an observation, pinned by E2A-D03). The container restarted during the run: the 9-probe and the ID walk were kept, the EN walk and the plant were re-run on the same app and build.
