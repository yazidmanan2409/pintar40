# K1 · step 0: the static map (records only, no product code)

Cut from main `5576e3e6`. Unit: AR-G «kamu» on SD learner screens (Daisy's decision `docs/coordination/ux/completion-4.1/KEPUTUSAN-KAMU-SD.md`, a9cc9c0c; plan AR-G; rides with L-158). Everything below is a code or text reading made by grep and a count script, and is a **hypothesis until the page is walked**. The counts are lower bounds where marked.

## 1 · What exists on main

| Fact | Where | Reading |
|---|---|---|
| a stage-variant mechanism already exists | `src/lib/hle.ts:3586-3640`: `Stage = "SD"\|"SMP"\|"SMA"\|"UNIVERSITAS"`, `TellingContext.stage`, `stageTable` (5 keys), consulted in `t()` (≈8652) **only when `persona === "learner"`** | this is the «id-SD variant»; K1 extends it, no second mechanism |
| nobody passes a stage | `grep` of `stage` in `src/app/belajar`, `src/components`: no `t(…, { stage })` caller; `HalamanKomitmen` takes `stage` and does `void stage` | the table is dead today: no learner ever gets a stage variant |
| the SD tour exists but is never chosen | `tur.ts:90` `BELAJAR_SD`; `varianBelajar(tahapResmi)`; its only caller passes `null` (`src/app/belajar/page.tsx:542`); comment: «PINTAR 4.0 has no such source» | the learner's Tingkat is the missing source (§4) |
| «kamu» does not exist in the table | `hle.ts`: 4063 rows, **414 contain «Anda»**, **0 contain «kamu»/«-mu»**; no row has a `learner:` override | the register is new text, not a switch |
| the register is drafted in the voice guide | `docs/product/PINTAR-VOICE-GUIDE.md`: 22 lines with «kamu», «gurumu», «tugasmu» (e.g. `sesi.tanpa_akses` line 363, `hasil.tautan_kedaluwarsa` line 439) | Daisy's source for the «gurumu» register |
| learner-area keys that say «Anda» | literal key references in `src/app/belajar`, `components/{pelajaran,siklus,tur,kesempatan,sesi}`: **77** keys (lower bound: templated keys are missed). By prefix: siklus 14, sertifikat 11, pengerjaan 7, hasil 5, perangkat 5, umpanbalik 5, sync 5, kunci 4, pembelajaran 4, hasilbelajar 3, map 3, others ≤ 2 | the candidate set, before Daisy's KATA |

## 2 · G5: «kamu» and its guard

- **Mechanism:** extend `stageTable` with `SD` rows for the keys Daisy's KATA lists. Learner-only is already enforced by `t()` (a staff or public reading never consults it). EN follows the same rows (the decision: only sentence length and vocabulary change; `en` of an SD row may equal the neutral EN).
- **The guard (Daisy's):** no SD text on an official-record key: `sertifikat.*`, `verifikasi.*`, `email.*`, `cetak.*`. A static test over `stageTable` keys, with a plant (an SD row on `sertifikat.x` turns it red). A second assertion: every SD row's text carries no «Anda» and, for the register rule «one register per page», no learner page renders both: that part is a render check on the pages in §5.
- **A conflict already on main, for Daisy to rule:** `stageTable` today has `"sertifikat.sedang_disiapkan"` with an SD row («Sertifikat Anda sedang disiapkan…»). It is an official-record prefix, so the guard as written fails it on day one. Either the row goes (it says «Anda», so removing it changes no visible word), or the guard's list is narrowed. I propose removing it and recording that.
- **A second conflict:** the learner's `/belajar/sertifikat` list page carries 11 `sertifikat.*` keys that stay «Anda» while the page's other keys would turn «kamu». Rule 1 («one register per page») says the two never meet on one learner page. Daisy to rule which page wins (the list page whole «Anda» as an official-records page, or its chrome «kamu» with the record rows «Anda»).
- Pages that are shared with an adult stay «Anda» whatever the Tingkat (sign-in, the shared-computer lock, «Bukan akun Anda?», the sync/perangkat/kunci keys: 14 of the 77 are these prefixes).

## 3 · The «gurumu» register

«gurumu» (your teacher) belongs only inside an SD variant, never in the neutral text, and only where a learner is told whom to ask. Today the neutral text says «guru», «pengelola kelas» or «pengelola program» (voice guide shows both columns). K1 would add the SD sentences only; EN unchanged («your teacher» is already EN). The set of such keys is Daisy's KATA; step 0 only notes that both example keys in the voice guide are refusal keys (`sesi.tanpa_akses`, `hasil.tautan_kedaluwarsa`), so they sit with the refusals and need her wording before code. **Words before code.**

## 4 · Does the learner's Tingkat need a new read?

What a learner can read today, with no new function:
- own `memberships` rows (`belajar/page.tsx:112`, row security, own rows), each pointing at an `org_nodes` row;
- `org_nodes` rows of their own institution (`org_nodes_select`: `is_member_of_institution`), so a Kelas's parent Tingkat (`kind` `COHORT` is a Tingkat, `CLASS` a Kelas) is readable by a plain select.

So the learner's Tingkat **name** needs no new RPC and no grant (a read-only select of what row security already allows; I list it for Sharon as a read, not a new surface).

What is **not** recorded anywhere: «SD». `institutions` has no stage column; `org_nodes` has none; a Tingkat is a free-text name chosen by the school («Kelas 5», «Tingkat 5», «5»; `namaTingkat` in `kenaikan.ts:85` only normalises the heading). The only recorded stage is on **courses** (`courses.stage`, e.g. `SD`), which `tur.ts:157` and Daisy's decision both forbid as a source (a course is not the learner). So "decided by the learner's Tingkat" has no stored value to decide by. Two ways, a decision for Bob, Sharon and Daisy, not mine:

| | A. record the stage | B. derive from the Tingkat's number, fail closed |
|---|---|---|
| what | a stage on the Tingkat node set by the school's administrator (migration + admin form) | a pure function `tahapDariTingkat(nama)`: «SD» only when the name's number is 1–6 and every open placement of the learner agrees; otherwise null (neutral «Anda») |
| authority | the structure, one place | a naming convention read in TypeScript, a guess the school can defeat by naming |
| scope | a migration, an RPC change, a screen: beyond AR-79's «correction of existing behaviour» | no migration; one reader in `src/lib`, one call per learner page |
| failure | none to a learner; an unset stage reads «Anda» | a Tingkat named «Kelas A» reads «Anda» (safe); a SMP Tingkat named «1» reads «kamu» (wrong direction) |

My lean is B only if the owner accepts that it is a convention and not a record, with the unrecognised case failing to «Anda»; otherwise A, as its own unit. Either way: never from age, never chosen by the learner, never from the course.

## 5 · Pages K1 touches

Learner chrome and screens only: `/belajar` (list), `/belajar/[tugas]` (map, lessons, the sittings), `/belajar/[tugas]/hasil`, Hasil Belajar, the tour (Belajar·SD), the learner's prompts, errors and refusals. **Not** touched: sertifikat pages (§2 conflict), `/masuk`, the shared-computer lock, every staff page, every email, the public check.

## 6 · Commit plan (one concern each, red first)

| # | Concern | Files (expected) | Red-first check |
|---|---|---|---|
| K1-0 | words first: Daisy's KATA, the SD rows in `stageTable` (text only, not yet reachable) | `src/lib/hle.ts` | the guard test (no SD row on an official key; no «Anda» in an SD row) plant-red; both locales present |
| K1-1 | the reader: learner's Tingkat → stage (A or B per the ruling) | one new `src/lib/` file; (A: migration + RPC, Sharon first) | unit test of the mapping (table of names incl. «Kelas A», «Tingkat 5», two placements disagreeing → null); red before the reader exists |
| K1-2 | pass the stage at the learner pages' `t()` calls and to `varianBelajar` | `src/app/belajar/**`, `tur` call site | render test: an SD learner's page has no «Anda» and carries «kamu»; a neutral learner's page is byte-identical to main; one register per page |
| K1-3 | EN unchanged assertion; the existing SD rows (4 after the §2 removal) re-pointed | `selftest/*` | the EN output of every touched page equals main's |

## 7 · Overlap with H1 (Bob's rule: never two PRs touching one file)

K1 expects `src/lib/hle.ts` and `src/app/belajar/**` pages. H1 commits 3, 6, 7 may add keys to `hle.ts` and touch learner screens (L-87 «Soal 1/3», L-52 step dots, L-04). That is a shared file. Proposed: H1 merges first (as ruled); K1's branch is updated to main after, its `hle.ts` edit confined to the `stageTable` block and its own rows; and K1 starts its learner-page edits only after H1's learner-screen commits have merged. Bob to confirm.

## 8 · Questions

1. **Bob / Sharon / Daisy:** §4, A or B for the Tingkat → «SD» source. This decides whether K1 is a words-and-read unit or carries a migration.
2. **Sharon:** the Tingkat name read (own memberships → org_nodes, plain select under row security) as a read; no new function in B.
3. **Daisy:** §2 the two register conflicts; §3 the KATA set, including «gurumu».
4. **Bob:** §7 file overlap.

## 9 · Sharon's rulings on this map (23:59Z, `reviews/sharon` K1-STEP0-RULINGS-548bddfa.md)

Recorded here so the build follows them. **Daisy's ruling on A / B / C is still to come (Bob: it is hers under ruling 117); no K1 code before it.**

1. **Option B** (derive «SD» from the Tingkat's number), not A (a new write path and a migration, beyond AR-79's correction scope; the owner may choose A later, with her pre-build review). Conditions: one pure function over the learner's open placements; «kamu» only when **every** open placement is a Tingkat whose number is 1 to 6 by a **stated closed set of name shapes**; anything else (disagreement, no placement, null, 0, 7 or more, an error) is «Anda», never an exception, never «kamu» by default; the name is parsed for digits only, never echoed or logged; a table-driven test of every case with a plant («kamu» returned on error: red); the register is chosen on the server for the learner persona only, and `t(key, "public", { stage })` ignores a stage for every key (a register that varied by account on a sign-in or refusal line would be a signal about the person); one function, imported by the learner pages.
2. **Guard:** the SD row on `sertifikat.sedang_disiapkan` is removed (no visible change). The guard extends beyond `sertifikat.*`, `verifikasi.*`, `email.*`, `cetak.*` to `auth.*`, `masuk.*`, `lupa.*`, `aktifkan.*`, `buka_kembali.*`, the `*.galat.*` keys of the sign-in and recovery screens, and every key drawn on a printed page, letter or email, **found by a script from where the key is used**, not by prefix alone; a plant per class.
3. **Evidence:** the mapping test; the guard with plants; a before/after digest of every learner-persona key for a non-SD learner (equal); the SD key list in Daisy's addendum; Z-UX's walk of one SD learner page, ID and EN, three widths; S2 and S3 on one commit; ci and journeys with RELEASE_SHA; her FINAL. No migration under B.

Consequences for §6: K1-0 also holds the usage-based guard script and its plants; K1-1's «closed set of name shapes» is a list Daisy and Sharon see before the function is written (proposed: `Kelas N`, `Tingkat N`, `Grade N`, `N`, with an optional trailing year range, N an integer 1 to 6 with no sign or leading zero); K1-2 adds the non-SD digest.

## 10 · Daisy's rulings (00:05Z, ARK1-KATA.md on `lane-daisy-k1-prep` 381bcd6613d0) and a correction of mine

1. Remove the SD row on `sertifikat.sedang_disiapkan` (agreed with Sharon, §9).
2. `/belajar/sertifikat` and `/belajar/[tugas]/sertifikat` are «Anda» whole: they do not consult `stageTable` at all, chrome keys included. Every other Belajar page is «kamu» around its own keys.
3. The SD text is §2.1 of her KATA (exact text; §5 «gurumu»). The other existing SD rows say «Anda» today and are replaced by §2.1 (`cycle.title` «Perjalanan belajarmu», `cycle.none` «Belum ada materi yang disediakan untukmu.», `pretest.intro` «Ini bukan ujian. Jawabanmu dipakai untuk menyusun peta bacaan yang pas.»; `posttest.intro` is kept). The «gurumu» sentences live in `stageTable` only; the base keys (`pengerjaan.galat.recovery_*`, `sync.*`) are untouched, so F1's refusal digest does not move.
4. `sync.*` (8 keys) is the player's own messages and turns «kamu». `perangkat.*`, `kunci.*`, `pembelajaran.*`, `akun.*`, `sesi.bukan_anda`, `lapor.*` stay «Anda» (this corrects §2, where I had grouped `sync` with the shared-with-an-adult pages).

**Correction of my counts (§1).** My regex took lower-case keys only and missed 269 rows whose key holds an upper-case letter (`sertifikat.status.ISSUED`, `verifikasi.status.DITINJAU`…). Method now: the lines of `const table: Table = {` to its closing `};` (`hle.ts:3648-8629` on `5576e3e6`); a row starts at `^  "[A-Za-z0-9_.]+": \{`; a row is counted when an ID field (`default`, `learner`, `educator`, `staff`, `public`; never `en`/`en_*`) matches `\bAnda\b`. Result: **4336 rows; 439 rows with «Anda» (441 ID texts); 0 rows with «kamu»**, which equals Daisy's 4336 and 439. The earlier 4063 / 414 / «77 learner-area keys» are superseded; the 77 must be recounted with the same method before the before/after.

**The tour (from the code).** `varianBelajar(null)` is the only call (`belajar/page.tsx:542`), so today every learner gets `netral` = `tur.nt.*`. `tur.sm.*` is `menengah`, shown only for `"menengah"`. An SD learner, once the stage is passed, is shown **`sd` = `tur.sd.*`** (`BELAJAR_SD`, 7 steps; judul/isi, `kosong` on step 1). `tur.sd.*` holds no «Anda» today; `tur.nt.*` holds 3. So the K1 harapan covers `tur.sd.*` whole; `tur.nt.*` and `tur.sm.*` are not touched by K1.

## 11 · The rule, as ruled (Bob 00:07Z, with Sharon's conditions; option B)

**Rule.** A learner is read as «SD» only when **every one** of their own open placements has a Tingkat whose number is 1 to 6, and they all agree. Otherwise «Anda»: any disagreement, no placement, a name with no clear number, any error. The stage comes from the school's structure only: never from age, never chosen by the learner, never from a course.

**How the Tingkat is found (Sharon).** The nodes are fetched **by the ids of the learner's own open memberships** (`memberships` with `valid_to is null`, own rows), never by listing the school's nodes. A membership on a Kelas (`CLASS`) names its Tingkat through `parent_id`; that parent id is read from the node already fetched and fetched in one more `in (…)` by id. A membership directly on a Tingkat (`COHORT`) uses that node. A parent that is not a `COHORT`, or a node that cannot be read, is a placement with no number → «Anda».

**The closed set of name shapes** (a pure function `tahapDariNama(nama): 1..6 | null`, case-insensitive, whitespace trimmed, one match or null):

| Shape | Examples read | Number |
|---|---|---|
| `Kelas N`, `Tingkat N`, `Grade N`, `Class N`, `Level N` | «Kelas 5», «Tingkat 5», «grade 3» | N |
| `N` alone | «5» | N |
| any of the above followed by a year range: `— 2026/27`, `- TA 2026/2027`, ` 2026/2027` | «Tingkat 5 — 2026/27» | N |

N is one digit `1`–`6`, no sign, no leading zero, no other digit beside it. Everything else is `null`: «Kelas 5A», «Kelas A», «Kelas V» (roman), «Kelas 10», «Kelas 07», «Kelas 0», «Kelas 7», «Kelas 5 dan 6», «5-6», an empty or missing name. Only the matched digit leaves the function; **the name is never echoed, logged or put in an error**.

**The function over placements** (`tahapBelajar(namaTingkatList): "SD" | null`): `"SD"` only for a non-empty list in which every name parses to 1–6 (they may differ in number: Kelas 4 and Kelas 5 are both SD; a 6 beside a 7 is `null`). No exception ever leaves it (a `try/catch` returns `null`).

**Where it is used.** One reader in `src/lib/` (it reads the placements and calls the pure function), imported by the learner pages only; the stage is passed to `t()` for the **learner persona only**. `t(key, "public", { stage })` ignores a stage for every key (Sharon: a register that varied by account on a sign-in or refusal line would be a signal about the person). No migration, no RPC, no grant: plain selects under the learner's own row security.

**Tests (red first, each with a plant).**
1. `tahapDariNama`: a table, one case per shape above and per refusal listed (about 25 rows); plant: a match that echoes a wide digit class (`\d+`) turns «Kelas 10» → 1 red; plant: returning 6 for null.
2. `tahapBelajar`: no placement; one placement SD; two placements both SD; two placements 5 and 7; one unreadable; an error thrown by the reader; plant: «SD» on error is red.
3. `t()`: a `public` persona with a stage gets the base text for every key with a stage row (plant: public honours stage → red).
4. The guard of §9 (usage-based, a plant per class).
5. The digest: every learner-persona key for a learner with no stage equals main's text.

K1 code may start on a branch from main once this rule is in the map (this section). K1 merges after H1; its `hle.ts` edit stays inside the `stageTable` block. Words (§10) are Daisy's harapan; K1-1 (the pure function and its test, no visible word) does not depend on them.

## 12 · Daisy's addendum replaces §11's rule (Bob 00:10Z; `KEPUTUSAN-KAMU-SD-TAMBAHAN.md`, `lane-daisy-k1-prep` 18bd219f). Option B with safeguards

**The rule (a learner is SD only if ALL hold; any doubt, missing read or error gives «Anda»):**
1. every current placement's Tingkat name parses to 1 to 6, and all give an SD reading;
2. no placement's name carries a non-SD stage word: `SMP`, `MTs`, `SMA`, `SMK`, `MA`, `SLTP`, `SLTA`, `Menengah`, `Universitas`, `Semester`;
3. **the institution has a Tingkat that parses to 6 and none above 6** (a school numbering 1 to 3 or 1 to 4 is not SD even for a «Kelas 2»: a pre-2013 SMP numbered its grades 1, 2, 3);
4. the institution's name carries no non-SD stage word from rule 2 («SMP Sintetis Rajawali» is never SD);
5. no placement, an unreadable name or a failed read: «Anda».

**The name shapes are Daisy's table, not the §11 set.** The number is the first numeral after stripping «Kelas», «Tingkat», «Grade», «Kls», «Tk» and punctuation; a name with two different numerals is not read. Read as SD: `1`, `Kelas 3`, `Kls 4`, `Tingkat 5`, `Grade 2`, roman `I V X` uppercase up to `VI` (`Kelas IV`, `VI`), `Kelas 1 SD`, `SD Kelas 4`, and a class letter is dropped (`Kelas 1A`, `Kelas 4-B`). Not read: `VII`/`VIII`/`IX`/`X`/`XI`/`XII`, `7`, `9`, `10`, `12`, `Kelas 0`, `Kelas 13`, `Kelas 7A`, any stage word (`Kelas 1 SMP`, `2 MTs`, `1 SMA`, `3 SMK`), no number (`Kelas Ceria`, `Tingkat Dasar`, `Kelompok A`, `TK B`), more than one numeral (`Kelas 1 dan 2`, `1-3`). Tests: her table row by row, a plant per safeguard (an SMP institution with a «Kelas 2»; a school with Tingkat 1 to 3 only; one SD and one non-SD placement), an unreadable Tingkat; never cached across schools or a change of placement.

**What this does to the code already pushed (`ar79/k1-stage` 3a1a2b53, built to §11, no PR).** K1-1's structure stays (a pure parser, a pure combiner, a reader that fails to null, plants), but: the parser is replaced by Daisy's shapes (roman numerals, `Kls`, a dropped class letter, the first-numeral rule, `SD` allowed, stage words refused), and the combiner gains rules 2, 3 and 4. A name of the form `Kelas 5A` is **read as 5** under her table and was **refused** under §11 (a direct difference between the two sets; Sharon's «stated closed set of name shapes» is satisfied by her table only if Sharon confirms it as that set). I make **no further K1 code until Sharon has ruled**.

**Questions to Sharon (rule 3 and the shapes):**
- **Rule 3 needs the institution's Tingkat names.** The learner can read them by row security (`org_nodes_select` is `is_member_of_institution(institution_id)`, and `institutions_select` the same for rule 4's name), so no new grant. But her condition forbids **listing the school's nodes**. A bounded form I can offer: one select of `org_nodes` where `institution_id` is the institution **of the learner's own nodes** (the id read from those nodes, never a parameter), `kind = 'COHORT'`, `is_active`, selecting `name` only, capped (say at 60 rows; more than the cap → «Anda»); the names are parsed and discarded, never returned, echoed or logged. If she does not allow it, K1 builds rules 1, 2, 4, 5 and rule 3 waits for option A (Daisy: rule 3 then moves to a server-side flag).
- Rule 4's institution name: one select of `institutions.name` by the institution id read from the learner's own nodes, parsed for stage words only, never returned.
- Her confirmation that Daisy's table is the closed set of shapes (§11's closed set is withdrawn).
- Which Tingkat nodes count for rule 3: active ones only, in any academic period, or the learner's current period only (my lean: active, any period: an SD school's structure of 1 to 6 should not vanish between years).

