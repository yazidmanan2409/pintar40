# E3a (#64): §2 verdict (Daisy, 8 Dec 2026)

**Sha:** `ar79/e3a-c` `76d905a9c4f2f970cd8a02c6e00c8377d92005e6`. Remote head SAME at 07:12Z.
**Words:** `periksa-kata` SAMA 13, BEDA 0, BELUM 3 against `are3a-harapan.json`. The 3 BELUM (`mengajar.cepat.bab.kosong.jalan`, `mengajar.cepat.soal.gagal`, `studio.koreksi.sertifikat.tidak_lulus`) belong to E4b3 and E4c and are unbuilt, as expected. The four `kemampuan.*` keys are unbuilt: E3a draws only the cause line.
**Evidence:** Z-UX's walk `claude/audit-79-world` `267f6849`, `audit/79/tangkapan/76d905a9/e3a-walk/` (ID and EN, 1280/390/320; VERDICT.md; `bentuk_8K1`, `rinci_8K1`).
- **Started class (8K1):** the target select and «Pindahkan» / «Move» are both disabled, with ONE line: ID «Penugasan ini tidak bisa dipindahkan: sudah ada murid yang mulai mengerjakannya. Untuk memakai terbitan lain, buat penugasan baru.» EN «This assignment cannot be moved: a student has already started it. To use another release, make a new assignment.» Exact; the same at 1280 and 320; the code is RELEASE_MOVE_STARTED, the key the press-time refusal uses.
- **Not produced** (Z-UX, stated): (2) a disabled target with no cycle definition, because the product cannot publish a release without one; (3) the enabled move, because after KC1 a not-started assignment is already moved; (5) the no-oracle two-school check, owed to the two-school world.
**My point about a disabled option carrying only its date:** it cannot arise through the product's own paths (no published release lacks a cycle definition), so I clear it on the code read and do not hold E3a for it. If legacy data ever produces it, a suffix on the disabled option is the fix and I word it then.

## §2 verdict: **PASS** on `76d905a9c4f2f970cd8a02c6e00c8377d92005e6` (words and presentation, for what the product can show).
Not mine: Sharon's FINAL, the no-oracle check, the merge.

## Optional suffix, worded on Bob's ruling (07:22Z)
If a greyed date could ever be ambiguous (several targets, one refused), the disabled option carries a suffix: `studio.paket.pindah.tujuan_tertutup`, ID «{tanggal} (belum bisa dipilih)», EN «{tanggal} (not available)». It is the option's own text, so a screen reader reads it with the date. My §2 PASS on `76d905a9` stands without it: the state does not arise through the product's own paths. Applying it needs a re-freeze, which is Bob's call.
