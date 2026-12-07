# AR-D · build notes (7 Dec)

## L1F4-K05: why it was red, and what was done (the owner, 02:36Z: «we should not return to normalising permanent red tests»)

**Symptom.** `L1F4-K05` failed with `a new certificate for an anonymised holder: P0001:not eligible: unknown session`, in AR-C's tree and in AR-D's alike, so it is not AR-D's. CI is green on it (main 2fb7a377, `selftest contract (strict, local stack)`: `L1F4-K05 PASS`).

**Cause: fixture dependence, not a defect of the code under test.** The case needs two finished, official, uncertified Uji Penguasaan of a class. The first it finds (the seed's one), the second it only *looked for*: `select … where mode = 'POST_TEST' and status = 'FINALIZED' … and exists (official_sessions) … and s.id <> v_sesi`. When the query found no row, `v_sesi` was null, `format('%L', null)` gave `certificate_prepare(NULL)`, and the answer was `unknown session` (not the refusal the case asserts).

**Measured, not guessed (local, 7 Dec):**

| state | `L1F4-K05` alone | full run |
|---|---|---|
| fresh `supabase db reset --local` (one finished official sitting, the seed's) | **red** (second sitting absent) | **green**: the earlier suites of the same run (the fable13 and fable38 worlds) have left a second one by the time l1f4 runs |
| the same database after that full run | **red** (the later suites cleared those rows: 3 finished uncertified, none official) | not repeated |

So the case was green only in full order on a fresh database (which is CI's condition), and red alone or on any database an earlier run had used. That is a hidden order dependence, and a red nobody should have had to explain away.

**Fix (`selftest/db/l1f4.sql`).** The second sitting is made in the case, with the helpers K08 already uses (`f13_kunci_dunia(2, 1)`, `f13_kunci_duduk`), and the case raises if what it made is not official (it would be refused for another reason). It no longer depends on what an earlier suite left. Result, measured 7 Dec: `L1F4-K05` **green alone on a database an earlier run had used** (it was red there), **green in a full run on a fresh reset** (02:53Z), and **green in a full run on a used database** (03:13Z). The case no longer depends on what an earlier suite left, so CI's fresh database is no longer a condition of it.

## Daisy's walk conditions M1 to M4 (ARD-WALK-DAISY.md, ux-1/daisy-experience b106b15a)

Red first: `ARD-A15` and `ARD-A16` failed on 44c91b49 and pass now.

- **M1, one shape.** The label of «Menunggu Anda» is one class (`pin-menunggu-judul`: the small uppercase eyebrow with the usual gap under it) whatever heading level the page needs; the stylesheet used to style only a section's direct `h2`, so the `h3` on `/pimpinan` and in the Studio was plain text. `/pimpinan` draws the block without its label (`tanpaJudul`; its count line already says «menunggu Anda»), and the section keeps its name for a screen reader (`aria-label`). The Studio queue (`/studio/tinjau`) draws no block (Daisy C6, which amends ARD-KATA §4; Bob accepted it): its own list heading and cards say what waits, and its empty line is still guarded by the one reading, so «nothing waits» is never said over a correction that waits elsewhere. Studio home and `/pimpinan` keep the block.
- **M2.** «PINTAR mengusulkan, manusia memutuskan.» (`pimpinan.memutuskan`) is drawn only when a decision card is drawn (`tertib.length > 0`). It no longer stands under the AR-D rows, which are other people's requests.
- **M3.** The block leaves one gap after it everywhere (`margin-bottom: var(--space-7)`; inside the Studio's own spaced column it adds none), so the class page's block no longer touches the stat row.
- **M4, R-2 finished.** The class card on `/mengajar` keeps no running assessment's fraction; each is named, dated and counted once, under «Sedang berjalan». It keeps one line, «Lihat murid yang belum mengumpulkan — {n} murid».

**What `{n}` counts** (`menungguKelas`, executed in `ARD-A16` over a class of 6 with four running assessments that have 6, 2, 1 and 5 submissions): the learners who have not submitted **the first running assessment that is still short**, which is the assessment the line's link opens («Siapa» for that assessment). Here it says 4 and opens the second assessment. It is not the learners across all assessments and not a sum. The sentence does not say which assessment, so with two or more running it is ambiguous: this needs Daisy's words (name the assessment, or change what it counts); not changed in this head.

**Which rows an approver can open on `/pimpinan`.** In this build each row is a link only where the reader's own pair can open its page (`rute`, `ARD-A10`): a head of department's retake row opens `/pimpinan?kesempatan=buka#kesempatan`, their key-correction row opens `/studio/tinjau` (their Studio has the review tab), their integrity row `/studio/integritas`; a reader whose Studio has no such tab gets that row as plain text. The walk's captures predate the link build, so they show every row as plain text.

**Dates.** «Minggu, 6 Des 2026» is `tanggal(now, "hari")`, the page's «today» line from the clock: a date, deliberately with no time. The timestamps of an assessment (`dibuka`, `jadwal ditutup`) are drawn with the time through `labelTanggal`.

## The stated limit: the count is by authority, the list by teaching appointment (Sharon, 03:32Z: «enough, do not narrow»)

`menunggu_saya()` counts what the reader may decide (`boleh_atas_sesi` with `CAN_MANAGE_SITTINGS`, D-1 parity with `daftar_pengerjaan`), in every school where they hold that authority. `/mengajar` lists the working school's classes of the reader's **teaching appointments** (L3, CR-83). A mixed reader, such as a school administrator who also teaches class X, is therefore counted for a held sitting in class Y that they do not teach, and the page lists X's rows only. The count is not narrowed (it would uncount a sitting only this person can release); the link is drawn; no sentence promises a list, the per-row marker is not presented as a sum of the headline, and `/mengajar` draws no «nothing waits» of its own. Executed in `ARD-D08` (administrator over the school with a teaching appointment on another class: `menunggu_saya` lepas 1, `daftar_pengerjaan` over the held sitting's class lists it for the same person, who holds no teaching appointment on that class; plant: a count narrowed to taught classes fails) and in `ARD-A10` (the administrator who also teaches is routed to `/mengajar#berjalan`). Two notes from the review, not changed here: `/mengajar` reads `daftarPengerjaan` per running assessment and again in `berjalanTertahan` (a read that could be shared), and `hitungMenunggu` does not apply the effective-deadline test for continue requests, which is right for a per-row marker and means it is never to be summed into the headline.

## Daisy's M4 final: the «belum mengumpulkan» action belongs to each running row (Daisy 03:51Z, accepted by Bob 03:55Z)

- The class card on /mengajar no longer draws «Lihat murid yang belum mengumpulkan — {n} murid» (its f1 act is filtered from the card; the card keeps its other act, material the class may be given). /langkah is untouched and still asks `menungguKelas`.
- Each «Sedang berjalan» row carries that action with its OWN {n}: the class roster less the learners who submitted THAT assessment (`belumMengumpulkan`, the same two numbers as the row's «n/m mengumpulkan»). The row is already the link to that assessment's «Siapa», so the action is text inside it: no nested link, no learner id. A row with nobody left, and a closed-window held row (it has no fraction), draw none. No figure across assessments anywhere. The words are the existing `mengajar.langkah.f1`; no new key, no migration, no new read, `menunggu_saya` untouched.
- Hook: `data-belum-baris="{n}"` (the marker `data-menunggu-baris` is unchanged).
- Tests: ARD-A16 rewritten and red on 8bd4ca79 (card still drew the line; rows did not carry it; `belumMengumpulkan` absent), green after; B5C-BERANDA-K01's regex pinned the card's old unfiltered line, so it now pins the filtered one (the premise moved by Daisy's decision, nothing relaxed).
- Local: tsc and eslint clean; full run 1491 passed, 3 failed: DR-S14 and DR-D02 (storage, CI only) and BOB26-K01, which needs `CARD_PEPPER` (the CI-only synthetic value) that this run did not set; run alone with it set it passes. 0 contract problems.

## Anchor clearance at 320 px (Z-UX 05:26Z, Bob 05:27Z; red on 608d9389)
Z-UX's full walk of 608d9389 was green but for ONE assertion at ONE width: Bob's 04:16Z anchor check (the «Sedang berjalan» heading visible below the sticky header at 1280, 390 and 320 px). At 320 px the header wraps to two lines (bottom 83 px) and the heading top was 72 px: 11 px under it. Cause: `#berjalan` had the one-line margin (`--shell-bar` + `--space-4`) below 1024 px and nothing for the wrap.
Fix (CSS only, `src/app/experience.css`, nothing else changed, as Bob asked): `@media (max-width: 360px) { #berjalan { scroll-margin-top: calc(var(--shell-bar) + var(--shell-bar)); } }`, the same rule `.pin-koleksi` uses for the same wrap. It is not derived from the header's measured height (the header's wrapped height is not a variable the stylesheet holds); two bars is the repo's existing answer and Z-UX's TWO-anchor step measures it.
Test (red first, ARD-A12): the stylesheet must hold `#berjalan`'s phone rule and its ≤360 px rule. Red on 608d9389 (the 320 px rule absent), green after the CSS.
The other two anchors a menunggu row leads to, `/pimpinan#pin-antre` (keputusan) and `#kesempatan` (ulang), had NO `scroll-margin-top` at all, so they landed under the sticky header at phone widths as `#berjalan` did (Bob 06:06Z: AR-D's own route destinations, the same defect class, include them). Each now carries the same three rules as `#berjalan`: base `--space-4`; below 1024 px the bar plus a gap; below 361 px two bars. ARD-A12 pins all three for each id, red on b1c5f8d6, green now. Z-UX's walk measures them.

## Focus ring on a «Sedang berjalan» row (Daisy 05:38Z, owner-confirmed via Bob)
The row is the link to that assessment's «Siapa» and now carries «Lihat murid yang belum mengumpulkan». `.pin-list` has `overflow: hidden` and `.pin-row` had no focus rule, so the keyboard ring was clipped to a hairline (older than AR-D, but the row now carries the action, so it belongs here). Fix, Daisy's own rule, CSS only: `.pin-row:focus-visible { outline: var(--border-focus) solid var(--pintar-primary); outline-offset: -2px; }` (the ring is drawn inside the row, as `.pin-switch a:focus-visible` does with `outline-offset: -2px`). ARD-A12 pins the rule and the premise that `.pin-list` still clips; red on the previous head, green after. The duplicated held-row wording stays for AR-H (Bob).
Both CSS fixes (this and the 320 px anchor above) are one push, one new frozen head.
