# S1-r1 · step 0 (a draft for Sharon's review; no build before it)

Measured on main `e9df266c` (the base Bob named; `5576e3e6` was this worktree's first checkout and is not used). Spec: `S1-r1` in the plan of record, `f5d383be` («16 Dec 04:35Z: S1 opened at step 0»). Method: reading the tree and running greps over it; **no browser was run, no test was run, nothing was built**. A reading is a hypothesis until a walk shows it; each such claim says so.

## 1 · The surface: 11 pages and 1 handler (as Z-UX's list names them)

| Route | File | Lines | Forms on it (§2) |
|---|---|---|---|
| `/studio` | `src/app/studio/page.tsx` | 206 | none (links, pills, «Menunggu Anda» block) |
| `/studio/bank` | `bank/page.tsx` | 244 | 1 GET filter, 1 per-row review |
| `/studio/definisi` | `definisi/page.tsx` | 256 | 2 (new definition; per-row edit) |
| `/studio/integritas` | `integritas/page.tsx` | 248 | 1 per signal |
| `/studio/kanonik` | `kanonik/page.tsx` | 268 | 3 (move, grant, withdraw) |
| `/studio/kanonik/[terbitan]` | `kanonik/[terbitan]/page.tsx` | 63 | none |
| `/studio/paket/[course]` | `paket/[course]/page.tsx` | 824 | 4 here + the components below |
| `/studio/pratinjau/[pelajaran]` | `pratinjau/[pelajaran]/page.tsx` | 119 | none (reads `/api/assets/read-url`) |
| `/studio/tinjau` | `tinjau/page.tsx` | 191 | 1 per report |
| `/studio/tinjau/kunci/[koreksi]` | `tinjau/kunci/[koreksi]/page.tsx` | ~140 | 2 (confirm; refuse) |
| `/studio/unggah` | `unggah/page.tsx` | 222 | 3 (+ the file picker) |
| handler `/api/draf-ai` | `src/app/api/draf-ai/route.ts` | 51 | JSON POST from `DrafAi` |

Shared files: `studio/_lib.ts` (132), `actions.ts` (594), `soal-actions.ts` (253), `laporan-kunci-aksi.ts` (27), `layout.tsx`, `loading.tsx`; components `src/components/studio/` (AsalAi, CatatanPeninjau, DrafAi, FokusJudul, FokusSoal, KepalaStudio, KonfirmasiDialog, LangkahTerbit, SoalKerja, TabStudio, TemuanKelompok, ai-kata, langkah) and `src/components/unggah/PanelUnggah.tsx`. `/api/assets/*` stays S4: Studio's own calls are `PanelUnggah.tsx:169` (`POST /api/assets/upload-url`) and `pratinjau/…/page.tsx:66` (`GET /api/assets/read-url?path=…&alih=1`); S1 only verifies those two.

## 2 · Every form, its fields, how it refuses today, and what F1 conversion would mean

How a refusal travels today (three mechanisms, read in `actions.ts`, `soal-actions.ts`, the components):
- **A. redirect with a code** (`back(path, section, {ok, kode}, fd)` → `?hasil=…&kode=…#section`, drawn by `outcomeLine`): `actions.ts` lifecycle, definition, integrity, release moves, distribution, upload. The typed values come back through `SimpanIsian` (client, this tab only, `ditolak` flag) on 8 files: integritas, kanonik (×4), bank, paket (move), kunci-tolak, tinjau, definisi (×2), unggah (×2), plus CatatanPeninjau, TemuanKelompok, SoalKerja.
- **B. redirect with the question page's own codes** (`alamatSoal(course, {c1h, c1, c1s, c1m, ref})`, `soal-actions.ts`): question save, delete, correction request, AI accept/discard.
- **C. `useActionState`** returning a result object: `LangkahTerbit` (release steps; `HasilTerbitan`), `kembalikanPaketAksi` (`HasilAksi`), the upload family (`HasilPaket`), `CatatanPeninjau` (the note).
- **D. client `fetch` to a handler**: `DrafAi` → `/api/draf-ai` (JSON codes `AI_*`), not a server action.

| # | Page / component | Form id | Action | Fields (typed in bold) | Today's refusal | Marks |
|---|---|---|---|---|---|---|
| 1 | bank | `kesehatan-<item>` | `recordQuestionHealthReviewAction` | soal, keputusan (select), **catatan** | A + SimpanIsian | F1-candidate (note) |
| 2 | definisi | `definisi-baru` | `saveDefinitionAction` | **judul, jumlah, keselamatan, ragu, tenggang_menit, percobaan**, komposisi (per chapter), mode, acak, jeda, luring, bank… (about 16 names, 3 `required`, 6 bounds) | A + SimpanIsian; the mix-total refusal is drawn by `mix(outcomeLine)` | F1-candidate (the one with real per-field refusals) |
| 3 | definisi | `definisi-<id>` | `saveDefinitionAction` | definisi, **judul, jumlah**, hal | A + SimpanIsian | F1-candidate |
| 4 | integritas | `integritas-sinyal-<id>` | `recordIntegrityReviewAction` | sinyal, keputusan, **catatan** (`BidangTeks`, max 500) | A + SimpanIsian; already uses `BidangTeks` | F1-candidate (partly there) |
| 5 | kanonik | `koreksi-<id>` | `moveReleaseAction` | assignment, release (select), **alasan** (required) | A + SimpanIsian | F1-candidate |
| 6 | kanonik | `izin-beri` | `grantDistributionAction` | institution, release, **alasan** (2 required) | A + SimpanIsian | F1-candidate |
| 7 | kanonik | `izin-tarik` | `withdrawDistributionAction` | distribusi, **alasan** (2 required) | A + SimpanIsian | F1-candidate |
| 8 | paket | `koreksi-<id>` | `moveReleaseAction` | assignment, course, release, **alasan** | A + SimpanIsian | same as 5 |
| 9 | paket | (validation) | `runValidationAction` | hidden course | A | button only: no field |
| 10 | paket | (discard draft) | `buangDrafAksi` | hidden course | B | button only |
| 11 | tinjau | `tutup-<item>` | `tutupLaporanKunciAksi` | item, **sebab** (radio, required) | A + SimpanIsian | F1-candidate (radio) |
| 12 | tinjau/kunci | (confirm) | `tegaskanKoreksiAksi` | hidden | A (`KonfirmasiBahaya`) | button only |
| 13 | tinjau/kunci | `kunci-tolak` | `tolakKoreksiAksi` | **alasan** (textarea, required, 2 bounds) | A + SimpanIsian | F1-candidate |
| 14 | unggah | `form-mudah` | `easyUploadAction` | **isi** (textarea) | A + SimpanIsian | F1-candidate (a long text) |
| 15 | unggah | `form-terstruktur` | `structuredImportAction` | **isi** (textarea) | A + SimpanIsian | F1-candidate |
| 16 | unggah | (confirm mapping) | `confirmMappingAction` | hidden batch | A | button only |
| 17 | unggah | file picker | `PanelUnggah` + `unggahBukuKerjaAksi`/`siapkanPaketAksi`/`konfirmasiPaketAksi` | the school, the workbook | C | file field (`BidangBerkas` exists in the foundation) |
| 18 | CatatanPeninjau | `catatan-…` | `tulisCatatanAksi` | **isi** (textarea, 1 bound), course, item… | C + SimpanIsian | F1-candidate |
| 19 | TemuanKelompok | `temuan-…` | `acknowledgeFindingsGroupAction` | **catatan**, finding, kind | A + SimpanIsian | F1-candidate (note) |
| 20 | LangkahTerbit | (release steps ×2) | `jalankan` → `buatTerbitanAksi`/`kunciTerbitanAksi`/`terbitkanAksi`/`tarikTerbitanAksi` | release, langkah, terus (hidden) | C | button only |
| 21 | LangkahTerbit | (return / withdraw) | `jalankan` → `kembalikanPaketAksi`, `tarikTerbitanAksi` | **alasan** (textarea, required, 2 bounds) | C | F1-candidate (already `useActionState`) |
| 22 | LangkahTerbit | (advance) | `advanceContentAction` | hidden | A | button only |
| 23 | SoalKerja | `soal-…` | `simpanSoalAksi` / `tambahSoalAksi` | **pertanyaan, pilihan_x, alasan_x, miskonsepsi_x, bacaan**, kunci, tujuan, kegunaan | B; `noValidate` already; its own `c1m` MASALAH list | own mechanism: question whether it converts |
| 24 | SoalKerja | (delete) | `hapusSoalAksi` | hidden | B | button only |
| 25 | SoalKerja | `kunci-…` (GET) | request a key correction | **alasan**, baru (radio) | GET | question |
| 26 | SoalKerja | (send correction) | `ajukanKoreksiAksi` | hidden + alasan | B | button only |
| 27 | AsalAi | Terima / Hapus | `putuskanDrafAiAksi` | hidden | B | **L-84** (below) |
| 28 | DrafAi | `draf-ai` | `fetch /api/draf-ai` | sumber (radio), **teks**, tujuan (checkboxes), jumlah, **hak** (checkbox) | D, own result slot (`role=alert`) | **L-125** (below); not a server action |
| – | bank, paket | GET filters | none | select | – | no refusal |

Counts (rows 1–28 of the table, by my reading): 9 are buttons with hidden fields only (9, 10, 12, 16, 20, 22, 24, 26, 27); 15 carry free typed text or numbers and are F1-candidates (1–8, 11, 13, 14, 15, 18, 19, 21); 4 are special (17 the file picker, 23 and 25 in `SoalKerja`, 28 `DrafAi`). The two GET filters are not counted. **F1's rule** (plan of record, 14 Dec): a form on a page a later unit rewrites converts in that unit on the foundation; the F1 foundation is `useBentuk` (client) + `tolakBentuk` (server) + `BidangTeks`/`GarisBidang`/`BidangBerkas`, used today only by `UbahJadwal` and, since M1, the reopening page's `GarisBidang` alone.

## 3 · The two findings, where they live

- **L-84** («Terima» gives no confirmation line, J6-2). `putuskanDrafAiAksi` (`soal-actions.ts:127`) redirects `c1h=ok c1=AI_DITERIMA c1s=<item>`. The page draws a line for a `c1` code through `kalimatKodeC1` (`src/lib/soal-layar.ts`), and **line 107 reads `if (kode === "AI_DITERIMA") return null;`**: the accept is deliberately silent, while `AI_DIHAPUS` has its line (`studio.ai.dihapus`, drawn at `paket/[course]/page.tsx:494` as `BarisHasil nada="ok"`, and a `FokusJudul` moves focus to the card at line 525). So the finding is reproduced by reading; closing it needs a key (`studio.ai.diterima` or similar; Daisy's), the `soal-layar.ts` row, and the page's `BarisHasil`. Reads this code: `selftest/c3w-layar.test.ts:133` (asserts `c1h=ok` and `c1=AI_DITERIMA` in the redirect: the code stays, so it should hold; a walk confirms) and `selftest/w1-galat-kontrak.test.ts`/`.golden.json` (hold the `soal-layar` text set: a new row is a restatement).
- **L-125** (after a refusal the rights statement comes back unticked while the source is kept, J6-5). `DrafAi.tsx:60` keeps `hak` as component state and unticks it **only** after `AI_DATA_PRIBADI` (line 111: `if (kode === "AI_DATA_PRIBADI") setHak(false)`), by design: «the source has to change» (its header comment). Every other refusal keeps the tick. **So on main the finding does not reproduce for the other codes by reading; it reproduces for the privacy refusal, and that refusal's own sentence (`galat.ai_data_pribadi`: «Hapus data murid dari sumbernya, lalu coba lagi.») does not say to tick again.** The plan said the L-125 control is confirmed at step 0: this reading says it is **a question, not a defect for the other nine codes**, and the choice for `AI_DATA_PRIBADI` is one of the two the finding names («Keep the tick, or say to tick it again»). Needs Z-UX's walk to confirm either way. Tests that read this: `c3w-layar.test.ts` (`data-draf-ai`), `c3w-jalur.test.ts`, `c3w-r3.test.ts`, `arb-l126.test.ts` (the idempotency key), `w1-galat-kontrak.test.ts`.

## 4 · Studio's missing-locale findings

- **The ratchet entry** (`selftest/arc-lokal.test.ts:35`): `"src/app/studio/_lib.ts": { jumlah: 1, pemilik: "S1 (the unused reader s at line 20 and the date helpers that default to id)" }`. `h1-judul.test.ts` imports `MASIH_ADA` only to assert `src/app/layout.tsx` is not on it. S1's acceptance removes the `_lib.ts` entry (the list only shrinks).
- **`_lib.ts:20` `export const s = (event) => t(event, "staff")`** (Indonesian whatever the reader chose): **no file imports it** (grep over `src` and `selftest`): it can go.
- **`when(iso, locale = "id", zona?)`** (`_lib.ts:125`) and **`outcomeLine(q, locale = "id")`** (`_lib.ts:115`): the callers that do not pass the locale draw Indonesian dates for an English reader. By reading: `paket/[course]/page.tsx` lines 312, 576 (the `when` handed to `SoalKerja`, used at `SoalKerja.tsx:414`), 707, 719, 735, 794, 802. All other callers (integritas, kanonik, tinjau, kunci, definisi, unggah, bank) pass `locale`. These are not flagged by the ratchet's scanner (it counts only the reader at `_lib.ts:20`), so «1» is the count it knows, and **seven call sites (all in `paket/[course]/page.tsx`: 312, 576, 707, 719, 735, 794, 802; the `SoalKerja.tsx:414` use is the injected `when` of line 576, the same site) are on the same finding by my reading; run: `tanggal("2026-10-09T00:30:00Z","cap","id")` gives «9 Okt 2026, 07.30 WIB» and `"en"` gives «9 Oct 2026, 07.30 WIB», so an English reader sees «Okt» on these dates**; none has a zone either (a school's zone is read for the other pages through `zonaStudio`).
- Copy-table coverage: **0 of 4,070 entries lack `en:`** (read from `src/lib/hle.ts`), so there is no missing key in the table; the Studio finding is a reader/locale one, not a missing translation. If Daisy's addendum names keys, they are additions.

## 5 · H1 components Studio uses

By reading (H1 merged in main): `pin-pill` ×9 in 5 files (`studio/page.tsx` 3, `integritas` 2, `paket/[course]` 1, `SoalKerja` 2, `AsalAi` 1), covered by `H1-PIL` and `H1-PILL-TEKS` (every pill has text); classless links in running text ×4 (`tinjau/page.tsx:129,143`, `DrafAi.tsx:96`, plus the tab link in `TabStudio`), which H1's opt-in underline rule (`H1-L01`) governs; the staff shell `CangkangStaf` + `NavKonteks` + `MemuatHalaman` (`layout.tsx`, `loading.tsx`); `BarisHasil`, `Kosong`, `HasilDi`, `TombolKirim`, `Ikon`, `TandaTautan`, `HalamanPenolakan`, `KonfirmasiBahaya`, `Teks`. S1 adds none of these; it must keep them intact (H1-G01, the cache/auth structural check, reads the diff's files).

