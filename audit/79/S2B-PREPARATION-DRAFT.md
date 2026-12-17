# S2b preparation: fixture, walk plan, route list — Z-UX, 17 Dec (documents and a fixture note only; no src change; no stack was run for this)

Source: `ar79` main as built at 5abeb3fe's parent (S2a build tree read in `/home/user/ard2`), the plan of record (entries 16 Dec 05:07Z, 05:20Z, 17 Dec), and my S4 route list (`S4-ROUTE-LIST-DRAFT.md`). Everything marked READ was read in source; everything marked PROBE must be walked once on the frozen sha before it counts. Nothing here is a verdict.

## 0. Two things to settle before the plan is final

1. **«Account language and school language differ, so the test proves which one wins» (plan of record, S2a/S2b entry) is overtaken by the owner's Option 1 (16 Dec 05:20Z): no stored language of either kind exists** (Second Eye's step-0 map: language is the `pintar-lang` cookie per request, default `id`). So there is no «which one wins»: the reader's selected language is the only one. What the walk can and must prove instead (Option 1 test, already in my S2a plan §E): same account, same school, switch ID ↔ EN: the interface words change; names, school names, class names and user-entered text do not. To make «data stays as entered» visible on the transfer screens I use the world's two schools that already differ in the language of their data (see §4). **Ask for Bob:** confirm this reading, or tell me the owner wants something I have not seen.
2. **S2b's own transfer screens?** The transfer forms (`transferMintaAction`, `transferTerimaAction`, authorize/execute/reject) live on `/konfigurasi` (S2a). Second Eye lists the two transfer request forms inside S2a. I treat the language-differs walk as S2a's with S2b reusing the same fixture for the Pimpinan/Dekan screens, which show learners of a transferred class. Tell me if Bob wants it the other way.

## 1. The routes S2b owns, from the S4 list (13 pages, 4 handlers), and what falls between S2b and S4

| Route | Kind | Who reaches it (READ) | Calls / is called by |
|---|---|---|---|
| `/pendataan` | page | the administrator who prepares a school's data (an institution's holder of the data-preparation right) | links to `/pendataan/[pekerjaan]` and `/aktivasi` |
| `/pendataan/[pekerjaan]` | page | same; one job (a data preparation job) | forms: pairs «Sama»/«Berbeda» (`putuskanPasanganAksi`), name correction (`benarkanNamaAksi`), confirm (`konfirmasiAksi`), pilot check (`periksaPercontohanAksi`); `/pendataan` also: code form (`simpanKodeAksi`), open (`bukaPendataanAksi`) |
| `/pimpinan` | page | HEAD_OF_DEPARTMENT and DEAN over an assigned node (`management_scope_over_node`) | decision cards (`KartuKeputusan`, `putuskanAksi`) |
| `/pimpinan/[simpul]` | page | same | |
| `/pimpinan/[simpul]/murid`, `/murid/[orang]` | pages | same | |
| `/pimpinan/[simpul]/soal` | page | same | key-report form (`laporKunciAksi`: sebab radio + catatan) |
| `/pimpinan/[simpul]/umpan-balik`, `/[siklus]`, `/kelas/[kelas]` | pages | same | open/close a round (`bukaPutaranAksi`, `tutupPutaranAksi`) |
| `/dekan/ringkasan` | page | DEAN | read-only (no form) |
| `/aktivasi` | page | administrators | `FormAktivasi`, `LembarKartu` → `/api/akun/aktivasi`; `KartuUlang` → `/api/akun/kartu-kelas`; `KartuJadiEmail` → `/api/akun/kartu-ke-email` |
| `/aktivasi/orang` | page | administrators | `koreksiNamaAksi`, `koreksiUsernameAksi`, `FormKoreksiEmail` → `/api/akun/email` |
| 4 handlers: `/api/akun/aktivasi`, `/email`, `/kartu-ke-email`, `/kartu-kelas` | handlers | called by the S2b pages above | S2b walks them through their callers |

