# S2b read-only probe — main 62911280 (S2a not merged), local synthetic world, ID, 1280, no press (record of what the 13 pages offer)
World: base + dua-sekolah(+koreksi), ard-integritas, ard-keputusan, ard2/kc1-3 kisi, s1-terbuka/laporan/tinjau/pindah, w15-kartu. (w15-staf needs J8's L1 year and structure, absent: not loaded.) Personas: smp.admin, smp.kepala (DEAN), smp.wakasek (HoD), w18.dekan, w14.admin, smp.guru8a. Crawl: the four entry pages and every S2b link they show (61 steps). File: probe-id-1280.jsonl.

## What is reachable (READ from the walk)
- /pimpinan, smp.kepala: ONE decision card (UNDER_REVIEW awaiting): forms «Saya yang menangani» (hidden keputusan, ke=UNDER_REVIEW) and «Catat keputusan» (hidden ke=DECIDED, select hasil, textarea catatan). Neither form says noValidate. smp.wakasek (who referred it) sees the card as «1 catatan integritas menunggu tinjauan Anda» with no decision controls (CR-76 as built).
- /pimpinan/[simpul]/soal, smp.wakasek: the key-report form per question (three items): radio sebab ×4, textarea catatan, button «Kirim ke Admin sekolah»; id lapor-<item>.
- /pimpinan/[simpul], /murid, /murid/[orang], classes, subjects: read-only, no forms.
- /dekan/ringkasan: WITHOUT ?simpul=: «Belum ada angka yang bisa ditampilkan untuk Anda di sini.» for EVERY persona, including the educator and the administrator. WITH ?simpul= (the link from /pimpinan): the school report: smp.kepala: all figures withheld («Sekarang 0 murid; perlu 10»); w18.dekan: real figures (Bootstrap). Not walked: the educator or admin WITH ?simpul=.
- /aktivasi/orang, smp.admin: search, and for a chosen person the e-mail correction form (email, alasan) «Koreksi email»; nobody in the school waits for an account (the desk is empty). The name and username correction forms did not show for this person (PROBE why: they may need a person who has an account or one waiting).

## What the base world does NOT offer (so fixtures to write)
1. /pendataan school code form (F1): smp.admin's school code «CDK» is LOCKED («sudah dipakai pada nomor registrasi … tidak bisa diubah»). The form exists only for a school whose code is still changeable: needs a school with no registration numbers issued (s2b-pendataan.sql, product calls) and a second school's code held to refuse against.
2. /pendataan/[pekerjaan] (pairs, names, confirm, pilot check: F4): no preparation job exists and the page links none. Needs a job created the way the file intake creates it (bukaPendataan): s2b-pendataan.sql, PROBE which function.
3. /pimpinan/[simpul]/umpan-balik (rounds, open/close): no link from the pages; direct URLs not yet tried: PROBE next.
4. A DECIDED decision and a decision of another department for F2/F3: smp.kepala has one decision only: s2b-keputusan.sql to add them.
5. The Dekan report with a withheld reason of each kind and one populated section for the same school (R-3 fixtures b, c, d): only Bootstrap populates; SMP withholds all: s2b-hitung.sql for the missing combinations.
6. /aktivasi desk with people waiting: only w15-kartu's school (SD Anggrek) has them; its admin persona key to find.
