# Z-UX restart note, 16 Dec (S1 closed: PR #93 merged as 1dbd4144, main ci 19/19 at 13:43Z)

## Where the work stands
- Closed and delivered today: K1-r5 @ 7cf78502 (merged as part of PR #88 / 710b5148), M1-r1 @ 4c65424c (merged), S1-r1 @ bff1dcf4 (screens walk) and @ fd1260d2 (impact line), PR #93 merged 1dbd4144.
- Nothing of mine is running: no walk, no scheduled message, app on :3999 and the stack stopped at the day close.

## Outstanding for tomorrow (S2a first)
1. **«Pindahkan» blank reason (S2a's first walk item, ACTIVE-GOVERNANCE §4 07276d2d):** NOT verified in S1. Needs a synthetic MOVABLE-release fixture: a class on an old release with a second published, valid target (release_move_options non-empty, button and select enabled). My s1-pindah.sql gave kc3.bab_f a second release 1.1.0 but the page drew no movable form; the only enabled form (8M4, kc2 chapter) has no option. Check release_move_options and release_move_target_reason for what makes a target valid; the walker part (semua, spec K1) then needs a real press (the K1 button and reason field resolved at load but not at press time: unexplained, probably a re-render; try waiting for hydration or pressing by id).
2. **Pre-freeze checks to add to every unit's walk:** consecutive refusals (each form refused 3 times, edit between) and real routes.
3. **Open S1 findings for the judges (not S1 defects):** KonfirmasiBahaya forms (library withdrawal) show the browser's own validation bubble on the first press (reportValidity); count 0 on a rule gives one form-level line; R1 without JavaScript only driven once (first refusal) on a921bc1a.
4. **S2a decision (owner, Option 1):** same account and school, switch ID to EN; interface changes, data, permissions and operations identical. The S2a sheet needs that step.
5. **L-06 rename form** unmeasured (H1); Daisy's four-count lesson combinations need a one-lesson fixture (only if she asks).

## Where things are (branch claude/audit-79-world; pushed)
- Walkers (audit/perjalanan/): ar-s1.mjs (parts: terbuka, form, berbagi, jalan, r1, r2, semua, kunci, bila, peta, intip*; env AUDIT_S1_PART, AUDIT_S1_LEBAR, AUDIT_S1_TANAM=garis,pulih,siar,kembali, AUDIT_S1_HANYA=<form codes>, AUDIT_S1_MODE=sebelum), ar-m1.mjs, ar-k1.mjs, ar-h1*.mjs, ar-f1.mjs, ar-w1.mjs.
- Fixtures (audit/dunia/fiksasi/): s1-terbuka (open sittings A=2, B=1), s1-laporan (one open wrong-key report), s1-tinjau (package in review with a quality finding; two health SIGNAL_RAISED by the harness's hand), s1-pindah (second release on kc3.bab_f), k1-murid. Composite world for 'semua': dua-sekolah, dua-sekolah-koreksi, ard-integritas, ard2-kisi, kc1-kisi, kc2-kisi, kc3-kisi, s1-terbuka, s1-laporan, s1-tinjau (s1-pindah optional).
- Personas that matter: smp.admin (assessment rules), smp.wakasek (integrity), w18.kaprodi (reviewer, bank, tinjau, kunci), w14.admin (close report, kc2 release-move forms, request panel), pintar.admin1 in the context «PINTAR Kurikulum Nasional» (library grant and withdrawal; pick the LAST context button), smp.guru8a (W12 author, AI drafts).
- Evidence: audit/79/tangkapan/bff1dcf4/s1-walk/ (VERDICT.md), .../fd1260d2/s1-bila/, .../a921bc1a/s1-hypotheses/, .../4c65424c/m1-walk/, .../7cf78502/k1-walk/. S1 sheet: audit/79/S1-VERIFICATION-SHEET-DRAFT.md.
- Last pushed head of claude/audit-79-world at the day close: see `git log -1` (this note's commit).

## Restart recipe
git fetch; read the last ACTIVE REVISIONS block of docs/post-4.1/AUDIT-79-PLAN-OF-RECORD.md (claude/bob-41-master-plan) and ACTIVE-GOVERNANCE on main; `bash scripts/dev/siap.sh` in /home/user/ard2 (Docker dies when idle; rerun, then wait for `supabase status -o env`); the build chain pattern is `fase <sha>`: checkout, bangun-app.sh, pasang-walk.sh up, muat.sh, copy audit/perjalanan and fixtures from /home/user/aw; run-walk.sh <script> <sha> <branch> <tag> <widths> <langs>. One run at a time; never kill a run mid-world-reset. Verdicts: pin «unit-rN @ sha», check the head at both ends, push evidence BEFORE messaging, one-shot messages by create_trigger with a run_once_at strictly in the future (check `date -u -d '+2 min'`).