## 13 · Sharon's rulings on §12 (00:24Z) and the module as built (`ar79/k1-stage` db109a39)

Sharon accepted rule 3's bounded read, rule 4's read and Daisy's table as the closed set, with additions. As built:

- **Rule 3's read:** one select of `org_nodes` with `institution_id` taken from the learner's own nodes (never a parameter), `kind = 'COHORT'`, `is_active`, **the learner's current period** (`academic_period_id`), columns `id, name, kind`, capped at 60 rows (more reads «Anda»). **The period is taken from the learner's own open placement nodes; placements in two periods, or in none, read «Anda»** (her reason: an old period can bring a stale «6» into a school that now holds only 1 to 3, the unsafe direction; current-only can only miss a 6 or a 7, the safe one). A parent Tingkat in another institution or period than its Kelas reads «Anda».
- **Rule 4's read:** `institutions.name` by the same institution id, parsed for stage words only; a name over 120 characters is not read.
- **Names:** ASCII only (a Unicode digit, a full-width digit, a roman-numeral character, a Cyrillic or Kelvin look-alike and a non-breaking space are all refused: lower-casing is ASCII-only and the split is on ASCII space, tab and punctuation); at most 40 characters for a Tingkat name; parsing is linear (a 10,000-character name and pathological repeats read «Anda» within a time bound in the test).
- **The table** is Daisy's, written out in the test row by row, with the three behaviours as cases (`Kelas 5A` reads 5; two different numerals are not read; a stage word is refused). Anything not in it is «Anda».
- **Tests:** K1-T01 (the table and the long/Unicode names, 9 plants), K1-T02 (the rules over what was read, 10 plants), K1-T03 (the reader against a stand-in client, asserting the exact reads, 8 plants): 27 plants, each caught. Three plants that changed nothing observable (equivalent mutants) were dropped rather than kept as decoration. Before the module existed the suite did not load; each rule was then shown red by its plant.
- **Not yet:** no page wired, no `hle.ts` change, no per-request `cache` wrapper (added at wiring), no PR. K1 merges after H1; the wiring waits for H1's learner commits.
