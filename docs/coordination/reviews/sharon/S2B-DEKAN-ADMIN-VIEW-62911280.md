# /dekan/ringkasan: what the school administrator is shown (ruling) · main 62911280

Given 03:38Z, 17 Dec 2026 (clock read). Neutral record: what is shown to whom, no figures. Basis: Z-UX's walk (claude/audit-79-world 9b7d1d6f, 65 openings) and my read of the code and the migrations; nothing run.

## Ruling: INTENDED. It is written in the metric catalogue.
- **The page decides nothing.** src/app/dekan/ringkasan/page.tsx relays generate_report(template, node); the database says per figure whether the caller is in that figure's audience; the page shows the refusal page only when every figure is refused.
- **Where it is written:** supabase/migrations/20260918100000_metric_catalogue.sql, the MC-1 seed of metric_definitions: every institution metric (participants, net gain, safety-gate pass rate, cohort comparison, competency outcomes, verified credentials) names INSTITUTION_ADMIN in allowed_audiences, with HEAD_OF_DEPARTMENT and DEAN; each carries its own minimum sample (net gain and the pass rate 10, cohort comparison 5, participants and credentials 1). A check refuses a metric with no audience. MC-2 appears only in a rolled-back probe: the catalogue in force is MC-1.
- **The rule that places the reader:** migration 20260923090000 (a reader sees the part of the school they stand in): the audience is matched on the node the role stands at. The administrator stands at the school's root, so sees the school's report for their own school; a head of department stands in a department, so is refused the school summary even though the role is listed. That is what Z-UX saw (the refusal page for the Kepala departemen and the guru).
- **What the administrator is shown is the school's own aggregates,** under the metrics' minimum samples; no individual's result (that is the learner metric, a different scope), no integrity count. Other schools: every reader sees one byte-identical page: nothing crosses schools.
- **/pimpinan** is a different authority (management decisions); its comment that an administrator holds no Management authority is about decisions, not about this report.

## Consequences
- No finding. One sentence in S2b's spec: «the administrator reads their own school's aggregate report by design (metric catalogue MC-1)».
- If the owner wants the administrator out of that audience it is an authorisation-rule change (a catalogue version and a migration), his decision, not a defect fix.
- Open, small: Z-UX's live registry read (the allowed_audiences of the institution metrics on his local world) would confirm that the seed is still what runs; one line is enough.

## Owner decision (relayed by Bob, read 03:54Z, 17 Dec 2026)
Keep the administrator's access. The school administrator reads their own school's aggregate report on /dekan/ringkasan, as metric catalogue MC-1 says. No change, no migration; the question is closed. The sentence for S2b's spec reads: «The school administrator reads their own school's aggregate report by design (metric catalogue MC-1); owner confirmed 17 Dec.» Z-UX's live confirmation of the seed remains a confirmation, not a gate.