## 6 · Grants, policies, definer reads, sign-in rules, migrations

**By this reading none changes.** Every Studio action is `supabase.rpc(…)` or an ordinary table write as the signed-in user (header of `actions.ts`: «Every action is a thin call to an existing database RPC… nothing here holds a privileged client»); the RPCs are `langkah_konten`, `validate_course_content`, `run_mcq_quality`, `acknowledge_finding`, `kembalikan_paket`, `create_release`, `freeze_release`, `publish_release`, `withdraw_release`, `create_course_revision`, `move_learning_assignment_release`, `grant_release_distribution`, `distribusi_tempat`, `withdraw_release_distribution`, `prepare_ingest_batch`, `confirm_ingest_batch`, `save_assessment_definition`, `record_integrity_review`, `record_question_health_review`, `ai_putuskan`, `buang_draf`, plus the question and note actions. L-84 adds a sentence, not a read. L-125 and the form conversion change client state and the shape a server action returns (`HasilBentuk`, the typed values given back), not who may call what. **So the role × object matrix and the exceptional-access checks are not required content** under the plan's rule (required only if S1 changes a grant, policy, definer read or sign-in rule); if the build finds one it must stop and say so. **Migrations: none expected; this step finds none needed.** One boundary note for Sharon: converting a form that returns typed values makes the **returned field names** the check (F-1: «no action result returns a field named like a secret»; `F1-B04` reads every `tolakBentuk(` call). No Studio field is a secret by name (alasan, catatan, judul, isi, numbers); the `isi` fields of the two upload forms carry pasted package text up to the action's `BATAS` and would come back whole.

