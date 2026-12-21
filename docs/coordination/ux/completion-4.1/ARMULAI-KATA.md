# Words: a stale «Mulai» is refused by name (Daisy, 22 Dec 2026) · v2, the neutral line waits for Sharon

Sources: Sharon's `MULAI-REFUSAL-UNIT-SPEC.md` at 40ba68fd3 (verdict at 7a580dd5d); the coordinator's rulings of 21 Dec 23:19Z (no wider than «Mulai»). Its own unit, after S3b and before closure. Check: `alat/armulai-harapan.json` (5 keys, all new).

## 1. The page
`HalamanPenolakan` as it exists: the reason is the heading; `tolak.arti` stays the second line, **unchanged** (it is the shared page's last line, drawn on dozens of routes); the back button is unchanged.

## 2. Reasons and headings
| Reason from `may_start_assessment` | Key | ID | EN | New? |
|---|---|---|---|---|
| `ATTEMPT_LIMIT_REACHED`, Uji Penguasaan | `siklus.habis.belum_judul` | Uji Penguasaan ini belum dapat dikerjakan lagi | This Mastery Check can't be taken again yet | reused |
| `ATTEMPT_LIMIT_REACHED`, any other assessment | `mulai.tolak.kesempatan_habis` | Kesempatan untuk asesmen ini sudah terpakai semua. | All attempts for this assessment have been used. | new |
| `OUTSIDE_WINDOW`, `ASSIGNMENT_CLOSED`, `ASSIGNMENT_DRAFT`, `ASSIGNMENT_SCHEDULED` | `mulai.tolak.jadwal` | Asesmen ini tidak sedang dibuka. | This assessment is not open now. | new |
| `PRE_TEST_NOT_FINALIZED` | `cycle.locked_until_pretest` | Terbuka setelah Pemetaan Awal selesai. | Opens once the Initial Mapping is finished. | reused |
| `NO_ACTIVE_ENROLMENT`, `NO_ACTIVE_MEMBERSHIP` | `mulai.tolak.tidak_terdaftar` | Keikutsertaan dalam asesmen ini sudah berakhir. | Participation in this assessment has ended. | new |
| `RELEASE_WITHDRAWN` | `mulai.tolak.materi_ditarik` | Materi ini sudah ditarik, jadi asesmen ini tidak dapat dimulai. | This material has been withdrawn, so this assessment can't be started. | new |
| `PASSED_IN_FORCE`; maintenance codes | their existing words | unchanged | unchanged | unchanged |
| `PERSON_SUSPENDED`, `NO_PERSON`, `UNKNOWN_ASSIGNMENT`, any reason added later | `mulai.tolak.lain` (proposed; the spec today says `auth.not_yet`) | Asesmen ini tidak dapat dimulai sekarang. | This assessment can't be started now. | new, pending Sharon |

If the assessment's mode is not at hand where the refusal is said, `mulai.tolak.kesempatan_habis` is true for every mode and may be used for all.

Refusals that are not `may_start_assessment`'s (the database answers ok there) stay on the error page and are recorded for after 4.1 (Sharon's spec, «Stated limit»).

## 3. Audiences
No new heading addresses anybody or holds «murid», «guru» or «kelas», so each is one text for the primary school, the secondary school, the participant and the staff persona. The participant form of `tolak.arti` stays in the post-4.1 «PD participant wording» unit.

## 4. Not in this unit: goes to S4 (owner: Daisy)
On a primary-school learner's refusal page the heading can say «Gurumu…» while the second line says «guru Anda» (K1 rule 1). See `S4-KATA-CATATAN.md`.
