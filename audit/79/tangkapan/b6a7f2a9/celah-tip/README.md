# The message after the tour is mostly off a teacher's screen

main b6a7f2a90 (same `src` as 7ced3343c), Chromium, synthetic people. Script: `audit/perjalanan/celah-tip.mjs`; measures in `tip.jsonl`.

After the first-visit tour is closed, «Tur tidak akan muncul otomatis lagi. Bisa dibuka dari Bantuan kapan saja.» with «Mengerti» is drawn:

| Who | Width | Box, from x to x | Box on screen | «Mengerti» on screen |
|---|---|---|---|---|
| teacher | 1440 | -184 to 116 | 39% | 96% |
| teacher | 1280 | -184 to 116 | 39% | 96% |
| teacher | 1024 | -242 to 58 | 19% | 40% |
| teacher | 390 | 16 to 374 | 100% | 100% |
| pupil | 1280 | 480 to 780 | 100% | 100% |

**Judgement:** does not block: any other click or key closes it, and the tour stays under «Bantuan». The sentence cannot be read.
**Cause, a code reading:** `src/components/tur/TipSetelahTutup.tsx` sets the box's right edge to the right edge of «Bantuan» (`right: innerWidth - r.right`), which holds when «Bantuan» is at the top right; in the staff side navigation it is bottom left.
