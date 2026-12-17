**Confirmation only: the administrator reading their own school's aggregate report is by design (the metric catalogue's audiences for the institution metrics); owner confirmed 17 Dec. Case (a), no finding (Sharon, 17 Dec).**

# The school report's figures and their audiences — read-only, local synthetic world (one select on the registry; nothing written)
Template: institution_learning_intelligence (version 1) of SMP Sintetis Cendekia; catalogue MC-10. Figure key, scope, minimum sample, allowed_audiences:

| # | Figure key | Scope | Minimum sample | Allowed audiences |
|---|---|---|---|---|
| 1 | institution.participants | INSTITUTION | 1 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |
| 2 | institution.net_gain | INSTITUTION | 10 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |
| 3 | institution.safety_gate_pass_rate | INSTITUTION | 10 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |
| 4 | institution.verified_credentials | INSTITUTION | 1 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |
| 5 | institution.competency_outcomes | INSTITUTION | 10 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |
| 6 | institution.cohort_comparison | COHORT | 5 | HEAD_OF_DEPARTMENT, DEAN, INSTITUTION_ADMIN |

What the page showed (rendered text, not the per-figure status of generate_report: calling it writes a generated_reports row, so I did not):
- SMP Sintetis Cendekia (all figures below their thresholds in this world): the Dekan and the Admin sekolah were shown the same text, every figure withheld with its «Sekarang N murid; perlu M» line; the Kepala departemen and the guru were shown the notice instead, although HEAD_OF_DEPARTMENT is in every figure's allowed audiences (the standing on the school's node narrows it; the page does not decide this).
- PINTAR Bootstrap (populated): the Dekan (w18.dekan) and the Admin sekolah (w14.admin) were shown the same text, with figures (6 percentage figures in the text); the two texts differ only in the calculation time (seconds).
- No figure about an individual person or an integrity count is in this template's list; the six keys above are all it names.
Build for the Bootstrap comparison: a81b008c (the S2a branch, which does not touch this page); for SMP: main 62911280.
