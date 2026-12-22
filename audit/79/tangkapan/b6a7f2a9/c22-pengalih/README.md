# The switcher: can every entry be told apart before pressing?

**Yes.** Main `b6a7f2a90`, 22 Dec, synthetic, Indonesian, 1280 and 320. Script `audit/perjalanan/c22b.mjs`; the three people and the two schools («… Jakarta Selatan», «… Jakarta Timur») are made for this look.

| Person | Entries on «Mau ke mana hari ini?» |
|---|---|
| Two roles in one school (teacher, school admin) | «Saya mengajar» and «Saya mengelola sekolah», each with the whole school name |
| Two leading roles in one school (Kepala departemen, Dekan) | One entry, «Saya memimpin bagian sekolah», beside «Saya mengajar»; inside, «Lingkup» names the school and the department |
| Two schools, the same role | «Saya mengajar» twice, each with the whole name, wrapped; the last word differs |

Only the person's own name is cut with «…».

## The class rows on «Mengajar»

The row reads «8P (dunia)IPA5 muridSiapkan materi berikutnya untuk kelas ini» on screen and, in the accessibility tree, as one name with the same fused words (`c22b.jsonl`, `baris-mengajar-*`); the running rows the same («8Adibuka», «20272/6»). Checklist: **A10** (read aloud in the order a person reads): the order holds, the words are fused. No line names the visual spacing. From code, not walked: the rows use the shared row link without the stacking style that page sections opt in to.