**What can fall between S2b and S4 (listed so nothing does):**
- `/api/akun/kartu` (S4): called by `/akun` and the M1 activation wizard, NOT by `/aktivasi`. S2b asserts that `KartuUlang` calls `/api/akun/kartu-kelas`, not `/api/akun/kartu`.
- `/aktivasi` is also linked from `/konfigurasi` (waiting count, S2a asserts the link only) and from the staff navigation (shell, S4 sweep walks the link on every role; S2b walks the page).
- `/edukator/ringkasan` and `/pengembangan/[simpul]` (S3a) are opened from Pimpinan and Konfigurasi: S2b asserts the entry link only; S3a walks the page. The S4 draft says «S2b persona pass may add readers: decide» for `/pengembangan/[simpul]`: my recommendation is **S3a walks it with the HoD and Dekan personas added** (their ruled audiences), S2b asserts the link.
- `/pemeliharaan` (S4): a Pimpinan or Aktivasi reader meets it during maintenance; S4 walks it, S2b does not.
- The shell account menu and the context chooser (the working-context guard of `pimpinan/layout.tsx`): S4's sweep; S2b walks only that the guard offers the right context for its own pages.
- `KartuKeputusan` also renders on a read-only variant (no `aksi`): if any other route renders it, S2b walks the component once and the other route's unit asserts it. PROBE: grep the callers at the frozen sha.

