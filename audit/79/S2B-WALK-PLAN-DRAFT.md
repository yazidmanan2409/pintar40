# S2b walk plan, DRAFT (Z-UX, 18 Dec morning)

**Baseline (Bob, 17 Dec): «main at S2b's base», the main S2b is frozen on (05773d26 today, S2a merged; it moves with L2, the guard and D1). I fix its sha at the freeze and recapture the before side on it; the captures at 62911280 are only the early probe.** Companion to `S2B-PREPARATION-DRAFT.md` (routes, form inventory, fixtures, F3 method, standing checks) and the baseline on main 62911280 (`tangkapan/62911280/s2b-probe`, `s2b-baseline`, `s2b-dekan-simpul`). This plan adds what the Design Rules Version 1 and the owner's privacy rulings (17 Dec) now require of the leader report pages. I walk the unit's final, ID and EN, 1280 / 390 / 320, and state the remote head at start and end.

## A · The five new content rules, each a red-then-green comparison against the baseline

Persona set: smp.kepala (Dean), smp.wakasek (HoD), w18.dekan (Bootstrap, populated), plus the educator's own class report (smp.guru8a) for the one place the «nobody has sat» line must remain.

| # | Rule (source) | What I do | Pass means |
|---|---|---|---|
| A1 | **Objectives list not cut at eight** (build note; today `NilaiLaporan.tsx` slices at 8) | The fixture class has nine objectives. Open the leader's class report (`/pimpinan/[simpul]` and the class view). Count rows. | Nine rows, or eight plus one closed line «dan N tujuan lain» counting objectives (N = 1), never a silent cut. At 9, not 8, so the cut is provable; also read what happens at a class with ≤8. |
| A2 | **Withheld rows print the phrase alone** (Refinement 2) | Find every withheld row on the leader pages (the 10-murid row `moved`, small groups, below-threshold). Read the row text. | Each reads the neutral phrase only: no learner count, no class count, no objective name inside the withheld sentence. |
| A3 | **One neutral block sentence, once** (Refinement 2) | Count occurrences of the explaining sentence per page and per block. | Exactly one per block; it names no learner, class or objective; same sentence at every withheld cause (learners, class, moved, definitions: the calculator's precedence) so the cause cannot be read from the wording. |
| A4 | **No class count on a leader's class view, Dean's included** (Privacy ruling) | Class view as Dean and as HoD: look for any count of learners, sittings or participants of the class. Subgroup figures (Kenaikan, Soal wajib, Capaian) are the phrase alone; only the school's own total keeps its count; sample sizes attached to results already shown («90% · 10 murid») stay. | No class count; the «nobody has sat» line appears only at whole-school level and in the educator's own class report (check both places, and its absence on the class view). |
| A5 | **Small groups stay private: zero sittings and below-threshold look the same** (Refinement 1) | Compare the class with zero sittings and the class below threshold (fixture or world rows). | Identical page text and structure; participant counts for withheld groups suppressed; the authorised school-wide total unchanged. |
| A6 | **Learner score «5 dari 6» with one bar, no row of boxes** (Refinement 3) | Learner result in the leader's student view (`/pimpinan/[simpul]/murid/[orang]`) and the learner's own result page if S2b touches it. | «5 dari 6 soal dijawab tepat.» present; exactly one progress bar (role progressbar or equivalent, with name and values); no row of per-question boxes; reading order: sentence first. In EN the sentence reads the matching English form; counts right at 0, 1, many. |
| A7 | **Reader outside a class: one response** (build note) | A class of another school, an out-of-scope class and a nonexistent class id, as the same reader. | One identical response (page and line); also for the same three with the feedback/`/umpan-balik/kelas` routes. (My F3 baseline: holds on main for the decision pages.) |

For each: **before** (main 62911280 capture, same fixture) and **after** (frozen sha), same personas, same widths. The R-3 test stays: no figure, threshold or withheld reason moves except where a rule above says it must (a table of every withheld cause with before/after, by calculator precedence).

## B · Everything else S2b owns (as in the preparation draft, now with the freeze in mind)

1. Forms: Pimpinan decision cards («Sama»/«Berbeda»-style, keputusan), key report, Pendataan pair/name/confirm/pilot check, Aktivasi and koreksi forms, `FormAksi` conventions (by-the-field refusal, restore, noValidate, status/alert roles) for every converted form; F1/F2/F4 on main (held code in address, canary echoed, pair decided twice silent) must be gone: each is a red-first case I already have as a probe.
2. F3 holds: nonexistent and another-school decision give identical page and line.
3. Feedback rounds walked «absent» (dark by ruling D-6) unless the unit lights them; then the full walk.
4. Activation card handlers reached only through their callers; `KartuUlang` calls `/api/akun/kartu-kelas`.
5. Language: reader's selected language wins (Option 1), names and entered text stay; every changed key at 0/1/many for Daisy's record.
6. Standing checks (preparation §10): 1280/390/320, keyboard, focus, screen-reader text, forced colours, ID+EN, BEFORE/AFTER link and form inventory per role, no review annotation (class starting «catatan», `.tag` «Baru», data-design-review) in the production build.

## C · Order of walk at the freeze

1. Remote head; build the sha; load world with the S2b fixtures (`s2b-keputusan-selesai`, `s2b-keputusan-bootstrap`, `s2b-pendataan`).
2. A1–A7 first (new rules, highest risk of a privacy slip), as early partial findings to Second Eye.
3. B1–B6, ID then EN at three widths, then accessibility pass.
4. One verdict «S2b-rN @ sha», pushed before I message; to Second Eye, Sharon, Daisy; Bob for PASS or blockers.

## D · What I need ready at the freeze (open items)

- A fixture with **nine objectives in a class that is not withheld** (so A1 is provable without the `moved` row), and one class at zero sittings plus one just below threshold (A5). Present in the base world per my earlier check (nine objectives; 10-murid row `moved`); I will add a small fixture file if the unit's tests need a class that shows all nine.
- Which of the two forms the unit chose for A1 (nine rows or «dan N tujuan lain»): I walk whichever, but the form must be the same in ID and EN.
- Walker parts for A1–A7 (`ar-s1` parts `s2bl1…`): written when the unit's markup is known; the baseline captures run now on main if Bob wants them.
