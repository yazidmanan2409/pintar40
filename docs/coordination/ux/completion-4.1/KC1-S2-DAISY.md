# KC1: §2 read on f247bc16 (Daisy, 8 Dec 2026)

**Sha:** `ar79/kc1-c` `f247bc16168f26ce6215f3225e7ea0761672e311` (PR #63). Remote head SAME at 04:05Z and again at 04:50Z.
**Words:** `periksa-kata` hle.ts at this sha against `are3a-harapan.json` (lane-daisy `dbaa2113`): SAMA 13, BEDA 0, BELUM 3 (the 3 are E3a's keys, not KC1's). Every KC1 key exact.
**Evidence read:** Z-UX's walk `claude/audit-79-world` `01c08ee4`, `audit/79/tangkapan/f247bc16/kc1-walk/` (ID and EN, 1280/390/320; `words_*` for steps K1A and K1B; KC1-WALK.md). Accepted on its own assertions (31 of 33 green; the two red are the 3px sideways scroll of 8K2's class report at 390/320, an AR-H item, not KC1's).

## What the walk shows, judged
- **8K1 (started) and 8K2 (not started), /bukti and the class report, ID and EN:** both show their chapter figure (Pemahaman 67% and 100%; Kenaikan −33 and 0 poin), no «Lebih dari satu tes», no too-few-learners words. The words are the product's existing ones; nothing new is drawn on these pages. Fine.

## What the walk does NOT show, so I cannot give a screen verdict on it
KC1's own new sentences are on three surfaces, none captured (the world has no pending key correction and no `/konfigurasi` notice walked):
1. **The Studio key-correction confirmation step**, the sentence «Kelas yang muridnya sudah mulai mengerjakan tes ini tetap mengerjakan tes yang sama, dan hasilnya tetap dinilai dengan kunci yang diperbaiki. Hanya kelas yang belum mulai yang berpindah ke terbitan yang diperbaiki.» beside «Hasil {n} sesi dihitung ulang. Hasil asli tetap tersimpan.», ID and EN.
2. **The result** («Selesai. …») with the left-in-place line, with ONE skipped assignment (`.satu`) and with SEVERAL (`.banyak`, `{n}`), ID and EN; and with none (the line absent).
3. **`/konfigurasi`, the school's «Menunggu» list:** the notice for (a) a school with recalculated results (base sentence, no «satu soal»), (b) a school with only skipped classes («Tidak ada hasil di sekolah ini yang perlu dihitung ulang.» then the class line with that school's own class names), ID and EN.
At 1280, 390 and 320 for each.

## Verdict
**§2 PASS on what was walked** (the two class pages, ID and EN). **§2 on KC1's own sentences is OPEN**, not failed: the words check is exact and my code read matches the rules (count line not drawn at 0; class line only above 0 with the school's own names), but I do not give a presentation PASS on text I have not seen on a screen. Z-UX supplies only the three surfaces above; I answer in one line.
**Cross-school:** not walked (one school in the world); proved by KC1-D06; my code read shows the confirming school receives only the total through `studio.kunci.selesai.kelas_mulai.*`. I accept that as Bob ruled.

## Update 8 Dec ~05:20Z: Z-UX's KC1 captures (`claude/audit-79-world` `60ea29c7`, `audit/79/tangkapan/f247bc16/kc1-kata/`, ID and EN, 1280/390/320; `words_C1..C4`, PNGs; 04-c4 at 320 ID viewed)
Remote head `ar79/kc1-c` SAME (`f247bc16`) at 05:10Z.
- **C2 (result, one skipped assignment) and C3 (several):** «… 1 penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki.» and the `{n}` form; EN «1 class assignment had already started, so it stays on the same test; its results are still marked with the corrected key.» / «3 class assignments … they stay … their results …». Exact, in the right place after «Hasil asli dan jawaban murid tetap tersimpan.», identical at 1280 and 320. PASS.
- **C4 (school notice, /konfigurasi):** base sentence without «satu soal»; the class line after it with THAT school's own classes (one notice names 8M1, 8M2, 8M3 with `.banyak`; the other names 8K1 with `.satu`); ID and EN exact; at 320 it wraps in the card without clipping. PASS.
- **C1 (the proposer's preview):** unchanged by KC1, as it should be (the sentence is not on the preview).
- **Confirmation sentence (revised 05:12Z after Bob's ruling):** it lives inside the confirmation DIALOG (`KonfirmasiDialog` `isi`), a different element from the preview and the result, and it is now about 45 words long (the two older sentences plus the KC1 sentence). The words are exact (check and code read). **Not cleared: ONE capture is owed**, the dialog opened by the second person at 390 and 320, ID and EN: the text must fit and both buttons stay reachable without clipping. Z-UX captures it with the two-school world's confirming persona.
- **School with only skipped classes («Tidak ada hasil … perlu dihitung ulang») and the confirming school's total-only notice:** not walked (one school). The key and its condition are exact in the code read; cross-school disclosure is Sharon's condition and KC1-D06 proves it. Not blocking from the words side.

## §2 verdict: **PASS on everything captured; the dialog at 390/320 is owed** on `f247bc16168f26ce6215f3225e7ea0761672e311` (words and presentation), with the two-school cases cleared on the captured render plus the code read, and ONE capture still owed: the confirmation dialog at 390 and 320 (see above). KC1 waits for that capture before my final line.

## Carried, not KC1's (DAFTAR-BAWA-GH.md items 14, 15)
- **EN number agreement in existing keys:** «1 results at this school were recalculated», «1 results recalculated», «1 results change», «at 1 schools», «in 1 finished sittings». The ID is fine; the EN keys have no singular form (G3c, an EN pass).
- **/konfigurasi box heading «Yang menunggu» is Indonesian on the English page** and differs from the register «Menunggu Anda»: hard-coded text (G2).

## FINAL, 8 Dec ~05:55Z: Z-UX's sentence captures (`claude/audit-79-world` `3700d64c`, `audit/79/tangkapan/f247bc16/kc1-kalimat/`, ID and EN, 1280/390/320; dialog PNG at 320 viewed in ID and EN)
Remote head `ar79/kc1-c` SAME (`f247bc16`) at 05:50Z. The owed capture arrived and the rest is now seen too:
- **The confirmation dialog (opened as the second admin, never confirmed):** at 320 the dialog holds «Hasil 1 sesi dihitung ulang. Hasil asli tetap tersimpan. Kelas yang muridnya sudah mulai … Hanya kelas yang belum mulai yang berpindah ke terbitan yang diperbaiki.» in one block, both buttons («Konfirmasi perbaikan», «Batal»; «Confirm the correction», «Cancel») fully visible below it, nothing clipped, ID and EN. PASS.
- **Result:** one skipped (C2), several (C3: 3 skipped; C3b: 2 skipped, 0 recalculated), none (C5: the line is absent). Exact. PASS.
- **School notice:** with results (C4a), and with ONLY skipped classes (C4b: «Tidak ada hasil di sekolah ini yang perlu dihitung ulang. Kelas yang tetap memakai tes yang sama: 8O1 (dunia), 8O2 (dunia). …»), ID and EN exact; a correction with nobody started gives no notice. PASS.
- **Cleared on Bob's ruling:** a second school's notice and the confirming school's total-only line (one school in the world; KD1-D06).
**§2 verdict, final: PASS** on `f247bc16168f26ce6215f3225e7ea0761672e311` (words and presentation). The EN number agreement at 1 and the Indonesian «Yang menunggu» heading are carried (DAFTAR-BAWA-GH.md 14, 15); the 3px scroll stays AR-H.
