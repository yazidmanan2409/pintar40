# S1-r1 (Studio): the one consolidated verification sheet (Z-UX; documents only, nothing walked before the frozen sha, no local stack until then)

Replaces the walk plan S1-WALK-PLAN-DRAFT.md as the working list (its route confirmation stands: 11 pages and /api/draf-ai, main e9df266c, unchanged since 407c5eed). Inputs: Bob 04:40Z and 04:52Z (the owner's one author journey; one owner and one step id per check), Daisy's ARS1-KATA (lane-daisy-k1-prep 8ec731ef, alat/ars1-harapan.json), Second Eye's step-0 map (ar79/s1-records d8ac4c97: S1-STEP0-MAP.md, S1-CODE-FIELD-LIST.md), Sharon's S1 review (NOT yet landed: her rows are marked SHARON-PENDING and are filled when it does).
**Rule of the sheet:** each check has ONE judge. A walk step that gathers something another person judges only RECORDS it (text, counts, a screenshot) and judges nothing; the judge reads my record. Judges: **Z** = Z-UX (behaviour in the running page), **D** = Daisy (words; from her own record against the page text I record), **S** = Sharon (rulings and conditions), **E** = Second Eye (static and test evidence: suite, ratchet, readers), **B** = Bob (process).

## A · Worlds, personas, invocations
- The walk app already starts with PINTAR_AI_STUB_HARNESS=1 (pasang-walk.sh line 29) and the base world already holds W12 (the stand-in provider, the entitlement, the near-end allowance `w12.jatah`, 8A's teacher holding the draft package «Perbandingan dan Skala», key `w12.paket`) and W13 (no entitlement, `w13.paket`). So the AI-draft source needs no new fixture: the author presses «Buat draf soal dengan AI», the stub answers deterministically («Soal latihan i: …»); Second Eye's way (1). This answers my question (a).
- Personas by Second Eye's table (studio-tab.ts): author = the W12 8A teacher (/studio/paket, pratinjau, bank, unggah, kanonik «Pindahkan»); /studio/definisi, /studio/integritas = school admin or head of department (`sd.admin`/`sd.kepala` or the W12 school's); /studio/tinjau and the key page = a reviewer who is not the author; kanonik «Beri izin»/«Tarik izin» = platform admin (`pintar.admin1`). Each persona's world key is fixed on the first load of the frozen sha and written into the evidence.
- Invocations (ID and EN separately; widths 1280, 390, 320 inside): **S1-A** the ONE author journey (W12 teacher, §B), **S1-B** home, bank, definisi, unggah, pratinjau, **S1-C** tinjau and /studio/tinjau/kunci/[koreksi], **S1-D** kanonik, kanonik/[terbitan], integritas. Inside each: read-only reading passes first, the keyboard pass, the screen-reader pass as its own step, form presses last (non-destructive refusals, then data-changing, one destructive final). One run at a time; the head of the frozen branch read at the start and end of each invocation (the gate).

## B · S1-A, the ONE author journey (owner direction, plan of record 726bb11f)
| Step | What happens | Records / judges |
|---|---|---|
| S1-A0 | open /studio/paket/[course] as the author; the AI button is there (W12); the same page in W13 has none | Z: the button present/absent |
| S1-A1 | press «Buat draf soal dengan AI» with the rights tick and objectives; drafts arrive; focus goes to the first new card | Z: focus place once, draft count |
| **S1-L84** | press «Terima» on a draft by keyboard | **Z** judges the behaviour: exactly ONE announcement counted (live-region additions after the press by a MutationObserver; the line is `role=status` at that card; the top line stays off; the card's own name is not announced a second time as a separate announcement; focus on the card once, visible ring); the same page reloaded shows one line, not two; a second «Terima» on another draft announces a new line; the count of waiting drafts drops by one. **D** judges the words: I record the line text; Daisy's expected text is «Soal {i} diterima.» / «Question {i} accepted.» with NO ✓ in the text, the ✓ drawn by `BarisHasil`, `{i}` the position in its lesson (her harapan key `studio.ai.diterima_baris`) |
| S1-A3 | send the AI request again with the rights tick OFF: refused (AI_HAK_SUMBER, nothing reserved); the refusal is one line in the form's result slot (`role=alert`) | Z: one line, announced once; D: text recorded |
| **S1-L125** | correct and resubmit: tick the box, send again | **Z**: objectives, number and the excerpt are still there after the refusal; the rights tick is kept for every refusal except AI_DATA_PRIBADI; the resend with the tick succeeds without retyping; for **AI_DATA_PRIBADI** (excerpt holds a synthetic personal-data pattern) I record what the form does with the tick and what its sentence says; **S** rules which of the finding's two answers is right (SHARON-PENDING); the allowance refusal AI_JATAH_HABIS and the ceiling refusal AI_PLAFON (fixture w12-plafon, last, data-changing) keep the same rule |
| S1-A5 | NOTHING SENSITIVE in the URL or page | **Z**: after every refusal the address carries only the known keys (hasil, kode, ref, baris, n, bagian), the response and the page text carry no typed text (the excerpt, the reasons); for the redirect forms the typed values come back from this tab only (SimpanIsian); no value in a header or cookie |
| S1-A6 | a redirect-form refusal in the same journey (kanonik «Tarik izin»/«Pindahkan» without a reason, or the key «Tolak» without a reason): the line, the typed values back, correct, resubmit | Z: as S1-F |

## C · The checks, one owner and one step each
### C1 · Behaviour (judge Z)
| Step | Check |
|---|---|
| S1-0 | **Reading pass** (read-only, three widths): one h1, headings in order, landmarks named, pills have text, no horizontal scroll, no raw key or brace, H1's link rule intact on the four classless links (tinjau 129/143, DrafAi 96, the tab link) |
| S1-1 | **Keyboard pass**: tab order, no trap, a visible ring, every control reachable. L-144 (held «Ajukan»): OBSERVATION only, never judged (the owner has authorised no scope change) |
| S1-2 | **Screen-reader pass** (own step, accessibility tree): name, role, state and description of every control; result slots are live regions; the AI form, «Terima»/«Hapus» (Hapus behind KonfirmasiBahaya), the release steps |
| S1-L84 / S1-L125 | as §B (behaviour and keep rule) |
| S1-F | **Every converted form** (the set the build names; Sharon rules the set): `novalidate` where converted, one line by the field (or one top line for a code that names no field), `aria-invalid` and `aria-describedby`, focus once with no scroll shift, typed values kept, nothing typed in the URL, no horizontal scroll at 320. Forms I walk, from the map's table: bank «Catat», definisi (new and edit), integritas «Catat», kanonik «Pindahkan»/«Beri izin»/«Tarik izin», paket «Pindahkan», tinjau «Tutup», key «Tolak», unggah (mudah, terstruktur), CatatanPeninjau, TemuanKelompok, LangkahTerbit «Kembalikan»/«Tarik». Button-only forms get only the press-and-line check. Judged against the build's own list; a form the build leaves out is read for what it does today and marked «not converted» |
| S1-P | **Read of the two Studio asset calls** (S1 verifies its own calls only): the upload (PanelUnggah → /api/assets/upload-url) and the preview (/studio/pratinjau/[pelajaran] → /api/assets/read-url): status, no stored typed text; /api/assets/* itself stays S4 |
| S1-R | **Redirect refusal of a page the persona must not see** (wrong role): /studio redirect or HalamanPenolakan, same as main |
### C2 · Words (judge D, from her own record; Z only RECORDS the page text)
| Step | Check |
|---|---|
| S1-W1 | the L-84 line text, ID and EN (above) |
| S1-W2 | /studio/tinjau/kunci/[koreksi]: «sesi» replaced by «pengerjaan» in the three keys (`dampak`, `dampak.terbuka`, `konfirmasi.tanya`); EN at n = 1 reads «1 finished sitting» / «The result of 1 sitting is recalculated»; `studio.kunci.dampak` reads «… Jumlah sekolah: {k}.» / «… Schools: {k}.». To make n = 1 and n > 1 appear I need a key-correction case with one sitting and one with more; **fixture ask to E/Daisy if the base world has only one count** |
| S1-W3 | EN dates on /studio/paket/[course]: the seven `when()` sites (lines 312, 576, 707, 719, 735, 794, 802; SoalKerja 414 via 576) read in EN as «9 Oct 2026, 07.30 WIB», not «9 Okt 2026»; I record every date string on the page in EN and ID |
| S1-W4 | missing locale: the EN pages of all 11 routes read for Indonesian leftovers (recorded as a list; D judges); /studio/pratinjau/<lesson> typed without `?kanonik=1` shows the existing refusal line, no new key (Daisy carry 17) |
| S1-W5 | the refusal sentences of the converted forms, ID and EN, recorded per code (D judges against her code→field list when it exists) |
### C3 · Static, tests and rulings (not walked by me)
| Owner | Check |
|---|---|
| E | the whole suite on the frozen sha (static gate and S2: shared markup and the copy table change); the case-insensitive wording-reader search repeated for the texts the build changes (S1-WORDING-READERS.txt); `arc-lokal.test.ts`: the `studio/_lib.ts` entry removed at acceptance (the list only shrinks); `_lib.s` removed, `when`/`outcomeLine` callers pass the locale; no migration, grant, policy or definer-read change (the role × object matrix is required only if one changes); no test skipped or quarantined |
| S | the L-125 ruling (AI_DATA_PRIBADI: keep the tick, or untick and say so); the set of forms that convert (and whether DrafAi and SoalKerja stay on their own results); her conditions on «input kept» and «nothing sensitive echoed»: **SHARON-PENDING** (I add each as a row with her own wording when her review lands) |
| B | the revision and sha pin «S1-r1 @ sha»; freeze before PR; CI-T1 (#90) merged first; head of the branch unchanged at the end |

## D · Red first, order, evidence, disclosure
- **Red first:** a before-walk on main e9df266c, ID 1280, of S1-L84 and S1-L125 only (expected: no line on «Terima» (AI_DITERIMA is silent); the AI_DATA_PRIBADI untick); DOM plants on the frozen sha: remove the live region, double the line, clear the tick: each turns its check red.
- **Order inside an invocation:** load world → read-only passes at 1280, 390, 320 → keyboard pass → screen-reader pass → form presses (non-destructive first, data-changing next, AI_PLAFON and a destructive press last).
- **Evidence:** audit/79/tangkapan/<sha8>/s1-walk/<invocation>/ with VERDICT.md; pushed BEFORE any message; verdict by trigger to Bob and Sharon, copy Daisy and Second Eye, pinned «S1-r1 @ <sha>»; freshness read (fetch, last ACTIVE REVISIONS block) before starting and before sending.
- **Disclosed limits (stated in advance):** screen reader = the browser's accessibility tree plus a live-region observer, not a live reader; «announced once» is counted from live-region changes, not heard; «no layout shift» = stable focus and unchanged scrollY, not a pixel diff; Studio words are Daisy's, my step only records them; /api/assets/* behaviour belongs to S4.

## E · Open (one line each)
1. The key-correction fixture for n = 1 vs n > 1 (S1-W2): does the base world hold both? (Z asks E; Z checks the world on the first load.)
2. Which forms convert: Sharon's ruling; my S1-F list is adjusted to it.
3. Sharon's S1 review: her conditions fill the SHARON-PENDING rows; until then no check is left without an owner except those rows.
