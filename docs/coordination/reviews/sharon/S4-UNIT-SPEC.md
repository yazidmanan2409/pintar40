# S4 · unit specification (Sharon, 22 Dec)

Asked by Bob 04:38Z. Code read on main `49201880c` (walk records on main `08f36e34`). **S4 is the last development unit; the list below is closed.** A thing found while building goes on the post-4.1 list (reason, size, owner) unless it breaks an owner rule.

Independence: I wrote this, so my later read of the build is not an independent check of the design. Second Eye challenges it before building; Z-UX walks it.

Code readings here are readings, not walks.

**Accepted by the Chief Architect, 22 Dec 04:57Z, all three strikes included.** Added after: sections E2 and G.

**CLOSED 22 Dec 06:10Z, for Second Eye's challenge.** What is built: rows A (with A2 to A4), B, C, E2 (the two confirmed forms and L-88b), F only if style only, and G. E is a record. Struck: D. Where a later paragraph in a part says otherwise than an earlier one, the later governs. Nothing is added without the owner.

## What I would strike

| # | Item | Why | Instead |
|---|---|---|---|
| 1 | **D, the two sitter lines** (`pemeliharaan.darurat.aman` second sentence, `pemeliharaan.darurat.asesmen`) | Cannot be built as written. The only read that works during a stop is `pintar_status_saya`, which says nothing about the reader's sittings or role; other reads are refused (PT503). A migration would be needed. The lines are general statements about a sitting under way, not false for a reader who has none, and break no owner rule | Post-4.1. Reason: needs one more fact in the status read. Size: one function patch and its closing pass. Owner: Second Eye, words Daisy |
| 2 | **D, `pemeliharaan.darurat.kelas_lain`** | A class stop reaches only people with a role or seat on that class's path, so «Anda ada di kelas ini» is true for everyone who sees it. A teacher of two classes is a real case and the line is right for it | No change. Z-UX walks that case and a teacher who also holds a second role; a wrong reading comes back to me and Daisy |
| 3 | **F**, if the Siapkan fix needs markup or words | Your own condition | Post-4.1 |

Everything else stays.

## Rows

Audiences: **L** school learner, primary (SD words) and secondary; **P** professional-learning participant (existing staff, learner persona); **S** staff; **E** evaluator outside production.

### A · the five pages

