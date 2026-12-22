# Z-UX: Enter in the reason field, three acts

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11. Throwaway synthetic data, Chromium only (no other browser is present).
Script: `audit/perjalanan/enter.mjs`. In each, a reason was typed and Enter pressed; no question was drawn.

| Act | Verdict | After Enter | Captures |
|---|---|---|---|
| Withdraw a published announcement | seen | «Selesai. Pengumuman ditarik.» | e1-pengumuman-1, -2 |
| Withdraw a school's permission (Pustaka PINTAR, platform admin) | seen | «Tersimpan. Izin sekolah itu ditarik.» | e2-izin-1, -2 |
| Take a published package out of circulation | seen | «Terbitan ini sudah ditarik dari peredaran»; the audit trail holds the typed reason | e3-paket-1, -2 |
