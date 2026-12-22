# Z-UX: the thirty forms that keep the browser's own bubble (C87-2)

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11 (same source as main 35fac7b16). Local synthetic world, keyboard only, Chromium 158 headless, PINTAR in Indonesian.
Scripts: `audit/perjalanan/borang-*.mjs`. Each form was sent wrong, read, corrected and sent again. Records: `borang.jsonl`.

**The bubble's language:** English on every row, on Indonesian pages. It follows the browser's own language, not PINTAR's ID/EN; this headless browser has English only, so I have not seen an Indonesian bubble.

**Columns.** Focus: it lands on the field at fault. Named: the field has its label. Invalid: the field is marked invalid to assistive technology. Said: the message is in the accessibility tree as an alert (no screen reader was run). Kept: what was typed stays. Nothing sent: no submission left the page. Then: after correcting, it goes through.

| # | Form | Sent wrong as | Focus | Named | Invalid | Said | Kept | Nothing sent | Then |
|---|---|---|---|---|---|---|---|---|---|
| 01 | Konfigurasi, Peran & akses: find a person (search box, 2 letters or more) (`konfigurasi/page.tsx:881`) | one letter | yes | yes | yes | yes | yes | yes | yes |
| 02 | Konfigurasi, Pindah kelas: choose the class to move from (`konfigurasi/page.tsx:1153`) | nothing chosen | yes | yes | yes | yes | yes | yes | yes |
| 03 | Konfigurasi, Perpindahan murid: find the other school (3 letters or more) (`konfigurasi/page.tsx:2052`) | left empty | yes | yes | **no** | yes | yes | yes | yes |
| 04 | Sertifikat sekolah, review: «Konfirmasi berlaku» (reason, 10 characters or more) (`konfigurasi/sertifikat:193`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 05 | Peran & akses, one person: review a change of roles (reason, 10 to 300 characters) (`konfigurasi/staf:152`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 06 | Peran & akses, the review: tick the confirmation for a second school admin (`konfigurasi/staf:216`) | box not ticked | yes | yes | yes | yes | yes | yes | yes |
| 07 | «Laporkan kunci keliru», teacher (`mengajar/[kelas]/soal:162`) | cannot be: a reason is pre-chosen, the note is optional and capped | none for the browser to refuse; not sent | | | | | | |
| 08 | «Laporkan kunci keliru», head of department (`pimpinan/[simpul]/soal:158`) | cannot be: a reason is pre-chosen, the note is optional and capped | none for the browser to refuse; not sent | | | | | | |
| 09 | Koreksi data orang: the new e-mail address and the reason (`FormKoreksiEmail:44`) | address without @ | yes | yes | yes | yes | yes | yes | yes |
| 10 | Aktivasi, a pupil who becomes staff: the card becomes an e-mail account (address and reason) (`KartuJadiEmail:105`) | address without @ | yes | yes | yes | yes | yes | yes | yes |
| 11 | Akun saya: ask to close the account (tick box) (`MeninggalkanPintar:51`) | box not ticked | yes | yes | yes | yes | yes | yes | yes |
| 12 | Kirim email uji: the address to send to (`FormEmailUji:53`) | address without @ | yes | yes | yes | yes | yes | yes | yes |
| 13 | Kirim email uji: look up one send (`RiwayatEmail:36`) | left empty | yes | yes | **no** | yes | yes | yes | yes |
| 14 | Keamanan akun: reactivate an account (reason, 10 characters or more) (`AkunPlatform:89`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 15 | Keamanan akun: suspend an account (category) (`AkunPlatform:101`) | nothing chosen | yes | yes | yes | yes | yes | yes | yes |
| 16 | Keamanan akun: decide a request to reopen (how you checked, and the tick) (`AkunPlatform:131`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 17 | Kenaikan: one decision for every pupil, then review (`DaftarKeputusan:54`) | cannot be sent: «Tinjau hasil» is disabled until every pupil is decided, and names who is missing | no bubble | | | | | | yes |
| 18 | Kenaikan: choose the class to promote (`KenaikanKelas:94`) | nothing chosen | yes | yes | yes | yes | yes | yes | yes |
| 19 | Kenaikan: tick that the teachers have been checked, then apply (`KenaikanKelas:281`) | box not ticked | yes | yes | yes | yes | yes | yes | yes |
| 20 | Guru, «Akhiri atau tarik» an assignment (reason; tick for sittings still running) (`AkhiriPenugasan:34`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 21 | Guru, Atur: add time (reason, 10 characters or more; asks «Yakin?») (`AturPengerjaan:89`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 22 | Guru, Atur: end one pupil's sitting (reason; asks «Yakin?») (`AturPengerjaan:121`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 23 | Guru, Atur: let a held sitting go on (reason) (`AturPengerjaan:147`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 24 | Guru, Atur: close a held sitting without counting (reason; asks «Yakin?») (`AturPengerjaan:158`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 25 | Guru, Atur: ask for one more attempt (reason) (`AturPengerjaan:172`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 26 | Guru, Atur: allow the pupil to continue (reason) (`AturPengerjaan:185`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 27 | Studio, «Buat draf soal dengan AI», own text: the text itself (`DrafAi:137`) | left empty | yes | yes | **no** | yes | yes | yes | yes |
| 28 | Studio, «Kembalikan» a submitted package: what has to change (10 characters or more) (`LangkahTerbit:230`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |
| 29 | Studio, published package: «Tarik dari peredaran» (reason; asks «Yakin?») (`LangkahTerbit:385`) | left empty | yes | yes | **no** | yes | yes | yes | yes |
| 30 | Studio, key correction step 1: the new key and why (reason) (`SoalKerja:307`) | 3 letters | yes | yes | yes | yes | yes | yes | yes |

## What fails

Rows 03, 13, 27, 29: a text field left empty without typing gets the bubble and the focus but is **not marked invalid**. The same forms' kind of field is marked once something is typed in it, and an untouched menu or tick box is marked. It is the browser's own behaviour, so it should be expected of any other text field on this list left empty.

Outside the question asked: the check is the browser's alone at this step; whether the server refuses the same value is C87-1, not looked at here.