| Row | Page | Figure / key | State | Audience | Change | Red on the old code |
|---|---|---|---|---|---|---|
| A1 | `/akun` | the five sections and their headings: `akun.perangkat.judul`, `akun.kartu_judul`, `akun.foto.judul`, `akun.tinggal.judul`, `akun.semua.judul`. Card wait duration unchanged | staff page; learner page; computer SHARED, PERSONAL, unanswered | S; L; P | Each `pin-sec` section becomes `Bagian` (level 2). Same keys, same order, same conditions. `#foto` and `#meninggalkan` still land (on the heading, as `Bagian` does); the heading ids tests read (`pin-akun-perangkat`, `pin-akun-kartu`, `pin-akun-semua`) stay | Page test, staff and learner: no `pin-sec` on `/akun`, every section is `Bagian`, both anchors resolve to a heading |
| A2 | `/lapor` | `lapor.lakukan`, `lapor.harapan`, `lapor.terjadi`, `lapor.hentikan`; refusals `lapor.kode.report_input_invalid`, `report_failed` | refused (blank field), failed (database), sent | S | The report form goes on `FormAksi` with `SimpanIsian`, as the S3b certificate forms did: a refusal keeps what was typed for one press; `REPORT_INPUT_INVALID` names the first blank field from a closed list; `REPORT_FAILED` stays one line with its reference. The four names join `PULIH`. **On success the kept entry is removed** (`/lapor/saya` mounts `SimpanIsian` for the form's id). Nothing typed is ever in an address. The screenshot is attached again after a refusal, as today | Browser-level: type three answers, make the send fail, the text is still there (old: empty). Then send well: the tab's storage holds no entry for the form. S2A-B01 stays green with the new names |
| A3 | `/lapor/saya` | list, dates, `lapor.langkah.*` | empty, list, `?hasil=diterima` | S | Only the removal line from A2. Correct the comment that still states D-037's response times (ruling 90 withdrew the promise from the words). The list stays as it is | covered by A2 |
| A4 | `/evaluasi` | `evaluasi.judul`, `.intro`, `.pilih`, `.mulai`, `.refused`, `.sebagai`, `.gagal`, `.keluar_selesai`, `galat.beranda` | refused, list, viewing as, failed, just left | E; any refused account | The keys exist in ID and EN; the page draws Indonesian only. Give `t` the reader's locale, put the page on the shared page classes, remove its `MASIH_ADA` entry. Persona labels and school names are database data and stay | EN reader on the refused page reads «The demonstration room is not available to this account.» (old: Indonesian). W1-L01 holds with the shorter list |

No other form changes: leaving PINTAR, sign out everywhere, the maintenance sign-out and the persona buttons take no typed text, so they need no kept entry. Their second step and required box stay.

Handlers (`/api/akun/foto`, `/api/akun/kartu`, `/api/assets/read-url`, `/api/assets/upload-url`, `/api/dev`, `/api/evaluation/assume`, `/api/sesi/keluar-semua`): **no change**; each gets its line in E.

### B · a held sitting on the chapter page

| Page | Key | State | Audience | Change | Red on the old code |
|---|---|---|---|---|---|
| `/belajar/[tugas]` | `siklus.kartu.ditahan` (SD form exists) | the latest Pemetaan Awal or Uji Penguasaan sitting is held | L; P | **One place:** `posisi()` takes the hold (from `catatanBab`'s `ditahan`, the home's source) and `tanpaMulai()` answers true for it at both steps; the chapter page asks `tanpaMulai` for Pemetaan Awal too, and its step line is the held line. Note the page draws that line only for Uji Penguasaan or with map cards today: a held Pemetaan Awal must draw it. The heading stays. The home card is already right | For each instrument, SD and non-SD: the held line is drawn and there is no link to `/pemetaan` or `/penguasaan`. Control: after the teacher resumes, «Lanjutkan» is back. Unit test on `tanpaMulai` |

«Held» is the database's own answer (`pengerjaan_saya.ditahan`), so a lifted stop does not keep the button away. For a participant the line names «Guru Anda» although the platform admin decides; the home says so today. Post-4.1, Daisy.

### C · words, no migration (Daisy, `3a23fbd78`)

| Row | Page | Key | State | Audience | Change | Red on the old code |
|---|---|---|---|---|---|---|
| C1 | every page that draws the shared refusal with the learner voice | `tolak.arti`, learner text only | any refusal | L; P | «Jika ini keliru, tanyakan kepada guru.» EN, staff and educator forms unchanged. No SD row | SD learner's held page: the second line carries no «Anda». Update the tests that hold the old learner sentence, not the staff one (`selftest/mulai-tolak.test.ts` holds it too) |
| C2 | `/studio/tinjau/kunci/[koreksi]`, `/studio/paket/[course]` (`DaftarDampak`) | `studio.kunci.dampak.kolom.target`, `.tercapai`, `.belum`, `.bila` (figure `{b}`) | correction preview; rows with and without a pass mark | S (question authors and reviewers) | Daisy's table word for word; rows with no pass mark keep «—» | `ars4-harapan.json`; `s1-kata` and `c1w-layar` hold the old sentence and change with it |

### E · route table (reconcile, do not re-audit)

Z-UX fills it from `S4-ROUTE-LIST-DRAFT.md`; I check it. One line per DECIDE route (`/terkunci`, `/aktifkan`, `/aktivasi`, `/aktivasi/orang`, `/auth/callback`, `/keluar`, `/verifikasi/[token]`, `/id/[pintarId]`, `/edukator/ringkasan`, `/pengembangan/[simpul]`, `/akun`): owning unit, the test id or walk file with its sha, exemption left. Anything with no such evidence is written «not verified», not filled from memory. Also:
- the account-card handler named on **both** `/akun` and the M1 activation wizard;
- exemptions left after S4: `components/pelajaran/Halaman.tsx` (1, the lesson page) stays and is said plainly;
- L-31: the words promise no response time and `d2r`'s period guard holds it; a non-staff reader gets the tell-your-teacher page, never the form;
- cross-unit journeys: both audit-journeys jobs on the frozen head, quoted from `conclusion`.

No code, so no red-first test: its check is that each cited test or file exists at the sha given.

### E2 · the «Tier C» forms (plan of record 14 Dec 23:55Z: S4 and S2b), each with a disposition

Read on main `49201880c`, not walked. S2b changed none of these forms.

| Form | Ruled then | Today | Disposition |
|---|---|---|---|
| `aktivasi/FormKoreksiEmail` | S2b step 0: answers in place; name and e-mail never stored | values stay in the page's memory through a refusal | **Left as it is**: meets the ruling |
| `aktivasi/KartuJadiEmail` | same | same; cleared only on success | **Left as it is**: meets the ruling |
| `keamanan/PemulihanPin` | S2a: no storage; typed values in the page's memory | as ruled | **Left as it is**: meets the ruling |
| `pimpinan/KartuKeputusan` («Catat keputusan») | S2b step 0: convert; `hasil` may be restored, `catatan` never stored; one answer for every refusal. **Not converted** | a server form: by reading, a refusal clears the note and the outcome | **Walk first.** If confirmed it breaks AR-F («a refusal never clears what the person entered»): keep both in the page's memory, no storage, the one refusal answer unchanged |
| `aktivasi/orang` (name, username) | **none**: my S2b step-0 table left these two server forms out | by reading, a refusal (a username already taken, a blank reason) clears the new value and the reason | **Walk first**, same test and same remedy. The code already travels alone in the address |

Red for both walks: submit a refused value, the typed fields are still filled (expected old: empty).

**Both CONFIRMED by Z-UX's walk (`dcc0710f6`, main `49201880c`, ID and EN): converted in S4.** «Catat keputusan»: after a failed send the note is empty and the outcome back on the first option. `/aktivasi/orang`: a taken username clears the username and the reason; an unchanged name clears the reason. For «Catat keputusan» no typed value can be refused, so its red test makes the write itself fail (the walk held the row until it timed out). ~~L-88b's walk is still to come.~~ **L-88b CONFIRMED** (`7864899f0`, main `49201880c`, ID and EN): «A-1» sends no request and gets only the browser's bubble.

**E2 accepted by the Chief Architect, 22 Dec 05:07Z.** L-88b is in S4 (an approved row, not new scope). `KartuKeputusan` and `aktivasi/orang`: Z-UX walks both; confirmed means converted in S4, in the page's memory with no storage; not confirmed means left.

The two e-mail forms and the name forms rely on the browser's own bubble for an empty or malformed field, as many PINTAR forms do. AR-F was closed by named rows and none names them: **note only**.

**One open row found on the way (not in the five): L-88b**, the school code «A-1» on `/pendataan`, assigned to S2b (plan of record 14 Dec 19:02Z). The field still carries `pattern` and the form is browser-validated, so «A-1» gets the browser's bubble and never PINTAR's line. I passed S2b's build without seeing this. It breaks an approved row today: **in S4**. Change: that form stops relying on the browser's check and `pendataan.kode.bentuk_salah` is said by the field, value kept (the action already does both). Red: in a browser, send «A-1» from the drawn form; PINTAR's line is announced (old: no request leaves). The typed code travelling back in the address is the ruled «work kept» behaviour (C-1) and is not changed.

**E checked (22 Dec, `audit/79/S4-PART-E-ROUTE-TABLE.md` @ `32c0844ed`): accepted, two walk items open before closure.** Every test id it names is in its file on main `49201880c`, and each walk file I opened exists and mentions its route (the `/aktifkan` walk is J10 L1, which waits for that address in `audit/perjalanan/j10.mjs`). Presence is checked, not a fresh run. Open: (1) the account card on the M1 activation wizard, which the plan of record names and nothing observes (a staff set-up walked to its card; J10's set-up is a learner's, who has no card); (2) the non-staff `/lapor` page seen on screen. ~~The other «not verified» walk cells have a test and need nothing more.~~ The journeys on the frozen head come with the freeze.

**Acceptance line for E (the Chief Architect, 22 Dec 05:16Z): Z-UX walks these once, on the S4 candidate, before the freeze.** `/aktivasi/orang` is walked under E2.

| Walk | What it must observe |
|---|---|
| `/auth/callback` | reached through the real e-mail link; lands signed in where expected; the same link used again gives PINTAR's page, not an error page |
| `/keluar` | signed out by the control; then a signed-in page asks to sign in, the back button included |
| `/id/[pintarId]` | a real ID and nobody's show the same page |
| `/pengembangan/[simpul]` | facilitator, Kepala departemen and Dekan; for the two leaders, no figure or name they may not see |
| `/lapor` as a learner | the tell-your-teacher line, no form |
| the M1 wizard's account card | a staff set-up walked to its card (a learner has none) |

None of these needs more than a walk. Each route also has its test; the wizard's card call has none, so its walk is the only observation of it.

**D, «kelas lain»: no change.** Z-UX walked it on `49201880c`, ID and EN: true for a teacher of two classes and for a teacher who is also Kepala departemen. In the second case `/pimpinan` is refused too and the sentence does not say so. It claims no complete list: a note, not a change.

### G · the owner's ruling of 22 Dec (relayed by the Chief Architect, 05:31Z)
Verbatim: «Approved: the 12 fixes plus the error-page sentence go into S4. Apply terminology according to the audience and institutional context, not through indiscriminate replacement. The five remaining items move to after 4.1 as accepted exceptions. Verify affected journey assertions before freezing S4. No further additions to S4 without my approval. Any newly discovered material security, integrity or educational correctness issue must still be escalated.»

- **In:** L-17, L-18, L-19, L-22, L-24, L-25, L-34 (a line of code, its own red test), L-49, L-65, L-92, L-93, L-100, and the error page's learner sentence (the words half of L-32).
- **Accepted exceptions, after 4.1:** L-15, L-32 (the link), L-72, L-85, L-146.
- **Acceptance (a):** each changed key names its audience and why the word is right there; a key left unchanged on purpose is listed with its reason.
- **Acceptance (b):** before the freeze, every journey and unit assertion holding an old text is listed and changed exactly, and **both** journeys parts are green on the candidate.
- **The S4 list is closed by the owner.** Anything else, a row Z-UX finds still there included, goes to the Chief Architect, who takes it to the owner.

#### G · rows (Daisy's table, 05:45Z)

**Words of record:** `docs/coordination/ux/completion-4.1/ARG-SISA-KATA.md` with `alat/args-harapan.json` (90 keys) and `alat/args-sd-harapan.json` (2 primary-school rows), `lane-daisy-k1-prep` @ ~~`8a780d1c0`~~ ~~`f78f62730` (only change: the two waiting keys are marked, so **88 keys to build**)~~ **`e9934ae7c`, final: 90 keys and 2 primary-school rows, none waits**. Applied key by key, never by search and replace. Page, audience and reason per key, and every key left unchanged with its reason, are in that file: acceptance (a) is met by it.

Checked against main `49201880c` by script: all 90 keys exist, ~~all 90~~ ~~88 differ (red) and the two waiting keys hold today's words~~ all 90 differ (red, checked again on `e9934ae7c`), no placeholder is lost or added. Run once more at 06:14Z, the 2 primary-school rows included: the same. Read for disclosure: no new sentence gives a cause or a figure the old one did not. The S4-KATA words of part C still stand.

| Row | Pages | Audience | Keys | Red on the old code, beyond the expected-words check |
|---|---|---|---|---|
| L-17 report rows are «tujuan pembelajaran» | class and school report, `/pimpinan` grid, `/mengajar/[kelas]/bukti`, `/belajar/hasil` section B | teacher, head, dean; learner on the result page | ~~30~~ ~~28~~ 30 | a 320 px look at the grid's first column and the headings (Z-UX), on the pre-freeze walk (ruled 05:48Z) |
| L-18 the unit with the pass mark | `/konfigurasi`, `/mengajar` refusals, `/belajar/[tugas]` not-ready lines | admin, teacher («materi»); learner («bab») | 11 | — |
| L-19, L-24, L-25 names of modes, school, teacher | `/pimpinan`, report templates, tour menu, feedback, `/akun` refusal | staff; learner for L-25 | 2, 14, 1 | — |
| L-22 a sitting is not a «sesi» | sitting controls, correction refusals, assessment start | teacher, admin, Studio staff, learner | 26 | «sesi» stays for sign-ins |
| L-34 the subject once | `/belajar/[tugas]/lanjut` (line 166) | learner | none: use `namaBab` | a course title that begins with its subject is drawn once; old: twice |
| L-49, L-65 | results card; offline line | learner, with the SD rows | 1, 1 | — |
| L-92, L-93, L-100 | `/konfigurasi`, `/studio/definisi` | staff, admin | 1, 1, 1 | L-100 is the label only |
| error page | every failed page | anyone | 1 (`galat.arti`) | — |

**UX-41 answered (owner, 22 Dec, relayed by the Chief Architect 05:57Z), verbatim:** «Dr Gladys has approved the heading “Capaian Pembelajaran”, replacing “Penguasaan per bagian”. Preserve the distinction between Tujuan Pembelajaran in schools and Kompetensi/CPL in higher education. Do not change the underlying educational meaning or calculations. Incorporate the approved heading into S4 and update the relevant wording and journey assertions accordingly.» Governs where the text below differs:
1. `mengajar.bukti.bagian` and `tindakan.lihat_topik` are **in**. They change with `audit/journey.mjs` 2444 and 2514, `audit/staging/golden-school-laporan.mjs` 359 to 364, and `B5C-BUKTI-K01`.
2. ~~`metrik.kompetensi.arti`, `laporan.sekolah.semua_cukup` and `…_sebagian` come **out** and stay as they are: PINTAR records no institution type, so no page can choose between the two terms.~~ **Reversed (the Chief Architect, 22 Dec 06:03Z):** the three go back in, as Daisy first wrote them: every reader today is a school, and the ruling gives schools «tujuan pembelajaran». `metrik.kompetensi.label` «Capaian kompetensi» stays, so the measure keeps «Kompetensi». They were in the approved twelve, so nothing is added to S4.
3. **Acceptance:** no calculation, metric id, threshold or query changes. Part G's diff touches words, L-34's line and tests only.
4. `konfigurasi/page.tsx:1087` stays out, after 4.1.
The words of record move to Daisy's revised table; its sha closes this part. **Done: `e9934ae7c`.** `mengajar.bukti.bagian` is «Capaian Pembelajaran» / «Learning Outcomes»; `B5C-BUKTI-K01` is restated with its comment and its `selftest/manifest.json` description. The owner approved the English «Learning Outcomes» (relayed 22 Dec 06:16Z): Learning Objectives (Tujuan Pembelajaran) are what learners are expected to achieve; Learning Outcomes (Capaian Pembelajaran) are what the evidence shows they achieved.

**Two things that are not yet in S4, for the Chief Architect:**
1. ~~**`mengajar.bukti.bagian` and `tindakan.lihat_topik`** change a frozen term (D-068, D-157(a); UX-41 recorded open) and `B5C-BUKTI-K01` asserts it. Built only once the owner confirms that the 22 Dec approval answers UX-41; otherwise both keys and that test stay.~~ **Ruled (the Chief Architect, 22 Dec 05:48Z):** both keys **wait** until the owner brings Dr Gladys's answer. With none by the freeze, they stay and the closure record lists them as open with Dr Gladys; S4 does not wait. `audit/journey.mjs:2444` and `B5C-BUKTI-K01` change only together with them.
2. **`konfigurasi/page.tsx:1087`** also joins title and subject by hand (Daisy). The ledger row is the learner's page; the approved change is one line. Not in S4 without the owner.

**Acceptance (b):** Daisy's list of tests and journey scripts holding an old text is the starting list, not the proof. Each is changed exactly; the full database-up suite on the frozen commit and both journeys parts are.

### H · Rulings on Second Eye's challenge (read at `9e9e60682`). Govern where a row above differs

1. **A1 covers six sections, not five.** `PinBaru` («akun.pin.judul», `pin-akun-pin`, inside `AkunSaya`) is a section of `/akun` and takes `Bagian` with the rest; its heading id stays. No new scope: the row is the page.
2. **A1's red:** the card and PIN sections are drawn after a fetch, so the served page cannot show them. A source check: no `pin-sec` in `akun/page.tsx`, `AkunSaya`, `PinBaru`, `FotoProfil`, `MeninggalkanPintar`, `KeluarSemua`. Z-UX sees the drawn page on the pre-freeze walk.
3. **A2's blank field** is an answer of spaces only; an empty one never leaves the browser (`required` stays).
4. **A2's failed send** needs no replaced function and no exception. It is not a required test: Z-UX walks it once on the candidate by holding a lock on the reports table until the call times out (local test database only). **If that walk shows lost text or no message, it is fixed before the freeze.** The required red for kept text is the spaces-only refusal: the other two answers are still there. The page passes `ditolak` for every refusal code, `REPORT_FAILED` included. ~~Ruled otherwise (the Chief Architect, 06:30Z): the failed send is a test and uses the replaced-function exception.~~ Withdrawn by the Chief Architect, 06:36Z.
5. **Behaviour that needs a browser** (A2 kept and then removed; both E2 forms; L-88b) has two proofs: a journeys step, shown red on main before the change and green in **both** journeys runs on the candidate; and a check the CI verdict runs on the mechanism, red on main: A2, a source check that the form and `/lapor/saya` mount the kept-entry pieces (their rules are already tested without a browser); L-88b, the served form carries `novalidate` (the post over HTTP is already green on old code); E2, a source check that the fields are controlled. For «Catat keputusan» the journeys step may alter the hidden `ke` to force a refusal; no lock is needed.
6. **Build notes, agreed:** L-88b keeps `pattern` and adds `noValidate`, and with it Z-UX's F-1 conditions apply (field marked invalid and described by the line, focus once). A4's helper stays named `e`. E2 needs controlled fields in a client component; that values survive the redirect is a reading until the browser shows it. G's old-text search starts from Daisy's list **and** Second Eye's (`a1-layar`, `ard-menunggu-app`, `selftest/manifest.json`, `plants.json`, comments and descriptions included).

**Heading closed (owner, 22 Dec, relayed by the Chief Architect 06:27Z), verbatim:** «Dr Gladys confirms that the heading remains “Capaian Pembelajaran”, with “Learning Outcomes” as its English equivalent. The underlying data continues to represent achievement against individual learning objectives. Do not imply formal phase-level CP attainment. This terminology decision is closed. Proceed with S4.» **Acceptance:** on `/mengajar/[kelas]/bukti` the rows are named as learning objectives, and no text on it, ID or EN, speaks of a phase («fase») or of formal CP attainment. This is a guard: it holds today and must hold on the candidate.

**The Chief Architect's rulings on the challenge (22 Dec 06:30Z); I agree with all four:**
- **A1, six sections.** For `PinBaru`: the outer section and heading only; its form, secret fields, handler, messages and conditions are unchanged (the owner's condition: functionality and security behaviour unchanged).
- **Browser reds live in the journeys scripts:** each is shown red once on the old code with its sha, fails rather than skips, both parts are green on the frozen head, and the PR text names them. The CI check of the mechanism in point 5 stays.
- ~~**The failed report send:** the replaced-function exception.~~ Withdrawn 06:36Z: as point 4 reads.
- **The «Mulai» cases** change with C1 by that one sentence.

### ~~H~~ I · the owner's ruling on Z-UX's nine open rows (22 Dec, relayed by the Chief Architect 06:32Z)

**Fix in S4: L-153 and L-98. Accepted exceptions, after 4.1: L-97, L-138, L-05, L-73, L-95, L-137, L-139.** The sixth `/akun` section is approved «provided its functionality and security behaviour remain unchanged». «S4 scope is now closed. No further additions without explicit owner approval, except that genuinely material issues must still be escalated.»

**~~H1~~ I1 · L-153, the role card on `/konfigurasi/staf`** (`.pin-staf-peran`, `src/app/experience.css`). School admin; one person's current roles; ID and EN. **Style only, no word or data change.** By reading, `.pin-row` is a two-column grid and the responsibilities line falls into the narrow second column, squeezing the first; a browser shows whether that is the cause. **Done when** at 1280, 768, 390 and 320 no two texts overlap and the place and end date are readable. **Red:** a journeys step that measures the boxes (conditions as for the other browser reds); CI checks the style rule.

**~~H2~~ I2 · L-98, «dari {sample}» under a management figure** (`components/pimpinan/AngkaTerkelola.tsx`; `/pimpinan`, `/pimpinan/[simpul]`, the class blocks). Leaders; only figures already shown. Read from the calculators on main `49201880c`:

| Metric | `sample` is | The line |
|---|---|---|
| `class.participants`, `institution.participants` | distinct learners | says learners |
| `class.comprehension`, `class.net_gain`, `institution.net_gain`, `class.readiness_distribution` | distinct learners the figure is drawn from | says learners |
| `institution.safety_gate_pass_rate` | distinct learners, **but the percentage is over sittings** | must not read as «of N learners»: words say it comes from the sittings of N learners |
| `institution.competency_outcomes` | **the largest** number of learners on any one objective, not a base for the list | ~~says «at most N»,~~ **no line under this figure** (Daisy; the Chief Architect, 06:44Z): it is not a denominator, and each shown row carries its own count. **Red:** `AngkaTerkelola` rendered for this metric with a withheld row holding the largest count; old code prints it. **Owner, 22 Dec (relayed by the Chief Architect 06:46Z), verbatim:** «Agreed, remove the line from the competency list». My privacy reading finds no reason against it: the line can only be removed to advantage |

- ~~**Noun:** «murid»; «peserta» where the place is professional learning. The database admits professional-learning sittings only into a professional-learning place's own figures, so one figure never mixes the two.~~ **Corrected 06:43Z:** «murid» only. Professional-learning sittings enter a figure only inside `professional_learning_record`, which `/pimpinan` does not use, so no figure here counts participants. No «peserta» case.
- ~~**Words of record (L-98):** `b1073fff7` (91 keys, 2 primary-school rows): `pimpinan.bukti.dari` is «dari {n} murid» / «from {n} students» with the number inside. The safety-gate figure needs its own words; the sha that carries them replaces this one.~~ **Words of record (L-98 and all of G), final:** ~~`fa98184da`~~ **`5ed2966a0`** (checked on main `49201880c`: 92 keys and 2 primary-school rows; one new key, `dari_pengerjaan`; the only placeholder change is the intended `{n}` in `dari`). **Two keys are built:** `pimpinan.bukti.dari` «dari {n} murid» / «from {n} students», and the new `pimpinan.bukti.dari_pengerjaan` «dari pengerjaan {n} murid» / «from the sittings of {n} students» for the must-be-right pass rate. **The other four new keys in that table are not added**: the three «peserta» forms serve no leader figure, and «paling banyak» has no line to sit on. So section G and I together are **92 keys** and the 2 primary-school rows; the expected-words check leaves those four out.
- **Words:** Daisy's. No figure, threshold, query or privacy rule changes; no count appears that is not on the page today.
- **Red:** a render of the component per row of the table, old code showing «dari N» with no noun; ~~one professional-learning case reads «peserta».~~

**L-97, no work now.** The owner suggests «No conclusion can be drawn yet» as a later English for «Belum dapat disimpulkan», which must not reveal why a figure is withheld, and asks me to confirm it suits every context. That is the after-4.1 review; Pete records it.

**The spec is closed again with this part.**

### F · Siapkan overlap (only if style only)

`/mengajar/[kelas]/siapkan`, teacher, a refused row at 1280: title, origin, date and reason overlap. In S4 only as a style rule on that row; red = Z-UX's overlap measurement on the old code.

## Leader surface

Clean, quoted from Z-UX (`c3599f3a8`, ID and EN, 1280, main `08f36e34`): «Result: nothing found that a leader may not see. No aggregate figure, no other person's name and nothing of the teacher's report on any of the five pages for any of the four.» Not walked: a class stop as a leader (by code, not reached). S4 adds no read and no figure.

## Before the freeze

- Case-insensitive search of unit tests and journey scripts for every changed word and class name (`pin-sec`, `pin-lapor`, the old sentences).
- Full suite with the database up, floor updated, pre-freeze checkpoint with me, one freeze.
- No `supabase/`, no `.github/`, no new dependency. If any row turns out to need one, stop and say so.

## Words of record, moved (22 December)

Daisy `87e3d3e90`, `ARG-SISA-KATA.md`: ~~`5ed2966a0`~~. The only change is `sync.offline`, both registers, which the ended-session unit carries first (`SESSION-ENDED-UNIT-SPEC.md` §8).
