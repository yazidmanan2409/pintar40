# AR-C rows 5, 5b, 5c: the recapture for Daisy, on ar79/ar-c 0be7d015 (Bob 01:39Z / 01:53Z)

Local, no CI. Evidence for Daisy's judgement, not the freeze walk. ID, 390 and 320. Harness
`audit/perjalanan/arc-layar-daisy.mjs` (claude/audit-79-world 05f0a376); each state on a fresh world (`audit/dunia`,
loaded locally into the stack, never committed to a code branch). Screens and `langkah.json` (the page words) per folder.

## The full local run on 0be7d015 (a clean worktree, no untracked files), in two complete runs
The first full run (01:56Z) was VOID: the container restarted during plants. Re-run as two complete `preflight.sh --langkah`
runs, each with its own verdict (summaries in `preflight/`):
- **A** plants, redcase: 02:15:50–03:04:25Z, **RUN GREEN**: plants 195/195 proved their gate; redcase PASS (2487 s).
- **B** lint, typecheck, build-identity, suite: 03:05:04–03:23:10Z, **RUN GREEN**: suite 1,597 passed, 0 failed, 1
  justified skip (F01-R04, CI-only), 1,598 rows classed, 0 FAIL, 0 INFRA.

## The states (03:24–03:4xZ)
| Folder | State | Pages |
|---|---|---|
| dimas-campur-390, -320 | fixture j3-pemetaan-campur: Dimas, Pemetaan Awal 1 of 3, certifying «Lulus.» (R5-C: no Pemetaan Awal block; map.kosong) | 01 chapter, 02 /peta |
| sinta-belum-390, -320 | the world as loaded: Sinta, certifying «Belum lulus.» (R5-B) | 02 /peta |
| sinta-ulang-390, -320 | fixture w7a: her retake approved, begun and open (R5-B) | 02 /peta |
| sinta-disisihkan-390, -320 | fixture j3-disisihkan: her certifying sitting set aside by an integrity review: row 5b TIDAK_DIHITUNG («Tidak dapat dihitung») | 01 result, 02 home, 03 «Apa berikutnya», 04 Hasil Belajar |
| putri-tanpa-resmi-390, -320 | fixture j3-tanpa-resmi: a PREVIEW sitting in a school that is not synthetic: row 5b TANPA_HASIL_RESMI («Tidak ada hasil resmi») | 01 result, 02 home, 03 «Apa berikutnya», 04 Hasil Belajar |
| atur-5c-390, -320 | the teacher's «Atur» for Galih: W2 untimed with a close (w9-tanpa-batas-tutup): «Tanpa batas waktu · jadwal ditutup 31 Mei 2027, 10.3x WIB»; W3 untimed, no close (w9-tanpa-batas): «Tanpa batas waktu»; neither shows «Tambah waktu» (row 5c) | 01 W2, 02 W3 |

Labels: «bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)» plus each fixture's own (LABEL.txt per folder).
