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
| The same, grouped as call chains (one sentence, several fills) | **274 sites** |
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
- **L2, nothing unfilled, nothing extra.** For every site whose key(s) are known: the placeholders filled equal the placeholders the key declares, for ID, EN and each variant. **Six of the 228 literal-key sites do not match today** and are read one by one *before* conversion, because each is either a placeholder shown unfilled to a reader today (a behaviour change to approve) or a fill split across two statements (not a defect): `konfigurasi/page.tsx:690` (`config.koreksi_kunci.pemberitahuan`), `:1612` (`config.pemeliharaan.perpanjang.sekarang`), `mengajar/[kelas]/murid/[orang]/page.tsx:100` and `mengajar/[kelas]/ulang/page.tsx:131` (`mengajar.baris.putusan`), `components/pemeliharaan/PengingatPemeliharaan.tsx:128` (`pemeliharaan.basi.kelas`), `components/studio/DrafAi.tsx:93` (`studio.ai.siap_di`). For the 32 computed-key sites the key set is enumerated from the key's type, and each key is checked the same way.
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
