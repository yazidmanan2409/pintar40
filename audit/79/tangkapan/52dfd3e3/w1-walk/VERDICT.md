# W1 family walks — PR #82 `ar79/w1-fill`

Sha walked: 52dfd3e3ba0fe5689fcc435963c42dfab4eb5ca6 (asked: af0983d8). The branch head moved to 50db5074 during the run (the package's gate says STALE for that reason alone). Product code is IDENTICAL on all three: `git diff af0983d8 50db5074` touches only `selftest/arc-lokal.test.ts` and `selftest/manifest.json`; 52dfd3e3's own test files are reverted by 7c683829. So the walk carries to 50db5074.

Verdict: NO FINDINGS.
- ar-w1 (19 pages: konfigurasi, kenaikan, konfigurasi/sertifikat, konfigurasi/staf, aktivasi, pendataan, pemeliharaan, studio, studio/bank, studio/tinjau, mengajar, mengajar/[kelas], edukator/ringkasan, pimpinan, dekan/ringkasan, belajar, belajar/hasil, lapor, lapor/saya), ID and EN at 1280/390/320: 0 red at every width; no `{placeholder}`, «undefined», «NaN», «[object», «%s» or «$&» on any page.
- j2 (learner → result → certificate print → public check /verifikasi/[token]), ID and EN at 1280/390/320: every walk reached its last screen.
- Plant (DOM, `{nama}` and «undefined» written into konfigurasi): 2 red (W1-konfigurasi, W1-kenaikan), so the leak check can go red.
- BEFORE/AFTER (main 8598a1e5 vs the W1 sha, same world, 1280, ID+EN; BANDING.txt): 52 text blocks identical, 8 differ, all explained: (a) «Peserta»/«Participants» → «Murid»/«Students» in the class report's section heading = the approved rule `peserta-di-halaman-pimpinan` (laporan.komposisi.tertahan_judul); (b) the certificate number and the public-check token (random per issue), (c) the Studio bank's question order (varies per world load).
- Not walked: the L-31 five-point walk (S4's), submitting a report; Konfigurasi/Studio EN locale findings stay code measurements.
