# W1 · design: one way to fill a sentence, and the first whole-table words check (AR-G, units G1 + G2)

**Status: DRAFT for the Chief Architect. Preparation only: no code is written, no unit is open, nothing here is built or merged.** Author: Second Eye, 14 Dec 2026. Base: main `def837d3`. Sources: AUDIT-79-AR79-PLAN.md §2 «AR-G» (P-151-1, L-135, L-136, L-140, the word list), AUDIT-79-LEDGER.md, `selftest/kata-terlarang.json` v3.3, `selftest/arc-kata.test.ts`. Every number below was measured on `def837d3` on 14 Dec; a number is a reading, and the build re-measures it.

## 1 · What the unit is

AR-G is «words: one name per concept, every word through the lookup». The first unit, W1, takes two concerns that share one test surface (the copy table and the pages that read it):

- **G1 · one fill helper.** One function, `isi(kalimat, nilai)`, fills every `{name}`-style placeholder of a copy-table sentence, with a function replacer and a single pass; a static test bans the other way (`String.replace` / `replaceAll` with a `{name}` pattern) on sentences (P-151-1, Sharon, Low).
- **G2 · the lookup check, and the first whole-table words check.** (a) A static check that a page's visible text comes from the lookup, in ID and EN, starting with the Konfigurasi pages that L-135, L-136 and L-140 named. (b) Turning on the AR-G rules of `kata-terlarang.json`, which today report without failing, once Daisy's words record has given each hit its replacement.

Not in W1: the «kamu» variant for SD learner screens (rides with L-158, its own decision a9cc9c0c); the O-1 to O-3 certificate lines; any layout, form or accessibility item (AR-F, AR-H).

## 2 · Where the code is today (measured)

