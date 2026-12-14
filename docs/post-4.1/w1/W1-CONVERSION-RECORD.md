# W1 · conversion record (what changed, by hand, and which pinned tests were restated)

**Status: record of the build on `ar79/w1-fill`, from main `8598a1e5`. L1 (`scripts/w1/l1.mjs`) has 0 unapproved differences against step 0; every approved difference and its reason is in `W1-L1-APPROVED.json`. The two sites that fill the pair `{jam}`+NBSP+`{zona}` (`konfigurasi/page.tsx:166` and `:1622`) are NOT converted: they wait for Daisy's `{jam_zona}` decision (step-0 record, §2).**

## 1 · What was converted, and how
- **Tool (`scripts/w1/convert.mjs`):** 226 chain sites by AST rewrite, per directory, typecheck and L1 before each commit. The helper's value type is `string | number | null | undefined`; a value of any other type fails the typecheck, so none was converted silently.
- **By hand (listed in the L1 approval file):** the chains split across a ternary or a partner (correction notice, putusan rows, the last-check sentence, the certificate state sentence), the three removals of a gap with its lead-in (`tanpaCelah`), the leading-tick removal (`tanpaCentang`), the cut-at-a-gap layouts (`pecahDiCelah`), and every `split("{x}")` filler or element placement of the 20 other uses (`isi`, `isiSambung`).
- **The 23 other uses, all converted: 20 in the hand pass of the other uses, 3 earlier together with the site they belong to** (`galat-kontrak.ts` `{n}`, the presence test, now `adaCelah`, in the galat-kontrak commit; `CetakKeadaan.tsx` `{alamat}`, now `isiSambung`, with the certificate-state chain; `DrafAi.tsx` `{judul}`, now `isiSambung`, with its chain). The step-0 count of 23 is the base tree's; the count of 20 was what was still unconverted when that pass began.
- **Retired fillers (nine definitions, 58 calls):** local `isi` in `uji-cepat/hasil`, `studio/paket` (`isi`, `isiK`), `FormAktivasi`, `SoalKerja`, `CatatanPeninjau`, `AsalAi`; `Koleksi.kata`; `pengerjaan-tampil.isi` (four importers); `pendataan-kontrak.isiKalimat`; the regex filler in `PeriksaDaftar` (now `isiBaris`, which formats a number with the locale and calls `isi`).
- **Helper additions beyond step 0 (all in `src/lib/isi.ts`, with cases in `W1-I02`):** `tanpaCelah`, `pecahDiCelah`, `tanpaCentang`. They exist because rule R4 refuses any `.replace`, `.split` or `.indexOf` on a copy-table sentence outside the helper module.
- **Six local names `isi` renamed** (`ringkasanIsi`, `bagian`, `isiHalaman`, `isiPerLangkah`, `teksAlasan`, and the prop destructure `isi: catatan` in `KomposisiPengembangan`) so the helper's name is free; no behaviour change.

## 2 · Pinned tests restated (source-form pins; the intent of each is unchanged, only the text it reads)
Each reads a page or component source and pinned the old chain text. The restatement keeps the same sentence key and the same fills, in the new form. None was skipped, loosened or deleted. Found by the full static run (25 failures, all caused by this change; the 8 environment failures of the local static gate are identical on clean main).

| Test | File | What the pin reads now |
|---|---|---|
| ARC-C203, C204, C208 | `arc-c2.test.ts` | `isi(s("hasil.ulang_berjalan"), { m, n })`; `isi(s("mengajar.kesempatan.sebelumnya"), { n`; `isi(s("mengajar.baris.putusan"), { putusan: s(\`siklus.putusan.…\`) })` |
| ARC-L1668 | `arc-l166-kata.test.ts` | `: isi(s(kunciKodePengerjaan(k)), { kelas: kelasNama ?? "" })` |
| ZONA-03 | `zona.test.ts` | four `isi(sl("config.pemeliharaan.…"), { zona: kataZona(zonaPm) })` |
| MENGAJAR3-HASIL-01 | `mengajar3.test.ts` | `isi(s("mengajar.cepat.hasil.dasar"), { n, total, benda })` |
| B5A-LAPORAN-K01, LAPORAN-KELAS-PD-01 | `b5a.test.ts` | `isi(s("laporan.cakupan.…"), { waktu })`; the renamed `ringkasanIsi` |
| B5-CABUT-K01 | `b5.test.ts` | `{isi(s("sertifikat.cabut.tombol"), { nomor })}` |
| B6C-PRINT-01, D168-D2-1 | `b6c`, `d168` | `namaBerkas(isi(t("sertifikat.berkas", …), { kursus: course }))` |
| R3-SOAL-01, R3-A5-01 | `retro.test.ts` | `studio.soal.posisi"), { i, n }`; `isi(sl("studio.soal.alasan_ditarik"), { x })`; `isi(s("koleksi.kosong.judul"), { benda })` |
| A1-K02 | `a1-layar.test.ts` | `{isi(kata("sync.waktu_ditambah")` |
| C1W-K02 | `c1w-layar.test.ts` | `isi(s(status.meaning), { sekolah: row?.institution ?? "—" })` |
| A2B-B01, H01, C01, E03 | `a2b-batas.test.ts` | the one `isi` over the chosen last-check sentence; `jam: jamPenuh(…)`; `kapitalAwal(isi(s("…arti"), { untuk }))` and the «every use fills {untuk}» lookahead now `(?!, { untuk })`; `daruratKelas ? isi(sl(…akhiri_tanya"), …` |
| Z-M1M2-01 | `z-ux.test.ts` | `<BarisHasil nada="netral">{isi(kata("pengerjaan.pulih.perlu_izin_isi"), { judul })` |
| C3W-K01 | `c3w-jalur.test.ts` | `{isi(s("studio.ai.bekerja"), { n })}` |
| ARD-A07 | `ard-menunggu-app.test.ts` | `isi(s("studio.state.explain.ACTION_REQUIRED"), { langkah:` |
| KC1-A02, KC1-A03 | `kc1-app.test.ts` | `n: angka(d.penugasan_dilewati`; `{ kelas: n.kelas_dilewati.join(", ") }` |
| L151-S06 | `arb-l151-layar.test.ts` | executes `isi` of `src/lib/isi.ts` (folded `isiKalimat`) with the same six cases; reads `isi(s("pendataan.…` |
| F06-S04 | the manifest | the `proves` text of the new W1 entries now names the artefact it executes |

