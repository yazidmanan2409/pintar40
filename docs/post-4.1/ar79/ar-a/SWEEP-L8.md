# AR-A · L-8 sweep of the dependent screens

Second Eye, 29–30 Nov 2026 (UTC). The build is `ar79/ar-a` at 03582c79 plus the sweep's own corrections, committed with this record. It was walked on a local stack with the synthetic bootstrap school.

## How it was walked
- **Runner:** `sapu.ts.txt`, a scratch runner kept as text and not a test. It uses Playwright through the audit browser, the harness's own sign-in (`masuk`), and `psql`.
- **Fixtures:**
  - Every fixture is synthetic, and they are written the same way the AR-A tests write them.
  - The certificate is issued by the learner's own page visit.
  - Two key corrections are recalculated: the first marks one answer wrong, and the second voids a question.
  - An open review is then decided «Konfirmasi berlaku» through the admin's own form.
  - A reissue goes through the panel's own form, after the holder's name is corrected (synthetic, then restored).
- **Coverage:** 180 views. Each screen is taken in the states that change it, at 1280/390/320 in ID and EN.
- **Checks on every view:**
  - the page is no wider than the screen;
  - nothing scrolls sideways;
  - no `{placeholder}` is shown;
  - nothing says «satu soal» or «one question»;
  - at most one rendered h1 is outside `aria-hidden`;
  - the state's own words are present, or absent where they must be.
- **Certificate page:** also printed to PDF on A4, ID and EN. The PDF text is then checked for screen-only lines.
- **States:**
  - A · berlaku: issued.
  - B · ditinjau: two corrections, one review open.
  - C · dikonfirmasi: the admin's decision.
  - D · diganti: reissued; the new and the old certificate.

## The 14 screens (RESUME.md, 0a7b74d2)
| Screen | Where |
|---|---|
| The learner's certificate page, with print and PDF | `/belajar/{t}/sertifikat` and, for a replaced one, `?sertifikat={id}` |
| The learner's list | `/belajar/sertifikat` |
| The chapter's result | `/belajar/{t}/hasil` |
| After the Uji Penguasaan | `/belajar/{t}/lanjut` |
| Hasil Belajar | `/belajar/hasil` |
| Home | `/belajar` |
| The public check | `/verifikasi/{token}` |
| Its JSON | `/api/verifikasi/{token}` |
| The admin's table | `/konfigurasi/sertifikat` |
| The review section | the same page, «Sedang ditinjau» |
| The panel | `?pilih={id}` |
| After a decision | `?tinjau=…&sertifikat={id}` (L-109) |
| The reissue redirect | `/api/sertifikat/ganti` → `?pilih&hasil=ok&jenis=ganti` |
| The teacher's Siapkan | `/mengajar/{kelas}/siapkan?terbitan=` (its own world, c1w-layar's `dunia`) |

## Result: 162 of 162 in scope clean, plus 18 placed in AR-C
The 18 other views are all one item: «known, outside AR-A, AR-C». `hasil.dikoreksi` on `/belajar/{t}/hasil` still says «penilaian satu soal». Bob placed it in AR-C (AUDIT-79-AR79-PLAN.md §2 AR-C, carried from Daisy ARA-KATA §12, ad2d5694; Bob 23:32Z), and it is not changed here.