**The helper exists, narrowly.** `src/lib/pengerjaan-tampil.ts` exports `isi(kalimat, nilai)`; it fills by `split("{k}").join(value)` in key order, with the keys `nama` and `alasan` sorted last «so nothing typed is read as a placeholder». It is imported by 6 files. It cannot expand `$&`, `$'`, `` $` `` or `$$` (split/join), but it fills one key after another, so a value that itself contains `{other}` can be filled by a later key. Two more fill helpers exist: `isiKalimat` in `src/lib/pendataan-kontrak.ts`, and a `reduce` over `replaceAll` in `src/components/aktivasi/FormAktivasi.tsx:220`.

**The ban has nothing to stand on yet.** A search for `.replace(` / `.replaceAll(` whose first argument is a string or regex literal holding `{name}` finds **297 lines in 41 files** under `src/` (largest: `components/laporan/KomposisiKelas.tsx` 41, `app/konfigurasi/page.tsx` 34, `components/kenaikan/KenaikanKelas.tsx` 23, `components/laporan/KomposisiSekolah.tsx` 20, `components/laporan/KomposisiMurid.tsx` 14, `app/konfigurasi/sertifikat/page.tsx` 12). **77 of those lines fill one of `{nama}`, `{alasan}`, `{kelas}`, `{kursus}`, `{sekolah}`, `{daftar}`, `{nomor}`, `{pesan}`, `{catatan}`, `{murid}`**: words a person typed. With a string second argument, `String.replace` reads `$&` and its relatives in the value, so a typed name that contains them is shown wrongly (the P-151-1 finding). The numbers are a line count from one pattern; the build's own static test is the authority and its first run replaces them.

**The words rules exist and wait.** `selftest/kata-terlarang.json` v3.3 holds 20 rules; `selftest/arc-kata.test.ts` (ARC-K01) enforces the 13 whose `berlaku_sejak` is AR-A, AR-B or AR-C, and only reports the 7 marked AR-G. Run on `def837d3` with the AR-G rules switched on, in a scratch copy (reverted, nothing committed), **29 keys fail**:

| Rule | Hits | Keys (language) |
|---|---|---|
| `kartu-pintar-huruf-kecil` | 2 | `lupa.pin.lede` (id), `idpage.lede` (id) |
| `peserta-di-halaman-pimpinan` | 3 | `metrik.peserta.label`, `metrik.peserta_institusi.label`, `laporan.komposisi.tertahan_judul` (id) |
| `percobaan-untuk-kesempatan` | 2 | `studio.definisi.unit.percobaan`, `studio.definisi.f.percobaan` (id) |
| `learner-en` | 11 | `pengerjaan.galat.sitting_not_allowed`, `.sitting_learner_suspended`, `.attempt_sitting_open`, `.attempt_not_needed`, `.attempt_request_open`; `atur.izinkan.tidak_ada`; `studio.soal.galat.release_state_not_visible`; `studio.catatan.petunjuk`; `masuk.dibuka_kembali_baru`; `galat.ai_data_pribadi`; `studio.ai.teks_petunjuk` (en) |
| `surel` | 1 | `orang.email.ok.aktif` (id) |
| `academic-year` | 9 | `config.pindah.arti`, `config.pindah.tanpa_tujuan`, `config.label.period_from`, `config.label.period_to`, `config.struktur.galat.tahun_di_luar`, `galat.rollover_input_incomplete`, `galat.move_other_year`, `galat.rollover_done`, `mengajar.sedia.kode.assign_class_invalid` (en) |
| `demonstrasi` | 1 | `mengajar.instrumen.PUBLIC_DEMO` (id) |

**The Konfigurasi hard-coding of L-135, L-136, L-140 looks closed on main, and that is a reading, not a walk.** A search of `konfigurasi/page.tsx`, `konfigurasi/sertifikat/page.tsx` and `konfigurasi/staf/page.tsx` for capitalised JSX text and capitalised `label`/`title`/`placeholder`/`aria-label` attributes finds none; «Laksanakan» and «Tolak» are copy-table keys (`config.action.execute`, `config.action.reject`). The ledger rows predate later batches. Whether they are closed in the browser is for the EN walk named in §5, not for this search.

## 3 · Design

### 3.1 `isi()` (G1)

One definition, kept where it is or moved to `src/lib/` as a neutral module (the build decides by import count; no new dependency):

```
isi(kalimat, nilai): one pass over /\{([a-z_0-9]+)\}/g with a FUNCTION replacer;
  a key in nilai -> String(nilai[key]); a key not in nilai -> the text unchanged.
```

One pass means the value of one key is never read as another key's placeholder, and the old rule «person words go last» is no longer needed. The function replacer means `$` in a value is just text. Output for ordinary values is identical to today's.

**The ban (static, `selftest/` registered in `static.test.ts` and the manifest):** the test reads every `src/**/*.ts(x)` file with the TypeScript compiler API (already a dev dependency; an AST finds a call split over lines, which a regex does not) and fails on a call to `.replace` or `.replaceAll` whose first argument is a string or regex literal containing `{`…`}` with a word between. Its allowance is one named line in `isi()` itself.

**Decision D1 (for the Chief Architect; recommendation first):**
- **(A, recommended) convert all of them in W1.** Each conversion is mechanical and keeps the sentence the same; the 41 files are changed in one unit, with the ban switched on at the end, no exception list. A list of allowed old calls would be a second authority beside `isi()`.
- (B) convert the 77 person-typed lines now, pin the remaining ~220 (numbers, dates, counts only) in an exception list that may only shrink, and convert them as their pages are next touched. Smaller change; leaves the ban partial and a list to keep honest.

(A) needs one more proof: that the conversion changed no sentence. See the render test in §4.

### 3.2 The lookup check (G2a)

A static test, `selftest/`: for a **pinned list of page and component files** (it starts with the Konfigurasi pages and the files a W1 conversion touches, and grows with each AR-G unit), it parses each file and fails on (i) JSX text with a letter that is not inside an expression, and (ii) a string-literal value of `label`, `title`, `placeholder`, `aria-label`, `alt` or `aria-description` that has a letter. The allowed non-words (a dash, a separator, a unit symbol) are a short named list in the test. A page added to AR-G adds itself to the pinned list in the same change; a file that leaves the list needs a stated reason in the test.

The ID/EN half of the assertion is already a property of the copy table (`allKeys()` has both languages for every key); the new check adds nothing there and says so.

### 3.3 Turning on the AR-G rules (G2b)

`DITEGAKKAN` in `selftest/arc-kata.test.ts` gains «AR-G» **in the same change that fixes the 29 keys**, never before (a rule that fails on main is not enforced; the check must not be loosened to get green). The 29 are Daisy's to rewrite; the build only puts her words into `hle.ts` and the planted-refusal test stays as it is.

## 4 · Red first: one check per concern

| Concern | The check that fails before the change | Plant (the check must catch it) |
|---|---|---|
| `isi()` is injection-safe | unit test: a value of `$&`, `$'`, `` $` ``, `$$` is shown as typed; a value `{n}` is not re-filled when `n` is also a key | restore sequential filling, or a string replacement, inside `isi` |
| the ban | the new static test fails on `def837d3` with the full list of call sites (that is the red) | add `s("x").replace("{nama}", v)` to a scratch component copy |
| the conversion changes no sentence (D1 A) | **render equality**: for every copy-table key with placeholders, fill it with the same sample values through the old call and through `isi()` and compare ID and EN; red if any sentence differs | alter one converted call's key |
| the lookup check | it must fail on the pinned list **only when a literal exists**: expected to PASS on main's Konfigurasi pages (§2), so the red is the plant, shown before the check is trusted | insert a hard-coded «Laksanakan» into a pinned page's text |
| the AR-G words rules | ARC-K01 with AR-G switched on fails with the 29 keys of §2 (the red) | the existing planted-refusal pair, plus one AR-G plant per rule: put the retired word back into one key |

The existing `ARC-K01`, `E7B-A01`, `F22-P05`, `D2R-H18`, `UX1-*` and the `kata` lookups of earlier batches run unchanged and are the neighbours to run.

## 5 · File list (expected; the build re-counts)

- `src/lib/pengerjaan-tampil.ts` or a new `src/lib/isi.ts`: `isi()` (and its 6 importers, if moved).
- The 41 files of §2 (D1 A), plus `FormAktivasi.tsx` and `pendataan-kontrak.ts` (the two other helpers folded into `isi()` or kept with a stated reason).
- `src/lib/hle.ts`: the 29 keys, Daisy's words.
- `selftest/`: the ban, the lookup check, the render-equality test, the ARC-K01 change, manifest entries, `static.test.ts` registration, the pinned file list.
- No migration. No change to `.github`, `.claude`, `CLAUDE.md`, `supabase/config.toml`.

**Screens:** the 41 files include learner, teacher, administrator and printed (certificate) pages. A mechanical conversion should change no pixel, but the unit is not accepted on that argument: Z-UX walks one page per family (kenaikan, laporan, sertifikat print, konfigurasi, aktivasi) in ID and EN. The **EN walk of the transfers section and the action results** (L-135, L-140) is part of that walk, and is where those rows are closed or reopened.

## 6 · What Daisy's words record must fix before build

1. **A replacement text, ID and EN, for each of the 29 keys of §2**, or a named, reasoned exception already in the rule's `izin` list. Without it the AR-G rules cannot be switched on.
2. **The EN word for a learner and for an academic year in the staff-facing error and hint lines** (`learner-en` 11 keys, `academic-year` 9 keys): the glossary decides; the record states the sentence, not only the word.
3. **«Peserta», «percobaan», «Demonstrasi», «surel»** in the keys named: the replacement and whether any of them is an official-record key (the SD «kamu» guard keeps the variant off those).
4. **Whether any sentence of a converted page changes** in W1: the default is none; a word change made in passing is a separate line in her record, so it is walked.
5. **The allowed non-words list** for the lookup check (§3.2).

## 7 · Order, cost, risks

- One unit, one preflight on the final tree (suite ~20 min, plants ~5, redcase ~40 as today).
- **Risk: the sweep is wide.** Mitigation: the render-equality test and the ban make a missed or altered call a red, not a review comment; the conversion is committed per directory so a failure names its directory.
- **Risk: Daisy's record is the long pole.** The conversion (G1) does not depend on it and can be built and preflighted first; the AR-G rules are switched on in a second commit once her words are in. If her record is not ready, W1 ships G1 and the lookup check, and G2b follows; the unit is not accepted until all three are in.
- **Not done by this design:** the SD «kamu» variant, any English or Indonesian word beyond the 29, any page layout.
