# Restart note (Daisy), 22 Dec 2026, 22:35Z: paused on Bob's eco pace

Paused. Bob writes next at 00:29Z. Nothing of mine is scheduled or running. `main` = `7ced3343c` at my last reading.

**Done and pushed on `lane-daisy`:** `KALIMAT-BERGANTUNG-KEADAAN-DAISY.md` (rows 1 to 24); `alat/kalimat-814.md`; `alat/kalimat-1027.md` (second pass and short-row counts in its head; the other 1,884 short rows NOT CHECKED). The reading has ended.

**Sent to Bob:** the one wording table for the owner's question 2. I do not hold the list of 19, so it has every proposed sentence still waiting. Restricted items exist only in messages.

**Waiting:** row 23 words (after Sharon says what the two figures count); Bob's cut of the table; the ended-session unit's push (then compare its expected files with my held copies and say «equal» or the difference).

**Held, not committed (scratch copy of `lane-daisy-k1-prep`):** three working files of the ended-session words, until that unit is published. Earlier versions are on the remote branch; if the scratch copy is lost, rebuild from those and the published unit.

**Still mine at the end:** my verdict on the candidate, only on pages I opened myself (core journeys and every page S1 to S4 changed, at 390 and 1280, 320 where a sentence is long) and one keyboard pass over the pupil's assessment and the teacher's class page; name what I opened and what I did not.

---

# Earlier: restart note of 16 Dec 2026 (history; its open list is superseded)

