# H1 · step 0: the static map (records only, no product code)

Cut from main `5576e3e6`. Unit: AR-H, layout and accessibility (plan §2 AR-H), first unit. This is a map made by reading `src/` and counting; **every "on main" statement below is a code reading, a hypothesis until the page is walked** (CLAUDE.md). The first commit of H1 therefore measures; nothing is fixed that the measurement does not show.

## 0 · Findings in scope (AR-H list, 23) and what step 0 can already say

| Finding | What the code shows on main (reading) | Needs a walk first? |
|---|---|---|
| L-01 links never underlined | `globals.css:435-436`: `a { text-decoration: none }`, underline on hover only. Confirmed by reading | no: the rule is the cause |
| L-39/K-1 chevron | the row component and every list that uses it: to be listed by the sweep (§1b) | yes (1280) |
| L-40/K-2 «Masuk sebagai» crowds the name | `BarisSesi.tsx`, `.pin-sesi*` (`experience.css:73-134`, `750-754`); already its own row under 1023 px | yes (320/390/1280) |
| L-41/K-3, L-53 «Keluar» boundary | `.pin-sesi-keluar` already has `border: 1px solid var(--line-strong)`; the ledger asks for `--line-control` (3.4:1). Possibly met in part | yes (token value, desktop vs mobile) |
| L-42/K-4 ID / EN | `PengalihBahasa.tsx` is already a two-button group with `aria-pressed`; `.pin-lang button` is `--control-md` high. Possibly met | yes (target size, the «ID · EN» look) |
| L-02 h1 at body size, L-03 titles at 320, L-05 breadcrumb «/», L-06 double announcement, L-07 «Laporkan masalah» wrap, L-09, L-10 | not found by reading alone | **yes: capture on main first** |
| L-04 lone «target 60%» | words and markup on «Minta membaca lagi» | yes; **a visible word may change** |
| L-50, L-51, L-52, L-87 | learner result/lesson/step dots; «Soal 1/3» | yes; **words may change** (text alternative, step labels) |
| L-110, L-111, L-139, L-153, L-159 | visual passes (popover, Bagian C, empty list/regions, role card, tour card at 320) | yes (Z-UX captures) |

Measure-first rule: a finding that does not reproduce on main is closed in the record as «not reproduced at <sha>, <capture>», with no code. L-09 and L-10 are questions, judged and answered in the record, not built.

## 1 · (a) Shared layout components in scope

Authority is the shared component, fixed once (plan AR-H). Candidates, each with the CSS that draws it:

| Component | File | CSS | Findings |
|---|---|---|---|
| root document | `src/app/layout.tsx` | `globals.css` | L-01 (link rule); MASIH_ADA entry (§5) |
| shell, learner/staff header | `src/components/CangkangPengalaman.tsx` (`pin-top pin-shell`, three variants at lines 153, 231, 269, 333) | `experience.css` `.pin-top` 740-760 | L-07, L-40, L-53 |
| session strip | `src/components/BarisSesi.tsx` (via `SesiSaya`, `MenuAkun`) | `.pin-sesi*` 73-134 | L-40, L-41, L-53 |
| language switch | `src/components/PengalihBahasa.tsx` | `.pin-lang` 237-252 | L-42, L-53 |
| list row with chevron | to be found by the sweep (`pin-row`, `ItemNav.tsx`, `TabTempat.tsx`) | `.pin-row*` 298-301, 3468 | L-39 |
| breadcrumb / place line | `NavKonteks.tsx`, `TautanKembali.tsx` and pages' own trails | `.pin-konteks*` | L-05, L-03 |
| pill | 54 sites (§2) | `.pin-pill*` | H2 |
| result line / refusal | `BarisHasil.tsx`, `GarisBidang.tsx` (F1) | `.pin-hasil-*`, `.pin-galat-bidang` | L-06 |
| tour card | `src/components/tur/*` | `experience.css` | L-159 |

`BarisHasil`, `GarisBidang`, `useBentuk` and everything F1 built are read, not changed, except as L-06 needs, and then with F1's tests unchanged.

## 2 · (b) H2: the pin-pill classes, defined once in `experience.css`

Measured (`scripts/h1/pill-sites.mjs`, on this branch): **54 sites**, 43 elements and 11 class maps or constants.

