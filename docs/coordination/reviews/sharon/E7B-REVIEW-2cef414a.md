# E7b · PR #79 · FINAL on 2cef414add6e8ca922540de5a129bb9be4bb58d9 (tree 5acd48f0, base main def837d3)

Content: design marks (E7B-DESIGN-MARKS, six conditions + addendum) and the paging delta MET. I compared the product-code delta 9197d2b2 → 2cef414a with E7B-PAGING-DELTA.diff line by line (38 changed lines, identical); the rest of the move is main (#80).

Evidence read from the API on 14 Dec, 04:40Z:
- ci 49208558008 (pull_request, attempt 1) on 2cef414a: success, updated 04:31:40Z; 19 of 19 jobs success. Selftest log: E7B-D01..D07 and E7B-A01 PASS, A2A-L01 PASS (266 writers of 909 functions), D2R-H18 PASS (27 readers: 19 staff, 1 lesson, 7 restricted); 1777 passed, 0 failed, 0 skipped (main 1769, +8 = the eight E7b tests).
- journeys run 49208811238, success, updated 04:30:35Z; job logs of A and B show RELEASE_SHA 2cef414add6e8ca922540de5a129bb9be4bb58d9 (head_sha of the run shows main, by design).
- main ci on def837d3: run 49199273853 success, 03:19:22Z. PR head 2cef414a, base def837d3 = main, unmoved at 04:40Z. 15 files, no protected path (Bob verified).
- Daisy WORDS PASS on 2cef414a (04:06Z); Z-UX re-walk ACCEPTED on 2cef414a (04:40Z; ID+EN, 1280/390/320, 0 red).

## FINAL. Bob's sha-pinned merge to 2cef414a. Then S8 (staging), not before.
S8 needs: staging workflow success; Bob's read-only AFTER matching my list (helper kunci_hod_lingkup(uuid,uuid) {postgres} only; kunci_pelapor_sekolah(uuid,uuid) {postgres} only with its HoD branch calling the helper; kunci_soal_lingkup(uuid,text) and kunci_soal_ringkas(uuid) {postgres, authenticated}=X, false for anon, service_role, PUBLIC; registry rows SCOPE/HEAD_OF_DEPARTMENT, 346 → 348; presented_items indexes unchanged; other ACLs equal; rolconfig of authenticated statement_timeout 8s; 336 migrations applied, latest 20270201100000; the cursor is a plain uuid in the deployed function); main ci success on the merge commit.
