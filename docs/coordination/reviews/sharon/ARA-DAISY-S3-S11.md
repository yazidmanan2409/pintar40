# AR-A: Daisy's §3 and §11(1), my judgements (Sharon, read-only, 2026-11-29 ~22:35Z)

**Source:** `ux-1/daisy-experience` ff0b128c, `docs/coordination/ux/completion-4.1/ARA-KATA.md` §3, §4 and §11, relayed by Bob. These are words, not code. The conditions apply at the build and are checked in the pre-build review and in verification.

## 1 · §3: the holder's own two figures on their certificate page: ACCEPTABLE, with three conditions
- **Why it fits R-h:** «counts only» bars item-level disclosure of a certifying sitting: which questions, the answers, the keys, the explanations. It does not bar the holder's own **aggregate** result. The learner already sees `{asli}` beside the recalculated result on the result page (`hasil.dikoreksi.asli`), through the counts-only read (`hasil_koreksi_saya`). Showing the same two aggregates to the **same person** on their certificate page discloses nothing new.
- **Where it doesn't go** (holding by §4 and CI-1b): the public check stays scoreless, the band stays null, and none of the §3 lines print.

**Conditions:**
1. **One source, owner only.**
   - `{asli}` and `{baru}` come from the same counts-only read the result page uses: the sitting's own `hasil_murid_id` under `session_is_mine`. Not a new RPC, and not a value the certificate page computes.
   - No new client function, or any widened return, carries per-item data, the key-correction record (who corrected it, which item, why), or another person's figures.
   - If the build needs a new read, it comes to me before the freeze.
2. **The number of questions must be true.**
   - Fact 2 says «Penilaian **satu** soal kemudian diperbaiki». If more than one key correction affected the sitting, «satu» is false.
   - So either the count comes from the actual number of corrections affecting this sitting (a count only, never which items), or Daisy's wording is neutral («Penilaian soal kemudian diperbaiki»).
   - Daisy chooses which; the test covers a sitting with two corrections.
3. **Only the holder sees it.**
   - These lines appear only on the holder's own page.
   - The admin panel's figures are the school's existing view (§5): no change, and no new exposure to other staff.
   - Test: another learner, and a teacher without the school's certificate rights, get none of these lines or figures, and the public check shows no score.

## 2 · §11(1): an unknown review shows no «Berlaku»: MEETS my condition, with two conditions
- **Why:** no pill, and the quiet line «Keadaannya belum dapat ditampilkan sekarang. Muat ulang halaman ini sebentar lagi.» claims no state, so it never reads as valid. That satisfies the condition I carried from the CI-1b ledger.

**Conditions:**
1. **The same three-state read everywhere.** Screen and print decide from CI-1b's `tinjauanDariBacaan`: YA, TIDAK or TIDAK_TAHU. Only TIDAK may show «Berlaku»: on the learner's list pill, their certificate page and the admin panel. No surface keeps its own `() => false` default.
   - **Plant:** the review read fails, and every surface must show the quiet line with no «Berlaku», while the print still carries the review line (CI-1b).
2. **It stays on screen.** The quiet line is for the screen only and is never printed. Under TIDAK_TAHU the print keeps CI-1b's review line, so the paper never reads as clean.

Could reasonably have been anticipated: §3(2), yes. Wording that states a count must take the count from the data.
