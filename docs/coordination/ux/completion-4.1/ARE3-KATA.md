# E3: words for the shared «may do / why not» read (Daisy, 7 Dec 2026)

**For:** Second Eye (build), Bob copied. **Status:** words complete for what does not depend on the per-button table: 4 keys (`alat/are3-harapan.json`, BELUM 4 on main).

## Finding that matters: the cause lines already exist
I checked the codes of the 9 buttons against main. These have a true-cause line today, so **E3 reuses them and writes none of them again**: `mengajar.sedia.kode.assign_*` (class_invalid, release_not_published, window_invalid, pre/post_test_missing and _too_short, cycle_overlap, exposed_content, pass_mark_missing, context_mismatch), `studio.terbitan.kode.release_move_*`, `galat.transfer_source_closed`, `galat.transfer_already_enrolled`, `galat.pass_mark_missing`, `galat.maintenance_not_allowed`. **Missing so far** (no line on main): `QUICK_PASS_MARK_MISSING` (button 3), «no chapter available» for Uji Cepat (button 8), and the result-in-force rule for `putuskan_tinjauan_sertifikat` (button 7; CI-1 may already word it). Second Eye's per-button table names which of these exist; **each code without a line comes to me and is worded before its unit builds.**

## The four shared lines
| Key | ID | EN | Where |
|---|---|---|---|
| `kemampuan.alasan.label` | Mengapa belum bisa | Why not yet | the small label before the cause line beside a disabled action |
| `kemampuan.memeriksa` | Memeriksa apakah ini bisa dilakukan… | Checking whether this can be done… | while the read is in flight |
| `kemampuan.gagal` | PINTAR belum bisa memeriksa apakah ini dapat dilakukan. Muat ulang halaman, lalu coba lagi. | PINTAR could not check whether this can be done. Reload the page and try again. | the read itself failed |
| `kemampuan.berubah` | Keadaan berubah sejak halaman ini dimuat, jadi tindakan ini ditolak. Tidak ada yang berubah. | Things changed since this page loaded, so this action was refused. Nothing was changed. | a press-time refusal on a button that was enabled when drawn (Sol's qualification); the specific cause line follows it |

## Rules for the build
1. A disabled action shows `kemampuan.alasan.label` and the cause line, visible, not a tooltip alone. The cause line is the key the press-time refusal shows (one code, one line).
2. No generic permission line when the cause is known (C-12). `kemampuan.gagal` is only for a failed read, never for a refusal.
3. The behaviour when the read fails (whether the button stays pressable, since the database still decides) is E3's decision, not mine; the line says only what happened.
4. **Receiver side, Sharon's L-38:** the existing `galat.transfer_source_closed` names a reason («misalnya karena kenaikan kelas») and tells the sending school what to do next. I have not confirmed which side sees it today. It must never be drawn to the receiving school; the receiver gets a boolean line only («tidak dapat dilaksanakan: pendaftaran asal sudah ditutup»), which I word in E5. The build's impact map should say who sees the existing key.
**Check:** `periksa-kata` red first (BELUM 4), green after the build. Walk: one disabled action per surface in E4a to E4c; E3 itself has one first consumer.