## 7 · Which tests and audit files read Studio markup or strings

By name match (53 test files mention `src/app/studio`, `components/studio`, `/studio` or a `studio.*` key; 23 `audit/` and `scripts/` files mention Studio). By the form ids and markers the conversion would touch:

| What a conversion could change | Read by |
|---|---|
| `definisi-baru` | `studio3b.test.ts`, `z-ux.test.ts` |
| `izin-beri`, `izin-tarik` | `studio3b.test.ts`, `e4a-app.test.ts`, `d168.test.ts` |
| `koreksi-<id>` (kanonik, paket) | `e4a-app`, `e4b1-app`, `penutupan`, `d168`, `ard-menunggu-db`, `audit/e4a-penerima.mjs`, `audit/admin-ujung.mjs`, `audit/staging/golden-school-pentadbiran.mjs` |
| `integritas-sinyal-<id>` | `b5.test.ts`, `audit/staging/golden-school-b5.mjs` |
| `kunci-tolak` | `c1w-layar.test.ts` |
| `form-mudah`, `form-terstruktur` | `studio3b.test.ts` |
| `kesehatan-<item>` | `experience.test.ts`, `bob41.test.ts` |
| `data-draf-ai`, `AI_DITERIMA` | `c3w-layar.test.ts` |
| `SimpanIsian` | `penutupan.test.ts`, `e7-app.test.ts` |
| `outcomeLine` | `experience.test.ts`, `e4a-app`, `studio3a`, `studio3b`, `z-ux`, `galat.test.ts` |
| the heaviest Studio readers by hit count | `experience.test.ts` (90), `studio3a` (60), `app.test.ts` (46), `studio3b` (41), `c1w-layar` (37), `retro` (30), `c2w-catatan-layar` (28), `ard-menunggu-app` (22), `z-ux` (21), `fable22` (20), `c3w-z` (17), `e4d-app` (14) |
| the ratchet | `arc-lokal.test.ts` (the entry), `h1-judul.test.ts` |
| journeys | `audit/journey.mjs` and `audit/staging/journey.mjs` (the Studio steps), `audit/studio-ujung.mjs`, `audit/staging/golden-school-studio.mjs`, `audit/b5-ujung.mjs`, `audit/rb-ujung.mjs`, `audit/e7*.mjs` |