**Handlers: two meanings of the word, reconciled with Sharon's S2b preparation (d505ea04).** My «4 handlers» are the four ROUTE handlers under `src/app/api/akun/` (`aktivasi`, `email`, `kartu-ke-email`, `kartu-kelas`). Sharon's «handlers» are the SERVER ACTIONS: `simpanKodeAksi`, `putuskanAksi`, `laporKunciAksi` and the aktivasi ones. No contradiction, two lists: S2b owns BOTH (the 4 route handlers, and the server actions of its pages: `simpanKodeAksi`, `bukaPendataanAksi`, `putuskanPasanganAksi`, `benarkanNamaAksi`, `konfirmasiAksi`, `periksaPercontohanAksi`, `putuskanAksi`, `laporKunciAksi`, `tutupPutaranAksi`, `bukaPutaranAksi`, `koreksiNamaAksi`, `koreksiUsernameAksi`). The S4 draft counts only route handlers. **Corrected on Bob's point:** `/api/sertifikat/ganti` is S3b's (Sharon's ruling 20:49Z), not S2a's: S4 list updated (S2a 3 handlers, S3b 3).

## 2. Form inventory (READ), and the S2a standing checks each one gets

Each form gets the standing set from my S2a plan §A (stays where the form is, ONE announced line, typed values back only for ELIGIBLE fields, no browser bubble, no horizontal scroll, three refusals in a row, ID and EN, 1280 / 390 / 320), and the ineligible-field rules of §A2 where a confirmation or a sensitive field exists.

| # | Form | Page / persona | Fields (READ) | Refusal reachable from the screen? |
|---|---|---|---|---|
| P1 | School code (`simpanKodeAksi`) | `/pendataan` · administrator | `kode` (text) | yes: empty / wrong shape |
| P2 | Open the preparation (`bukaPendataanAksi`) | `/pendataan` | none typed (a press) | refusal only by state (PROBE) |
| P3 | Pair decision «Sama» / «Berbeda» (`putuskanPasanganAksi`) | `/pendataan/[pekerjaan]` | hidden only | by state only (PROBE) |
| P4 | Name correction (`benarkanNamaAksi`) | same | hidden `ordinal` + a typed name (PROBE) | to be read |
| P5 | Confirm (`konfirmasiAksi`) | same | confirm control | by state (PROBE); a confirmation field: NEVER restored |
| P6 | Pilot check (`periksaPercontohanAksi`) | same | none typed | by state |
| L1 | Decision move (`putuskanAksi`) | `/pimpinan` · HoD, DEAN | hidden `keputusan`, `ke` (UNDER_REVIEW or DECIDED), `hasil` (3 outcomes, only with DECIDED), typed `catatan` | yes: malformed → `?galat=1&keputusan=<id>` (the card shows the line) |
| L2 | Key report (`laporKunciAksi`) | `/pimpinan/[simpul]/soal` · HoD, DEAN | `sebab` (radio, first checked), `catatan` (textarea) | yes: reason too long / empty catatan if required (PROBE); the answer comes as `?lapor=<code>#soal-<item>` |
| L3 | Open a round (`bukaPutaranAksi`) | `/pimpinan/[simpul]/umpan-balik` | PROBE | PROBE |
| L4 | Close a round (`tutupPutaranAksi`) | same | a press, a returned cause (`SebabTutup`) | by state |
| A1 | Activation (`FormAktivasi`, `LembarKartu`) | `/aktivasi` · administrator | per person (PROBE) | PROBE; the card text is a sensitive output: nothing of it in tab storage, address or logs |
| A2 | Card again (`KartuUlang`) | `/aktivasi` | a press | by state |
| A3 | Card to e-mail (`KartuJadiEmail`) | `/aktivasi` | an e-mail address (PROBE) | yes: empty / bad shape |
| A4 | Name correction (`koreksiNamaAksi`) | `/aktivasi/orang` | `nilai` (≤200, required), `alasan` (≤500, required) | yes |
| A5 | Username correction (`koreksiUsernameAksi`) | same | `nilai` (≤20, `autoComplete=off`), `alasan` | yes |
| A6 | E-mail correction (`FormKoreksiEmail`) | same | PROBE | yes |

**Ineligible-field rows (owner's precision; one explicit row each, with a plant that would restore it):**
- P5 confirmation and any «yakin»-type control: stays cleared after a refusal; nothing in tab storage, address or page.
- A3 and A6 (e-mail): sensitive recovery-adjacent inputs (Tier C): treat as the §A2 sensitive class (kept nowhere) **unless Sharon's field list says eligible**: her Tier C list decides, I follow it. Open item: I have not seen her list for aktivasi/orang, FormKoreksiEmail, KartuJadiEmail and KartuKeputusan (plan entry: «each comes to Sharon as a field-and-code list before conversion»).
- A1: the issued card (credential-like): never in the address, never in storage, never logged.

### 2b. Sharon's findings F1-F4 and F6 as walk targets (her record d505ea04; each a hypothesis until walked)

| Finding | Walk (plant or canary included) | Pass condition |
|---|---|---|
| **F1** school code and form id in the address (`simpanKodeAksi`, `kenapa=`) | on `/pendataan` press P1 with a 200-character code, then a 2-character one, then a code held by another school (needs the second school's code: PROBE fixture) | the address carries NO typed value (not even a failed one) and no form id; the line stands at the `kode` field; `kode` restored (the only eligible field) |
| **F2/F3** one failure for every refusal on decisions (`putuskanAksi`) | three refusals on the same card position: (a) a decision that does not exist (hand-made uuid), (b) a decision of another department (second HoD persona or the other school's decision id), (c) an already DECIDED decision; plus a canary string as `keputusan` | **the address and the page of (a), (b), (c) are BYTE-IDENTICAL** (I save the URL and the rendered line text of each and compare bytes); a non-uuid canary is not in the address; only a missing or invalid `hasil` may name a field |
| **F4** two handlers that ignore their result (`putuskanPasanganAksi`, `benarkanNamaAksi`) | decide the same pair twice; correct the same name twice (or after the intake is confirmed) | a refusal is SAID at the pair or the name with a closed line, not silence; PROBE shows today's behaviour first |
| **F6** `catatan` not eligible in `KartuKeputusan` and `laporKunciAksi` | refuse each form with a typed `catatan` (canary text), then reload and re-open | `catatan` is empty after the refusal, nothing of it in tab storage, address or page; `hasil` and `sebab` (closed) are restored; a plant that makes `catatan` eligible is red |
| F5 (hidden field storage) | with a hidden field holding JSON or long text mounted | not in the stored entry (belongs to S2a's isian.ts or S2b's first commit) |

## 3. Per authorised role: what the form SHOWS against what it SUBMITS (owner/Bob: «compare»)

Method, per role and per form: (1) read the controls the card/page offers (button words, which exist) and the hidden fields each would submit (`ke`, `hasil`, ids); (2) assert the set offered equals the state machine's next steps (`langkahBerikut` mirrors `advance_management_decision`); (3) press each and assert the resulting state and the recorded row equal the words shown; (4) from the other role, assert what must NOT be offered is absent (decided card: no controls; the reader's own open integrity referral: no move for the reader, `menungguOrangLain`).

Personas in the audit world (READ in `audit/dunia/*.sql`):

| Role | World persona | S2b use |
|---|---|---|
| DEAN (head of school) | `smp.kepala` (SMP Cendekia), `sd.kepala`, `w18.dekan` (Bootstrap) | `/pimpinan`, `/dekan/ringkasan`, decision cards |
| HEAD_OF_DEPARTMENT | `smp.wakasek`, `sd.wakasek`, `w14.kaprodi`, `w18.kaprodi` | `/pimpinan/[simpul]/…`, key report, rounds; refer an integrity signal to management |
| Institution administrator | `smp.admin`, `w14.admin` | `/pendataan`, `/aktivasi`, `/aktivasi/orang` |
| Not authorised (must see the refusal page, not the card) | `smp.guru8a` (educator), a learner | `/pimpinan` and `/pendataan`: the generic refusal page, no leak of the figures |
| Platform administrator | `pintar.admin1` | `/aktivasi` (waiting count link): PROBE whether the page offers anything outside a school context |

## 4. Fixtures: what exists, what is missing

| Need | Exists (READ) | Missing / to write |
|---|---|---|
| One undecided management decision for the head of school (INTEGRITY_REFERRAL, awaiting) | `fiksasi/ard-integritas.sql` then `fiksasi/ard-keputusan.sql` | an UNDER_REVIEW and a DECIDED card for the «decided card has no controls» row: `s2b-keputusan.sql` (via `advance_management_decision` as `smp.kepala`) |
| Data-preparation job with a pair, a name to correct, a confirmable state | PROBE `w15-*.sql`, `ard-*.sql` | `s2b-pendataan.sql`, only after the probe says what is absent |
| Feedback round open / closable | PROBE `w9-*.sql`, `ard-menunggu.sql` | `s2b-putaran.sql` if absent |
| Activation: people waiting, a class with cards | `fiksasi/w15-kartu.sql`, `w15-paket.sql`, `w15-staf.sql` | an e-mail-less person for A6 (PROBE) |
| Transfers with data in different languages | `08-w16.sql` + `fiksasi/pindah-e5.sql`: Flamboyan (WIB) → Kenari (WITA): REQUESTED, AUTHORIZED+usable, AUTHORIZED+closed. The Bootstrap school name is English («PINTAR Bootstrap (OFFICIAL evidence …)») against Indonesian-named SMP/SD schools | none for the Option 1 walk; if Bob wants an English-named class and school in the SAME fixture as an Indonesian reader, `s2b-bahasa.sql` renames nothing in the product, only inserts one class and one person with English names through the product's own calls |
| Counts 0 / 1 / many for the leadership screens (Pimpinan lists, Dekan summary) | PROBE per list on the base world | `s2b-hitung.sql` only for the counts the world lacks (same discipline as S2a §D) |

All fixtures: product calls as their actors, synthetic, `dunia.jaga()` guard, no write past a guard, each applied per transaction by `muat.sh --fiksasi`. None written yet: the probe comes first (see §6).

## 5. R-3's before-and-after test (no figure, threshold or withheld reason moves) — aligned with Sharon's shape

Sharon's five-step shape (her record, section R-3) governs: fixtures (a) every section empty, (b) one populated above threshold, (c) one below the small-group threshold (withheld), (d) one withheld per reason the screen can give, (e) `/dekan/ringkasan` for the same states; three sets equal before and after (figures with label key, thresholds with their sentence, withheld-reason keys); the ONLY allowed difference is the method paragraph of an EMPTY section; confidentiality: the withheld state must not reveal a count below the threshold in a title, tooltip, aria-label or data attribute (I read attributes too). My part is the fixtures (a)-(e) in `s2b-hitung.sql` and the two renders at 1280 and 390 before and after; hers is the test. My earlier text-diff plan stays as the walk's own form of it:

Plan: on the SAME world digest, capture before the S2b build (main) and after (S2b frozen sha): for every Pimpinan/Dekan page and role, the **figures, thresholds and withheld-reason lines as text, in ID**, and compare them equal; the walker already records page text in JSON (`teks`), so the comparison is a diff of normalised text from two walks, not a screenshot judgement. Any difference is listed, not fixed: S2b's code may move words and structure, never a number or a reason. Withheld-reason lines are those the page draws instead of a figure when a threshold is not met (e.g. fewer than the minimum cohort): the fixture must include a node under the threshold and one over it (`s2b-hitung.sql`).

## 6. Order of work (what I do now, what waits)

1. **Now (no stack):** this document; Daisy's words inventory and Sharon's Tier C lists land beside it.
2. **One probe walk on the base world** (one stack session, read-only presses only): for each role in §3, dump the forms of the 13 pages (like my `rol`/`kt0` probes: id, noValidate, fields, buttons, links) and the counts. This turns every PROBE above into READ and tells me which `s2b-*.sql` fixtures are really missing. I do it when Bob says the stack may run for this, or between S2a walks.
3. Write only the missing fixtures; one per concern; run each once to prove it loads.
4. Walker: a part per page group (`pend`, `pimp`, `akt`), reusing the S2a helpers (`bacaF`, `hakim`, restore and ineligible checks).
5. On S2b's frozen sha: the plan's evidence as S1/S2a (ID/EN, 1280/390/320, refusals three in a row, ineligible rows with plants), plus §5 before-and-after.

## 7. Questions

1. Is my reading of §0.1 right (Option 1 supersedes «which language wins»)? 
2. Transfers: S2a's or S2b's walk (§0.2)?
3. `/pengembangan/[simpul]` to S3a with HoD and Dekan personas (§1)?
4. May the stack run for the §6.2 probe now (it costs one build of the main head plus one probe run), or only after S2a's walks?
5. Sharon's Tier C field lists for A3, A6, KartuKeputusan: when?

## 8. Fixtures written (17 Dec), each proved to load once on the local stack (no walk yet)

| Fixture | What it makes | Proved | Walk it serves |
|---|---|---|---|
| `fiksasi/s2b-keputusan-selesai.sql` (after ard-integritas, ard-keputusan) | the head of school decides the integrity referral through `advance_management_decision` (UNDER_REVIEW then DECIDED, NO_FURTHER_ACTION), key `s2b.keputusan_selesai` | loads, state DECIDED read back | decided card has no controls; F3 (c) a press on a decided decision |
| `fiksasi/s2b-pendataan.sql` (base world, W16) | a DRAFT preparation job of seven rows at Flamboyan by `w16a.admin` (`import_open`, `import_validate`): a pair by name, a number twice, a bad date, a missing name; keys `s2b.pekerjaan`, `s2b.sekolah` | loads; `/pendataan` lists it «7 · Baru disusun»; its page shows «Periksa daftar ini» | P2-P6, F4 (pairs, names appear after the check press) |
| none needed: school-code form (F1) | Kenari (`w16b.admin`, code KNR, no numbers issued) offers «Simpan kode» in the base world; any three-letter code held by another school (CDK, FLB, MLT) is the refusal | probed (form present) | F1: 200-character code, 2-character code, a held code |

Open: F3 (b) a decision of ANOTHER department or school. SMP Cendekia has ONE department and a single teacher/class (8A), so no second decision of another department can be made without building structure; another SCHOOL's decision needs an integrity signal in that school (Bootstrap has none). Options for Bob/Sharon: (i) accept (a) nonexistent id and (c) decided as the two refusals to compare, plus (b') a decision id of ANOTHER school pasted by hand into the form's hidden field, needing a second school with a decision: a fixture of the same shape at Bootstrap (a sitting, a reconnect, a referral) which I can write; (ii) only (a) and (c). Recommend (i).
**Settled by probe, no fixture needed (17 Dec):**
- **Feedback rounds** (`/pimpinan/[simpul]/umpan-balik`, `/[siklus]`, `/kelas/[kelas]`): DARK BY RULING. `UMPAN_BALIK_TERBUKA = false` in `src/lib/umpanbalik-kontrak.ts` (Z D-6): the three pages answer «Halaman ini tidak ada» to the head of school and to the head of department on their own school and class (walked, 6 openings, main/a81b008c). Their S2b walk is «absent»: the page answers not-found, no page links to it, `/mengajar/[kelas]` draws nothing for it; there is no form to walk (`bukaPutaranAksi`, `tutupPutaranAksi` are unreachable). If the owner restores the rounds (re-grant the nine, set the flag), this changes: the walk then needs a fixture.
- **R-3 report states exist in the base world** (rendered `/dekan/ringkasan?simpul=`): (a) every section empty: SMP Cendekia and SD Melati («Belum ada bukti …», «Sekarang 0 murid; perlu N»); (b) populated above threshold: PINTAR Bootstrap (figures, bands «Batas pita …»); (c) below the small-group threshold with a count: Bootstrap «Belum cukup data … baru 1 murid; perlu 10»; (d) a figure withheld for a stated reason: Bootstrap «Kenaikan … tidak ditampilkan agar hasil bagian yang dikerjakan sedikit murid tidak dapat dihitung darinya» and «Sertifikat terbit: Belum ada bukti …»; (e) the same page for the two readers who may see it. So no `s2b-hitung.sql`. What the base world lacks is a mid state in ONE school (some sections populated, some empty, one under threshold) beyond Bootstrap's: it has exactly that mix.
- **/aktivasi desk with people waiting:** `fiksasi/w15-kartu.sql` exists (SD Anggrek, `w15.admin`, three learners waiting in 1A and 1B).

## 9. F3 (b) answered (Bob 04:14Z: (i)): the Bootstrap fixture, and how the three refusals are driven

- **`fiksasi/s2b-keputusan-bootstrap.sql`**, applied after `s1-terbuka`, `ard-integritas`, `ard-keputusan` (in that order, on the base world): an open Uji Penguasaan sitting at PINTAR Bootstrap goes through the same chain as SMP Cendekia's (ask to continue from a second session, the class's teacher allows, the learner continues: a RECONNECT signal; a head of department refers it): a SECOND management decision exists, in ANOTHER school, awaiting `w18.dekan`. Keys `s2b.bs_sesi`, `s2b.bs_keputusan`. Proved to load (the teacher and the head of department are found among the world's candidates in turn; `w18.dekan` reads one `keputusan` row). First attempt failed on the wrong sitting (a Pemetaan Awal needs no permission): now restricted to `POST_TEST`.
- **The three refusals to compare (byte-identical in the address AND the rendered line):** reader `smp.kepala`, whose card for the SMP decision is on `/pimpinan`: (a) the card's hidden `keputusan` set by hand to a **nonexistent** uuid; (b') set to **Bootstrap's decision id** (another school's: the leak that matters most); (c) an **already decided decision of the reader's own school**, made WITHOUT a second card: two tabs of the same session open the same page, the first tab records the decision validly, the second tab's STALE card is pressed (the decision is now DECIDED). The refusals are saved as address and line text and compared byte for byte; the hand-edited value is a canary string in a fourth press (it must not appear in the address).
- **Not walked:** a decision of ANOTHER DEPARTMENT within one school: the base world has one department (SMP Cendekia: 8A only), so the structure is lacking. Sharon decides whether S2b needs it (Bob's ruling).

## 10. Standing checks added 17 Dec (owner's approval of Design Rules Version 1)
S2b adopts Pete's blocks, so the standing checks of S2A-PREFREEZE-WALK-PLAN-DRAFT.md §I apply to every S2b page and form: 1280/390/320; keyboard, focus, screen-reader text and forced colours; ID and EN; a BEFORE/AFTER inventory of links and forms per role (the baseline is main 62911280: `tangkapan/62911280/s2b-probe/probe-id-1280.jsonl` already holds the 61-page inventory of forms, buttons and links for six personas); no review annotation in the production build. A small addendum is expected from Bob when S2b adopts the blocks.
