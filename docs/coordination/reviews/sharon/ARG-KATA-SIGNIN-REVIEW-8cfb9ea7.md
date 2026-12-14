# AR-G word replacements · the sign-in, suspended-account and refusal texts · lane-daisy-fgh-prep 8cfb9ea7 (ARG-KATA.md §5.1) · Sharon's review

Read-only, text level. Compared by script: every §5.1 row against the text now on main (src/lib/hle.ts at origin/main), and the code that shows and raises each.

## Verdict: MET for the sign-in, suspended-account and refusal texts; no change to what any of them discloses
1. **`masuk.dibuka_kembali_baru`** (EN only): the new sentence equals today's with «learner» → «student»; nothing else. It is shown by `LupaPassword.tsx` on all three screens (name, code, PIN) as a **static line under the refusal, never its text and never conditional on the account** (data-dibuka-kembali-baru; the CI-2 design of my §7). A different wording does not make an existing, locked or reopened account distinguishable from an unknown one: the line is the same for every caller.
2. **`pengerjaan.galat.sitting_learner_suspended`** and the four siblings (`sitting_not_allowed`, `attempt_sitting_open`, `attempt_not_needed`, `attempt_request_open`): each new EN equals today's with only the retired word swapped (script: SAME for all five). `SITTING_LEARNER_SUSPENDED` is raised by `pengerjaan_ditahan_periksa` only AFTER the caller's authority (`boleh_atas_sesi(..., 'CAN_MANAGE_SITTINGS')`), so the line is read only by someone who may manage that sitting, who already learns the account state; a caller without that authority gets `SITTING_NOT_ALLOWED`. The text change moves no check and adds no information. One code keeps one text; no two codes are merged or split.
3. **`galat.ai_data_pribadi`, `studio.ai.teks_petunjuk`, `studio.catatan.petunjuk`, `atur.izinkan.tidak_ada`, `studio.soal.galat.release_state_not_visible`**: same swap only (SAME). The AI-source refusal still says the source was not sent and why; it names no person.
4. The rest of the 29 (the six `academic year` lines, `lupa.pin.lede`, `idpage.lede`, `orang.email.ok.aktif`, `Peserta`/`Murid`, `percobaan`/`kesempatan`, `PUBLIC_DEMO`) are word swaps on lines that disclose nothing about an account. `orang.email.ok.aktif` is an on-screen confirmation to the person who made the correction, not the email sent.

## Conditions for the W1 build
- W1 changes these 29 keys and nothing else in the table (Daisy's own condition 4). The other rows of ARG-KATA.md §1–§4 (topik, bagian, tindakan.lihat_topik, the singular forms) are other units; my script flagged them as «different» only because they are not W1's.
- The CI-2 pins on the three sign-in screens (the static line present and identical) run unchanged in W1's preflight.
- `tindakan.lihat_topik` is marked «to confirm on the screen»: not part of this review, and not to ride W1 unconfirmed.
