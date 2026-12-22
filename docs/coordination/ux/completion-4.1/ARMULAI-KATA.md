# Words: a stale «Mulai» is refused by name (Daisy, 22 Dec 2026) · FINAL (agreed with Sharon; spec of record at 48695747e)

Sources: Sharon's `MULAI-REFUSAL-UNIT-SPEC.md` at 40ba68fd3 (verdict at 7a580dd5d); the coordinator's rulings of 21 Dec 23:19Z (no wider than «Mulai»). Its own unit, after S3b and before closure. Check: `alat/armulai-harapan.json` (5 keys, all new).

## 1. The page
`HalamanPenolakan` as it exists: the reason is the heading; `tolak.arti` stays the second line, **unchanged** (it is the shared page's last line, drawn on dozens of routes); the back button is unchanged.

## 2. Reasons and headings
| Reason from `may_start_assessment` | Key | ID | EN | New? |
|---|---|---|---|---|
| `ATTEMPT_LIMIT_REACHED`, every assessment | `mulai.tolak.kesempatan_habis` | Kesempatan untuk asesmen ini sudah terpakai semua. | All attempts for this assessment have been used. | new |
| `OUTSIDE_WINDOW`, `ASSIGNMENT_CLOSED`, `ASSIGNMENT_SCHEDULED` | `mulai.tolak.jadwal` | Asesmen ini tidak sedang dibuka. | This assessment is not open now. | new |
| `PRE_TEST_NOT_FINALIZED` | `cycle.locked_until_pretest` | Terbuka setelah Pemetaan Awal selesai. | Opens once the Initial Mapping is finished. | reused |
| `NO_ACTIVE_ENROLMENT`, `NO_ACTIVE_MEMBERSHIP` | `mulai.tolak.tidak_terdaftar` | Keikutsertaan dalam asesmen ini sudah berakhir. | Participation in this assessment has ended. | new |
| `RELEASE_WITHDRAWN` | `mulai.tolak.materi_ditarik` | Materi ini sudah ditarik, jadi asesmen ini tidak dapat dimulai. | This material has been withdrawn, so this assessment can't be started. | new |
| `PASSED_IN_FORCE`; maintenance codes | their existing words | unchanged | unchanged | unchanged |
| `PERSON_SUSPENDED`, `NO_PERSON`, `UNKNOWN_ASSIGNMENT`, `ASSIGNMENT_DRAFT`, any reason added later | `mulai.tolak.lain` (the default line of this screen) | Tidak ada asesmen yang dapat dimulai di sini. | There is no assessment to start here. | new |

The mode is not known where the refusal is said, so one attempt line serves every assessment; `siklus.habis.belum_judul` is not used here.

Refusals that are not `may_start_assessment`'s (the database answers ok there) stay on the error page and are recorded for after 4.1 (Sharon's spec, «Stated limit»).

## 3. Audiences
No new heading addresses anybody or holds «murid», «guru» or «kelas», so each is one text for the primary school, the secondary school, the participant and the staff persona. The participant form of `tolak.arti` stays in the post-4.1 «PD participant wording» unit.

## 4. Not in this unit: goes to S4 (owner: Daisy)
On a primary-school learner's refusal page the heading can say «Gurumu…» while the second line says «guru Anda» (K1 rule 1). See `S4-KATA-CATATAN.md`.

## 5. AGREED (22 Dec, spec 07503f653): the one neutral answer for a reader who may not be told why
The coordinator's question, after the builder found that some reasons would tell a stranger the assessment exists.

- **Text of `mulai.tolak.lain` changes** (one text for every register, no SD row): ID «Tidak ada asesmen yang dapat dimulai di sini.» | EN «There is no assessment to start here.» The agreed text said «sekarang» (a later start is not true for a withdrawn, ended or unknown assessment) and «Asesmen ini» (asserts there is one).
- **Way back:** «Kembali ke Belajar» (`tolak.kembali`, `/belajar`) for every reader, never a chapter route.
- **No second line for anyone** on the neutral answer: it is then identical for every reader and every assessment.
- **Named headings:** `tolak.arti` is not drawn for a participant (`tolak.arti` itself unchanged; its participant wording stays post-4.1). The participant switch may follow the assessment's class only where the reader is already entitled to the named reason, never on the neutral answer.

`alat/armulai-harapan.json` holds the new text. It replaces the §2 text of `mulai.tolak.lain`.

## 6. Spec 07503f653, version 3 (22 Dec)
- A reason is named only where the learner's own reads already show the assignment is theirs; every other refused press reads `mulai.tolak.lain`.
- `PRE_TEST_NOT_FINALIZED` has no named line: no product route reaches it, so the reused key `cycle.locked_until_pretest` is not drawn by this unit.
- Second line: none for anyone on the neutral answer; none for a participant on a named line; otherwise `tolak.arti` as today. `tolak.arti` has no primary-school row and this unit adds none (coordinator, 21 Dec 23:19Z); Sharon corrected the spec at 150c665bd: named lines keep `tolak.arti` as today, no new row.
