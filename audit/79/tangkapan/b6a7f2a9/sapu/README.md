# Z-UX: the 74-page design check, one row per finding

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11 (same source as main 35fac7b16). Local synthetic world, Chromium only.
Checklist: `docs/post-4.1/DESIGN-V1-CHECKLIST-DRAFT.md` at 755b91210dd7f3e909ec741e7cb3950fb8968e07.
Indonesian and English, captured at 1280, 390 and 320 px (768 px measured). Script: `audit/perjalanan/sapu.mjs`.
Row numbers are the page inventory's. Data: `sapu-{id,en}.jsonl` (measurements), `ringan-{id,en}.jsonl` (text checks).
Forced colours: Indonesian, 1280, emulated, tall window (a full-page screenshot switches the emulation off).
Print: three report pages printed to PDF with backgrounds left out; other pages were seen in print media only.

| Line | Rows | What is seen | Capture |
|---|---|---|---|
| A2 | 65, every staff person | The role card's text lies over itself at 1280 and 768 | A2-65-kartu-peran-bertindih.png |
| A2 | 37 | The «Pengukuran» row's text lies over itself at 1280 and 768 | A2-37-baris-pengukuran-bertindih.png |
| A1 | 34 (EN) | The footer says «Lihat per soal»; the link is "See question by question" | A1-34-EN-kaki-bukti.png |
| A3 | several | Controls under 44 px: footer links 22; «← 4A» 35 wide; «Mau ke mana hari ini?» 36 (43 EN); names in tables 21 (31, 32); unit links on 45: 21; «Riwayat soal» and studio text links 24 (54); «Kirim ke Admin sekolah» 21 (35); «Lihat nama murid» 18 (34); result and evidence text links 18 (26, 42); Konfigurasi «Riwayat», class links, «Batal» 18 to 24 (64) | A3-31-tautan-nama-21px.png (one case) |
| A5 | 7, 63 at 390 | «Langsung ke isi» leaves the heading under the sticky header | A5-lompat-ke-isi-390.png |
| A6 | 7; 43, 44 | Text under 12 px: the card picture on Akun saya (6.9 to 11.9); 11.2 on 43 and 44 | in the 390 captures of the walk; not copied |
| A10 | 30, 31, 37 | Row parts run together, on screen and read aloud: «8P (dunia)IPA5 muridSiapkan materi…» | A10-30-baris-menyatu.png |
| A12 (EN) | 26, 54, 60 | «1 chapters are finished», «8 questions in 1 lessons», «at most 1 minutes», «1 questions» | A12-26-EN-1-chapters.png |
| A8 forced colours | every page with ID/EN; 16, 17; 32, 39 | The chosen language, tab, filter or duration cannot be told from the others; finished steps look like unfinished ones and the line between them is gone | A8-32-16-warna-paksa.png |
| A8 print | 34 | Every bar disappears; only the numbers print | A8-34-cetak-batang-hilang.png |
| A8 print | 43 | The dots' track and band lines disappear | A8-43-cetak-garis-hilang.png |
| C2 | 43 | The warm colour marks the «Perlu penguatan» band, not «di bawah target» | C2-43-titik-jingga-pita.png |
| C4 | 31 | The class facts stand above the primary button and the quiet links | C4-31-fakta-di-atas-tombol.jpg |
| C6 | 44 | Section C's letter sits beside its heading in a filled square; A, B, D, E sit above theirs in a ring | C6-44-huruf-bagian-beda.png |
| C7 | 52 | Package rows lead to the package and have no chevron | C7-52-baris-tanpa-chevron.png |

Outside the checklist lines: 42 (ID and EN) prints a doubled full stop in its headline, «… fungsi lambung.. 1 topik lainnya…» (42-titik-ganda.png).
