# Z-UX: Enter in the reason field, three acts

Commit b6a7f2a901f124314c91c1cdf4e3fb0384aeeb11. Throwaway synthetic data, Chromium only (no other browser is present).
Script: `audit/perjalanan/enter.mjs`. In each, a reason was typed and Enter pressed; no question was drawn.

| Act | Verdict | After Enter | Captures |
|---|---|---|---|
| Withdraw a published announcement | seen | «Selesai. Pengumuman ditarik.» | e1-pengumuman-1, -2 |
| Withdraw a school's permission (Pustaka PINTAR, platform admin) | seen | «Tersimpan. Izin sekolah itu ditarik.» | e2-izin-1, -2 |
| Take a published package out of circulation | seen | «Terbitan ini sudah ditarik dari peredaran»; the audit trail holds the typed reason | e3-paket-1, -2 |

## The same acts in Firefox, `audit/perjalanan/enter-ff.mjs` (four acts)

As reported by the coordinator, who ran it unchanged (from commit 15a6c8a12) in Firefox 162.0 on a build of main 7ced3343c, 22 Dec 16:26Z: exit 0, all four MERAH with no question; in act 1 the planned window started on Enter. I have not seen the log or the pictures.

**The script's green branch (HIJAU) has never run**, in any browser. It runs for the first time on a build where Enter asks first. The script's own header still says «not yet run by its author», which stays true: the file is left as it is so that the same bytes are run again on the final version.