| State | Screen | Views | Findings |
|---|---|---|---|
| - | siapkan | 6 | clean |
| A-berlaku | admin-panel | 6 | clean |
| A-berlaku | admin-tabel | 6 | clean |
| A-berlaku | api-verifikasi | 6 | clean |
| A-berlaku | beranda | 6 | clean |
| A-berlaku | daftar | 6 | clean |
| A-berlaku | hasil | 6 | clean |
| A-berlaku | hasil-tugas | 6 | clean |
| A-berlaku | lanjut | 6 | clean |
| A-berlaku | sertifikat | 6 | clean |
| A-berlaku | verifikasi | 6 | clean |
| B-ditinjau | admin-panel | 6 | clean |
| B-ditinjau | admin-tabel | 6 | clean |
| B-ditinjau | api-verifikasi | 6 | clean |
| B-ditinjau | daftar | 6 | clean |
| B-ditinjau | hasil-tugas | 6 | «satu soal» (hasil.dikoreksi: AR-C, Daisy §12) |
| B-ditinjau | sertifikat | 6 | clean |
| B-ditinjau | verifikasi | 6 | clean |
| C-dikonfirmasi | admin-setelah-putusan | 6 | clean |
| C-dikonfirmasi | admin-tabel | 6 | clean |
| C-dikonfirmasi | daftar | 6 | clean |
| C-dikonfirmasi | hasil-tugas | 6 | «satu soal» (hasil.dikoreksi: AR-C, Daisy §12) |
| C-dikonfirmasi | sertifikat | 6 | clean |
| D-diganti | admin-panel-lama | 6 | clean |
| D-diganti | daftar | 6 | clean |
| D-diganti | ganti-redirect | 6 | clean |
| D-diganti | hasil-tugas | 6 | «satu soal» (hasil.dikoreksi: AR-C, Daisy §12) |
| D-diganti | sertifikat | 6 | clean |
| D-diganti | sertifikat-lama | 6 | clean |
| D-diganti | verifikasi-lama | 6 | clean |
**PDF (A4, ID and EN):**
- Every state prints exactly one page.
- Under review, CI-1b's line prints above the sheet. Confirmed, it does not.
- A replaced certificate prints CI-1b's notice.
- None of these screen-only lines reaches paper: the three facts, «Keadaannya belum dapat ditampilkan», «Buka halaman pemeriksaan», «Menggantikan sertifikat», «Salin tautan».

## Corrections the sweep made (committed with this record)
1. **The panel's «Cabut sertifikat».** It is now set apart as the panel's first section, the same way «Terbitkan ulang» is (`.pin-panel-bagian`). The first capture showed it running into the facts list above it.
2. **The learner list's sealed title**, used for a certificate whose chapter is no longer assigned. It is now read by the certificate's own id (`my_certificate(session, id)`, Sharon C2) and keyed by that id.
   - Before this, the session's read gave the chain's end, so a replaced row took its replacement's title. Two rows of one session also collided in a session-keyed map.
   - ~~**This is a code-reading correction.** No fixture walks it yet; the path needs a chapter that is no longer assigned and a reissue on it.~~
   - **Walked** (Bob 22:41Z: no code-read-only branch freezes). ARA-A01 ends the chapter's assignment and gives the replacement a different sealed title. The list then shows each row with its own title. Plant: the session-keyed read restored, caught; the replaced row showed its replacement's title.

## Every `my_certificate` caller (Sharon C4)
| Caller | Mode | After a reissue | While a replacement is ELIGIBLE |
|---|---|---|---|
| `src/app/belajar/[tugas]/sertifikat/page.tsx` | the chain's end, or `?sertifikat={id}` | the new one, and the old by its own page | the certificate in force |
| `src/app/belajar/[tugas]/hasil/page.tsx` (`keadaanSertifikat`) | the chain's end | ADA | ADA |
| `src/lib/hasil-belajar.ts` (`keadaanSertifikat`) | the chain's end | ADA | ADA |
| `src/app/belajar/[tugas]/lanjut/page.tsx` | the chain's end | the credential exists | the credential exists |
| `src/app/belajar/sertifikat/page.tsx` (sealed title, unassigned chapter) | by the row's own id | each row its own title | an ELIGIBLE replacement row reads nothing and keeps the generic title |

## Files
- `png/`: every state × screen, ID at 1280 and 320, full page. The EN and 390 captures were taken and checked but are not committed, to keep the record small.
- `pdf/`: every certificate-page PDF, ID and EN.
- `sapu.json`: all 180 views with their findings.
- `sapu.ts.txt`: the runner.
