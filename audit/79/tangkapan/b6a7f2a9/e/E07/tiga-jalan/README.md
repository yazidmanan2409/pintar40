# E07, three short walks (asked by the coordinator, 22 Dec)

main b6a7f2a90, Indonesian, 1280, synthetic people, Studio's example workbook. Script: `audit/perjalanan/e07b-sisip.mjs` (`E07B_JALAN=keluar` or `cukup`) over the product's `audit/studio-ujung.mjs`. No verdict: not the final candidate.

## 1. The way out of the chapter no class can be given: there is one

The published package offers the author only «Unggah buku kerja perbaikan» (the school admin also «Tarik dari peredaran»); «Aturan Asesmen» offers no «Ubah» on its rules. Uploading a corrected workbook makes a further version; **the same file, unchanged, is accepted**, and the new version takes the workbook's rules (2 questions, 2 eligible). Walked to the pupil opening it.

| Who | Presses |
|---|---|
| author | «Periksa buku kerja», «Simpan ke Studio», «Tandai sudah tersusun», «Tandai lolos pemeriksaan», «Ajukan untuk ditinjau» |
| head of department | «Setujui isi», «Buat terbitan · Kunci terbitan» |
| school admin | «Terbitkan» |
| teacher | «Sediakan» |

It needs the workbook file: the package page offers no download of it. What was changed on screen in that version is not in the file (the rules are shown to revert; questions added on screen were not walked). The script set the pass mark again; whether it must be was not tested.

## 2. A chapter with enough questions

Two Uji Penguasaan questions added on screen (the rule follows to 4 by itself), then the admin sets 3. «Siapkan» **lists both** («Uji Penguasaan 4 soal», «Uji Penguasaan 3 soal») and counts 8 soal in a chapter of 7. «Sediakan» works, and the pupil gets the newest rule: **3 questions**. The double listing and the count are the only faults in giving and sitting.

Seen on the way, not asked: the lock raises again a quality note the head of department had just reviewed; «Terbitkan» is then refused («Paket ini belum siap terbit…») until it is reviewed a second time, here by the school admin. Code reading: locking re-runs `run_mcq_quality`, which writes a fresh, unreviewed finding beside the reviewed one.

## 3. The pull towards 3: yes

A rule's own edit form has two fields, name and number (attempts and time are only on «Buat aturan»). On the example chapter, with 2 left in place:
- name changed only: «Belum tersimpan. Ada isian yang kosong atau belum sesuai.»
- «Buat aturan», 2 questions, 1 attempt: the same refusal.

So nothing about that rule can be saved unless the number is 3 or more, and no message names the number or the limit.
