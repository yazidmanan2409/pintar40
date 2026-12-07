# Daisy's review of Pete's second concept draft «Elevating the Human Experience» (7 Dec 2026)

**Read:** `claude/hopeful-turing-43hvpr`, `docs/design/ux-elevate/` (second draft; boards PINTAR-00 to 03, direction note), read against `main` 2fb7a377 and ar79/ar-d.
**Order, as Pete asked:** words, then accessibility, then layout. Recommendations only. Evidence, permissions and privacy items are marked **[Sharon]** and go via Bob.
**Overall:** a real step up. «Lulus.» at size, the two drawn conditions, one path to one button, the unnamed dot strip with its basis line, and one «belum cukup» shape are what the owner asked for (*show what can be understood visually; explain what needs explaining*). The not-passed screen now matches L-166. Below: what must change before it is used as a reference.

## A. Must change (the concept says something the product must not, or contradicts a built rule)

| # | Where | Issue | Change |
|---|---|---|---|
| A1 | 00 «Suara», 02, 03 | **«Bila tidak ada yang menunggu, tempat itu kosong.»** An empty slot cannot tell «nothing waits» from «the read failed». AR-D built exactly this distinction: the one line «Tidak ada yang menunggu keputusan Anda.» only for a *successful* empty reading, and a failed read says nothing. | Keep the one plain line, small, **not** a bordered box and without «hari ini». Silence is for a failed read only. |
| A2 | 02 (teacher class page and home) | **«Menunggu Anda» is not drawn.** AR-D: while anything waits, it comes **first**, above «Layak dikerjakan lebih dulu», one row per kind, each row one link (the row's own sentence is the link; no learner id). | Draw it above the suggestion, with held sittings, continue requests; teacher home and class page. |
| A3 | 03 print, A4 | **Two names lists.** «Belum mengumpulkan» (Fajar Nugraha, Kirana Dewi) is printed with names. Sharon's recommendation was: only «Murid yang perlu penguatan» may carry names, only on the recorded print. | Replace with a count, «2 murid belum mengumpulkan». **[Sharon]** if the owner wants the names. |
| A4 | 00, 01, 02, 03 | **Result condition labels.** «Target sekolah tercapai» as a heading on a *certifying* result echoes the retired «Target tercapai» (D2R: «Lulus»/«Belum lulus» replace it). The product's own sentence is «Persentase penguasaan bab ini sudah memenuhi target». | Use the existing wording: «Persentase memenuhi target» / «Soal penting dijawab tepat»; failing case «Soal penting belum tepat». One phrase for one fact. |
| A5 | 01 screen 2 | **«Satu bagian perlu kamu baca dulu, satu bagian boleh dibaca sekilas.»** «Boleh dibaca sekilas» tells a learner a section is already known: a per-objective mastery claim (ruling 74b). The product says «Mulailah dari kartu paling atas. Urutannya sudah disusun untuk Anda.» (map.intro). | Keep the order, drop «boleh dibaca sekilas». In «kamu»: «Mulailah dari kartu paling atas. Urutannya sudah disusun untukmu.» (AR-G wording). |
| A6 | 02, 03 | **«Belum cukup untuk menyimpulkan» and «belum cukup bukti» on screen.** The binding phrase for figures is «Belum dapat disimpulkan»; «Belum cukup data: 3 murid; perlu 5» is the existing lead. | One phrase: **«Belum dapat disimpulkan.»** + «3 dari 5 murid yang diperlukan.» Pete's design name «belum cukup bukti» stays in the notes, never on a screen. |
| A7 | 01 screen 4 | **«Baca lagi bagian di atas lebih dulu bila perlu.»** A new sentence under the retake offer; the objective is already named above it, and the offer sentence is fixed: «Kesempatan ke-{n} dari {batas} dapat dikerjakan.», then «Mulai». | Delete it. |

## B. Wording: keep / adjust

| Item | Verdict |
|---|---|
| «Lulus.» / «Belum lulus.» at size; «Selesai · Lulus / Belum lulus» | **Keep.** Exactly the settled set. |
| «Satu dari dua syarat belum terpenuhi.» | **Keep.** True, fits the existing belum_gerbang meaning. If both fail, say «Dua syarat belum terpenuhi.» |
| 19 dari 26 murid mencapai target. Soal cerita belum. | **Adjust.** 26 submitted of 28: «19 dari 26 murid yang mengumpulkan mencapai target.» The second half is cut off: «Bagian «Menyusun persamaan dari soal cerita» masih di bawah target.» |
| «Minta murid di pita «Perlu penguatan» membaca lagi «…»», «Anda yang memutuskan.» | Voice **keep** (a suggestion, a human decides). But this is a **new kind of suggestion** (derived from evidence; today's «Layak dikerjakan lebih dulu» is about making material available). That is behaviour, not design: classify with Second Eye, **[Sharon]** on the basis line. Draw the slot **only when there is a suggestion**; never an empty card. |
| «Lewati» on the suggestion | New action. If it stores a dismissal per teacher, that is data. Classify with Second Eye before it is drawn as settled. |
| Dates | Use the AR-D labels: «dibuka {tanggal}», **«jadwal ditutup {tanggal}»**, «tanpa jadwal tutup» (Uji Cepat: no «dibuka»). «Ditutup Sabtu» is a bare date. Headline on phone: «Dua murid belum mengumpulkan. Jadwal ditutup Sabtu.» |
| Names status chips «belum mengerjakan» / «sudah mulai» | Use the product's own: «Belum mengerjakan» / «Sudah mulai, belum mengumpulkan». |
| Footer «Yang tidak tampil» | Fine (shortened from mengajar.bukti.kaki, same meaning). Restore «bukan guru», it carries the point. |
| «Disarankan dibaca lagi» on the **passed** result (01 screen 3) | Check with Second Eye it exists on a pass today (hasilbelajar.baca_lagi). If not, do not add it: it would be a mastery claim on a pass. |
| «Sertifikatmu sedang disiapkan.» | Register is right on a learner's own result page, but the key must **not** be `sertifikat.*` (those never get an SD variant). AR-G carries it. |
| Sign-in: «Masuk dengan email: guru, staf, murid», «Akun belum aktif: aktifkan», «Tidak bisa masuk: lupa, ditutup, dibuka lagi» | «lupa, ditutup, dibuka lagi» is unclear to a child and to anyone. Each exception keeps its full existing text one tap away; those texts are Sharon's where they touch confidentiality. Show the target page before I judge the three labels. |
| «Angka kelas muncul sendiri setelah itu.» | OK, conditional, no time promise. |

## C. Accessibility (WCAG 2.2 AA; ratios computed from the concept's own tokens)

| # | Finding | Change |
|---|---|---|
| C1 | **Concept tokens are not the product's.** `--ink-3 #7A8B8E` gives **3.55:1** on white and **3.40:1** on the page ground, used for 11–12.5 px text (labels, axis, dates, «sampai 5 Juni»). The product's `--ink-3 #5F6A73` is **5.53:1** on white. The sheet says «WARNA · TETAP» but also differs on primary (`#075056`, which D-192/193 keeps for the wordmark; product primary `#245F55`) and on the warm colour. | Use the product's tokens, and say «uses the product's tokens». |
| C2 | **Light teal dots** (`#8DBDB9`, «Berkembang») are **2.08:1** against white. Non-text graphics need 3:1. | Add a 1.5 px darker outline or darker tone. |
| C3 | **Band colours re-assigned.** The product's bands are one sequential hue (`--pita-penguatan` light, `--pita-berkembang`, `--pita-mantap` = primary), with no alarm colour. The concept makes «Perlu penguatan» a *warm* ring: warm = «perlu perhatian» on 7 learners; stigma. Sharon: *position and band colour only*. | Keep the product's band tokens, and keep the **shape** cue (ring vs filled; hatch in black-and-white print). |
| C4 | **Small text:** 10.5–11.5 px in dot-plot axes and the print footer; **buttons 36 px** (`.kecil`); several phone rows read as ≤40 px. Product `--control-md` is 44 px. | ≥12 px text; targets ≥44 px (the row is the link in «Menunggu Anda»). |
| C5 | **Phone shows only «Bantuan» and the name menu.** The owner agreed Bantuan, Laporkan masalah, ID/EN, Keluar in every frame; on the learner and teacher phone frames I can see only «Bantuan». «Laporkan masalah» matters most on a result page. | Draw the name menu once, open, listing Akun, ID/EN, Laporkan masalah, Keluar; and keep a visible path to Laporkan masalah on result pages. |
| C6 | **Future steps in grey** (Pelajaran, Uji Penguasaan «3 soal · sampai 5 Juni», Hasil) carry real information at ~3.4:1. | Same fix as C1; a date is not decoration. |
| C7 | **Dot-plot text alternative.** A graphic of 28 dots needs a text equivalent: «7 di pita Perlu penguatan, 10 Berkembang, 9 Mantap; 2 belum mengumpulkan; target 60%» as the figure's accessible name. The legend already holds the numbers; bind them. | Add to notes for build. |
| C8 | **Meter dots** (running assessments: 28 dots, 26 filled): same, one accessible sentence «26 dari 28 sudah mengumpulkan». | Add to notes for build. |
| C9 | Focus order and the dismiss: the suggestion's «Lewati» should not be the first thing reached after the headline. | Primary action first, then «Lewati». |

## D. Layout and the design language

- **Strong:** one headline from the data, the basis line, the black target line (one scale 0–100), the single «belum» shape, the A4 page composed for paper, the learner's two-condition result.
- **Whitespace:** on 02, ~170 px of empty space under the headline while the right column catches up; let the sebaran start under the headline, or shorten the suggestion.
- **Duplicate counts:** 7 appears as «7 di bawah target» (plot), «Perlu penguatan · 7» (legend) and «7 murid» (suggestion). Same fact, three homes: say it once in the plot, refer to it elsewhere.
- **«Tidak ada merah untuk murid»** and **«Anda»/«kamu» never together** on the language sheet: keep, both are my rules too.
- **Not yet drawn, needed before it is the reference:** a not-passed result when attempts are used up (see my words fix below), the «Menunggu Anda» block, and widths 320 and English.

## E. Linked to this review (my own words, for AR-G or a small AR-C follow-up; Bob decides)

- On `/belajar/{tugas}/lanjut`, a not-passed learner with **no attempt on offer** reads «Tidak ada lagi yang menunggu — Semua yang disediakan untuk Anda sudah selesai.» That is untrue: the chapter is not passed, and a teacher can put forward an extra attempt. Proposed: «Kesempatan Uji Penguasaan ini sudah terpakai.» / «Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.» (EN: «You have used the attempts for this Mastery Check.» / «Ask your teacher whether an extra attempt can be requested.») Only for «Belum lulus»; the old text stays where it is true. Home top card: «Selesai · Belum lulus», the phrase the chapter card already uses.
- Pete's concept 01 screen 4 can then draw both ends: within the limit (offer + «Mulai») and used up (this card).

## F. What I did not judge

- English, 320 px, and the sign-in exceptions' target page (not drawn).
- Anything about the certificate beyond keeping the plum band as it is.
- Dot-strip permissions: Sharon's conditions (position and band only, class minimum, never on a leader's page, never ordered as a list) are drawn as written; her confirmation still stands as the authority.
