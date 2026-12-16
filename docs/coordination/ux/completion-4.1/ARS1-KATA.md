# ARS1-KATA · S1-r1 (Studio) words addendum

Daisy, 16 Dec 2026. Written from `main` e9df266c. Staff register («Anda»; never «kamu»). Words only; screens wait for a frozen sha and Z-UX's walk. Expected text: `alat/ars1-harapan.json` (8 keys, ID and EN). Red first on e9df266c: 0 SAMA, 3 BEDA, 5 BELUM. Banned-word scan (20 rules) 0 hits on the 8 rows. `studio.` keys are outside the INTERNAL_WORDS guard but none of its words is used.

## 1 · L-84, «Terima» on a drafted question gives no line
Today `kalimatKodeC1` returns nothing for `AI_DITERIMA` (`src/lib/soal-layar.ts:107`); the kept draft is said only by its chip. One new key, drawn by the result line (`BarisHasil`, `role="status"`) at that question's card:

| key | ID | EN |
|---|---|---|
| `studio.ai.diterima_baris` | Soal {i} diterima. | Question {i} accepted. |

- **No «✓» in the text.** `BarisHasil` already opens a success line with ✓ (its own header says so); a ✓ in the key would show twice. (My earlier note of the line carried the ✓: corrected.)
- `{i}` is the question's position in its lesson, the same number `studio.soal.posisi` («Soal {i} dari {n}») shows. The unit passes it.
- Focus already moves to the card (`FokusJudul`) after a success; the line is announced by its role. Z-UX to confirm the reader says it once, not twice.
- `AI_DIHAPUS` already has its line (`studio.ai.dihapus`, «Draf dihapus.»); unchanged.

## 2 · The key-correction page (`/studio/tinjau/kunci/[koreksi]`): carried from ARG-KATA §4 (G3c), still on main
Main still says «sesi» for a sitting (ID) and «1 sittings» (EN). Both are Studio's, so S1 takes them. Where they are drawn (Z-UX, 16 Dec): the kunci page carries `.dampak`, `.konfirmasi.tanya` (pending only) and `.selesai` (confirmed only); **`.dampak.terbuka` is drawn by `SoalKerja.tsx:341` in the key-correction request panel on `/studio/paket/[course]`, only while a sitting is still open** (not on the kunci page, as I first wrote). Rows in the harapan:
- **«sesi» → «pengerjaan»:** `studio.kunci.dampak`, `.dampak.terbuka`, `.konfirmasi.tanya` (a session is a sign-in).
- **EN at n = 1:** `.satu` forms for `studio.kunci.dampak`, `.dampak.terbuka`, `.konfirmasi.tanya`, `studio.kunci.selesai` (the page picks by the count, as `studio.kunci.selesai.kelas_mulai.satu`/`.banyak` do; the unit adds the `HleEvent` entries).
- **One change to ARG-KATA's table:** `studio.kunci.dampak` no longer carries «at {k} schools». That needed four forms (n and k each at 1). It now reads «… Jumlah sekolah: {k}.» / «… Schools: {k}.», so only n changes the form. Same facts, one set fewer.
- `studio.kunci.dampak.bila` (a list of four counts) stays as is; it is read on the screen. `config.koreksi_kunci.pemberitahuan` is on `/konfigurasi`, so S2a's, not S1's.

## 3 · Missing locale in Studio: none left on main
Every Studio page and component reads its reader's language (`kataStudio(locale)` or `t(..., { locale })`). One dead export remains: `s` in `src/app/studio/_lib.ts:20` (Indonesian only, imported by no Studio file). Remove or keep for the unit to decide; it must not be used again. The three known omissions are outside S1: `src/app/konfigurasi/page.tsx:88` and `:166` and `src/app/evaluasi/page.tsx:8` (S2a, see `S2A-KOREKSI-BAHASA.md`).

## 4 · Other Studio words findings I hold
- **Carry 17:** typed `/studio/pratinjau/<lesson>` without `?kanonik=1` shows an empty-looking owner page («Belum ada paket di sini.»). Use the refusal page's existing line; **no new key**.
- **Carry 16** (transfer-request form) is `/konfigurasi`, not Studio.
- Nothing else open for the nine Studio pages from my earlier walks; E4d/E4e passed.

## 5 · Refusal lines the Studio forms need on the F1 foundation
No new key is owed until the plan names the field for each code. What exists and can be drawn by its field as written: `studio.soal.v.kunci`, `.pertanyaan_kosong`, `.pilihan_kosong`, `.alasan_kosong`, `.pilihan_kurang` (question form); `galat.definition_mix_total`, `galat.definition_safety_over` and the `studio.definisi.petunjuk.*` hints (rule form); `galat.ai_*` (draft form). Rules for any new line: names the field and the limit or the missing thing, nothing about who holds what, no «Salah» / «Gagal», same sentence ID and EN in meaning. Send me the code-to-field list and I word the missing ones within the day, words first.

## 6 · Added 16 Dec (Sharon's L-125 ruling; Bob 05:02Z). `alat/ars1-harapan.json` is now 10 keys
- **`galat.ai_data_pribadi`** (the AI draft refusal after a source that was held back). Today's line describes what matched («seems to contain a student's name or data»). New: ID «Sumber ini tidak dapat dikirim. Pernyataan hak tidak dicentang lagi. Periksa sumbernya, centang pernyataan itu lagi, lalu coba lagi.» / EN «This source could not be sent. The rights statement has been unticked. Check the source, tick the statement again, then try again.» It never echoes, names or describes what matched; it says the one fact the form did (the statement is unticked) and the next step. Same key, replaced text, so the code mapping is untouched. It replaces the EN row for this key in `ARG-KATA.md`.
- **`studio.terbitan.kode.release_move_reason_required`** (new; blank reason on a release move, a pre-check with its field known): ID «Tuliskan alasan pemindahannya.» / EN «Write the reason for the move.» No range, because the database enforces only non-empty (Second Eye's reading, 04:58Z). Drawn by the reason field. The release-move forms keep their form-level lines for every other code.

- **`studio.kunci.dampak.kosong`** (found by Second Eye, 16 Dec; the last «sesi» left): ID «Tidak ada pengerjaan selesai yang memakai soal ini. Perbaikan berlaku untuk pengerjaan berikutnya.» (the first half said «sesi», the second «pengerjaan»; now one word) / EN unchanged «No finished sitting used this question. The correction applies to the next sittings.» `alat/ars1-harapan.json` is now 11 keys.

## 7 · Open, recorded for later (Bob, 16 Dec 09:25Z): carry item 19
**Real-failure path: the line promises a code that is not shown.** On a real database failure of the report close, `galat.action_failed` («…sampaikan kode rujukan berikut…») is drawn with no reference code. Pre-existing, not introduced by S1, not in S1 (head frozen at bff1dcf4). Its own small unit, to pair with the logging inventory unit: either the close carries a reference like the key-correction actions do (no string change), or the line is drawn without the promise. Words unchanged until then.

## 8 · Found on the walk (Z-UX, 16 Dec, bff1dcf4): EN «1 results change»
`studio.kunci.dampak.bila` (drawn on the kunci page and in the request panel) reads «If the key is corrected: 1 results change · …» at a count of one. I had left the key as is («checked on the screen»); the screen shows the fault. ID is fine at any count and stays byte for byte. New EN, agreement-free at every count: «If the key is corrected: results that change: {a} · target decisions that change: {b} · certificates their schools will review: {c} · new certificates that can be issued: {d}.» The harapan is 11 keys with it.
