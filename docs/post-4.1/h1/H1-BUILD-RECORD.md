# H1 · build record (H1-r1; code on `ar79/h1-layout`)

Spec: the step-0 map (this folder), Sharon's seven conditions (`H1-STEP0-REVIEW-83e5ee30`), Z-UX's before-walk on main `5576e3e6` (`claude/audit-79-world`, `FINDINGS-ON-MAIN.md`; `src` on `f0831aa1` is byte-identical). Daisy's words: `alat/arh1-harapan.json` (`eca5c809`), words verdict PASS on `66fb7ca5`.

## Findings: what was built, what was not

| Finding | Z-UX's measure on main | What H1 did | Test (red on main, plants) |
|---|---|---|---|
| L-01 links in running text | reproduces | opt-in underline for classless links in `p`, `li`, `small`, `.pin-meta`, `.pin-hint`, `.pin-msg`, outside nav, header, footer, tab strips, `.pin-auth`, `.pin-masuk`; the global `a` is not flipped | H1-L01 (6 plants); selector semantics shown in Chromium: `scripts/h1/link-selector-fixture.mjs` |
| L-41 / L-53 «Keluar» boundary (320, 390, 1280) | reproduces (1.6:1) | `.pin-sesi-keluar` border `--line-control` (3.5:1); the 1280 control Z-UX first found was the account menu's «Keluar dari semua perangkat…», not the bar | H1-K03 (3 plants) |
| H2 pill, text twin | 60 pills, all with text, 0 colour-only | the pill's rules gathered into one block; computed-style identity in Chromium: 109,980 properties, 0 differences; a plant gives 156 (`scripts/h1/pill-computed-style-digest.mjs`) | H1-PIL (4 plants), H1-PILL-TEKS (46 elements, 3 plants) |
| document title (commit 8) | n/a | `generateMetadata` with the page's locale; the `layout.tsx` entry leaves `MASIH_ADA`; title digest equal in ID and EN | H1-JUDUL (3 plants) |
| L-50 result's last lines | reproduces | one class, `pin-hasil-baris`, on the three closing paragraphs; `margin-block-start: var(--space-3)` | H1-L50 (5 plants) |
| L-87 «Soal 1/3» as `img` | reproduces | dots `aria-hidden`; a visually hidden line `pretest.posisi` | H1-L87 (3 plants) |
| L-04 lone «target 70%» | reproduces | sentence `mengajar.ulang.target_bab` | H1-L04 (2 plants) |
| L-51 two page numbers | reproduces | one polite line `pelajaran.posisi` (+ two reduced forms; none when both counts are 1); top counter and «Halaman n/m» removed | H1-L51 (4 plants, all four count combinations in both languages) |
| cache and auth guard (Sharon 2) | n/a | structural check over the diff's files and lines, plus the one no-store helper and its importers | H1-G01 (7 plants) |
| L-52 five-step trail | NOT reproduced (Z-UX corrected: a named list) | no code | none |
| L-02, L-03 (signed-out), L-05 (ulang), L-07, L-39, L-40, L-42, L-110, L-111, L-153, L-159, L-139 | NOT reproduced | no code (measure-first rule); L-03 on staff pages and other breadcrumbs not measured | none |
| L-06 refusal announced twice | not measured on main; Z-UX measuring on `66fb7ca5` (`PanelStruktur` byte-identical to main) | code only if it reproduces: a wrapper `aria-live="polite"` around a `role="alert"` line (lines 272 and 369) | pending |
| L-09, L-10 | questions, not defects | answered here, no code | none |

## Commits on `ar79/h1-layout` (one concern each; no migration, no RPC, no grant, no `src/app/api`, no cache header)

`74d11a6c` guard · `22d016c0` L-01 · K-3 border · `d30a1e31` H2 pill · `b995e33b` title · `6fe3fd76` merge of main `f0831aa1` (no rebase) · `4354b36d` L-50 · `66fb7ca5` L-87, L-04, L-51 (the five keys are shared by one `hle.ts` edit and one manifest edit, so one commit).

## What carries to the PR

One S2 preflight and the S3 ci on the merged tree; Z-UX's walk and the accessibility snapshot for the hidden position line (Daisy's screens verdict); Sharon's read of the PR file list and the guard result; the learner-key digest is K1's, not H1's. `scripts/h1` stays on this records branch.
