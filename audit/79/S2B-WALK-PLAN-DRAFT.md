# S2b walk plan, DRAFT (Z-UX, 18 Dec morning)

**Baseline (Bob, 17 Dec): «main at S2b's base», the main S2b is frozen on (05773d26 today, S2a merged; it moves with L2, the guard and D1). I fix its sha at the freeze and recapture the before side on it; the captures at 62911280 are only the early probe.** Companion to `S2B-PREPARATION-DRAFT.md` (routes, form inventory, fixtures, F3 method, standing checks) and the baseline on main 62911280 (`tangkapan/62911280/s2b-probe`, `s2b-baseline`, `s2b-dekan-simpul`). This plan adds what the Design Rules Version 1 and the owner's privacy rulings (17 Dec) now require of the leader report pages. I walk the unit's final, ID and EN, 1280 / 390 / 320, and state the remote head at start and end.

## A · The five new content rules, each a red-then-green comparison against the baseline

Persona set: smp.kepala (Dean), smp.wakasek (HoD), w18.dekan (Bootstrap, populated), plus the educator's own class report (smp.guru8a) for the one place the «nobody has sat» line must remain.

| # | Rule (source) | What I do | Pass means |
|---|---|---|---|
| A1 | **Objectives list not cut** (build note; Sharon: «prefer no cut at all; a closed line only if a cap is kept, and never where N could be 1»; today `NilaiLaporan.tsx` slices at 8) | The fixture class has nine objectives. Open the leader class report. Count rows, ID and EN. | **Nine rows, no cut. PASS only at nine rows.** «Eight plus one closed line (N = 1)» is a FAIL (it would name one objective and, with the school total, one learner). A closed line is acceptable only if a cap is kept and N is never 1. Same in ID and EN; also read a class with ≤ 8. |
| A2 | **Withheld rows read «{objective}. Belum dapat disimpulkan.»** (Refinement 2) | Find every withheld row (the 10-murid row `moved`, small groups, below-threshold). | The objective name is the row label; the phrase and the block sentence carry no learner count, class count, objective or learner. |
| A3 | **One neutral block sentence, once, plural and final** (key `laporan.belum_dapat_disimpulkan.blok`) | Count per page and per withheld block; it follows its heading directly. | Exactly one per block: ID «Angka tidak ditampilkan di sini agar hasil bagian yang lebih kecil tidak dapat dihitung darinya.» EN «Figures are not shown here so that the result of a smaller part cannot be worked out from them.» (not the singular «Angka ini…»). Identical for every cause; **no sentence naming a cause** (too few, one class too small, moved, more than one test) anywhere on the leader page. |
| A4 | **No class count on a leader's class view, Dean's included** (Privacy ruling) | Class view as Dean and as HoD: look for any count of learners, sittings or participants of the class. Subgroup figures (Kenaikan, Soal wajib, Capaian) are the phrase alone; only the school's own total keeps its count; sample sizes attached to results already shown («90% · 10 murid») stay. | No class count; the «nobody has sat» line appears only at whole-school level and in the educator's own class report (check both places, and its absence on the class view). |
| A5 | **Small groups stay private: zero sittings and below-threshold look the same** (Refinement 1) | Compare the class with zero sittings and the class below threshold (fixture or world rows). | Identical page text and structure; participant counts for withheld groups suppressed; the authorised school-wide total unchanged. |
| A6 | **Learner score «5 dari 6» with one decorative bar** (Refinement 3; Pete) | Leader student view (`/pimpinan/[simpul]/murid/[orang]`) and the learner result page if S2b touches it. | «5 dari 6 soal dijawab tepat.» present, first in reading order; exactly one bar, **`aria-hidden`, no progressbar role**; no row of per-question boxes; the attempt line «Kesempatan ke-{n}. Ini jumlah keseluruhan, bukan hasil tiap soal.»; each pass condition ends «Terpenuhi.» or «Belum terpenuhi.»; the old amber «Belum lulus» box is gone. EN counterparts; counts at 0, 1, many. |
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

## E · Corrections from Pete's design-record check (17 Dec 17:22Z)

A1, A2, A3, A6 rewritten above. A4/A5: the «nobody has sat» wording is from Bob's relay of the owner's ruling; Pete cannot confirm it from his record, so I check **absence on the class view** (follows from «zero sittings and below-threshold look identical») and take the owner's ruling text as governing if it differs. Added **A8: no calculation date on the leader page** unless the unit adds a data source for it (open point 3 of the record; not S2b unless added). A7 unchanged. The A1 open point is answered: nine rows.

## F · Scope and build answers (Second Eye, 18 Dec 01:24Z)

- **Scope: walk only what Pete's amended S2b spec names** (spec fc67e5156: Pendataan, Pimpinan, Dekan; Bob scoped S2b to exactly the spec). /murid, /soal, /aktivasi and the learner result row (recommended for S3) are NOT walked in S2b unless the amended spec names them; Second Eye sends the final page list when the amended spec lands. Section B above is therefore a ceiling, not the list.
- Hooks promised: `data-baris-tujuan` on each objective row, `data-belum-dapat` on a withheld row, `data-blok-kalimat` on the one block sentence; existing `data-n` (D2 card), `data-tertahan` / `data-ditahan` (withheld rows of KomposisiKelas). No cause attribute on a leader's view (the no-pointing rule); causes are read in the unit tests from the component's input.
- Unit tests per A-rule with plants; S2B-U01 done (red first: nine and twenty objectives drew 8).
- Seed: none exists on their side; **I write the nine-objective, zero-sittings and below-threshold fixtures** (audit/dunia/fiksasi).
- D2 gaps (integrity card, tanpa-kelas, kesempatan, nothing-waiting administrator) are D2 text cases covered at component level (D2-U06/K01); not part of S2b; Second Eye gives the integrity card's reading state later.
