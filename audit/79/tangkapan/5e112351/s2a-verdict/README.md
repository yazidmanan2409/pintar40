# S2a-r1 @ 5e112351a2fa4f4f5954937d5caf92bf41422900 (PR #105, ar79/s2a-konfigurasi)

Remote head at start: 5e112351a2fa4f4f5954937d5caf92bf41422900 (vh-head-start.txt, 10:50Z).
Remote head at end: 5e112351a2fa4f4f5954937d5caf92bf41422900 (vh3-head-end.txt, ~13:40Z). Same.

Built from the sha, world reset per run, walker = branch claude/audit-79-world. Every run below ended with the gate's "S1 check: ACCEPTED".

| Part | ID 1280/390/320 | EN 1280/390/320 |
|---|---|---|
| s2f announce box + person list (new) | ACCEPTED x3 | ACCEPTED x3 |
| pindah, izin, rol3, s2c2, s2c4, s2d, pd1, kt1, pem3 | ACCEPTED x3 | ACCEPTED x3 |
| pem (rerun after walker fix: vh2_pem_*, vh3_en_pem_*) | ACCEPTED x3 | ACCEPTED x3 |
| s2i accessibility standing checks | ACCEPTED x3 | ACCEPTED (1280) |
| s2e language pair (33 Konfigurasi pages) | ACCEPTED | ACCEPTED |

Superseded runs kept in the folder for the record: vh_pem_* (ID) and vh_en_pem_* (EN) ended FAILED because of two walker faults, not the product: the row check looked only at buttons while «Perpanjang»/«Extend» and «Batalkan» are links, and the EN run looked for the Indonesian word. Fixed and rerun (vh2/vh3), both ACCEPTED.

New items for this sha:
- Announce box (s2f): refused once with the box ticked (reason missing): box still ticked on step two, message kept, address carries pm_umumkan=1 only as the box state; then a valid schedule: broadcast notices linked to a maintenance window went 0 -> 1 with the typed message. Same in EN and at 390/320.
- Person list on «Berikan peran»: 4 options in my world (cap 50 not exercised: fewer than 50 candidates exist; the cap itself is by code reading only).
- «Minta pindah», emergency stop (token lang=id, both English sentences), structure panel, release move blank reason, transfer, pass mark, end enrolment, attempt queue, select-only forms: in the parts above.

Not walked: platform-wide transfer form (unreachable in the synthetic world); screenshots not committed (jsonl, step json, BACA and logs are).
