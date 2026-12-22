# The participant who is not allowed to continue, when nobody acts

Walked on main `b6a7f2a90`, 22 Dec, synthetic world, Indonesian, 1280. Scripts `audit/perjalanan/pdtutup.mjs` then `pdsesudah.mjs`; fixtures `s3b-pd-tutup` (the S3b class, its assignment closing in minutes) and `keluar-pd`. The instrument has no time limit, so the sitting's deadline and the assignment's close are one moment (09:33:51 UTC). Database beside the screen in `walk.jsonl`.

| Question | Seen |
|---|---|
| Another device, the first still signed in, no session ended | The same refusal. The first device goes on and saves its answer |
| At the deadline | 09:35 scheduled run: sitting `EXPIRED` (`DEADLINE`), not scored (120 s grace). 09:40 run: `FINALIZED` |
| Is the saved work scored | Yes: the two saved answers, mastery 0.25, one `assessment_results` row, no official result |
| Participant reads | Belajar: «Selesai · Belum lulus», «Waktu habis. Jawaban yang sudah tersimpan sudah dinilai.»; Hasil: «Belum lulus.» with the two conditions; certificate: not yet |
| Counts as an attempt | Yes: «Kesempatan ke-1», attempt limit 1 |
| Start again | No button to start |
| Facilitator record (`/pengembangan`) | Before the close «Sedang dikerjakan»; after: Uji Penguasaan «Sudah dikumpulkan», Hasil «—», Selesai «Ya» |
| Teacher `/siapa` | «Sudah mengumpulkan · 1» |

**Not seen:** what the participant's screen reads at the deadline and between the two scheduled runs: the screen left open had gone to the idle lock (PIN) by then, and so had the other pages of that session.
