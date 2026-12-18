# S2b specification: FINAL on the spec @ 1da936e197929e0b308129a4c080dac1a4b48548 (supersedes 3437c7d12; covers 4f342c090)

Reviewer: Sharon. Read 2026-12-18 05:50Z from git only. Two commits over my FINAL at 3437c7d12: row 3 gains the school summary's cohort (Angkatan) lines, row 5 is the full set (Dekan's summary and /pimpinan/[simpul] on the section primitive; layout, no Never line).

Row 3, from my build read of PR #133 (finding S2B-J2): the cohort section of the school summary still drew cause sentences (laporan.sekolah.angkatan_belum.{murid,pindah,kelas}) naming a moved learner or a class for a named cohort, against the owner's R-priv-2 rule on a leader surface. The spec now says: those three keys are RETIRED; a leader's withheld cohort line is «{nama}. Belum dapat disimpulkan.» under the block sentence, identical for every cause; the eligible cohort row's sample size stays; S2B-U05(b) covers the cohort section byte-identical for the moved, small-class and too-few causes with a plant per cause; S2B-U08 lists the three keys as gone. That is the fix I asked for, word for word.

Findings: BLOCKER none on the spec. The BLOCKER S2B-J2 on the BUILD (PR #133 @ f78ce5740) stands until the code follows the row and a new frozen head has CI and journeys on its exact sha. My earlier withdrawal stands (the .uji.* counts need no count-free form).

Verdict: spec FINAL on 1da936e19.
