# S2A early walk 4 (partial) — /konfigurasi/roles, ar79/s2a-konfigurasi @ 734be7da (no pin, not a verdict)
Platform admin, ID, 1280. Each press recorded; the refusal is redirected but nothing shows:
- «Lepaskan» with empty reason: address ...asal=cabut&kode=ROLE_REASON_REQUIRED&bidang=alasan, but the page has NO alert, no open form, no marked field (the row is back to its closed state).
- «Perpanjang peran» no date (reason typed): ...asal=perpanjang&kode=ROLE_RENEW_UNTIL_INVALID&bidang=valid_until: same, form closed, no line, typed reason gone.
- «Perpanjang peran» short reason, date typed: ...ROLE_RENEW_REASON_REQUIRED&bidang=alasan: same.
Address carries no row id (no ubah= / perpanjang=), so the page does not reopen the form.
Files: roles-id-1280.jsonl, 01-s2a-rl-c.png.

## Maintenance row forms and emergency stop (same head, ID, 1280, twice each)
- «Tarik» (announcement) with empty reason: NO refusal: the address stays ?ubah=<id>, no alert, no mark, focus in the reason field. Nothing reached the server (hypothesis: the browser's own required-field check answered). 
- «Batalkan» (planned window) empty reason: redirects to asal=jendela&kode=MAINTENANCE_INPUT_INVALID, ONE line but the wrong sentence (it talks about scope, start time and end time), the row form closed, nothing kept.
- «Hentikan PINTAR sekarang», reason empty, phrase typed: ONE form-level line, page stays, confirmation field back EMPTY, address and tab clean. (The page text contains the words only as the instruction in the line and label.) The scope tick «Seluruh platform» is not restored.
- «Hentikan…», reason typed + wrong phrase: same line, reason kept, wrong word not back anywhere, scope tick not restored.
- «Mulai sekarang»/«Akhiri»: not on the page for a planned window (it offers «Batalkan» and «Perpanjang»); not walked.
- Transfers «Tolak»: the reason is optional in code; no refusal reachable from the screen; not walked (no fixture).
File: pemeliharaan-baris-id-1280.jsonl