## 3 · Still to do
The two pair sites (Daisy); the rules R1–R6 with a plant each (the red is the base tree: 274 + 9 + 20); G2a (parts ii and iii) on the pinned list; the non-site hunk run over the whole branch; L3 on synthetic fixtures and the targeted render tests with `$` values for the files Sharon named; the family walks; G2b (Daisy's 29 words) as its own commit; the full preflight on the frozen tree.

## 4 · G2a, as built (selftest/arc-lokal.test.ts, W1-L01/L02)
- **(i)** 7 of 307 calls of the lookup `t(…)` without a locale, in the five files `studio/_lib.ts`, `app/layout.tsx` (twice), `pelajaran/Halaman.tsx`, `evaluasi/page.tsx`, `konfigurasi/page.tsx` (twice): reproduced from W1-DESIGN.md §6.
- **(iii)** a function whose `locale` parameter defaults to `"id"` or is optional, called without it from a page or a component (src/app outside api, src/components outside email): **0 calls on `8598a1e5`**. W1-DESIGN.md §6 said «9 of 20 calls of `when(…)` omit it» in Studio; that reading is **withdrawn**: the calls in `studio/paket/[course]/page.tsx` and `studio/kanonik/page.tsx` are to a page-local `when` that already closes over the locale (or pass it), not to the default-`"id"` `when` of `studio/_lib.ts`. The email builders and the API routes keep their defaults (three calls of `tanggal(…, "resmiJam")`), listed here, not in the check.
- **Enforcement** is on every file except the five files above (the known list `MASIH_ADA`, with the unit that owns each repair); the list may only shrink, and a file outside it with a finding fails the test. This is the pinned-list shape Sharon asked for, written as an exact list of the exceptions instead of a list of the 532 passing files, so a new file cannot escape the check by not being on a list.
- **Not covered, and said in the test header:** a component PROP `locale` that defaults to `"id"` and a caller that omits it (a JSX attribute); parts (ii) (one reader per page) and (iv) (literal visible text) of W1-DESIGN.md §6.

## 5 · G2b, as built (Daisy's AR-G words, her ARG-KATA.md §5.1 at `8cfb9ea7`; a commit of its own)
- **29 keys** changed exactly as her table gives them (ID and/or EN); a word-level diff of every key against its old text shows only the retired word changed (plus her two decided ENs: «Participants» → «Students» and «Demonstration» → «Public Demonstration»). `arc-kata.test.ts` enforces `AR-G` (`DITEGAKKAN`); a plant per enforced AR-G rule puts the retired word back into one key (all seven are caught). Red first: with the rules on and the old texts, ARC-K01 reports **29** retired words; with her texts, 0.
- **`{jam_zona}`** in three keys (Daisy accepted `config.pemeliharaan.perpanjang.sekarang`; `galat.maintenance_extended` and `galat.maintenance_extend_not_later` carry the same pair and share its reader, asked of her at 14:55Z: **awaiting her word**).
- **Pins restated because her decision supersedes the older word** (each pinned the old text): CI2-K01 («Learners» → «Students»), C2W-K01 (the catatan hint, EN), B5A-PIMPINAN-K01 («Peserta» → «Murid» on the leaders' figures: the pin said «Terminology v1's approved words, ruling 8»; the AR-G rule `peserta-di-halaman-pimpinan` (L-23) is the later decision; **named here for Sharon and Bob to confirm**), A2B-E01 (`{jam_zona}`); six digests of W1-G01 recaptured (see its header).

## 6 · L3 for the files Sharon named (condition 4), as built
- **Rendered with synthetic `$` values** (`selftest/w1-render.test.ts`, W1-X01..X03, Indonesian and English): `AkunPlatform` (the new-credential line and its link for a class-card person and a staff person; the «already suspended» and «already closed» refusals with their date; the refusal without one), `KartuUlang` (the locked learner's neutral line), `CariTunggu` (both count sentences). The typed name holds `$&`, `$'`, `` $` ``, `$$` and `{x}`; it is drawn as typed, never «undefined», never an unfilled gap. **Plant:** `KartuUlang` put back to `.replace("{nama}", name)` is refused by W1-X02 («an unfilled gap is drawn: {nama}», the `$&` expansion).
- **`galat-kontrak.ts`:** W1-G01/G02 (198 codes).
- **UNEXERCISED by a render, each with the reason:** the six sites of `FormAktivasi` (`aktivasi.kelas.banyak.*`, the staff row: drawn only after client state, a class chosen and a list read, which a static render does not reach; the values are counts, a date, and the class names joined by `daftarKata`), `FormCabut` (the button inside an open confirmation; a certificate number), `FormTerbitUlang` (the preview inside an open confirmation; percentages), and the five sites of `pengerjaan-kontrak.ts` and `siklus.ts` (pure functions of a count, a duration or a date; the typed word never enters them). For these the evidence is `W1-I01` (the helper with the whole `$` family), L1 (the same values go into the same gaps) and the rules R1–R6 (no other way of filling exists). If Sharon wants any of them rendered, it needs a harness that drives the client state; say which.