The K1 lesson applies: before freeze, a sweep of `audit/` and `scripts/` for every old Studio line the build changes (the accept line, any restated key), and **the whole suite** (not targeted tests) because shared markup and the copy table other tests read change (plan of record, 15 Dec lesson).

## 8 · What S1 would build (proposal, for Sharon's and Bob's rulings)

1. **L-84:** a confirmation line on «Terima» in `soal-layar.ts` + the page, announced (`BarisHasil nada="ok"`), focus where `AI_DIHAPUS` puts it; one new key (Daisy's words; EN too).
2. **L-125:** per §3, a ruling needed; my recommendation: keep the tick for every refusal, and for `AI_DATA_PRIBADI` untick it **and** say so in the refusal's sentence (one sentence change, Daisy's) or keep it ticked; Z-UX walks the case first.
3. **Form conversion (F1 foundation):** a ruling needed on the set. By my reading the 15 F1-candidates in §2 convert in one pattern; the 9 button-only forms need no field line; `DrafAi` and `SoalKerja` stay on their own results (DrafAi is a client fetch to a handler, SoalKerja already `noValidate` with its own `MASALAH` list) unless Sharon rules otherwise. The cost to name: every conversion changes the markup that the tests in §7 read.
4. **Locale:** remove `_lib.s`; pass the reader's locale (and the school's zone where the page has one) to the seven `when()` sites; drop the `MASIH_ADA` entry; the ratchet then reads empty for Studio.
5. **No migration, no grant, no handler change** (`/api/draf-ai` and `/api/assets/*` untouched).

## 8b · Code → field list