- The classes are already in one file. They are not in one place: the base block is `experience.css:254-264`, and six more blocks edit the same classes: `298`, `301`, `790`, `3296` (the ✓ on `pin-ok`), `3468-3469`, `3763-3764` (`pin-pill-ikon`), `4078-4081`. H2 gathers the definition (base, tones, the ✓ and icon forms) into **one block**, with the row/layout rules (`.pin-row`, `.pin-ganti-banding`) staying with their owners. Values do not change; the check is a computed-style comparison of all five tones and the two forms before and after.
- Tones in use: `pin-ok`, `pin-info`, `pin-neutral`, `pin-attention`, `pin-blocked`; also a bare `pin-pill` (`AsalAi.tsx:59`). `pin-blocked` has one user (`konfigurasi/sertifikat/page.tsx:138`, REVOKED).
- The same tone words are reused by `.pin-banner` (364-370), `.pin-status` (401-403) and `.pin-kp` (2063-2064). They are separate components and are **not** part of H2. The sweep lists them so a rename is never silent.
- 67 further lines colour something with a `--status-*` token (`grep`, `experience.css`/`globals.css`). They are text coloured by meaning (`.pin-luring`, `.pin-lk-bawah`, `.pin-ulang small[data-status="bawah"]`, `.pin-ung-status-*`, `.pin-sehat-gagal`, …). Step 0 does not classify them; commit 2's first job is to (§3).

## 3 · (c) The per-page check that every colour has a text twin

WCAG 1.4.1: a meaning carried by colour is also carried in text or a mark. Two checks, because the first cannot see everything:

1. **Static, on the 54 pill sites** (`H1-PILL-TEKS`): every `pin-pill` element has a non-empty text child (a string, or an `s()/sl()/t()` call). Reading today: **all 43 elements carry text** (5 have it on the next line: `belajar/[tugas]/hasil:292`, `belajar/[tugas]:172`, `belajar/sertifikat:115`, `konfigurasi/sertifikat:232`, `studio/integritas:116`); the 11 class maps are used by elements that render `s(…)`. The test pins this with a plant: a pill with its text removed turns it red. `pin-ok` also carries a ✓ (3296); the other four tones are told by their label alone, and that is the twin.
2. **Per rendered page, on the status-colour rules** (`H1-WARNA-TEKS`): for each page in §4, list every element whose computed colour or background equals a `--status-*` token and which sits outside a pill/banner; each must hold text that names the state (or an icon with an accessible name). The first run **produces the list**; classification by hand follows (§0 rule: a reading is a hypothesis). The result is a table in the build record: element, page, state, text twin, verdict.

## 4 · (d) Pages each change touches

The shell is every signed-in and signed-out page, so chrome changes (commit 3) are walked on **one representative per shell variant** plus the pages named by a finding, not on all routes: learner (`/belajar`, result page), staff (`/konfigurasi`, `/studio`, `/mengajar`), signed-out (`/masuk`, the verification page, «Minta akun dibuka kembali»), the refusal page, tour. At 320, 390 and 1280, ID and EN. Pages per commit are in §6.

## 5 · The MASIH_ADA entry for `layout.tsx` (count 2)

`selftest/arc-lokal.test.ts:36`: `"src/app/layout.tsx": { jumlah: 2, pemilik: "the shell (app.name, drawn in the document language)" }`. The two findings are `t("app.name", "public")` in `metadata` (module scope, no `locale`). `app.name` is `PINTAR` in both languages (`hle.ts:5240`), so no visible word changes. H1 makes `metadata` a `generateMetadata` that reads `currentLocale()` and passes it. The ratchet is red the moment the findings go (it says «a file on the known list no longer has a finding»), so the entry is removed **in the same commit** and the test then reads green. That is H1's acceptance item, as ruled.

## 6 · (e) Commit plan: one commit per concern

Each commit: its files, and a check that is **red on main before the fix** (a test or plant, failing, shown; then the fix).

| # | Concern | Files (expected) | Red-first check |
|---|---|---|---|
| H1-0 | measure (records branch, not the PR): captures of the scoped pages on main at 320/390/1280 ID+EN, a table finding → «reproduces / not» | `scripts/h1/*`, `docs/.../h1/` | n/a, it is evidence; it decides what the later commits contain |
| 1 | L-01 links in running text | `globals.css` (scope: links inside prose, list text and result lines; chrome and buttons unchanged) | static: the rule gives running-text links an underline (red on main); app: computed `text-decoration-line` of a link in a result line (red on main) |
| 2 | H2 pill, one definition; text twin | `experience.css`, `selftest/h1-*.test.ts` | `H1-PILL-TEKS` with plant (text removed → red); computed-style identity before/after; `H1-WARNA-TEKS` list |
| 3 | chrome: K-2, K-3/L-53, K-4 (what the capture shows is still open) | `BarisSesi.tsx`, `PengalihBahasa.tsx`, `experience.css` | rendered page: name row width, control boundary `--line-control` contrast ≥ 3:1 (token read), target ≥ 24 px; each red on main only if the capture shows it |
| 4 | L-39 chevron, with the sibling sweep | the row component and each list that uses it | render test: chevron at the row's right edge in each sibling list (red on main) |
| 5 | L-02, L-03, L-05, L-07 titles, breadcrumb, wrap | `experience.css`, the breadcrumb component | per-page capture assertion at 320 (no title break inside a word, no leading «/») |
| 6 | accessibility tree: L-87, L-139, L-06, L-52 (words may change) | the learner step/count components, empty-list and region markup | render test of the accessible name/role (L-87: not `img`); one announcement for a refusal (L-06) |
| 7 | visual passes: L-110, L-111, L-153, L-159, L-50, L-51, L-04 | per capture | capture assertions per surface |
| 8 | `layout.tsx` → `generateMetadata`; MASIH_ADA entry removed | `src/app/layout.tsx`, `selftest/arc-lokal.test.ts` | the ratchet itself, red when the findings go and the entry stays |

