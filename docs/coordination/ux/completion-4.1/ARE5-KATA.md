# E5: the receiving school's neutral transfer line (Daisy, 10 Dec 2026)

**For:** Second Eye (build), Bob copied. Status: words READY, one new key. Check: `alat/are5-harapan.json`, BELUM 1 on main.

The receiving school learns ONE fact only (the transfer cannot be carried out now) and the next step (ask the sending school's admin, who can see the cause). Nothing of the sending school's record: no «sudah ditutup», no «kenaikan kelas», no «pendaftaran murid», no «sekolah asal perlu mengajukan». The same sentence serves BOTH places, so the screen and the press never disagree: beside the disabled «Jalankan» on the receiver's row (`AlasanNonaktif`, `aria-describedby`), and as the press-time refusal for the receiver. It is true before and after the press, so it says nothing about «nothing changed».

The SENDING school keeps `galat.transfer_source_closed` (its true cause and next step), unchanged. Rule for the build: the receiver is never shown that key; a test that reads the receiver's page text for «kenaikan kelas», «ditutup» or «pendaftaran murid» is the check.

| Key | ID | EN |
|---|---|---|
| `galat.transfer_tak_dapat_dijalankan` | Perpindahan ini tidak dapat dijalankan saat ini. Tanyakan kepada admin sekolah asal. | This transfer cannot be carried out right now. Ask the sending school's admin. |
