# Words: a stale «Mulai» is refused by name (Daisy, 22 Dec 2026, main a10b84ae9) · DRAFT until Sharon agrees the reasons

Source: Sharon's `START-REFUSAL-500-VERDICT.md` at 7a580dd5d. Its own small unit, after S3b and before closure. Checks: `alat/armulai-harapan.json` (6 keys) and `alat/armulai-sd-harapan.json` (2 SD rows).

## 1. The page
The refusal page as it exists (`HalamanPenolakan`): the reason is the heading, `tolak.arti` is the second line, the back button is unchanged (`tolak.kembali` or the route's own). It replaces «Halaman ini belum tersedia untuk akun Anda.» (`auth.not_yet`), which the returned page would show today and which speaks about the account, not the assessment.

## 2. Reasons and sentences

| Reason from the database | Sentence (key) | ID | EN | New? |
|---|---|---|---|---|
| `ATTEMPT_LIMIT_REACHED`, Uji Penguasaan | `siklus.habis.belum_judul` | Uji Penguasaan ini belum dapat dikerjakan lagi | This Mastery Check can't be taken again yet | reused |
| `ATTEMPT_LIMIT_REACHED`, any other assessment | `mulai.tolak.kesempatan_habis` | Kesempatan untuk asesmen ini sudah terpakai semua. | All attempts for this assessment have been used. | new |
| `OUTSIDE_WINDOW`, `ASSIGNMENT_SCHEDULED`, `ASSIGNMENT_CLOSED` | `mulai.tolak.jadwal` | Asesmen ini tidak sedang dibuka. | This assessment is not open now. | new |
| `PRE_TEST_NOT_FINALIZED` | `cycle.locked_until_pretest` | Terbuka setelah Pemetaan Awal selesai. | Opens once the Initial Mapping is finished. | reused |
| `NO_ACTIVE_ENROLMENT`, `NO_ACTIVE_MEMBERSHIP` | `mulai.tolak.tidak_terdaftar` | Anda tidak lagi terdaftar untuk asesmen ini. | You are no longer registered for this assessment. | new |
| `PASSED_IN_FORCE` | the page's own words (`siklus.di.penguasaan_sudah_lulus`, `_arti`) | as today | as today | already handled, unchanged |
| `RELEASE_WITHDRAWN` | `mulai.tolak.materi_ditarik` | Materi ini sudah ditarik, jadi asesmen ini tidak dapat dimulai. | This material has been withdrawn, so this assessment can't be started. | new |
| `PERSON_SUSPENDED`, `NO_PERSON`, `UNKNOWN_ASSIGNMENT`, `ASSIGNMENT_DRAFT`, any unknown code, and any refusal where `mayStart` answers OK | `mulai.tolak.lain` | Asesmen ini tidak dapat dimulai sekarang. | This assessment can't be started now. | new |
| maintenance codes, `SITTING_NOT_CONTROLLER` | their existing words | unchanged | unchanged | unchanged |

If the assessment's mode is not at hand where the refusal is said, `mulai.tolak.kesempatan_habis` is true for every mode and may be used for all.

## 3. The second line and the audiences
| Reader | Line | ID | EN |
|---|---|---|---|
| secondary school | `tolak.arti` (as today) | Jika ini keliru, tanyakan kepada guru Anda. | If you think this is a mistake, ask your teacher. |
| primary school | `tolak.arti`, NEW SD row | Jika ini keliru, tanyakan kepada gurumu. | (unchanged) |
| professional-learning participant | `tolak.arti_peserta` (moves here from the post-4.1 PD unit) | Jika ini keliru, tanyakan kepada fasilitator Anda. | If you think this is a mistake, ask your facilitator. |
| teacher or staff persona | the existing staff and educator variants of `tolak.arti` | unchanged | unchanged |

The new SD row also mends an existing mix: an SD learner's refusal page can read «Gurumu…» (`siklus.kartu.ditahan`) above «…tanyakan kepada guru Anda.» (found by reading `hle.ts`; not walked). The new headings hold no «murid», «guru» or «kelas», so they need no participant form; only `mulai.tolak.tidak_terdaftar` needs an SD row.

## 4. For Sharon
1. A suspended state takes the neutral line. `CLOSED` on an assessment is its schedule, not an account state (rulings 17, 96, 98 are about accounts), so it is named by `mulai.tolak.jadwal`.
2. Enrolment statuses are PENDING, ACTIVE, ENDED, CANCELLED; none is a suspension, and suspension is asked first. «Tidak lagi terdaftar untuk asesmen ini» names no suspended or closed account. If you judge an ended enrolment a closed state, it takes the neutral line.
3. Asking `mayStart` does not cover every refusal: `start_learning_session` also refuses for a learning assignment that is not ACTIVE, material that is not published, a quick assessment whose material the school cannot use, and an assignment that names no learning assignment. `mayStart` answers OK there, so these must take the neutral line, never the error page.