The per-form list of which refusal code names which field (Daisy's request, Bob 04:40Z) is `S1-CODE-FIELD-LIST.md` in this folder. Its finding: almost no Studio code names a field; `ACTION_INPUT_INVALID` is one code for at least a dozen different database refusals. A per-field line needs a new specific code, a server pre-check from the typed input (as M1), or stays at form level. Also: with `noValidate` a blank reason on a release move reaches the database and no pattern names it (to measure).

## 9 · Questions

1. **Form set** (§8.3): which of the 15 convert, and do `DrafAi` and `SoalKerja` stay out? This decides the size of the whole-suite restatement list.
2. **L-125** (§3): reading says nine of ten refusals already keep the tick. Is `AI_DATA_PRIBADI`'s untick the finding, and which of the finding's two answers does Sharon want?
3. **L-84 wording and focus:** a new key for Daisy, and the focus rule (the card, as for the discard).
4. **Locale sites** (§4): seven `when()` calls without a locale are on the same finding by my reading, while the ratchet counts one. Does S1 close them (my proposal), and does the ratchet's scanner get an extension (outside S1: it is a test)?
5. **Whole suite:** S1 changes the copy table and shared form markup, so the full static gate and S2 before freeze, as the K1 lesson says. Confirmed?

## 10 · The author journey (owner direction, plan of record 726bb11f): accept an AI draft → one announced confirmation → correct and resubmit a refused form

By reading (a hypothesis until Z-UX's walk); every step names the file that does it.
1. **Open** `/studio/paket/[course]` as an author of the package (CAN_DRAFT in the package's school) whose school holds the AI entitlement. The «Buat draf soal dengan AI» button is `DrafAi` (`components/studio/DrafAi.tsx`), drawn only where the entitlement is held.
2. **Ask for drafts.** `DrafAi` posts JSON to `/api/draf-ai` (`route.ts` → `buatDrafAi`, `lib/ai/jalur.ts`). The provider is the stub (`lib/ai/stub.ts`, deterministic: «Soal latihan i: <objective>», four options, one key), selected only under `PINTAR_AI_STUB_HARNESS=1` (`lib/ai/pilih-penyedia.ts`); without the flag the answer is `AI_TIDAK_TERSEDIA`. On success `DrafAi` says how many are ready and `router.refresh()`; focus goes to the first new card (`FokusSoal`).
3. **A card in waiting** shows `AsalAi` (`components/studio/AsalAi.tsx`): the chip «BELUM», provenance, «Menunggu keputusan Anda», and two forms: «Terima» and «Hapus» (the second behind `KonfirmasiBahaya`).
4. **«Terima»** → `putuskanDrafAiAksi` (`soal-actions.ts:110`) → rpc `ai_putuskan(p_item, p_keputusan)` → `redirect(alamatSoal(course, {pelajaran, c1h:"ok", c1:"AI_DITERIMA", c1s:item}))`.
5. **The confirmation, today and after.** Today: `kalimatKodeC1("AI_DITERIMA")` is `null` (`soal-layar.ts:107`), so no line is drawn and only the chip changes. After S1: a `BarisHasil nada="ok"` at the card (`paket/[course]/page.tsx:521`, the branch `c1Kalimat && sp.c1s === q.id`, which also draws every other card result), with Daisy's `studio.ai.diterima_baris` («Soal {i} diterima.» / «Question {i} accepted.»; `{i}` = the question's position in its lesson; no «✓» in the key: `BarisHasil` adds it). `BarisHasil nada="ok"` is `role="status"` (its header). **Exactly once, by reading:** the top line (line 457) draws only when `!sp.c1s`, and `c1s` is set here, so the top line stays off; line 494 is `AI_DIHAPUS` only; so one line, at the card. It reappears on a reload of the same address (the result is in the query) and stays one. `FokusJudul` (line 525) moves focus to the card once. Z-UX's S1-L84 step checks this on the running page.
6. **Correct and resubmit a refused form.** Two instances on this journey, both walked by Z-UX (their plan §4 steps 5, 6): (i) the AI request itself, unticked rights box → `AI_HAK_SUMBER` (nothing reserved), the refusal in the form's result slot (`role="alert"`), values kept in component state (`DrafAi.tsx`: `hak`, `teks`, `dipilih`, `jumlah`), the author ticks the box and sends again with a new key (an answered refusal forgets its key: `arb-l126.test.ts`); (ii) a redirect form, e.g. «Tarik izin» without a reason or «Tolak» a key correction without one: the refusal comes back as `?hasil=gagal&kode=…#section`, `SimpanIsian` puts back what was typed, the author completes it and sends again.

## 11 · Per form: which typed values come back on a refusal, whether anything sensitive is echoed, and the test that proves it

**What the server puts in a refusal's response.** For every redirect form: only `bagian`, `hasil`, `kode`, a reference (`ref`, 6 characters, only for a code nobody named), the acted row's uuid (`baris`, uuid-checked), a list page number (`hal*`, 1–99999), `n` (a count for a success), and for an upload up to five `masalah` entries as `code:sheet:row` (`queryHasil`, `lib/galat-kontrak.ts:497`). **No typed value is in the address or the body.** Read back, the query «trusts nothing» (an unknown code, ref or count is dropped). The `/api/draf-ai` response is `{ok, kode, items?, terkirim?}` (no typed text). The proof today: `PENUTUPAN-V01` reads every Studio page for the `<SimpanIsian form=… ditolak=…>` of every form holding a field and that the component uses no `localStorage`, cookie or `fetch`; `e7-app.test.ts` (lines 620–632) drives `isianDari`/`pulihkanIsian`: a file and a secret are not kept, another person is given nothing back, another item's form is given nothing back; `galat.test.ts`/`w1-galat-kontrak.test.ts` hold the code set and the query's trimming. **I have not found a test that reads a refusal's real response for the absence of a typed value on Studio** (the M1 `M1-F02` does that for the reopening form); S1 would add that proof for the converted forms.

**Where the typed values live.** Redirect forms: the browser tab's `sessionStorage` through `SimpanIsian` (written at submit, read and deleted at the next draw, put back only when the page says this form was refused, only for the same person and only when the hidden fields still match; never a file, never a `password`-type field). That is **client-only and never in a response**; it includes the whole text of a pasted package (`isi`) and the free reasons and notes. `DrafAi`: component state in the page (nothing is stored). The F1 foundation (if the forms convert): the server action returns the values it was sent to the same form (`tolakBentuk(prev, fd, nama, kode, bidang)` → `nilai`), so **the response WOULD carry typed text**: a different property from today's, which is why F1-B04 reads every `tolakBentuk(` call for a field named like a secret; no Studio field is one by name, and the two upload `isi` fields can be large.

(Column «Test that proves it today»: `PENUTUPAN-V01` and `e7-app.test.ts:620–632` were opened and read; the other names are the tests that carry that form's id or markers by grep (§7) and were **not individually opened to confirm they assert the typed values**: S1's build record names the exact assertion per form.)

| Row | Typed values the author needs back | Returned today by | Sensitive? | Test that proves it today |
|---|---|---|---|---|
| 1, 4 (catatan) | note, decision | `SimpanIsian` (tab) | free text, an integrity note may name a person: tab-local only | `PENUTUPAN-V01`; `b5.test.ts` (the integrity form) |
| 2, 3 definisi | all numbers, title, mix, mode, switches | `SimpanIsian` | no | `PENUTUPAN-V01`; `studio3b.test.ts`/`z-ux.test.ts` (`definisi-baru`) |
| 5, 6, 7, 8 kanonik, paket | reason, chosen release / school | `SimpanIsian` | no | `PENUTUPAN-V01`; `e4a-app`, `d168` |
| 11 tutup | cause | `SimpanIsian` | no | `PENUTUPAN-V01`; `e7-app.test.ts:74` |
| 13 tolak | reason | `SimpanIsian` | no | `PENUTUPAN-V01`; `c1w-layar.test.ts` |
| 14, 15 unggah | the pasted package text `isi` | `SimpanIsian` | **a pasted package could hold personal data**: stays in this tab's storage only; not in any response today | `PENUTUPAN-V01` |
| 17 picker | nothing (a file is never kept) | – | – | `e7-app.test.ts:625` (a file is not kept) |
| 18, 19 notes | note | `SimpanIsian` | free text | `c2w-catatan-layar.test.ts` |
| 21 alasan | reason | component state (`useActionState` result) | no | `studio3a.test.ts` |
| 23 question form | every field | the question page's own state + `SimpanIsian` | no | `c1w-layar.test.ts` |
| 28 DrafAi | objectives, number, excerpt, rights tick | component state; `hak` cleared only after `AI_DATA_PRIBADI` | the excerpt could hold student data: that is the refusal's reason; not stored | `c3w-layar.test.ts`, `arb-l126.test.ts` |

## 12 · Z-UX's two questions (his walk plan, `claude/audit-79-world` 23e6cea5)

**(a) How the walk world gets an accept-able draft.** A draft question put into the fixture directly is **not** accept-able: `ai_putuskan` reads the question's provenance row in `ai_asal_soal` (with its `isi_sha256`; the function was read only in part, so whether it also checks `ai_penerimaan` and the entitlement is not confirmed); a plain ingested draft has no provenance row and by reading would be refused. The two ways that work: (1) **the stub harness**: the app started with `PINTAR_AI_STUB_HARNESS=1` (the only thing that selects the stub; `selftest/run.ts:1591` sets it for the app the selftest starts, and the CI jobs that run the suite), the school holding an `ai_opsi` row and an entitlement (`c3w-layar.test.ts` builds exactly that, «hak()» at its head, as a committed world it removes), and the walk pressing «Buat draf soal dengan AI» on the package page: the stub answers deterministically (count = the number asked, «Soal latihan i: …»); (2) a fixture that inserts `ai_asal_soal` rows with their hash by SQL. I recommend (1): it is the one the test already uses and it also exercises the form, the idempotency key and the allowance. **The walk app must be started with the flag**; if the journey world's app is not, `AI_TIDAK_TERSEDIA` comes back and no draft exists. I did not check how the audit-79 world starts its app (outside this tree).

**(b) Which persona sees which page** (`src/lib/studio-tab.ts`, CR-87; the page redirects anyone else to `/studio`):

| Page | Seen by | Notes |
|---|---|---|
| `/studio/kanonik` and `/studio/kanonik/[terbitan]` | **CAN_DRAFT or CAN_ASSIGN_LEARNING**: Guru, Kepala departemen, Admin sekolah, Admin platform | inside it, «Beri izin» and «Tarik izin» are **Admin platform (SYSTEM_ADMIN) alone**; «Pindahkan» is shown to the holder of the capability |
| `/studio/integritas` | **CAN_REVIEW_INTEGRITY**: Kepala departemen, Admin sekolah, Admin platform; **never a teacher** | |
| `/studio/tinjau` | **CAN_REVIEW**: the reviewer (never the author's own work); the wrong-key report section only for a school administrator (CAN_PUBLISH) | `/studio/tinjau/kunci/[koreksi]`: a reviewer or the platform; anyone else gets `HalamanPenolakan` |
| also: `/studio/definisi` | Admin sekolah or Admin platform holding CAN_DRAFT | |
| `/studio/bank` | CAN_DRAFT or CAN_REVIEW_QUESTION_HEALTH (Question Health review: the reviewer's) | |
| `/studio/unggah` | CAN_DRAFT; the JSON package: Admin platform alone | |
| `/studio/paket/[course]`, `/studio/pratinjau/[pelajaran]` | the package's school's authors (CAN_DRAFT); a school receiving it by distribution sees the preview | |

## 13 · Selftest and journey-script lines that read Studio wording (for the case-insensitive search before freeze)

`scripts/s1/wording-readers.py` takes every copy-table key beginning `studio.` or `galat.ai_` (701 keys), both languages, and searches `selftest/`, `audit/` and `scripts/` (628 files) case-insensitively for the key name and for each text's first 28 characters (only a head of at least 14 characters with a space, so a single word like «Sertifikat» does not match function names). Output: `S1-WORDING-READERS.txt` (98 files, `file<TAB>hits<TAB>line:key…`). **It is a superset**: a sentence shared with a non-Studio screen is also reported. The heaviest, for orientation: `selftest/experience.test.ts` (144), `audit/journey.mjs` (95), `c1w-layar` (89), `studio3a` (84), `c2w-catatan-layar` (62), `audit/staging/golden-school-studio.mjs` and `audit/studio-ujung.mjs` (56 each), `e7-kata.json` (45), `audit/staging/golden-school-admin.mjs` (38), `z-ux.test.ts` (37), `studio3b` (33), `audit/staging/journey.mjs` (28). **Before freeze** the search is repeated for the texts the build actually changes (the accept line, any restated key and sentence), case-insensitively, over `selftest/`, `audit/`, `scripts/` — the K1 lesson (a three-word sweep missed a two-word line).

**Missing translations:** both keys per addition; today 0 of 4,070 entries lack `en:`; the eight keys of Daisy's `ars1-harapan.json` (L-84 line; the key-correction page's «sesi → pengerjaan» and `.satu` forms) are added in both languages in `hle.ts`, and `HleEvent` gets each (the type union is the checked list: a key in one language only does not compile).

## 14 · Unchanged behaviour, reuse, and coverage (owner guidance 04:55Z, within the existing mapping; Bob's rulings of 04:47Z applied)

### 14.1 What S1 must not change
- **Authority and the database:** no migration, grant, policy, definer read, RPC signature or sign-in rule; every Studio action stays a thin call to the same RPC or table write as the signed-in user, with the same `wajibDalamKonteks` context check before it and the same «never trust a 2xx» read-back (`actions.ts` header).
- **Handlers:** `/api/draf-ai` (`route.ts`: request shape, `AI_PERMINTAAN_TIDAK_SAH` 400, `DRAFT_NOT_ALLOWED` 401, `CONTEXT_OTHER_PLACE` 409, 422 for a refusal, the order of steps in `buatDrafAi`, the stub only under the flag) and `/api/assets/*` (S4's; S1 only reads its two calls: `PanelUnggah.tsx:169`, `pratinjau/…:66`).
- **The code contract:** no new server code (Bob Q1); `KODE_*` sets, `kodeGalat`, `POLA_*`, `queryHasil` (what a refusal's address carries: `bagian`, `hasil`, `kode`, `ref`, `baris`, `hal*`, `n`, `masalah`), and the redirect addresses the other tests read (`c1h`, `c1`, `c1s`, `c1m`, `tutup=`, `kode=`): `AI_DITERIMA` stays the code in the redirect (`c3w-layar.test.ts:133` reads it); the new line is drawn from it.
- **The nine button-only forms** (rows 9, 10, 12, 16, 20, 22, 24, 26, 27 of §2): no change except that row 27's «Terima» gains the confirmation line; «Hapus» keeps its line and its `KonfirmasiBahaya`.
- **Every refusal that already keeps input** keeps it, by the same means, until a form converts: `SimpanIsian` (tab-local), `DrafAi`'s component state, `SoalKerja`'s own `c1m` list and its `noValidate`; a converted form must keep at least what it kept (§11).
- **`DrafAi` and `SoalKerja` keep their mechanisms** (Bob Q1): client fetch with `role="alert"` result slot and the question form's problem list; S1 adds only proof for them.
- **H1's output:** the 9 `pin-pill`s with text, the opt-in link underline, the staff shell (`CangkangStaf`, `NavKonteks`), `loading.tsx` → `MemuatHalaman`; the document title through `generateMetadata`.
- **Words that are not changed:** Daisy's eight keys are the only additions; the 4,070 existing entries stay byte-identical except where a restated sentence is her ARS1 row (`studio.kunci.dampak`, `.dampak.terbuka`, `.konfirmasi.tanya`, `.selesai` + their `.satu` forms); the other families' digest tests (M1-D01-style) stay green.
- **Locale behaviour elsewhere:** the shared `MASIH_ADA` ratchet scanner and the other entries (`Halaman.tsx`, `evaluasi/page.tsx`, `konfigurasi/page.tsx`) are not touched (Bob Q4).

### 14.2 Reuse, per build item (what already exists; nothing new is invented)
| Build item | Provided already by |
|---|---|
| L-84 confirmation line | `BarisHasil nada="ok"` (role status, opens with ✓; `components/BarisHasil.tsx`); `FokusJudul` (`components/studio/FokusJudul`, already used at `paket/[course]/page.tsx:525` for a success); the card-result branch at line 521; `kalimatKodeC1` map (`soal-layar.ts`, the `AI_DIHAPUS` row is the pattern); Daisy's key `studio.ai.diterima_baris` |
| 15 typed-field forms on the foundation | F1: `useBentuk`, `tolakBentuk`, `BidangTeks`, `GarisBidang`, `BidangBerkas`, `idBidang`/`idGalat` (`src/lib/bentuk.ts`, `components/bentuk/*`); `UbahJadwal` is the worked example; `integritas/page.tsx` and `definisi/page.tsx` already import `BidangTeks`; F1-B04 (the returned-field-name check), `PENUTUPAN-V01` (to restate) |
| A line by its field where the code already names one | the existing sentences Daisy lists (`studio.koreksi.galat.correction_reason_required`, `studio.terbitan.kode.release_reason_required`, `studio.catatan.galat.note_text_invalid`, `galat.definition_*`, `studio.soal.v.*`); `kunciKode`/`kunciKodeKoreksi`/`kunciKodeSoal`/`kunciKodeCatatan` |
| Form-level line elsewhere | `outcomeLine` + `BarisHasil` as today (`studio/_lib.ts:115`) |
| A server pre-check for a blank field, if Sharon and Bob later choose it | M1's pattern: `bidangIsianBukaKembali` (one pure function over typed input, before the call; `src/lib/buka-kembali.ts`), the door's code-only redirect, `M1-F01`/`M1-F02`/`M1-F04` as the proof shapes. **Not in S1 by Bob's Q1** |
| Typed values kept after a refusal | `SimpanIsian` and `src/lib/isian.ts` (kept as is for forms that do not convert) |
| Locale and zone | `currentLocale()`, `kataStudio(locale)`, `when(iso, locale, zona)`, `zonaStudio`/`zonaDari` (`_lib.ts`), already used by seven pages |
| Dead reader removal | `_lib.s` has no importer; the ratchet's list shrinks; a Studio-scoped assertion in S1's own test (Bob Q4) following `arc-lokal.test.ts`'s method (`bandingkanDenganDaftar`) and `h1-judul.test.ts`'s «not on the list» check |
| Tests and plants | the K1/M1 pattern: red first on the unconverted tree, a plant per assertion, an exact-line check of journeys; `M1-D01`'s digest of untouched texts |
| Key-correction page words | Daisy's `ars1-harapan.json`; the `.satu`/`.banyak` choice already used by `studio.kunci.selesai.kelas_mulai.*` |

### 14.3 Coverage: the 12 routes and the `studio/_lib` exemption, with where each is verified
| Route | Changed by S1? | Verified by (today) | To add or restate |
|---|---|---|---|
| `/studio` | no form; locale/shell unchanged | `studio3a.test.ts`, `experience.test.ts`, `audit/journey.mjs` | Z-UX S1-B (reading pass) |
| `/studio/bank` | rows 1 (convert), filter | `experience.test.ts` (`kesehatan-`), `bob41.test.ts` | restate those reading the form; S1-B |
| `/studio/definisi` | rows 2, 3 (convert) | `studio3b.test.ts`, `z-ux.test.ts` (`definisi-baru`) | restate; S1-B |
| `/studio/integritas` | row 4 (convert) | `b5.test.ts`, `audit/staging/golden-school-b5.mjs`, `audit/b5-ujung.mjs` | restate; S1-D |
| `/studio/kanonik` | rows 5, 6, 7 (convert) | `studio3b`, `e4a-app`, `d168`, `audit/e4a-penerima.mjs` | restate; S1-D |
| `/studio/kanonik/[terbitan]` | none | `studio3b.test.ts` | S1-D (reading pass) |
| `/studio/paket/[course]` | L-84 line, row 8, seven `when()` sites, AI forms | `c3w-layar`, `c1w-layar`, `c2w-catatan-layar`, `studio3a`, `e2a-app`, `e4a-app`, `d168` | new: accept-line test, locale site test; Z-UX S1-A |
| `/studio/pratinjau/[pelajaran]` | none (reads `/api/assets/read-url`) | `studio3a.test.ts`, `audit/journey.mjs` | S1-B (reading pass) |
| `/studio/tinjau` | row 11 (convert) | `e7-app.test.ts:74`, `audit/staging/golden-school-admin.mjs` | restate; S1-C |
| `/studio/tinjau/kunci/[koreksi]` | row 13 (convert), Daisy's «sesi → pengerjaan» and `.satu` words | `c1w-layar.test.ts`, `c3w-z.test.ts`, `e7-kata.json` | restate; S1-C |
| `/studio/unggah` | rows 14, 15, 17 (convert/keep) | `studio3b.test.ts` (`form-mudah`, `form-terstruktur`), `audit/studio-ujung.mjs`, `audit/journey.mjs` | restate; S1-B |
| `/api/draf-ai` | none (the handler is untouched) | `c3w-layar.test.ts`, `c3w-jalur.test.ts`, `c3w-r3.test.ts`, `arb-l126.test.ts` | the same, green and unedited: that is the proof it did not change |
| `studio/_lib.ts` exemption | `s` removed, `MASIH_ADA` entry dropped | `arc-lokal.test.ts` (the ratchet reads «a file on the known list no longer has a finding; remove it»: it **turns red until the entry is removed**, so the removal is forced) | S1's own Studio-scoped assertion (Bob Q4): no `export const s` and no `when(`/`outcomeLine(` call without a locale in `src/app/studio` and `src/components/studio` |

Everything above is by reading; none of it was run.

## 15 · CORRECTION (16 Dec 05:15Z, found while building): the «seven `when()` sites» are not missing a locale

`paket/[course]/page.tsx:122` defines its **own** `const when = (iso) => tanggal(iso, "cap", locale, zona)`, which shadows `_lib.when`; the seven calls I listed (312, 576, 707, 719, 735, 794, 802) and `SoalKerja.tsx:414` (the injected function) all resolve to that local closure, which **does** pass the reader's locale and the school's zone. My §4 and the notes to Daisy, Sharon and Bob read them as calls of `_lib.when` without a locale: wrong. I ran `tanggal()` in both languages (true) but did not check what the calls resolve to. **What the build found:** making `locale` a required argument of `_lib.when` and `outcomeLine` (no default) leaves `tsc` clean, so **no caller omits it**; the shared scanner (`W1-L01`) reports Studio's only finding as `_lib.ts:20` (the dead reader `s`). So S1's locale work is: remove `s` and its ratchet entry, and the required-locale change that makes an omission a compile error; there is no date drawn in Indonesian for an English reader on the package page. Daisy's §3 («no missing locale left in Studio») is therefore right for dates as well as words; I withdraw my refutation of it.
