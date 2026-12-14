# W1 · design: one way to fill a sentence, every word through the lookup in the reader's language, the first whole-table words check (AR-G, units G1 + G2)

**Status: DRAFT 2 for the Chief Architect and the owner's consolidated plan. Preparation only: no code is written, no unit is open, nothing is built or merged.** Author: Second Eye. Draft 1 (14 Dec, base `def837d3`) is replaced by this one, re-measured on main **`407c5eed`** (E7b merged). Sources: AUDIT-79-AR79-PLAN.md §2 «AR-G», AUDIT-79-LEDGER.md (P-151-1, L-135, L-136, L-140), the plan of record entries of 14 Dec (owner's provisional positions and plan-review observations, not approvals), `selftest/kata-terlarang.json` v3.3, `selftest/arc-kata.test.ts`, Z-UX's S4 route list (`audit/79/S4-ROUTE-LIST-DRAFT.md`, `e0ada790`). Every number is a reading on `407c5eed` made on 14 Dec; the build re-measures with its own extractor.

## 0 · Corrections to draft 1 (mine)

1. **«41 files» was wrong. It is 70.** I took the count from a listing I had cut short. On `407c5eed`: **301 lines in 70 files**; on `def837d3` the same pattern gave **297 in 68** (Bob's 297), so E7b added 4 lines in 2 files.
2. **«L-135, L-136 and L-140 look closed on main» was a wrong reading.** I searched for hard-coded text, found none, and read that as closed. The cause is different and still there: pages draw words through a reader that is **not given the reader's language** (§6). The English walk was always going to decide; the search should not have been written up as a reading of closure.
3. Draft 1 proposed a convert-all-or-77 choice (D1). The owner favours converting all (provisional); this draft plans on it.

## 1 · What the unit is

AR-G is «words: one name per concept, every word through the lookup». W1 takes the concerns that share one test surface (the copy table and the pages that read it):

- **G1 · one fill helper.** One module with two functions, a string filler `isi(kalimat, nilai)` and a part-filler `isiSambung(kalimat, nilai)` for sentences whose placeholder is filled by an element; a static rule that bans every other way to fill a copy-table sentence (P-151-1, Sharon, Low). **All sites are converted** (owner's provisional position; conditions in §4, §5).
- **G2a · the lookup check.** A static check that a page's words come from the lookup **in the reader's language** (§6).
- **G2b · the first whole-table words check.** Turning on the AR-G rules of `kata-terlarang.json` (§7).

Not in W1: the «kamu» variant for SD learner screens (L-158, its own decision a9cc9c0c); O-1 to O-3 certificate lines; layout, forms, accessibility (AR-F, AR-H). **Existing behaviour changes only by approved terminology corrections** (§7) **and the one approved correction of P-151-1** (a typed `$` is shown as typed).

## 2 · Measured on `407c5eed`

| What | Count |
|---|---|
| Lines with `.replace(` / `.replaceAll(` whose first argument is a `{word}` pattern | **301 lines, 70 files** (297 / 68 on `def837d3`) |
| The same, grouped as call chains (one sentence, several fills) | **275 sites** (274 in the first extraction; the chain at `CetakKeadaan.tsx:38` was added by the reconciliation in `W1-SITE-TABLE.md`) |
| …sentence given by a literal key `s("a.b")` | 228 (all keys found in the copy table) |
| …sentence given by a computed key (`s(kunciX(…))`, a ternary of keys) | 32 |
| …sentence held in a variable | 10 |
| …sentence an expression of another shape | 4 |
| Lines filling a word a person typed (`{nama} {alasan} {kelas} {kursus} {sekolah} {daftar} {nomor} {pesan} {catatan} {murid}`) | 77 (75 sites) |
| **Other uses of a placeholder literal outside the table** (`split("{x}").join`, `split("{x}")[0]`, `indexOf("{x}")`, `includes("{x}")`) | **25 occurrences in 15 files** (by my reading: about 12 fill a string, about 12 split the sentence to put an element in the gap, 2 only test for presence; the extractor classifies them) |
| Copy-table entries | 4339; every one has an English text; for every entry whose two texts are plain strings the placeholder sets of ID and EN are equal (0 differ) |
| Largest files by lines | `laporan/KomposisiKelas.tsx` 41, `konfigurasi/page.tsx` 34, `kenaikan/KenaikanKelas.tsx` 23, `laporan/KomposisiSekolah.tsx` 20, `laporan/KomposisiMurid.tsx` 14, `konfigurasi/sertifikat/page.tsx` 12 |

Today's helper `isi` lives in `src/lib/pengerjaan-tampil.ts` (6 importers); it fills key by key with `split/join` and sorts person words last. Two more fill helpers exist: `isiKalimat` (`pendataan-kontrak.ts`) and a `reduce` over `replaceAll` in `FormAktivasi.tsx:220`. With a string second argument, `String.replace` reads `$&`, `` $` ``, `$'`, `$$` in the value, so a typed name that contains them is shown wrongly (P-151-1).

## 3 · The helper

One module (the build decides where; no new dependency). Both functions: **one pass** over `/\{([a-z_0-9]+)\}/g` with a **function replacer**; a key present in `nilai` is filled with `String(value)` (or the element), a key absent stays as written.

- `isi(kalimat, nilai) → string`: for every site whose value is a string or a number.
- `isiSambung(kalimat, nilai) → ReactNode[]`: the sentence as ordered parts, text and the given elements, for the ~12 sites that today split the sentence around a placeholder (`CetakKeadaan`, `KartuSertifikat`, `kaki-cetak`, `FormAktivasi`, `DrafAi`, the certificate page's «menggantikan» line). It keeps the sentence in one piece for the reader of the code and for the translator; no site splits a sentence by hand any more.
- A placeholder that must be filled twice (a key repeated in a sentence) is filled both times; today's `.replace("{x}", …)` fills only the first. The extractor lists every sentence whose text repeats a key, so that case is seen, not discovered.
- The three existing helpers are folded into this module (`isiKalimat`, the `reduce`, today's `isi`), or kept with a stated reason; no second authority remains.

**For Sharon's review of the helper:** the injection cases (`$&`, `$'`, `` $` ``, `$$`, `{x}` inside a value), a missing key, a value that is `null`/`undefined` (today `String.replace("{x}", undefined)` writes the word «undefined»; the helper writes the same and the extractor lists the sites whose value can be null), a very long value, and that nothing the helper receives is ever interpreted as markup.

## 4 · How each site is proved, and intended behaviour kept (owner observation 1)

Copy-table equality is not the proof. Each site gets four steps, and the unit is not accepted until every site has all four or a written, owner-seen reason.

**Step 0 · the site table (before any edit).** A TypeScript-AST extractor (`typescript` is already a dev dependency) writes one row per site: file and line; the sentence expression; its key(s), when literal or enumerable from a type; the fills (placeholder → value expression, with the value's class: person-typed, number, date text, element); the placeholders the key declares in the table in ID, EN and every variant; the conversion form. Committed with the unit's record. The rows above are its first run.

**Step 1 · conversion by tool, then by hand where the tool says so.** A codemod converts the 228 literal-key sites mechanically; the 46 sites with a computed key, a variable or another shape, and the 25 split uses, are converted by hand and listed individually with the reason. Nothing is converted by search-and-replace.

**Step 2 · three proofs per site.**
- **L1, same call, structurally.** The extractor runs again on the converted tree over `isi`/`isiSambung` calls; the set of (sentence expression, placeholder → value expression) per site must equal Step 0's. A fill dropped, added, re-keyed or moved to another sentence is a difference; each difference must appear in a column «approved correction» or the check fails.
- **L2, nothing unfilled, nothing extra.** For every site whose key(s) are known: the placeholders filled equal the placeholders the key declares, for ID, EN and each variant. **Six of the 228 literal-key sites do not match today** and are read one by one *before* conversion, because each is either a placeholder shown unfilled to a reader today (a behaviour change to approve) or a fill split across two statements (not a defect): `konfigurasi/page.tsx:690` (`config.koreksi_kunci.pemberitahuan`), `:1612` (`config.pemeliharaan.perpanjang.sekarang`), `mengajar/[kelas]/murid/[orang]/page.tsx:100` and `mengajar/[kelas]/ulang/page.tsx:131` (`mengajar.baris.putusan`), `components/pemeliharaan/PengingatPemeliharaan.tsx:128` (`pemeliharaan.basi.kelas`), `components/studio/DrafAi.tsx:93` (`studio.ai.siap_di`). **Read on 14 Dec (`W1-SITE-TABLE.md`): none of the six is an unfilled placeholder;** five are fills split across chained calls or filled by an element, and one (`config.pemeliharaan.perpanjang.sekarang`) fills the pair `{jam}` + no-break space + `{zona}` as one unit, which needs a conversion decision with Daisy's A2b D3 design; the build confirms these readings. For the 32 computed-key sites the key set is enumerated from the key's type, and each key is checked the same way.
- **L3, same words on real values.** A temporary instrumented build, never committed: every site, old and new, reports `(site id, output)` to a log while the existing walk scripts, journey scripts and render tests run over it; the old tree and the new tree are run on the same data and the logs are compared **per site**. They must be equal, except for the adversarial-value cases (the `$` family) and the approved terminology corrections, which are listed. A site that no run reached is on a list **UNEXERCISED**; each gets a targeted render test with representative values (and, if it fills a person-typed word, a value containing `$&`) or a written reason. L3 shows identity on the values the runs produced, no more; L1 and L2 and the helper's own tests carry the rest.

**Step 3 · the families walked.** Z-UX walks one page per family (kenaikan, laporan, sertifikat print, konfigurasi, aktivasi, studio, mengajar) in ID and EN. The unit's record carries the site table, the L1/L2/L3 results, the UNEXERCISED list and its closure, and the six L2 readings.

## 5 · The static rule that stops future bypasses (owner conditions; Sharon to review)

One test, over every file of `src/` by AST (a call split over lines or aliased escapes a regex). It fails when it finds any of:

| Rule | Catches |
|---|---|
| **R1** | `.replace` / `.replaceAll` whose first argument (string, regex, template) contains a `{word}` token, or a template with `{${…}}` |
| **R2** | `.split`, `.indexOf`, `.includes`, `.match`, `.search`, `new RegExp(…)` with a `{word}` token |
| **R3** | a string literal that is a `{word}` token anywhere in `src/` **outside the copy table and the helper module** (catches `const T = "{n}"` kept in a variable, constants, object keys, a token assembled as one literal) |
| **R4** | a call of any `.replace`, `.replaceAll` or `.split` **on the value of a copy-table call** (`s(…)`, `t(…)`, `kata(…)`, `sl(…)`, a result of one of them) whatever its arguments are, so a pattern held in a variable is caught |
| **R5** | a new local helper whose body contains R1–R3 (the `reduce`-over-`replaceAll` shape), by the same rules applied to every function |

Allowed exactly: the helper module, and `src/lib/hle.ts` itself. No exception list. **A plant per rule** (a scratch copy of a page with the bypass written in; the rule must fail on it): R1 a chained `.replace("{nama}", v)`; R2 `s("x").split("{n}").join(v)`; R3 `const T = "{n}"; s("x").replaceAll(T, v)`; R4 `s("x").replace(pattern, v)` with `pattern` a variable; R5 a new `isiLain` helper using `replaceAll`. The rule also runs on the converted tree: the red is the 301 + 25 sites of §2.

## 6 · The lookup check, and what the «missing-locale» findings are (owner observation 3)

**A page's words must come from the lookup *and be drawn in the reader's language*.** Draft 1 checked only for literal text. Measured on `407c5eed`:

- **Literal visible text** (JSX text, `label`/`title`/`placeholder`/`aria-label`/`alt` attributes, string expressions in JSX) in the Konfigurasi, Studio and Evaluasi `.tsx` files (36 files): **none**. Server-action files of the three families: none.
- **Calls of the lookup `t(…)` that are given no locale: 7 of 307.** The lookup then speaks Indonesian (`ctx.locale ?? "id"`). They are in `konfigurasi/page.tsx:87` and `:165`, `evaluasi/page.tsx:8`, `studio/_lib.ts:20` (an exported reader with no importer; read as dead until the build confirms), `app/layout.tsx:12` (the application name, twice) and `components/pelajaran/Halaman.tsx:39`. The first three are the pages the owner named.
- **`konfigurasi/page.tsx` has two readers**: `s`, with no locale (**182 uses**), and `sl`, with the locale (**229 uses**). Words drawn through `s` are Indonesian whatever the reader chose, which is the ledger's L-135 / L-140 pattern («stays Indonesian although the EN keys exist … per message»). **The Evaluasi page uses its only reader `e` (10 uses, no locale anywhere in the file): the whole page is Indonesian.**
- **Helpers whose language parameter defaults to Indonesian**: 18 parameter defaults in 5 files (`hle.ts` `format.*`, `studio/_lib.ts` `when` and `outcomeLine`, `_intel.ts`, `KartuKetiadaan.tsx`, `bingkai.ts`). A caller that omits the argument gets Indonesian: in Studio **9 of 20 calls of `when(…)`** omit it (`studio/paket/[course]/page.tsx`, `studio/kanonik/page.tsx`), so dates there carry Indonesian month names in English.

**Design of the check (G2a):** by AST, (i) every `t(…)` call has a locale argument; (ii) a page or component that defines a word reader defines exactly one, and it takes the locale; (iii) no helper with a `locale = "id"` default is called without the argument from a page or component (the helper defaults stay for non-screen callers, listed); (iv) the literal-text check of draft 1, over a pinned file list. The check starts red on `407c5eed` with the list above (the red first), and each hit gets a plant.

**Routing of the «missing-locale» findings** (Z-UX's S4 route list, units named as there):

| Finding | Where | Owning unit |
|---|---|---|
| Konfigurasi's 182 locale-less reads, `s` at lines 87 and 165; the transfers language (L-135, L-136, L-140; Daisy's S2a transfers-language correction) | `konfigurasi/page.tsx`; six of its seven sub-page files carry a locale; `[bagian]/page.tsx` draws the main page | **S2a** (8 pages: `/konfigurasi`, `/konfigurasi/[bagian]`, `catatan-masuk`, `email-uji`, `keamanan`, `kesempatan`, `sertifikat`, `staf`) |
| Studio's dates without a locale (`when`, 9 calls); the unused `s` reader | `studio/paket/[course]/page.tsx`, `studio/kanonik/page.tsx`, `studio/_lib.ts` | **S1** (11 pages) |
| The Evaluasi page, wholly | `evaluasi/page.tsx` (one reader, no locale) | **S4** (`/evaluasi`, in the route list under S4) |
| The application name `app.name` and the lesson's `pelajaran.visual.pecahan` | `app/layout.tsx`, `components/pelajaran/Halaman.tsx` | the unit that owns the shell and the lesson page (to be named; not Konfigurasi, Studio or Evaluasi) |

**The check is in W1; each repair is in its unit**, so a page changes once. W1 does not edit those pages' reader except where the conversion in §4 touches the same line. The finding list the owner refers to is not in my hands; if Z-UX's or Daisy's walk lists a finding that this scan does not explain, it comes to me as a finding to explain, not to route by guess.

## 7 · The AR-G word rules: seven, and the 29 keys (owner observation 2)

**One agreed list (14 Dec, 06:10Z): seven rules, 29 keys.** Daisy reconciled her count: her «six» was a miscount; the seven rules and the 29 hits are identical to the file's, key for key (I checked that all 29 keys appear in her record). Her ID and EN replacement text for each of the 29 is in `ARG-KATA.md` §5.1 and her answers to this design in §8, on `lane-daisy-fgh-prep` at `8cfb9ea71a3aae132c265a7a185280ef5b46b861` (not copied here: her record is the authority for the words). Her statements: the sentence is today's with only the retired word changed, except two ENs she decided, not swapped (`laporan.komposisi.tertahan_judul` «Participants» → «Students»; `mengajar.instrumen.PUBLIC_DEMO` «Demonstration» → «Public Demonstration»); the seven rules re-run on her texts give 0 hits and need no `izin`; none of the 29 is an official-record key, so the «kamu» guard has nothing to do in W1; W1 changes these 29 keys and no other sentence; her allowed non-words for §6 (iv) are: — – · / | … + × %, the fixed labels ID and EN (the language switch) and PINTAR, the tags PDF CSV QR, and a bare number. The G1 conversion is not blocked by her; the AR-G rules switch on in the second commit with exactly her §5.1 texts. The table below is the file's, with the rule's own guidance word, kept as the record of what the 29 are:

| Rule (id) | Language | Rule's own replacement | Hits | Keys |
|---|---|---|---|---|
| `kartu-pintar-huruf-kecil` | id | «Kartu PINTAR» | 2 | `lupa.pin.lede`, `idpage.lede` |
| `peserta-di-halaman-pimpinan` | id | «murid» | 3 | `metrik.peserta.label`, `metrik.peserta_institusi.label`, `laporan.komposisi.tertahan_judul` |
| `percobaan-untuk-kesempatan` | id | «kesempatan» | 2 | `studio.definisi.unit.percobaan`, `studio.definisi.f.percobaan` |
| `learner-en` | en | «student» | 11 | `pengerjaan.galat.sitting_not_allowed`, `.sitting_learner_suspended`, `.attempt_sitting_open`, `.attempt_not_needed`, `.attempt_request_open`; `atur.izinkan.tidak_ada`; `studio.soal.galat.release_state_not_visible`; `studio.catatan.petunjuk`; `masuk.dibuka_kembali_baru`; `galat.ai_data_pribadi`; `studio.ai.teks_petunjuk` |
| `surel` | id | «email» | 1 | `orang.email.ok.aktif` |
| `academic-year` | en | «school year» | 9 | `config.pindah.arti`, `config.pindah.tanpa_tujuan`, `config.label.period_from`, `config.label.period_to`, `config.struktur.galat.tahun_di_luar`, `galat.rollover_input_incomplete`, `galat.move_other_year`, `galat.rollover_done`, `mengajar.sedia.kode.assign_class_invalid` |
| `demonstrasi` | id | «Peragaan publik» | 1 | `mengajar.instrumen.PUBLIC_DEMO` |

**Enforcement is switched on only in the commit that carries Daisy's §5.1 texts for all 29 keys, ID and EN** (a mechanical swap of the rule's word is not enough: several of these are whole sentences, and some are staff-only lines where «student» for «learner» changes who the sentence is about). The existing planted-refusal pair stays; one plant per enforced AR-G rule is added (the retired word put back into one key). A key that keeps the word on purpose goes in the rule's `izin` with a reason, as the two existing exceptions do; none is assumed.

## 8 · Red first, per concern

| Concern | The check that fails before the change | Plant |
|---|---|---|
| `isi` / `isiSambung` | unit tests: `$&`, `$'`, `` $` ``, `$$` shown as typed; `{n}` inside a value not re-filled; missing key left; repeated key filled each time | restore sequential or `String.replace` filling |
| the rule R1–R5 | fails on `407c5eed` with 301 + 25 sites (the red) | one plant per rule (§5) |
| every site kept | L1, L2, L3 of §4 | change one converted site's key, value or placeholder |
| the lookup check | fails on `407c5eed` with the 7 + 182 + 9 + Evaluasi findings (§6) | a `t(…)` with no locale; a `when(…)` with none; a hard-coded «Laksanakan» |
| the AR-G rules | `ARC-K01` with the enforced set widened fails with the 29 keys | one retired word put back per rule |

Neighbours run: `ARC-K01`, `ARC-K02`, `E7B-A01`, `F22-P05`, `D2R-H18`, `UX1-*`, the `kata` lookups of earlier batches.

## 9 · File list, order, risks

- The helper module and its tests; the 70 files of §2 plus the 15 files of the 25 split uses (overlapping; the extractor's list is the authority); `src/lib/hle.ts` for the 29 keys; `selftest/` (the rules, the lookup check, the extractor, manifest, `static.test.ts`, `arc-kata.test.ts`'s enforced set). No migration. Nothing under `.github`, `.claude`, `CLAUDE.md`, `supabase/config.toml`.
- **Order inside the unit:** the extractor and the helper first; the conversion in commits **per directory** (a failure names its directory); the rules R1–R5 last, so they are green by construction; G2a's red list stands until its units repair the pages; the AR-G rules switch on in the commit that carries Daisy's 29 words.
- **Risks.** The sweep is wide (70 files) and the mitigation is mechanical (L1 to L3) not review. Daisy's record is the long pole for G2b; G1 does not wait for it. The six L2 mismatches may include a placeholder shown unfilled today; that is a behaviour change and is decided before the conversion, not found after it. L3 depends on the walk scripts reaching the sites; UNEXERCISED is the honest measure of what they did not.
- **Not done by this design:** the SD «kamu» variant; any wording beyond the 29 keys; any layout; the repair of the pages' readers (their units, §6).

## 10 · Routes the conversion reaches, for ownership by journey (agreed with Z-UX, 14 Dec)

**Method.** For each of the 78 files W1 touches (the 70 files with a fill call and the others with a placeholder literal outside the table), the routes that import it, directly or through other modules, found from the import graph of `src/` on `407c5eed` and matched to the routes and units of Z-UX's **current** S4 route list (`audit/79/S4-ROUTE-LIST-DRAFT.md` at `f85127b8`, by journey; an earlier version of this section used his `e0ada790` list, in which `/aktivasi` and its handlers were M1 and handlers sat in S4; Z-UX corrected that). Every route reached is in the current list. **This is reach by import, an upper bound on what a conversion can change:** a shared module (a helper in `src/lib`, a layout) reaches every page of its unit, so the unit totals saturate (all 11 Studio pages, all 8 Konfigurasi pages). The per-file counts are the better guide.

| Unit | Pages reached | Handlers reached |
|---|---|---|
| M1 | 3 | 21 |
| S1 | 11 | 1 |
| S2a | 8 | 3 |
| S2b | 13 | 4 |
| S3a | 14 | 0 |
| S3b | 14 | 0 |
| S4 | 4 | 4 |
| **all** | **67** | **33** |

| File | Pages | Handlers | Units of the pages |
|---|---|---|---|
| `app/belajar/[tugas]/hasil/page.tsx` | 1 | 0 | S3b |
| `app/belajar/[tugas]/page.tsx` | 1 | 0 | S3b |
| `app/belajar/[tugas]/sertifikat/page.tsx` | 1 | 0 | S3b |
| `app/belajar/_components/ItemPlayer.tsx` | 3 | 0 | S3b |
| `app/belajar/_components/LanjutkanDiSini.tsx` | 3 | 0 | S3b |
| `app/belajar/_components/PermukaanAsesmen.tsx` | 3 | 0 | S3b |
| `app/belajar/hasil/page.tsx` | 1 | 0 | S3b |
| `app/belajar/page.tsx` | 1 | 0 | S3b |
| `app/dekan/ringkasan/page.tsx` | 1 | 0 | S2b |
| `app/edukator/ringkasan/page.tsx` | 1 | 0 | S3a |
| `app/konfigurasi/catatan-masuk/page.tsx` | 1 | 0 | S2a |
| `app/konfigurasi/page.tsx` | 2 | 0 | S2a |
| `app/konfigurasi/sertifikat/page.tsx` | 1 | 0 | S2a |
| `app/konfigurasi/staf/page.tsx` | 1 | 0 | S2a |
| `app/mengajar/[kelas]/bukti/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/[kelas]/murid/[orang]/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/[kelas]/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/[kelas]/soal/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/[kelas]/uji-cepat/hasil/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/[kelas]/ulang/page.tsx` | 1 | 0 | S3a |
| `app/mengajar/page.tsx` | 1 | 0 | S3a |
| `app/pemeliharaan/page.tsx` | 1 | 0 | S4 |
| `app/pendataan/[pekerjaan]/page.tsx` | 1 | 0 | S2b |
| `app/pimpinan/[simpul]/page.tsx` | 1 | 0 | S2b |
| `app/pimpinan/[simpul]/soal/page.tsx` | 1 | 0 | S2b |
| `app/studio/bank/page.tsx` | 1 | 0 | S1 |
| `app/studio/integritas/page.tsx` | 1 | 0 | S1 |
| `app/studio/page.tsx` | 1 | 0 | S1 |
| `app/studio/paket/[course]/page.tsx` | 1 | 0 | S1 |
| `app/studio/tinjau/kunci/[koreksi]/page.tsx` | 1 | 0 | S1 |
| `app/studio/tinjau/page.tsx` | 1 | 0 | S1 |
| `app/studio/unggah/page.tsx` | 1 | 0 | S1 |
| `app/verifikasi/[token]/page.tsx` | 1 | 0 | S3b |
| `components/CatatanHitungUlang.tsx` | 1 | 0 | S3a |
| `components/aktivasi/CariTunggu.tsx` | 1 | 0 | S2b |
| `components/aktivasi/FormAktivasi.tsx` | 1 | 0 | S2b |
| `components/aktivasi/KartuUlang.tsx` | 1 | 0 | S2b |
| `components/bentuk/BidangBerkas.tsx` | 4 | 0 | S1, S2b, S4 |
| `components/bukti/KartuKetiadaan.tsx` | 24 | 0 | S2b, S3a, S3b |
| `components/bukti/NilaiLaporan.tsx` | 5 | 0 | S2b, S3a, S3b |
| `components/keamanan/AkunPlatform.tsx` | 1 | 0 | S2a |
| `components/kenaikan/KenaikanKelas.tsx` | 2 | 0 | S2a |
| `components/laporan/AksiLaporan.tsx` | 3 | 0 | S2b, S3a, S3b |
| `components/laporan/KisiTopik.tsx` | 1 | 0 | S2b |
| `components/laporan/KomposisiKelas.tsx` | 4 | 0 | S2b, S3a, S3b |
| `components/laporan/KomposisiMurid.tsx` | 1 | 0 | S3b |
| `components/laporan/KomposisiPengembangan.tsx` | 2 | 0 | S3a |
| `components/laporan/KomposisiSekolah.tsx` | 1 | 0 | S2b |
| `components/mengajar/AkhiriPenugasan.tsx` | 1 | 0 | S3a |
| `components/mengajar/AturPengerjaan.tsx` | 1 | 0 | S3a |
| `components/mengajar/UbahJadwal.tsx` | 1 | 0 | S3a |
| `components/pelajaran/Halaman.tsx` | 2 | 0 | S1, S3b |
| `components/pemeliharaan/PengingatPemeliharaan.tsx` | 0 | 0 | – |
| `components/pendataan/BacaDanPetakan.tsx` | 1 | 0 | S2b |
| `components/pendataan/PeriksaDaftar.tsx` | 1 | 0 | S2b |
| `components/peran/PeranSayaBerakhir.tsx` | 4 | 0 | S2a, S2b, S3a |
| `components/pimpinan/KesiapanMapel.tsx` | 1 | 0 | S2b |
| `components/sertifikat/CetakKeadaan.tsx` | 1 | 0 | S3b |
| `components/sertifikat/FormCabut.tsx` | 1 | 0 | S2a |
| `components/sertifikat/FormTerbitUlang.tsx` | 1 | 0 | S2a |
| `components/sertifikat/KartuSertifikat.tsx` | 1 | 0 | S3b |
| `components/siklus/HasilBersertifikasi.tsx` | 1 | 0 | S3b |
| `components/siklus/HasilTanpaPutusan.tsx` | 1 | 0 | S3b |
| `components/studio/DrafAi.tsx` | 1 | 0 | S1 |
| `components/studio/SoalKerja.tsx` | 2 | 0 | S1 |
| `components/studio/ai-kata.tsx` | 1 | 0 | S1 |
| `lib/berjalan-tampil.ts` | 2 | 0 | S3a |
| `lib/galat-kontrak.ts` | 66 | 33 | M1, S1, S2a, S2b, S3a, S3b, S4 |
| `lib/kaki-cetak.ts` | 3 | 0 | S2b, S3a, S3b |
| `lib/kenaikan.ts` | 2 | 0 | S2a |
| `lib/kisi-sel.ts` | 6 | 0 | S2b, S3a, S3b |
| `lib/menunggu.ts` | 6 | 0 | S1, S2b, S3a |
| `lib/pemeliharaan-kontrak.ts` | 9 | 0 | S2a, S3a, S3b, S4 |
| `lib/pendataan-kontrak.ts` | 12 | 0 | S2a, S2b |
| `lib/pengerjaan-kontrak.ts` | 31 | 0 | S1, S2a, S2b, S3a, S3b |
| `lib/saran-bab.ts` | 3 | 0 | S3b |
| `lib/siklus.ts` | 31 | 0 | S1, S2a, S2b, S3a, S3b |
| `lib/soal-layar.ts` | 4 | 0 | S1, S2a, S3a |

**Reading it.** `src/components/pemeliharaan/PengingatPemeliharaan.tsx` reaches no route by import (the build confirms before converting it). Handlers are reached through shared libraries, not edited as handlers.

**L-31's two reporting pages are reached:** `/lapor` by a page-level component (`src/components/bentuk/BidangBerkas.tsx`, which reaches 4 pages in all) and by the shared `src/lib/galat-kontrak.ts`; `/lapor/saya` only by that shared library (which reaches 99 pages). They therefore get the explicit coverage the owner asked for in the post-conversion walk (Z-UX's five-point walk), not an assumption that they are untouched.

**Agreed with Z-UX (his answers of 14 Dec 09:19Z):**
1. **Page families, walked after the conversion in ID and EN at 1280, 390 and 320, one page each:** kenaikan (S2a); laporan and the printed certificate (S3b result page and print); konfigurasi (S2a, the page with the 182 locale-less reads); aktivasi (S2b); studio (S1); mengajar (S3a); the pendataan page (S2b); the learner's result and the learning player (S3b); `/verifikasi/[token]`, the public certificate check (S3b); `/pemeliharaan` (S4); and `/lapor` and `/lapor/saya` (S4). A shared module that reaches 31 to 99 pages (`siklus`, `pengerjaan-kontrak`, `galat-kontrak`) is covered by **one page per unit**, not one per page.
2. **DECIDE routes a conversion reaches through a page-level file:** `/aktivasi` (FormAktivasi, KartuUlang, CariTunggu) → S2b; `/edukator/ringkasan` → S3a; `/verifikasi/[token]` → S3b. The others on his list (`/terkunci`, `/aktifkan`, `/auth/callback`, `/keluar`, `/id`, `/akun`, `/pengembangan`, `/aktivasi/orang`) are reached only through `lib/galat-kontrak` (the form-error line), so their owner is chosen on journey alone and the conversion asks no walk beyond their unit's refusal step.
3. **Handlers** follow the unit of the page that calls them; a handler whose output carries a converted sentence (an email, a printed page) is walked through the journey that sends or prints it.
4. **Missing-locale findings:** Z-UX's English walks hold one: the Konfigurasi body in Indonesian in an English session (E5; Daisy ruled it unintended; S2a). That is **consistent with** the 182 locale-less reads of §6, but it is not proved to be the same cause until the S2a repair is walked. He holds no finding for `/evaluasi` or for Studio's dates because he has not walked them in English; they stay as §6 states them (measured in the code, not walked) and are not routed by guess.

Ownership of the 11 routes Z-UX marks DECIDE is his and the Chief Architect's.
