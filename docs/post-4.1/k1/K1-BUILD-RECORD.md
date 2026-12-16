# K1-r5 · build record (code on `ar79/k1-stage`)

## The learner-key digest (Sharon's condition: a non-SD learner's words are byte-identical to main after H1)
Method: for every key of the copy table (`allKeys()`, 4344) and both locales, the text of `t(key, persona, { locale })` with NO stage, sorted, one SHA-256 per persona; run on `origin/main` `86acf88b` (a clean worktree) and on `ar79/k1-stage`.

| persona | rows | main `86acf88b` | `ar79/k1-stage` |
|---|---|---|---|
| learner | 8688 | `9de45c5b3803af2ec3335ffe2da6b47a6491437ac63b804e34a784533bdcae1b` | `9de45c5b3803af2ec3335ffe2da6b47a6491437ac63b804e34a784533bdcae1b` |
| educator | 8688 | `8e15631487e751bb96957e0ac727ac33c7d9914d06637af2ea97e2a1b824971a` | `8e15631487e751bb96957e0ac727ac33c7d9914d06637af2ea97e2a1b824971a` |
| staff | 8688 | `8e15631487e751bb96957e0ac727ac33c7d9914d06637af2ea97e2a1b824971a` | `8e15631487e751bb96957e0ac727ac33c7d9914d06637af2ea97e2a1b824971a` |
| public | 8688 | `9de45c5b3803af2ec3335ffe2da6b47a6491437ac63b804e34a784533bdcae1b` | `9de45c5b3803af2ec3335ffe2da6b47a6491437ac63b804e34a784533bdcae1b` |

Equal in all four. (Method note: `renderAll()` is not the right instrument here: on K1 it tags the already-shipped stage rows with their stage, so a filter on «no stage» drops 18 rows that main lists untagged; `t()` with no stage is what a neutral learner reads.)

## What K1 wires
`src/lib/tahap-saya.ts` (`cache`, through `tahapPembelajar`, a failed read is `undefined`); the eight learner pages of Daisy's table plus `pemetaan`, `penguasaan` and `asesmen/[penugasan]` ask for it once; every learner lookup in the pages, the components (`HasilBersertifikasi`, `HasilTanpaPutusan`, `PetaBacaan`, `BlokSaran`, `SudahLulus`, `OrientasiAsesmen`, `KomposisiMurid`, `LembarUmpanBalik`, `LanjutkanDiSini`, `PermukaanAsesmen`, `BarisLanjut`, `ItemPlayer` as `tahapBelajar`, `HalamanPenolakan`) and `pengerjaan-kontrak` carries `{ locale, stage }`; the tour variant is `varianBelajar(stage === "SD" ? "sd" : null)`. Tests: K1-W01 (source, 11 plants), K1-R01 (rendered markup, red on the unwired components), K1-J01 (journey lines), K1-D01 (the stage under a seeded learner's own login, run against the local stack).

## K1-D01 (the learner-JWT run), local stack
As seeded the learner (`alpha-siswa-1`) holds TWO open memberships, the cohort «Kelas 5 — 2026/27» and the class «5A»; the reader handles both. Result: as seeded null (no primary word in «Sekolah Sintetis Alpha»); «SD …» in the name → SD; with the cohort membership ended the class's parent is read under the learner's own row security → SD; a contrary word → null; the cohort moved to a second period → null; the learner reads 0 nodes and 0 names of another school; signed out → null. Every changed row put back (checked by the test).

## Restated tests (not loosened)
`UX1-TUR-TAHAP-01` (the tour call is `varianBelajar(stage === "SD" ? "sd" : null)`, never a course stage or a literal), `DAISY-17-KIRIM-01` (the refusal page's lookup may carry `stage`), `UX1-S0-SAPAAN-01` (earlier, stage-SD tellings are not held to «Anda»; K1-G01/G02 hold them).