Commits 3 to 7 shrink or vanish where H1-0 shows a finding does not reproduce. **Words before code:** commits 1, 2, 4, 5 and 8 change no visible word. Commits 3, 6 and 7 may (a text alternative for «Soal 1/3», step-dot labels, the «Target bab ini: 60%.» sentence, «ID · EN»); those strings are committed first and go to Daisy.

## 7 · Constraints H1 keeps

- **H1 never touches the no-store helper.** Bob's answer (23:53Z, Sharon's ruling final if she reads it differently): the helper is `jawab` in `src/app/api/aktifkan/_jawab.ts`, the one no-store helper of L-142 / BOB-26, through which every response carrying a secret goes; `src/app/api/akun/foto/route.ts` and `src/app/api/masuk/kartu/route.ts` import it as `jawabRahasia`, and AR-B's static guard keeps it that way. H1 is layout and CSS, so it touches none of the cache-header files (`src/proxy.ts`, `_jawab.ts`, `src/app/api/akun/foto/route.ts`, `src/app/api/masuk/kartu/route.ts`, `src/app/mulai/route.ts`) and no file under `src/app/api/`. That is stricter than the rule and kept on purpose. **The guard is a red-first check:** a static test over each H1 commit's file list (`git diff --name-only <base>..<commit>`) that fails when the list holds any of those five files or any path under `src/app/api/`; its plant is a commit-list fixture that includes `src/proxy.ts`, which must turn it red.
- No migration, no RPC, no grant. No new dependency. No change to the sign-in, activation, recovery or card forms (L-76/L-78 class).
- Plan §0a: the learner bar is checked at 320, not only `/konfigurasi`.
- Screen-reader pass per changed surface is Z-UX's; the plan's AR-H assertion is captures at 320, 390 and 1280 plus that pass.

## 8 · What I need

- **Sharon:** the scope of commit 1 (L-01 is app-wide: which links count as «in running text»), the guard in §7, and that no cache or auth path is in the diff.
- **Z-UX:** the walk plan: pages (§4), widths, ID/EN, the capture names, the screen-reader pass per commit.
- **Daisy:** the candidate strings of commits 3, 6, 7, before any code.
- **Bob:** answered, see §7.

## 9 · H1-0, part one: what token arithmetic says (not walked; Z-UX's captures decide)

Computed from `globals.css` token values on main `5576e3e6` (WCAG relative-luminance formula; `--line-strong` is `rgba(31,42,51,.24)`, blended over the surface):

| Question | Value | Reading |
|---|---|---|
| L-01: link colour against the text around it (`--pintar-primary #245F55` vs `--ink-1 #1F2A33`) | **1.98 : 1** | below the 3 : 1 that lets colour alone tell a link from its text (WCAG 1.4.1, with no underline at rest: `globals.css:435`). **L-01 reproduces by arithmetic.** |
| L-41/K-3: «Keluar» border, `.pin-sesi-keluar` uses `--line-strong` | **1.61 : 1** on `#FFFFFF`, 1.61 : 1 on `#FBFAF7` | below the 3 : 1 of WCAG 1.4.11 for a boundary that identifies a control. `--line-control #808a91` is **3.52 : 1** on white and **3.37 : 1** on the canvas, and 6 other controls already use it (`experience.css:734, 1032, 1104, 1343, 1828, 2106`). **K-3 reproduces by arithmetic; the fix is the existing token, no new colour.** The ledger's «label carries the control, not a 1.4.11 blocker» (Daisy) stands as the severity, not as a reason to leave the token. |
| L-42/K-4: ID / EN | buttons `--control-md` = 44 px | the 24 px target is met by reading; the group has no outline (`--surface-2` on the canvas is about 1.1 : 1) and the selected state is `--pintar-primary` fill. The label carries the control. Z-UX to measure the rendered target and the unselected state. |
| H2: pill text against its soft fill | ok 5.27, attention 4.89, blocked 6.11, info 6.00, neutral 6.26 | every tone passes 4.5 : 1 for text. The pill's colour is not the only carrier (text on all 43 elements). |

So commit 1 (links) and the K-3 part of commit 3 are justified by arithmetic before any capture. The rest of §0 is still measured by Z-UX's «H1-measure» pass on main.
