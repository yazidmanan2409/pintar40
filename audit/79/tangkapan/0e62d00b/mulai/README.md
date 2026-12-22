# «Mulai» walk, candidate 0e62d00b (PR #152, not frozen), Z-UX, 22 Dec

Browser with JavaScript, synthetic world plus `fiksasi/mulai-kelas.sql`. Each refused press is made at 1280 and the
refusal page re-drawn in ID and EN at 1280, 390 and 320. Script: `audit/perjalanan/mulai.mjs`.

| Case | State changed under the drawn «Mulai» | What the press drew | Run |
|---|---|---|---|
| C1 | schedule moved to tomorrow (`ubah_jadwal_penugasan`) | named: «not open now» | larian-1 |
| C1 reload | reopened, then the refusal page reloaded | «There is no assessment to start here», although a direct visit draws «Mulai» | larian-1 |
| C2 | the same assessment passed elsewhere | «already passed» | larian-1 |
| C2b | failed elsewhere (one attempt) | the result page | larian-2 |
| C3 | started in a second tab | the open sitting continues; one sitting | larian-1 |
| C4, C4b | account suspended | **the error page** | larian-1, larian-2 |
| C5 | enrolment ended | neutral line | larian-1 |
| C6 | assignment ended | neutral line; «Kembali ke Belajar» works | larian-1 |
| C11 | material withdrawn | named: «material withdrawn» | larian-1 |
| C7 | quick assessment sat elsewhere | named: «all attempts used» | larian-3 |
| C8 | quick assessment closed, never sat (`closes_at` set to now) | neutral line; way back works | larian-2 |
| C9 | posted id that does not exist, and another school's | neutral line, identical; a direct visit stays «not found» | larian-2 |
| C10 | a teacher opens the learners' addresses with the flag | neutral line, identical, no second line | larian-2 |

No new sitting in any refused case; no sideways scroll. A case that is missing from a run, or marked GAGAL-SKRIP in
its record, failed on a mistake of the walk script and was walked again in a later run.

## C4d, not part of «Mulai» (larian-5)

A learner mid-sitting signs out every device from a second browser (the product's button on `/akun`), then presses
«Simpan jawaban ini» in the first. The first says «Sedang luring. Jawaban Anda disimpan dan dikirim saat tersambung
lagi.» although the network is fine; the answer is held in the browser (1 entry) and none reaches the database. A
reload goes to sign-in. After signing in again, the Uji Penguasaan waits for the teacher's permission. Not walked:
whether the held answer is sent once the teacher permits.