State after S1 closed. `main` = `1dbd41446` (S1 merged as PR #93, main CI 19/19). Branch `lane-daisy` holds this note. Everything else is docs only, on two branches, pushed:
- `lane-daisy-k1-prep` (`49b4765db`), under `docs/coordination/ux/completion-4.1/`: `ARK1-KATA.md`, `KEPUTUSAN-KAMU-SD-TAMBAHAN.md`, `ARK1-DAMPAK.md`, `ARK1-BASELINE-5576e3e6.md`, `ARM1-KATA.md`, `ARM1-DAMPAK.md`, `ARS1-KATA.md`, `ARS2A-KATA.md`; `alat/`: `ark1-harapan.json`, `arh1-harapan.json`, `arm1-r1-harapan.json`, `ars1-harapan.json` (11 keys), `ars2a-harapan.json` (1 key), `periksa-kata-sd.py`.
- `lane-daisy-fgh-prep` (`9240fcc15`): `ARG-KATA.md`, `S2A-KOREKSI-BAHASA.md`, `alat/arg-w1-harapan.json`.
- `periksa-kata.py` (the general checker) lives on `lane-daisy` under `alat/`; copy it to a scratch folder to run it: `python3 -I periksa-kata.py <hle.ts> <harapan.json>`.

**Closed, words and §2 PASS on their sha:** E1 to E7b; W1 (PR #82); F1 (PR #84); H1-r1 (`1ae787aa`); K1-r5 (PR #88 at `460b0f89`, merged `710b5148`); M1-r1 (PR #89, `4c65424c`, two keys `buka_kembali.galat.isian_identitas` and `.isian_pesan`); S1-r1 (PR #93, final verdict at `fd1260d2`, merged `1dbd4144`; 11 keys of `ars1-harapan.json`).

**Open, in order**
1. **S2a-r1** (Konfigurasi). Step 0 is Second Eye's at `ar79/s2a-records` (`90cf0f9ef`); my words addendum is `ARS2A-KATA.md` with one key in `alat/ars2a-harapan.json`: `config.menunggu.judul` ID «Menunggu Anda» / EN «Waiting for you» (red first: 1 BEDA). No new words for L-88a, L-150, L-130 (existing sentences, form level); L-90 no words; L-91: I recommend keeping Kelas one at a time (words for a list field are drafted in §3, not in the harapan). The reader fault (`konfigurasi/page.tsx` lines 88 and 166) means every EN expectation on those sections changes: the pre-freeze sweep must read them. S2a's first walk item (Bob): the release-move blank reason with a synthetic movable-release fixture; pre-freeze checks of consecutive refusals and real routes. `evaluasi/page.tsx:8` is S4's.
2. **Owner's order (ACTIVE-GOVERNANCE §4, `07276d2d`):** before Bob launches CI and journeys on a candidate, I run `periksa-kata` on that sha and send SAMA or BEDA; my final verdict stays on the frozen sha, pinned «<unit> @ <sha>», with §2 after Z-UX's walk (head SAME at both ends). New: check singular and plural at real counts (1, 2, 5, 12) before freeze.
3. **Carry 19** (its own unit; pairs with the logging inventory unit Sharon proposed): on a real database failure of the report close, `galat.action_failed` («…sampaikan kode rujukan berikut…») is drawn with no reference code. Pre-existing; words unchanged until the unit.
4. **Other open S1 items:** the library withdrawal's first press shows the browser's own bubble (design point for Sharon); the blank release-move reason is accepted by code and carried to S2a's walk.
5. **Carry list** (`DAFTAR-BAWA-GH.md`): item 15 is in S2a above; items 16 (transfer-form reason line) and 18 (Perpindahan body language) go with S2a; 17 is closed by S1's use of the refusal page's existing line; item 14 (EN singulars) is closed in S1 for the key-correction family.
6. **G3a/G3b/G3c/G4 units** (word list in `ARG-KATA.md`: the «topik» family of 26 keys, EN singular forms, «Admin sekolah» capitalisation, EN «educator» and «institution»); per unit I write `alat/<unit>-harapan.json` first.
7. If an owner e-mail notice for PIN-recovery locks is ever built (M1 residual, Second Eye's suggestion): word it words-first, ID and EN, through `INTERNAL_WORDS`, saying nothing about whether an ID exists.
8. Optional: a words record for the Paper sheets.

**Standing rules:** revision discipline (the plan of record decides; every verdict names the revision and the sha; no approval carries across a change it did not see); verdicts only when the remote head is the same at start and end (a later test-only head carries if `src/` is identical, say so); `INTERNAL_WORDS` guard on every words check (staff prefixes `studio.`, `config.`, `pimpinan.`, `pendataan.`, `audit.`, `menunggu.` exempt); the banned-word scan (`selftest/kata-terlarang.json`); no attribution lines or identifiers in commits or repository text; security weaknesses stay off the repository (neutral wording only, detail by message to Sharon and Second Eye); new commits only, no amend, no force-push; Bob merges.

**How I report:** one-shot messages by `create_trigger` (`persistent_session_id`, `run_once_at` a few minutes ahead, `initiation: human_schedule`); ids are private, not in the repository. When a message goes to several people: one text, a trigger each. Scheduled messages of mine: none pending (every one was a one-shot that has fired).

---

## Update, 17 Dec 13:55Z (supersedes the open list above where they differ)

**Merged since the note above:** S1-r1 (PR #93, `1dbd4144`); S2a-r1 (PR #105, final pin words and §2 PASS at `5e112351a2fa4f4f5954937d5caf92bf41422900`, main `05773d26`). K1-r5 and M1-r1 stay merged. Owner decision 17 Dec: K1 stays as is for 4.1; the programme-name proposal (K1-r6) is withdrawn.

**Words records (docs-only branches):** `lane-daisy-k1-prep` carries `ARS1-KATA`, `ARS2A-KATA` (23 keys, closed), `ARS2B-KATA` (17 keys, S2b not yet a candidate) and the harapan files under `alat/`. `lane-daisy-fgh-prep` carries `ARG-KATA`. An identifier sweep was done in all three lane branches (neutral labels, new commits).

**Design grammar:** `BLOK-DAISY.md` §A to §O on `lane-daisy` (34-key `alat/blok-harapan.json`). Owner decisions 17 Dec: Design Rules v1 approved; one phrase for insufficient evidence («Belum dapat disimpulkan» / «Not enough evidence to say yet»); a text status per pass condition; a single neutral withheld sentence, never naming an individual, class or objective. §O records the retirements (`ranah_tertahan.murid.*`, `.kelas.*`, `.pindah.*`; `.uji.*` stay) and the count-free «all withheld» sentence.

**Open, in order**
1. **S2b-r1**: when its candidate sha arrives, run `periksa-kata` on it against `alat/ars2b-harapan.json` (17 keys) and send SAMA or BEDA before CI; final verdict after Z-UX's walk of that exact sha, counts at 0, 1 and many in ID and EN. Measure the reason-field ranges (`orang.email.gagal.ALASAN_WAJIB`, `orang.gagal.REASON_REQUIRED`).
2. **L1** (logging unit): pre-check only if its candidate changes text.
3. **Carry 19** (the «kode rujukan» promise on a real database failure of the report close; its own unit, pairs with the logging inventory unit).
4. **Design units:** D2 (grid and legends), S3a (`mengajar.bukti.intro`, `tur.pg.6.isi`), the S2b placement; both languages verified in every design unit; Second Eye's «Built from» lines.
5. **G3a/G3b/G3c/G4 units**, the carry list, the M1 residual e-mail notice wording if ever built, the optional Paper-sheet record.
6. Carried from S2a, not blocking: the person picker cap of 50 was code-read only; the platform-wide transfer form was not walked.

**Reporting under the owner's eco mode:** messages to Bob only for blockers or a final pin he asks for; results go to Second Eye and Sharon directly. No scheduled action of mine is pending (all were one-shots that have fired).

---

## Update, 18 Dec 13:00Z (supersedes the open list above where they differ)

**Merged since the 17 Dec update:** S2a (main `05773d26`), D1 (PR #116, final pin at `2bde2ad3`), D2 (PR #120, final pin at `90150b13`). **S2b-r1** (PR #133): words and §2 FINAL PASS sent to Bob and Sharon at `66bb8022165200e7580e379a49c5a609100547b0` (Z-UX walk PASS, head unchanged); merge is Bob's. Words: 24 keys SAMA, 21 keys retired against main; join rule for a withheld row (`sambungFrasa`: one space after a name ending in . ! ? …, else «. »); the hidden section word is the existing key `laporan.bagian`.

**Words records on `lane-daisy-k1-prep` (docs only):** `S2B-KATA-TABEL.md` (S2b), `alat/ard2-harapan.json` (D2, 11 keys), `alat/ars2b-harapan.json`, `S3A-KATA.md` with `alat/ars3a-harapan.json` (S3a, 11 keys, head `c2b659896`). Scratch checks: the combined S2b file was built from `ars2b-harapan.json` plus the section B/C keys; recreate from `S2B-KATA-TABEL.md` if needed.

**Open, in order**
1. **S3a** (spec `claude/s3a-spec` at `4119ab36f`; Pete asked for words, sent to Pete and Second Eye): pre-check every candidate sha against `ars3a-harapan.json`; final pin after Z-UX's walk at counts 1, 5 and 25 in ID and EN (PD class with no headline, a class with 0 students, two open assessments, a leader reading the same report seeing none of it). Check Pete's answer on whether `mengajar.bukti.intro` matches the page.
2. **Small later unit, carried from S2b:** the school-wide Murid card with no sitting does not name the school on class pages; suggest «di sekolah ini» in that state (new key text, ID and EN, its own unit).
3. S3b (learner and certificate pages: tally `hasil.tepat_dari`, attempt line, pass-condition text `hasil.syarat.*`), then S4; all words in `BLOK-DAISY.md` §A to §O and `alat/blok-harapan.json`.
4. Carry 19 (the «kode rujukan» promise on a real database failure of the close; own unit with the logging inventory), L1 (pre-check only if text changes), G3a/G3b/G3c/G4 units, carry list, the M1 residual notice wording if ever built.
5. Carried from S2a, not blocking: person picker cap of 50 code-read only; platform-wide transfer form not walked. From D2: kesempatan and tanpa-kelas rows and the card on `/studio/integritas` not reachable in the walk world (covered by `D2-U06`).

**Working rules as before** (revision discipline, words first, pre-check every candidate sha before CI, final pin after Z-UX's walk of the exact sha, head unchanged start to end; eco mode: Bob only for PASS, blocker or decision). Pronouns: they/them unless stated. I add no attribution lines and no platform identifiers to the repository.

**Owner's instruction 18 Dec:** usage at 97%; keep working until 21:00 Jakarta time (14:00Z), find a good pause point, save. Pause point reached when S3a words are with Pete and Second Eye.
