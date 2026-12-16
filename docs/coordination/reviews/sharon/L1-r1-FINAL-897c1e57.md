# L1-r1 · FINAL · PR #94 @ 897c1e573d568748ab3447c7205e7b68e0a0709d (base main 96367553)

Given 22:52Z, 16 Dec 2026 (clock read). Figures read from the API and git at the time stated. Earlier review: L1-r1-REVIEW-87dc601d.md (R1 fixed at 12072200; R2 a named limit, carried to the guard unit).

## Verdict: FINAL (content MET; ci and journeys on the exact sha)
- **Head and base** at 22:52Z: head 897c1e57, base = main 96367553 (CI-T3's merge), state open.
- **What changed since 12072200:** only main's own CI-T3 lines in .github/workflows/audit-journeys.yml and ci.yml (3 lines); src and selftest are byte-identical to 12072200 (git diff empty). Against main the diff is the 17 L1 files only: nothing under supabase/, .github/, src/lib/supabase or scripts/dev; preflight.sh and ci.yml are main's.
- **ci run 49916093024:** pull_request, head 897c1e57, attempt 1, conclusion **success**, updated 22:48:11Z, 19 of 19 jobs success; selftest line «1857 passed, 0 failed, 0 skipped, 0 contract problem(s) → GREEN» (1854 + the three new ids); L1-N01, L1-A01 and L1-A02 each PASS in the log.
- **journeys run 49917430680:** workflow_dispatch, head 897c1e57, attempt 1, conclusion **success**, updated 22:46:16Z, jobs A and B success.
- **No migration:** no S8. **No user-visible text:** no Daisy, no Z-UX. The activation route is covered by L1-A02 (executed), not by journeys (an API handler).
- A head or base move lapses this FINAL. Bob merges pinned to 897c1e57 after a fresh check.

## Per-class diagnosability (the owner's usefulness rule), confirmed from the executed tests
Each failure line still carries what an operator needs to find the cause, and none carries what a person typed or an address:
- **Database refusal with a reference** (konfigurasi, struktur, lapor submit, uji-cepat, ulang, aktivasi, kenaikan): label, reference, function, SQLSTATE code, constraint name when there is one, closed detail token when there is one (L1-A02 lines 1, 2).
- **Database refusal without a reference** (eight sites: kesempatan, lapor move, sediakan, akhiri, atur, jadwal, pemeliharaan x2): the same fields without the reference; a stated limit, because the page shows none (carry 19 is a page change, not L1).
- **Library failure** with a message or details not in a closed shape: code only, the rest dropped (the line still names the function and code).
- **Auth failure** (activation, three modes): mode in the label, reference, function, HTTP status, Auth code and class name in closed shapes; the message (which can hold an address) never.
- **Activation authorise refusals** (three modes): mode, reference, function, code, detail token.
- Canary and address never appear in a log or a response (L1-A01 lapor actions, L1-A02 the real activation route); a canary logged by hand is shown to be caught by the spy.
- The one allowed throw of a message (the engine, owner «L2: thrown messages») cannot grow and cannot log (L1-N01).

## Carried (not L1)
L1-R2 (the bare-object rule matches error, e, err only) to the guard unit; carry 19 (a generic line with no reference on five pages); L2 analysis of the engine's thrown messages (mine, first, read-only).
